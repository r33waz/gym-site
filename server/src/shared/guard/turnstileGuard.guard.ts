import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class TurnstileGuard implements CanActivate {
  constructor(private readonly configService: ConfigService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const turnstileToken =
      request.headers?.['cf-turnstile-response'] ||
      request.body?.['cf-turnstile-response'] ||
      request.body?.['turnstileToken'];

    if (!turnstileToken) {
      throw new ForbiddenException('Security verification token is missing.');
    }

    const userIp = request.ip || request.headers['x-forwarded-for'];

    const verifyUrl = this.configService.getOrThrow<string>('cloudflare.cloudfareVerifyUrl');
    const secretKey = this.configService.getOrThrow<string>('cloudflare.turnstileSecretKey');

    try {
      const response = await fetch(verifyUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          secret: secretKey,
          response: turnstileToken,
          remoteip: userIp,
        }),
      });

      const data = (await response.json()) as { success: boolean; 'error-codes'?: string[] };
      console.log("🚀 ~ TurnstileGuard ~ canActivate ~ data:", data)

      if (!response.ok || !data.success) {
        throw new ForbiddenException(
          `Security verification failed: ${data['error-codes']?.join(', ') || 'Unknown Bot'}`,
        );
      }

      return true;
    } catch (error) {
      if (error instanceof ForbiddenException) {
        throw error;
      }
      throw new ForbiddenException('Security verification failed. Please try again later.');
    }
  }
}
