"use client";

import { useRouter } from "next/navigation";

export default function SignOutButton() {
  const router = useRouter();
  return (
    <button className="admin-signout" type="button" onClick={async () => {
      await fetch("/api/admin/auth/session", { method: "DELETE" });
      router.replace("/admin/login");
    }}>Sign out</button>
  );
}
