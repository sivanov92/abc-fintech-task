import { Expose } from 'class-transformer';

export class GetTransferResponse {
  @Expose()
  transfer_id: string;

  @Expose()
  status: string;

  @Expose()
  sender_id: string;

  @Expose()
  receiver_id: string;

  @Expose()
  amount: number;

  @Expose()
  currency: string;

  @Expose()
  reference_id: string;

  @Expose()
  created_at: string;

  @Expose()
  updated_at: string;
}