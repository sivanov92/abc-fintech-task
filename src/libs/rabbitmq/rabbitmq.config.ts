import { FactoryProvider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { requireEnvVars } from '../config/config.utils';
import { RABBITMQ_CONFIG } from './rabbitmq.constants';

export interface RabbitmqConfig {
  host: string;
  port: number;
  user: string;
  pass: string;
  vhost: string;
  url: string;
}

export const RabbitmqConfigProvider: FactoryProvider<RabbitmqConfig> = {
  provide: RABBITMQ_CONFIG,
  useFactory: (configService: ConfigService): RabbitmqConfig => {
    requireEnvVars(configService, ['RABBITMQ_HOST']);

    const host = configService.get<string>('RABBITMQ_HOST')!;
    const port = configService.get<number>('RABBITMQ_PORT', 5672);
    const user = configService.get<string>('RABBITMQ_USER', 'guest');
    const pass = configService.get<string>('RABBITMQ_PASS', 'guest');
    const vhost = configService.get<string>('RABBITMQ_VHOST', '/');

    return {
      host,
      port,
      user,
      pass,
      vhost,
      url: `amqp://${encodeURIComponent(user)}:${encodeURIComponent(pass)}@${host}:${port}/${encodeURIComponent(vhost)}`,
    };
  },
  inject: [ConfigService],
};
