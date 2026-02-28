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
  @Prop({
    type: String,
    name: 'transfer_id',
    default: () => randomUUID(),
    index: true,
  })
  transferId: string;

  @Prop({ type: String, name: 'sender_id', required: true })
  senderId: string;

  @Prop({ type: String, name: 'receiver_id', required: true })
  receiverId: string;

  @Prop({
    type: MongooseSchema.Types.Double,
    required: true,
    set: toTwoDecimals,
  })
  amount: number;

  @Prop({ type: String, enum: Currency, required: true })
  currency: Currency;

  @Prop({
    type: String,
    name: 'reference_id',
    required: true,
    unique: true,
    index: true,
  })
  referenceId: string;

  @Prop({ type: String, enum: TransferStatus, default: TransferStatus.PENDING })
  status: TransferStatus;

  // Populated by the `timestamps` schema option — declared here for type visibility
  created_at: Date;
  updated_at: Date;
}

export type TransferDocument = HydratedDocument<Transfer>;

export const TransferSchema = SchemaFactory.createForClass(Transfer);
