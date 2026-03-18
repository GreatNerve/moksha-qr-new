'use server';

import { ApiResponse, ApiResponseType } from "@/lib/api-response"; 
import { SignUpData } from "@/types/next-auth";

type RegisterResponseData = {
  user: {
    id: string;
    email: string;
    name: string | null;
    role: string;
    emailVerified: string | null;
    createdAt: string;
  };
};

export async function registerUser(payload: SignUpData): Promise<ApiResponseType<RegisterResponseData>> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL ?? ""}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "omit",
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    let json: ApiResponseType<RegisterResponseData>;

    try {
      json = await res.json();
    } catch (err) {
      return ApiResponse.error({
        message: "Failed to parse server response",
        code: "BAD_JSON",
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

