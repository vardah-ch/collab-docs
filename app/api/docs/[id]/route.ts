import { currentUser, json } from "@/lib/auth";
import { deleteDoc, getDocForUser, listShares, updateDoc } from "@/lib/docs";
import { canDelete, canEdit, canView } from "@/lib/permissions";
import { clean, MAX_CONTENT_CHARS } from "@/lib/convert";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_: Request, { params }: Ctx) {
  const user = await currentUser();
  if (!user) return json({ error: "Not signed in" }, 401);
  const found = await getDocForUser((await params).id, user.id);
  if (!found) return json({ error: "Document not found" }, 404);
  if (!canView(found.role)) return json({ error: "You do not have access to this document" }, 403);
  const shares = found.role === "owner" ? await listShares(found.doc.id) : [];
  return json({ doc: found.doc, role: found.role, shares });
}

export async function PATCH(req: Request, { params }: Ctx) {
  const user = await currentUser();
  if (!user) return json({ error: "Not signed in" }, 401);
  const found = await getDocForUser((await params).id, user.id);
  if (!found) return json({ error: "Document not found" }, 404);
  if (!canEdit(found.role)) return json({ error: "You have view-only access" }, 403);

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return json({ error: "Invalid request body" }, 400);
  const patch: { title?: string; content?: string } = {};
  if (body.title !== undefined) {
    if (typeof body.title !== "string") return json({ error: "Title must be text" }, 400);
    patch.title = body.title;
  }
  if (body.content !== undefined) {
    if (typeof body.content !== "string") return json({ error: "Content must be text" }, 400);
    if (body.content.length > MAX_CONTENT_CHARS) return json({ error: "Document is too large" }, 413);
    patch.content = clean(body.content);
  }
  await updateDoc(found.doc.id, patch);
  return json({ ok: true });
}

export async function DELETE(_: Request, { params }: Ctx) {
  const user = await currentUser();
  if (!user) return json({ error: "Not signed in" }, 401);
  const found = await getDocForUser((await params).id, user.id);
  if (!found) return json({ error: "Document not found" }, 404);
  if (!canDelete(found.role)) return json({ error: "Only the owner can delete a document" }, 403);
  await deleteDoc(found.doc.id);
  return json({ ok: true });
}
