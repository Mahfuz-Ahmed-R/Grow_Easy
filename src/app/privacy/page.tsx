import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Grow Easy handles analytics, cookies, ads, and contact messages.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <main className="wrap" style={{ padding: "34px 18px 56px" }}>
      <Link className="backbtn" href="/">
        ← Back to guides
      </Link>
      <div className="prose">
        <h1 style={{ fontSize: "2rem", marginBottom: "14px" }}>
          Privacy Policy
        </h1>
        <p>
          Last updated: December 2026. This page explains what happens to your
          information when you visit Grow Easy.
        </p>
        <h3>Ads and cookies</h3>
        <p>
          Grow Easy shows Google AdSense ads. Google and its partners may use
          cookies to show ads based on your visits to this and other sites. You
          can turn off personalised ads in your Google ad settings, or opt out
          of third-party vendor cookies at youronlinechoices.eu (EU) or
          aboutads.info (US).
        </p>
        <h3>What we collect</h3>
        <p>
          Grow Easy does not run accounts. The only time we ask for an email
          address is the free printable planting calendar: if you ask for it, we
          receive the email address you send and use it only to send you the
          calendar. We do not sell personal information. If you write to us
          through the contact page, we receive the name, email address and
          message you send, and we use them only to reply.
        </p>
        <h3>Analytics</h3>
        <p>
          Standard server and ad-network logs may record pages visited, device
          type and approximate location (country or region) so we can see which
          guides help people most. These logs are not used to identify
          individual visitors.
        </p>
        <h3>Your choices</h3>
        <p>
          You can block or clear cookies in your browser at any time — the
          guides will still work. If you have a question about this policy, use
          the Contact page and include &ldquo;Privacy&rdquo; in your message.
        </p>
      </div>
    </main>
  );
}
