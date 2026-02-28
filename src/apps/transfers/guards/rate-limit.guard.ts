import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { RateLimitService } from '../../../libs/redis/rate-limit/rate-limit.service';
import { CreateTransferRequest } from '../api/requests/create-transfer.request';

@Injectable()
export class RateLimitGuard implements CanActivate {
  constructor(private readonly rateLimitService: RateLimitService) {}

  public async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context
      .switchToHttp()
      .getRequest() as CreateTransferRequest;

    if (request?.sender_id) {
      throw new Error('Sender ID is required');
    }

    await this.rateLimitService.checkUserThroughput(request.sender_id);
    return true;
  }
}
