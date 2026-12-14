import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';

@Injectable()
export class TurnstileGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const turnstileToken =
      request.headers['cf-turnstile-response'] ||
      request.body['cf-turnstile-response'] ||
      request.body['turnstileToken'];

    if (!turnstileToken) {
      throw new Error('Security verification token is missing.');
    }
    return true;
  }
}
