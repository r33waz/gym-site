import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { UpdateUserDto } from './dto/update-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';
import { RedisService } from '../common/redis/redis.service';
import { UserpaginationDto } from './dto/user-pagination.dto';
import { PaginationService } from '../common/pagination/pagination.service';
import { IServiceResponse } from '../../common/interceptor/transform.interceptor';
import { IUserListItem } from './types';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly redisService: RedisService,
    private readonly paginationService: PaginationService,
  ) {}

  async findAll(dto: UserpaginationDto): Promise<IServiceResponse<IUserListItem[]>> {
    const { limit = 10, page = 1, search, sortBy = 'createdAt', sortOrder = 'DESC' } = dto;

    // Generate cache key based on pagination and search filters.
    const cacheKey = this.paginationService.createCacheKey('users', {
      page,
      limit,
      search: search?.trim().toLowerCase() ?? '',
      sortBy,
      sortOrder,
    });

    const queryBuilder = this.userRepository
      .createQueryBuilder('user')
      .select([
        'user.id',
        'id',
        'user.firstName',
        'user.firstName',
        'user.lastName',
        'user.phoneNumber',
        'user.createdAt',
      ])
      .leftJoin('user.auth', 'auth')
      .select('auth.email')
      .select('auth.status')
      .select('auth.isEmailVerified')
      .select('auth.isPhoneVerified');

    // Search users by name, phone number, or email.
    if (search?.trim()) {
      queryBuilder.andWhere(
        `(
        user.firstName ILIKE :search OR
        user.middleName ILIKE :search OR
        user.lastName ILIKE :search OR
        user.phoneNumber ILIKE :search OR
        auth.email ILIKE :search
      )`,
        { search: `%${search.trim()}%` },
      );
    }

    // Allow only predefined sorting columns.
    const sortColumns: Record<string, string> = {
      firstName: 'user.firstName',
      lastName: 'user.lastName',
      createdAt: 'user.createdAt',
    };

    queryBuilder.orderBy(
      sortColumns[sortBy] ?? 'user.createdAt',
      sortOrder === 'ASC' ? 'ASC' : 'DESC',
    );

    // Execute reusable raw pagination.
    return this.paginationService.rawPagination<IUserListItem>(
      queryBuilder,
      dto,
      cacheKey,
      300,
    );
  }

  async findById(userId: string) {
    const cashedKey = `user:profile:${userId}`;
    const cashedUser = await this.redisService.get(cashedKey);
    if (cashedUser) {
      console.log(`Cache hit for user: ${userId}`);
      return cashedUser;
    }
    const user = await this.userRepository
      .createQueryBuilder('user')
      .leftJoin('user.auth', 'auth')
      .select([
        'user.id',
        'user.firstName',
        'user.middleName',
        'user.lastName',
        'user.phoneNumber',
        'user.createdAt',
      ])
      .addSelect(['auth.email', 'auth.status', 'auth.isEmailVerified', 'auth.isPhoneVerified'])
      .where('user.id=:userId', { userId })
      .getOne();
    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.redisService.set(cashedKey, user, 900);
    return user;
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<{ message: string }> {
    try {
      const user = await this.userRepository.findOne({
        where: { id: id },
      });

      if (!user) {
        throw new NotFoundException('User not found');
      }

      Object.assign(user, updateUserDto);

      await this.userRepository.save(user);

      await this.redisService.delete(`user:profile:${id}`);

      return {
        message: 'User updated successfully',
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }

      throw new InternalServerErrorException('Failed to update user');
    }
  }

  remove(id: number) {
    return `This action removes a #${id} user`;
  }
}
