import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import helmet from 'helmet';

import { configService } from './config/database/database.config';
import { RequestLoggerMiddleware } from './middleware/logger/logger.middleware';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { AuthModule } from './module/auth/auth.module';
import { UserModule } from './module/user/user.module';
import { RedisModule } from './module/common/redis/redis.module';
import configuration from './constant/configuration';
import { HealthController } from './module/common/health/health.controller';
import { MailModule } from './module/common/mail/mail.module';
import { OrganizationModule } from './module/organization/organization.module';
import { OrganizationMembersModule } from './module/organization-members/organization-members.module';
import { LocationModule } from './module/common/location/location.module';
import { AddressModule } from './module/common/address/address.module';
import { RolesModule } from './module/roles/roles.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      // envFilePath: [`.env.${process.env.NODE_ENV ?? 'development'}`, '.env'],
      load: [configuration],
    }),

    TypeOrmModule.forRootAsync(configService),

    ThrottlerModule.forRoot({
      throttlers: [
        {
          name: 'short',
          ttl: 1000,
          limit: 5,
        },
        {
          name: 'medium',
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
    MailModule,
    OrganizationModule,
    OrganizationMembersModule,
    LocationModule,
    AddressModule,
    RolesModule,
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
    consumer.apply(RequestLoggerMiddleware, helmet()).forRoutes({
      path: '*path',
      method: RequestMethod.ALL,
    });
  }
}
