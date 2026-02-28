import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';
import { randomUUID } from 'node:crypto';
import { Currency } from '../../shared/currency.enum';

const toTwoDecimals = (v: number) => Math.round(v * 100) / 100;

export enum TransferStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

@Schema({
  collection: 'transfers',
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
})
export class Transfer {
  @Prop({ type: String, default: () => randomUUID(), index: true })
  transfer_id: string;

  @Prop({ type: String, required: true })
  sender_id: string;

  @Prop({ type: String, required: true })
  receiver_id: string;

  @Prop({
    type: MongooseSchema.Types.Double,
    required: true,
    set: toTwoDecimals,
  })
  amount: number;

  @Prop({ type: String, enum: Currency, required: true })
  currency: Currency;

  @Prop({ type: String, required: true, unique: true, index: true })
  reference_id: string;

  @Prop({ type: String, enum: TransferStatus, default: TransferStatus.PENDING })
  status: TransferStatus;

  // Populated by the `timestamps` schema option — declared here for type visibility
  created_at: Date;
  updated_at: Date;
}

export type TransferDocument = HydratedDocument<Transfer>;

export const TransferSchema = SchemaFactory.createForClass(Transfer);
