import { useState } from "react";
import { ArrowRight, ArrowUpRight, Info } from "lucide-react";
import { Logo } from "./Elements";
import { tech, type Row } from "@/lib/radar";

export function TechnologyTrends({ rows, onAnalyze }: { rows: Row[]; onAnalyze: (row: Row) => void }) {
  const [metric, setMetric] = useState<"hiring" | "momentum">("hiring");
  const chartRows = [...rows]
    .filter((row) => (metric === "hiring" ? row.jobs.length > 0 : row.growth !== null))
    .sort((a, b) =>
      metric === "hiring" ? b.jobs.length - a.jobs.length : (b.growth ?? -Infinity) - (a.growth ?? -Infinity),
    )
    .slice(0, 7);
  const peak = Math.max(
    1,
    ...chartRows.map((row) => (metric === "hiring" ? row.jobs.length : Math.abs(row.growth ?? 0))),
  );
  return (
    <section className="corbel-pulse-panel" aria-labelledby="corbel-opportunity-chart-title">
      <header className="corbel-pulse-panel-head">
        <div>
          <h3 id="corbel-opportunity-chart-title">Technology trends</h3>
          <p>
            {metric === "hiring"
              ? "One hiring post can mention several technologies."
              : "New stars vs. the previous period. Red bars show declines."}
          </p>
        </div>
        <div className="corbel-pulse-tabs" role="group" aria-label="Opportunity metric">
          <button type="button" aria-pressed={metric === "hiring"} onClick={() => setMetric("hiring")}>
            Hiring posts
          </button>
          <button type="button" aria-pressed={metric === "momentum"} onClick={() => setMetric("momentum")}>
            Star growth
          </button>
        </div>
      </header>
      {chartRows.length ? (
        <div className="corbel-pulse-bars" role="group" aria-label="Technology evidence ranking">
          {chartRows.map((row, index) => {
            const amount = metric === "hiring" ? row.jobs.length : Math.abs(row.growth ?? 0);
            const width = (amount / peak) * 100;
            const value =
              metric === "hiring"
                ? `${row.jobs.length.toLocaleString("en-US")} posts`
                : row.growth === null
                  ? "Not measured"
                  : `${row.growth > 0 ? "+" : ""}${row.growth}%`;
            return (
              <button
                type="button"
                className="corbel-pulse-bar"
                key={row.name}
                onClick={() => onAnalyze(row)}
                aria-label={`${row.name}: ${value}`}
              >
                <span className="corbel-pulse-bar-label">
                  <Logo name={row.name} size={21} />
                  <b>{row.name}</b>
                </span>
                <span className="corbel-pulse-track">
                  <i
                    data-metric={metric}
                    data-negative={metric === "momentum" && (row.growth ?? 0) < 0}
                    style={{ width: `${width}%`, animationDelay: `${index * 45}ms` }}
                  />
                </span>
                <span className="corbel-pulse-value">{value}</span>
                <ArrowRight size={13} />
              </button>
            );
          })}
        </div>
      ) : (
        <div className="corbel-pulse-empty">
          <Info size={16} />
          No evidence matches these filters yet. Widen the market or time period.
        </div>
      )}
    </section>
  );
}

export function LearningSpotlight({ best, onAnalyze }: { best: Row; onAnalyze: (row: Row) => void }) {
  return (
    <aside className="corbel-pulse-panel corbel-pulse-lead" aria-label="Learning spotlight">
      <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[.08em]">
        <ArrowUpRight size={14} /> Learning spotlight
      </div>
      <h3 className="mb-1 mt-3 text-[25px] font-semibold tracking-[-.03em]">{best.name}</h3>
      <p>
        {Object.hasOwn(tech, best.name) ? tech[best.name][3] : "Explore the skills mentioned in these roles."}
      </p>
      <button type="button" onClick={() => onAnalyze(best)}>
        View project and jobs <ArrowRight size={14} />
      </button>
      <h4>Related openings</h4>
      <div className="corbel-pulse-posts">
        {best.jobs.slice(0, 2).map((job) => (
          <a href={job.url} key={job.url} target="_blank" rel="noreferrer">
            <span>{job.title || "Hiring post"}</span>
            <small>
              {job.source ?? "Community"} · {job.country}
            </small>
          </a>
        ))}
      </div>
    </aside>
  );
}
