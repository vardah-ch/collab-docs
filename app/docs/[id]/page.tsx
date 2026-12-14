import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { getDocForUser, listShares } from "@/lib/docs";
import { canView } from "@/lib/permissions";
import Header from "@/components/Header";
import Editor from "@/components/Editor";

export const dynamic = "force-dynamic";

export default async function DocPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const { id } = await params;
  const found = await getDocForUser(id, user.id);

  if (!found || !canView(found.role)) {
    return (
      <>
        <Header name={user.name} />
        <main>
          <h1>{found ? "No access" : "Document not found"}</h1>
          <p>{found ? "This document has not been shared with you." : "It may have been deleted."}</p>
          <Link href="/">Back to your documents</Link>
        </main>
      </>
    );
  }

  const shares = found.role === "owner" ? await listShares(id) : [];
  return (
    <>
      <Header name={user.name} />
      <main>
        <p><Link href="/">← All documents</Link></p>
        <Editor
          id={id}
          initialTitle={found.doc.title}
          initialContent={found.doc.content}
          role={found.role!}
          ownerName={found.doc.owner_name}
          initialShares={shares as any}
        />
      </main>
    </>
  );
}
