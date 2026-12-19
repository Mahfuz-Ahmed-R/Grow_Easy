"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export interface QuickGuideItem {
  slug: string;
  title: string;
  category: string;
  keyword?: string;
  board?: string;
}

export default function Header({ guides = [] }: { guides?: QuickGuideItem[] }) {
  const pathname = usePathname();
  const router = useRouter();
  const navRef = useRef<HTMLElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [qfOpen, setQfOpen] = useState(false);
  const [qfQuery, setQfQuery] = useState("");
  const [hasMoreNav, setHasMoreNav] = useState(false);

  // Legacy hash redirects (#about, #privacy, #contact, #admin, #guide-...)
  useEffect(() => {
    function handleHash() {
      if (window.location.pathname !== "/") return;
      const h = window.location.hash || "";
      const search = window.location.search;
      if (h === "#about") router.replace(`/about${search}`);
      else if (h === "#privacy") router.replace(`/privacy${search}`);
      else if (h === "#contact") router.replace(`/contact${search}`);
      else if (h === "#admin") router.replace(`/admin${search}`);
      else if (h.startsWith("#guide-")) {
        const slug = h.slice("#guide-".length);
        if (slug) router.replace(`/guide/${slug}${search}`);
      }
    }
    handleHash();
    window.addEventListener("hashchange", handleHash);
    return () => window.removeEventListener("hashchange", handleHash);
  }, [router]);

  // Ctrl+K / Cmd+K Quick Find shortcut
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setQfOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setQfOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (qfOpen) {
      setTimeout(() => inputRef.current?.focus(), 20);
    } else {
      setQfQuery("");
    }
  }, [qfOpen]);

  // Phone nav horizontal scroll fade
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    function updateFade() {
      if (!nav) return;
      setHasMoreNav(nav.scrollWidth - nav.clientWidth - nav.scrollLeft > 4);
    }
    updateFade();
    nav.addEventListener("scroll", updateFade, { passive: true });
    window.addEventListener("resize", updateFade);
    return () => {
      nav.removeEventListener("scroll", updateFade);
      window.removeEventListener("resize", updateFade);
    };
  }, []);

  const results = useMemo(() => {
    const q = qfQuery.trim().toLowerCase();
    if (!q) return guides.slice(0, 8);
    return guides
      .filter((g) =>
        `${g.title} ${g.category} ${g.keyword || ""} ${g.board || ""}`
          .toLowerCase()
          .includes(q)
      )
      .slice(0, 10);
  }, [guides, qfQuery]);

  return (
    <>
      <header className="topbar">
        <div className="wrap topbar-in">
          <Link className="logo" href="/">
            <span className="logo-mark" aria-hidden="true">
              🌱
            </span>
            Grow Easy
          </Link>
          <nav
            ref={navRef}
            className={`navlinks${hasMoreNav ? " more" : ""}`}
            aria-label="Main"
          >
            <Link href="/#guides">Guides</Link>
            <Link href="/#calendar">Free Calendar</Link>
            <Link
              href="/about"
              aria-current={pathname === "/about" ? "page" : undefined}
            >
              About
            </Link>
            <Link
              href="/privacy"
              aria-current={pathname === "/privacy" ? "page" : undefined}
            >
              Privacy
            </Link>
            <Link
              href="/contact"
              aria-current={pathname === "/contact" ? "page" : undefined}
            >
              Contact
            </Link>
          </nav>
          <button
            className="kbtn"
            type="button"
            onClick={() => setQfOpen(true)}
            aria-label="Quick search guides"
          >
            Search · Ctrl K
          </button>
        </div>
      </header>

      {qfOpen && (
        <div
          className="qf-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Quick Find Guides"
          onClick={(e) => {
            if (e.target === e.currentTarget) setQfOpen(false);
          }}
        >
          <div className="qf-dialog">
            <div className="qf-head">
              <span aria-hidden="true">🔍</span>
              <input
                ref={inputRef}
                type="search"
                value={qfQuery}
                onChange={(e) => setQfQuery(e.target.value)}
                placeholder="Quick find guides — tomatoes, zone 6, balcony…"
                aria-label="Quick find guides"
              />
              <button
                type="button"
                className="kbtn"
                onClick={() => setQfOpen(false)}
                aria-label="Close search"
              >
                Esc
              </button>
            </div>
            <div className="qf-list">
              {results.length === 0 ? (
                <p style={{ padding: "12px", margin: 0, color: "var(--ink2)" }}>
                  No guides match &ldquo;{qfQuery}&rdquo;.
                </p>
              ) : (
                results.map((g) => (
                  <Link
                    key={g.slug}
                    href={`/guide/${g.slug}`}
                    className="qf-item"
                    onClick={() => setQfOpen(false)}
                  >
                    <strong>{g.title}</strong>
                    <span>{g.category}</span>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
