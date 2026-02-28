import { Inject, Injectable } from '@nestjs/common';
import Redis from 'ioredis';
import { TooManyRequestsError } from '../../shared/errors/too-many-requests.error';
import { REDIS_CLIENT } from '../redis/redis.constants';
import { RATE_LIMIT_CONFIG, RateLimitConfig } from './rate-limit.config';


@Injectable()
export class RateLimitService {
  constructor(
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
    @Inject(RATE_LIMIT_CONFIG) private readonly config: RateLimitConfig,
  ) {}

  async checkUserThroughput(senderId: string): Promise<void> {
    const { windowMs, maxRequests } = this.config;
    const key = `rate_limit:transfer:${senderId}`;
    const now = Date.now();
    const windowStart = now - windowMs;

    // Atomically remove expired entries and count remaining in one pipeline
    const results = await this.redis
      .pipeline()
      .zremrangebyscore(key, 0, windowStart)
      .zcard(key)
      .exec();

    const count = (results?.[1]?.[1] as number) ?? 0;

    if (count >= maxRequests) {
      throw new TooManyRequestsError(senderId, maxRequests, windowMs);
    }

    // Record the current request — score and member are both the timestamp;
    // unique per ms which is sufficient at this throughput ceiling
    await this.redis
      .pipeline()
      .zadd(key, now, String(now))
      .expire(key, Math.ceil(windowMs / 1000) + 1)
      .exec();
  }
}
