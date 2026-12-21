// Validate a versioned export before replacing the executable manuscript.
// No changes to either app are made by the default (comparison) mode.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
const args=process.argv.slice(2);
if(!args[0])throw Error('Pass edition22.json from the authoring site.');
const raw=fs.readFileSync(args[0]),data=JSON.parse(raw);
assert.equal(data.edition,22);
const out=new URL('../../dist/edition22/manuscript.js',import.meta.url);
const result={};let lines=0,pages=0;
for(const s of data.scenes){
 const a=result[s.id]={};
 for(const key of ['id','group','day','title','end','go','choices','inspect','nextLabel','fallback','art'])if(s[key]!=null&&!(key==='go'&&s.choices))a[key]=s[key];
 a.pages=s.pages.map((p,i)=>{
  assert.equal(p.p,i+1,s.id);pages++;lines+=p.lines.length;
  const r={lines:p.lines.map(l=>[l.who,l.s])};
  if(p.action)r.cut=true;
  return r
 });
}
assert.equal(Object.keys(result).length,117);
assert.equal(lines,2337);
assert.equal(pages,2307);
const script="'use strict';\nconst scenes="+JSON.stringify(result).replaceAll('<','\\u003c')+";\n";
if(args.includes('--write'))fs.writeFileSync(out,script);
if(script!==fs.readFileSync(out,'utf8'))throw Error('Manuscript differs from the game build');
console.log('Matched all '+pages+' pages, '+lines+' variants · source sha256 '+crypto.createHash('sha256').update(raw).digest('hex'));
