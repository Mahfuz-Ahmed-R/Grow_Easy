import GuideExplorer from "@/components/GuideExplorer";
import { CountUp, HeroSlideshow, type SlideItem } from "@/components/MotionPrimitives";
import { buildWebSiteJsonLd } from "@/lib/ld";
import { getGuides, photoUrl } from "@/lib/supabase";

export const revalidate = 60;

export default async function HomePage() {
  const guides = await getGuides();
  const heroImg = photoUrl("hero-garden.webp");

  const slides: SlideItem[] = [
    {
      src: heroImg,
      alt: "Raised beds and pots full of healthy beginner vegetables in bright sunlight",
      caption: "4×8 Raised Bed & Container Plot",
    },
    ...guides
      .filter((g) => Boolean(g.img))
      .slice(0, 3)
      .map((g) => ({
        src: g.img,
        alt: g.alt || g.title,
        caption: g.title,
        href: `/guide/${g.slug}`,
      })),
  ];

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
          <div className="hero-copy">
            <p className="hero-kicker fade-up" style={{ animationDelay: "0.05s" }}>
              BOTANICAL FIELD GUIDE · ZONES 5–8 &amp; UK
            </p>
            <h1 className="fade-up" style={{ animationDelay: "0.12s" }}>
              Grow your first vegetables — <em>the easy way.</em>
            </h1>
            <p className="lead fade-up" style={{ animationDelay: "0.2s" }}>
              Grow Easy helps first-time growers harvest food in small
              spaces — raised beds, pots, and sunny balconies. Clear spacing,
              plain-English steps, and frost-date calendars.
            </p>
            <p
              className="fade-up"
              style={{
                display: "flex",
                gap: "10px",
                flexWrap: "wrap",
                marginTop: "20px",
                animationDelay: "0.28s",
              }}
            >
              <a className="btn" href="#guides">
                Browse the {guides.length} guides ↓
              </a>
              <a className="btn alt" href="#calendar">
                Free planting calendar
              </a>
            </p>
          </div>
          <HeroSlideshow slides={slides} />
        </div>

        <div className="statrow fade-up" style={{ animationDelay: "0.35s" }}>
          <div className="stat">
            <b>
              <CountUp target={guides.length} suffix=" guides" />
            </b>
            <span>
              Everything a beginner needs: beds, pots, calendars and easy crops
            </span>
          </div>
          <div className="stat">
            <b>
              Zones <CountUp target={5} />–<CountUp target={8} />
            </b>
            <span>
              Planting dates by zone and month, plus a UK guide in the seed
              chart
            </span>
          </div>
          <div className="stat">
            <b>
              <CountUp target={64} suffix="%" />
            </b>
            <span>
              of people plan to expand their garden in 2026 — a record (Axiom
              study, 2026)
            </span>
          </div>
        </div>
      </div>

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          <span>
            {guides.map((g) => g.title.toUpperCase()).join("  ·  ")}  ·  
          </span>
          <span>
            {guides.map((g) => g.title.toUpperCase()).join("  ·  ")}  ·  
          </span>
        </div>
      </div>

      <GuideExplorer guides={guides} />

      <section className="wrap">
        <div className="band">
          <div className="band-head">
            <p className="hero-kicker">GROWING METHOD</p>
            <h2>From seed packet to first harvest</h2>
          </div>
          <div className="steps3">
            <div className="step3">
              <span className="n">01</span>
              <b>Check your frost zone</b>
              <p>
                Match your USDA Zone 5–8 or UK region so you sow outdoors on the
                right week for your zone.
              </p>
            </div>
            <div className="step3">
              <span className="n">02</span>
              <b>Prep a 4×8 bed or pot</b>
              <p>
                Use our square-foot spacing diagrams to fit tomatoes, greens,
                and herbs in tiny spaces.
              </p>
            </div>
            <div className="step3">
              <span className="n">03</span>
              <b>Harvest week by week</b>
              <p>
                Follow plain-English watering, feeding, and companion notes
                without guesswork.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
