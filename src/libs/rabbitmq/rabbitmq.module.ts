import { DynamicModule, Global, Module } from '@nestjs/common';
import { RabbitmqConfigProvider } from './rabbitmq.config';
import { RabbitmqChannelProvider } from './rabbitmq.provider';
import { RabbitmqService } from './rabbitmq.service';

@Global()
@Module({})
export class RabbitmqModule {
  static forRoot(): DynamicModule {
    return {
      module: RabbitmqModule,
      providers: [RabbitmqConfigProvider, RabbitmqChannelProvider, RabbitmqService],
      exports: [RabbitmqService],
    };
  }
}
