import { createHash, randomBytes } from 'node:crypto';

export function tokenGenerationUtils(): { rawToken: string; hashedToken: string };
export function tokenGenerationUtils(token: string): string;
export function tokenGenerationUtils(token?: string) {
  if (token) {
    const hashedCheck = createHash('sha256').update(token).digest('hex');
    return hashedCheck;
  }
  const rawToken = randomBytes(32).toString('hex');
  const hashedToken = createHash('sha256').update(rawToken).digest('hex');
  return { rawToken, hashedToken };
}
