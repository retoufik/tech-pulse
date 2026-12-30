import { test } from "node:test";
import assert from "node:assert/strict";
import { activeFilters, buildIndex, chooseCountry, chooseRegion, searchIndex } from "../lib/discovery.ts";
import { defaults, matchingJobs, rank } from "../lib/radar.ts";

const job = {
  title: "Développeur Back-End",
  country: "Morocco",
  company: "Acme",
  day: 29,
  skills: ["Python", "TypeScript"],
  level: "Senior",
  source: "remotive",
  industry: "Finance",
  url: "a",
};
const second = {
  ...job,
  day: 21,
  country: "Germany",
  title: "Frontend",
  company: "Example",
  skills: ["JavaScript"],
  url: "b",
  source: "hn",
};
const data = { days: 30, jobs: [job, second], supply: [], stars: { Python: [1], TypeScript: [2] } };
const index = buildIndex(rank(data, defaults), [job, job, second]);
test("combined terms must match one posting, with case and accent folding", () => {
  assert.deepEqual(searchIndex(index, "ACME developpeur senior py").jobs, [job]);
  assert.deepEqual(searchIndex(index, "python frontend").jobs, []);
  assert.deepEqual(searchIndex(index, "ts").jobs, [job]);
  assert.deepEqual(searchIndex(index, "java").jobs, []);
});
test("search keeps punctuation and does not invent scores for guides", () => {
  for (const name of ["C#", "C++"]) {
    const match = searchIndex(index, name).technologies[0];
    assert.equal(match.name, name);
    assert.equal(match.row, undefined);
  }
  assert.equal(searchIndex(index, "tyPe scr").technologies[0].name, "TypeScript");
  assert.equal(searchIndex(index, "<script>").safe, false);
  assert.equal(searchIndex(index, "   ").jobs.length, 0);
});
test("watchlist search only includes saved technologies and their posts", () => {
  const saved = buildIndex(
    rank(data, defaults).filter((row) => row.name === "Python"),
    [job],
    [],
    false,
  );
  assert.equal(searchIndex(saved, "typescript").technologies.length, 0);
  assert.equal(searchIndex(saved, "example").jobs.length, 0);
});
test("market changes are coherent and removable without dropping other filters", () => {
  const country = chooseCountry({ ...defaults, level: "Senior" }, "Morocco");
  assert.equal(country.region, "MENA / North Africa");
  const europe = chooseRegion(country, "Europe");
  assert.equal(europe.country, "Worldwide");
  assert.deepEqual(matchingJobs(data, europe), [second]);
  assert.deepEqual(activeFilters(europe)[0].clear, { ...defaults, level: "Senior" });
  assert.equal(chooseCountry(europe, "Casablanca").region, "Worldwide");
});
test("chart lookback preserves market, source and industry constraints", () => {
  const filters = { ...defaults, period: 7, sourceFacet: "Community", industry: "Finance" };
  assert.deepEqual(matchingJobs(data, filters), []);
  assert.deepEqual(matchingJobs(data, filters, [], 6), [second]);
  assert.deepEqual(matchingJobs(data, { ...filters, industry: "Education" }, [], 6), []);
});
test("country title matches survive the inferred region", () => {
  const tokyo = { ...job, title: "Tokyo engineer", country: "Other" };
  const snapshot = { ...data, jobs: [tokyo] };
  const filters = chooseCountry(defaults, "Japan");
  assert.deepEqual(matchingJobs(snapshot, filters), [tokyo]);
  assert.deepEqual(rank(snapshot, filters).find((row) => row.name === "Python").jobs, [tokyo]);
});

test("ranking views distinguish missing evidence from measured values", async () => {
  const { rankingViews } = await import("../lib/discovery.ts");
  const row = { name: "Go", growth: null, score: null, competitionLabel: "—", jobs: [] };
  for (const name of ["With hiring posts", "Rising stars", "Low competition", "Scored only", "Saved only"]) {
    assert.equal(rankingViews[name](row, []), false);
  }
  assert.equal(rankingViews["Saved only"](row, ["Go"]), true);
  assert.equal(rankingViews["Scored only"]({ ...row, score: 0 }, []), true);
});

test("catalogue matches keep job evidence without generating star history", async () => {
  const { marketSnapshot } = await import("../lib/radar.ts");
  const market = marketSnapshot(data, defaults, [{ name: "JavaScript" }], []);
  const row = market.rows.find((row) => row.name === "JavaScript");
  assert.deepEqual(row.jobs, [second]);
  assert.deepEqual(row.series, []);
  assert.equal(row.score, null);
  assert.equal(market.jobs.length, 2);
});
