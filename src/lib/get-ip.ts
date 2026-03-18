export function getClientIP(request: Request): string {
  const cfIP = request.headers.get("cf-connecting-ip");
  const forwarded = request.headers.get("x-forwarded-for");
  const realIP = request.headers.get("x-real-ip");
  const xClientIP = request.headers.get("x-client-ip");
  const xForwarded = request.headers.get("x-forwarded");
  const xCluster = request.headers.get("x-cluster-client-ip");
  const forwarded2 = request.headers.get("forwarded");

  if (cfIP) return cfIP;
  if (realIP) return realIP;
  if (xClientIP) return xClientIP;
  if (forwarded) return forwarded.split(",")[0].trim();
  if (xForwarded) return xForwarded.split(",")[0].trim();
  if (xCluster) return xCluster;
  if (forwarded2) {
    const match = forwarded2.match(/for=([^;,\s]+)/);
    if (match) return match[1].replace(/["\[\]]/g, "");
  }

  return "unknown";
}