import { Expose } from 'class-transformer';

export class CreateTransferResponse {
  @Expose()
  transfer_id: string;

  @Expose()
  status: string;

  @Expose()
  created_at: string;
}