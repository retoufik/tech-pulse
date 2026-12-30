import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {parseRemotive, parseRemoteOk, parseArbeitnow, regionSources, jobSearchLinks, dedupeJobs, buildSnapshotReport} from '../lib/sources.ts';
import {tagSnapshotSources, mergeSnapshotJobs} from '../lib/collect.ts';

const dayIndex=()=>14;

test('Remotive fixture normalizes title, tags, source and URL',()=>{
  const payload=JSON.parse(fs.readFileSync(new URL('./fixtures/sources/remotive.json',import.meta.url),'utf8'));
  const jobs=parseRemotive(payload,dayIndex);
  assert.equal(jobs.length,1);
  assert.equal(jobs[0].source,'remotive');
  assert.equal(jobs[0].company,'Northwind');
  assert.ok(jobs[0].title.includes('Rust'));
  assert.ok(jobs[0].skills.includes('Rust'));
  assert.equal(jobs[0].country,'Other');
});

test('RemoteOK skips legal notice and unsafe URLs',()=>{
  const payload=JSON.parse(fs.readFileSync(new URL('./fixtures/sources/remoteok.json',import.meta.url),'utf8'));
  const jobs=parseRemoteOk(payload,dayIndex);
  assert.equal(jobs.length,1);
  assert.equal(jobs[0].source,'remoteok');
  assert.equal(jobs[0].country,'Germany');
  assert.ok(jobs[0].skills.includes('TypeScript'));
});

test('Arbeitnow normalizes data and ignores HTML descriptions',()=>{
  const payload=JSON.parse(fs.readFileSync(new URL('./fixtures/sources/arbeitnow.json',import.meta.url),'utf8'));
  const jobs=parseArbeitnow(payload,dayIndex);
  assert.equal(jobs.length,1);
  assert.equal(jobs[0].source,'arbeitnow');
  assert.equal(jobs[0].country,'Germany');
  assert.ok(jobs[0].skills.includes('Elixir'));
  assert.equal(jobs[0].title.includes('<'),false);
});

test('region routing and safe external job search links',()=>{
  assert.ok(regionSources['MENA / North Africa'].some(s=>s.includes('smartrecruiters')));
  assert.ok(regionSources['Europe'].includes('arbeitnow'));
  const links=jobSearchLinks('C++','Europe');
  assert.ok(links.length>=3);
  assert.ok(links.every(link=>link.url.startsWith('https://')));
  assert.ok(jobSearchLinks('<script>','Europe').every(link=>!link.url.includes('<script>')));
});

test('snapshot source tagging and merge preserve legacy measured history',()=>{
  const snapshot=JSON.parse(fs.readFileSync(new URL('../lib/snapshot.json',import.meta.url),'utf8'));
  const tagged=tagSnapshotSources(snapshot.jobs);
  assert.equal(tagged.every(j=>typeof j.source==='string'),true);
  assert.ok(tagged.every(j=>typeof j.source==='string'));
  assert.ok(tagged.every(j=>j.source==='hn'||j.source.startsWith('smartrecruiters')||['remotive','remoteok','arbeitnow'].includes(j.source)));
  const merged=mergeSnapshotJobs(tagged,[{day:794,country:'Germany',skills:['Rust'],level:'Senior',industry:'Other',title:'Rust engineer',url:'https://remotive.com/jobs/999',source:'remotive'}]);
  assert.equal(merged.length,tagged.length+1);
  assert.equal(snapshot.days,795);
  assert.equal(Object.keys(snapshot.stars).length,22);
});

test('dedupe and source report preserve honest source counts',()=>{
  const jobs=[
    {day:14,country:'Germany',skills:['Rust'],level:'Senior',industry:'Other',title:'Rust',url:'https://example.com/one',source:'hn'},
    {day:14,country:'Germany',skills:['Rust'],level:'Senior',industry:'Other',title:'Rust duplicate',url:'https://example.com/one/',source:'remotive'},
  ];
  const deduped=dedupeJobs(jobs);
  assert.equal(deduped.length,1);
  assert.equal(deduped[0].source,'hn');
  const report=buildSnapshotReport([{name:'hn',family:'Community',ok:true,count:100},{name:'remotive',family:'Remote boards',ok:false,count:0,error:'timeout'}]);
  assert.equal(report[0].ok,true);
  assert.equal(report[1].ok,false);
  assert.equal(report[1].count,0);
});
