import { cookies } from "next/headers";
import { getUser, type User } from "./docs";

export const COOKIE = "uid";

/** Mocked auth: a cookie holds the id of one of the seeded users. */
export async function currentUser(): Promise<User | null> {
  const id = (await cookies()).get(COOKIE)?.value;
  return id ? getUser(id) : null;
}

export function json(data: unknown, status = 200) {
  return Response.json(data, { status });
}
