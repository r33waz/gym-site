import { ExecutionContext, Injectable, Logger } from '@nestjs/common';
import { ThrottlerGuard, ThrottlerLimitDetail } from '@nestjs/throttler';

@Injectable()
export class UserThrottlerGuard extends ThrottlerGuard {
  private readonly throttleLogger = new Logger(UserThrottlerGuard.name);

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const accountFeild = this.reflector.getAllAndOverride<string>('accountFeild', [
      context.getHandler(),
      context.getClass(),
    ]);

    request._accountFeild = accountFeild;
    return super.canActivate(context);
  }

  protected async getTrackerKey(request: Record<string, any>): Promise<string | undefined> {
    const userId = request.user?.id || request.user?.sub;
    if (userId) {
      return await `user:${userId}`;
    }
    const ip =
      (request?.headers['cf-connecting-ip'] as string) ||
      (request?.ips?.length ? request?.ips[0] : request.ip) ||
      'unknown-ip';

    const field = request._throttleAccountField;
    if (field && request.body?.[field]) {
      const identifier = String(request.body[field]).toLowerCase().trim();
      return `acct-${request.method}-${request.route?.path || request.path}-${ip}-${identifier}`;
    }

    return `ip-${ip}`;
  }
  protected async throwThrottlingException(
    context: ExecutionContext,
    throttlerLimitDetail: ThrottlerLimitDetail,
  ): Promise<void> {
    const req = context.switchToHttp().getRequest();
    this.throttleLogger.warn(
      `Rate limit exceeded | Key: ${throttlerLimitDetail.tracker} | Path: ${req.method} ${req.url}`,
    );

    return super.throwThrottlingException(context, throttlerLimitDetail);
  }
}
