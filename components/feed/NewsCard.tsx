"use client";
import { Clock, ArrowUpRight } from "lucide-react";
import type { NewsArticle } from "@/lib/news";
import { formatDistanceToNow } from "date-fns";

export default function NewsCard({ article }: { article: NewsArticle }) {
  let ago = "";
  try { ago = formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true }); } catch {}
  return (
    <a href={article.url} target="_blank" rel="noopener noreferrer" className="panel feed-card rise">
      <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
        <p className="feed-card-title" style={{ flex: 1 }}>{article.title}</p>
        <ArrowUpRight size={13} style={{ color: "var(--text-faint)", flexShrink: 0, marginTop: 2 }} />
      </div>
      {article.description && <p className="feed-card-desc">{article.description}</p>}
      <div className="feed-meta">
        <span className="metric">{article.source.name}</span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
          <Clock size={10} />{ago}
        </span>
      </div>
    </a>
  );
}
