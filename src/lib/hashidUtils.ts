import { createCipheriv, createDecipheriv, randomBytes, createHash } from "crypto";

const RAW_SECRET = process.env.SECRET_KEY ?? "c755e0cd1f7c6d6a8b9e1f4d8b1e7c3a2e5f6b8d2c4f7a6e9d3b8c2e7f4a9c1";
const KEY = createHash("sha256").update(RAW_SECRET).digest();

export function encodeId(id: string): string {
  const iv = randomBytes(16);
  const cipher = createCipheriv("aes-256-cbc", KEY, iv);
  const encrypted = Buffer.concat([cipher.update(id, "utf8"), cipher.final()]);
  const token = `${iv.toString("hex")}.${encrypted.toString("hex")}`;
  return encodeURIComponent(token);
}

export function decodeToken(token: string): string | null {
  try {
    const decoded = decodeURIComponent(token);
    const dot = decoded.indexOf(".");
    if (dot === -1) return null;
    const iv = Buffer.from(decoded.slice(0, dot), "hex");
    const encrypted = Buffer.from(decoded.slice(dot + 1), "hex");
    const decipher = createDecipheriv("aes-256-cbc", KEY, iv);
    const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
    return decrypted.toString("utf8") || null;
  } catch {
    return null;
  }
}