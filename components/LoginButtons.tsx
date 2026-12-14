"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LoginButtons({ users }: { users: { id: string; name: string; email: string }[] }) {
  const router = useRouter();
  const [error, setError] = useState("");
  async function signIn(userId: string) {
    const res = await fetch("/api/session", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ userId }) });
    if (!res.ok) return setError("Could not sign in");
    router.push("/");
    router.refresh();
  }
  return (
    <div>
      {users.map((u) => (
        <button key={u.id} onClick={() => signIn(u.id)}>
          <strong>{u.name}</strong><br /><span className="hint">{u.email}</span>
        </button>
      ))}
      {error && <div className="error">{error}</div>}
    </div>
  );
}
