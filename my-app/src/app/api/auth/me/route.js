import { NextResponse } from "next/server";
import { ApiError, errorResponse } from "../../../../lib/api/responses";
import {
  getSession,
  SESSION_COOKIE_NAME,
} from "../../../../lib/auth";
import connectDB from "../../../../lib/db";

export async function GET(request) {
  try {
    await connectDB();
    const session = await getSession(
      request.cookies.get(SESSION_COOKIE_NAME)?.value,
    );
    if (!session) throw new ApiError("Authentication is required.", 401);
    return NextResponse.json({
      success: true,
      message: "Current user fetched successfully.",
      data: { user: session.user },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
