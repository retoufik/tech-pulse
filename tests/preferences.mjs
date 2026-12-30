import {test} from 'node:test';
import assert from 'node:assert/strict';
import {countries, regions, sourceFacets, defaultPreferences, validatePreferences, regionOf, parseRepo} from '../lib/preferences.ts';
import {defaults, tech} from '../lib/radar.ts';

const legacy = {saved:["Rust"],skills:[],threshold:"25% or more",filters:{...defaults}};

test('country list spans ISO countries plus Worldwide and Other',()=>{
  assert.ok(countries.length>=195);
  for(const name of ['Worldwide','Japan','Poland','Morocco','United States','Other']) assert.ok(countries.includes(name),name);
  assert.equal(new Set(countries).size,countries.length);
});

test('old saved preferences validate with normalized custom fields',()=>{
  const result=validatePreferences(legacy);
  assert.ok(result);
  assert.deepEqual(result.saved,["Rust"]);
  assert.deepEqual(result.customLanguages,[]);
  assert.deepEqual(result.customPlaces,[]);
  assert.equal(result.filters.region,"Worldwide");
  assert.equal(result.filters.sourceFacet,"All sources");
  assert.deepEqual(validatePreferences(null),null);
});

test('custom language accepts safe aliases and a strict reference repo',()=>{
  const result=validatePreferences({...legacy,customLanguages:[{name:"Gleam 2",aliases:["gleamlang","gleam 2"],repo:"gleam-lang/gleam"}],customPlaces:["Casablanca"]});
  assert.ok(result);
  assert.equal(result.customLanguages[0].name,"Gleam 2");
  assert.equal(result.customLanguages[0].repo,"gleam-lang/gleam");
  assert.deepEqual(result.customPlaces,["Casablanca"]);
  assert.equal(parseRepo("gleam-lang/gleam"),"gleam-lang/gleam");
  assert.equal(parseRepo("bad/repo;DROP"),null);
});

test('unsafe, colliding or oversized custom entries are rejected',()=>{
  for(const customLanguages of [
    [{name:"<script>"}],
    [{name:"Rust"}],
    [{name:"Gleam",aliases:["<img onerror=1>"]}],
    [{name:"Gleam",repo:"bad/repo;DROP"}],
    Array.from({length:26},(_,i)=>({name:`Lang${i}`})),
  ]) assert.equal(validatePreferences({...legacy,customLanguages}),null);
  assert.equal(validatePreferences({...legacy,customPlaces:["<script>"]}),null);
  assert.equal(validatePreferences({...legacy,saved:["<script>"]}),null);
});

test('region, source facet and saved custom names validate',()=>{
  const result=validatePreferences({...legacy,saved:["Rust","Gleam 2"],customLanguages:[{name:"Gleam 2"}],filters:{...defaults,region:"Europe",sourceFacet:"Remote boards"}});
  assert.ok(result);
  assert.equal(result.filters.region,"Europe");
  assert.equal(result.filters.sourceFacet,"Remote boards");
  assert.ok(regions.includes("Europe"));
  assert.ok(sourceFacets.includes("Remote boards"));
  assert.equal(regionOf("Germany"),"Europe");
  assert.equal(regionOf("Japan"),"East Asia");
  assert.equal(regionOf("Casablanca"),"Worldwide");
  assert.ok(defaultPreferences.saved.length===0);
  assert.ok(!Object.hasOwn(tech,"Gleam 2"));
});
