"use client";
import { Star, ExternalLink } from "lucide-react";
import TechBadge from "@/components/ui/TechBadge";
import type { GithubRepo } from "@/lib/github";

export default function RepoCard({ repo }: { repo: GithubRepo }) {
  return (
    <a href={repo.html_url} target="_blank" rel="noopener noreferrer" className="panel feed-card rise">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
        <div style={{ minWidth: 0 }}>
          <div className="feed-card-title">{repo.name}</div>
          <div className="feed-sub" style={{ marginTop: 2 }}>{repo.owner.login}</div>
        </div>
        <span className="metric" style={{ display: "inline-flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
          <Star size={10} />{repo.stargazers_count.toLocaleString()}
        </span>
      </div>

      {repo.description && <p className="feed-card-desc">{repo.description}</p>}

      <div className="feed-meta" style={{ marginTop: "auto" }}>
        {repo.language && <TechBadge name={repo.language} size="sm" />}
        {repo.topics.slice(0, 2).map(t => <span key={t} className="metric">#{t}</span>)}
        <ExternalLink size={11} style={{ marginLeft: "auto", color: "var(--text-faint)" }} />
      </div>
    </a>
  );
}
