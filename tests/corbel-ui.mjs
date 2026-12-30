import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read=(path)=>fs.readFileSync(new URL(path,import.meta.url),'utf8');

test('UI components include shadcn search and Corbel dashboard',()=>{
  const search=read('../components/ui/expanding-search-bar.tsx');
  const corbel=read('../components/ui/corbel-sales-dashboard.tsx');
  const styles=read('../app/corbel-dashboard.css');
  assert.match(search,/ExpandingSearchBar/);
  assert.match(search,/role="combobox"/);
  assert.doesNotMatch(search,/useEffect\(\(\)=>setActive\(-1\),\[query\]\)/);
  assert.match(search,/setQuery\(event\.target\.value\);setActive\(-1\)/);
  assert.match(corbel,/Corbel/);
  assert.match(corbel,/Opportunity/);
  assert.match(styles,/prefers-reduced-motion/);
});

test('TechPulse Corbel adapter reads snapshot data, not sample sales figures',()=>{
  const corbel=read('../components/ui/corbel-sales-dashboard.tsx');
  assert.match(corbel,/CorbelAppFrame/);
  assert.match(corbel,/CorbelSalesDashboard/);
  assert.match(corbel,/data:Snapshot/);
  assert.match(corbel,/rows:Row\[\]/);
  assert.match(corbel,/rows\.flatMap\(row=>row\.jobs\)/);
});

test('Workspace includes expanding search and keeps system theme',()=>{
  const workspace=read('../components/radar/Workspace.tsx');
  const css=read('../app/globals.css')+'\n'+read('../app/radar.css');
  assert.match(workspace,/ExpandingSearchBar/);
  assert.match(workspace,/CorbelSalesDashboard/);
  assert.match(css,/prefers-color-scheme/);
});
