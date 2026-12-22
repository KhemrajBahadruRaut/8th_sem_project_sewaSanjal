import Link from "next/link";

export default function Home() {
  return (
    <main className="home-screen">
      <div className="home-mark" aria-hidden="true">S</div>
      <p className="eyebrow">SEWASANJAL</p>
      <h1>Service, made simpler.</h1>
      <p className="home-copy">Manage your SewaSanjal platform from the admin workspace.</p>
      <Link className="home-link" href="/admin">Open admin workspace <span aria-hidden="true">→</span></Link>
    </main>
  );
}
