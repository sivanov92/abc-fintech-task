import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { AppError } from '../errors/app.error';
import { CommonErrorCode } from '../errors/common-error-codes.enum';
import { TransferErrorCode } from '../../transfers/errors/transfer-error-codes.enum';
import { UserErrorCode } from '../../transfers/errors/user-error-codes.enum';

const ERROR_STATUS_MAP: Record<string, HttpStatus> = {
  [CommonErrorCode.INTERNAL_ERROR]: HttpStatus.INTERNAL_SERVER_ERROR,
  [CommonErrorCode.RATE_LIMIT_EXCEEDED]: HttpStatus.TOO_MANY_REQUESTS,

  [TransferErrorCode.TRANSFER_NOT_FOUND]: HttpStatus.NOT_FOUND,
  [TransferErrorCode.TRANSFER_ALREADY_EXISTS]: HttpStatus.CONFLICT,
  [TransferErrorCode.DUPLICATE_REFERENCE_ID]: HttpStatus.CONFLICT,
  [TransferErrorCode.SENDER_RECEIVER_SAME]: HttpStatus.UNPROCESSABLE_ENTITY,
  [TransferErrorCode.TRANSFER_ALREADY_FAILED]: HttpStatus.CONFLICT,

  [UserErrorCode.SENDER_NOT_FOUND]: HttpStatus.NOT_FOUND,
  [UserErrorCode.RECEIVER_NOT_FOUND]: HttpStatus.NOT_FOUND,
  [UserErrorCode.CURRENCY_MISMATCH]: HttpStatus.UNPROCESSABLE_ENTITY,
  [UserErrorCode.INSUFFICIENT_BALANCE]: HttpStatus.UNPROCESSABLE_ENTITY,
  [UserErrorCode.INSUFFICIENT_REVERT_BALANCE]: HttpStatus.UNPROCESSABLE_ENTITY,
};

@Catch(AppError)
export class AppErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger(AppErrorFilter.name);

  catch(exception: AppError, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const status = ERROR_STATUS_MAP[exception.code] ?? HttpStatus.INTERNAL_SERVER_ERROR;

    if (status >= 500) {
      this.logger.error(exception.message, exception.stack);
    }

    response.status(status).json({
      statusCode: status,
      code: exception.code,
      message: exception.message,
    });
  }
}
