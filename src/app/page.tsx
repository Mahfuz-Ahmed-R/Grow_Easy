import GuideExplorer from "@/components/GuideExplorer";
import { buildWebSiteJsonLd } from "@/lib/ld";
import { getGuides, photoUrl } from "@/lib/supabase";

export const revalidate = 60;

export default async function HomePage() {
  const guides = await getGuides();
  const heroImg = photoUrl("hero-garden.webp");

  return (
    <main id="top">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildWebSiteJsonLd()),
        }}
      />

      <div className="wrap hero">
        <div className="hero-grid">
          <div>
            <h1>
              Grow your first vegetables — <em>the easy way.</em>
            </h1>
            <p className="lead">
              Grow Easy helps first-time gardeners grow real food in small
              spaces — raised beds, pots and balconies. Simple guides, clear
              photos, exact spacing, and planting dates by zone and month. No
              experience needed, no big garden needed.
            </p>
            <p
              style={{
                display: "flex",
                gap: "10px",
                flexWrap: "wrap",
                marginTop: "18px",
              }}
            >
              <a className="btn" href="#guides">
                Browse the {guides.length} guides
              </a>
              <a className="btn alt" href="#calendar">
                Free planting calendar
              </a>
            </p>
          </div>
          <div className="hero-img">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={heroImg}
              alt="Raised beds and pots full of healthy beginner vegetables in bright sunlight"
            />
          </div>
        </div>

        <div className="statrow">
          <div className="stat">
            <b>{guides.length} guides</b>
            <span>
              Everything a beginner needs: beds, pots, calendars and easy crops
            </span>
          </div>
          <div className="stat">
            <b>Zones 5–8</b>
            <span>
              Planting dates by zone and month, plus a UK guide in the seed
              chart
            </span>
          </div>
          <div className="stat">
            <b>64%</b>
            <span>
              of people plan to expand their garden in 2026 — a record (Axiom
              study, 2026)
            </span>
          </div>
        </div>
      </div>

      <GuideExplorer guides={guides} />
    </main>
  );
}
