import { FactoryProvider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_CONFIG } from './config.constants';

export interface AppConfig {
  port: number;
}

export const AppConfigProvider: FactoryProvider<AppConfig> = {
  provide: APP_CONFIG,
  useFactory: (configService: ConfigService): AppConfig => ({
    port: configService.get<number>('PORT', 3000),
  }),
  inject: [ConfigService],
};
