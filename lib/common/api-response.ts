import { NextResponse } from "next/server";

export type ApiSuccessResponse<T = null> = {
  success: true;
  message: string;
  data: T;
};

export type ApiErrorResponse<T = unknown> = {
  success: false;
  message: string;
  error?: T;
};

export type ApiResponse<T = null, E = unknown> =
  | ApiSuccessResponse<T>
  | ApiErrorResponse<E>;

export function successResponse<T = null>(
  data: T = null as T,
  message = "Success",
  status = 200,
) {
  return NextResponse.json(
    {
      success: true,
      message,
      data,
    },
    { status },
  );
}

export function errorResponse<T = unknown>(
  message = "Something went wrong",
  status = 500,
  error?: T,
) {
  return NextResponse.json(
    {
      success: false,
      message,
      error,
    },
    { status },
  );
}
