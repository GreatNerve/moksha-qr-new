import { NextRequest } from "next/server";
import { auth } from "@/auth/auth";
import { ApiResponse } from "@/lib/api-response";
import { HTTP_CODES } from "@/lib/custom-error";
import { tryCatchWrapper } from "@/lib/try-catch-wrapper";
import { bulkCreateQrEntries } from "@/servies/qr.service";
import { z } from "zod";

const BulkSchema = z.object({
  validDate: z.string(),
  rows: z.array(z.object({
    name: z.string().min(1),
    email: z.string().email(),
    rollNo: z.string().optional(),
    departmentName: z.string().optional(),
    departmentCode: z.string().optional(),
  })).min(1),
});

async function handlePOST(req: NextRequest): Promise<ApiResponse<unknown>> {
  const session = await auth();
  const user = session?.user;
  if (!user?.id)
    return ApiResponse.error({ message: "Unauthorized", statusCode: 401, code: HTTP_CODES.UNAUTHORIZED });
  if (user.role !== "SUPER_ADMIN")
    return ApiResponse.error({ message: "Only SUPER_ADMIN can bulk create QR entries", statusCode: 403, code: HTTP_CODES.FORBIDDEN });

  const body = await req.json();
  const parsed = BulkSchema.safeParse(body);
  if (!parsed.success)
    return ApiResponse.error({ message: "Validation failed", statusCode: 400, code: HTTP_CODES.ZOD_VALIDATION_ERROR, error: parsed.error.issues });

  const results = await bulkCreateQrEntries({
    rows: parsed.data.rows,
    addedByName: user.name ?? user.email ?? "Unknown",
    validDate: new Date(parsed.data.validDate),
  });

  return ApiResponse.success({ data: { results }, message: "Bulk upload processed", statusCode: 200, code: HTTP_CODES.OK });
}

export async function POST(req: NextRequest) {
  return tryCatchWrapper(handlePOST, req);
}