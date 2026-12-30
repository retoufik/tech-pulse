"use client";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import PageHeading from "@/components/ui/PageHeading";

const LanguageChart  = dynamic(() => import("@/components/charts/LanguageChart"),  { ssr: false });
const DonutChart     = dynamic(() => import("@/components/charts/DonutChart"),     { ssr: false });
const TrendLineChart = dynamic(() => import("@/components/charts/TrendLineChart"), { ssr: false });

const WEEKLY = [
  { date: "Mon", Python: 1200, TypeScript: 900,  Rust: 400, Go: 600 },
  { date: "Tue", Python: 1350, TypeScript: 1100, Rust: 500, Go: 700 },
  { date: "Wed", Python: 1100, TypeScript: 1200, Rust: 450, Go: 650 },
  { date: "Thu", Python: 1400, TypeScript: 1050, Rust: 600, Go: 750 },
  { date: "Fri", Python: 1600, TypeScript: 1300, Rust: 700, Go: 800 },
  { date: "Sat", Python: 900,  TypeScript: 800,  Rust: 350, Go: 500 },
  { date: "Sun", Python: 800,  TypeScript: 700,  Rust: 300, Go: 450 },
];

function ChartCard({ title, sub, children, wide }: {
  title: string; sub: string; children: React.ReactNode; wide?: boolean;
}) {
  return (
    <section className={`panel card-pad ${wide ? "chart-wide" : ""}`}>
      <div style={{ marginBottom: 18 }}>
        <div className="card-hd">{title}</div>
        <div className="card-sub">{sub}</div>
      </div>
      {children}
    </section>
  );
}

export default function ChartsPage() {
  const [langData, setLangData] = useState<{ language: string; count: number }[]>([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    fetch("/api/github?type=languages")
      .then(r => r.json())
      .then(d => { setLangData(d.data || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const donut = langData.slice(0, 8).map(d => ({ name: d.language, value: d.count }));

  return <div className="page">
    <PageHeading title="Tech Charts">
      A visual breakdown of language and framework activity in trending repositories.
    </PageHeading>

    {loading ? <LoadingSpinner /> : (
      <div className="chart-grid">
        <ChartCard title="Language Activity" sub="New repos this week by language">
          <LanguageChart data={langData} />
        </ChartCard>
        <ChartCard title="Language Share" sub="Proportion across trending repos">
          <DonutChart data={donut} />
        </ChartCard>
        <ChartCard title="Weekly Trends" sub="Illustrative week · See Radar for recorded history" wide>
          <TrendLineChart data={WEEKLY} keys={["Python", "TypeScript", "Rust", "Go"]} />
        </ChartCard>
      </div>
    )}
  </div>;
}
