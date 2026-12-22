// Run from the checkout with Node. Never add these temporary files to a release.
import { readFileSync, existsSync, writeFileSync, unlinkSync } from 'node:fs';
import { Script } from 'node:vm';

const mode=process.argv[2] || '--make';
if(!['--clean','--check','--make'].includes(mode)) throw Error('Usage: prepare.mjs [--check|--clean]');
const src=name=>new URL(name,import.meta.url);
const dist=name=>src('../../dist/'+name);
const text=url=>readFileSync(url,'utf8');
const files=['verify22.html','sample22.html','screen-check22.js','verify22.js'];
const mark=name=>name.endsWith('.js')?'// Amayadori 22 QA only':'<!-- Amayadori 22 QA only -->';
for(const name of files) {
  if(existsSync(dist(name))&&!text(dist(name)).startsWith(mark(name)+'\n')) throw Error('Refusing to overwrite or remove '+name);
}
if(mode==='--clean'){
  for(const name of files) if(existsSync(dist(name))) unlinkSync(dist(name));
  console.log('Removed temporary edition 22 QA pages and scripts.');
}else{
  const html=text(dist('index.html'));
  const scripts=Array.from(html.matchAll(/<script\b[^>]*\bsrc=["']([^"'?#]+)/gi),m=>m[1]);
  for(const file of ['manuscript','routes','cinema','play','boot']){
    if(!scripts.some(p=>p.endsWith('/'+file+'.js'))) throw Error('Missing production script '+file);
  }
  const harness=text(src('screen-check.js')),dashboard=text(src('preview.js'));
  const code=scripts.map(name=>text(dist(name))).join('\n');
  new Script(harness+'\n'+code);
  new Script(dashboard);
  if(!code.includes('amayadori-player-22')){
    if(mode==='--make') throw Error('The index is not yet linked to the edition 22 player.');
    console.warn('Dry check only. The production save key has not yet changed to edition 22.');
  }
  // Preserve the shipping URL, order and cache query of every game asset.
  const sample=html.replace(/<script\b/i,'<script src="screen-check22.js"></script>\n<script');
  const payload=[text(src('preview.html')),sample,harness,dashboard];
  if(mode==='--make'){
    files.forEach((name,i)=>writeFileSync(dist(name),mark(name)+'\n'+payload[i]));
    console.log('Preview only: /verify22.html | /sample22.html (manual) | remove with --clean');
  } else console.log('Syntax OK. No files written.');
}
