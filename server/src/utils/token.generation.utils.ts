import { createHash, randomBytes } from 'node:crypto';
export const tokenGenerationUtils = () => {
  const rawToken = randomBytes(32).toString('hex');
  const hashedToken = createHash('sha256').update(rawToken).digest('hex');
  return { rawToken, hashedToken };
};
