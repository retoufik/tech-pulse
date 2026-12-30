"use client";
import { useEffect, useState, useCallback, useRef } from "react";
import { Search, TrendingUp, MousePointerClick, Loader2 } from "lucide-react";
import PageHeading from "@/components/ui/PageHeading";
import DevtoCard from "@/components/feed/DevtoCard";
import RepoCard from "@/components/feed/RepoCard";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import TechBadge from "@/components/ui/TechBadge";
import type { DevtoArticle } from "@/lib/devto";
import type { GithubRepo } from "@/lib/github";

const POPULAR: { label: string; tag: string; color?: string }[] = [
  { label: "Beginner",     tag: "beginners",      color: "#FA5C20" },
  { label: "Tutorial",     tag: "tutorial",       color: "#2563eb" },
  { label: "JavaScript",   tag: "javascript",     color: "#ca8a04" },
  { label: "Python",       tag: "python",         color: "#FA5C20" },
  { label: "TypeScript",   tag: "typescript",     color: "#2563eb" },
  { label: "Rust",         tag: "rust",           color: "#dc2626" },
  { label: "React",        tag: "react",          color: "#0891b2" },
  { label: "CSS",          tag: "css",            color: "#7c3aed" },
  { label: "Node.js",      tag: "node",           color: "#FA5C20" },
  { label: "Career",       tag: "career",         color: "#9a3412" },
  { label: "Open Source",  tag: "opensource",     color: "#0284c7" },
  { label: "AI / ML",      tag: "machinelearning",color: "#6d28d9" },
];

interface TrackData {
  searches: { term: string; count: number }[];
  clicks: { url: string; title: string; source: string; term: string; count: number }[];
}

function track(type: "search" | "click", data: Record<string, string>) {
  fetch("/api/track", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type, ...data }),
  }).catch(() => {});
}

function LoadMoreBtn({ loading, onClick }: { loading: boolean; onClick: () => void }) {
  return (
    <div style={{ gridColumn: "1/-1", display: "flex", justifyContent: "center", paddingTop: 4 }}>
      <button onClick={onClick} disabled={loading} className="btn">
        {loading
          ? <><Loader2 size={13} style={{ animation: "spin .7s linear infinite" }} /> Loading...</>
          : "Load more"}
      </button>
    </div>
  );
}

