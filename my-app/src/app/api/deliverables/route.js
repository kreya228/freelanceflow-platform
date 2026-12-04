import { handleCollection } from "../../../services/apiHandlers";

export function GET(request) {
  return handleCollection(request, "deliverables", "GET");
}

export function POST(request) {
  return handleCollection(request, "deliverables", "POST");
}
