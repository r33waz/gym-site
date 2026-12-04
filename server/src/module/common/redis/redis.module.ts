import { Global, Logger, Module } from '@nestjs/common';
import { RedisService } from './redis.service';
import { REDIS_CLIENT } from '../../../constant';
import { ConfigService } from '@nestjs/config';
import { Redis } from 'ioredis';

@Global()
@Module({
  providers: [
    {
      provide: REDIS_CLIENT,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const ttlEnabled = config.get<boolean>('redis.tts');

        // creating the instance of the  redis
        const redis = new Redis({
          host: config.getOrThrow<string>('redis.host'),
          port: config.getOrThrow<number>('redis.port'),
          password: config.getOrThrow<string>('redis.password') || undefined,

          // enablke the tls for the upstash production Redis
          ...(ttlEnabled && {
            tls: {},
          }),

          // credis connection setting

          connectTimeout: 10000,
          commandTimeout: 5000,
          maxRetriesPerRequest: 3,
          enableReadyCheck: true,

          // retry  connection with increasing delay
          // Retry connection with increasing delay.
          retryStrategy(times) {
            return Math.min(times * 500, 5000);
          },
        });
        const logger = new Logger('Redis');
        redis.on('connect', () => {
          logger.log('Redis Connecting...');
        });

        redis.on('ready', () => {
          logger.log('Redis started sucessfully');
        });

        redis.on('error', (error) => {
          logger.log(`Redis connection error: ${error}`);
        });

        redis.on('reconnecting', () => {
          logger.log('Redis reconnectiong');
        });

        return redis;
      },
    },
    RedisService,
  ],

  exports: [RedisService],
})
export class RedisModule {}
