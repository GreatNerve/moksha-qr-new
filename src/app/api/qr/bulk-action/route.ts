import { NextRequest } from "next/server";
import { auth } from "@/auth/auth";
import { ApiResponse } from "@/lib/api-response";
import { HTTP_CODES } from "@/lib/custom-error";
import { tryCatchWrapper } from "@/lib/try-catch-wrapper";
import { prisma } from "@/servies/db.service";
import { QrEntryStatus } from "@prisma/client";
import { z } from "zod";

const Schema = z.object({
    entryIds: z.array(z.string()).min(1),
    action: z.enum(["invalidate", "revalidate"]),
});

async function handlePOST(req: NextRequest): Promise<ApiResponse<unknown>> {
    const session = await auth();
    const user = session?.user;
    if (!user?.id)
        return ApiResponse.error({ message: "Unauthorized", statusCode: 401, code: HTTP_CODES.UNAUTHORIZED });
    if (user.role !== "SUPER_ADMIN")
        return ApiResponse.error({ message: "Only SUPER_ADMIN can perform bulk actions", statusCode: 403, code: HTTP_CODES.FORBIDDEN });

    const body = await req.json();
    const parsed = Schema.safeParse(body);
    if (!parsed.success)
        return ApiResponse.error({ message: "Validation failed", statusCode: 400, code: HTTP_CODES.ZOD_VALIDATION_ERROR, error: parsed.error.issues });

    const { entryIds, action } = parsed.data;

    if (action === "invalidate") {
        await prisma.qrEntry.updateMany({
            where: { id: { in: entryIds } },
            data: { status: QrEntryStatus.EXPIRED },
        });
    } else {
        const entries = await prisma.qrEntry.findMany({
            where: { id: { in: entryIds } },
            select: { id: true, mailSent: true },
        });
        for (const entry of entries) {
            await prisma.qrEntry.update({
                where: { id: entry.id },
                data: {
                    status: entry.mailSent ? QrEntryStatus.QR_SENT : QrEntryStatus.PENDING,
                    scanned: false,
                    scannedAt: null,
                    scannedById: null,
                },
            });
        }
    }

    return ApiResponse.success({
        data: { count: entryIds.length, action },
        message: `${entryIds.length} entries ${action === "invalidate" ? "invalidated" : "revalidated"}`,
        statusCode: 200,
        code: HTTP_CODES.OK,
    });
}

export async function POST(req: NextRequest) {
    return tryCatchWrapper(handlePOST, req);
}