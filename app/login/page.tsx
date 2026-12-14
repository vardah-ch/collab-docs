import { listUsers } from "@/lib/docs";
import LoginButtons from "@/components/LoginButtons";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const users = await listUsers();
  return (
    <div className="login">
      <h1>Collab Docs</h1>
      <p className="hint">Demo sign-in. Pick one of the seeded accounts. Use two browser windows (or switch users) to try sharing.</p>
      <LoginButtons users={users} />
    </div>
  );
}
