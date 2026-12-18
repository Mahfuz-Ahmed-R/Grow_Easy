import Link from "next/link";

export default function NotFound() {
  return (
    <main className="wrap" style={{ padding: "60px 18px 80px" }}>
      <div className="prose">
        <h1 style={{ fontSize: "2.2rem", marginBottom: "12px" }}>
          Page not found
        </h1>
        <p>
          We couldn&rsquo;t find that gardening guide or page. It may have been
          moved or renamed.
        </p>
        <p style={{ marginTop: "20px" }}>
          <Link className="btn" href="/">
            ← Back to all Grow Easy guides
          </Link>
        </p>
      </div>
    </main>
  );
}
