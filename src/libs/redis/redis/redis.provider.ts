import { FactoryProvider } from '@nestjs/common';
import Redis from 'ioredis';
import { REDIS_CLIENT, REDIS_CONFIG } from './redis.constants';
import { RedisConfig } from './redis.config';

export const RedisClientProvider: FactoryProvider<Redis> = {
  provide: REDIS_CLIENT,
  useFactory: (config: RedisConfig): Redis => {
    return new Redis({
      host: config.host,
      port: config.port,
      password: config.password,
      db: config.db,
      maxRetriesPerRequest: null,
      enableReadyCheck: true,
      lazyConnect: false,
    });
  },
  inject: [REDIS_CONFIG],
};
