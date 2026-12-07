import { Inject, Injectable, Logger, OnApplicationShutdown, OnModuleInit } from '@nestjs/common';
import { REDIS_CLIENT } from '../../../constant';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleInit, OnApplicationShutdown {
  private readonly logger = new Logger(RedisService.name);
  constructor(
    @Inject(REDIS_CLIENT)
    private readonly redis: Redis,
  ) {}

  async onModuleInit(): Promise<void> {
    try {
      await this.redis.ping();
      this.logger.log('Redis is healthy');
    } catch (error) {
      this.logger.log('Redis health is failed');
    }
  }

  // get the redis cached data
  async get<T>(key: string): Promise<T | null> {
    try {
      const value = await this.redis.get(key);

      if (!value) return null;

      return JSON.parse(value) as T;
    } catch (error) {
      this.logger.error(`Redis GET failed: ${key}`);

      return null;
    }
  }

  // set the reduis key
  async set<T>(key: string, value: T, ttl: number): Promise<Boolean> {
    try {
      await this.redis.set(key, JSON.stringify(value), 'EX', ttl);
      return true;
    } catch (error) {
      this.logger.error(`Redis key set failed ${error}`);
      return false;
    }
  }

  //  Delete keys matching a pattern.,Uses SCAN instead of KEYS to avoid blocking Redis.

  async delByPattern(pattern: string): Promise<void> {
    try {
      let cursor = '0';

      do {
        const [nextCursor, keys] = await this.redis.scan(cursor, 'MATCH', pattern, 'COUNT', 100);

        cursor = nextCursor;

        if (keys.length > 0) {
          await this.redis.del(...keys);
        }
      } while (cursor !== '0');
    } catch (error) {
      this.logger.error(`Redis pattern deletion failed: ${pattern}`);
    }
  }

  // delete redis key setup
  async delete(key: string): Promise<void> {
    try {
      await this.redis.del(key);
    } catch (error) {
      this.logger.error(`Redis key delete failed: ${key}`);
    }
  }

  // Check Redis connection.
  async ping(): Promise<boolean> {
    try {
      return (await this.redis.ping()) === 'PONG';
    } catch {
      return false;
    }
  }

  // clsoe the redis when application shutdown
  async onApplicationShutdown(): Promise<void> {
    await this.redis.quit();
  }
}
