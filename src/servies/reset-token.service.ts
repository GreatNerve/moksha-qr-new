import "server-only";
import crypto from "crypto";
import { RateLimitService } from "./ratelimit.service";
import { RedisService } from "./redis.service";

export class ResetTokenService {
  private static redis = RedisService.getInstance();

  static async generateToken(userId: string, expirySeconds = 60 * 15): Promise<string | null> {
    const allowed = await RateLimitService.check({
      key: `reset-token-req:${userId}`,
      limit: 10,
      expirySeconds: 60 * 10,
      cooldownSeconds: 1,
    });
    if (!allowed) return null;

    const oldToken = await this.redis.get(`reset-token-user:${userId}`);
    if (oldToken) {
      await this.redis.del(`reset-token:${oldToken}`);
    }

    const token = crypto.randomBytes(32).toString("hex");

    await this.redis.set(`reset-token:${token}`, userId);
    await this.redis.setExpire(`reset-token:${token}`, expirySeconds);

    await this.redis.set(`reset-token-user:${userId}`, token);
    await this.redis.setExpire(`reset-token-user:${userId}`, expirySeconds);

    return token;
  }

  static async verifyToken(token: string): Promise<string | null> {
    return (await this.redis.get(`reset-token:${token}`)) || null;
  }

  static async clearToken(token: string): Promise<void> {
    const userId = await this.redis.get(`reset-token:${token}`);
    if (userId) {
      await this.redis.del(`reset-token-user:${userId}`);
    }
    await this.redis.del(`reset-token:${token}`);
  }
}