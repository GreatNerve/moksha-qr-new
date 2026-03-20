import { NextRequest } from "next/server";
import { auth } from "@/auth/auth";
import { hasPermission } from "@/lib/permissions";
import { ApiResponse } from "@/lib/api-response";
import { HTTP_CODES } from "@/lib/custom-error";
import { tryCatchWrapper } from "@/lib/try-catch-wrapper";
import { verifyQrTokenSignatureOnly } from "@/lib/qr-token";
import { scanQrEntry } from "@/servies/qr.service";
import { z } from "zod";

const ScanSchema = z.object({
  token: z.string().min(1),
});

function entryToResponse(entry: {
  id: string;
  name: string;
  email: string;
  rollNo?: string | null;
  departmentName?: string | null;
  validDate: Date;
  scannedAt?: Date | null;
  scanned: boolean;
  status: string;
  photoBlob?: Buffer | Uint8Array | null;
  photoMimeType?: string | null;
}) {
  const photoDataUrl =
    entry.photoBlob
      ? `data:${entry.photoMimeType};base64,${Buffer.from(entry.photoBlob as Buffer).toString("base64")}`
      : null;
  return {
    id: entry.id,
    name: entry.name,
    email: entry.email,
    rollNo: entry.rollNo ?? null,
    departmentName: entry.departmentName ?? null,
    validDate: entry.validDate,
    scannedAt: entry.scannedAt ?? null,
    scanned: entry.scanned,
    status: entry.status,
    photoDataUrl,
  };
}

async function handlePOST(req: NextRequest): Promise<ApiResponse<unknown>> {
  const session = await auth();
  const user = session?.user;
  if (!user?.id)
    return ApiResponse.error({ message: "Unauthorized", statusCode: 401, code: HTTP_CODES.UNAUTHORIZED });
  if (!hasPermission(user, "QR", "SCAN"))
    return ApiResponse.error({ message: "Forbidden", statusCode: 403, code: HTTP_CODES.FORBIDDEN });

  const body = await req.json();
  const parsed = ScanSchema.safeParse(body);
  if (!parsed.success)
    return ApiResponse.error({ message: "Invalid request", statusCode: 400, code: HTTP_CODES.ZOD_VALIDATION_ERROR, error: parsed.error.issues });

  const { token } = parsed.data;

  const verify = verifyQrTokenSignatureOnly(token);

  if (!verify.valid) {
    return ApiResponse.error({
      message: verify.error === "TAMPERED" ? "QR code has been tampered" : "Invalid QR code",
      statusCode: 400,
      code: HTTP_CODES.BAD_REQUEST,
    });
  }

  const result = await scanQrEntry({ entryId: verify.payload!.id, scannedById: user.id });

  if (!result.success) {
    if (result.error === "ALREADY_SCANNED") {
      return ApiResponse.error({
        message: "QR already scanned",
        statusCode: 409,
        code: HTTP_CODES.BAD_REQUEST,
        error: {
          reason: "ALREADY_SCANNED",
          scannedAt: result.scannedAt,
          entry: entryToResponse(result.entry!),
        },
      });
    }
    if (result.error === "WRONG_DATE") {
      return ApiResponse.error({
        message: "QR pass is not valid today",
        statusCode: 400,
        code: HTTP_CODES.BAD_REQUEST,
      });
    }
    return ApiResponse.error({ message: "QR entry not found", statusCode: 404, code: HTTP_CODES.NOT_FOUND });
  }

  return ApiResponse.success({
    data: { entry: entryToResponse(result.entry!) },
    message: "QR scanned successfully",
    statusCode: 200,
    code: HTTP_CODES.OK,
  });
}

export async function POST(req: NextRequest) {
  return tryCatchWrapper(handlePOST, req);
}