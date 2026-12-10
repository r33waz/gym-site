import { Global, Logger, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import { REDIS_CLIENT } from '../../../constant';
import { RedisService } from './redis.service';

@Global()
@Module({
  providers: [
    {
      provide: REDIS_CLIENT,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const logger = new Logger('Redis');

        const redis = new Redis({
          host: config.getOrThrow<string>('redis.host'),
          port: config.get<number>('redis.port', 6379),
          password: config.get<string>('redis.password') || undefined,

          // Enable TLS for Upstash production Redis.
          ...(config.get<boolean>('redis.tls') && {
            tls: {},
          }),

          keyPrefix: config.get<string>('redis.keyPrefix', 'gym:'),

          connectTimeout: 10000,
          commandTimeout: 5000,
          maxRetriesPerRequest: 3,
          enableReadyCheck: true,

          retryStrategy(times) {
            return Math.min(times * 500, 5000);
          },
        });

        redis.on('connect', () => {
          logger.log('Connecting to Redis...');
        });

        redis.on('ready', () => {
          logger.log('Redis connection established');
        });

        redis.on('error', (error) => {
          logger.error(`Redis connection error: ${error.message}`);
        });

        redis.on('reconnecting', () => {
          logger.warn('Reconnecting to Redis...');
        });

        return redis;
      },
    },
    RedisService,
  ],
  exports: [RedisService],
})
export class RedisModule {}
