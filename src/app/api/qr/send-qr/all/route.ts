import { NextRequest } from "next/server";
import { auth } from "@/auth/auth";
import { ApiResponse } from "@/lib/api-response";
import { HTTP_CODES } from "@/lib/custom-error";
import { tryCatchWrapper } from "@/lib/try-catch-wrapper";
import { prisma } from "@/servies/db.service";
import { bulkSendVipQrMails, bulkSendEntryQrMails } from "@/servies/qr.service";
import { QrEntryStatus } from "@prisma/client";
import { startOfDay, endOfDay } from "date-fns";
import { isVipMode } from "@/constant/config";

async function handlePOST(req: NextRequest): Promise<ApiResponse<unknown>> {
  const session = await auth();
  const user = session?.user;
  if (!user?.id)
    return ApiResponse.error({ message: "Unauthorized", statusCode: 401, code: HTTP_CODES.UNAUTHORIZED });
  if (user.role !== "SUPER_ADMIN")
    return ApiResponse.error({ message: "Only SUPER_ADMIN can send bulk QR mails", statusCode: 403, code: HTTP_CODES.FORBIDDEN });

  const dateParam = req.nextUrl.searchParams.get("date");
  const date = dateParam ? new Date(dateParam) : new Date();

  const validStatuses = isVipMode
    ? [QrEntryStatus.SELFIE_DONE]
    : [QrEntryStatus.SELFIE_DONE, QrEntryStatus.PENDING, QrEntryStatus.SELFIE_SENT];

  const entries = await prisma.qrEntry.findMany({
    where: {
      validDate: { gte: startOfDay(date), lte: endOfDay(date) },
      mailSent: false,
      status: { in: validStatuses },
    },
    select: { id: true },
  });

  if (!entries.length) {
    return ApiResponse.success({
      data: { successful: 0, failed: 0 },
      message: "No entries pending QR mail",
      statusCode: 200,
      code: HTTP_CODES.OK,
    });
  }

  const ids = entries.map((e) => e.id);

  const results = isVipMode
    ? await bulkSendVipQrMails(ids, false)
    : await bulkSendEntryQrMails(ids, false);

  const successful = results.filter((r) => r.success).length;
  const failed = results.filter((r) => !r.success).length;

  return ApiResponse.success({
    data: { successful, failed },
    message: `Sent ${successful} QR mails${failed > 0 ? `, ${failed} failed` : ""}`,
    statusCode: 200,
    code: HTTP_CODES.OK,
  });
}

export async function POST(req: NextRequest) {
  return tryCatchWrapper(handlePOST, req);
}