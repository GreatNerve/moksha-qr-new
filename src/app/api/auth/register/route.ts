import { NextRequest } from "next/server";
import { prisma } from "@/servies/db.service";
import { Role } from "@prisma/client";
import { ZodIssue } from "zod";
import { getClientIP } from "@/lib/get-ip";
import { RateLimitService } from "@/servies/ratelimit.service";
import { ApiResponse } from "@/lib/api-response";
import { HTTP_CODES } from "@/lib/custom-error";
import { RegisterSchema } from "@/schemas/auth.schema";
import { tryCatchWrapper } from "@/lib/try-catch-wrapper";
import { hashPassword } from "@/lib/password-utils";
import { COOL_DOWN_SECONDS } from "@/constant/config";
import { getUserByEmail } from "@/servies/user.service";

interface RegisterResponse {
  user: {
    id: string;
    email: string;
    name: string | null;
    role: Role;
    emailVerified: Date | null;
    createdAt: Date;
  };
}

async function registerHandler(
  request: NextRequest
): Promise<ApiResponse<RegisterResponse>> {
  const clientIP = getClientIP(request);

  const globalAllowed = await RateLimitService.check({
    key: `register:global:${clientIP}`,
    limit: 5,
    expirySeconds: 2 * 60, // 2 minutes
    cooldownSeconds: COOL_DOWN_SECONDS,
  });

  if (!globalAllowed) {
    return ApiResponse.error({
      message:
        "Too many registration attempts from this IP. Please try again later.",
      statusCode: 429,
      code: HTTP_CODES.RATE_LIMIT_EXCEEDED,
    });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return ApiResponse.error({
      message: "Invalid JSON format in request body",
      statusCode: 400,
      code: HTTP_CODES.BAD_REQUEST,
    });
  }

  const validationResult = RegisterSchema.safeParse(body);
  if (!validationResult.success) {
    const issues: ZodIssue[] = validationResult.error.issues;
    return ApiResponse.error({
      message: "Validation failed",
      statusCode: 400,
      code: HTTP_CODES.ZOD_VALIDATION_ERROR,
      error: issues,
    });
  }

  const { email, password, name } = validationResult.data;

  const existingUser = await getUserByEmail(email);

  if (existingUser) {
    return ApiResponse.error({
      message: "An account with this email already exists",
      statusCode: 409,
      code: HTTP_CODES.USER_EXISTS,
    });
  }

  const emailAllowed = await RateLimitService.canProceed(
    `register:email:${email}`
  );
  if (!emailAllowed) {
    return ApiResponse.error({
      message:
        "Please wait before attempting to register with this email again",
      statusCode: 429,
      code: HTTP_CODES.USER_COOLDOWN,
    });
  }

  const hashedPassword = await hashPassword(password);

  const user = await prisma.user.create({
    data: {
      email,
      name: name ?? null,
      hashedPassword,
      role: Role.BLOCKED,
      emailVerified: null,
      createdAt: new Date(),
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
      emailVerified: true,
    },
  });

  return ApiResponse.success({
    data: {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        emailVerified: user.emailVerified,
        createdAt: user.createdAt,
      },
    },
    message:
      "Registration successful! Please check your email to verify your account.",
    statusCode: 201,
    code: HTTP_CODES.CREATED,
  });
}

export async function POST(request: NextRequest) {
  return tryCatchWrapper(registerHandler, request);
}
