export type ApiResponseType<T = unknown> =
  | {
      success: true;
      message: string;
      data: T;
      statusCode: number;
      code?: string;
      error?: never;
    }
  | {
      success: false;
      message: string;
      data: null;
      statusCode: number;
      code?: string;
      error?: unknown;
    };

export class ApiResponse<T = unknown> {
  private response: ApiResponseType<T>;

  private constructor(response: ApiResponseType<T>) {
    this.response = response;
  }

  static success<T>(options: {
    data: T;
    message?: string;
    statusCode?: number;
    code?: string;
  }): ApiResponse<T> {
    return new ApiResponse<T>({
      success: true,
      message: options.message ?? "Success",
      data: options.data,
      statusCode: options.statusCode ?? 200,
      code: options.code,
    });
  }

  static error(options: {
    message?: string;
    statusCode?: number;
    code?: string;
    error?: unknown;
  }): ApiResponse<never> {
    return new ApiResponse<never>({
      success: false,
      message: options.message ?? "Internal Server Error",
      data: null,
      statusCode: options.statusCode ?? 500,
      code: options.code,
      error: options.error,
    });
  }

  // Add getters for direct property access
  get statusCode(): number {
    return this.response.statusCode;
  }

  get success(): boolean {
    return this.response.success;
  }

  get message(): string {
    return this.response.message;
  }

  get data(): T | null {
    return this.response.data;
  }

  toJSON(): ApiResponseType<T> {
    return this.response;
  }

  toResponse(): Response {
    return new Response(JSON.stringify(this.response), {
      status: this.response.statusCode,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}