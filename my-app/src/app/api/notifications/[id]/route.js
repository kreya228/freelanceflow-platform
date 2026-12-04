import { errorResponse } from "../../../../lib/api/responses";
import {
  deleteNotification,
  getNotification,
  updateNotification,
} from "../../../../services/notificationHandlers";

export const dynamic = "force-dynamic";

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    return await getNotification(request, id);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request, { params }) {
  try {
    const { id } = await params;
    return await updateNotification(request, id);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    return await deleteNotification(request, id);
  } catch (error) {
    return errorResponse(error);
  }
}
