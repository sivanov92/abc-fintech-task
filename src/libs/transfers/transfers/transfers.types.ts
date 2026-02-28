import { Currency } from '../../shared/currency.enum';
import { TransferStatus } from '../schemas/transfer.schema';

export enum TransferHashStatus {
  DRAFT = 'DRAFT',
  FINISHED = 'FINISHED',
}

export const DRAFT_TTL_SECONDS = 86_400;     // 24 h — retry window
export const FINISHED_TTL_SECONDS = 604_800; // 7 d  — duplicate guard

export const transferIdempotencyKey = (referenceId: string): string =>
  `transfer:idempotency:${referenceId}`;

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
