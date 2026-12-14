import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { listDocs } from "@/lib/docs";
import Header from "@/components/Header";
import DashboardActions from "@/components/DashboardActions";

export const dynamic = "force-dynamic";

const fmt = (s: string) => new Date(s).toLocaleString();

export default async function Home() {
  const user = await currentUser();
  if (!user) redirect("/login");
  const { owned, shared } = await listDocs(user.id);
  return (
    <>
      <Header name={user.name} />
      <main>
        <div className="row" style={{ justifyContent: "space-between" }}>
          <h1>Your documents</h1>
          <DashboardActions />
        </div>

        <h2>Owned by me</h2>
        <div className="list">
          {owned.length === 0 && <div className="empty">No documents yet. Create one or upload a file.</div>}
          {owned.map((d: any) => (
            <div className="item" key={d.id}>
              <Link href={`/docs/${d.id}`}>{d.title}</Link>
              <span className="meta">Edited {fmt(d.updated_at)}</span>
            </div>
          ))}
        </div>

        <h2>Shared with me</h2>
        <div className="list">
          {shared.length === 0 && <div className="empty">Nothing has been shared with you yet.</div>}
          {shared.map((d: any) => (
            <div className="item" key={d.id}>
              <span><Link href={`/docs/${d.id}`}>{d.title}</Link> <span className={`badge ${d.role === "viewer" ? "view" : ""}`}>{d.role}</span></span>
              <span className="meta">Owner: {d.owner_name} · Edited {fmt(d.updated_at)}</span>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}
