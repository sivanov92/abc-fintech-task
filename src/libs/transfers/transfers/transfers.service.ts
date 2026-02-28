import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { Connection } from 'mongoose';
import { MONGOOSE_CONNECTION } from '../../mongodb/mongodb.constants';
import { RabbitmqService } from '../../rabbitmq/rabbitmq.service';
import { RedisService } from '../../redis/redis/redis.service';
import { TransferDocument } from '../schemas/transfer.schema';
import {
  FUNDS_TRANSFERRED_EXCHANGE,
  FUNDS_TRANSFERRED_ROUTING_KEY,
  FundsTransferredEvent,
} from '../events/funds-transferred.event';
import { TransfersRepository } from './transfers.repository';
import { UsersRepository } from '../users/users.repository';
import {
  CreateTransferInput,
  DRAFT_TTL_SECONDS,
  FINISHED_TTL_SECONDS,
  TransferHashStatus,
  TransferResult,
  transferIdempotencyKey,
} from './transfers.types';
import { AppError } from '../../shared/errors/app.error';
import { CommonErrorCode } from '../../shared/errors/common-error-codes.enum';
import { TransferError } from '../errors/transfer.errors';
import { UserError } from '../errors/user.errors';

@Injectable()
export class TransfersService implements OnModuleInit {
  constructor(
    @Inject(MONGOOSE_CONNECTION) private readonly connection: Connection,
    private readonly transfersRepository: TransfersRepository,
    private readonly usersRepository: UsersRepository,
    private readonly rabbitmqService: RabbitmqService,
    private readonly redisService: RedisService,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.rabbitmqService.assertExchange(FUNDS_TRANSFERRED_EXCHANGE);
  }

  /**
   * Orchestrates a transfer end-to-end with Redis-hash idempotency:
   *
   * - **FINISHED** hash: transfer already completed — throws {@link TransferError.alreadyExists}.
   * - **DRAFT** hash: a previous attempt started but did not finish — any partial
   *   MongoDB state is reverted before the current attempt proceeds.
   * - **No hash**: first attempt — hash is created with {@link TransferHashStatus.DRAFT}
   *   before touching MongoDB.
   *
   * On success the hash is promoted to {@link TransferHashStatus.FINISHED}.
   * If event publishing fails the monetary transaction is reversed and the hash
   * is deleted so the client may safely retry.
   */
  async initiateTransfer(input: CreateTransferInput): Promise<TransferResult> {
    const idempotencyKey = transferIdempotencyKey(input.referenceId);
    const hash = (await this.redisService.hGetAll(idempotencyKey)) as {
      status: TransferHashStatus;
      transferId?: string;
    };

    if (hash.status === TransferHashStatus.FINISHED) {
      TransferError.alreadyExists(input.referenceId);
    }

    if (hash.status === TransferHashStatus.DRAFT) {
      if (hash.transferId) {
        await this.revertTransaction(hash.transferId);
      }
      await this.redisService.hDel(idempotencyKey);
    }

    await this.redisService.hSet(idempotencyKey, {
      status: TransferHashStatus.DRAFT,
    });

    const result = await this.create(input);

    try {
      this.rabbitmqService.publish<FundsTransferredEvent>(
        FUNDS_TRANSFERRED_EXCHANGE,
        FUNDS_TRANSFERRED_ROUTING_KEY,
        {
          transferId: result.transferId,
          senderId: result.senderId,
          receiverId: result.receiverId,
          amount: result.amount,
          currency: result.currency,
          referenceId: result.referenceId,
          occurredAt: new Date().toISOString(),
        },
      );
    } catch (error) {
      await this.revertTransaction(result.transferId);
      await this.redisService.hDel(idempotencyKey);
      throw error;
    }

    await this.redisService.hSet(idempotencyKey, {
      status: TransferHashStatus.FINISHED,
    });

    return result;
  }

