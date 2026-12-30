import {test} from 'node:test';
import assert from 'node:assert/strict';
import {getCareerContext,getCareerContextSync,validateCareerQuery} from '../lib/career-context.ts';

test('known Morocco context returns dated rules, plans, risks and fallback indicators',async()=>{
  const context=await getCareerContext('Morocco','MENA / North Africa',async()=>new Response(JSON.stringify({value:null}),{status:200}));
  assert.equal(context.country,'Morocco');
  assert.ok(context.asOf);
  assert.ok(context.rules.text.length>20);
  assert.ok(context.rules.sources.length>0);
  assert.ok(context.plans.text.length>20);
  assert.ok(context.risks.text.length>20);
  assert.equal(context.indicators.worldBank.source,'World Bank');
  assert.ok(context.indicators.who.source==='WHO GHO');
});

test('unknown country has an honest non-invented guide state',async()=>{
  const context=await getCareerContext('Kosovo','Europe');
  assert.equal(context.guideFound,false);
  assert.match(context.rules.text,/No verified guide/i);
  assert.equal(context.indicators.worldBank.value,null);
});

test('unsafe career query is rejected without network work',()=>{
  assert.equal(validateCareerQuery('<script>','Europe'),null);
  assert.equal(validateCareerQuery('Morocco','MENA / North Africa'),'Morocco');
  assert.equal(validateCareerQuery('Morocco','; DROP TABLE'),null);
});

test('changing country returns that country context instead of Morocco',async()=>{
  const germany=await getCareerContext('Germany','Europe',async()=>new Response(JSON.stringify({value:null}),{status:200}));
  const canada=await getCareerContext('Canada','North America',async()=>new Response(JSON.stringify({value:null}),{status:200}));
  assert.equal(germany.country,'Germany');
  assert.equal(germany.region,'Europe');
  assert.match(germany.rules.text,/Germany|residence|qualifications/i);
  assert.equal(canada.country,'Canada');
  assert.equal(canada.region,'North America');
  assert.match(canada.plans.text,/provincial|federal|Canada/i);
  assert.notEqual(germany.rules.text,canada.rules.text);
});

test('dated country context is synchronous and hydration-safe',()=>{
  const germany=getCareerContextSync('Germany','Europe');
  const morocco=getCareerContextSync('Morocco','MENA / North Africa');
  assert.equal(germany.country,'Germany');
  assert.equal(morocco.country,'Morocco');
  assert.notEqual(germany.rules.text,morocco.rules.text);
  assert.equal(germany.indicators.worldBank.value, null);
  assert.equal(germany.indicators.who.value, null);
});

test('Worldwide derives an honest regional fallback rather than Morocco',async()=>{
  const context=await getCareerContext('Worldwide','Worldwide',async()=>new Response(JSON.stringify({value:null}),{status:200}));
  assert.equal(context.country,'Worldwide');
  assert.equal(context.region,'Worldwide');
  assert.equal(context.guideFound,false);
  assert.match(context.rules.text,/No verified guide/i);
});
