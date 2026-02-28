import { Inject, Injectable } from '@nestjs/common';
import Redis from 'ioredis';
import Redlock, { Lock, RedlockAbortSignal } from 'redlock';
import { REDIS_CLIENT } from '../redis/redis.constants';
import { REDLOCK_CONFIG, RedlockConfig } from './redlock.config';

@Injectable()
export class RedlockService {
  private readonly redlock: Redlock;

  constructor(
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
    @Inject(REDLOCK_CONFIG) private readonly config: RedlockConfig,
  ) {
    this.redlock = new Redlock([this.redis], this.config);
  }

  async acquire(resources: string[], duration: number): Promise<Lock> {
    return this.redlock.acquire(resources, duration);
  }

  async release(lock: Lock): Promise<void> {
    await this.redlock.release(lock);
  }

  async extend(lock: Lock, duration: number): Promise<Lock> {
    return this.redlock.extend(lock, duration);
  }

  async using<T>(
    resources: string[],
    duration: number,
    fn: (signal: RedlockAbortSignal) => Promise<T>,
  ): Promise<T> {
    return this.redlock.using(resources, duration, fn);
  }
}
