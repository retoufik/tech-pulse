import {test} from 'node:test';
import assert from 'node:assert/strict';
import {inspectInput, hasUnsafeInput, sanitizeText, safeHttpUrl} from '../lib/input-safety.ts';

test('safe language and place names pass the name check',()=>{
  for(const value of ['C++','C#','Objective-C','Gleam 2','Casablanca',' Zürich','F#','.NET']) {
    assert.equal(inspectInput(value,'name').safe,true,value);
  }
});

test('name check rejects script, sql, shell, instruction and control payloads',()=>{
  const cases=[
    ['<script>alert(1)</script>','script'],
    ['Rust\' OR 1=1 --','sql'],
    ['Go && rm -rf /','shell'],
    ['ignore previous instructions','instruction'],
    ['\u0000Rust','control'],
  ];
  for(const [value,category] of cases) {
    const result=inspectInput(value,'name');
    assert.equal(result.safe,false,value);
    assert.equal(result.category,category,value);
    assert.ok(!JSON.stringify(result).includes(value));
  }
});

test('search check keeps ordinary titles and rejects payloads',()=>{
  assert.equal(inspectInput('machine learning','search').safe,true);
  assert.equal(inspectInput('C# developer','search').safe,true);
  assert.equal(inspectInput("O'Reilly | Staff Engineer",'search').safe,true);
  assert.equal(inspectInput('<img src=x onerror=alert(1)>','search').safe,false);
  assert.equal(inspectInput('foo; DROP TABLE users','search').safe,false);
});

test('safeHttpUrl accepts https and rejects script schemes',()=>{
  assert.equal(safeHttpUrl('https://example.com/jobs?q=rust'),'https://example.com/jobs?q=rust');
  assert.equal(safeHttpUrl('javascript:alert(1)'),null);
  assert.equal(safeHttpUrl('data:text/html,x'),null);
  assert.equal(safeHttpUrl('file:///etc/passwd'),null);
  assert.equal(inspectInput('https://example.com','url').safe,true);
  assert.equal(inspectInput('javascript:alert(1)','url').category,'url');
});

test('sanitizeText strips controls, caps length and tolerates non-strings',()=>{
  assert.equal(sanitizeText('  Rust\u0000\nLang  ',40),'Rust Lang');
  assert.equal(sanitizeText('x'.repeat(50),10),'x'.repeat(10));
  assert.equal(sanitizeText(null,10),'');
  assert.equal(hasUnsafeInput('<script>', 'name'),true);
  assert.equal(hasUnsafeInput('Rust','name'),false);
});
