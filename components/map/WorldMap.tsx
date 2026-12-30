"use client";
import { useState } from "react";
import { ComposableMap, Geographies, Geography } from "react-simple-maps";
import { REGION_TECH_MAP } from "@/lib/region-data";

const GEO_URL = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

const ISO_MAP: Record<string, string> = {
  "840":"US","276":"DE","356":"IN","156":"CN","076":"BR",
  "250":"FR","826":"GB","392":"JP","124":"CA","036":"AU",
  "643":"RU","710":"ZA","484":"MX","566":"NG","032":"AR",
  "818":"EG","586":"PK","360":"ID","410":"KR","752":"SE",
  "504":"MA","012":"DZ",
};

// Neutral ramp: charcoal dominance with blue reserved for the highest band.
const RAMP = ["#e6e6e1", "#c9ccc9", "#9fa4a4", "#686e70", "#356bd5"];
function scoreColor(score: number): string {
  if (score >= 90) return RAMP[4];
  if (score >= 80) return RAMP[3];
  if (score >= 70) return RAMP[2];
  if (score >= 60) return RAMP[1];
  return RAMP[0];
}

interface Tip { x: number; y: number; code: string }

export default function WorldMap() {
  const [tip, setTip] = useState<Tip | null>(null);

  return (
    <div style={{ position: "relative" }}>
      <ComposableMap projectionConfig={{ scale: 138 }} style={{ width: "100%", height: "auto" }}>
        <Geographies geography={GEO_URL}>
          {({ geographies }: { geographies: { rsmKey: string; id: string }[] }) =>
            geographies.map(geo => {
              const code = ISO_MAP[String(geo.id).padStart(3, "0")] || "";
              const info = REGION_TECH_MAP[code];
              return (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  fill={info ? scoreColor(info.score) : RAMP[0]}
                  stroke="var(--paper)"
                  strokeWidth={0.4}
                  style={{
                    default: { outline: "none" },
                    hover:   { fill: info ? "#356bd5" : RAMP[1], outline: "none", cursor: info ? "pointer" : "default" },
                    pressed: { outline: "none" },
                  }}
                  onMouseEnter={(e: React.MouseEvent) => { if (info) setTip({ x: e.clientX, y: e.clientY, code }); }}
                  onMouseLeave={() => setTip(null)}
                />
              );
            })
          }
        </Geographies>
      </ComposableMap>

      {/* Tooltip */}
      {tip && REGION_TECH_MAP[tip.code] && (
        <div style={{
          position: "fixed", left: tip.x + 12, top: tip.y - 10, zIndex: 50,
          background: "var(--bg-card)", border: "1px solid var(--border)",
          borderRadius: 8, padding: "8px 12px", boxShadow: "var(--shadow-md)",
          fontSize: 12, pointerEvents: "none",
        }}>
          <div style={{ fontWeight: 700, color: "var(--ink)", marginBottom: 3 }}>
            {tip.code} · <span style={{ color: "var(--progress)" }}>{REGION_TECH_MAP[tip.code].score}</span>
          </div>
          <div style={{ color: "var(--text-muted)" }}>
            {REGION_TECH_MAP[tip.code].top.join(", ")}
          </div>
        </div>
      )}

      {/* Legend */}
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 10, fontSize: 10, color: "var(--text-faint)" }}>
        <span>Low</span>
        {RAMP.map(c => (
          <span key={c} style={{ width: 16, height: 8, borderRadius: 2, background: c, display: "inline-block" }} />
        ))}
        <span>High</span>
      </div>
    </div>
  );
}
