import { timingSafeEqual } from "node:crypto";
import { ApiError, errorResponse, successResponse } from "../../../../lib/api/responses";
import connectDB from "../../../../lib/db";
import { processScheduledReminders } from "../../../../services/notificationService";

function authorizeCron(request) {
  const secret = process.env.CRON_SECRET;
  if (
    !secret ||
    secret.length < 32 ||
    secret.startsWith("replace_with_")
  ) {
    throw new ApiError(
      "Scheduled notifications require a CRON_SECRET of at least 32 characters.",
      503,
    );
  }
  const authorization = request.headers.get("authorization") || "";
  const supplied = authorization.startsWith("Bearer ")
    ? authorization.slice(7)
    : "";
  const expectedBuffer = Buffer.from(secret);
  const suppliedBuffer = Buffer.from(supplied);
  if (
    !supplied ||
    expectedBuffer.length !== suppliedBuffer.length ||
    !timingSafeEqual(expectedBuffer, suppliedBuffer)
  ) {
    throw new ApiError("Invalid scheduler credentials.", 401);
  }
}

async function processRequest(request) {
  try {
    authorizeCron(request);
    await connectDB();
    const results = await processScheduledReminders();
    return successResponse(results, "Scheduled reminders processed successfully.");
  } catch (error) {
    return errorResponse(error);
  }
}

export function GET(request) {
  return processRequest(request);
}

export function POST(request) {
  return processRequest(request);
}
