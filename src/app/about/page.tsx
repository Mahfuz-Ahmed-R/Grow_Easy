import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About Grow Easy",
  description:
    "Grow Easy helps first-time gardeners grow real food in small spaces — raised beds, pots and balconies.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <main className="wrap" style={{ padding: "34px 18px 56px" }}>
      <Link className="backbtn" href="/">
        ← Back to guides
      </Link>
      <div className="prose">
        <h1 style={{ fontSize: "2rem", marginBottom: "14px" }}>
          About Grow Easy
        </h1>
        <p>
          Grow Easy helps first-time gardeners grow real food in small spaces —
          raised beds, pots and balconies — with clear steps, exact spacing, and
          planting dates by zone and month.
        </p>
        <h3>Who it is for</h3>
        <p>
          People growing vegetables for the first time: a small yard, a patio, a
          balcony, or one raised bed. Every guide assumes no tools beyond the
          basics and no experience at all.
        </p>
        <h3>How the guides work</h3>
        <p>
          Each guide gives you the plan first (sizes, spacing, dates), then the
          steps in order, then a short checklist to take outside. Planting dates
          are given by USDA zone and month — always check your local last frost
          date before planting out.
        </p>
        <h3>Who writes Grow Easy</h3>
        <p>
          <strong>Mahfuz Ahmed</strong> — Home vegetable gardener and
          beginner-gardening writer. Mahfuz writes practical, measurement-first
          guides for people growing food in small yards, raised beds and balcony
          containers.
        </p>
        <h3>Photos</h3>
        <p>
          Photos on Grow Easy are for visual inspiration. Spacing, soil and
          planting advice in each guide should be checked against a seed
          supplier or your local garden service before you rely on it for a full
          season.
        </p>
      </div>
    </main>
  );
}
