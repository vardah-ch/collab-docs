"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Header({ name }: { name: string }) {
  const router = useRouter();
  async function switchUser() {
    await fetch("/api/session", { method: "DELETE" });
    router.push("/login");
    router.refresh();
  }
  return (
    <header className="top">
      <Link href="/" className="brand">Collab Docs</Link>
      <div className="row">
        <span className="status">Signed in as {name}</span>
        <button onClick={switchUser}>Switch user</button>
      </div>
    </header>
  );
}
