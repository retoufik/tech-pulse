import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read=(path)=>fs.readFileSync(new URL(path,import.meta.url),'utf8');

test('Workspace uses the actual Corbel adapter with live TechPulse snapshot data',()=>{
  const workspace=read('../components/radar/Workspace.tsx');
  const corbel=read('../components/ui/corbel-sales-dashboard.tsx');
  const css=read('../app/corbel-dashboard.css');
  assert.match(workspace,/<CorbelSalesDashboard data=\{data\}/);
  assert.match(corbel,/rows\.flatMap\(row=>row\.jobs\)/);
  assert.match(corbel,/Distinct hiring posts/);
  assert.match(corbel,/Scored technologies/);
  assert.match(css,/\.corbel-pulse-kpis/);
  assert.match(css,/repeat\(4,minmax\(0,1fr\)\)/);
});

test('Orange stays fixed across appearance modes and metrics have dedicated colors',()=>{
  const css=read('../app/globals.css')+'\n'+read('../app/corbel-dashboard.css');
  const component=read('../components/ui/corbel-sales-dashboard.tsx');
  for(const token of ['#f6f6f3','#ffffff','#202224','#df5b24','#a53c12','#1b1c1d','#242628','#f0f0ec','#f08a55']) assert.ok(css.includes(token),token);
  assert.match(component,/value=\{mode\}/);
  assert.match(component,/System · \{systemTheme\}/);
  assert.doesNotMatch(component,/CorbelPalette|data-palette|Colour palette/);
  const appearance=read('../app/appearance.css');
  assert.deepEqual(appearance.match(/--cb-primary: [^;]+/g),['--cb-primary: #FA5C20']);
  assert.match(css,/corbel-pulse-track i .*var\(--progress\)/);
  assert.match(read('../app/radar.css'),/score i.*var\(--score-fill\)/);
});

test('Corbel-style cards remain responsive and tables stay contained',()=>{
  const css=read('../app/corbel-dashboard.css')+'\n'+read('../app/radar.css');
  assert.match(css,/@media\s*\(max-width:\s*540px\)/);
  assert.match(css,/\.corbel-pulse-kpis\{grid-template-columns:repeat\(2/);
  assert.match(css,/\.tablewrap\{[^}]*overflow-x:\s*auto/);
});
