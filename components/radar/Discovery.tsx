import { useMemo, useState } from "react";
import { ArrowUpRight, Plus, X } from "lucide-react";
import {
  activeFilters,
  chooseCountry,
  chooseRegion,
  searchIndex,
  uniqueJobs,
  buildIndex,
} from "@/lib/discovery";
import {
  defaults,
  matchingJobs,
  mentionsTechnology,
  type Row,
  type Filters,
  type Snapshot,
} from "@/lib/radar";
import { industries, levels, periods, type CustomLanguage } from "@/lib/preferences";
import { Logo, Select } from "./Elements";
import styles from "./Discovery.module.css";

export function FilterEditor({
  term,
  watchlist,
  rows,
  custom,
  initial,
  data,
  places,
  countries,
  regions,
  sources,
  apply,
  add,
}: {
  term: string;
  watchlist: boolean;
  rows: Row[];
  custom: CustomLanguage[];
  initial: Filters;
  data: Snapshot;
  places: string[];
  countries: string[];
  regions: readonly string[];
  sources: readonly string[];
  apply: (next: Filters) => void;
  add: (kind: "language" | "place") => void;
}) {
  const [draft, set] = useState(initial);
  const count = useMemo(() => {
    const jobs = matchingJobs(data, draft, places);
    const scoped = watchlist
      ? jobs.filter((job) =>
          rows.some((row) =>
            mentionsTechnology(job, row.name, custom.find((item) => item.name === row.name)?.aliases),
          ),
        )
      : jobs;
    if (!term) return uniqueJobs(scoped).length;
    return searchIndex(buildIndex(rows, scoped, custom, !watchlist), term).jobs.length;
  }, [data, draft, places, term, watchlist, rows, custom]);
  return (
    <div className={styles.editor}>
      <div className={styles.fields}>
        <div>
          Region
          <Select
            label="Region"
            items={[...regions]}
            value={draft.region}
            onChange={(region) => set(chooseRegion(draft, region))}
          />
        </div>
        <div>
          Country
          <Select
            label="Country"
            items={[...new Set([...countries, ...places])]}
            value={draft.country}
            onChange={(country) => set(chooseCountry(draft, country))}
          />
        </div>
        <div>
          Source
          <Select
            label="Source"
            items={[...sources]}
            value={draft.sourceFacet}
            onChange={(sourceFacet) => set({ ...draft, sourceFacet })}
          />
        </div>
        <div>
          Time period
          <Select
            label="Filter period"
            items={periods.map((p) => p + " days")}
            value={draft.period + " days"}
            onChange={(v) => set({ ...draft, period: parseInt(v, 10) })}
          />
        </div>
        <div>
          Experience
          <Select
            label="Experience level"
            items={levels}
            value={draft.level}
            onChange={(level) => set({ ...draft, level })}
          />
        </div>
        <div>
          Industry
          <Select
            label="Industry"
            items={industries}
            value={draft.industry}
            onChange={(industry) => set({ ...draft, industry })}
          />
        </div>
      </div>
      <div className={styles.preview} role="status">
        <strong>
          {count.toLocaleString("en-US")} hiring {count === 1 ? "post" : "posts"}{" "}
          {term ? "matching “" + term + "”" : watchlist ? "on your watchlist" : "across all technologies"}
        </strong>
        <p>
          {count
            ? "Rankings cover tracked technologies only. GitHub activity is global."
            : "Try a longer period or a broader region. GitHub activity is still available."}
        </p>
      </div>
      <div className={styles.tools}>
        <button onClick={() => add("place")}>
          <Plus size={14} />
          Add place
        </button>
        <button onClick={() => add("language")}>
          <Plus size={14} />
          Add language
        </button>
      </div>
      <div className="spread">
        <button onClick={() => set({ ...defaults, offset: initial.offset })}>Reset filters</button>
        <button className="control primary" onClick={() => apply(draft)}>
          Apply filters
        </button>
      </div>
    </div>
  );
}

export function FilterChips({ filters, apply }: { filters: Filters; apply: (f: Filters) => void }) {
  const items = activeFilters(filters);
  if (!items.length && filters.period === defaults.period) return null;
  return (
    <div className={styles.tools}>
      {items.map((item) => (
        <button key={item.label} aria-label={"Remove " + item.label} onClick={() => apply(item.clear)}>
          {item.label}
          <X size={13} />
        </button>
      ))}
      <button onClick={() => apply({ ...defaults, offset: filters.offset })}>Reset filters</button>
    </div>
  );
}

export function SearchResults({
  index,
  term,
  select,
  clear,
  filter,
}: {
  index: ReturnType<typeof buildIndex>;
  term: string;
  select: (name: string) => void;
  clear: () => void;
  filter: () => void;
}) {
  const [limit, show] = useState(8);
  const { technologies, jobs } = useMemo(() => searchIndex(index, term), [index, term]);
  return (
    <section className={"panel item " + styles.results}>
      <div className="spread">
        <h2>Results for “{term}”</h2>
        <button className="action-link" onClick={clear}>
          Clear <X size={15} />
        </button>
      </div>
      <p role="status">
        {technologies.length} technology matches · {jobs.length} matching posts
      </p>
      {!!technologies.length && (
        <div className={styles.tools}>
          {technologies.slice(0, limit).map((t) => (
            <button key={t.name} onClick={() => select(t.name)}>
              <Logo name={t.name} size={18} />
              {t.name}
              {!t.row && <small>Guide</small>}
            </button>
          ))}
        </div>
      )}
      {jobs.slice(0, limit).map((job) => (
        <a key={job.url} className={styles.post} href={job.url} target="_blank" rel="noreferrer">
          <span>
            {job.title || "View job"} <ArrowUpRight size={14} />
          </span>
          <small>{[job.company, job.country, job.level, job.source].filter(Boolean).join(" · ")}</small>
          {!!job.skills.length && <small>Skills · {job.skills.join(", ")}</small>}
        </a>
      ))}
      {!jobs.length && (
        <p>
          No posts match this search. Try fewer keywords.{" "}
          <button className="action-link" onClick={filter}>
            Change filters
          </button>
        </p>
      )}
      {Math.max(technologies.length, jobs.length) > limit && (
        <button className="action-link" onClick={() => show(limit + 12)}>
          Show more results
        </button>
      )}
    </section>
  );
}
