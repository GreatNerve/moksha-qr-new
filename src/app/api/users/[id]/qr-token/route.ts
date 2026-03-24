import { NextRequest } from "next/server";
import { auth } from "@/auth/auth";
import { ApiResponse } from "@/lib/api-response";
import { HTTP_CODES } from "@/lib/custom-error";
import { tryCatchWrapper } from "@/lib/try-catch-wrapper";
import { prisma } from "@/servies/db.service";
import { jwtLoginEncode } from "@/lib/JWTUtils";

async function handleGET(_req: NextRequest, id: string): Promise<ApiResponse<unknown>> {
  const session = await auth();
  const user = session?.user;
  if (!user?.id)
    return ApiResponse.error({ message: "Unauthorized", statusCode: 401, code: HTTP_CODES.UNAUTHORIZED });
  if (user.role !== "SUPER_ADMIN")
    return ApiResponse.error({ message: "Forbidden", statusCode: 403, code: HTTP_CODES.FORBIDDEN });

  const target = await prisma.user.findUnique({
    where: { id },
    select: { id: true, role: true },
  });

  if (!target)
    return ApiResponse.error({ message: "User not found", statusCode: 404, code: HTTP_CODES.NOT_FOUND });
  if (target.role !== "SCANNER")
    return ApiResponse.error({ message: "User is not a scanner", statusCode: 400, code: HTTP_CODES.BAD_REQUEST });

  const token = jwtLoginEncode(target.id);

  return ApiResponse.success({
    data: { token },
    statusCode: 200,
    code: HTTP_CODES.OK,
  });
}

export async function GET(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return tryCatchWrapper(handleGET, req, id);
}