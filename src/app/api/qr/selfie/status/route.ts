import { NextRequest, NextResponse } from "next/server";
import { DEFAULT_TOKEN_EXPIRY_HOURS, verifySelfieToken } from "@/lib/qr-token";
import { prisma } from "@/servies/db.service";
import { QrEntryStatus } from "@prisma/client";


export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token");

  if (!token) {
    return NextResponse.json({ valid: false, message: "Missing token" }, { status: 400 });
  }

  const verify = verifySelfieToken(token, DEFAULT_TOKEN_EXPIRY_HOURS * 60 * 60 * 1000);

  if (!verify.valid) {
    const errorMessage =
      verify.error === "EXPIRED" ? "Link expired" :
        verify.error === "TAMPERED" ? "Invalid or tampered link" :
          "Invalid link";
    return NextResponse.json({ valid: false, message: errorMessage }, { status: 400 });
  }

  if (!verify.entryId) {
    return NextResponse.json({ valid: false, message: "Invalid token format" }, { status: 400 });
  }

  const entry = await prisma.qrEntry.findUnique({
    where: { id: verify.entryId },
    select: {
      id: true,
      name: true,
      status: true,
      photoBlob: true,
      validDate: true,
    },
  });

  if (!entry) {
    return NextResponse.json({ valid: false, message: "Entry not found" }, { status: 404 });
  }

  const alreadyUploaded = !!entry.photoBlob
  const isValid = entry.status !== QrEntryStatus.EXPIRED;

  return NextResponse.json({
    valid: isValid,
    alreadyUploaded,
    name: entry.name,
    status: entry.status,
    validDate: entry.validDate,
  });
}