"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Mode = "login" | "signup";

export default function AdminAuthForm() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const values = Object.fromEntries(new FormData(event.currentTarget));

    try {
      const response = await fetch(`/api/admin/auth?mode=${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const result = (await response.json()) as { message?: string };
      if (!response.ok) {
        setError(result.message ?? "We couldn't complete that request. Please check your details and try again.");
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Could not reach the authentication service. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-story" aria-label="About SewaSanjal">
        <Link className="brand" href="/" aria-label="SewaSanjal home">
          <span className="brand-icon" aria-hidden="true">S</span>
          <span>SewaSanjal</span>
        </Link>
        <div className="story-copy">
          <p className="story-kicker">ADMIN WORKSPACE</p>
          <h1>Good service starts with a clear view.</h1>
          <p>Sign in to manage your SewaSanjal platform and keep your services moving.</p>
        </div>
        <div className="story-foot">A calmer way to manage everyday services.</div>
      </section>

      <section className="auth-main">
        <div className="auth-card">
          <p className="eyebrow">WELCOME TO SEWASANJAL</p>
          <h2 className="auth-heading">{mode === "login" ? "Sign in" : "Set up admin"}</h2>
          <p className="auth-subheading">
            {mode === "login"
              ? "Enter your administrator details to continue."
              : "Create the first administrator account for this platform."}
          </p>

          <div className="auth-tabs" role="group" aria-label="Authentication mode">
            <button className="auth-tab" type="button" aria-pressed={mode === "login"} onClick={() => { setMode("login"); setError(""); }}>Sign in</button>
            <button className="auth-tab" type="button" aria-pressed={mode === "signup"} onClick={() => { setMode("signup"); setError(""); }}>First-time setup</button>
          </div>

          {mode === "signup" && <p className="form-note">Only the first administrator can be created here. After setup, new administrator accounts must be managed through the backend.</p>}
          {error && <p className="form-error" role="alert">{error}</p>}

          <form onSubmit={submit}>
            {mode === "signup" && <div className="field"><label htmlFor="name">Full name</label><input autoComplete="name" id="name" name="name" placeholder="Your name" minLength={2} required /></div>}
            <div className="field"><label htmlFor="email">Email address</label><input autoComplete="email" id="email" name="email" type="email" placeholder="you@example.com" required /></div>
            <div className="field"><label htmlFor="password">Password</label><input autoComplete={mode === "login" ? "current-password" : "new-password"} id="password" name="password" type="password" placeholder="At least 8 characters" minLength={8} required /></div>
            <button className="auth-submit" type="submit" disabled={pending}>
              {pending ? "Please wait…" : mode === "login" ? "Sign in to admin" : "Create administrator account"}
              {!pending && <span aria-hidden="true">→</span>}
            </button>
          </form>
          <Link className="auth-back" href="/">← Back to SewaSanjal</Link>
        </div>
      </section>
    </main>
  );
}
