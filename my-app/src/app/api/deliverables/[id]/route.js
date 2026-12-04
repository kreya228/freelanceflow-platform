import { handleItem } from "../../../../services/apiHandlers";

export async function GET(request, { params }) {
  const { id } = await params;
  return handleItem(request, "deliverables", id, "GET");
}

export async function PUT(request, { params }) {
  const { id } = await params;
  return handleItem(request, "deliverables", id, "PUT");
}

export async function DELETE(request, { params }) {
  const { id } = await params;
  return handleItem(request, "deliverables", id, "DELETE");
}
