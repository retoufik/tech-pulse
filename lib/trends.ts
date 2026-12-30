// Google Trends via SerpAPI or mock fallback
import { REGION_TECH_MAP } from "./region-data";
import axios from "axios";

export interface TrendData {
  keyword: string;
  value: number;
  region: string;
  geoCode: string;
}

export async function fetchGoogleTrends(keyword: string): Promise<TrendData[]> {
  if (!process.env.SERPAPI_KEY) {
    // Return mock trend data
    return Object.entries(REGION_TECH_MAP).map(([geoCode, data]) => ({
      keyword,
      value: data.score,
      region: geoCode,
      geoCode,
    }));
  }
  try {
    const res = await axios.get("https://serpapi.com/search", {
      params: {
        engine: "google_trends",
        q: keyword,
        data_type: "GEO_MAP",
        api_key: process.env.SERPAPI_KEY,
      },
    });
    return (res.data.interest_by_region || []).map((item: { location: string; value: number; geo: string }) => ({
      keyword,
      value: item.value,
      region: item.location,
      geoCode: item.geo,
    }));
  } catch {
    return [];
  }
}
