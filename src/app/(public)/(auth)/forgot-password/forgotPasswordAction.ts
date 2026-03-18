'use server';

import { ApiResponse, ApiResponseType } from "@/lib/api-response";

export async function requestPasswordReset(
  email: string
): Promise<ApiResponseType<null>> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_SERVER_URL ?? ""}/api/auth/forgot-password`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "omit",
        cache: "no-store",
        body: JSON.stringify({ email }),
      }
    );

    let json: ApiResponseType<null>;

    try {
      json = await res.json();
    } catch (err) {
      return ApiResponse.error({
        message: "Unexpected server response",
        code: "BAD_RESPONSE",
        statusCode: res.status,
        error: err,
      }).toJSON();
    }

    if (!res.ok || !json.success) {
      return ApiResponse.error({
        message: json.message || `Request failed with status ${res.status}`,
        code: json.code ?? "HTTP_ERROR",
        statusCode: res.status,
        error: json.error,
      }).toJSON();
    }

    return ApiResponse.success({
      data: json.data,
      message: json.message,
      statusCode: res.status,
      code: json.code,
    }).toJSON();
  } catch (err) {
    return ApiResponse.error({
      message: "Network or unexpected error occurred",
      code: "NETWORK_ERROR",
      error: err,
    }).toJSON();
  }
}
