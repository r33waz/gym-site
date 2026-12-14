import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  Req,
  Res,
  UseGuards,
  Get,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { CreateAuthtDto } from './dto/create-auth.dto';
import { ConfigService } from '@nestjs/config';
import { LoginDto } from './dto/login.dto';
import { Request, response, Response } from 'express';
import {
  ACCESS_COOKIE,
  getAccessCookieClearOptions,
  getAccessCookieOptions,
  getRefreshCookieClearOptions,
  getRefreshCookieOptions,
  REFRESH_COOKIE,
} from './utils/auth-cookie.config';
import { Throttle } from '@nestjs/throttler';
import { ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from './guard/jwt-auth.guard';
import { TurnstileGuard } from '../../common/guard/turnstileGuard.guard';

@ApiTags('Auths-apis')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {}

  @Post('signup')
  async create(@Body() createAuthDto: CreateAuthtDto) {
    const result = await this.authService.createAccount(createAuthDto);
    return {
      message: result.message,
    };
  }

  @Post('login')
  @UseGuards(TurnstileGuard)
  @HttpCode(HttpStatus.OK)
  @Throttle({
    short: { limit: 5, ttl: 1000 },
    mediun: { limit: 5, ttl: 10000 },
    long: { limit: 100, ttl: 60000 },
  })
  async login(
    @Body()
    dto: LoginDto,
    @Req() request: Request,
    @Res({ passthrough: true })
    response: Response,
  ) {
    const result = await this.authService.login(dto, request.headers['user-agent'], request.ip);

    response.cookie(
      ACCESS_COOKIE,
      result.token.accessToken,
      getAccessCookieOptions(this.configService),
    );

    response.cookie(
      REFRESH_COOKIE,
      result.token.refreshToken,
      getRefreshCookieOptions(this.configService),
    );

    return {
      message: result.message,
    };
  }

  @Get('refresh-token')
  @HttpCode(HttpStatus.OK)
  async refreshToken(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
    const oldRefreshToken = request.cookies?.[REFRESH_COOKIE];
    if (!oldRefreshToken) {
      throw new UnauthorizedException('Refresh token missing');
    }

    const userIp = request.ip;
    const userAgent = request?.headers['user-agent'] ?? undefined;

    const result = await this.authService.refreshToken(oldRefreshToken, userIp, userAgent);

    response.cookie(
      ACCESS_COOKIE,
      result.tokens.accessToken,
      getAccessCookieOptions(this.configService),
    );
    response.cookie(
      REFRESH_COOKIE,
      result.tokens.refreshToken,
      getRefreshCookieOptions(this.configService),
    );

    return;
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
    const refreshToken = request?.cookies?.[REFRESH_COOKIE];

    if (refreshToken) {
      await this.authService.logout(refreshToken);
    }

    response.clearCookie(ACCESS_COOKIE, getAccessCookieClearOptions(this.configService));
    response.clearCookie(REFRESH_COOKIE, getRefreshCookieClearOptions(this.configService));

    return {
      message: 'Logout successful',
    };
  }
}
