import { NextResponse } from "next/server";
import { fetchTechNews } from "@/lib/news";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q") || "technology programming developer";
  const page = parseInt(searchParams.get("page") || "1", 10);

  try {
    const { data, hasMore } = await fetchTechNews(query, page);
    return NextResponse.json({ data, page, hasMore });
  } catch {
    console.error("News API error");
    return NextResponse.json({ error: "Failed to fetch news" }, { status: 500 });
  }
}
