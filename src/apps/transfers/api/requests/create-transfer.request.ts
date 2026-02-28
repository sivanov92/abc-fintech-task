import { Type } from 'class-transformer';
import { IsEnum, IsNumber, IsPositive, IsUUID, Max } from 'class-validator';
import { Currency } from '../../../../libs/shared/currency.enum';

export class CreateTransferRequest {
  @IsUUID(4)
  sender_id: string;

  @IsUUID(4)
  receiver_id: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @Max(1_000_000)
  @Type(() => Number)
  amount: number;

  @IsEnum(Currency)
  currency: Currency;

  @IsUUID(4)
  reference_id: string;
}