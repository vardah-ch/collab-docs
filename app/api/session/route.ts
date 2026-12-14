import { cookies } from "next/headers";
import { COOKIE, json } from "@/lib/auth";
import { getUser } from "@/lib/docs";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const user = body?.userId ? await getUser(String(body.userId)) : null;
  if (!user) return json({ error: "Unknown user" }, 400);
  (await cookies()).set(COOKIE, user.id, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
  return json({ ok: true });
}

export async function DELETE() {
  (await cookies()).delete(COOKIE);
  return json({ ok: true });
}
