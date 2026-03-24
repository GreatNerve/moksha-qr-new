import jwt from "jsonwebtoken";

const SECRET =
  process.env.JWT_SECRET ??
  "c755e0cd1f7c6d6a8b9e1f4d8b1e7c3a2e5f6b8d2c4f7a6e9d3b8c2e7f4a9c1";

export function jwtLoginEncode(id: string): string {
  const token = jwt.sign(
    { uid: id, type: "qr-login" },
    SECRET,
    { expiresIn: "1h", issuer: "moksha", audience: "qr-user" }
  );
  return encodeURIComponent(token);
}

export function jwtLoginDecode(token: string): string | null {
  try {
    const decoded = jwt.verify(
      decodeURIComponent(token),
      SECRET,
      { issuer: "moksha", audience: "qr-user" }
    ) as { uid: string };

    return decoded.uid ?? null;
  } catch {
    return null;
  }
}