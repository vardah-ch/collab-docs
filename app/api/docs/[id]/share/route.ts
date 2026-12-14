import { currentUser, json } from "@/lib/auth";
import { getDocForUser, getUserByEmail, listShares, removeShare, setShare } from "@/lib/docs";
import { canShare } from "@/lib/permissions";

type Ctx = { params: Promise<{ id: string }> };

async function authorize(params: Ctx["params"]) {
  const user = await currentUser();
  if (!user) return { error: json({ error: "Not signed in" }, 401) };
  const found = await getDocForUser((await params).id, user.id);
  if (!found) return { error: json({ error: "Document not found" }, 404) };
  if (!canShare(found.role)) return { error: json({ error: "Only the owner can manage sharing" }, 403) };
  return { user, doc: found.doc };
}

export async function POST(req: Request, { params }: Ctx) {
  const a = await authorize(params);
  if (a.error) return a.error;
  const body = await req.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const role = body?.role;
  if (!email) return json({ error: "Enter an email address" }, 400);
  if (role !== "editor" && role !== "viewer") return json({ error: "Role must be editor or viewer" }, 400);
  const target = await getUserByEmail(email);
  if (!target) return json({ error: "No user with that email. Try ana@example.com, ben@example.com or cara@example.com." }, 404);
  if (target.id === a.doc!.owner_id) return json({ error: "You already own this document" }, 400);
  await setShare(a.doc!.id, target.id, role);
  return json({ shares: await listShares(a.doc!.id) });
}

export async function DELETE(req: Request, { params }: Ctx) {
  const a = await authorize(params);
  if (a.error) return a.error;
  const userId = new URL(req.url).searchParams.get("userId");
  if (!userId) return json({ error: "userId is required" }, 400);
  await removeShare(a.doc!.id, userId);
  return json({ shares: await listShares(a.doc!.id) });
}
