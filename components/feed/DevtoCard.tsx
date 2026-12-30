"use client";
import Image from "next/image";
import { Heart, Clock } from "lucide-react";
import TechBadge from "@/components/ui/TechBadge";
import type { DevtoArticle } from "@/lib/devto";
import { TECH_PALETTE } from "@/lib/utils";

export default function DevtoCard({ article }: { article: DevtoArticle }) {
  const tags: string[] = Array.isArray(article.tags)
    ? article.tags
    : typeof article.tags === "string"
      ? (article.tags as string).split(",").map((t: string) => t.trim()).filter(Boolean)
      : [];

  return (
    <div className="panel feed-card rise" style={{ flexDirection: "row", alignItems: "flex-start" }}>
      {article.user.profile_image && (
        <Image
          src={article.user.profile_image}
          alt=""
          width={34}
          height={34}
          unoptimized
          style={{ borderRadius: 8, objectFit: "cover", flexShrink: 0, border: "1px solid var(--line)" }}
        />
      )}
      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 6 }}>
        <a href={article.url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
          <p className="feed-card-title">{article.title}</p>
        </a>
        <p className="feed-sub">{article.user.name}</p>
        {tags.length > 0 && (
          <div className="tag-row">
            {tags.slice(0, 3).map(tag => {
              const name = tag.charAt(0).toUpperCase() + tag.slice(1);
              return TECH_PALETTE[name]
                ? <TechBadge key={tag} name={name} size="sm" />
                : <span key={tag} className="metric">#{tag}</span>;
            })}
          </div>
        )}
        <div className="feed-meta">
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
            <Heart size={10} />{article.positive_reactions_count}
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
            <Clock size={10} />{article.reading_time_minutes}m read
          </span>
        </div>
      </div>
    </div>
  );
}
