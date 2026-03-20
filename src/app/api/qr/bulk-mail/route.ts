import { NextRequest } from "next/server";
import { auth } from "@/auth/auth";
import { hasPermission } from "@/lib/permissions";
import { ApiResponse } from "@/lib/api-response";
import { HTTP_CODES } from "@/lib/custom-error";
import { tryCatchWrapper } from "@/lib/try-catch-wrapper";
import { bulkSendSelfieMails } from "@/servies/qr.service";
import { z } from "zod";

const BulkMailSchema = z.object({
  entryIds: z.array(z.string()).min(1),
});

async function handlePOST(req: NextRequest): Promise<ApiResponse<unknown>> {
  const session = await auth();
  const user = session?.user;
  if (!user?.id) return ApiResponse.error({ message: "Unauthorized", statusCode: 401, code: HTTP_CODES.UNAUTHORIZED });
  if (!hasPermission(user, "QR", "CREATE")) return ApiResponse.error({ message: "Forbidden", statusCode: 403, code: HTTP_CODES.FORBIDDEN });

  const body = await req.json();
  const parsed = BulkMailSchema.safeParse(body);
  if (!parsed.success) return ApiResponse.error({ message: "Validation failed", statusCode: 400, code: HTTP_CODES.ZOD_VALIDATION_ERROR, error: parsed.error.issues });

  const results = await bulkSendSelfieMails(parsed.data.entryIds);
  const successful = results.filter((r) => r.success).length;
  const failed = results.filter((r) => !r.success).length;

  return ApiResponse.success({
    data: { results, successful, failed },
    message: `Sent ${successful} mails, ${failed} failed`,
    statusCode: 200,
    code: HTTP_CODES.OK,
  });
}

export async function POST(req: NextRequest) {
  return tryCatchWrapper(handlePOST, req);
}