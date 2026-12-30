import { useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, Bookmark, GitCompareArrows, Info } from "lucide-react";
import Link from "next/link";
import { tech, type Row } from "@/lib/radar";
import { Growth, Logo, Stage, Select } from "./Elements";
import { rankingViews } from "@/lib/discovery";
import { Sparkline } from "./Trends";

export type Actions = {
  saved: string[];
  toggle: (name: string) => void;
  analyze: (r: Row) => void;
  info: () => void;
};
export function Save({ row, actions }: { row: Row; actions: Actions }) {
  const on = actions.saved.includes(row.name);
  return (
    <button
      className={`save ${on ? "on" : ""}`}
      title={on ? "Remove from watchlist" : "Add to watchlist"}
      aria-label={`${on ? "Unsave" : "Save"} ${row.name}`}
      aria-pressed={on}
      onClick={() => actions.toggle(row.name)}
    >
      <Bookmark size={18} fill={on ? "currentColor" : "none"} />
    </button>
  );
}
const keys = ["Technology", "Growth", "Job demand", "Competition", "Lifecycle", "Opportunity score"];
function value(row: Row, key: string) {
  return [row.name, row.growth, row.jobs.length, row.competition, row.stage, row.score][keys.indexOf(key)];
}
export function Rankings({ rows, actions, title }: { rows: Row[]; actions: Actions; title: string }) {
  const [sort, order] = useState({ key: keys[5], asc: false });
  const [view, setView] = useState("All technologies");
  const results = rows
    .filter((row) => rankingViews[view](row, actions.saved))
    .sort((a, b) => {
      const x = value(a, sort.key),
        y = value(b, sort.key);
      if (x === null || y === null) return x === y ? 0 : x === null ? 1 : -1;
      return (x === y ? 0 : x < y ? -1 : 1) * (sort.asc ? 1 : -1);
    });
  return (
    <section className="panel ranking">
      <div className="spread table-tools">
        <h2>
          {title}
          <button className="quiet" aria-label="How scores work" onClick={actions.info}>
            <Info size={16} />
          </button>
        </h2>
        <div className="inline">
          <Select label="Ranking view" items={Object.keys(rankingViews)} value={view} onChange={setView} />
          <Link href="/compare" className="control primary">
            <GitCompareArrows size={16} />
            Compare
          </Link>
        </div>
      </div>
      {results.length ? (
        <div className="tablewrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                {keys.map((k) => (
                  <th key={k} aria-sort={sort.key === k ? (sort.asc ? "ascending" : "descending") : "none"}>
                    <button
                      onClick={() => order({ key: k, asc: sort.key === k ? !sort.asc : k === keys[0] })}
                    >
                      {k}
                      {sort.key === k ? (
                        sort.asc ? (
                          <ArrowUp size={14} />
                        ) : (
                          <ArrowDown size={14} />
                        )
                      ) : (
                        <ArrowUpDown size={12} />
                      )}
                    </button>
                  </th>
                ))}
                <th aria-label="Watchlist" />
              </tr>
            </thead>
            <tbody>
              {results.map((r, i) => (
                <tr key={r.name} onClick={() => actions.analyze(r)}>
                  <td>{i + 1}</td>
                  <td>
                    <button className="tech-name">
                      <Logo name={r.name} />
                      {r.name}
                    </button>
                  </td>
                  <td>
                    <div className="inline growth-cell">
                      <Growth value={r.growth} />
                      <Sparkline row={r} />
                    </div>
                  </td>
                  <td title={`${r.jobs.length} hiring posts`}>
                    <span className="demand">
                      <span className="bars">
                        {[0, 0.4, 0.65, 0.85].map((minimum, i) => (
                          <i
                            key={i}
                            style={{
                              height: 5 + 3 * i,
                              background: r.demand && r.demand >= minimum ? "currentColor" : undefined,
                            }}
                          />
                        ))}
                      </span>
                      {r.demandLabel}
                    </span>
                  </td>
                  <td>
                    <span className={`competition ${r.competitionLabel}`}>
                      <i />
                      {r.competitionLabel}
                    </span>
                  </td>
                  <td>
                    <Stage row={r} />
                  </td>
                  <td>
                    <div className="score">
                      {r.score ?? "—"}
                      <span>
                        <i style={{ width: `${r.score ?? 0}%` }} />
                      </span>
                    </div>
                  </td>
                  <td onClick={(e) => e.stopPropagation()}>
                    <Save row={r} actions={actions} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty">
          No matching technologies.{" "}
          <button className="action-link" onClick={() => setView("All technologies")}>
            Show all
          </button>
        </div>
      )}
      <div className="footnote">
        {results.length} of {rows.length} technologies · Select a technology to view its sources and score.
      </div>
    </section>
  );
}
export function Evidence({ r }: { r: Row }) {
  const [limit, show] = useState(5);
  return (
    <>
      <h3>{r.jobs.length} matching hiring posts</h3>
      {!r.jobs.length && <p>No evidence for this selection. Try a longer period or a broader market.</p>}
      {r.jobs.slice(0, limit).map((j) => (
        <a key={j.url} className="job" href={j.url} target="_blank" rel="noreferrer">
          {j.title || "View posting"} ↗
        </a>
      ))}
      {limit < r.jobs.length && (
        <button className="action-link" onClick={() => show(limit + 10)}>
          Show more posts
        </button>
      )}
    </>
  );
}
export function Details({ r, actions }: { r: Row; actions: Actions }) {
  const measured = Object.hasOwn(tech, r.name);
  const repo = measured ? tech[r.name][0] : null;
  const idea = measured
    ? tech[r.name][3]
    : "No GitHub history or curated project idea measured yet. Start with a small, typed proof of concept and document what you learned.";
  return (
    <div className="copy">
      <div className="spread">
        <div className="inline">
          <Logo name={r.name} size={40} />
          <Stage row={r} />
          <Growth value={r.growth} />
        </div>
        <Save row={r} actions={actions} />
      </div>
      <h3>Opportunity score · {r.score === null ? "Insufficient data" : `${r.score} / 100`}</h3>
      <p>
        {repo ? (
          <>
            {r.stars.toLocaleString("en-US")} new stars on{" "}
            <a href={`https://github.com/${repo}`} target="_blank" rel="noreferrer">
              {repo}
            </a>
            .
          </>
        ) : (
          <>No GitHub star history measured yet.</>
        )}{" "}
        {r.seekers} matching job-seeker posts.{" "}
        {r.competition === null
          ? "Competition estimate unavailable."
          : `${r.competitionLabel} estimated competition.`}
      </p>
      {r.score !== null && (
        <p>
          Demand {(45 * r.demand).toFixed(1)} / 45 · Momentum{" "}
          {(35 * Math.min(1, Math.max(0, 0.5 + (r.growth ?? 0) / 100))).toFixed(1)} / 35 · Low competition{" "}
          {(20 * (1 - (r.competition ?? 0.5))).toFixed(1)} / 20
        </p>
      )}
      <button className="action-link" onClick={actions.info}>
        How scores work
      </button>
      <h3>Try a project</h3>
      <p>{idea}</p>
      {repo && (
        <a
          href={`https://github.com/${repo}/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22`}
          target="_blank"
          rel="noreferrer"
        >
          Find good first issues ↗
        </a>
      )}
      <Evidence r={r} />
    </div>
  );
}
