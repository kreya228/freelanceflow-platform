import { NextResponse } from "next/server";

export class ApiError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function successResponse(data, message, status = 200) {
  return NextResponse.json(
    { success: true, message, data },
    { status },
  );
}

export function errorResponse(error) {
  if (error instanceof ApiError) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: error.status },
    );
  }

  if (error?.code === 11000) {
    const field = Object.keys(error.keyPattern || {})[0];
    return NextResponse.json(
      {
        success: false,
        message: field === "email"
          ? "A record with this email already exists."
          : "A record with these values already exists.",
      },
      { status: 409 },
    );
  }

  if (error?.name === "ValidationError" || error?.name === "CastError") {
    return NextResponse.json(
      { success: false, message: "The submitted data is invalid." },
      { status: 400 },
    );
  }

  console.error("FreelanceFlow API request failed.", error);
  return NextResponse.json(
    { success: false, message: "An internal server error occurred." },
    { status: 500 },
  );
}

export async function readJsonBody(request) {
  try {
    const body = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      throw new ApiError("Request body must be a JSON object.");
    }
    return body;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError("Request body must contain valid JSON.");
  }
}
