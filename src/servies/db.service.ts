import "server-only";
import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaPg } from "@prisma/adapter-pg";

const isProd = process.env.NODE_ENV === "production";
const devConnection = process.env.DATABASE_URL;
const prodConnection = process.env.NEON_DATABASE_URL ?? process.env.DATABASE_URL;
const connectionString = isProd ? prodConnection : devConnection;
if (!connectionString) throw new Error(`Missing database connection string for ${isProd ? "production" : "development"}.`);
const adapter = isProd ? new PrismaNeon({ connectionString }) : new PrismaPg({ connectionString });

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    // log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  });

if (!isProd) {
  globalForPrisma.prisma = prisma;
}