import { handleCollection } from "../../../services/apiHandlers";

export function GET(request) {
  return handleCollection(request, "projects", "GET");
}

export function POST(request) {
  return handleCollection(request, "projects", "POST");
}
