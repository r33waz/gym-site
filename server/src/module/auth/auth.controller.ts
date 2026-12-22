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
import { Request, Response } from 'express';
import {
  ACCESS_COOKIE,
  getAccessCookieClearOptions,
  getAccessCookieOptions,
  getRefreshCookieClearOptions,
  getRefreshCookieOptions,
  REFRESH_COOKIE,
} from './utils/auth-cookie.config';
import { ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from './guard/jwt-auth.guard';
import { TurnstileGuard } from '../../shared/guard/turnstileGuard.guard';
import { UserThrottlerGuard } from '../../shared/guard/throttleGuratd.guard';
import {
  ForgetPassword,
  ResendVerificationDto,
  ResetPassword,
  VerifyEmailDto,
} from './dto/auth.dto';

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
  // @UseGuards(UserThrottlerGuard)
  @HttpCode(HttpStatus.OK)
  async login(
    @Body()
    dto: LoginDto,
    @Req() request: Request,
    @Res({ passthrough: true })
    response: Response,
  ) {
    const clientIp =
      (request?.headers['cf-connecting-ip'] as string) ||
      (request?.ips?.length ? request?.ips[0] : request?.ip);

    const result = await this.authService.login(dto, request.headers['user-agent'], clientIp);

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

  @Post('/verify-email')
  @HttpCode(HttpStatus.OK)
  async verifyEmail(@Body() dto: VerifyEmailDto) {
    await this.authService.verifyEmail(dto?.token);
    return { message: 'Email verification sucessfull' };
  }

  @Post('resend-verification')
  @UseGuards(UserThrottlerGuard)
  @HttpCode(HttpStatus.OK)
  async resendVerification(@Body() dto: ResendVerificationDto) {
    await this.authService.resendVerification(dto.email);
    return {
      message: 'If the account is pending verification, a verification email has been sent.',
    };
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  async forgotPassword(@Body() dto: ForgetPassword) {
    await this.authService.forgotPassword(dto?.email);
    return {
      message: 'Password reset: a verification email has been sent.',
    };
  }
  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  async resetPassword(@Body() dto: ResetPassword) {
    await this.authService.resetPassword(dto?.token, dto?.password);
    return {
      message: 'Password updated. Please sign in with your new password.',
    };
  }
}
