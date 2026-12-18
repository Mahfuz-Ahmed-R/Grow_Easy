import Link from "next/link";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="foot-grid">
          <div>
            <h3>Grow Easy</h3>
            <p>
              Beginner vegetable gardening: raised beds, containers, balconies
              and planting calendars by zone. Start with the 4×8 raised bed
              plan, then plant by your zone and month.
            </p>
            <p className="foot-links">
              <Link href="/about">About</Link>
              <Link href="/privacy">Privacy Policy</Link>
              <Link href="/contact">Contact</Link>
            </p>
          </div>
          <div>
            <h3>Sources</h3>
            <ul>
              <li>
                Axiom Gardening Outlook study, 2026 — garden expansion plans
              </li>
              <li>
                Pinterest Predicts 2026 —
                business.pinterest.com/en-gb/pinterest-predicts
              </li>
              <li>
                USDA Plant Hardiness Zone Map — planthardiness.ars.usda.gov
              </li>
            </ul>
            <p>
              Planting dates are guides, not guarantees: your local last frost
              date always wins. Check seed packets and local advice before
              planting out.
            </p>
          </div>
        </div>
        <p>© Grow Easy — beginner vegetable gardening guides, built December 2026.</p>
      </div>
    </footer>
  );
}
