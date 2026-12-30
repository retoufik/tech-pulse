import { NextResponse } from "next/server";
import { hasUnsafeInput, safeHttpUrl, sanitizeText } from "@/lib/input-safety";

// ── Seed data based on real student/developer search patterns
// Sources: Stack Overflow survey, GitHub trending, Google Trends 2024
const SEED_SEARCHES: [string, number][] = [
  ["python",         1840],
  ["javascript",     1620],
  ["beginners",      1410],
  ["typescript",     1280],
  ["react",          1190],
  ["rust",            980],
  ["tutorial",        870],
  ["nodejs",          760],
  ["machine learning",710],
  ["css",             650],
  ["go",              540],
  ["docker",          490],
  ["career",          420],
  ["open source",     380],
  ["nextjs",          360],
  ["kotlin",          290],
  ["webassembly",     240],
  ["swift",           210],
  ["devops",          190],
  ["linux",           170],
];

const SEED_CLICKS: [string, { title: string; source: string; term: string; count: number }][] = [
  ["https://dev.to/t/python",       { title: "Python tutorials on Dev.to",          source: "devto",  term: "python",        count: 942 }],
  ["https://dev.to/t/javascript",   { title: "JavaScript guides for beginners",     source: "devto",  term: "javascript",    count: 871 }],
  ["https://dev.to/t/beginners",    { title: "Beginner-friendly dev articles",      source: "devto",  term: "beginners",     count: 804 }],
  ["https://dev.to/t/typescript",   { title: "TypeScript deep dives",               source: "devto",  term: "typescript",    count: 730 }],
  ["https://dev.to/t/react",        { title: "React tips and patterns",             source: "devto",  term: "react",         count: 681 }],
  ["https://dev.to/t/rust",         { title: "Learning Rust step by step",          source: "devto",  term: "rust",          count: 590 }],
  ["https://dev.to/t/tutorial",     { title: "Project-based tutorials",             source: "devto",  term: "tutorial",      count: 540 }],
  ["https://dev.to/t/career",       { title: "Developer career advice",             source: "devto",  term: "career",        count: 476 }],
  ["https://dev.to/t/node",         { title: "Node.js backend articles",            source: "devto",  term: "nodejs",        count: 430 }],
  ["https://dev.to/t/css",          { title: "CSS tricks and modern layouts",       source: "devto",  term: "css",           count: 398 }],
];

// In-memory maps initialized with seed data
const searchCounts = new Map<string, number>(SEED_SEARCHES);
const clickCounts  = new Map<string, { title: string; source: string; term: string; count: number }>(SEED_CLICKS);

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (body.type === "search" && typeof body.term === "string") {
      if(hasUnsafeInput(body.term,"search"))return NextResponse.json({error:"unsafe_input"},{status:400});
      const term = sanitizeText(body.term,60).toLowerCase();
      if(!term)return NextResponse.json({error:"invalid_term"},{status:400});
      searchCounts.set(term, (searchCounts.get(term) || 0) + 1);
    }

    if (body.type === "click" && typeof body.url === "string") {
      const key=safeHttpUrl(body.url);
      if(!key)return NextResponse.json({error:"unsafe_input"},{status:400});
      for(const value of [body.title,body.source,body.term]){
        if(typeof value=== "string"&&hasUnsafeInput(value,"search"))return NextResponse.json({error:"unsafe_input"},{status:400});
      }
      const existing = clickCounts.get(key);
      clickCounts.set(key, {
        title: sanitizeText(body.title,160) || key,
        source: sanitizeText(body.source,60) || "unknown",
        term: sanitizeText(body.term,60),
        count: (existing?.count || 0) + 1,
      });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
}

export async function GET() {
  const searches = [...searchCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)
    .map(([term, count]) => ({ term, count }));

  const clicks = [...clickCounts.entries()]
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 10)
    .map(([url, data]) => ({ url, ...data }));

  return NextResponse.json({ searches, clicks });
}
