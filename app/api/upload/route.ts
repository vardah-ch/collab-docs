import { currentUser, json } from "@/lib/auth";
import { createDoc } from "@/lib/docs";
import { convertUpload, UploadError } from "@/lib/convert";

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return json({ error: "Not signed in" }, 401);
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return json({ error: "Choose a file to upload" }, 400);
  try {
    const { title, html } = await convertUpload(file.name, Buffer.from(await file.arrayBuffer()));
    const id = await createDoc(user.id, title, html);
    return json({ id }, 201);
  } catch (e) {
    if (e instanceof UploadError) return json({ error: e.message }, 400);
    return json({ error: "Upload failed" }, 500);
  }
}
