import { DefaultSession, DefaultUser } from "next-auth"
import { JWT, DefaultJWT } from "next-auth/jwt"
import { Role } from "@prisma/client"

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      role: Role
      emailVerified: Date | null
    } & DefaultSession["user"]
  }

  interface User extends DefaultUser {
    id: string;
    role: Role
    emailVerified: Date | null
  }
}

declare module "next-auth/jwt" {
  interface JWT extends DefaultJWT {
    id: string
    role: Role
    emailVerified: Date | null
  }
}

/**
 * Export Role type from Prisma for consistency
 */
export type { Role } from "@prisma/client"

/**
 * Sign up form data interface
 */
export interface SignUpData {
  name: string
  email: string
  password: string
}

/**
 * Login form data interface
 */
export interface LoginData {
  email: string
  password: string
}

/**
 * Rate limiting configuration options
 */
export interface RateLimitOptions {
  key: string
  limit: number
  expirySeconds: number
  cooldownSeconds: number
}

/**
 * Rate limiting result interface
 */
export interface RateLimitResult {
  allowed: boolean
  remaining: number
  resetTime: Date
}

