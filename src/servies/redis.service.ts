import { Redis } from "@upstash/redis";

let redis: Redis | undefined = undefined;
export function getRedisInstance(): Redis {
  if (!redis) {
    if (
      !process.env.UPSTASH_REDIS_REST_URL ||
      !process.env.UPSTASH_REDIS_REST_TOKEN
    ) {
      throw new Error(
        "UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN environment variables are required"
      );
    }
    redis = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN,
    });
  }
  return redis;
}

/**
 * RedisService - A reusable Redis client service using Upstash.
 *
 * - Designed for edge environments (stateless, no Node-only APIs).
 * - Uses environment variables for Redis URL and Token (`UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`).
 * - Supports basic get/set/del/expire operations.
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
   * @returns The value or null
   */
  async get<T>(key: string): Promise<T | null> {
    return await getRedisInstance().get<T>(key);
  }

  /**
   * Set a value in Redis.
   * @param key Redis key
   * @param value Value to set
   */
  async set<T>(key: string, value: T): Promise<void> {
    await getRedisInstance().set(key, value);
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
   * @param key - The Redis key whose value should be incremented.
   * @returns A promise that resolves to the incremented value as a number.
   */
  async incr(key: string): Promise<number> {
    // Upstash returns string, so we cast to number
    const result = await getRedisInstance().incr(key);
    return typeof result === "number" ? result : parseInt(result, 10);
  }
}