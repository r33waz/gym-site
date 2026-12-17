export default () => ({
  app: {
    env: process.env.NODE_ENV ?? 'development',
    port: parseInt(process.env.PORT ?? '4000', 10),
    frontendUrl: process.env.FRONTEND_URL ?? 'http://localhost:5173',
    isProduction: process.env.NODE_ENV === 'production',
  },

  database: {
    url: process.env.DATABASE_URL,
    directUrl: process.env.DATABASE_DIRECT_URL,
    replicaUrl: process.env.DATABASE_REPLICA_URL,
    poolMax: parseInt(process.env.DB_POOL_MAX ?? '10', 10),
    logging: process.env.DB_LOGGING === 'true',
  },

  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET,
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN ?? '15m',
    refreshExpiresDays: parseInt(process.env.JWT_REFRESH_EXPIRES_DAYS ?? '30', 10),
  },

  cookies: {
    domain: process.env.COOKIE_DOMAIN || undefined,
    secure: process.env.COOKIE_SECURE === 'true' || process.env.NODE_ENV === 'production',
    sameSite: (process.env.COOKIE_SAME_SITE ??
      (process.env.NODE_ENV === 'production' ? 'none' : 'lax')) as 'lax' | 'strict' | 'none',
    accessTokenMaxAge: parseInt(process.env.ACCESS_TOKEN_MAX_AGE_MS ?? '900000', 10),
    refreshTokenMaxAge: parseInt(process.env.REFRESH_TOKEN_MAX_AGE_MS ?? '2592000000', 10),
    refreshPath: process.env.REFRESH_COOKIE_PATH ?? '/api/v1/auth',
  },
  redis: {
    host: process.env.REDIS_HOST || 'localhost',

    port: Number(process.env.REDIS_PORT || 6379),

    password: process.env.REDIS_PASSWORD || '',

    tls: process.env.REDIS_TLS === 'true',

    keyPrefix: process.env.REDIS_KEY_PREFIX || 'gym',

    defaultTTL: Number(process.env.REDIS_DEFAULT_TTL || 300),
  },
  cloudflare: {
    turnstileSecretKey: process.env.TURNSTILE_SECRET_KEY || '',
    cloudfareVerifyUrl:
      process.env.CLOUDFLARE_VERIFY_URL ||
      process.env.CLOUDFARE_VERIFY_URL ||
      'https://challenges.cloudflare.com/turnstile/v0/siteverify',
  },
  throttle: {
    accountField: process.env.THROTTLE_ACCOUNT_FIELD || 'throttleAccountField',
  },
  mail: {
    mailJetKey: process.env.MAILJET_API_KEY,
    mailJetSecretKey: process.env.MAILJET_SECRET_KEY,
    // smtpHost: process.env.SMTP_HOST || 'smtp.ethereal.email',
    // smtpPort: parseInt(process.env.SMTP_PORT || '587', 10),
    // smtpSecure: process.env.SMTP_SECURE === 'true',
    // smtpUser: process.env.SMTP_USER || '',
    // smtpPass: process.env.SMTP_PASS || '',
    mailFrom: process.env.MAIL_FROM || 'FitNexus <noreply@fitnexus.riwazthapa.com.np>',
    mailVerificationExpiresIn: process.env.MAIL_VERIFICATION_EXPIRES_IN || '24h',
    passwordResetExpiresIn: process.env.PASSWORD_RESET_EXPIRES_IN || '1h',
  },
});
