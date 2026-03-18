import CryptoJS from "crypto-js";

const SECRET_KEY = process.env.SECRET_KEY || "c755e0cd1f7c6d6a8b9e1f4d8b1e7c3a2e5f6b8d2c4f7a6e9d3b8c2e7f4a9c1";

export function encodeId(id: string): string {
  const encrypted = CryptoJS.AES.encrypt(id, SECRET_KEY).toString();
  return encodeURIComponent(encrypted);
}

export function decodeToken(token: string): string | null {
  try {
    const decoded = decodeURIComponent(token);
    const bytes = CryptoJS.AES.decrypt(decoded, SECRET_KEY);
    const decrypted = bytes.toString(CryptoJS.enc.Utf8);
    return decrypted || null;
  } catch {
    return null;
  }
}