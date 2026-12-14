import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { configService } from './config/database/database.config';
import { RequestLoggerMiddleware } from './middleware/logger/logger.middleware';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { AuthModule } from './module/auth/auth.module';
import { UserModule } from './module/user/user.module';
import { RedisModule } from './module/common/redis/redis.module';
import configuration from './constant/configuration';
import { HealthController } from './module/common/health/health.controller';
import { TurnstileModule } from 'nest-cloudflare-turnstile';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
    }),

    TypeOrmModule.forRootAsync(configService),
    TurnstileModule.forRootAsync({
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => {
        //  get environment string using your exact configuration namespace layout path!
        const currentEnv = configService.get<string>('app.env');
        const shouldSkip = currentEnv === 'development' || currentEnv === 'test';

        return {
          secretKey: configService.get<string>('cloudflare.turnstileSecretKey'),

          tokenResponse: (req) => {
            const token =
              req.headers?.['cf-turnstile-response'] ||
              req.body?.['cf-turnstile-response'] ||
              req.body?.['turnstileToken'];

            console.log(
              `🛡️ [Turnstile Interaction] Extracted Token: ${token ? '✅ Found' : '❌ Missing'}`,
            );
            return token;
          },

          skipIf: shouldSkip,
        };
      },
    }),

    ThrottlerModule.forRoot({
      throttlers: [
        {
          name: 'short',
          ttl: 1000,
          limit: 5,
        },
        {
          name: 'mediun',
          ttl: 10000,
          limit: 5,
        },
        {
          name: 'long',
          ttl: 60000,
          limit: 100,
        },
      ],
      errorMessage: 'Too many requests. Please try again later.',
    }),

    AuthModule,

    UserModule,
    RedisModule,
  ],

  controllers: [HealthController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestLoggerMiddleware).forRoutes({
      path: '*path',
      method: RequestMethod.ALL,
    });
  }
}
