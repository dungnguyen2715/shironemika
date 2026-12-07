import assert from 'node:assert/strict';
import { test } from 'node:test';
import Redis from 'ioredis';
import { RedisCacheService } from '../../src/common/redis/redis-cache.service';

class FakeRedis {
  status = 'ready';
  failReads = false;
  private readonly values = new Map<string, string>();

  async get(key: string): Promise<string | null> {
    if (this.failReads) throw new Error('redis unavailable');
    return this.values.get(key) ?? null;
  }

  async set(key: string, value: string, ...args: Array<string | number>): Promise<string | null> {
    if (args.includes('NX') && this.values.has(key)) return null;
    this.values.set(key, value);
    return 'OK';
  }

  async del(key: string): Promise<number> {
    return this.values.delete(key) ? 1 : 0;
  }

  async eval(_script: string, _keyCount: number, key: string, token: string): Promise<number> {
    if (this.values.get(key) !== token) return 0;
    this.values.delete(key);
    return 1;
  }

  async ping(): Promise<string> { return 'PONG'; }
  disconnect(): void {}
}

function createCache() {
  const redis = new FakeRedis();
  return { redis, cache: new RedisCacheService(redis as unknown as Redis) };
}

test('RedisCacheService stores and returns JSON values', async () => {
  const { cache } = createCache();
  await cache.setJson('youtube:channel', { name: 'Shirone Mika', views: 42 }, 60);
  assert.deepEqual(await cache.getJson('youtube:channel'), { name: 'Shirone Mika', views: 42 });
});

test('RedisCacheService serves the latest local value if Redis reads fail', async () => {
  const { cache, redis } = createCache();
  await cache.setJson('youtube:channel', { name: 'Shirone Mika' }, 60);
  redis.failReads = true;
  assert.deepEqual(await cache.getJson('youtube:channel'), { name: 'Shirone Mika' });
});

test('RedisCacheService releases a distributed lock only for its owner token', async () => {
  const { cache, redis } = createCache();
  const token = await cache.acquireLock('youtube:lock:sync', 1000);
  assert.ok(token);
  assert.equal(await cache.acquireLock('youtube:lock:sync', 1000), null);
  await cache.releaseLock('youtube:lock:sync', 'not-the-owner');
  assert.equal(await redis.get('youtube:lock:sync'), token);
  await cache.releaseLock('youtube:lock:sync', token);
  assert.ok(await cache.acquireLock('youtube:lock:sync', 1000));
});
