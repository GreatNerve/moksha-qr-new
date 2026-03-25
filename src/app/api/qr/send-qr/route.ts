import { NextRequest } from "next/server";
import { auth } from "@/auth/auth";
import { ApiResponse } from "@/lib/api-response";
import { HTTP_CODES } from "@/lib/custom-error";
import { tryCatchWrapper } from "@/lib/try-catch-wrapper";
import { bulkSendVipQrMails, bulkSendEntryQrMails } from "@/servies/qr.service";
import { isVipMode } from "@/constant/config";
import { z } from "zod";

const Schema = z.object({
  entryIds: z.array(z.string()).min(1),
});

async function handlePOST(req: NextRequest): Promise<ApiResponse<unknown>> {
  const session = await auth();
  const user = session?.user;
  if (!user?.id)
    return ApiResponse.error({ message: "Unauthorized", statusCode: 401, code: HTTP_CODES.UNAUTHORIZED });
  if (user.role !== "SUPER_ADMIN")
    return ApiResponse.error({ message: "Only SUPER_ADMIN can send QR mails", statusCode: 403, code: HTTP_CODES.FORBIDDEN });

  const body = await req.json();
  const parsed = Schema.safeParse(body);
  if (!parsed.success)
    return ApiResponse.error({ message: "Validation failed", statusCode: 400, code: HTTP_CODES.ZOD_VALIDATION_ERROR, error: parsed.error.issues });

  const results = isVipMode
    ? await bulkSendVipQrMails(parsed.data.entryIds, true)
    : await bulkSendEntryQrMails(parsed.data.entryIds, true);

  const successful = results.filter((r) => r.success).length;
  const failed = results.filter((r) => !r.success).length;

  return ApiResponse.success({
    data: { results, successful, failed },
    message: `Sent ${successful} QR mails${failed > 0 ? `, ${failed} failed` : ""}`,
    statusCode: 200,
    code: HTTP_CODES.OK,
  });
}

export async function POST(req: NextRequest) {
  return tryCatchWrapper(handlePOST, req);
}