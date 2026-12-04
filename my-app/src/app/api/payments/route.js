import { handleCollection } from "../../../services/apiHandlers";

export function GET(request) {
  return handleCollection(request, "payments", "GET");
}

export function POST(request) {
  return handleCollection(request, "payments", "POST");
}
