import { DynamicModule, Global, Module } from '@nestjs/common';
import { RateLimitConfigProvider } from './rate-limit/rate-limit.provider';
import { RateLimitService } from './rate-limit/rate-limit.service';
import { RedisConfigProvider } from './redis/redis.config';
import { RedisClientProvider } from './redis/redis.provider';
import { RedisService } from './redis/redis.service';
import { RedlockConfigProvider } from './redlock/redlock.provider';
import { RedlockService } from './redlock/redlock.service';

@Global()
@Module({})
export class RedisModule {
  static forRoot(): DynamicModule {
    return {
      module: RedisModule,
      providers: [
        RedisConfigProvider,
        RedisClientProvider,
        RedlockConfigProvider,
        RedlockService,
        RateLimitConfigProvider,
        RateLimitService,
        RedisService,
      ],
      exports: [RedisService, RedlockService, RateLimitService],
    };
  }
}
