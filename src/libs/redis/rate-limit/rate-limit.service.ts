import { Inject, Injectable } from '@nestjs/common';
import Redis from 'ioredis';
import { TooManyRequestsError } from '../../shared/errors/too-many-requests.error';
import { REDIS_CLIENT } from '../redis/redis.constants';
import { RATE_LIMIT_CONFIG, RateLimitConfig } from './rate-limit.config';

@Injectable()
export class RateLimitService {
  private readonly RATE_LIMIT_SET = 'rate_limit:sender_ids';

  constructor(
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
    @Inject(RATE_LIMIT_CONFIG) private readonly config: RateLimitConfig,
  ) {}

  async checkUserThroughput(senderId: string): Promise<void> {
    const { windowMs, maxRequests } = this.config;
    const key = this.getRateLimiterKey(senderId);
    const now = Date.now();

    // TODO: Implement the actual window
    const senderRequestCount = await this.redis.zadd(
      this.RATE_LIMIT_SET,
      'INCR',
      key,
    );

    if (senderRequestCount >= maxRequests) {
      throw new TooManyRequestsError(senderId, maxRequests, windowMs);
    }
  }

  private getRateLimiterKey(senderId: string): string {
    return `rate_limit:transfer:${senderId}`;
  }
}
