import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read=(path)=>fs.readFileSync(new URL(path,import.meta.url),'utf8');

test('Method is live and no hardcoded Moroccan methodology remains',()=>{
  const elements=read('../components/radar/Elements.tsx');
  assert.match(elements,/export function Method/);
  assert.match(elements,/sourceBreakdown|sources/);
  assert.doesNotMatch(elements,/up to 100 recent Moroccan job titles/);
});

test('Logo and details guard unmeasured and custom technology names',()=>{
  for(const path of ['../components/radar/Rankings.tsx','../components/radar/Decisions.tsx','../components/radar/Elements.tsx']){
    const text=read(path);
    assert.doesNotMatch(text,/const repo=tech\[r\.name\]\[0\];/);
  }
  const elements=read('../components/radar/Elements.tsx');
  assert.match(elements,/Object\.hasOwn\(tech|Object\.prototype\.hasOwnProperty\.call\(tech/);
});

test('navbar keeps Radar and Dashboard adjacent and renames Careers to Best Career',()=>{
  const navbar=read('../components/Navbar.tsx');
  const radar=navbar.indexOf('Radar'); const dashboard=navbar.indexOf('Dashboard');
  assert.ok(radar>=0&&dashboard>=0&&Math.abs(radar-dashboard)<navbar.length/2);
  assert.match(navbar,/Best Career/);
  assert.doesNotMatch(navbar,/>Careers</);
});

test('same palette and Inter remain in styles',()=>{
  const globals=read('../app/globals.css');
  for(const token of ['#f6f6f3','#ffffff','#202224','#df5b24','#a53c12','#1b1c1d','#242628','#f0f0ec','#f08a55'])assert.ok(globals.includes(token),token);
  assert.match(globals,/Inter/);
  assert.doesNotMatch(globals,/Source Serif|manual theme toggle/i);
});

test('Best Career receives country and region and does not hardcode Morocco',()=>{
  const workspace=read('../components/radar/Workspace.tsx');
  const decisions=read('../components/radar/Decisions.tsx');
  assert.match(workspace,/country=\{f\.country\}/);
  assert.match(workspace,/region=\{f\.region\}/);
  assert.match(decisions,/country:string;region:string/);
  assert.match(decisions,/encodeURIComponent\(country\)/);
  assert.match(decisions,/encodeURIComponent\(region\)/);
  assert.doesNotMatch(decisions,/country=typeof window|MENA%20%2F%20North%20Africa/);
});

test('browser preferences are validated locally',()=>{
  const provider=read('../components/radar/PreferencesProvider.tsx');
  assert.match(provider,/validatePreferences/); assert.match(provider,/localStorage.setItem/); assert.doesNotMatch(provider,/fetch\(/);
  const workspace=read('../components/radar/Workspace.tsx');
  assert.match(workspace,/AddEntryDialog/); assert.match(workspace,/ExpandingSearchBar/); assert.match(workspace,/regions/); assert.match(workspace,/sourceFacets/);
});
