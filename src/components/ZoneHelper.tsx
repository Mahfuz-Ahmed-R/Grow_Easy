"use client";

import { useState } from "react";

const ZONES: Record<
  string,
  { frostFree: string; springStart: string; tip: string }
> = {
  "3–4": {
    frostFree: "Late May to mid-September",
    springStart: "Start seeds indoors 6–8 weeks before late May",
    tip: "Choose short-season varieties (55–70 days) and use raised beds to warm soil faster.",
  },
  "5–6": {
    frostFree: "Mid-May to early October",
    springStart: "Direct-sow cool crops in April; warm crops after mid-May",
    tip: "Mulch early summer beds to hold moisture through July heat.",
  },
  "7–8": {
    frostFree: "Mid-April to late October",
    springStart: "Plant cool crops in March; warm crops from mid-April",
    tip: "You have time for both a spring planting and a second fall harvest.",
  },
  "9–10": {
    frostFree: "March to November (mild winters)",
    springStart: "Plant warm crops Feb–March and cool crops Oct–January",
    tip: "Use afternoon shade cloth in peak summer for tender greens.",
  },
};

export default function ZoneHelper() {
  const [zone, setZone] = useState("5–6");
  const info = ZONES[zone];

  return (
    <aside className="zone-helper" aria-label="Planting window by USDA zone">
      <div className="zone-head">
        <div>
          <span className="zone-kicker">Quick Planting Window</span>
          <h3>Check your USDA Zone</h3>
        </div>
        <select
          aria-label="Select USDA Hardiness Zone"
          value={zone}
          onChange={(e) => setZone(e.target.value)}
        >
          {Object.keys(ZONES).map((z) => (
            <option key={z} value={z}>
              Zones {z}
            </option>
          ))}
        </select>
      </div>
      <dl className="zone-facts">
        <div>
          <dt>Frost-free window</dt>
          <dd>{info.frostFree}</dd>
        </div>
        <div>
          <dt>Spring timing</dt>
          <dd>{info.springStart}</dd>
        </div>
      </dl>
      <p className="zone-tip">{info.tip}</p>
    </aside>
  );
}
