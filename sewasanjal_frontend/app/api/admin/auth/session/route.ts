import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ADMIN_COOKIE, getAdminUser, getBackendApiUrl } from "@/lib/admin-auth";

export async function GET() {
  const user = await getAdminUser();
  if (!user) {
    const jar = await cookies();
    jar.delete(ADMIN_COOKIE);
    return NextResponse.json({ user: null }, { status: 401 });
  }
  return NextResponse.json({ user });
}

export async function DELETE() {
  const jar = await cookies();
  const token = jar.get(ADMIN_COOKIE)?.value;
  if (token) {
    try {
      await fetch(`${getBackendApiUrl()}/admin/logout`, {
        method: "POST",
        headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
    } catch {
      // Clear the browser session even if the API is offline.
    }
  }
  jar.delete(ADMIN_COOKIE);
  return NextResponse.json({ success: true });
}
