import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, getBackendApiUrl } from "@/lib/admin-auth";

type AuthResult = {
  message?: string;
  token?: string;
  user?: { id: number; name: string; email: string };
  errors?: Record<string, string[]>;
};

async function authenticate(request: NextRequest, endpoint: "login" | "register") {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Please enter the requested details." }, { status: 400 });
  }

  try {
    const upstream = await fetch(`${getBackendApiUrl()}/admin/${endpoint}`, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    const result = (await upstream.json()) as AuthResult;
    if (!upstream.ok || !result.token || !result.user) {
      return NextResponse.json(result, { status: upstream.status });
    }

    const response = NextResponse.json({ user: result.user });
    response.cookies.set(ADMIN_COOKIE, result.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch {
    return NextResponse.json(
      { message: "The authentication service is unavailable. Check that the backend is running." },
      { status: 503 },
    );
  }
}

export function POST(request: NextRequest) {
  const endpoint = request.nextUrl.searchParams.get("mode") === "signup" ? "register" : "login";
  return authenticate(request, endpoint);
}
