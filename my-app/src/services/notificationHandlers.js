import { ApiError, readJsonBody, successResponse } from "../lib/api/responses";
import {
  assertSameOrigin,
  getSession,
  SESSION_COOKIE_NAME,
} from "../lib/auth";
import connectDB from "../lib/db";
import Notification from "../models/Notification";

const notificationTypes = [
  "Project Deadline",
  "Task Reminder",
  "Overdue Task",
  "Payment Reminder",
  "Payment Received",
  "Deliverable Update",
  "General Notification",
];
const objectIdPattern = /^[a-f\d]{24}$/i;

function serialize(notification) {
  const data = notification.toObject
    ? notification.toObject({ versionKey: false })
    : { ...notification };
  data.id = data._id.toString();
  delete data._id;
  delete data.eventKey;
  delete data.emailSentAt;
  return data;
}

async function authenticatedUserId(request) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!token) throw new ApiError("Authentication is required.", 401);
  await connectDB();
  const session = await getSession(token);
  if (!session) throw new ApiError("Authentication is required.", 401);
  return session.user.id;
}

export async function listNotifications(request) {
  const userId = await authenticatedUserId(request);
  const url = new URL(request.url);
  const query = { userId };
  const limitValue = Number(url.searchParams.get("limit"));
  const type = url.searchParams.get("type");
  const read = url.searchParams.get("read");
  const search = url.searchParams.get("search")?.trim();

  if (type && type !== "All" && notificationTypes.includes(type)) {
    query.type = type;
  }
  if (read === "true" || read === "false") query.isRead = read === "true";
  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    query.$or = [
      { title: { $regex: escaped, $options: "i" } },
      { message: { $regex: escaped, $options: "i" } },
    ];
  }

  let requestQuery = Notification.find(query).sort({ createdAt: -1 });
  if (Number.isInteger(limitValue) && limitValue > 0) {
    requestQuery = requestQuery.limit(Math.min(limitValue, 100));
  }
  const [notifications, unreadCount] = await Promise.all([
    requestQuery,
    Notification.countDocuments({ userId, isRead: false }),
  ]);
  return successResponse(
    {
      notifications: notifications.map(serialize),
      unreadCount,
    },
    "Notifications fetched successfully.",
  );
}

export async function getNotification(request, id) {
  const userId = await authenticatedUserId(request);
  if (!objectIdPattern.test(id || "")) {
    throw new ApiError("ID must be a valid MongoDB ObjectId.", 400);
  }
  const notification = await Notification.findOne({ _id: id, userId });
  if (!notification) throw new ApiError("Notification not found.", 404);
  return successResponse(serialize(notification), "Notification fetched successfully.");
}

export async function updateNotification(request, id) {
  assertSameOrigin(request);
  const userId = await authenticatedUserId(request);
  if (!objectIdPattern.test(id || "")) {
    throw new ApiError("ID must be a valid MongoDB ObjectId.", 400);
  }
  const body = await readJsonBody(request);
  if (typeof body.isRead !== "boolean") {
    throw new ApiError("isRead must be a boolean.");
  }
  const notification = await Notification.findOneAndUpdate(
    { _id: id, userId },
    { $set: { isRead: body.isRead } },
    { new: true, runValidators: true },
  );
  if (!notification) throw new ApiError("Notification not found.", 404);
  return successResponse(serialize(notification), "Notification updated successfully.");
}

export async function deleteNotification(request, id) {
  assertSameOrigin(request);
  const userId = await authenticatedUserId(request);
  if (!objectIdPattern.test(id || "")) {
    throw new ApiError("ID must be a valid MongoDB ObjectId.", 400);
  }
  const notification = await Notification.findOneAndDelete({ _id: id, userId });
  if (!notification) throw new ApiError("Notification not found.", 404);
  return successResponse(serialize(notification), "Notification deleted successfully.");
}

export async function markAllNotificationsRead(request) {
  assertSameOrigin(request);
  const userId = await authenticatedUserId(request);
  const result = await Notification.updateMany(
    { userId, isRead: false },
    { $set: { isRead: true } },
  );
  return successResponse(
    { modifiedCount: result.modifiedCount },
    "All notifications marked as read.",
  );
}
