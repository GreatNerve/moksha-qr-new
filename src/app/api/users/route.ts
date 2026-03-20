import { NextRequest } from "next/server";
import { auth } from "@/auth/auth";
import { hasPermission } from "@/lib/permissions";
import { prisma } from "@/servies/db.service";
import { ApiResponse } from "@/lib/api-response";
import { HTTP_CODES } from "@/lib/custom-error";
import { tryCatchWrapper } from "@/lib/try-catch-wrapper";
import { getAllUsers } from "@/servies/user.service";
import { z } from "zod";
import { hashPassword } from "@/lib/password-utils";
import { Role } from "@prisma/client";
import { getUserByEmail } from "@/servies/user.service";

const CreateUserSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(["BLOCKED", "SCANNER", "ADMIN"]),
});

async function handlePOST(req: NextRequest): Promise<ApiResponse<unknown>> {
  const session = await auth();
  const user = session?.user;

  if (!user?.id) {
    return ApiResponse.error({ message: "Unauthorized", statusCode: 401, code: HTTP_CODES.UNAUTHORIZED });
  }

  if (user.role !== "SUPER_ADMIN") {
    return ApiResponse.error({ message: "Only SUPER_ADMIN can create users", statusCode: 403, code: HTTP_CODES.FORBIDDEN });
  }

  const body = await req.json();
  const parsed = CreateUserSchema.safeParse(body);

  if (!parsed.success) {
    return ApiResponse.error({
      message: "Validation failed",
      statusCode: 400,
      code: HTTP_CODES.ZOD_VALIDATION_ERROR,
      error: parsed.error.issues,
    });
  }

  const { name, email, password, role } = parsed.data;

  const existing = await getUserByEmail(email);
  if (existing) {
    return ApiResponse.error({ message: "Email already in use", statusCode: 409, code: HTTP_CODES.USER_EXISTS });
  }

  const hashedPassword = await hashPassword(password);

  const newUser = await prisma.user.create({
    data: {
      name,
      email,
      hashedPassword,
      role: role as Role,
      emailVerified: null,
    },
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });

  return ApiResponse.success({
    data: { user: newUser },
    message: "User created successfully",
    statusCode: 201,
    code: HTTP_CODES.CREATED,
  });
}

async function handleGET(req: NextRequest): Promise<ApiResponse<unknown>> {
  const session = await auth();
  const user = session?.user;

  if (!user?.id) {
    return ApiResponse.error({ message: "Unauthorized", statusCode: 401, code: HTTP_CODES.UNAUTHORIZED });
  }

  if (!hasPermission(user, "USER", "VIEW")) {
    return ApiResponse.error({ message: "Forbidden", statusCode: 403, code: HTTP_CODES.FORBIDDEN });
  }

  const searchParams = req.nextUrl.searchParams;
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "20");
  const search = searchParams.get("search") || undefined;
  const role = searchParams.get("role") || undefined;
  const sortBy = searchParams.get("sortBy") || "createdAt";
  const sortOrder = (searchParams.get("sortOrder") || "desc") as "asc" | "desc";

  const result = await getAllUsers({ page, limit, search, role, sortBy, sortOrder });

  return ApiResponse.success({
    data: {
      users: result.users,
      pagination: {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
      },
    },
    message: "Users fetched successfully",
    statusCode: 200,
    code: HTTP_CODES.OK,
  });
}

export async function GET(request: NextRequest) {
  return tryCatchWrapper(handleGET, request);
}

export async function POST(request: NextRequest) {
  return tryCatchWrapper(handlePOST, request);
}