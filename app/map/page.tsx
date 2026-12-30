"use client";
import { useState } from "react";
import dynamic from "next/dynamic";
import { REGION_TECH_MAP } from "@/lib/region-data";
import TechBadge from "@/components/ui/TechBadge";
import PageHeading from "@/components/ui/PageHeading";

const WorldMap = dynamic(() => import("@/components/map/WorldMap"), { ssr: false });

const NAMES: Record<string, string> = {
  US:"United States",DE:"Germany",IN:"India",CN:"China",BR:"Brazil",
  FR:"France",GB:"United Kingdom",JP:"Japan",CA:"Canada",AU:"Australia",
  RU:"Russia",ZA:"South Africa",MX:"Mexico",NG:"Nigeria",AR:"Argentina",
  EG:"Egypt",PK:"Pakistan",ID:"Indonesia",KR:"South Korea",SE:"Sweden",
  MA:"Morocco",DZ:"Algeria",
};

const sorted = Object.entries(REGION_TECH_MAP).sort((a,b)=>b[1].score-a[1].score);

export default function MapPage() {
  const [sel, setSel] = useState(sorted[0][0]);
  const info = REGION_TECH_MAP[sel];

  return <div className="page">
    <PageHeading title="Tech World Map">
      Illustrative regional interest scores. Use Radar for measured job demand.
    </PageHeading>

    <div className="split-layout">
      <section className="panel card-pad"><WorldMap /></section>

      <aside className="sidebar">
        <div className="panel card-pad" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div>
            <div style={{ fontSize: 15, fontWeight: 680 }}>{NAMES[sel] || sel}</div>
            <div className="feed-sub" style={{ marginTop: 3 }}>
              Activity score: <strong style={{ color: "var(--progress)" }}>{info?.score}</strong>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
            {info?.top.map((tech, i) => (
              <div key={tech} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                <TechBadge name={tech} size="sm" />
                <div style={{
                  height: 3, borderRadius: 99, flexShrink: 0,
                  width: `${info.score - i * 7}%`, maxWidth: 60,
                  background: i === 0 ? "var(--progress)" : "var(--border-strong)",
                }} />
              </div>
            ))}
          </div>
        </div>

        <div className="panel list-card" style={{ maxHeight: 360, overflowY: "auto" }}>
          <div className="list-hd">All Regions</div>
          {sorted.map(([code, data]) => (
            <button key={code} className={`list-row ${sel === code ? "on" : ""}`} onClick={() => setSel(code)}>
              <span>{NAMES[code] || code}</span>
              <span className="metric">{data.score}</span>
            </button>
          ))}
        </div>
      </aside>
    </div>
  </div>;
}
