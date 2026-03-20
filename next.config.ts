import type { NextConfig } from "next";

const allowedDevOrigins = process.env.DEV_ALLOWED_ORIGINS
  ? process.env.DEV_ALLOWED_ORIGINS.split(",").map((o) => o.trim())
  : [];

const nextConfig: NextConfig = {
  reactCompiler: true,
  allowedDevOrigins,
};

export default nextConfig;