import { NextRequest } from "next/server";
import { auth } from "@/auth/auth";
import { ApiResponse } from "@/lib/api-response";
import { HTTP_CODES } from "@/lib/custom-error";
import { tryCatchWrapper } from "@/lib/try-catch-wrapper";
import { prisma } from "@/servies/db.service";
import { bulkSendSelfieMails } from "@/servies/qr.service";
import { QrEntryStatus } from "@prisma/client";
import { startOfDay, endOfDay } from "date-fns";

async function handlePOST(req: NextRequest): Promise<ApiResponse<unknown>> {
  const session = await auth();
  const user = session?.user;
  if (!user?.id)
    return ApiResponse.error({ message: "Unauthorized", statusCode: 401, code: HTTP_CODES.UNAUTHORIZED });
  if (user.role !== "SUPER_ADMIN")
    return ApiResponse.error({ message: "Only SUPER_ADMIN can send bulk mails", statusCode: 403, code: HTTP_CODES.FORBIDDEN });

  const dateParam = req.nextUrl.searchParams.get("date");
  const date = dateParam ? new Date(dateParam) : new Date();

  const entries = await prisma.qrEntry.findMany({
    where: {
      validDate: { gte: startOfDay(date), lte: endOfDay(date) },
      selfieMailSentAt: null,
      status: { notIn: [QrEntryStatus.EXPIRED] },
    },
    select: { id: true },
  });

  if (!entries.length) {
    return ApiResponse.success({
      data: { successful: 0, failed: 0 },
      message: "No entries pending selfie mail",
      statusCode: 200,
      code: HTTP_CODES.OK,
    });
  }

  const results = await bulkSendSelfieMails(entries.map((e) => e.id));
  const successful = results.filter((r) => r.success).length;
  const failed = results.filter((r) => !r.success).length;

  return ApiResponse.success({
    data: { successful, failed },
    message: `Sent ${successful} selfie mails${failed > 0 ? `, ${failed} failed` : ""}`,
    statusCode: 200,
    code: HTTP_CODES.OK,
  });
}

export async function POST(req: NextRequest) {
  return tryCatchWrapper(handlePOST, req);
}