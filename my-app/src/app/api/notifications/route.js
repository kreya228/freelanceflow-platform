import { errorResponse } from "../../../lib/api/responses";
import { listNotifications } from "../../../services/notificationHandlers";

export const dynamic = "force-dynamic";

export async function GET(request) {
  try {
    return await listNotifications(request);
  } catch (error) {
    return errorResponse(error);
  }
}
