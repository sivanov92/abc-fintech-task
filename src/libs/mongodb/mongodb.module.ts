import { DynamicModule, Global, Module } from '@nestjs/common';
import { MongodbConfigProvider } from './mongodb.config';
import { MongooseConnectionProvider } from './mongodb.provider';

@Global()
@Module({})
export class MongodbModule {
  static forRoot(): DynamicModule {
    return {
      module: MongodbModule,
      providers: [MongodbConfigProvider, MongooseConnectionProvider],
      exports: [MongooseConnectionProvider],
    };
  }
}
