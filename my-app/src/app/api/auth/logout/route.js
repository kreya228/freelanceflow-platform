import { NextResponse } from "next/server";
import { errorResponse } from "../../../../lib/api/responses";
import {
  assertSameOrigin,
  revokeSession,
  SESSION_COOKIE_NAME,
  sessionCookieOptions,
} from "../../../../lib/auth";
import connectDB from "../../../../lib/db";

export async function POST(request) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  try {
    assertSameOrigin(request);
    await connectDB();
    await revokeSession(token);
    const response = NextResponse.json({
      success: true,
      message: "You have been signed out.",
      data: {},
    });
    response.cookies.set(
      SESSION_COOKIE_NAME,
      "",
      sessionCookieOptions(0),
    );
    return response;
  } catch (error) {
    const response = errorResponse(error);
    response.cookies.set(
      SESSION_COOKIE_NAME,
      "",
      sessionCookieOptions(0),
    );
    return response;
  }
}
