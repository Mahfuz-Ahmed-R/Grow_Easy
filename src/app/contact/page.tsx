"use client";

import { useState } from "react";
import Link from "next/link";
import { getSupabaseClient } from "@/lib/supabase";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [guide, setGuide] = useState("");
  const [msg, setMsg] = useState("");
  const [note, setNote] = useState("");
  const [sending, setSending] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanName = name.trim() || "Reader";
    const cleanMsg = msg.trim();
    const cleanEmail = email.trim();
    if (!/.+@.+\..+/.test(cleanEmail)) {
      setNote("Please enter a valid email address so we can reply.");
      return;
    }
    if (cleanMsg.length < 10) {
      setNote("Please write a message (at least 10 characters).");
      return;
    }
    const fullMessage = guide.trim()
      ? `[Guide: ${guide.trim()}]\n\n${cleanMsg}`
      : cleanMsg;

    setSending(true);
    setNote("");
    try {
      const sb = getSupabaseClient();
      const { error } = await sb.from("contact_messages").insert({
        site: "grow-easy",
        name: cleanName.slice(0, 100),
        email: cleanEmail.slice(0, 200),
        message: fullMessage.slice(0, 4000),
        status: "new",
      });
      if (error) {
        setNote("Could not send right now. Please try again.");
        return;
      }
      setName("");
      setEmail("");
      setGuide("");
      setMsg("");
      setNote("Message sent! Thanks for writing to Grow Easy.");
    } catch {
      setNote("Network error while sending. Please try again.");
    } finally {
      setSending(false);
    }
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
          <button className="btn" type="submit" disabled={sending}>
            {sending ? "Sending…" : "Send message →"}
          </button>
        </p>
      </form>
    </main>
  );
}
