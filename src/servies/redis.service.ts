import Redis from "ioredis";

let redis: Redis | undefined = undefined;

export function getRedisInstance(): Redis {
  if (!redis) {
    const url = process.env.REDIS_URL;
    if (url) {
      redis = new Redis(url);
    } else {
      redis = new Redis({
        host: process.env.REDIS_HOST ?? "127.0.0.1",
        port: parseInt(process.env.REDIS_PORT ?? "6379", 10),
        password: process.env.REDIS_PASSWORD ?? undefined,
        db: parseInt(process.env.REDIS_DB ?? "0", 10),
      });
    }

    redis.on("error", (err) => {
      console.error("[Redis] Connection error:", err);
    });
  }

  return redis;
}

/**
 * RedisService - A reusable Redis client service using ioredis.
 *
 * - Designed for Node.js environments (Next.js server-side, API routes).
 * - Uses environment variables: REDIS_URL (full URL) or REDIS_HOST / REDIS_PORT / REDIS_PASSWORD / REDIS_DB.
 * - Supports basic get/set/del/expire/incr operations.
 */
export class RedisService {
  static instance: RedisService;

  private constructor() {}

  /**
   * Get a singleton instance of RedisService.
   */
  static getInstance(): RedisService {
    if (!RedisService.instance) {
      RedisService.instance = new RedisService();
    }
    return RedisService.instance;
  }

  /**
   * Get a value from Redis by key.
   * @param key Redis key
   * @returns The parsed value or null
   */
  async get<T>(key: string): Promise<T | null> {
    const raw = await getRedisInstance().get(key);
    if (raw === null) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return raw as unknown as T;
    }
  }

  /**
   * Set a value in Redis.
   * @param key Redis key
   * @param value Value to set
   */
  async set<T>(key: string, value: T): Promise<void> {
    const serialized = typeof value === "string" ? value : JSON.stringify(value);
    await getRedisInstance().set(key, serialized);
  }

  /**
   * Delete a key from Redis.
   * @param key Redis key
   */
  async del(key: string): Promise<void> {
    await getRedisInstance().del(key);
  }

  /**
   * Set expiry (in seconds) for a key.
   * @param key Redis key
   * @param seconds Expiry time in seconds
   */
  async setExpire(key: string, seconds: number): Promise<void> {
    await getRedisInstance().expire(key, seconds);
  }

  /**
   * Increments the value stored at the specified Redis key by 1.
   * @param key Redis key
   * @returns The incremented value as a number
   */
  async incr(key: string): Promise<number> {
    return await getRedisInstance().incr(key);
  }
}