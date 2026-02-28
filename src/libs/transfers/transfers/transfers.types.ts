import { Currency } from '../../shared/currency.enum';
import { TransferStatus } from '../schemas/transfer.schema';

export interface CreateTransferInput {
  senderId: string;
  receiverId: string;
  amount: number;
  currency: Currency;
  referenceId: string;
}

export interface TransferResult {
  transferId: string;
  status: TransferStatus;
  senderId: string;
  receiverId: string;
  amount: number;
  currency: Currency;
  referenceId: string;
  createdAt: Date;
  updatedAt: Date;
}
