import { FactoryProvider } from '@nestjs/common';
import { Connection, createConnection } from 'mongoose';
import { MONGODB_CONFIG, MONGOOSE_CONNECTION } from './mongodb.constants';
import { MongodbConfig } from './mongodb.config';

export const MongooseConnectionProvider: FactoryProvider<Promise<Connection>> =
  {
    provide: MONGOOSE_CONNECTION,
    useFactory: async (config: MongodbConfig): Promise<Connection> => {
      return createConnection(config.uri).asPromise();
    },
    inject: [MONGODB_CONFIG],
  };
