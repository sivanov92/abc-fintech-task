import { HttpException, HttpStatus } from '@nestjs/common';

export class TooManyRequestsError extends HttpException {
  constructor(senderId: string, maxRequests: number, windowMs: number) {
    super(
      {
        statusCode: HttpStatus.TOO_MANY_REQUESTS,
        error: 'Too Many Requests',
        message: `Rate limit exceeded for sender ${senderId}: max ${maxRequests} transfers per ${windowMs / 1000}s`,
      },
      HttpStatus.TOO_MANY_REQUESTS,
    );
  }
}
