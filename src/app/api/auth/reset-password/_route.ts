// import { ApiResponse } from "@/lib/api-response";
// import { HTTP_CODES } from "@/lib/custom-error";
// import { getClientIP } from "@/lib/get-ip";
// import { hashPassword } from "@/lib/password-utils";
// import { tryCatchWrapper } from "@/lib/try-catch-wrapper";
// import { ResetPasswordSchema } from "@/schemas/auth.schema";
// import { prisma } from "@/servies/db.service";
// import { MailService } from "@/servies/mail.service";
// import { RateLimitService } from "@/servies/ratelimit.service";
// import { ResetTokenService } from "@/servies/reset-token.service";
// import { getUserById } from "@/servies/user.service";
// import { NextRequest } from "next/server";

// const GET_RATE_LIMIT = { limit: 10, expirySeconds: 60, cooldownSeconds: 0 };
// const POST_RATE_LIMIT = { limit: 10, expirySeconds: 60, cooldownSeconds: 2 };

// function extractTokenFromUrl(request: NextRequest): string {
//   const url = new URL(request.url);
//   const fromQuery = (url.searchParams.get("token") ?? "").trim();
//   if (fromQuery) return fromQuery;
//   const pathname = url.pathname;
//   const match = pathname.match(/\/reset-password\/([^\/]+)$/);
//   if (match && match[1]) {
//     try {
//       return decodeURIComponent(match[1]);
//     } catch {
//       return match[1];
//     }
//   }
//   return "";
// }

// async function getHandler(request: NextRequest) {
//   const clientIP = getClientIP(request);
//   const ipAllowed = await RateLimitService.check({
//     key: `reset:global:${clientIP}`,
//     limit: GET_RATE_LIMIT.limit,
//     expirySeconds: GET_RATE_LIMIT.expirySeconds,
//     cooldownSeconds: GET_RATE_LIMIT.cooldownSeconds,
//   });
//   if (!ipAllowed) {
//     return ApiResponse.error({
//       message: "Too many requests from this IP. Try again later.",
//       statusCode: 429,
//       code: HTTP_CODES.RATE_LIMIT_EXCEEDED,
//     });
//   }

//   const token = extractTokenFromUrl(request);
//   if (!token) {
//     return ApiResponse.error({
//       message: "Missing token",
//       statusCode: 400,
//       code: HTTP_CODES.BAD_REQUEST,
//     });
//   }

//   const userId = await ResetTokenService.verifyToken(token);
//   if (!userId) {
//     return ApiResponse.error({
//       message: "Invalid or expired token",
//       statusCode: 400,
//       code: HTTP_CODES.BAD_REQUEST,
//     });
//   }

//   return ApiResponse.success({
//     message: "Token valid",
//     statusCode: 200,
//     code: HTTP_CODES.OK,
//     data: null,
//   });
// }

// async function postHandler(request: NextRequest) {
//   const clientIP = getClientIP(request);
//   const ipAllowed = await RateLimitService.check({
//     key: `reset:global:${clientIP}`,
//     limit: POST_RATE_LIMIT.limit,
//     expirySeconds: POST_RATE_LIMIT.expirySeconds,
//     cooldownSeconds: POST_RATE_LIMIT.cooldownSeconds,
//   });
//   if (!ipAllowed) {
//     return ApiResponse.error({
//       message: "Too many requests from this IP. Try again later.",
//       statusCode: 429,
//       code: HTTP_CODES.RATE_LIMIT_EXCEEDED,
//     });
//   }

//   let body: unknown;
//   try {
//     body = await request.json();
//   } catch {
//     return ApiResponse.error({
//       message: "Invalid JSON",
//       statusCode: 400,
//       code: HTTP_CODES.BAD_REQUEST,
//     });
//   }

//   const parsed = ResetPasswordSchema.safeParse(body);
//   if (!parsed.success) {
//     return ApiResponse.error({
//       message: "Validation failed",
//       statusCode: 400,
//       code: HTTP_CODES.ZOD_VALIDATION_ERROR,
//       error: parsed.error.issues,
//     });
//   }

//   const fallbackToken = extractTokenFromUrl(request);
//   const token = (parsed.data.token ?? "").trim() || fallbackToken;
//   const emailInput = parsed.data.email.trim().toLowerCase();
//   const password = parsed.data.password;

//   if (!token) {
//     return ApiResponse.error({
//       message: "Missing token",
//       statusCode: 400,
//       code: HTTP_CODES.BAD_REQUEST,
//     });
//   }

//   const userId = await ResetTokenService.verifyToken(token);
//   if (!userId) {
//     console.error("reset token verify failed (POST)");
//     return ApiResponse.error({
//       message: "Invalid or expired token",
//       statusCode: 400,
//       code: HTTP_CODES.BAD_REQUEST,
//     });
//   }

//   const user = await getUserById(userId);
//   if (!user || !user.email) {
//     return ApiResponse.error({
//       message: "Invalid token",
//       statusCode: 400,
//       code: HTTP_CODES.BAD_REQUEST,
//     });
//   }

//   if (user.email.toLowerCase() !== emailInput) {
//     return ApiResponse.error({
//       message: "Email does not match token",
//       statusCode: 400,
//       code: HTTP_CODES.BAD_REQUEST,
//     });
//   }

//   const newHashed = await hashPassword(password);

//   try {
//     await prisma.user.update({
//       where: { id: user.id },
//       data: { hashedPassword: newHashed },
//     });
//   } catch (err: unknown) {
//     return ApiResponse.error({
//       message: "Failed to update password",
//       statusCode: 500,
//       code: HTTP_CODES.INTERNAL_ERROR,
//       error:
//         err instanceof Error
//           ? { message: err.message }
//           : { detail: String(err) },
//     });
//   }

//   try {
//     await ResetTokenService.clearToken(token);
//   } catch (err: unknown) {
//     console.error("Failed to clear reset token:", err);
//   }

//   try {
//     const mailService = MailService.getInstance();
//     // optionally notify user about password change:
//     if (process.env.NODE_ENV === "production") {
//       await mailService.sendPasswordResetSuccessEmail(user.email, {
//         name: user.name || undefined,
//         ip: clientIP || undefined,
//       });
//     }
//   } catch (err: unknown) {
//     console.error("Failed to send password changed notification:", err);
//   }

//   return ApiResponse.success({
//     message: "Password reset successful",
//     statusCode: 200,
//     code: HTTP_CODES.OK,
//     data: null,
//   });
// }

// export async function GET(request: NextRequest) {
//   return tryCatchWrapper(getHandler, request);
// }

// export async function POST(request: NextRequest) {
//   return tryCatchWrapper(postHandler, request);
// }
