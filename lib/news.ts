import axios from "axios";

export interface NewsArticle {
  source: { id: string | null; name: string };
  title: string;
  description: string | null;
  url: string;
  publishedAt: string;
  urlToImage: string | null;
}

const AI_KEYWORDS = [
  "chatgpt","openai","gpt-4","gpt-5","llm","large language model",
  "generative ai","ai model","artificial intelligence","copilot",
  "gemini","claude","anthropic","mistral","llama","deep learning",
  "neural network","diffusion model","stable diffusion","midjourney",
];

const AI_CAP = 3;

function isAI(a: NewsArticle): boolean {
  const text = ((a.title || "") + " " + (a.description || "")).toLowerCase();
  return AI_KEYWORDS.some(kw => text.includes(kw));
}

function filterAndCap(articles: NewsArticle[]): NewsArticle[] {
  let aiCount = 0;
  return articles.filter(a => {
    if (isAI(a)) {
      if (aiCount >= AI_CAP) return false;
      aiCount++;
    }
    return true;
  });
}

const pageSize = 40;

export async function fetchTechNews(query = "technology programming developer", page = 1) {
  if (!process.env.NEWSAPI_KEY) return {data:page === 1 ? getMockNews() : [],hasMore:false};
  try {
    const res = await axios.get("https://newsapi.org/v2/everything", {
      params: {
        q: query,
        language: "en",
        sortBy: "publishedAt",
        pageSize,
        page,
        apiKey: process.env.NEWSAPI_KEY,
      },
    });
    return {data:filterAndCap(res.data.articles || []).slice(0, 20),hasMore:page*pageSize < res.data.totalResults};
  } catch (error) {
    if(page>1) throw error;
    return {data:getMockNews(),hasMore:false};
  }
}

function getMockNews(): NewsArticle[] {
  const topics = [
    { kw: "WebAssembly", desc: "WASM is changing how the web runs code." },
    { kw: "Rust",        desc: "Rust continues to climb as developers adopt memory-safe systems programming." },
    { kw: "TypeScript",  desc: "TypeScript adoption is at an all-time high among frontend teams." },
    { kw: "Bun",         desc: "Bun 2.0 drops with faster startup times and better Node.js compatibility." },
    { kw: "Open Source", desc: "Open source contributions are up globally, led by students." },
    { kw: "CSS",         desc: "CSS container queries and layers are reshaping how developers write styles." },
  ];
  return topics.map((t, i) => ({
    source: { id: null, name: "TechPulse" },
    title: `Trending: ${t.kw}`,
    description: t.desc,
    url: "#",
    publishedAt: new Date(Date.now() - i * 3600000).toISOString(),
    urlToImage: null,
  }));
}
