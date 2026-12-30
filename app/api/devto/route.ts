import { NextResponse } from "next/server";
import { fetchDevtoArticles } from "@/lib/devto";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const tag = searchParams.get("tag") || undefined;
  const page = parseInt(searchParams.get("page") || "1", 10);

  try {
    const pageSize = 24;
    const data = await fetchDevtoArticles(tag, page, pageSize);
    const hasMore = data.length === pageSize;
    return NextResponse.json({ data, page, hasMore });
  } catch {
    console.error("Dev.to API error");
    return NextResponse.json({ error: "Failed to fetch Dev.to data" }, { status: 500 });
  }
}
