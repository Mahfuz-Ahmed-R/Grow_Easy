import Link from "next/link";
import SocialShare from "@/components/SocialShare";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="foot-cols">
          <div className="foot-brand">
            <b>Grow Easy</b>
            <p>
              Beginner vegetable gardening: raised beds, containers, balconies,
              and zone-by-zone planting calendars built for small spaces.
            </p>
            <SocialShare compact label="Share with friends" />
          </div>
          <div>
            <span className="foot-head">Field Guides</span>
            <ul className="foot-list">
              <li><Link href="/#guides">All Crop Guides</Link></li>
              <li><Link href="/#calendar">Planting Calendar</Link></li>
              <li><Link href="/#guides">Raised Bed Plans</Link></li>
            </ul>
          </div>
          <div>
            <span className="foot-head">References</span>
            <ul className="foot-list">
              <li>Axiom Gardening Outlook 2026</li>
              <li>USDA Plant Hardiness Zones</li>
              <li>Pinterest Predicts 2026</li>
            </ul>
          </div>
          <div>
            <span className="foot-head">Publication</span>
            <ul className="foot-list">
              <li><Link href="/about">About</Link></li>
              <li><Link href="/contact">Contact</Link></li>
              <li><Link href="/privacy">Privacy Policy</Link></li>
            </ul>
          </div>
        </div>
        <div className="foot-bottom">
          <span>© {new Date().getFullYear()} Grow Easy — Botanical Field Guide</span>
          <span>
            Planting dates are guides; your local last frost date always governs.
          </span>
        </div>
      </div>
    </footer>
  );
}
