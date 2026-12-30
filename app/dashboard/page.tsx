"use client";
import { useEffect, useState, useRef } from "react";
import { GitBranch, Newspaper, BookOpen, AlertTriangle, Loader2 } from "lucide-react";
import { REGION_TECH_MAP } from "@/lib/region-data";
import styles from "./dashboard.module.css";
import PageHeading from "@/components/ui/PageHeading";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import RepoCard from "@/components/feed/RepoCard";
import NewsCard from "@/components/feed/NewsCard";
import DevtoCard from "@/components/feed/DevtoCard";
import TechBadge from "@/components/ui/TechBadge";
import type { GithubRepo } from "@/lib/github";
import type { NewsArticle } from "@/lib/news";
import type { DevtoArticle } from "@/lib/devto";

type Tab = "github" | "news" | "devto";

async function fetchPage(source: Tab, page: number) {
  const response = await fetch(`/api/${source}?page=${page}`, { signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error("Feed unavailable");
  const { data, hasMore } = await response.json();
  if (!Array.isArray(data)) throw new Error("Invalid feed");
  return { data, hasMore: hasMore === true };
}

function appendUnique<T>(previous: T[], incoming: T[], key: (item: T) => string) {
  const byKey = new Map(previous.map((item) => [key(item), item]));
  for (const item of incoming) if (!byKey.has(key(item))) byKey.set(key(item), item);
  return [...byKey.values()];
}

const TAGS = [
  "JavaScript",
  "TypeScript",
  "Python",
  "Rust",
  "Go",
  "React",
  "Flutter",
  "Kotlin",
  "Docker",
  "Swift",
];

function EmptyFeed({ source }: { source: string }) {
  return (
    <div className="empty-state" style={{ gridColumn: "1/-1" }}>
      <AlertTriangle size={22} />
      <strong>No {source} results available</strong>
      <p>Try another feed or check back later.</p>
    </div>
  );
}

function LoadMoreBtn({ loading, onClick }: { loading: boolean; onClick: () => void }) {
  return (
    <div style={{ gridColumn: "1/-1", display: "flex", justifyContent: "center", paddingTop: 8 }}>
      <button onClick={onClick} disabled={loading} className="btn">
        {loading ? (
          <>
            <Loader2 size={14} style={{ animation: "spin .7s linear infinite" }} /> Loading...
          </>
        ) : (
          "Load more"
        )}
      </button>
    </div>
  );
}

export default function DashboardPage() {
  const [selected, setTab] = useState<Tab | null>(null);
  const [repos, setRepos] = useState<GithubRepo[]>([]);
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [articles, setArticles] = useState<DevtoArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const pages = useRef<Record<Tab, number>>({ github: 1, news: 1, devto: 1 });
  const [hasMore, setHasMore] = useState({ github: true, news: true, devto: true });
  const tab =
    selected ?? (repos.length ? "github" : articles.length ? "devto" : news.length ? "news" : "github");

  const [failedTab, setFailedTab] = useState<Tab | null>(null);

  useEffect(() => {
    let current = true;
    const load = (source: Tab) => fetchPage(source, 1).catch(() => ({ data: [], hasMore: false }));
    Promise.all([load("github"), load("news"), load("devto")]).then(([gh, n, d]) => {
      if (!current) return;
      setRepos(gh.data);
      setNews(n.data);
      setArticles(d.data);
      setHasMore({
        github: gh.hasMore,
        news: n.hasMore,
        devto: d.hasMore,
      });
      setLoading(false);
    });
    return () => {
      current = false;
    };
  }, []);

  async function loadMore() {
    if (loadingMore || !hasMore[tab]) return;
    setLoadingMore(true);
    setFailedTab(null);
    const nextPage = pages.current[tab] + 1;
    try {
      const { data: items, hasMore: more } = await fetchPage(tab, nextPage);
      pages.current[tab] = nextPage;
      if (tab === "github") setRepos((prev) => appendUnique(prev, items, (r) => r.full_name));
      if (tab === "news") setNews((prev) => appendUnique(prev, items, (n) => n.url));
      if (tab === "devto") setArticles((prev) => appendUnique(prev, items, (a) => a.url));
      if (!more) setHasMore((prev) => ({ ...prev, [tab]: false }));
    } catch {
      setFailedTab(tab);
    } finally {
      setLoadingMore(false);
    }
  }

  const TABS = [
    { id: "github" as Tab, label: "GitHub", icon: GitBranch, count: repos.length },
    { id: "news" as Tab, label: "News", icon: Newspaper, count: news.length },
    { id: "devto" as Tab, label: "Dev.to", icon: BookOpen, count: articles.length },
  ];

  const showLoadMore = hasMore[tab];

  return (
    <div className={`page ${styles.dashboard}`}>
      <div className={styles.overview}>
        <PageHeading
          title="What the world is building"
          eyebrow={<span className={styles.eyebrow}>Developer dashboard</span>}
        >
          Trending repositories, tech news and articles from the developer community.
        </PageHeading>
        <dl className={styles.stats}>
          <div>
            <dt>Trending Repos</dt>
            <dd>{repos.length || "—"}</dd>
          </div>
          <div>
            <dt>Countries Tracked</dt>
            <dd>{Object.keys(REGION_TECH_MAP).length}</dd>
          </div>
          <div>
            <dt>Dev Articles</dt>
            <dd>{articles.length || "—"}</dd>
          </div>
        </dl>
      </div>

      <section className={styles.topics}>
        <h2>Topics</h2>
        <div className="tag-row">
          {TAGS.map((t) => (
            <TechBadge key={t} name={t} />
          ))}
        </div>
      </section>

      <div className={styles.sources} role="group" aria-label="Feed source">
        {TABS.map(({ id, label, icon: Icon, count }) => (
          <button key={id} aria-pressed={tab === id} onClick={() => setTab(id)}>
            <Icon size={14} />
            {label}
            <span>{count}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className={`grid-cards ${styles.feed}`}>
          {tab === "github" && repos.length > 0 && repos.map((r) => <RepoCard key={r.full_name} repo={r} />)}
          {TABS.map((t) => tab === t.id && !t.count && <EmptyFeed key={t.id} source={t.label} />)}
          {tab === "news" && news.map((n) => <NewsCard key={n.url === "#" ? n.title : n.url} article={n} />)}
          {tab === "devto" && articles.map((a) => <DevtoCard key={a.url} article={a} />)}
          {failedTab === tab && (
            <p role="status" style={{ gridColumn: "1/-1", textAlign: "center" }}>
              Couldn’t load more results. Please try again.
            </p>
          )}
          {showLoadMore && <LoadMoreBtn loading={loadingMore} onClick={loadMore} />}
        </div>
      )}
    </div>
  );
}
