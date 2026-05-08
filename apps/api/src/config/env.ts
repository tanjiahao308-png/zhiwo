import dotenv from 'dotenv';

dotenv.config();

function required(name: string): string {
  const value = process.env[name];
  if (!value || value.trim().length === 0) {
    throw new Error(`缺少必填环境变量: ${name}`);
  }
  return value;
}

function optionalNumber(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) {
    return fallback;
  }
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: optionalNumber('PORT', 4000),
  databaseUrl: required('DATABASE_URL'),
  jwtSecret: required('JWT_SECRET'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  openaiApiKey: process.env.OPENAI_API_KEY ?? '',
  openaiChatModel: process.env.OPENAI_CHAT_MODEL ?? 'gpt-4o-mini',
  openaiWhisperModel: process.env.OPENAI_WHISPER_MODEL ?? 'whisper-1',
  mobileAppOrigin: process.env.MOBILE_APP_ORIGIN ?? '*',
  requestTimeoutMs: optionalNumber('REQUEST_TIMEOUT_MS', 15000),
  rateLimitWindowMs: optionalNumber('RATE_LIMIT_WINDOW_MS', 60000),
  rateLimitMax: optionalNumber('RATE_LIMIT_MAX', 120),
  uploadTmpDir: process.env.UPLOAD_TMP_DIR ?? 'tmp/uploads',
  smsProvider: process.env.SMS_PROVIDER ?? 'disabled'
} as const;
