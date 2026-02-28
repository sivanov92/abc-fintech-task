import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Connection } from 'mongoose';
import { CreateTransferRequest } from '../../apps/transfers/api/requests/create-transfer.request';
import { CreateTransferResponse } from '../../apps/transfers/api/responses/create-transfer.response';
import { GetTransferResponse } from '../../apps/transfers/api/responses/get-transfer.response';
import { MONGOOSE_CONNECTION } from '../mongodb/mongodb.constants';
import { TransferDocument } from './schemas/transfer.schema';
import { TransfersRepository } from './transfers.repository';
import { UsersRepository } from './users.repository';

@Injectable()
export class TransfersService {
  constructor(
    @Inject(MONGOOSE_CONNECTION) private readonly connection: Connection,
    private readonly transfersRepository: TransfersRepository,
    private readonly usersRepository: UsersRepository,
  ) {}

  async create(dto: CreateTransferRequest): Promise<CreateTransferResponse> {
    if (dto.sender_id === dto.receiver_id) {
      throw new BadRequestException('Sender and receiver must be different');
    }

    const existing = await this.transfersRepository.findByReferenceId(
      dto.reference_id,
    );
    if (existing) {
      throw new ConflictException(
        `Transfer with reference_id ${dto.reference_id} already exists`,
      );
    }

    const session = await this.connection.startSession();
    let transfer: TransferDocument;

    try {
      await session.withTransaction(async () => {
        const sender = await this.usersRepository.findByUserId(
          dto.sender_id,
          session,
        );
        if (!sender) {
          throw new NotFoundException(`Sender ${dto.sender_id} not found`);
        }

        const receiver = await this.usersRepository.findByUserId(
          dto.receiver_id,
          session,
        );
        if (!receiver) {
          throw new NotFoundException(`Receiver ${dto.receiver_id} not found`);
        }

        if (sender.currency !== dto.currency) {
          throw new BadRequestException(
            `Sender account currency is ${sender.currency}, transfer currency is ${dto.currency}`,
          );
        }

        if (sender.balance < dto.amount) {
          throw new BadRequestException(
            `Insufficient balance: available ${sender.balance} ${sender.currency}, requested ${dto.amount}`,
          );
        }

        await this.usersRepository.debitBalance(
          dto.sender_id,
          dto.amount,
          session,
        );

        await this.usersRepository.creditBalance(
          dto.receiver_id,
          dto.amount,
          session,
        );

        transfer = await this.transfersRepository.create(dto, session);
      });
    } finally {
      await session.endSession();
    }

    return this.toCreateResponse(transfer!);
  }

  async findOne(transferId: string): Promise<GetTransferResponse> {
    const transfer =
      await this.transfersRepository.findByTransferId(transferId);

    if (!transfer) {
      throw new NotFoundException(`Transfer ${transferId} not found`);
    }

    return this.toGetResponse(transfer);
  }

  private toCreateResponse(doc: TransferDocument): CreateTransferResponse {
    return {
      transfer_id: doc.transfer_id,
      status: doc.status,
      created_at: doc.created_at.toISOString(),
    };
  }

  private toGetResponse(doc: TransferDocument): GetTransferResponse {
    return {
      transfer_id: doc.transfer_id,
      status: doc.status,
      sender_id: doc.sender_id,
      receiver_id: doc.receiver_id,
      amount: doc.amount,
      currency: doc.currency,
      reference_id: doc.reference_id,
      created_at: doc.created_at.toISOString(),
      updated_at: doc.updated_at.toISOString(),
    };
  }
}
