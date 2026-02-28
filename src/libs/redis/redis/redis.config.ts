import { FactoryProvider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { requireEnvVars } from '../../config/config.utils';
import { REDIS_CONFIG } from './redis.constants';


export interface RedisConfig {
  host: string;
  port: number;
  password?: string;
  db: number;
}

export const RedisConfigProvider: FactoryProvider<RedisConfig> = {
  provide: REDIS_CONFIG,
  useFactory: (configService: ConfigService): RedisConfig => {
    requireEnvVars(configService, ['REDIS_HOST']);

    return {
      host: configService.get<string>('REDIS_HOST')!,
      port: configService.get<number>('REDIS_PORT', 6379),
      password: configService.get<string>('REDIS_PASSWORD') || undefined,
      db: configService.get<number>('REDIS_DB', 0),
    };
  },
  inject: [ConfigService],
};
