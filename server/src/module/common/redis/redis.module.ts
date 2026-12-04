import { Global, Module } from '@nestjs/common';
import { RedisService } from './redis.service';
import { REDIS_CLIENT } from '../../../constant';
import { ConfigService } from '@nestjs/config';

@Global()
@Module({
  providers: [
    {
      provide: REDIS_CLIENT,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const ttlEnabled = config.get<boolean>('redis.tts');
      },
    },
    RedisService,
  ],
})
export class RedisModule {}
