import axios from "axios";

interface RawDevtoArticle {
  id: number;
  title: string;
  description: string;
  url: string;
  tag_list: string | string[];
  positive_reactions_count: number;
  published_at: string;
  reading_time_minutes: number;
  user: { name: string; profile_image: string };
}

export interface DevtoArticle {
  id: number;
  title: string;
  description: string;
  url: string;
  tags: string[];
  positive_reactions_count: number;
  published_at: string;
  reading_time_minutes: number;
  user: { name: string; profile_image: string };
}

function normalize(raw: RawDevtoArticle): DevtoArticle {
  let tags: string[] = [];
  if (Array.isArray(raw.tag_list)) {
    tags = raw.tag_list;
  } else if (typeof raw.tag_list === "string" && raw.tag_list.length > 0) {
    tags = raw.tag_list.split(",").map(t => t.trim()).filter(Boolean);
  }
  return { ...raw, tags };
}

export async function fetchDevtoArticles(tag?: string, page = 1, perPage = 24): Promise<DevtoArticle[]> {
  // page 1 uses top:7 (trending), subsequent pages use publishedAt for freshness
  const params: Record<string, string | number> =
    page === 1
      ? { per_page: perPage, top: 7 }
      : { per_page: perPage, page, state: "fresh" };

  if (tag) params.tag = tag;

  const res = await axios.get("https://dev.to/api/articles", { params });
  const raw: RawDevtoArticle[] = res.data || [];
  return raw.map(normalize);
}
