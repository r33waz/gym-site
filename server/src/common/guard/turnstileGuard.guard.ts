import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class TurnstileGuard implements CanActivate {
  private readonly configService: ConfigService;
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const turnstileToken =
      request.headers['cf-turnstile-response'] ||
      request.body['cf-turnstile-response'] ||
      request.body['turnstileToken'];

    if (!turnstileToken) {
      throw new Error('Security verification token is missing.');
    }

    const userIp = request.ip || request.headers['x-forward-for'];

    try {
      const response = await fetch(
        this.configService.getOrThrow<string>('cloudflare.turnstileSecretKey'),
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            secret: this.configService.getOrThrow<string>('cloudflare.cloudfareVerifyUrl'),
            response: turnstileToken,
            remoteip: userIp,
          }),
        },
      );
      const data = (await response.json()) as { success: boolean; error?: string[] };

      // if the is no data in response
      if (!data.success) {
        throw new ForbiddenException(
          `Security verification failed: ${data['error-codes']?.join(', ') || 'Unknown Bot'}`,
        );
      }

      return true;
    } catch (error) {
      if (error instanceof ForbiddenException) {
        throw error;
      }
      throw new ForbiddenException('Security verification failed , Please try later sometime');
    }
  }
}
