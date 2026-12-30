import { Info, History } from "lucide-react";
import { usePreferences } from "./PreferencesProvider";
import { useState, useMemo } from "react";
import {
  dateAt,
  matchingJobs,
  mentionsTechnology,
  sum,
  type Row,
  type Snapshot,
  type Filters,
} from "@/lib/radar";
import { Select } from "./Elements";

const colors = ["#169570", "#397cf6", "#9259ed", "#bd8310"];
function path(values: number[], w: number, h: number, max: number) {
  const step = w / (values.length - 1);
  return values
    .map((v, i) => {
      const y = h - (v * h) / max;
      const prev = h - (values[i - 1] * h) / max;
      return i === 0 ? `M0,${y}` : `C${(i - 0.6) * step},${prev} ${(i - 0.4) * step},${y} ${i * step},${y}`;
    })
    .join("");
}
export function Sparkline({ row }: { row: Row }) {
  const step = Math.ceil(row.series.length / 30);
  const values = row.series.flatMap((_, i, a) =>
    i % step === 0 ? [sum(a.slice(i, i + step)) / a.slice(i, i + step).length] : [],
  );
  return (
    <svg className="spark" width="82" height="30" viewBox="0 -2 82 30" aria-hidden="true">
      <path
        d={path(values, 82, 24, Math.max(1, ...values))}
        fill="none"
        stroke={row.growth === null || row.growth === 0 ? "var(--secondary)" : row.growth < 0 ? "var(--red)" : "var(--green)"}
        strokeWidth="1.65"
        strokeLinecap="round"
      />
    </svg>
  );
}
function label(date: string, year: boolean) {
  return new Date(date).toLocaleDateString("en-US", {
    timeZone: "UTC",
    month: "short",
    ...(year ? { year: "2-digit" } : { day: "numeric" }),
  });
}
export function Trends({
  data,
  f,
  names,
  info,
  replay,
}: {
  data: Snapshot;
  f: Filters;
  names: string[];
  info: () => void;
  replay: () => void;
}) {
  const [metric, setMetric] = useState("GitHub stars");
  const [hidden, setHidden] = useState<string[]>([]);
  const [hover, setHover] = useState<number | null>(null);
  const end = data.days - f.offset;
  const year = f.period === 365;
  const step = year ? 12 : 1;
  const n = Math.floor((f.period - 1) / step) + 1;
  const dates = Array.from({ length: n }, (_, i) => end - 1 - (n - 1 - i) * step);
  const { prefs } = usePreferences();
  const jobs = useMemo(
    () => (metric === "Job posts" ? matchingJobs(data, f, prefs.customPlaces, year ? 29 : 6) : []),
    [data, f, prefs.customPlaces, metric, year],
  );
  const available = names.filter((name) => metric === "Job posts" || Object.hasOwn(data.stars, name));
  const series = available.map((name) => {
    const i = names.indexOf(name);
    const mentions = jobs.filter((job) => mentionsTechnology(job, name));
    const values = dates.map((d) => {
      if (metric === "Job posts")
        return mentions.filter((j) => j.day <= d && j.day > d - (year ? 30 : 7)).length;
      const window = year ? 30 : 4;
      return sum(data.stars[name].slice(d + 1 - window, d + 1)) / window;
    });
    return { name, values, color: colors[i] };
  });
  const visible = series.filter((s) => !hidden.includes(s.name));
  const shown = visible.length ? visible : series;
  const highest = Math.max(1, ...shown.flatMap((s) => s.values));
  const unit = highest > 100 ? 10 : highest > 25 ? 5 : 1;
  const max = Math.ceil(highest / (4 * unit)) * unit * 4;
  const tick = (i: number) => dateAt(data.end, data.days - 1 - dates[i]);
  const index = hover !== null && hover < n ? hover : null;
  return (
    <section className="panel trends">
      <div className="spread">
        <h2>
          Technology trends{" "}
          <button className="quiet" aria-label="Chart methodology" onClick={info}>
            <Info size={15} />
          </button>
        </h2>
        <div className="inline">
          <button
            className="quiet replay"
            onClick={replay}
            aria-label="Replay history"
            title="Replay history"
          >
            <History size={18} />
          </button>
          <Select
            label="Chart metric"
            value={metric}
            items={["GitHub stars", "Job posts"]}
            onChange={setMetric}
          />
        </div>
      </div>
      {available.length < names.length && (
        <p className="notice">
          No GitHub history for {names.filter((name) => !available.includes(name)).join(", ")}.
        </p>
      )}
      <div className="legend">
        {series.map((s) => (
          <button
            key={s.name}
            aria-pressed={!hidden.includes(s.name)}
            onClick={() =>
              setHidden(
                hidden.includes(s.name)
                  ? hidden.filter((v) => v !== s.name)
                  : shown.length > 1
                    ? [...hidden, s.name]
                    : [],
              )
            }
          >
            <i style={{ background: s.color }} />
            {s.name}
          </button>
        ))}
      </div>
      {!!shown.length && (
        <div
          className="plot"
          aria-label={`${metric}: ${metric === "Job posts" ? `rolling ${year ? 30 : 7}-day posts` : `${year ? 30 : 4}-day average stars`} ending ${tick(n - 1)}`}
          role="img"
          onPointerMove={(e) => {
            const box = e.currentTarget.getBoundingClientRect();
            setHover(Math.round(Math.min(1, Math.max(0, (e.clientX - box.left) / box.width)) * (n - 1)));
          }}
          onPointerLeave={() => setHover(null)}
        >
          {[0, 1, 2, 3, 4].map((i) => (
            <div className="gridline" style={{ bottom: `${i * 25}%` }} key={i}>
              <span>{(max * i) / 4}</span>
            </div>
          ))}
          <svg viewBox="0 0 720 180" preserveAspectRatio="none">
            {shown.map((s) => {
              const d = path(s.values, 720, 180, max);
              return (
                <g key={s.name}>
                  <defs>
                    <linearGradient id={`fill${s.color.slice(1)}`} x1="0" x2="0" y1="0" y2="1">
                      <stop stopColor={s.color} stopOpacity=".1" />
                      <stop offset="1" stopColor={s.color} stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path d={d + "L720 180H0Z"} fill={`url(#fill${s.color.slice(1)})`} />
                  <path
                    d={d}
                    fill="none"
                    stroke={s.color}
                    strokeWidth="2.5"
                    vectorEffect="non-scaling-stroke"
                    strokeLinecap="round"
                  />
                </g>
              );
            })}
          </svg>
          {Array.from({ length: 7 }, (_, i) => {
            const pos = Math.round(((n - 1) * i) / 6);
            return (
              <span key={i} className="tick" style={{ left: `${(pos / (n - 1)) * 100}%` }}>
                {label(tick(pos), year)}
              </span>
            );
          })}
          {shown.map((s) => (
            <b
              className="point"
              key={s.name}
              style={{
                background: s.color,
                bottom: `${(100 * s.values[index ?? n - 1]) / max}%`,
                left: `${(100 * (index ?? n - 1)) / (n - 1)}%`,
              }}
            />
          ))}
          {index !== null && (
            <div className="guide" style={{ left: `${(index / (n - 1)) * 100}%` }}>
              <div className="tip" style={index > n / 2 ? { right: 10 } : { left: 10 }}>
                {label(tick(index), false)} ·{" "}
                {metric === "Job posts" ? `${year ? 30 : 7}d jobs` : `${year ? 30 : 4}d avg`}
                {shown.map((s) => (
                  <div className="spread" key={s.name}>
                    <span style={{ color: s.color }}>●</span> {s.name}
                    <strong>{+s.values[index].toFixed(1)}</strong>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
