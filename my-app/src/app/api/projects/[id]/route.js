import { handleItem } from "../../../../services/apiHandlers";

export async function GET(request, { params }) {
  const { id } = await params;
  return handleItem(request, "projects", id, "GET");
}

export async function PUT(request, { params }) {
  const { id } = await params;
  return handleItem(request, "projects", id, "PUT");
}

export async function DELETE(request, { params }) {
  const { id } = await params;
  return handleItem(request, "projects", id, "DELETE");
}
