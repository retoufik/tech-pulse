import { pgTable, serial, text, integer, timestamp, jsonb, real } from "drizzle-orm/pg-core";

export const techSnapshots = pgTable("tech_snapshots", {
  id: serial("id").primaryKey(),
  source: text("source").notNull(),
  technology: text("technology").notNull(),
  region: text("region").default("global"),
  score: real("score").default(0),
  metadata: jsonb("metadata"),
  fetchedAt: timestamp("fetched_at").defaultNow(),
});

export const trendingTopics = pgTable("trending_topics", {
  id: serial("id").primaryKey(),
  topic: text("topic").notNull(),
  category: text("category").notNull(),
  role: text("role").default("both"),
  countryCode: text("country_code").default("WW"),
  count: integer("count").default(0),
  trend: text("trend").default("stable"),
  date: timestamp("date").defaultNow(),
  metadata: jsonb("metadata"),
});

export const newsItems = pgTable("news_items", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  url: text("url"),
  source: text("source"),
  technology: text("technology"),
  publishedAt: timestamp("published_at"),
  fetchedAt: timestamp("fetched_at").defaultNow(),
});

// Track what users search and which links they click
export const searchLogs = pgTable("search_logs", {
  id: serial("id").primaryKey(),
  term: text("term").notNull(),
  count: integer("count").notNull().default(1),
  lastSearched: timestamp("last_searched").defaultNow(),
});

export const clickLogs = pgTable("click_logs", {
  id: serial("id").primaryKey(),
  url: text("url").notNull(),
  title: text("title"),
  source: text("source"),          // "devto" | "github" | "news"
  term: text("term"),              // which search triggered this
  count: integer("count").notNull().default(1),
  lastClicked: timestamp("last_clicked").defaultNow(),
});