  /**
   * Creates a transfer and atomically debits the sender and credits the receiver
   * within a single MongoDB transaction.
   *
   * Pre-transaction checks (sender exists, receiver exists, matching currency,
   * sufficient balance) are performed inside the session to ensure consistent
   * reads. The debit uses an atomic `$gte` filter as a final safety net against
   * races on the balance field.
   *
   * @throws {TransferError} If sender and receiver are the same, or a transfer with the same `referenceId` exists.
   * @throws {UserError} If the sender or receiver does not exist, currencies don't match, or balance is insufficient.
   */
  private async create(input: CreateTransferInput): Promise<TransferResult> {
    if (input.senderId === input.receiverId) {
      TransferError.senderReceiverSame();
    }

    const existing = await this.transfersRepository.findByReferenceId(
      input.referenceId,
    );
    if (existing) {
      TransferError.duplicateReferenceId(input.referenceId);
    }

    const session = await this.connection.startSession();
    let transfer: TransferDocument | undefined;

    try {
      await session.withTransaction(async () => {
        const sender = await this.usersRepository.findByUserId(
          input.senderId,
          session,
        );
        if (!sender) {
          UserError.senderNotFound(input.senderId);
        }

        const receiver = await this.usersRepository.findByUserId(
          input.receiverId,
          session,
        );
        if (!receiver) {
          UserError.receiverNotFound(input.receiverId);
        }

        if (sender.currency !== input.currency) {
          UserError.currencyMismatch(sender.currency, input.currency);
        }

        if (sender.balance < input.amount) {
          UserError.insufficientBalance(
            sender.balance,
            sender.currency,
            input.amount,
          );
        }

        await this.usersRepository.debitBalance(
          input.senderId,
          input.amount,
          session,
        );

        await this.usersRepository.creditBalance(
          input.receiverId,
          input.amount,
          session,
        );

        transfer = await this.transfersRepository.create(
          {
            sender_id: input.senderId,
            receiver_id: input.receiverId,
            amount: input.amount,
            currency: input.currency,
            reference_id: input.referenceId,
          },
          session,
        );
      });
    } finally {
      await session.endSession();
    }

    if (!transfer) {
      throw new AppError(
        CommonErrorCode.INTERNAL_ERROR,
        'Transfer was not created',
      );
    }

    return {
      transferId: transfer.transferId,
      status: transfer.status,
      senderId: transfer.senderId,
      receiverId: transfer.receiverId,
      amount: transfer.amount,
      currency: transfer.currency,
      referenceId: transfer.referenceId,
      createdAt: transfer.created_at,
      updatedAt: transfer.updated_at,
    };
  }

  /**
   * Reverses a transfer atomically: credits the sender, debits the receiver,
   * and deletes the transfer record within a single MongoDB transaction.
   *
   * The receiver debit uses the same `$gte` balance guard as a normal debit, so
   * the reversal will fail if the receiver no longer holds sufficient funds.
   *
   * @throws {TransferError} If the transfer does not exist.
   * @throws {UserError} If the receiver has insufficient funds to cover the reversal.
   */
  private async revertTransaction(transferId: string): Promise<void> {
    const transfer =
      await this.transfersRepository.findByTransferId(transferId);

    if (!transfer) {
      TransferError.notFound(transferId);
    }

    const session = await this.connection.startSession();

    try {
      await session.withTransaction(async () => {
        await this.usersRepository.creditBalance(
          transfer.senderId,
          transfer.amount,
          session,
        );

        const receiverDebited = await this.usersRepository.debitBalance(
          transfer.receiverId,
          transfer.amount,
          session,
        );

        if (!receiverDebited) {
          UserError.insufficientRevertBalance(transfer.receiverId, transferId);
        }

        await this.transfersRepository.deleteByTransferId(transferId, session);
      });
    } finally {
      await session.endSession();
    }
  }

  async findOne(transferId: string): Promise<TransferResult> {
    const transfer =
      await this.transfersRepository.findByTransferId(transferId);

    if (!transfer) {
      TransferError.notFound(transferId);
    }

    return {
      transferId: transfer.transferId,
      status: transfer.status,
      senderId: transfer.senderId,
      receiverId: transfer.receiverId,
      amount: transfer.amount,
      currency: transfer.currency,
      referenceId: transfer.referenceId,
      createdAt: transfer.created_at,
      updatedAt: transfer.updated_at,
    };
  }
}
