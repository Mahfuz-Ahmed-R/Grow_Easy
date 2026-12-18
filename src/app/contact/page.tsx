"use client";

import { useState } from "react";
import Link from "next/link";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [guide, setGuide] = useState("");
  const [msg, setMsg] = useState("");
  const [note, setNote] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanMsg = msg.trim();
    const cleanEmail = email.trim();
    if (!cleanMsg) {
      setNote("Please write a message first.");
      return;
    }
    if (cleanEmail && !cleanEmail.includes("@")) {
      setNote("That email address looks incomplete — please check it.");
      return;
    }
    const subject = `Grow Easy contact${guide.trim() ? ` — ${guide.trim()}` : ""}`;
    const body = `${cleanMsg}\n\n— ${name.trim()}${cleanEmail ? ` (${cleanEmail})` : ""}`;
    setNote("Opening your email app…");
    window.location.href = `mailto:jhonskaul527@gmail.com?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;
  }

  return (
    <main className="wrap" style={{ padding: "34px 18px 56px" }}>
      <Link className="backbtn" href="/">
        ← Back to guides
      </Link>
      <div className="prose">
        <h1 style={{ fontSize: "2rem", marginBottom: "14px" }}>
          Contact Grow Easy
        </h1>
        <p>
          Questions about a guide or a planting date? Send a message to{" "}
          <strong>
            <a href="mailto:jhonskaul527@gmail.com">jhonskaul527@gmail.com</a>
          </strong>{" "}
          or use the form below — it opens your email app with your message
          ready, and nothing is sent until you press send there.
        </p>
      </div>
      <form className="contact-form" onSubmit={handleSubmit} noValidate>
        <label>
          Your name
          <input
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
          />
        </label>
        <label>
          Your email
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </label>
        <label>
          Guide name (if it is about one guide)
          <input
            type="text"
            value={guide}
            onChange={(e) => setGuide(e.target.value)}
            placeholder="e.g. Growing Tomatoes in Pots"
          />
        </label>
        <label>
          Message
          <textarea
            rows={5}
            value={msg}
            onChange={(e) => setMsg(e.target.value)}
            placeholder="Write your question here…"
          />
        </label>
        <p className="form-note" role="status">
          {note}
        </p>
        <p>
          <button className="btn" type="submit">
            Open in my email app →
          </button>
        </p>
      </form>
    </main>
  );
}
