import { createHash, randomBytes } from "node:crypto";
import { ApiError } from "./api/responses";
import Session from "../models/Session";

export const SESSION_COOKIE_NAME = "freelanceflow_session";
const SESSION_LENGTH = 12 * 60 * 60 * 1000;
const REMEMBERED_SESSION_LENGTH = 30 * 24 * 60 * 60 * 1000;

function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

export function assertSameOrigin(request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    throw new ApiError("Request origin is not allowed.", 403);
  }
}

export async function createSession(userId, rememberMe = false) {
  const token = randomBytes(32).toString("base64url");
  const duration = rememberMe
    ? REMEMBERED_SESSION_LENGTH
    : SESSION_LENGTH;
  const expiresAt = new Date(Date.now() + duration);

  await Session.create({
    userId,
    tokenHash: hashToken(token),
    expiresAt,
  });

  return { token, maxAge: Math.floor(duration / 1000) };
}

export async function getSession(token) {
  if (!token || typeof token !== "string" || token.length > 200) return null;

  const session = await Session.findOne({
    tokenHash: hashToken(token),
    expiresAt: { $gt: new Date() },
  })
    .populate("userId", "name email role")
    .lean();

  if (!session?.userId) return null;
  return {
    id: session._id.toString(),
    expiresAt: session.expiresAt,
    user: {
      id: session.userId._id.toString(),
      name: session.userId.name,
      email: session.userId.email,
      role: session.userId.role,
    },
  };
}

export async function revokeSession(token) {
  if (!token || typeof token !== "string" || token.length > 200) return;
  await Session.deleteOne({ tokenHash: hashToken(token) });
}

export function sessionCookieOptions(maxAge) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  };
}
