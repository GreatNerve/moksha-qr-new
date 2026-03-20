// import { BASE_URL } from "@/constant/config";
// import { ApiResponse } from "@/lib/api-response";
// import { HTTP_CODES } from "@/lib/custom-error";
// import { getClientIP } from "@/lib/get-ip";
// import { hasPermission } from "@/lib/permissions";
// import { tryCatchWrapper } from "@/lib/try-catch-wrapper";
// import { ForgotPasswordSchema } from "@/schemas/auth.schema";
// import { RateLimitService } from "@/servies/ratelimit.service";
// import { ResetTokenService } from "@/servies/reset-token.service";
// import { getUserByEmail } from "@/servies/user.service";
// import { User } from "next-auth";
// import { NextRequest } from "next/server";



// const FORGOT_IP_RATE_LIMIT = {
//   limit: 5,
//   expirySeconds: 60 * 10,
//   cooldownSeconds: 1,
// };

// async function handler(req: NextRequest) {
//   const clientIP = getClientIP(req);

//   const ipAllowed = await RateLimitService.check({
//     key: `forgot:ip:${clientIP}`,
//     limit: FORGOT_IP_RATE_LIMIT.limit,
//     expirySeconds: FORGOT_IP_RATE_LIMIT.expirySeconds,
//     cooldownSeconds: FORGOT_IP_RATE_LIMIT.cooldownSeconds,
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
//     body = await req.json();
//   } catch {
//     return ApiResponse.error({
//       message: "Invalid JSON",
//       statusCode: 400,
//       code: HTTP_CODES.BAD_REQUEST,
//     });
//   }

//   const parsed = ForgotPasswordSchema.safeParse(body);
//   if (!parsed.success) {
//     return ApiResponse.error({
//       message: "Invalid email",
//       statusCode: 400,
//       code: HTTP_CODES.ZOD_VALIDATION_ERROR,
//       error: parsed.error.issues,
//     });
//   }

//   const email = parsed.data.email;

//   const user = await getUserByEmail(email);

//   if (!user) {
//     return ApiResponse.success({
//       message:
//         "The account does not exist. Please check the email address or sign up for a new account.",
//       statusCode: 404,
//       code: HTTP_CODES.NOT_FOUND,
//       data: null,
//     });
//   }

//   const permissionGranted = hasPermission(user as User, "AUTH", "UPDATE");
//   if (!permissionGranted) {
//     return ApiResponse.error({
//       message: "User is not allowed to perform this action",
//       statusCode: 403,
//       code: HTTP_CODES.FORBIDDEN,
//     });
//   }

//   const token = await ResetTokenService.generateToken(user.id);
//   if (!token) {
//     return ApiResponse.error({
//       message: "Too many requests, try again later",
//       statusCode: 429,
//       code: HTTP_CODES.RATE_LIMIT_EXCEEDED,
//     });
//   }

//   const resetUrl = `${BASE_URL}/reset-password?token=${token}`;

//   try {
//     console.log(`Sending password reset email to ${email} with token ${token}. Reset URL: ${resetUrl}`);
//   } catch (err) {
//     console.error("Failed to send reset email (userId=%s):", user.id, err);
//   }

//   return ApiResponse.success({
//     message:
//       "If an account with that email exists, a reset link has been sent.",
//     statusCode: 200,
//     code: HTTP_CODES.OK,
//     data: null,
//   });
// }

// export async function POST(req: NextRequest) {
//   return tryCatchWrapper(handler, req);
// }
