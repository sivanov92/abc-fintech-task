import { Inject, Injectable } from '@nestjs/common';
import { Connection } from 'mongoose';
import { MONGOOSE_CONNECTION } from '../../mongodb/mongodb.constants';
import { TransferDocument, TransferStatus } from '../schemas/transfer.schema';
import { TransfersRepository } from './transfers.repository';
import { UsersRepository } from '../users/users.repository';
import { CreateTransferInput, TransferResult } from './transfers.types';
import { AppError } from '../../shared/errors/app.error';
import { CommonErrorCode } from '../../shared/errors/common-error-codes.enum';
import { TransferError } from '../errors/transfer.errors';
import { UserError } from '../errors/user.errors';

@Injectable()
export class TransfersService {
  constructor(
    @Inject(MONGOOSE_CONNECTION) private readonly connection: Connection,
    private readonly transfersRepository: TransfersRepository,
    private readonly usersRepository: UsersRepository,
  ) {}

  /**
   * Orchestrates a transfer end-to-end. Delegates to {@link create} and provides
   * a catch boundary for future compensating actions (e.g. publishing a failure
   * event or triggering a webhook).
   */
  async initiateTransfer(input: CreateTransferInput): Promise<TransferResult> {
    // eslint-disable-next-line no-useless-catch
    try {
      return await this.create(input);
    } catch (error) {
      // TODO: publish failure event / trigger compensating actions
      throw error;
    }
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
   * Reverses a transfer by running the opposite operations in a single atomic
   * transaction: credits the sender, debits the receiver, and marks the transfer
   * as {@link TransferStatus.FAILED}.
   *
   * The receiver debit uses the same `$gte` balance guard as a normal debit, so
   * the reversal will fail if the receiver no longer holds sufficient funds.
   *
   * @throws {TransferError} If the transfer does not exist or is already in {@link TransferStatus.FAILED} state.
   * @throws {UserError} If the receiver has insufficient funds to cover the reversal.
   */
  private async revertTransaction(transferId: string): Promise<TransferResult> {
    const transfer =
      await this.transfersRepository.findByTransferId(transferId);

    if (!transfer) {
      TransferError.notFound(transferId);
    }

    if (transfer.status === TransferStatus.FAILED) {
      TransferError.alreadyFailed(transferId);
    }

    const session = await this.connection.startSession();
    let reverted: TransferDocument | undefined;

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

        const updated = await this.transfersRepository.updateStatus(
          transferId,
          TransferStatus.FAILED,
          session,
        );

        if (!updated) {
          throw new AppError(
            CommonErrorCode.INTERNAL_ERROR,
            `Failed to update status for transfer ${transferId}`,
          );
        }

        reverted = updated;
      });
    } finally {
      await session.endSession();
    }

    if (!reverted) {
      throw new AppError(
        CommonErrorCode.INTERNAL_ERROR,
        'Transfer revert failed',
      );
    }

    return {
      transferId: reverted.transferId,
      status: reverted.status,
      senderId: reverted.senderId,
      receiverId: reverted.receiverId,
      amount: reverted.amount,
      currency: reverted.currency,
      referenceId: reverted.referenceId,
      createdAt: reverted.created_at,
      updatedAt: reverted.updated_at,
    };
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
