import { Role } from "@prisma/client";
import type { NextAuthConfig } from "next-auth";
import { hasPermission } from "@/lib/permissions";
import { User, AuthError } from "next-auth";

class AccessDeniedError extends AuthError {
  static type = "AccessDenied";
}

export default {
  providers: [],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id!;
        token.role = user.role;
        token.emailVerified = user.emailVerified;
      }
      if (trigger === "update" && session) {
        token.name = session.name;
        token.email = session.email;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string;
        session.user.role = token.role as Role;
        session.user.emailVerified = token.emailVerified as Date | null;
      }
      return session;
    },
    async signIn({ user }) {
      const canLogin = hasPermission(user as User, "AUTH", "CREATE");
      if (!canLogin) {
        throw new AccessDeniedError();
      }
      return true;
    },
  },
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60,
  },
  trustHost: true,
} satisfies NextAuthConfig;