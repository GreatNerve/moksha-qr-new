import { NextRequest } from "next/server";
import { auth } from "@/auth/auth";
import { hasPermission } from "@/lib/permissions";
import { ApiResponse } from "@/lib/api-response";
import { HTTP_CODES } from "@/lib/custom-error";
import { tryCatchWrapper } from "@/lib/try-catch-wrapper";
import { prisma } from "@/servies/db.service";
import { createQrTokenFromEntryId } from "@/lib/qr-token";
import { QrEntryStatus } from "@prisma/client";
import { format } from "date-fns";
import { z } from "zod";

const PatchSchema = z.object({
  action: z.enum(["invalidate", "revalidate"]),
});

async function handlePATCH(req: NextRequest, id: string): Promise<ApiResponse<unknown>> {
  const session = await auth();
  const user = session?.user;
  if (!user?.id) return ApiResponse.error({ message: "Unauthorized", statusCode: 401, code: HTTP_CODES.UNAUTHORIZED });
  if (user.role !== "SUPER_ADMIN") return ApiResponse.error({ message: "Only SUPER_ADMIN can invalidate QR entries", statusCode: 403, code: HTTP_CODES.FORBIDDEN });

  const body = await req.json();
  const parsed = PatchSchema.safeParse(body);
  if (!parsed.success) return ApiResponse.error({ message: "Validation failed", statusCode: 400, code: HTTP_CODES.ZOD_VALIDATION_ERROR, error: parsed.error.issues });

  const entry = await prisma.qrEntry.findUnique({ where: { id } });
  if (!entry) return ApiResponse.error({ message: "Entry not found", statusCode: 404, code: HTTP_CODES.NOT_FOUND });

  if (parsed.data.action === "invalidate") {
    const updated = await prisma.qrEntry.update({
      where: { id },
      data: { status: QrEntryStatus.EXPIRED },
    });
    return ApiResponse.success({ data: { entry: updated }, message: "QR entry invalidated", statusCode: 200, code: HTTP_CODES.OK });
  }

  const newQrToken = createQrTokenFromEntryId(
    entry.id,
    entry.email,
    format(entry.validDate, "yyyy-MM-dd")
  );

  const updated = await prisma.qrEntry.update({
    where: { id },
    data: {
      status: entry.mailSent ? QrEntryStatus.QR_SENT : QrEntryStatus.PENDING,
      scanned: false,
      scannedAt: null,
      scannedById: null,
    },
  });

  return ApiResponse.success({ data: { entry: updated }, message: "QR entry revalidated with new token", statusCode: 200, code: HTTP_CODES.OK });
}

async function handleDELETE(req: NextRequest, id: string): Promise<ApiResponse<unknown>> {
  const session = await auth();
  const user = session?.user;
  if (!user?.id) return ApiResponse.error({ message: "Unauthorized", statusCode: 401, code: HTTP_CODES.UNAUTHORIZED });
  if (user.role !== "SUPER_ADMIN") return ApiResponse.error({ message: "Only SUPER_ADMIN can delete QR entries", statusCode: 403, code: HTTP_CODES.FORBIDDEN });

  const entry = await prisma.qrEntry.findUnique({ where: { id } });
  if (!entry) return ApiResponse.error({ message: "Entry not found", statusCode: 404, code: HTTP_CODES.NOT_FOUND });

  await prisma.qrEntry.delete({ where: { id } });
  return ApiResponse.success({ data: null, message: "QR entry deleted", statusCode: 200, code: HTTP_CODES.OK });
}

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return tryCatchWrapper(handlePATCH, request, id);
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return tryCatchWrapper(handleDELETE, request, id);
}