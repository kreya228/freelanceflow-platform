import { errorResponse } from "../../../../lib/api/responses";
import { markAllNotificationsRead } from "../../../../services/notificationHandlers";

export async function PATCH(request) {
  try {
    return await markAllNotificationsRead(request);
  } catch (error) {
    return errorResponse(error);
  }
}
