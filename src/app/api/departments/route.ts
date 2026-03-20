import { NextRequest } from "next/server";
import { auth } from "@/auth/auth";
import { ApiResponse } from "@/lib/api-response";
import { HTTP_CODES } from "@/lib/custom-error";
import { tryCatchWrapper } from "@/lib/try-catch-wrapper";
import { prisma } from "@/servies/db.service";

async function handleGET(_req: NextRequest): Promise<ApiResponse<unknown>> {
  const session = await auth();
  if (!session?.user?.id) {
    return ApiResponse.error({ message: "Unauthorized", statusCode: 401, code: HTTP_CODES.UNAUTHORIZED });
  }

  const departments = await prisma.department.findMany({
    orderBy: [{ isPreset: "desc" }, { name: "asc" }],
    select: { id: true, name: true, code: true, isPreset: true },
  });

  return ApiResponse.success({ data: { departments }, message: "Departments fetched", statusCode: 200, code: HTTP_CODES.OK });
}

export async function GET(req: NextRequest) {
  return tryCatchWrapper(handleGET, req);
}