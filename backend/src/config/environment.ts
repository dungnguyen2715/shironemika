export function validateEnvironment(input: Record<string, unknown>): Record<string, unknown> {
  const env = { ...input };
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
  env.NODE_ENV = String(env.NODE_ENV ?? 'development');
  return env;
}