export default function ExplorePage() {
  const [query, setQuery]         = useState("");
  const [active, setActive]       = useState<string | null>(null);
  const [articles, setArticles]   = useState<DevtoArticle[]>([]);
  const [repos, setRepos]         = useState<GithubRepo[]>([]);
  const [loading, setLoading]     = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [tab, setTab]             = useState<"learn" | "build">("learn");
  const [searched, setSearched]   = useState(false);
  const [trackData, setTrackData] = useState<TrackData>({ searches: [], clicks: [] });

  const devtoPage = useRef(1);
  const ghPage    = useRef(1);
  const [devtoHasMore,setDevtoMore] = useState(true);
  const [ghHasMore,setGhMore] = useState(true);

  useEffect(() => {
    fetch("/api/track").then(r => r.json()).then(d => setTrackData(d)).catch(() => {});
  }, []);

  const refreshTrack = () =>
    fetch("/api/track").then(r => r.json()).then(d => setTrackData(d)).catch(() => {});

  const doSearch = useCallback(async (term: string) => {
    setLoading(true);
    setSearched(true);
    setActive(term);
    devtoPage.current = 1;
    ghPage.current    = 1;
    setDevtoMore(true);
    setGhMore(true);
    track("search", { term });

    try {
      const [devRes, ghRes] = await Promise.all([
        fetch(`/api/devto?tag=${encodeURIComponent(term)}&page=1`).then(r => r.json()),
        fetch(`/api/github?query=${encodeURIComponent(term)}&page=1`).then(r => r.json()),
      ]);
      setArticles(devRes.data || []);
      setRepos(ghRes.data || []);
      if ((devRes.data || []).length < 24) setDevtoMore(false);
      if ((ghRes.data  || []).length < 24) setGhMore(false);
    } finally {
      setLoading(false);
      refreshTrack();
    }
  }, []);

  const loadMore = useCallback(async () => {
    if (loadingMore) return;
    const isLearn = tab === "learn";
    if (isLearn && !devtoHasMore) return;
    if (!isLearn && !ghHasMore) return;

    setLoadingMore(true);
    try {
      if (isLearn) {
        const next = devtoPage.current + 1;
        const res = await fetch(`/api/devto?tag=${encodeURIComponent(active || "")}&page=${next}`).then(r => r.json());
        const items: DevtoArticle[] = res.data || [];
        if (items.length === 0) { setDevtoMore(false); }
        else {
          devtoPage.current = next;
          setArticles(prev => {
            const seen = new Set(prev.map(a => a.url));
            return [...prev, ...items.filter((a: DevtoArticle) => !seen.has(a.url))];
          });
          if (items.length < 24) setDevtoMore(false);
        }
      } else {
        const next = ghPage.current + 1;
        const res = await fetch(`/api/github?query=${encodeURIComponent(active || "")}&page=${next}`).then(r => r.json());
        const items: GithubRepo[] = res.data || [];
        if (items.length === 0) { setGhMore(false); }
        else {
          ghPage.current = next;
          setRepos(prev => {
            const seen = new Set(prev.map(r => r.full_name));
            return [...prev, ...items.filter((r: GithubRepo) => !seen.has(r.full_name))];
          });
          if (items.length < 24) setGhMore(false);
        }
      }
    } finally {
      setLoadingMore(false);
    }
  }, [tab, active, loadingMore,devtoHasMore,ghHasMore]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim()) doSearch(query.trim());
  }

  const techName = active ? active.charAt(0).toUpperCase() + active.slice(1) : null;
  const showLoadMore =
    (tab === "learn" && devtoHasMore && articles.length > 0) ||
    (tab === "build" && ghHasMore    && repos.length > 0);

  return <div className="page">
    <PageHeading title="What students are learning">
      Pick a technology to find tutorials, reading and active repositories.
    </PageHeading>

    <form onSubmit={handleSubmit}>
      <div className="search-bar">
        <Search size={16} style={{ color: "var(--text-faint)" }} />
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="e.g. rust, nextjs, machine learning..."
          aria-label="Search topics"
        />
        <button type="submit" className="btn primary sm">Search</button>
      </div>
    </form>

    <section style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: ".07em", color: "var(--text-faint)", textTransform: "uppercase" }}>Popular topics</p>
      <div className="tag-row">
        {POPULAR.map(({ label, tag, color }) => (
          <button key={tag} className={`tag ${active === tag ? "on" : ""}`} onClick={() => { setQuery(tag); doSearch(tag); }}>
            {color && <span className="tag-dot" style={{ background: color }} />}
            {label}
          </button>
        ))}
      </div>
    </section>

    <div className="split-layout">
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {loading && <LoadingSpinner />}
        {!loading && searched && (
          <>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 14, fontWeight: 650 }}>Results for</span>
                {techName && <TechBadge name={techName} />}
              </div>
              <div className="tab-row">
                <button onClick={() => setTab("learn")} className={`tab ${tab === "learn" ? "on" : ""}`}>Learning <span className="count">({articles.length})</span></button>
                <button onClick={() => setTab("build")} className={`tab ${tab === "build" ? "on" : ""}`}>Repos <span className="count">({repos.length})</span></button>
              </div>
            </div>

            <div className="grid-cards" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(270px,1fr))" }}>
              {tab === "learn" && articles.map(a => (
                <div key={a.url} onClick={() => track("click", { url: a.url, title: a.title, source: "devto", term: active || "" })}>
                  <DevtoCard article={a} />
                </div>
              ))}
              {tab === "learn" && articles.length === 0 && (
                <p className="list-empty" style={{ gridColumn: "1/-1" }}>No articles found for &quot;{active}&quot;.</p>
              )}
              {tab === "build" && repos.map(r => (
                <div key={r.full_name} onClick={() => track("click", { url: r.html_url, title: r.name, source: "github", term: active || "" })}>
                  <RepoCard repo={r} />
                </div>
              ))}
              {tab === "build" && repos.length === 0 && (
                <p className="list-empty" style={{ gridColumn: "1/-1" }}>No repos found for &quot;{active}&quot;.</p>
              )}
              {showLoadMore && <LoadMoreBtn loading={loadingMore} onClick={loadMore} />}
            </div>
          </>
        )}
        {!loading && !searched && (
          <div className="empty-state">
            <div className="stat-icon"><Search size={18} /></div>
            <span>Pick a topic above or type what you want to learn.</span>
          </div>
        )}
      </div>

      <aside className="sidebar" style={{ position: "sticky", top: 86 }}>
        <div className="panel list-card">
          <div className="list-hd"><TrendingUp size={13} style={{ color: "var(--accent)" }} />Trending searches</div>
          {trackData.searches.slice(0, 12).map((s, i) => (
            <button key={s.term} className="list-row" onClick={() => { setQuery(s.term); doSearch(s.term); }}>
              <span style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                <span className="count" style={{ width: 16 }}>{i + 1}</span>
                <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.term}</span>
              </span>
              <span className="metric">{s.count.toLocaleString()}</span>
            </button>
          ))}
        </div>

        <div className="panel list-card">
          <div className="list-hd"><MousePointerClick size={13} style={{ color: "var(--secondary)" }} />Most clicked</div>
          {trackData.clicks.slice(0, 8).map((c, i) => (
            <a key={c.url} href={c.url} target="_blank" rel="noopener noreferrer" className="list-row"
              onClick={() => track("click", { url: c.url, title: c.title, source: c.source, term: c.term })}>
              <span className="count" style={{ width: 16, flexShrink: 0 }}>{i + 1}</span>
              <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ display: "block", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.title}</span>
                <span className="metric" style={{ display: "inline-block", marginTop: 3 }}>{c.source} · {c.count}x</span>
              </span>
            </a>
          ))}
        </div>
      </aside>
    </div>
  </div>;
}
