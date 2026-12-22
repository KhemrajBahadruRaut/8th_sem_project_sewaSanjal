import "server-only";

import { cookies } from "next/headers";

export const ADMIN_COOKIE = "sewasanjal_admin_token";

export type AdminUser = {
  id: number;
  name: string;
  email: string;
};

export function getBackendApiUrl() {
  return (process.env.SEWASANJAL_API_URL ?? "http://127.0.0.1:8000/api").replace(/\/$/, "");
}

export async function getAdminUser(): Promise<AdminUser | null> {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!token) return null;

  try {
    const response = await fetch(`${getBackendApiUrl()}/admin/me`, {
      headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!response.ok) return null;
    const data = (await response.json()) as { user?: AdminUser };
    return data.user ?? null;
  } catch {
    return null;
  }
}
