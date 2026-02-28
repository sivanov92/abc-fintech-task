import { AppError } from '../../shared/errors/app.error';
import { TransferErrorCode } from './transfer-error-codes.enum';

export class TransferError extends AppError {
  private constructor(code: TransferErrorCode, message: string) {
    super(code, message);
  }

  static notFound(transferId: string): never {
    throw new TransferError(
      TransferErrorCode.TRANSFER_NOT_FOUND,
      `Transfer ${transferId} not found`,
    );
  }

  static duplicateReferenceId(referenceId: string): never {
    throw new TransferError(
      TransferErrorCode.DUPLICATE_REFERENCE_ID,
      `Transfer with reference_id ${referenceId} already exists`,
    );
  }

  static senderReceiverSame(): never {
    throw new TransferError(
      TransferErrorCode.SENDER_RECEIVER_SAME,
      'Sender and receiver must be different',
    );
  }

  static alreadyExists(referenceId: string): never {
    throw new TransferError(
      TransferErrorCode.TRANSFER_ALREADY_EXISTS,
      `Transfer with reference_id ${referenceId} already exists`,
    );
  }

  static alreadyFailed(transferId: string): never {
    throw new TransferError(
      TransferErrorCode.TRANSFER_ALREADY_FAILED,
      `Transfer ${transferId} is already in a failed state`,
    );
  }
}
