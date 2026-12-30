CREATE TABLE "click_logs" (
	"id" serial PRIMARY KEY NOT NULL,
	"url" text NOT NULL,
	"title" text,
	"source" text,
	"term" text,
	"count" integer DEFAULT 1 NOT NULL,
	"last_clicked" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "news_items" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"url" text,
	"source" text,
	"technology" text,
	"published_at" timestamp,
	"fetched_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "search_logs" (
	"id" serial PRIMARY KEY NOT NULL,
	"term" text NOT NULL,
	"count" integer DEFAULT 1 NOT NULL,
	"last_searched" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "tech_snapshots" (
	"id" serial PRIMARY KEY NOT NULL,
	"source" text NOT NULL,
	"technology" text NOT NULL,
	"region" text DEFAULT 'global',
	"score" real DEFAULT 0,
	"metadata" jsonb,
	"fetched_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "trending_topics" (
	"id" serial PRIMARY KEY NOT NULL,
	"topic" text NOT NULL,
	"category" text NOT NULL,
	"role" text DEFAULT 'both',
	"country_code" text DEFAULT 'WW',
	"count" integer DEFAULT 0,
	"trend" text DEFAULT 'stable',
	"date" timestamp DEFAULT now(),
	"metadata" jsonb
);
