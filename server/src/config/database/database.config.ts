import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleAsyncOptions, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { DataSource, DataSourceOptions } from 'typeorm';
import { join, resolve } from 'path';
import * as dotenv from 'dotenv';
import { DatabaseQuerySubscriber } from './database-query.subscriber';

/**
 * Load environment variables.
 *
 * Development: .env.development
 * Production:  .env.production
 */
dotenv.config({
  path: resolve(process.cwd(), `.env.${process.env.NODE_ENV ?? 'development'}`),
});

/**
 * Entity and migration paths.
 */
const entitiesPath = join(__dirname, '..', '..', 'module', '**', 'entities', '*.entity.{ts,js}');

const migrationsPath = join(__dirname, '..', '..', 'migrations', '*.{ts,js}');

/**
 * PostgreSQL options type.
 */
type PostgresOptions = Extract<DataSourceOptions, { type: 'postgres' }>;

/**
 * Read required environment variables.
 */
function getRequiredEnv(name: string): string {
  const value = process.env[name];

  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value.trim();
}

/**
 * Build Neon PostgreSQL configuration.
 */
function getDatabaseOptions(connectionString: string): PostgresOptions {
  return {
    type: 'postgres',

    // Neon connection URL.
    url: connectionString,

    // Connection pool settings.
    extra: {
      max: Number(process.env.DB_POOL_MAX ?? 10),
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    },
  };
}

/**
 * NestJS TypeORM configuration.
 *
 * Uses the pooled Neon connection.
 */
export const configService: TypeOrmModuleAsyncOptions = {
  inject: [ConfigService],

  useFactory: (config: ConfigService): TypeOrmModuleOptions => {
    const primaryDataBase = config.getOrThrow<string>('database.url');
    const replicaDataDase = config.getOrThrow<string>('database.replicaUrl');

    const poolMax = config.get<number>('database.poolMax', 10);

    console.log('Neon database configuration loaded:', {
      type: 'postgres',
      connection: 'pooled',
      nodeEnv: config.get<string>('app.env'),
    });

  return {
    type: 'postgres',

    // Primary and read replica connections.
    replication: {
      defaultMode: 'slave',

      master: {
        url: primaryDataBase,
      },

      slaves: [
        {
          url: replicaDataDase,
        },
      ],
    },

    // Shared connection pool settings.
    extra: {
      max: poolMax,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    },

    entities: [entitiesPath],
    migrations: [migrationsPath],

    migrationsTableName: 'migrations',

    autoLoadEntities: true,

    synchronize: false,
    migrationsRun: false,
    // logging: ['query', 'error'],
    // subscribers: [DatabaseQuerySubscriber],
    // logging: config.get<boolean>('database.logging', false),
  };
},
}

/**
 * TypeORM CLI DataSource.
 *
 * Uses only the direct primary connection.
 * Never run migrations against a replica.
 */
const dataSource = new DataSource({
  ...getDatabaseOptions(getRequiredEnv('DATABASE_DIRECT_URL')),

  entities: [entitiesPath],
  migrations: [migrationsPath],

  migrationsTableName: 'migrations',

  synchronize: false,

  logging: process.env.NODE_ENV !== 'production',
});

export default dataSource;
