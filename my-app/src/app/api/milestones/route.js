import { handleCollection } from "../../../services/apiHandlers";

export function GET(request) {
  return handleCollection(request, "milestones", "GET");
}

export function POST(request) {
  return handleCollection(request, "milestones", "POST");
}
