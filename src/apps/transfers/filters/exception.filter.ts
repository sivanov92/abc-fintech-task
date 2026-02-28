import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import { CommonErrorCode } from '../../../libs/shared/errors/common-error-codes.enum';
import { AppError } from '../../../libs/shared/errors/app.error';
import { TransferErrorCode } from '../../../libs/transfers/errors/transfer-error-codes.enum';
import { Response } from 'express';
import { UserErrorCode } from '../../../libs/transfers/errors/user-error-codes.enum';

@Catch()
export class CustomExceptionFilter implements ExceptionFilter {
  public catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    if (!(exception instanceof AppError)) {
      response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        code: 'INTERNAL_ERROR',
      });
      return;
    }

    // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
    if (exception.code === TransferErrorCode.TRANSFER_ALREADY_EXISTS) {
      response.status(HttpStatus.ACCEPTED).json({});
      return;
    }

    let responseErrorCode: string = CommonErrorCode.INTERNAL_ERROR;
    //TODO Bogus codes
    switch (exception.code) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
      case TransferErrorCode.TRANSFER_NOT_FOUND:
      // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison,no-fallthrough
      case UserErrorCode.RECEIVER_NOT_FOUND:
        responseErrorCode = UserErrorCode.SENDER_NOT_FOUND;
        break;
      default:
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        responseErrorCode = TransferErrorCode.TRANSFER_NOT_FOUND;
        break;
    }

    response.status(HttpStatus.NOT_FOUND).json({
      code: responseErrorCode,
    });
  }
}
