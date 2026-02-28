import { AppError } from './app.error';
import { CommonErrorCode } from './common-error-codes.enum';

export class TooManyRequestsError extends AppError {
  constructor(senderId: string, maxRequests: number, windowMs: number) {
    super(
      CommonErrorCode.RATE_LIMIT_EXCEEDED,
      `Rate limit exceeded for sender ${senderId}: max ${maxRequests} transfers per ${windowMs / 1000}s`,
    );
  }
}
