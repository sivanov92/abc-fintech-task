import { FactoryProvider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RATE_LIMIT_CONFIG, RateLimitConfig } from './rate-limit.config';

export const RateLimitConfigProvider: FactoryProvider<RateLimitConfig> = {
  provide: RATE_LIMIT_CONFIG,
  useFactory: (configService: ConfigService): RateLimitConfig => ({
    windowMs: configService.get<number>('RATE_LIMIT_WINDOW_MS', 60_000),
    maxRequests: configService.get<number>('RATE_LIMIT_MAX_REQUESTS', 10),
  }),
  inject: [ConfigService],
};
