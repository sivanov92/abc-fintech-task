import { FactoryProvider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { requireEnvVars } from '../config/config.utils';
import { MONGODB_CONFIG } from './mongodb.constants';

export interface MongodbConfig {
  host: string;
  port: number;
  user?: string;
  pass?: string;
  db: string;
  uri: string;
}

export const MongodbConfigProvider: FactoryProvider<MongodbConfig> = {
  provide: MONGODB_CONFIG,
  useFactory: (configService: ConfigService): MongodbConfig => {
    requireEnvVars(configService, ['MONGO_HOST', 'MONGO_DB']);

    const host = configService.get<string>('MONGO_HOST')!;
    const port = configService.get<number>('MONGO_PORT', 27017);
    const user = configService.get<string>('MONGO_USER');
    const pass = configService.get<string>('MONGO_PASS');
    const db = configService.get<string>('MONGO_DB')!;

    const auth =
      user && pass
        ? `${encodeURIComponent(user)}:${encodeURIComponent(pass)}@`
        : '';

    return {
      host,
      port,
      user,
      pass,
      db,
      uri: `mongodb://${auth}${host}:${port}/${db}`,
    };
  },
  inject: [ConfigService],
};
