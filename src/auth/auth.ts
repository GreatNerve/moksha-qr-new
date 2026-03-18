import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import Credentials from "next-auth/providers/credentials";
import { prisma } from "@/servies/db.service";
import authConfig from "./auth.config";
import { hasPermission } from "@/lib/permissions";
import { Role } from "@prisma/client";
import type { User } from "next-auth";
import { verifyPassword } from "@/lib/password-utils";
import type { Adapter } from "next-auth/adapters";
import { RateLimitService } from "@/servies/ratelimit.service";
import { getClientIP } from "@/lib/get-ip";
import { COOL_DOWN_SECONDS } from "@/constant/config";

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: PrismaAdapter(prisma) as Adapter,
  ...authConfig,
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, request) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const email = credentials.email as string;
        const password = credentials.password as string;

        const ip = getClientIP(request);

        const ipAllowed = await RateLimitService.check({
          key: `login-attempt-ip:${ip}`,
          limit: 10,
          expirySeconds: 2 * 60,
          cooldownSeconds: COOL_DOWN_SECONDS,
        });

        if (!ipAllowed) {
          throw new Error("Configuration");
        }

        const emailAllowed = await RateLimitService.check({
          key: `login-attempt-email:${email}`,
          limit: 10,
          expirySeconds: 2 * 60,
          cooldownSeconds: 5,
        });

        if (!emailAllowed) {
          throw new Error("Configuration");
        }

        try {
          const user = await prisma.user.findUnique({
            where: { email },
            select: {
              id: true,
              email: true,
              name: true,
              hashedPassword: true,
              role: true,
              emailVerified: true,
              image: true,
            },
          });

          if (!user || !user.hashedPassword) {
            return null;
          }

          const canLogin = hasPermission(
            {
              id: user.id,
              email: user.email,
              name: user.name,
              role: user.role as Role,
              emailVerified: user.emailVerified,
              image: user.image,
            },
            "AUTH",
            "CREATE"
          );

          if (!canLogin) {
            throw new Error("AccessDenied");
          }

          const isPasswordValid = await verifyPassword(
            user.hashedPassword,
            password
          );

          if (!isPasswordValid) {
            return null;
          }

          return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            emailVerified: user.emailVerified,
            image: user.image,
          };
        } catch (error) {
          console.error("Authorization error:", error);
          if (error instanceof Error) {
            throw error;
          }
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async signIn({ user }) {
      if (user?.role) {
        const canLogin = hasPermission(user as User, "AUTH", "CREATE");
        if (!canLogin) {
          return false;
        }
      }
      return true;
    },

    async session({ session, token }) {
      if (session.user && token) {
        session.user.id = token.id as string;
        session.user.role = token.role as Role;
        session.user.emailVerified = token.emailVerified as Date | null;
      }
      return session;
    },

    async jwt({ token, user }) {
      if (user) {
        token.id = user.id!;
        token.role = user.role;
        token.emailVerified = user.emailVerified;
      }

      return token;
    },
  },
});

export async function getCurrentUser() {
  try {
    const session = await auth();
    return session?.user || null;
  } catch (error) {
    console.error("Error getting current user:", error);
    return null;
  }
}

export async function getCurrentUserRole(): Promise<Role | null> {
  try {
    const session = await auth();
    return (session?.user?.role as Role) || null;
  } catch (error) {
    console.error("Error getting current user role:", error);
    return null;
  }
}

export async function checkCurrentUserPermission(
  resource: Parameters<typeof hasPermission>[1],
  permission: Parameters<typeof hasPermission>[2]
): Promise<boolean> {
  try {
    const user = await getCurrentUser();
    if (!user) return false;

    return hasPermission(user as User, resource, permission);
  } catch (error) {
    console.error("Error checking user permission:", error);
    return false;
  }
}

export async function requirePermission(
  resource: Parameters<typeof hasPermission>[1],
  permission: Parameters<typeof hasPermission>[2]
): Promise<void> {
  const hasAccess = await checkCurrentUserPermission(resource, permission);

  if (!hasAccess) {
    throw new Error(
      `Access denied: Missing ${permission} permission for ${resource}`
    );
  }
}