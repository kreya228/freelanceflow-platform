import { handleItem } from "../../../../services/apiHandlers";

export async function GET(request, { params }) {
  const { id } = await params;
  return handleItem(request, "milestones", id, "GET");
}

export async function PUT(request, { params }) {
  const { id } = await params;
  return handleItem(request, "milestones", id, "PUT");
}

export async function DELETE(request, { params }) {
  const { id } = await params;
  return handleItem(request, "milestones", id, "DELETE");
}
