import { Injectable } from '@nestjs/common';
import { createHash } from 'crypto';
import { ObjectLiteral, SelectQueryBuilder } from 'typeorm';

import { RedisService } from '../redis/redis.service';
import { PaginationDto } from './dto/pagination.dto';

import {
  IPaginationMeta,
  IServiceResponse,
} from '../../../common/interceptor/transform.interceptor';

@Injectable()
export class PaginationService {
  constructor(private readonly redisService: RedisService) {}

  // Generate a unique cache key for each pagination query.
  createCacheKey(resource: string, filters: Record<string, unknown>, scope = 'global'): string {
    const hashed = createHash('sha256').update(JSON.stringify(filters)).digest('hex');

    return `pagination:${resource}:${scope}:${hashed}`;
  }

  // Reusable pagination for TypeORM entities.
  async pagination<T extends ObjectLiteral>(
    queryBuilder: SelectQueryBuilder<T>,
    paginationDto: PaginationDto,
    cacheKey: string,
    ttl?: number,
    message?: string,
  ): Promise<IServiceResponse<T[]>> {
    const { page = 1, limit = 10 } = paginationDto;

    const cachedData = await this.redisService.get<IServiceResponse<T[]>>(cacheKey);

    if (cachedData) return cachedData;

    const skip = (page - 1) * limit;

    const [items, total] = await queryBuilder.skip(skip).take(limit).getManyAndCount();

    const result: IServiceResponse<T[]> = {
      ...(message && { message }),
      data: items,
      meta: this.createMeta(page, limit, total),
    };

    await this.redisService.set(cacheKey, result, Number(ttl));

    return result;
  }

  // Reusable pagination for flat/raw query results.
  async rawPagination<R>(
    queryBuilder: SelectQueryBuilder<ObjectLiteral>,
    paginationDto: PaginationDto,
    cacheKey: string,
    ttl?: number,
    message?: string,
  ): Promise<IServiceResponse<R[]>> {
    const { page = 1, limit = 10 } = paginationDto;

    const cachedData = await this.redisService.get<IServiceResponse<R[]>>(cacheKey);

    if (cachedData) return cachedData;

    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      queryBuilder.clone().skip(skip).take(limit).getRawMany<R>(),

      queryBuilder.clone().getCount(),
    ]);

    const result: IServiceResponse<R[]> = {
      ...(message && { message }),
      data: items,
      meta: this.createMeta(page, limit, total),
    };

    await this.redisService.set(cacheKey, result, Number(ttl));

    return result;
  }

  // Build common pagination metadata.
  private createMeta(page: number, limit: number, total: number): IPaginationMeta {
    const totalPages = Math.ceil(total / limit);

    return {
      page,
      limit,
      total,
      currentPage: page,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    };
  }
}
