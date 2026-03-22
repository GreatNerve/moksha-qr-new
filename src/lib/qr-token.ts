import crypto from "crypto";
import { parseISO, isSameDay } from "date-fns";

const SECRET = process.env.QR_TOKEN_SECRET ?? "moksha-qr-secret-change-in-prod-32chars!!";
const SELFIE_SECRET = process.env.QR_SELFIE_SECRET ?? "moksha-selfie-secret-change-in-prod-32chars!!";

export const DEFAULT_TOKEN_EXPIRY_HOURS = process.env.QR_TOKEN_EXPIRY_HOURS ? parseInt(process.env.QR_TOKEN_EXPIRY_HOURS) : 12;

export interface QrPayload {
  id: string;
  email: string;
  validDate: string;
  issuedAt: number;
}

function toBase64Url(str: string): string {
  return Buffer.from(str).toString("base64url");
}

function fromBase64Url(str: string): string {
  return Buffer.from(str, "base64url").toString("utf8");
}

function sign(payload: string, secret: string = SECRET): string {
  return crypto.createHmac("sha256", secret).update(payload).digest("base64url");
}

export function createQrToken(payload: QrPayload): string {
  const encoded = toBase64Url(JSON.stringify(payload));
  const sig = sign(encoded, SECRET);
  return `${encoded}.${sig}`;
}

export function createQrTokenFromEntryId(entryId: string, email: string, validDate: string): string {
  return createQrToken({
    id: entryId,
    email,
    validDate,
    issuedAt: Date.now(),
  });
}

export interface QrVerifyResult {
  valid: boolean;
  payload?: QrPayload;
  error?: "TAMPERED" | "MALFORMED" | "EXPIRED_DATE";
}

function verifySignature(token: string, secret: string = SECRET): QrVerifyResult {
  try {
    const dotIdx = token.lastIndexOf(".");
    if (dotIdx === -1) return { valid: false, error: "MALFORMED" };

    const encoded = token.slice(0, dotIdx);
    const sig = token.slice(dotIdx + 1);
    const expectedSig = sign(encoded, secret);

    const sigBuf = Buffer.from(sig, "base64url");
    const expBuf = Buffer.from(expectedSig, "base64url");
    if (sigBuf.length !== expBuf.length) return { valid: false, error: "TAMPERED" };
    if (!crypto.timingSafeEqual(sigBuf, expBuf)) return { valid: false, error: "TAMPERED" };

    const payload: QrPayload = JSON.parse(fromBase64Url(encoded));
    return { valid: true, payload };
  } catch {
    return { valid: false, error: "MALFORMED" };
  }
}

export function verifyQrToken(token: string): QrVerifyResult {
  const result = verifySignature(token, SECRET);
  if (!result.valid) return result;

  const tokenDate = parseISO(result.payload!.validDate);
  if (!isSameDay(tokenDate, new Date())) {
    return { valid: false, error: "EXPIRED_DATE", payload: result.payload };
  }

  return { valid: true, payload: result.payload };
}

export function verifyQrTokenSignatureOnly(token: string): QrVerifyResult {
  return verifySignature(token, SECRET);
}

export interface SelfiePayload {
  id: string;
  t: number;
}

export function createSelfieToken(entryId: string): string {
  const payload = toBase64Url(JSON.stringify({ id: entryId, t: Date.now() } as SelfiePayload));
  const sig = sign(`selfie:${payload}`, SELFIE_SECRET);
  return `${payload}.${sig}`;
}

export interface VerifySelfieResult {
  valid: boolean;
  entryId?: string;
  error?: "TAMPERED" | "MALFORMED" | "EXPIRED";
}

export function verifySelfieToken(token: string, maxAgeMsSeconds: number = DEFAULT_TOKEN_EXPIRY_HOURS * 60 * 60 * 1000): VerifySelfieResult {
  try {
    const dotIdx = token.lastIndexOf(".");
    if (dotIdx === -1) return { valid: false, error: "MALFORMED" };

    const payload = token.slice(0, dotIdx);
    const sig = token.slice(dotIdx + 1);
    const expectedSig = sign(`selfie:${payload}`, SELFIE_SECRET);

    const sigBuf = Buffer.from(sig, "base64url");
    const expBuf = Buffer.from(expectedSig, "base64url");

    if (sigBuf.length !== expBuf.length) return { valid: false, error: "TAMPERED" };
    if (!crypto.timingSafeEqual(sigBuf, expBuf)) return { valid: false, error: "TAMPERED" };

    const data: SelfiePayload = JSON.parse(fromBase64Url(payload));

    if (!data.id || !data.t) return { valid: false, error: "MALFORMED" };

    const now = Date.now();
    if (now - data.t > maxAgeMsSeconds) {
      return { valid: false, error: "EXPIRED" };
    }

    return { valid: true, entryId: data.id };
  } catch {
    return { valid: false, error: "MALFORMED" };
  }
}

export function generateTokensFromEntry(entryId: string, email: string, validDate: string): { selfieToken: string; qrToken: string } {
  return {
    selfieToken: createSelfieToken(entryId),
    qrToken: createQrTokenFromEntryId(entryId, email, validDate),
  };
}