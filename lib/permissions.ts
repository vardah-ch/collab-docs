export type ShareRole = "editor" | "viewer";
export type Role = "owner" | ShareRole;

/** Work out what a user may do with a document. null means no access. */
export function roleFor(
  doc: { owner_id: string },
  userId: string,
  shareRole?: ShareRole | null
): Role | null {
  if (doc.owner_id === userId) return "owner";
  if (shareRole === "editor" || shareRole === "viewer") return shareRole;
  return null;
}

export const canView = (r: Role | null) => r !== null;
export const canEdit = (r: Role | null) => r === "owner" || r === "editor";
export const canShare = (r: Role | null) => r === "owner";
export const canDelete = (r: Role | null) => r === "owner";
