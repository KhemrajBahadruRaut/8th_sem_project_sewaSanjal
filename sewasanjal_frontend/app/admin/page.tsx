import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAdminUser } from "@/lib/admin-auth";
import SignOutButton from "./sign-out-button";

export default function AdminPage() {
  return <Suspense fallback={<main className="admin-screen">Checking administrator session…</main>}><AdminWorkspace /></Suspense>;
}

async function AdminWorkspace() {
  const user = await getAdminUser();
  if (!user) redirect("/admin/login");

  return (
    <main className="admin-screen">
      <header className="admin-topbar">
        <div className="brand"><span className="brand-icon" aria-hidden="true">S</span><span>SewaSanjal Admin</span></div>
        <SignOutButton />
      </header>
      <section className="admin-content">
        <p className="eyebrow">ADMIN WORKSPACE</p>
        <h1>Welcome, {user.name}.</h1>
        <p>You are signed in with administrator access as <strong>{user.email}</strong>.</p>
        <div className="admin-welcome"><strong>Your administrator session is active.</strong><p>The authentication flow is connected. Admin management sections can be added here as the backend features are built.</p></div>
      </section>
    </main>
  );
}
