import { FactoryProvider } from '@nestjs/common';
import * as amqp from 'amqplib';
import { RabbitmqError } from './errors/rabbitmq.errors';
import { RabbitmqConfig } from './rabbitmq.config';
import { RABBITMQ_CHANNEL, RABBITMQ_CONFIG } from './rabbitmq.constants';

export const RabbitmqChannelProvider: FactoryProvider<Promise<amqp.Channel>> = {
  provide: RABBITMQ_CHANNEL,
  useFactory: async (config: RabbitmqConfig): Promise<amqp.Channel> => {
    const connection = await amqp
      .connect(config.url)
      .catch((error: unknown) =>
        RabbitmqError.connectionFailed(config.host, error),
      );

    return await connection
      .createChannel()
      .catch((error: unknown) => RabbitmqError.channelCreationFailed(error));
  },
  inject: [RABBITMQ_CONFIG],
};
