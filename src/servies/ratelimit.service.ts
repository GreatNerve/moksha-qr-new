import "server-only";
import { RedisService } from "./redis.service";

/**
 * A generic, concurrency-safe rate limiter with both limit and cooldown for any action/key.
 * Uses Redis atomic INCR and EXPIRE to ensure accuracy under high load.
 *
 * Usage example:
 *   const allowed = await RateLimitService.check({
 *     key: `forgot-password:${email}`,
 *     limit: 5,
 *     expirySeconds: 60 * 60 * 24,
 *     cooldownSeconds: 60 * 5,
 *   });
 */
export class RateLimitService {
  static redis = RedisService.getInstance();

  /**
   * Checks and increments a rate limit for a given key, handling cooldown.
   * If cooldownSeconds is 0 (or less) no cooldown key will be created AND cooldown checks are skipped.
   * @param params {key, limit, expirySeconds, cooldownSeconds}
   * @returns true if allowed, false if on cooldown or over limit
   */
  static async check(params: {
    key: string;
    limit: number;
    expirySeconds: number;
    cooldownSeconds: number;
  }): Promise<boolean> {
    const { key, limit, expirySeconds, cooldownSeconds } = params;
    const redis = this.redis;
    const cooldownKey = `${key}:cooldown`;

    if (cooldownSeconds > 0) {
      const isCooldown = await redis.get(cooldownKey);
      if (isCooldown) return false;
    }

    const count = await redis.incr(key);
    if (count === 1) {
      await redis.setExpire(key, expirySeconds);
    }
    if (count > limit) return false;

    if (cooldownSeconds > 0) {
      await redis.set(cooldownKey, "1");
      await redis.setExpire(cooldownKey, cooldownSeconds);
    }

    return true;
  }

  /**
   * Manually set a cooldown for a key. If seconds <= 0 this becomes a no-op.
   * @param key Unique key (same base as used in check)
   * @param seconds seconds length of cooldown
   */
  static async setCooldown(key: string, seconds: number): Promise<void> {
    if (seconds <= 0) return;
    const redis = this.redis;
    const cooldownKey = `${key}:cooldown`;
    await redis.set(cooldownKey, "1");
    await redis.setExpire(cooldownKey, seconds);
  }

  /**
   * Checks only whether a key is currently on cooldown.
   * @param key Unique cooldown key (same as used in check)
   * @returns true if NOT on cooldown, false if cooldown is active
   */
  static async canProceed(key: string): Promise<boolean> {
    const cooldownKey = `${key}:cooldown`;
    const value = await this.redis.get(cooldownKey);
    return !value;
  }

  /**
   * Clears the rate limit and cooldown for a given key.
   * Useful for testing or manual reset scenarios.
   */
  static async clear(key: string): Promise<void> {
    const redis = this.redis;
    await redis.del(key);
    await redis.del(`${key}:cooldown`);
  }
}