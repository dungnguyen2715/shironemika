import { Inject, Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import Redis from 'ioredis';
import { REDIS_CLIENT } from './redis.tokens';

interface LocalEntry {
  value: string;
  expiresAt: number;
}

interface LocalLock {
  token: string;
  expiresAt: number;
}

const RELEASE_LOCK_SCRIPT = "if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) else return 0 end";

@Injectable()
export class RedisCacheService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisCacheService.name);
  private readonly localCache = new Map<string, LocalEntry>();
  private readonly localLocks = new Map<string, LocalLock>();

  constructor(@Inject(REDIS_CLIENT) private readonly client: Redis) {}

  onModuleInit(): void {
    if (this.client.status === 'wait') {
      void this.client.connect().catch(() => {
        this.logger.warn('Redis is unavailable; Stream reads will use only the latest in-process cache.');
      });
    }
  }

  async onModuleDestroy(): Promise<void> {
    this.localCache.clear();
    this.localLocks.clear();
    if (this.client.status !== 'end') this.client.disconnect();
  }

  async getJson<T>(key: string): Promise<T | undefined> {
    try {
      const value = await this.client.get(key);
      if (value !== null) {
        return JSON.parse(value) as T;
      }
    } catch {
      // A last-known in-process value is preferable to failing a public read.
    }
    return this.readLocal<T>(key);
  }

  async setJson<T>(key: string, value: T, ttlSeconds: number): Promise<void> {
    const ttl = Math.max(1, Math.floor(ttlSeconds));
    const serialized = JSON.stringify(value);
    this.remember(key, serialized, ttl);
    try {
      await this.client.set(key, serialized, 'EX', ttl);
    } catch {
      this.logger.warn('Redis write failed; retained the value in the process cache.');
    }
  }

  async delete(key: string): Promise<void> {
    this.localCache.delete(key);
    try {
      await this.client.del(key);
    } catch {
      this.logger.warn('Redis delete failed.');
    }
  }

  async acquireLock(key: string, ttlMilliseconds: number): Promise<string | null> {
    if (this.client.status !== 'ready') return this.acquireLocalLock(key, ttlMilliseconds);
    const token = randomUUID();
    try {
      const result = await this.client.set(key, token, 'PX', Math.max(1, Math.floor(ttlMilliseconds)), 'NX');
      // A null result means another instance owns the distributed lock. Only
      // fall back locally when Redis itself is unavailable, never on contention.
      return result === 'OK' ? token : null;
    } catch {
      this.logger.warn('Redis lock is unavailable; using an in-process lock until Redis reconnects.');
      return this.acquireLocalLock(key, ttlMilliseconds);
    }
  }

  async releaseLock(key: string, token: string): Promise<void> {
    if (this.localLocks.get(key)?.token === token) {
      this.localLocks.delete(key);
      return;
    }
    if (this.client.status !== 'ready') return;
    try {
      await this.client.eval(RELEASE_LOCK_SCRIPT, 1, key, token);
    } catch {
      this.logger.warn('Redis lock release failed; the lock will expire automatically.');
    }
  }

  async isHealthy(): Promise<boolean> {
    if (this.client.status !== 'ready') return false;
    try {
      return (await this.client.ping()) === 'PONG';
    } catch {
      return false;
    }
  }

  private remember(key: string, value: string, ttlSeconds: number): void {
    this.localCache.delete(key);
    this.localCache.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1000 });
    while (this.localCache.size > 200) {
      const oldest = this.localCache.keys().next().value as string | undefined;
      if (oldest === undefined) break;
      this.localCache.delete(oldest);
    }
  }

  private acquireLocalLock(key: string, ttlMilliseconds: number): string | null {
    const now = Date.now();
    const existing = this.localLocks.get(key);
    if (existing && existing.expiresAt > now) return null;

    const token = randomUUID();
    this.localLocks.set(key, {
      token,
      expiresAt: now + Math.max(1, Math.floor(ttlMilliseconds)),
    });
    return token;
  }

  private readLocal<T>(key: string): T | undefined {
    const entry = this.localCache.get(key);
    if (!entry) return undefined;
    if (entry.expiresAt <= Date.now()) {
      this.localCache.delete(key);
      return undefined;
    }
    try {
      return JSON.parse(entry.value) as T;
    } catch {
      this.localCache.delete(key);
      return undefined;
    }
  }
}
