import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read=(path)=>fs.readFileSync(new URL(path,import.meta.url),'utf8');

test('Careers has no initial async-only context panel',()=>{
  const decisions=read('../components/radar/Decisions.tsx');
  assert.doesNotMatch(decisions,/const \[context,setContext\]=useState<CareerContext\|null>\(null\)/);
  assert.doesNotMatch(decisions,/No verified guide loaded\. Check official sources/);
  assert.doesNotMatch(decisions,/Indicators unavailable\./);
  assert.doesNotMatch(decisions,/No dated risk summary loaded\./);
});

test('Workspace does not branch on browser window for careers data',()=>{
  const workspace=read('../components/radar/Workspace.tsx');
  assert.doesNotMatch(workspace,/typeof window/);
});
