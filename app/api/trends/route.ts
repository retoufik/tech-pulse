import { NextResponse } from "next/server";
import { REGION_TECH_MAP } from "@/lib/region-data";

export async function GET() {
  try {
    const data = Object.entries(REGION_TECH_MAP).map(([code, info]) => ({
      countryCode: code,
      topTech: info.top,
      score: info.score,
    }));
    return NextResponse.json({ data });
  } catch (err) {
    console.error("Trends API error:", err);
    return NextResponse.json({ error: "Failed to fetch trends" }, { status: 500 });
  }
}
