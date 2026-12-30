import { test } from "node:test";
import assert from "node:assert/strict";
import axios from "axios";
import { fetchTrendingRepos } from "../lib/github.ts";
import { fetchTechNews } from "../lib/news.ts";

test("a filtered GitHub page still offers the next page of the same search", async (t) => {
  const get = t.mock.method(axios, "get", async () => ({
    data: {
      total_count: 32,
      items: [{ owner: { login: "google" } }, { owner: { login: "example" } }],
    },
  }));
  const first = await fetchTrendingRepos();
  assert.equal(first.data.length, 1);
  assert.equal(first.hasMore, true);
  assert.equal((await fetchTrendingRepos(undefined, 2)).hasMore, false);
  const [a, b] = get.mock.calls.map((call) => call.arguments[1].params);
  assert.equal(a.q, b.q);
  assert.equal(b.page, 2);
});

test("news pagination uses the upstream total before the topic cap", async (t) => {
  const original = process.env.NEWSAPI_KEY;
  process.env.NEWSAPI_KEY = "fixture";
  t.after(() => {
    if (original === undefined) delete process.env.NEWSAPI_KEY;
    else process.env.NEWSAPI_KEY = original;
  });
  t.mock.method(axios, "get", async () => ({
    data: {
      totalResults: 50,
      articles: Array.from({ length: 40 }, (_, i) => ({ title: "AI model " + i })),
    },
  }));
  const first = await fetchTechNews();
  assert.equal(first.data.length, 3);
  assert.equal(first.hasMore, true);
  assert.equal((await fetchTechNews(undefined, 2)).hasMore, false);
});
