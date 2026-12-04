import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { ApiError, errorResponse, readJsonBody } from "../../../../lib/api/responses";
import { assertSameOrigin } from "../../../../lib/auth";
import connectDB from "../../../../lib/db";
import User from "../../../../models/User";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request) {
  try {
    assertSameOrigin(request);
    const body = await readJsonBody(request);
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const confirmPassword =
      typeof body.confirmPassword === "string" ? body.confirmPassword : "";

    if (!name || name.length > 120) {
      throw new ApiError("Enter your name using 1 to 120 characters.");
    }
    if (!emailPattern.test(email) || email.length > 254) {
      throw new ApiError("Enter a valid email address.");
    }
    if (password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
      throw new ApiError("Password must be at least 8 characters and no more than 72 bytes.");
    }
    if (password !== confirmPassword) {
      throw new ApiError("Passwords do not match.");
    }

    await connectDB();
    const existing = await User.exists({ email });
    if (existing) {
      throw new ApiError("An account with this email already exists.", 409);
    }

    const user = await User.create({
      name,
      email,
      password: await bcrypt.hash(password, 12),
      role: "freelancer",
    });
    return NextResponse.json(
      {
        success: true,
        message: "Your account has been created.",
        data: {
          user: {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            role: user.role,
          },
        },
      },
      { status: 201 },
    );
  } catch (error) {
    if (error?.code === 11000) {
      return errorResponse(new ApiError("An account with this email already exists.", 409));
    }
    return errorResponse(error);
  }
}
