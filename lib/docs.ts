import { randomUUID } from "crypto";
import { getDb } from "./db";
import { roleFor, type Role, type ShareRole } from "./permissions";

export type User = { id: string; email: string; name: string };
export type Doc = {
  id: string;
  owner_id: string;
  owner_name: string;
  title: string;
  content: string;
  updated_at: string;
};

export async function listUsers(): Promise<User[]> {
  const db = await getDb();
  return (await db.query("select id, email, name from users order by name")) as User[];
}

export async function getUser(id: string): Promise<User | null> {
  const db = await getDb();
  const rows = await db.query("select id, email, name from users where id = $1", [id]);
  return (rows[0] as User) ?? null;
}

export async function getUserByEmail(email: string): Promise<User | null> {
  const db = await getDb();
  const rows = await db.query("select id, email, name from users where lower(email) = lower($1)", [email.trim()]);
  return (rows[0] as User) ?? null;
}

const DOC_COLS = `d.id, d.owner_id, u.name as owner_name, d.title, d.content, d.updated_at::text as updated_at`;

export async function listDocs(userId: string) {
  const db = await getDb();
  const owned = await db.query(
    `select d.id, d.title, d.updated_at::text as updated_at from documents d where d.owner_id = $1 order by d.updated_at desc`,
    [userId]
  );
  const shared = await db.query(
    `select d.id, d.title, d.updated_at::text as updated_at, u.name as owner_name, s.role
     from shares s join documents d on d.id = s.document_id join users u on u.id = d.owner_id
     where s.user_id = $1 order by d.updated_at desc`,
    [userId]
  );
  return { owned, shared };
}

export async function createDoc(ownerId: string, title: string, content = "<p></p>"): Promise<string> {
  const db = await getDb();
  const id = randomUUID();
  await db.query("insert into documents (id, owner_id, title, content) values ($1,$2,$3,$4)", [
    id, ownerId, title.trim().slice(0, 200) || "Untitled document", content,
  ]);
  return id;
}

/** Load a document together with the caller's role. Returns null when it does not exist. */
export async function getDocForUser(id: string, userId: string): Promise<{ doc: Doc; role: Role | null } | null> {
  const db = await getDb();
  const rows = await db.query(
    `select ${DOC_COLS} from documents d join users u on u.id = d.owner_id where d.id = $1`, [id]);
  if (!rows[0]) return null;
  const doc = rows[0] as Doc;
  const sh = await db.query("select role from shares where document_id = $1 and user_id = $2", [id, userId]);
  return { doc, role: roleFor(doc, userId, (sh[0]?.role as ShareRole) ?? null) };
}

export async function updateDoc(id: string, patch: { title?: string; content?: string }) {
  const db = await getDb();
  if (patch.title !== undefined)
    await db.query("update documents set title = $2, updated_at = now() where id = $1", [id, patch.title.trim().slice(0, 200) || "Untitled document"]);
  if (patch.content !== undefined)
    await db.query("update documents set content = $2, updated_at = now() where id = $1", [id, patch.content]);
}

export async function deleteDoc(id: string) {
  const db = await getDb();
  await db.query("delete from documents where id = $1", [id]);
}

export async function listShares(docId: string) {
  const db = await getDb();
  return await db.query(
    `select u.id, u.name, u.email, s.role from shares s join users u on u.id = s.user_id where s.document_id = $1 order by u.name`,
    [docId]
  );
}

export async function setShare(docId: string, userId: string, role: ShareRole) {
  const db = await getDb();
  await db.query(
    `insert into shares (document_id, user_id, role) values ($1,$2,$3)
     on conflict (document_id, user_id) do update set role = excluded.role`,
    [docId, userId, role]
  );
}

export async function removeShare(docId: string, userId: string) {
  const db = await getDb();
  await db.query("delete from shares where document_id = $1 and user_id = $2", [docId, userId]);
}
