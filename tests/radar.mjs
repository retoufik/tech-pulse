import {test} from 'node:test';
import assert from 'node:assert/strict';
import {brief, matchTech, rank, recommend, problems, defaults, tech, mergeRows, supplementRows, sourceFamily} from '../lib/radar.ts';
import {catalogue, catalogueByName, matchAliases, aliasRegex, escapeLiteral} from '../lib/catalogue.ts';

const listing = {day:14, country:"Morocco", level:"Senior", industry:"Finance", skills:["Rust","Go"], title:"Rust developer", url:"https://news.ycombinator.com/item?id=1"};
const snapshot = {
  end:"2026-12-28", days:15,
  stars:{Rust:[0,...Array(7).fill(10),...Array(7).fill(15)],Go:Array(15).fill(1)},
  jobs:[listing,{...listing,day:10,country:"France",skills:["Python"]}],
  supply:[{day:10,country:"France",skills:["Python"]}],
  issues:[{repo:"rust-lang/rust",title:"Very slow build",id:12},{repo:"golang/go",title:"Build performance regression",id:14}]
};
const opts={...defaults,period:7};
const rust=(filters={})=>rank(snapshot,{...opts,...filters}).find(row=>row.name==="Rust");
test("tech names respect word boundaries",()=>{
  assert.deepEqual(matchTech("Go to our JavaScript application"),[]);
  assert.deepEqual(matchTech("Java, Java and Golang").sort(),["Go","Java"]);
  assert.ok(tech.Bun);
});
test("adjacent windows report star growth and withhold missing comparisons",()=>{
  assert.equal(rust().growth,50);
  assert.equal(rust().stars,105);
  assert.equal(rust({period:30}).growth,null);
  assert.equal(rust({offset:1}).stars,100);
});
test("demand respects filters, time and missing supply",()=>{
  assert.equal(rust({country:"Morocco"}).jobs.length,1);
  for(const f of [{country:"France"},{industry:"Health"},{level:"Junior"},{offset:1}]) {
    assert.equal(rust(f).jobs.length,0);
    assert.equal(rust(f).score,null);
  }
  assert.equal(rust({country:"Morocco"}).competition,null);
});
test("learning suggestions use co-occurrence and exclude known technologies",()=>{
  assert.equal(recommend(rank(snapshot,opts),["Rust"])[0].name,"Go");
});
test("recurring problems retain supporting issue links",()=>{
  assert.equal(problems(snapshot.issues)[0].issues.length,2);
});
test("brief requires three distinct shared posts and respects the current filters",()=>{
  const jobs=[1,2,3].map(id=>({...listing,url:`https://example.org/${id}`}));
  const sample=(posts)=>rank({...snapshot,jobs:posts},opts);
  const rows=sample(jobs);
  assert.equal(brief(rows,[]).row.name,rows[0].name);
  const known=[rows[0].name];
  assert.equal(brief(sample([jobs[0],jobs[0],jobs[1]]),known).shared,0);
  assert.equal(brief(rows,known).row.name,rows[1].name);
  assert.equal(brief(rows,known).shared,3);
  assert.equal(brief(sample([]),known),null);
  assert.equal(brief(rank(snapshot,{...opts,offset:1}),[]),null);
});
test("built-in catalogue covers additional languages without colliding with measured tech",()=>{
  assert.ok(catalogue.length>=90);
  assert.ok(catalogueByName.Gleam);
  assert.ok(catalogueByName.Gleam.description.length>20);
  assert.ok(catalogueByName.Gleam.idea.length>10);
  for(const name of Object.keys(tech)) assert.equal(catalogueByName[name],undefined,name);
});
test("alias matching escapes punctuation and respects word boundaries",()=>{
  assert.equal(matchAliases("Hiring Zig and Mojo engineers",["zig","mojo"]),true);
  assert.equal(matchAliases("C++ developer",["c++"]),true);
  assert.equal(matchAliases("C# and F# roles",["c#","f#"]),true);
  assert.equal(matchAliases("Go to market",["go"]),false);
  assert.equal(escapeLiteral("c++"),"c\\+\\+");
  assert.doesNotThrow(()=>aliasRegex(["c++","c#"]));
});

test("region, source facet and country text matching filter evidence honestly",()=>{
  const post=(overrides={})=>({day:14,country:"Other",level:"Senior",industry:"Other",skills:["Rust"],title:"Senior Rust engineer",url:`https://example.org/${Math.random()}`,source:"hn",...overrides});
  const s={...snapshot,jobs:[
    post({title:"Rust engineer in Tokyo, Japan",country:"Other"}),
    post({title:"Rust engineer in Berlin",country:"Germany",source:"remotive"}),
    post({title:"Rust engineer remote",country:"Other",source:"hn"}),
  ]};
  assert.equal(rank(s,{...opts,country:"Japan"}).find(r=>r.name==="Rust").jobs.length,1);
  assert.equal(rank(s,{...opts,sourceFacet:"Remote boards"}).find(r=>r.name==="Rust").jobs.length,1);
  assert.equal(rank(s,{...opts,region:"Europe"}).find(r=>r.name==="Rust").jobs.length,1);
  assert.equal(rank(s,{...opts,country:"Japan",sourceFacet:"Remote boards"}).find(r=>r.name==="Rust").jobs.length,0);
});

test("competition stays calibrated against HN hiring posts only",()=>{
  const hn={day:14,country:"Morocco",level:"Senior",industry:"Other",skills:["Rust"],title:"Rust engineer",url:"https://news.ycombinator.com/item?id=1",source:"hn"};
  const remote={...hn,title:"Remote Rust engineer",url:"https://remotive.com/jobs/1",source:"remotive"};
  const supply=Array.from({length:12},(_,i)=>({day:14,country:"Morocco",skills:[i<6?"Rust":"Python"]}));
  const base={...snapshot,jobs:[hn],supply};
  const expanded={...snapshot,jobs:[hn,...Array.from({length:10},(_,i)=>({...remote,url:`https://remotive.com/jobs/${i}`}))],supply};
  const a=rank(base,opts).find(r=>r.name==="Rust");
  const b=rank(expanded,opts).find(r=>r.name==="Rust");
  assert.equal(b.jobs.length,11);
  assert.equal(b.competition,a.competition);
});

test("brief never promotes an unmeasured supplemental row",()=>{
  const unmeasured={...rank(snapshot,opts)[0],score:null,stage:"Unmeasured",stars:0,growth:null};
  assert.equal(brief([unmeasured],[]),null);
});

test("mergeRows adds only catalogued or custom rows with real matched posts",()=>{
  assert.equal(sourceFamily("hn"),"Community");
  assert.equal(sourceFamily("remotive"),"Remote boards");
  assert.equal(sourceFamily("greenhouse"),"Company boards");
  const jobs=[1,2,3].map(id=>({...listing,skills:["Rust"],title:`Hiring Gleam and Rust engineer ${id}`,url:`https://example.org/g${id}`}));
  const s={...snapshot,jobs};
  const entries=[{name:"Gleam",aliases:["gleam"]},{name:"Mojo",aliases:["mojo"]}];
  const extra=supplementRows(s,opts,entries);
  assert.equal(extra.length,1);
  assert.equal(extra[0].name,"Gleam");
  assert.equal(extra[0].score,null);
  assert.deepEqual(extra[0].series,[]);
  assert.equal(extra[0].stage,"Unmeasured");
  assert.equal(extra[0].jobs.length,3);
  assert.ok(mergeRows(s,opts,entries).some(r=>r.name==="Gleam"));
  assert.equal(mergeRows(s,opts,entries).find(r=>r.name==="Mojo"),undefined);
});
