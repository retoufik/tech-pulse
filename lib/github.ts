import axios from "axios";

const BLOCKED_ORGS = [
  "google","microsoft","meta","facebook","amazon","apple","netflix",
  "twitter","uber","airbnb","linkedin","salesforce","oracle","ibm",
  "intel","nvidia","amd","samsung","huawei","alibaba","tencent","openai",
];

const GITHUB_LANGUAGES = new Set([
  "javascript","typescript","python","rust","go","kotlin","swift","dart",
  "c++","java","ruby","php","c#","c","scala","r","elixir","haskell",
  "lua","perl","shell","html","css","vue","svelte",
]);

export interface GithubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  topics: string[];
  owner: { login: string; type: string };
  created_at: string;
}

function githubHeaders() {
  const h: Record<string, string> = { Accept: "application/vnd.github.v3+json" };
  if (process.env.GITHUB_TOKEN) h["Authorization"] = `Bearer ${process.env.GITHUB_TOKEN}`;
  return h;
}

export async function fetchTrendingRepos(query?: string, page = 1) {
  const pageSize = 24;
  const dateStr = new Date(Date.now() - 7 * 86400000).toISOString().split("T")[0];
  const lower = query?.trim().toLowerCase();
  const q = !lower ? `created:>${dateStr} stars:>5`
    : GITHUB_LANGUAGES.has(lower) ? `created:>${dateStr} language:${lower} stars:>3`
    : `topic:${lower} stars:>3`;

  try {
    const res = await axios.get("https://api.github.com/search/repositories", {
      headers: githubHeaders(),
      params: { q, sort: "stars", order: "desc", per_page: pageSize, page },
    });
    const items: GithubRepo[] = res.data.items || [];
    return {
      data: items.filter(r => !BLOCKED_ORGS.includes(r.owner.login.toLowerCase())),
      hasMore: page * pageSize < Math.min(res.data.total_count, 1000),
    };
  } catch (err: unknown) {
    const status = (err as { response?: { status?: number } })?.response?.status;
    if (status === 403 || status === 429) {
      console.warn("GitHub rate limit — add GITHUB_TOKEN to .env.local");
    }
    throw err;
  }
}

export async function fetchLanguageTrends(): Promise<{ language: string; count: number }[]> {
  const langs = ["JavaScript","TypeScript","Python","Rust","Go","Kotlin","Swift","Dart","C++","Java"];
  const dateStr = new Date(Date.now() - 7 * 86400000).toISOString().split("T")[0];
  const results = await Promise.allSettled(
    langs.map(async lang => {
      const res = await axios.get("https://api.github.com/search/repositories", {
        headers: githubHeaders(),
        params: { q: `created:>${dateStr} language:${lang} stars:>3`, per_page: 1 },
      });
      return { language: lang, count: res.data.total_count || 0 };
    })
  );
  return results
    .filter(r => r.status === "fulfilled")
    .map(r => (r as PromiseFulfilledResult<{ language: string; count: number }>).value)
    .sort((a, b) => b.count - a.count);
}
