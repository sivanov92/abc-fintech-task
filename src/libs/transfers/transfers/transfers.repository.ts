import { Inject, Injectable } from '@nestjs/common';
import { ClientSession, Model } from 'mongoose';
import {
  Transfer,
  TransferDocument,
  TransferStatus,
} from '../schemas/transfer.schema';
import { TRANSFER_MODEL } from '../transfers.constants';

export interface CreateTransferData {
  sender_id: string;
  receiver_id: string;
  amount: number;
  currency: string;
  reference_id: string;
}

@Injectable()
export class TransfersRepository {
  constructor(
    @Inject(TRANSFER_MODEL)
    private readonly transferModel: Model<Transfer>,
  ) {}

  async create(
    data: CreateTransferData,
    session?: ClientSession,
  ): Promise<TransferDocument> {
    const [doc] = await this.transferModel.create([data], { session });
    return doc;
  }

  async findByTransferId(transferId: string): Promise<TransferDocument | null> {
    return this.transferModel.findOne({ transfer_id: transferId }).exec();
  }

  async findByReferenceId(
    referenceId: string,
  ): Promise<TransferDocument | null> {
    return this.transferModel.findOne({ reference_id: referenceId }).exec();
  }

  async updateStatus(
    transferId: string,
    status: TransferStatus,
    session?: ClientSession,
  ): Promise<TransferDocument | null> {
    return this.transferModel
      .findOneAndUpdate(
        { transfer_id: transferId },
        { status },
        { session },
      )
      .exec();
  }

  async deleteByTransferId(
    transferId: string,
    session?: ClientSession,
  ): Promise<void> {
    await this.transferModel
      .findOneAndDelete({ transfer_id: transferId }, { session })
      .exec();
  }
}
