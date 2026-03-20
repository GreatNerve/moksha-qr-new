import sharp from "sharp";

export async function compressSelfie(inputBuffer: Buffer): Promise<{
  buffer: Buffer;
  mimeType: string;
}> {
  const buffer = await sharp(inputBuffer)
    .resize(300, 300, { fit: "cover", position: "centre" })
    .jpeg({ quality: 75, progressive: true })
    .toBuffer();

  return { buffer, mimeType: "image/jpeg" };
}

export function photoToDataUrl(blob: Buffer | Uint8Array, mimeType: string): string {
  const buf = Buffer.isBuffer(blob) ? blob : Buffer.from(blob);
  return `data:${mimeType};base64,${buf.toString("base64")}`;
}