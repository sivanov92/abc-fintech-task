import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';
import { randomUUID } from 'node:crypto';
import { Currency } from '../../shared/currency.enum';

const toTwoDecimals = (v: number) => Math.round(v * 100) / 100;

@Schema({
  collection: 'users',
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
})
export class User {
  @Prop({
    type: String,
    name: 'user_id',
    default: () => randomUUID(),
    index: true,
    unique: true,
  })
  userId: string;

  @Prop({
    type: MongooseSchema.Types.Double,
    required: true,
    default: 0,
    min: 0,
    set: toTwoDecimals,
  })
  balance: number;

  @Prop({ type: String, enum: Currency, required: true })
  currency: Currency;

  @Prop({ type: Date, name: 'last_transaction_at', default: null })
  lastTransactionAt: Date | null;

  // Populated by the `timestamps` schema option — declared here for type visibility
  created_at: Date;
  updated_at: Date;
}

export type UserDocument = HydratedDocument<User>;

export const UserSchema = SchemaFactory.createForClass(User);
