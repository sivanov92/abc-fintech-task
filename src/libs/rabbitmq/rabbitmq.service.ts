import { Inject, Injectable } from '@nestjs/common';
import * as amqp from 'amqplib';
import { RABBITMQ_CHANNEL } from './rabbitmq.constants';

@Injectable()
export class RabbitmqService {
  constructor(
    @Inject(RABBITMQ_CHANNEL) private readonly channel: amqp.Channel,
  ) {}

  async assertExchange(
    exchange: string,
    type: 'topic' | 'direct' | 'fanout' | 'headers' = 'topic',
  ): Promise<void> {
    await this.channel.assertExchange(exchange, type, { durable: true });
  }

  publish<T>(exchange: string, routingKey: string, payload: T): void {
    this.channel.publish(
      exchange,
      routingKey,
      Buffer.from(JSON.stringify(payload)),
      { contentType: 'application/json', persistent: true },
    );
  }
}
