import { handleCollection } from "../../../services/apiHandlers";

export function GET(request) {
  return handleCollection(request, "tasks", "GET");
}

export function POST(request) {
  return handleCollection(request, "tasks", "POST");
}
