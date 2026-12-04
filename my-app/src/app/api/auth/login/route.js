import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { ApiError, errorResponse, readJsonBody } from "../../../../lib/api/responses";
import {
  assertSameOrigin,
  createSession,
  SESSION_COOKIE_NAME,
  sessionCookieOptions,
} from "../../../../lib/auth";
import connectDB from "../../../../lib/db";
import User from "../../../../models/User";

const dummyPasswordHash = bcrypt.hashSync("FreelanceFlow invalid login dummy", 12);

export async function POST(request) {
  try {
    assertSameOrigin(request);
    const body = await readJsonBody(request);
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!email || !password) {
      throw new ApiError("Email and password are required.");
    }

    await connectDB();
    const user = await User.findOne({ email }).select("+password");
    const validPassword = await bcrypt.compare(
      password,
      user?.password || dummyPasswordHash,
    );
    if (!user || !validPassword) {
      throw new ApiError("Invalid email or password.", 401);
    }

    const session = await createSession(user._id, body.rememberMe === true);
    const response = NextResponse.json({
      success: true,
      message: "You are signed in.",
      data: {
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
    });
    response.cookies.set(
      SESSION_COOKIE_NAME,
      session.token,
      sessionCookieOptions(session.maxAge),
    );
    return response;
  } catch (error) {
    return errorResponse(error);
  }
}
