import {
  ApiError,
  errorResponse,
  readJsonBody,
  successResponse,
} from "../lib/api/responses";
import connectDB from "../lib/db";
import {
  createRecord,
  deleteRecord,
  getRecord,
  listRecords,
  updateRecord,
  isValidObjectId,
} from "./mongoApiStore";
import { resourceName } from "./apiValidation";
import {
  assertSameOrigin,
  getSession,
  SESSION_COOKIE_NAME,
} from "../lib/auth";

async function authorizeRequest(request, method) {
  if (method !== "GET") assertSameOrigin(request);
  await connectDB();
  const session = await getSession(
    request.cookies.get(SESSION_COOKIE_NAME)?.value,
  );
  if (!session) throw new ApiError("Authentication is required.", 401);
  return session;
}

export async function handleCollection(request, resource, method) {
  try {
    const session = await authorizeRequest(request, method);
    if (method === "GET") {
      const url = new URL(request.url);
      const data = await listRecords(resource, {
        clientId: url.searchParams.get("clientId") || "",
        projectId: url.searchParams.get("projectId") || "",
      });
      return successResponse(data, `${resourceName(resource)} records fetched successfully.`);
    }

    const input = await readJsonBody(request);
    const record = await createRecord(resource, input, {
      userId: session.user.id,
    });
    return successResponse(
      record,
      `${resourceName(resource)} created successfully.`,
      201,
    );
  } catch (error) {
    return errorResponse(error);
  }
}

export async function handleItem(request, resource, id, method) {
  try {
    if (!id || typeof id !== "string") {
      throw new ApiError("A valid record ID is required.", 400);
    }
    if (!isValidObjectId(id)) {
      throw new ApiError("ID must be a valid MongoDB ObjectId.", 400);
    }
    await authorizeRequest(request, method);

    if (method === "GET") {
      const record = await getRecord(resource, id);
      if (!record) throw new ApiError(`${resourceName(resource)} not found.`, 404);
      return successResponse(record, `${resourceName(resource)} fetched successfully.`);
    }

    if (method === "PUT") {
      const input = await readJsonBody(request);
      const record = await updateRecord(resource, id, input);
      if (!record) throw new ApiError(`${resourceName(resource)} not found.`, 404);
      return successResponse(record, `${resourceName(resource)} updated successfully.`);
    }

    if (method === "DELETE") {
      const record = await deleteRecord(resource, id);
      if (!record) throw new ApiError(`${resourceName(resource)} not found.`, 404);
      return successResponse(record, `${resourceName(resource)} deleted successfully.`);
    }

    throw new ApiError("Method not allowed.", 405);
  } catch (error) {
    return errorResponse(error);
  }
}
