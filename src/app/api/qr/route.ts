import { NextRequest } from "next/server";
import { auth } from "@/auth/auth";
import { hasPermission } from "@/lib/permissions";
import { ApiResponse } from "@/lib/api-response";
import { HTTP_CODES } from "@/lib/custom-error";
import { tryCatchWrapper } from "@/lib/try-catch-wrapper";
import { createQrEntry, getQrEntriesPaginated, getQrEntriesStats } from "@/servies/qr.service";
import { QrEntryStatus } from "@prisma/client";
import { z } from "zod";

const CreateQrSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  rollNo: z.string().optional(),
  departmentId: z.string().optional(),
  departmentName: z.string().optional(),
  departmentCode: z.string().optional(),
  validDate: z.string(),
});

const VALID_STATUSES = Object.values(QrEntryStatus) as string[];

async function handlePOST(req: NextRequest): Promise<ApiResponse<unknown>> {
  const session = await auth();
  const user = session?.user;
  if (!user?.id)
    return ApiResponse.error({ message: "Unauthorized", statusCode: 401, code: HTTP_CODES.UNAUTHORIZED });
  if (user.role !== "SUPER_ADMIN")
    return ApiResponse.error({ message: "Only SUPER_ADMIN can create QR entries", statusCode: 403, code: HTTP_CODES.FORBIDDEN });

  const body = await req.json();
  const parsed = CreateQrSchema.safeParse(body);
  if (!parsed.success)
    return ApiResponse.error({ message: "Validation failed", statusCode: 400, code: HTTP_CODES.ZOD_VALIDATION_ERROR, error: parsed.error.issues });

  const entry = await createQrEntry({
    ...parsed.data,
    validDate: new Date(parsed.data.validDate),
    addedByName: user.name ?? user.email ?? "Unknown",
  });

  return ApiResponse.success({ data: { entry }, message: "QR entry created", statusCode: 201, code: HTTP_CODES.CREATED });
}

async function handleGET(req: NextRequest): Promise<ApiResponse<unknown>> {
  const session = await auth();
  const user = session?.user;
  if (!user?.id)
    return ApiResponse.error({ message: "Unauthorized", statusCode: 401, code: HTTP_CODES.UNAUTHORIZED });
  if (!hasPermission(user, "QR", "VIEW"))
    return ApiResponse.error({ message: "Forbidden", statusCode: 403, code: HTTP_CODES.FORBIDDEN });

  const sp = req.nextUrl.searchParams;
  const date = sp.get("date") ? new Date(sp.get("date")!) : new Date();
  const page = Math.max(1, Number(sp.get("page") ?? 1));
  const pageSize = Math.min(100, Math.max(5, Number(sp.get("pageSize") ?? 25)));
  const search = sp.get("search") ?? undefined;
  const rawStatus = sp.get("status");
  const status = rawStatus && VALID_STATUSES.includes(rawStatus) ? (rawStatus as QrEntryStatus) : undefined;
  const departmentName = sp.get("department") ?? undefined;

  const isSuperAdmin = user.role === "SUPER_ADMIN";

  const [paginated, stats] = await Promise.all([
    getQrEntriesPaginated({ date, page, pageSize, search, status, departmentName ,isSuperAdmin}),
    getQrEntriesStats(date),
  ]);

  return ApiResponse.success({
    data: {
      entries: paginated.rows,
      total: paginated.total,
      totalPages: paginated.totalPages,
      page,
      pageSize,
      stats,
    },
    message: "QR entries fetched",
    statusCode: 200,
    code: HTTP_CODES.OK,
  });
}

export async function POST(req: NextRequest) {
  return tryCatchWrapper(handlePOST, req);
}

export async function GET(req: NextRequest) {
  return tryCatchWrapper(handleGET, req);
}