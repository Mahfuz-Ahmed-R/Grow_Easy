"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Guide } from "@/lib/supabase";

const PER_PAGE = 12;

export default function GuideExplorer({ guides }: { guides: Guide[] }) {
  const [cat, setCat] = useState("All");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  // Calendar download state
  const [calZone, setCalZone] = useState("");
  const [calNote, setCalNote] = useState("");

  const categories = useMemo(() => {
    const list = ["All"];
    for (const g of guides) {
      if (!list.includes(g.category)) list.push(g.category);
    }
    return list;
  }, [guides]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return guides.filter((g) => {
      if (cat !== "All" && g.category !== cat) return false;
      if (q) {
        const hay = `${g.title} ${g.keyword} ${g.category} ${g.board}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [guides, cat, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * PER_PAGE;
  const slice = filtered.slice(start, start + PER_PAGE);

  function handleCalendarSubmit(e: React.FormEvent) {
    e.preventDefault();
    const zone = calZone.trim() || "Zones 5-8 / UK";
    const lines = [
      "GROW EASY — FREE PRINTABLE VEGETABLE PLANTING CALENDAR",
      "Zone: " + zone,
      "",
      "JAN-FEB: Plan bed layout, order seeds, start onions/leeks/peppers indoors (6-8 weeks before last frost).",
      "MAR: Sow peas, spinach, radishes, lettuce outdoors; start tomatoes indoors.",
      "APR: Direct-sow carrots, beets, Swiss chard, kale; harden off brassicas.",
      "MAY: Transplant tomatoes, peppers, cucumbers, bush beans after last frost.",
      "JUN: Sow succession lettuce, beans, basil; mulch beds 5-8 cm deep.",
      "JUL: Harvest early crops; sow fall carrots, beets, bush beans.",
      "AUG: Sow fall spinach, kale, radishes, Asian greens for autumn harvest.",
      "SEP-OCT: Harvest main crops, plant garlic cloves before first hard freeze.",
      "NOV-DEC: Clear spent vines, top beds with 5 cm compost, rest soil.",
      "",
      "From Grow Easy (groweasy-lac.vercel.app)",
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "grow-easy-planting-calendar.txt";
    document.body.appendChild(link);
    link.click();
    setTimeout(() => {
      URL.revokeObjectURL(link.href);
      link.remove();
    }, 400);
    setCalNote("Downloaded grow-easy-planting-calendar.txt — ready to print!");
  }

  return (
    <>
      <section id="guides">
        <div className="wrap">
          <div className="sec-head">
            <h2>Beginner gardening guides</h2>
            <p>
              Search, filter and open any guide. Each one opens as a full guide
              with step-by-step instructions, a checklist you can follow outside,
              and its pin copy — title, description and topics — written with
              the Pinterest rules: main search words first, no hashtags.
            </p>
          </div>
          <div className="toolbar">
            <label className="searchbox">
              <span aria-hidden="true">🔍</span>
              <input
                id="search"
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search guides — try “tomatoes”, “zone 6”, “balcony”…"
                aria-label="Search guides"
              />
            </label>
          </div>
          <div className="chips" aria-label="Filter by topic">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                className="chip"
                aria-pressed={c === cat}
                onClick={() => {
                  setCat(c);
                  setPage(1);
                }}
              >
                {c}
              </button>
            ))}
          </div>
          <p className="countline" role="status">
            {filtered.length} guide{filtered.length === 1 ? "" : "s"} found ·
            Page {currentPage} of {totalPages}
          </p>
          <div className="grid">
            {slice.length === 0 ? (
              <p style={{ color: "var(--ink2)", gridColumn: "1 / -1" }}>
                No guides match that search. Try a shorter word — like
                &ldquo;tomato&rdquo;, &ldquo;bed&rdquo; or &ldquo;zone&rdquo;.
              </p>
            ) : (
              slice.map((g) => (
                <article key={g.slug} className="card">
                  <Link href={`/guide/${g.slug}`} className="card-ph">
                    <Image
                      src={g.img}
                      alt={g.alt || g.title}
                      fill
                      sizes="(max-width: 560px) 100vw, (max-width: 900px) 50vw, 380px"
                    />
                  </Link>
                  <div className="c-body">
                    <h3>
                      <Link href={`/guide/${g.slug}`}>{g.title}</Link>
                    </h3>
                    <p>{g.line}</p>
                    <div className="tagrow">
                      <span className="tag">Grow Easy</span>
                      <span className="tag">{g.category}</span>
                    </div>
                    <Link href={`/guide/${g.slug}`} className="openbtn">
                      Open guide + pin copy →
                    </Link>
                  </div>
                </article>
              ))
            )}
          </div>
          {totalPages > 1 && (
            <div className="pager">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                ← Previous
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  aria-current={p === currentPage ? "page" : undefined}
                  onClick={() => setPage(p)}
                >
                  {p}
                </button>
              ))}
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next →
              </button>
            </div>
          )}
        </div>
      </section>

      <section id="calendar">
        <div className="wrap">
          <div className="sec-head">
            <h2>Free printable planting calendar</h2>
            <p>
              One page, month by month, for your zone. Print it, pin it up, and
              never guess a sowing date again.
            </p>
          </div>
          <div className="magnet">
            <div>
              <h3>What is inside</h3>
              <ul>
                <li>Month-by-month sowing, planting and harvest dates</li>
                <li>Zones 5–8, plus a UK guide</li>
                <li>Space for your own notes and sowing dates</li>
                <li>
                  Prints on one page — stick it on the fridge or take it outside
                </li>
              </ul>
              <p className="note">
                No account, no email required. Pick your zone below and download
                the one-page printable planting calendar right away.
              </p>
            </div>
            <form
              className="contact-form"
              onSubmit={handleCalendarSubmit}
              noValidate
            >
              <label>
                Your zone (optional)
                <input
                  type="text"
                  value={calZone}
                  onChange={(e) => setCalZone(e.target.value)}
                  placeholder="e.g. Zone 6 or UK"
                />
              </label>
              <p className="form-note" role="status">
                {calNote}
              </p>
              <p>
                <button className="btn" type="submit">
                  Download free planting calendar (.txt) →
                </button>
              </p>
              <p className="form-note">
                Downloads immediately to your device so you can print it or save
                it to your phone.
              </p>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
