import { ApiResponse } from "./api-response";
import { HttpError, HTTP_CODES } from "./custom-error";
import { Prisma } from "@prisma/client";

/**
 * Type guard to detect Prisma known request errors in a type-safe way.
 */
export function isPrismaKnownRequestError(
  err: unknown
): err is Prisma.PrismaClientKnownRequestError {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    typeof (err as { code: unknown }).code === "string"
  );
}

export function handleError(error: unknown) {
  if (error instanceof ApiResponse) {
    return {
      payload: error.toJSON(),
      status: error.toJSON().statusCode,
    };
  }

  if (error instanceof HttpError) {
    return {
      payload: ApiResponse.error({
        message: error.message,
        statusCode: error.statusCode,
        code: error.code,
      }).toJSON(),
      status: error.statusCode,
    };
  }

  // Prisma errors
  if (isPrismaKnownRequestError(error)) {
    // Unique constraint failure (race or duplicate)
    if (error.code === "P2002") {
      const target = (error.meta?.target as string[] | undefined) ?? [];
      const field = target[0] ?? "field";
      return {
        payload: ApiResponse.error({
          message: `Unique constraint failed on the ${field} field`,
          statusCode: 409,
          code: HTTP_CODES.USER_EXISTS,
          error: {
            code: error.code,
            target,
            message: error.message,
          },
        }).toJSON(),
        status: 409,
      };
    }

    // Generic Prisma client errors that indicate DB connectivity or internal DB issues
    if (error.code.startsWith("P1")) {
      return {
        payload: ApiResponse.error({
          message: "Database connection error",
          statusCode: 503,
          code: HTTP_CODES.INTERNAL_ERROR,
          error: {
            code: error.code,
            meta: error.meta ?? null,
            message: error.message,
          },
        }).toJSON(),
        status: 503,
      };
    }

    // Fallback for other known Prisma errors
    return {
      payload: ApiResponse.error({
        message: "Database error",
        statusCode: 500,
        code: HTTP_CODES.INTERNAL_ERROR,
        error: {
          code: error.code,
          meta: error.meta ?? null,
          message: error.message,
        },
      }).toJSON(),
      status: 500,
    };
  }

  // Non-Prisma, non-Http, non-ApiResponse errors — return a safe, serializable error shape
  if (error instanceof Error) {
    return {
      payload: ApiResponse.error({
        message: error.message ?? "Internal Server Error",
        statusCode: 500,
        code: HTTP_CODES.INTERNAL_ERROR,
        error: { message: error.message, name: error.name },
      }).toJSON(),
      status: 500,
    };
  }

  return {
    payload: ApiResponse.error({
      message: "Internal Server Error",
      statusCode: 500,
      code: HTTP_CODES.INTERNAL_ERROR,
      error: { detail: String(error) },
    }).toJSON(),
    status: 500,
  };
}
