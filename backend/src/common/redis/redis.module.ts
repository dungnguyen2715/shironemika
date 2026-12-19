import { Global, Logger, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis, { RedisOptions } from 'ioredis';
import { RedisCacheService } from './redis-cache.service';
import { REDIS_CLIENT } from './redis.tokens';

function redisOptions(config: ConfigService): RedisOptions {
  return {
    host: config.get<string>('REDIS_HOST', '127.0.0.1'),
    port: config.get<number>('REDIS_PORT', 6379),
    password: config.get<string>('REDIS_PASSWORD') || undefined,
    db: config.get<number>('REDIS_DB', 0),
    lazyConnect: true,
    enableOfflineQueue: false,
    maxRetriesPerRequest: 1,
    connectTimeout: 3000,
    commandTimeout: 5000,
    retryStrategy: (attempt) => Math.min(attempt * 1000, 10_000),
  };
}

function redisUrlOptions(config: ConfigService): RedisOptions {
  const options = redisOptions(config);
  return {
    lazyConnect: options.lazyConnect,
    enableOfflineQueue: options.enableOfflineQueue,
    maxRetriesPerRequest: options.maxRetriesPerRequest,
    connectTimeout: options.connectTimeout,
    commandTimeout: options.commandTimeout,
    retryStrategy: options.retryStrategy,
  };
}

@Global()
@Module({
  providers: [
    {
      provide: REDIS_CLIENT,
      inject: [ConfigService],
      useFactory: (config: ConfigService): Redis => {
        const url = config.get<string>('REDIS_URL')?.trim();
        const client = url
          ? new Redis(url, redisUrlOptions(config))
          : new Redis(redisOptions(config));
        const logger = new Logger('RedisClient');
        client.on('error', (error: Error & { code?: string }) => {
          const code = error.code && /^[A-Z0-9_]+$/.test(error.code) ? error.code : 'UNKNOWN';
          logger.warn(`Redis connection is unavailable; local cache fallback is active (${code}).`);
        });
        return client;
      },
    },
    RedisCacheService,
  ],
  exports: [RedisCacheService],
})
export class RedisModule {}
