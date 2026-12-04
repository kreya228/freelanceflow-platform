import { handleCollection } from "../../../services/apiHandlers";

export function GET(request) {
  return handleCollection(request, "clients", "GET");
}

export function POST(request) {
  return handleCollection(request, "clients", "POST");
}
