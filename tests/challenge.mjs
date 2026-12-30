import {test} from "node:test";
import assert from "node:assert/strict";
import {buildChallenge} from "../lib/challenge.ts";

const a = {name:"Go", series:[5], stars:5, jobs:[{}], growth:-20};
const b = {name:"Redis", series:[2], stars:2, jobs:[{},{}], growth:-8};

test("each question uses its own metric, including negative growth", () => {
  for (const seed of [0, 0.99]) {
    const rounds = buildChallenge([a,b], () => seed);
    assert.deepEqual(rounds.map(r => r.winner.row.name), ["Redis","Go","Redis"]);
  }
});

test("ties, missing baselines and untracked entries never decide a round", () => {
  const rounds = buildChallenge([a, {...b, growth:null, jobs:a.jobs}, {...a,series:[],jobs:[]}]);
  assert.deepEqual(rounds.map(r => r.unit), [" stars"]);
  assert.deepEqual(buildChallenge([a]), []);
  assert.deepEqual(buildChallenge([]), []);
});
