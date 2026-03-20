import { NextRequest } from "next/server";
import { auth } from "@/auth/auth";
import { prisma } from "@/servies/db.service";
import { ApiResponse } from "@/lib/api-response";
import { HTTP_CODES } from "@/lib/custom-error";
import { tryCatchWrapper } from "@/lib/try-catch-wrapper";
import { updateUserRole } from "@/servies/user.service";
import { z } from "zod";

const UpdateRoleSchema = z.object({
  role: z.enum(["BLOCKED", "SCANNER", "ADMIN", "SUPER_ADMIN"]),
});

async function handleDELETE(req: NextRequest, id: string): Promise<ApiResponse<unknown>> {
  const session = await auth();
  const user = session?.user;

  if (!user?.id) {
    return ApiResponse.error({ message: "Unauthorized", statusCode: 401, code: HTTP_CODES.UNAUTHORIZED });
  }

  if (user.role !== "SUPER_ADMIN") {
    return ApiResponse.error({ message: "Only SUPER_ADMIN can delete users", statusCode: 403, code: HTTP_CODES.FORBIDDEN });
  }

  if (user.id === id) {
    return ApiResponse.error({ message: "You cannot delete your own account", statusCode: 400, code: HTTP_CODES.BAD_REQUEST });
  }

  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) {
    return ApiResponse.error({ message: "User not found", statusCode: 404, code: HTTP_CODES.NOT_FOUND });
  }

  await prisma.user.delete({ where: { id } });

  return ApiResponse.success({
    data: null,
    message: "User deleted successfully",
    statusCode: 200,
    code: HTTP_CODES.OK,
  });
}

async function handlePATCH(req: NextRequest, id: string): Promise<ApiResponse<unknown>> {
  const session = await auth();
  const user = session?.user;

  if (!user?.id) {
    return ApiResponse.error({ message: "Unauthorized", statusCode: 401, code: HTTP_CODES.UNAUTHORIZED });
  }

  if (user.role !== "SUPER_ADMIN") {
    return ApiResponse.error({ message: "Only SUPER_ADMIN can update roles", statusCode: 403, code: HTTP_CODES.FORBIDDEN });
  }

  if (user.id === id) {
    return ApiResponse.error({ message: "You cannot change your own role", statusCode: 400, code: HTTP_CODES.BAD_REQUEST });
  }

  const body = await req.json();
  const parsed = UpdateRoleSchema.safeParse(body);

  if (!parsed.success) {
    return ApiResponse.error({ message: "Invalid role", statusCode: 400, code: HTTP_CODES.ZOD_VALIDATION_ERROR, error: parsed.error.issues });
  }

  const updated = await updateUserRole(id, parsed.data.role);
  if (!updated) {
    return ApiResponse.error({ message: "User not found", statusCode: 404, code: HTTP_CODES.NOT_FOUND });
  }

  return ApiResponse.success({
    data: { user: updated },
    message: "User role updated successfully",
    statusCode: 200,
    code: HTTP_CODES.OK,
  });
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return tryCatchWrapper(handleDELETE, request, id);
}

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return tryCatchWrapper(handlePATCH, request, id);
}