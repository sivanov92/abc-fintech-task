import { FactoryProvider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { REDLOCK_CONFIG, RedlockConfig } from './redlock.config';

export const RedlockConfigProvider: FactoryProvider<RedlockConfig> = {
  provide: REDLOCK_CONFIG,
  useFactory: (configService: ConfigService): RedlockConfig => ({
    driftFactor: configService.get<number>('REDLOCK_DRIFT_FACTOR', 0.01),
    retryCount: configService.get<number>('REDLOCK_RETRY_COUNT', 3),
    retryDelay: configService.get<number>('REDLOCK_RETRY_DELAY', 200),
    retryJitter: configService.get<number>('REDLOCK_RETRY_JITTER', 100),
  }),
  inject: [ConfigService],
};
