import { AppError } from '../../shared/errors/app.error';
import { UserErrorCode } from './user-error-codes.enum';

export class UserError extends AppError {
  private constructor(code: UserErrorCode, message: string) {
    super(code, message);
  }

  static senderNotFound(senderId: string): never {
    throw new UserError(
      UserErrorCode.SENDER_NOT_FOUND,
      `Sender ${senderId} not found`,
    );
  }

  static receiverNotFound(receiverId: string): never {
    throw new UserError(
      UserErrorCode.RECEIVER_NOT_FOUND,
      `Receiver ${receiverId} not found`,
    );
  }

  static currencyMismatch(senderCurrency: string, transferCurrency: string): never {
    throw new UserError(
      UserErrorCode.CURRENCY_MISMATCH,
      `Sender account currency is ${senderCurrency}, transfer currency is ${transferCurrency}`,
    );
  }

  static insufficientBalance(available: number, currency: string, requested: number): never {
    throw new UserError(
      UserErrorCode.INSUFFICIENT_BALANCE,
      `Insufficient balance: available ${available} ${currency}, requested ${requested}`,
    );
  }

  static insufficientRevertBalance(receiverId: string, transferId: string): never {
    throw new UserError(
      UserErrorCode.INSUFFICIENT_REVERT_BALANCE,
      `Receiver ${receiverId} has insufficient funds to revert transfer ${transferId}`,
    );
  }
}
