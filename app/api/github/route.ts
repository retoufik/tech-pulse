import { NextResponse } from "next/server";
import { fetchTrendingRepos, fetchLanguageTrends } from "@/lib/github";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") || "repos";
  const query = searchParams.get("query") || searchParams.get("language") || undefined;
  const page = parseInt(searchParams.get("page") || "1", 10);

  try {
    if (type === "languages") {
      const data = await fetchLanguageTrends();
      return NextResponse.json({ data });
    }
    const { data, hasMore } = await fetchTrendingRepos(query, page);
    return NextResponse.json({ data, page, hasMore });
  } catch {
    console.error("GitHub API error");
    return NextResponse.json({ error: "Failed to fetch" }, { status: 500 });
  }
}
