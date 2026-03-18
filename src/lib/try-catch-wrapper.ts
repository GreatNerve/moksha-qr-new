import { ApiResponse } from "@/lib/api-response";
import { handleError } from "@/lib/error-handler";

export async function tryCatchWrapper<T, A extends unknown[]>(
  fn: (...args: A) => Promise<ApiResponse<T>>,
  ...args: A
): Promise<Response> {
  try {
    const response = await fn(...args);
    const responseData = response.toJSON();
    
    return new Response(JSON.stringify(responseData), {
      status: responseData.statusCode,
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (error: unknown) {
    const { payload, status } = handleError(error);
    return new Response(JSON.stringify(payload), {
      status,
      headers: { "Content-Type": "application/json" },
    });
  }
}