import { currentUser, json } from "@/lib/auth";
import { createDoc, listDocs } from "@/lib/docs";

export async function GET() {
  const user = await currentUser();
  if (!user) return json({ error: "Not signed in" }, 401);
  return json(await listDocs(user.id));
}

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return json({ error: "Not signed in" }, 401);
  const body = await req.json().catch(() => ({}));
  const title = typeof body?.title === "string" ? body.title : "";
  const id = await createDoc(user.id, title);
  return json({ id }, 201);
}
