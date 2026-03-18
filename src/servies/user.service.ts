import "server-only";
import { User } from "@prisma/client";
import { prisma } from "@/servies/db.service";
import { RedisService } from "@/servies/redis.service";

export const PRIVATE_USER_FIELDS = ["hashedPassword"] as const;
type PrivateUserField = (typeof PRIVATE_USER_FIELDS)[number];
export type PublicUser = Omit<User, PrivateUserField>;

const USER_CACHE_TTL = 30 * 60;

function safeJsonParse<T>(s: string): T | null {
  try {
    return JSON.parse(s) as T;
  } catch {
    return null;
  }
}

export function sanitizeUser(user: Partial<User> | null): PublicUser | null {
  if (!user) return null;
  const rec = user as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const key of Object.keys(rec)) {
    if (!(PRIVATE_USER_FIELDS as readonly string[]).includes(key)) {
      out[key] = rec[key];
    }
  }
  return out as PublicUser;
}

export async function getUserById(id: string): Promise<PublicUser | null> {
  const redis = RedisService.getInstance();
  const key = `user:id:${id}`;

  try {
    const cached = await redis.get<string>(key);
    if (cached) {
      const parsed = safeJsonParse<PublicUser>(cached);
      if (parsed) return parsed;
      // corrupted cache: attempt best-effort deletion
      void redis.del(key).catch(() => {});
    }
  } catch {
    // Redis read error: fall back to DB
  }

  const user = await prisma.user.findUnique({ where: { id } });
  const safe = sanitizeUser(user as Partial<User>);
  if (safe) {
    try {
      await redis.set(key, JSON.stringify(safe));
      await redis.setExpire(key, USER_CACHE_TTL);
      if (safe.email) {
        const normalized = String(safe.email).trim().toLowerCase();
        await redis.set(`user:email:${normalized}`, JSON.stringify(safe));
        await redis.setExpire(`user:email:${normalized}`, USER_CACHE_TTL);
      }
    } catch {
      // ignore cache set errors
    }
  }
  return safe;
}

export async function getUserByEmail(
  email: string
): Promise<PublicUser | null> {
  const redis = RedisService.getInstance();
  const normalized = email.trim().toLowerCase();
  const key = `user:email:${normalized}`;

  try {
    const cached = await redis.get<string>(key);
    if (cached) {
      const parsed = safeJsonParse<PublicUser>(cached);
      if (parsed) return parsed;
      void redis.del(key).catch(() => {});
    }
  } catch {
    // Redis read error: fall back to DB
  }

  const user = await prisma.user.findUnique({ where: { email: normalized } });
  const safe = sanitizeUser(user as Partial<User>);
  if (safe) {
    try {
      await redis.set(key, JSON.stringify(safe));
      await redis.setExpire(key, USER_CACHE_TTL);
      await redis.set(`user:id:${safe.id}`, JSON.stringify(safe));
      await redis.setExpire(`user:id:${safe.id}`, USER_CACHE_TTL);
    } catch {
      // ignore cache set errors
    }
  }
  return safe;
}

export async function clearUserCache(options: {
  id?: string;
  email?: string;
}): Promise<void> {
  const redis = RedisService.getInstance();
  const tasks: Promise<unknown>[] = [];
  if (options.id)
    tasks.push(redis.del(`user:id:${options.id}`).catch(() => {}));
  if (options.email) {
    const normalized = options.email.trim().toLowerCase();
    tasks.push(redis.del(`user:email:${normalized}`).catch(() => {}));
  }
  await Promise.all(tasks).catch(() => {});
}

export async function deleteUserById(id: string): Promise<PublicUser | null> {
  const deleted = await prisma.user.delete({
    where: { id },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      image: true,
      emailVerified: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  const redis = RedisService.getInstance();
  void redis.del(`user:id:${deleted.id}`).catch(() => {});
  if (deleted.email) {
    const normalized = String(deleted.email).trim().toLowerCase();
    void redis.del(`user:email:${normalized}`).catch(() => {});
  }

  return sanitizeUser(deleted as Partial<User>);
}

export async function getAllUsers(params?: {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}): Promise<{
  users: PublicUser[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}> {
  const page = params?.page || 1;
  const limit = params?.limit || 20;
  const skip = (page - 1) * limit;

  const where: any = {};

  if (params?.search) {
    where.OR = [
      { name: { contains: params.search, mode: "insensitive" } },
      { email: { contains: params.search, mode: "insensitive" } },
    ];
  }

  if (params?.role) {
    where.role = params.role;
  }

  const orderBy: any = {};
  const sortBy = params?.sortBy || "createdAt";
  const sortOrder = params?.sortOrder || "desc";
  orderBy[sortBy] = sortOrder;

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy,
      skip,
      take: limit,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        image: true,
        emailVerified: true,
        createdAt: true,
        updatedAt: true,
      },
    }),
    prisma.user.count({ where }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    users: users as PublicUser[],
    total,
    page,
    limit,
    totalPages,
  };
}

export async function updateUserRole(
  userId: string,
  role: string
): Promise<PublicUser | null> {
  const updated = await prisma.user.update({
    where: { id: userId },
    data: { role: role as any },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      image: true,
      emailVerified: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  // Clear cache for this user
  await clearUserCache({ id: userId, email: updated.email });

  return sanitizeUser(updated as Partial<User>);
}
