import { NextResponse } from "next/server";
import { prisma } from "@/servies/db.service";
import { getRedisInstance } from "@/servies/redis.service";

type ServiceStatus = "ok" | "error";

interface HealthResult {
  status: ServiceStatus;
  latencyMs: number;
  error?: string;
}

async function checkDb(): Promise<HealthResult> {
  const start = Date.now();
  try {
    await prisma.$queryRaw`SELECT 1`;
    return { status: "ok", latencyMs: Date.now() - start };
  } catch (e: any) {
    return { status: "error", latencyMs: Date.now() - start, error: e?.message ?? "Unknown" };
  }
}

async function checkRedis(): Promise<HealthResult> {
  const start = Date.now();
  try {
    await getRedisInstance().ping();
    return { status: "ok", latencyMs: Date.now() - start };
  } catch (e: any) {
    return { status: "error", latencyMs: Date.now() - start, error: e?.message ?? "Unknown" };
  }
}

export async function GET() {
  const [db, redis] = await Promise.all([checkDb(), checkRedis()]);
  const overall: ServiceStatus = db.status === "ok" && redis.status === "ok" ? "ok" : "error";

  return NextResponse.json(
    {
      status: overall,
      timestamp: new Date().toISOString(),
      services: {
        database: db,
        redis,
      },
    },
    { status: overall === "ok" ? 200 : 503 }
  );
}