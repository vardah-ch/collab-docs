"use client";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

type Share = { id: string; name: string; email: string; role: "editor" | "viewer" };
type SaveState = "saved" | "saving" | "error" | "dirty";

export default function Editor(props: {
  id: string; initialTitle: string; initialContent: string;
  role: "owner" | "editor" | "viewer"; ownerName: string; initialShares: Share[];
}) {
  const { id, role } = props;
  const router = useRouter();
  const editable = role !== "viewer";
  const [title, setTitle] = useState(props.initialTitle);
  const [state, setState] = useState<SaveState>("saved");
  const [error, setError] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pending = useRef<{ title?: string; content?: string }>({});

  const flush = useCallback(async () => {
    const body = pending.current;
    pending.current = {};
    if (!Object.keys(body).length) return;
    setState("saving");
    const res = await fetch(`/api/docs/${id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    if (res.ok) { setState("saved"); setError(""); return; }
    const data = await res.json().catch(() => ({}));
    pending.current = { ...body, ...pending.current };
    setState("error"); setError(data.error || "Could not save. Your changes are kept here, edit again to retry.");
  }, [id]);

  const queue = useCallback((patch: { title?: string; content?: string }) => {
    pending.current = { ...pending.current, ...patch };
    setState("dirty");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(flush, 700);
  }, [flush]);

  const editor = useEditor({
    extensions: [StarterKit, Underline],
    content: props.initialContent,
    editable,
    immediatelyRender: false,
    onUpdate: ({ editor }) => queue({ content: editor.getHTML() }),
  });

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const btn = (label: string, active: boolean, run: () => void, aria: string) => (
    <button type="button" aria-label={aria} title={aria} className={active ? "active" : ""} onMouseDown={(e) => e.preventDefault()} onClick={run} disabled={!editable}>{label}</button>
  );

  async function remove() {
    if (!confirm("Delete this document for everyone?")) return;
    const res = await fetch(`/api/docs/${id}`, { method: "DELETE" });
    if (res.ok) { router.push("/"); router.refresh(); } else setError((await res.json()).error || "Could not delete");
  }

  const statusText = { saved: "All changes saved", saving: "Saving…", dirty: "Unsaved changes…", error: "Not saved" }[state];

  return (
    <div>
      <div className="row" style={{ justifyContent: "space-between", marginBottom: 12 }}>
        <input
          className="title-input" value={title} disabled={!editable} aria-label="Document title" maxLength={200}
          onChange={(e) => { setTitle(e.target.value); queue({ title: e.target.value }); }}
        />
        <div className="row">
          <span className="status" role="status">{editable ? statusText : "View only"}</span>
          {role === "owner" && <button className="danger" onClick={remove}>Delete</button>}
        </div>
      </div>
      <div className="hint" style={{ marginBottom: 8 }}>
        {role === "owner" ? "You own this document." : `Owned by ${props.ownerName}. You can ${role === "editor" ? "edit" : "only view"} it.`}
      </div>
      {error && <div className="error">{error}</div>}

      <div className="editor-wrap">
        {editable && editor && (
          <div className="toolbar" role="toolbar" aria-label="Formatting">
            {btn("B", editor.isActive("bold"), () => editor.chain().focus().toggleBold().run(), "Bold")}
            {btn("I", editor.isActive("italic"), () => editor.chain().focus().toggleItalic().run(), "Italic")}
            {btn("U", editor.isActive("underline"), () => editor.chain().focus().toggleUnderline().run(), "Underline")}
            {btn("H1", editor.isActive("heading", { level: 1 }), () => editor.chain().focus().toggleHeading({ level: 1 }).run(), "Heading 1")}
            {btn("H2", editor.isActive("heading", { level: 2 }), () => editor.chain().focus().toggleHeading({ level: 2 }).run(), "Heading 2")}
            {btn("• List", editor.isActive("bulletList"), () => editor.chain().focus().toggleBulletList().run(), "Bulleted list")}
            {btn("1. List", editor.isActive("orderedList"), () => editor.chain().focus().toggleOrderedList().run(), "Numbered list")}
          </div>
        )}
        <EditorContent editor={editor} />
      </div>

      {role === "owner" && <SharePanel id={id} initial={props.initialShares} />}
    </div>
  );
}

function SharePanel({ id, initial }: { id: string; initial: Share[] }) {
  const [shares, setShares] = useState<Share[]>(initial);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"editor" | "viewer">("editor");
  const [error, setError] = useState("");

  async function add() {
    setError("");
    const res = await fetch(`/api/docs/${id}/share`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, role }) });
    const data = await res.json();
    if (!res.ok) return setError(data.error || "Could not share");
    setShares(data.shares); setEmail("");
  }
  async function remove(userId: string) {
    const res = await fetch(`/api/docs/${id}/share?userId=${encodeURIComponent(userId)}`, { method: "DELETE" });
    const data = await res.json();
    if (res.ok) setShares(data.shares); else setError(data.error || "Could not remove access");
  }

  return (
    <section className="panel" aria-label="Sharing">
      <strong>Share this document</strong>
      <div className="row" style={{ marginTop: 10 }}>
        <input type="email" placeholder="ben@example.com" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Email to share with" />
        <select value={role} onChange={(e) => setRole(e.target.value as any)} aria-label="Access level">
          <option value="editor">Can edit</option>
          <option value="viewer">Can view</option>
        </select>
        <button className="primary" onClick={add}>Share</button>
      </div>
      <div className="hint">Demo accounts: ana@example.com, ben@example.com, cara@example.com</div>
      {error && <div className="error">{error}</div>}
      <div style={{ marginTop: 12 }}>
        {shares.length === 0 && <span className="hint">Not shared with anyone yet.</span>}
        {shares.map((s) => (
          <div className="item" key={s.id} style={{ padding: "8px 0" }}>
            <span>{s.name} <span className="hint">({s.email})</span> <span className={`badge ${s.role === "viewer" ? "view" : ""}`}>{s.role}</span></span>
            <button onClick={() => remove(s.id)}>Remove</button>
          </div>
        ))}
      </div>
    </section>
  );
}
