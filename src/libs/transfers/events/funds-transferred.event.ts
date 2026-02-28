export const FUNDS_TRANSFERRED_EXCHANGE = 'transfers';
export const FUNDS_TRANSFERRED_ROUTING_KEY = 'funds.transferred';

export interface FundsTransferredEvent {
  transferId: string;
  senderId: string;
  receiverId: string;
  amount: number;
  currency: string;
  referenceId: string;
  occurredAt: string;
}
