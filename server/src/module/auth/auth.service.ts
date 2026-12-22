import {
  BadRequestException,
  ConflictException,
  HttpException,
  HttpStatus,
  Injectable,
  InternalServerErrorException,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateAuthtDto } from './dto/create-auth.dto';
import { DataSource, EntityManager, IsNull, Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Auth } from './entities/auth.entity';
import { comparePassword, generatePassword } from '../../utils/password.utils';
import { User } from '../user/entities/user.entity';
import { AuthStatus } from '../../constant/enum/common.enum';
import { LoginDto } from './dto/login.dto';
import { RefreshToken } from './entities/refresh-token.entity';
import { LoginHistory } from './entities/login-history.entity';
import { createHash, randomBytes } from 'crypto';
import { StringValue } from 'ms';
import { SwaggerAuth } from '../../shared/decorators/swagger.auth.decorator';
import { MailService } from '../common/mail/mail.service';
import { tokenGenerationUtils } from '../../utils/token.generation.utils';
import { parseExpiryDuration } from '../../utils/duration.util';
import { formatRetryAfter } from '../user/entities/date.utils';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly dataSource: DataSource,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,

    private readonly mailService: MailService,

    //  injecting the respos as the dependency
    @InjectRepository(Auth)
    private readonly authRepository: Repository<Auth>,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    // injecting the refresh token repo as dependency
    @InjectRepository(RefreshToken)
    private readonly refreshTokenRepository: Repository<RefreshToken>,

    // injecting the loginhistory token repo as dependency
    @InjectRepository(LoginHistory)
    private readonly loginHistoryrepository: Repository<LoginHistory>,
  ) {}

  // has refresh token
  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }
  // this created the  both access and refresh token
  private async createTokens(
    auth: Auth,
    userAgent?: string,
    ipAddress?: string,
    manager?: EntityManager,
  ) {
    const accessExpiresIn = this.configService.get<string>('jwt.accessExpiresIn') as StringValue;
    // Generate access token
    const accessToken = await this.jwtService.signAsync(
      {
        sub: auth.user.id,
        authId: auth.id,
      },
      {
        secret: this.configService.getOrThrow<string>('jwt.accessSecret'),
        expiresIn: accessExpiresIn,
      },
    );

    // Generate random refresh token
    const refreshToken = randomBytes(48).toString('hex');

    // Calculate refresh token expiration
    const refreshDays = this.configService.getOrThrow<number>('jwt.refreshExpiresDays');

    const expiresAt = new Date(Date.now() + refreshDays * 24 * 60 * 60 * 1000);

    // Use transaction repository when available
    const repository = manager ? manager.getRepository(RefreshToken) : this.refreshTokenRepository;

    const userRefreshToken = repository.create({
      userAuthId: auth.id,
      tokenHash: this.hashToken(refreshToken),
      userAgent: userAgent ?? null,
      ipAddress: ipAddress ?? null,
      expiresAt,
    });

    await repository.save(userRefreshToken);

    return {
      accessToken,
      refreshToken,
    };
  }

  private async recordLogin(
    authId: string,
    isSuccessful: boolean,
    ipAddress?: string,
    userAgent?: string,
    failureReason?: string,
  ) {
    await this.loginHistoryrepository.save(
      this.loginHistoryrepository.create({
        userAuthId: authId,
        isSuccessful,
        ipAddress: ipAddress ?? null,
        userAgent: userAgent ?? null,
        failureReason: failureReason ?? null,
      }),
    );
  }

  // use blocked verification
  private useLockedVerification(auth: Auth): void {
    if (auth.lockedUntil && auth.lockedUntil > new Date()) {
      const retryAfterSeconds = Math.ceil((auth.lockedUntil.getTime() - Date.now()) / 1000);
      const waitTime = formatRetryAfter(retryAfterSeconds);
      throw new HttpException(
        `Account temporarily locked due to too many attempts. Please try again after ${waitTime} seconds.`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
  }

  // progressiveUserLock
  private async userProgressiveLock(auth: Auth): Promise<void> {
    auth.failedAttempts += 1;
    const todayDate = Date.now();
    if (auth.failedAttempts >= 20) {
      auth.lockedUntil = new Date(todayDate + 24 * 60 * 60 * 1000); // user account locked for 24 hrs
    } else if (auth.failedAttempts >= 15) {
      auth.lockedUntil = new Date(todayDate + 6 * 60 * 60 * 1000); // user accout locked for 6 hrs
    } else if (auth.failedAttempts >= 5) {
      auth.lockedUntil = new Date(todayDate + 1 * 60 * 60 * 1000); // user account locked for 1 hour
    }

    await this.authRepository.save(auth);
  }

  // creating user
  async createAccount(createAuthDto: CreateAuthtDto) {
    const email = createAuthDto.email.trim().toLowerCase();
    const phoneNumber = createAuthDto.phoneNumber;
    const existingEmail = await this.authRepository.findOne({ where: { email } });
    const { rawToken, hashedToken } = tokenGenerationUtils();
    const verificationExpiry = parseExpiryDuration(
      this.configService.get('mail.mailVerificationExpiresIn'),
      '24h',
    );

    if (existingEmail) {
      throw new ConflictException('Email already exists');
    }

    if (phoneNumber) {
      const existingNumber = await this.userRepository.findOne({ where: { phoneNumber } });
      if (existingNumber) {
        throw new ConflictException('Mobile number already exists');
      }
    }

    const hashedPassword = await generatePassword(createAuthDto?.password);

    let result: { email: string; name: string };

    try {
      result = await this.dataSource.transaction(async (manager) => {
        const userRepo = manager.getRepository(User);
        const authRepo = manager.getRepository(Auth);

        const user = userRepo.create({
          firstName: createAuthDto.firstName.trim(),
          middleName: createAuthDto.middleName?.trim() || null,
          lastName: createAuthDto.lastName.trim(),
          phoneNumber: createAuthDto.phoneNumber?.trim() || null,
        });

        const savedUser = await userRepo.save(user);

        const auth = authRepo.create({
          user: savedUser,
          email: createAuthDto.email.trim().toLowerCase(),
          passwordHash: hashedPassword,
          emailVerificationExpiresAt: verificationExpiry.expiresAt,
          emailVerificationTokenHash: hashedToken,
          status: AuthStatus.PENDING_VERIFICATION,
        });

        await authRepo.save(auth);

        return { email: auth.email, name: `${user.firstName} ${user.lastName}` };
      });
    } catch (error: any) {
      if (error.code === '23505') {
        throw new ConflictException('Email or Username already exists');
      }

      throw new InternalServerErrorException('Failed to create account. Changes rolled back.');
    }

    // runs only after the transaction has committed
    this.mailService
      .sendWelcomeMail(result.email, result.name, rawToken)
      .catch((e) => this.logger.error(`Welcome mail failed: ${e.message}`));

    return {
      message: 'Account created successfully',
    };
  }

  // this is private as to record the user login histoy

  async login(dto: LoginDto, userAgent?: string, ipAddress?: string) {
    const userEmail = dto?.email?.trim().toLocaleLowerCase();

    const auth = await this.authRepository
      .createQueryBuilder('auth')
      .addSelect('auth.passwordHash')
      .leftJoinAndSelect('auth.user', 'user')
      .where('LOWER(auth.email) =:userEmail', { userEmail })
      .getOne();
    console.log('🚀 ~ AuthService ~ login ~ auth:', auth);

    if (!auth) {
      throw new UnauthorizedException('Invalid email or password');
    }

    this.useLockedVerification(auth);

    // checking if the user is locked form login or reset password

    if (auth.lockedUntil && auth.lockedUntil > new Date()) {
      const retryAfterSeconds = Math.ceil((auth.lockedUntil.getTime() - Date.now()) / 1000);
      const waitTime = formatRetryAfter(retryAfterSeconds);
      throw new HttpException(
        `Account temporarily locked due to too many attempts. Please try again after ${waitTime} seconds.`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    // record the invalid password attemp
    const validPassword = await comparePassword(dto.password, auth.passwordHash);

    if (!validPassword) {
      // Increment failedAttempts and set lockedUntil if threshold (5, 15, 20) is reached
      await this.userProgressiveLock(auth);
      throw new UnauthorizedException('Invalid email or password');
    }

    await this.authRepository.update(auth?.id, {
      failedAttempts: 0,
      lockedUntil: null,
      lastLoginAt: new Date(),
    });

    await this.recordLogin(auth?.id, true, ipAddress, userAgent);
    const token = await this.createTokens(auth, userAgent, ipAddress);
    return {
      token,
      message: 'Login SucessFull',
    };
  }

  async refreshToken(oldToken: string, userAgent?: string, ipAddress?: string | undefined) {
    const tokenHash = this.hashToken(oldToken);

    return this.dataSource.transaction(async (manager) => {
      const refreshRepository = manager.getRepository(RefreshToken);

      // Find and lock the existing refresh token.
      const token = await refreshRepository
        .createQueryBuilder('token')
        .leftJoinAndSelect('token.userAuth', 'auth')
        .leftJoinAndSelect('auth.user', 'user')
        .where('token.tokenHash = :tokenHash', { tokenHash })
        .setLock('pessimistic_write', undefined, ['token'])
        .getOne();

      // Validate refresh token.
      if (!token || token.revokedAt || token.expiresAt <= new Date()) {
        throw new UnauthorizedException('Invalid or expired refresh token');
      }

      // Validate account.
      // if (token.userAuth.status !== AuthStatus.ACTIVE) {
      //   throw new UnauthorizedException('Account is not active');
      // }

      // Revoke old refresh token.
      token.revokedAt = new Date();

      await refreshRepository.save(token);

      // Generate new access and refresh tokens.
      const tokens = await this.createTokens(token.userAuth, userAgent, ipAddress, manager);

      return { tokens };
    });
  }

  async logout(refreshToken: string) {
    const tokenHash = this.hashToken(refreshToken);

    await this.refreshTokenRepository.update(
      {
        tokenHash,
        revokedAt: IsNull(),
      },
      {
        revokedAt: new Date(),
      },
    );
  }

  async verifyEmail(token: string) {
    if (!token) {
      throw new BadRequestException('Invalid verification token');
    }

    const hashedToken = tokenGenerationUtils(token);
    const auth = await this.authRepository
      .createQueryBuilder('auth')
      .addSelect(['auth.emailVerificationTokenHash', 'auth.emailVerificationExpiresAt'])
      .where('auth.emailVerificationTokenHash = :hashedToken', { hashedToken })
      .getOne();

    if (!auth || !auth.emailVerificationTokenHash) {
      throw new BadRequestException('Invalid email verification token');
    }

    if (
      !auth.emailVerificationExpiresAt ||
      auth.emailVerificationExpiresAt.getTime() <= Date.now()
    ) {
      await this.authRepository.update(auth.id, {
        emailVerificationExpiresAt: null,
        emailVerificationTokenHash: null,
      });
      throw new BadRequestException('Verification token has expired');
    }

    await this.authRepository.update(auth.id, {
      emailVerificationExpiresAt: null,
      emailVerificationTokenHash: null,
      isEmailVerified: true,
      status: AuthStatus.ACTIVE,
    });
  }

  async resendVerification(email: string) {
    const auth = await this.authRepository.findOne({
      where: { email: email.trim().toLowerCase() },
      relations: { user: true },
    });

    if (!auth) {
      throw new BadRequestException('Account not found');
    }

    if (auth.isEmailVerified || auth.status !== AuthStatus.PENDING_VERIFICATION) {
      throw new BadRequestException('Email already verifyed');
    }
    const { rawToken, hashedToken } = tokenGenerationUtils();
    const verificationExpiry = parseExpiryDuration(
      this.configService.get('mail.mailVerificationExpiresIn'),
      '24h',
    );

    await this.authRepository.update(auth.id, {
      emailVerificationTokenHash: hashedToken,
      emailVerificationExpiresAt: verificationExpiry.expiresAt,
    });

    this.mailService.sendWelcomeMail(
      auth?.email,
      `${auth?.user?.firstName} ${auth?.user?.lastName}`,
      rawToken,
    );
  }

  async forgotPassword(email: string) {
    try {
      const auth = await this.authRepository.findOne({
        where: { email: email?.trim().toLocaleLowerCase() },
        relations: { user: true },
      });
      if (!auth) {
        throw new BadRequestException('User of this email doesnot exist');
      }
      const { rawToken, hashedToken } = tokenGenerationUtils();
      const verificationExpiry = parseExpiryDuration(
        this.configService.get('mail.passwordResetExpiresIn'),
        '24h',
      );

      await this.authRepository.update(auth?.id, {
        passwordChangeTokenHash: hashedToken,
        passwordChangeExpiresAt: verificationExpiry.expiresAt,
      });

      this.mailService.sendForgetPasswordMail(
        auth?.email,
        `${auth?.user?.firstName} ${auth?.user?.lastName}`,
        rawToken,
      );
    } catch (error) {}
  }

  async resetPassword(token: string, password: string) {
    if (!token) {
      throw new BadRequestException('Invalid verification token');
    }

    const hashedToken = tokenGenerationUtils(token);

    const auth = await this.authRepository
      .createQueryBuilder('auth')
      .addSelect([
        'auth.passwordChangeTokenHash',
        'auth.passwordChangeExpiresAt',
        'auth.passwordHash',
      ])
      .where('auth.passwordChangeTokenHash = :hashedToken', { hashedToken })
      .getOne();

    if (!auth || !auth.passwordChangeTokenHash) {
      throw new BadRequestException('Invalid password reset verification token');
    }

    if (!auth.passwordChangeExpiresAt || auth.passwordChangeExpiresAt.getTime() <= Date.now()) {
      await this.authRepository.update(auth.id, {
        passwordChangeExpiresAt: null,
        passwordChangeTokenHash: null,
      });
      throw new BadRequestException('Reset password token has expired');
    }

    const isSamePassword = await comparePassword(password, auth.passwordHash);
    if (isSamePassword) {
      throw new BadRequestException('New password must be different from your current password');
    }

    const newHashedPassword = await generatePassword(password);

    await this.dataSource.transaction(async (manager) => {
      const authRepo = manager.getRepository(Auth);
      const refreshTokenRepo = manager.getRepository(RefreshToken);

      await authRepo.update(auth?.id, {
        passwordHash: newHashedPassword,
        passwordChangeExpiresAt: null,
        passwordChangeTokenHash: null,
        failedAttempts: 0,
        lockedUntil: null,
      });

      await refreshTokenRepo.update(
        { userAuthId: auth?.id, revokedAt: IsNull() },
        {
          revokedAt: null,
        },
      );
    });
  }
}
