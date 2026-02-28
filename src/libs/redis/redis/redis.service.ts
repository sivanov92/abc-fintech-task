import { Inject, Injectable } from '@nestjs/common';
import Redis from 'ioredis';
import { REDIS_CLIENT } from './redis.constants';

@Injectable()
export class RedisService {
  private readonly DEFAULT_TTL = 60 * 60 * 24;

  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  async hSet(key: string, fields: Record<string, string>): Promise<void> {
    await this.redis.hset(key, fields);
    await this.expire(key, this.DEFAULT_TTL);
  }

  async hGetAll(key: string): Promise<Record<string, string>> {
    return (await this.redis.hgetall(key)) ?? {};
  }

  async hDel(key: string): Promise<void> {
    await this.redis.hdel(key);
  }

  private async expire(key: string, seconds: number): Promise<void> {
    await this.redis.expire(key, seconds);
  }
}
