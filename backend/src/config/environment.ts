export function validateEnvironment(input: Record<string, unknown>): Record<string, unknown> {
  const env = { ...input };
  env.NODE_ENV = String(env.NODE_ENV ?? 'development');
  const mongoUri = String(env.MONGODB_URI ?? '').trim();
  const accessSecret = String(env.JWT_ACCESS_SECRET ?? '');
  const refreshSecret = String(env.JWT_REFRESH_SECRET ?? '');
  if (!mongoUri) throw new Error('MONGODB_URI is required');
  if (accessSecret.length < 32 || refreshSecret.length < 32 || accessSecret === refreshSecret) {
    throw new Error('JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be different values of at least 32 characters');
  }
  const port = Number(env.PORT ?? 3001);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT must be a valid TCP port');
  env.PORT = port;

  const redisPort = Number(env.REDIS_PORT ?? 6379);
  const redisDb = Number(env.REDIS_DB ?? 0);
  if (!Number.isInteger(redisPort) || redisPort < 1 || redisPort > 65535) throw new Error('REDIS_PORT must be a valid TCP port');
  if (!Number.isInteger(redisDb) || redisDb < 0) throw new Error('REDIS_DB must be a non-negative integer');
  const redisUrl = String(env.REDIS_URL ?? '').trim();
  if (redisUrl) {
    try {
      const parsed = new URL(redisUrl);
      if (!['redis:', 'rediss:'].includes(parsed.protocol)) throw new Error();
    } catch {
      throw new Error('REDIS_URL must use redis:// or rediss://');
    }
  }
  env.REDIS_HOST = String(env.REDIS_HOST ?? '127.0.0.1').trim();
  env.REDIS_PORT = redisPort;
  env.REDIS_DB = redisDb;
  env.REDIS_PASSWORD = String(env.REDIS_PASSWORD ?? '');
  env.REDIS_REQUIRED = String(env.REDIS_REQUIRED ?? (env.NODE_ENV === 'production' ? 'true' : 'false'));
  env.REDIS_URL = redisUrl;
  env.YOUTUBE_API_KEY = String(env.YOUTUBE_API_KEY ?? '').trim();
  env.YOUTUBE_CHANNEL_ID = String(env.YOUTUBE_CHANNEL_ID ?? 'UCgbWEAdzyJvdTRHYscubh2g').trim();
  return env;
}
