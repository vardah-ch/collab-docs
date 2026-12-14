"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

export default function DashboardActions() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function create() {
    setBusy(true); setError("");
    const res = await fetch("/api/docs", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setError(data.error || "Could not create the document");
    router.push(`/docs/${data.id}`);
  }

  async function upload(file: File) {
    setBusy(true); setError("");
    const form = new FormData();
    form.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: form });
    const data = await res.json();
    setBusy(false);
    if (fileRef.current) fileRef.current.value = "";
    if (!res.ok) return setError(data.error || "Upload failed");
    router.push(`/docs/${data.id}`);
  }

  return (
    <div>
      <div className="row">
        <button className="primary" onClick={create} disabled={busy}>New document</button>
        <button onClick={() => fileRef.current?.click()} disabled={busy}>Upload file</button>
        <input ref={fileRef} type="file" accept=".txt,.md,.docx" hidden onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
      </div>
      <div className="hint">Upload supports .txt, .md and .docx (max 5 MB). It becomes a new editable document.</div>
      {error && <div className="error">{error}</div>}
    </div>
  );
}
