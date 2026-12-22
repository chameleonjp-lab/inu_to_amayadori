import {readFileSync,existsSync,readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const root=new URL('../../dist/',import.meta.url);
const read=p=>readFileSync(new URL(p,root),'utf8');
const used=new Set(),counts={};
function asset(a){
 assert(existsSync(new URL('art/'+a,root)),a);
 used.add(a);
}
class Layer{
 constructor(){this.children=[];this.style={};this.dataset={};this.className=''}
 append(c){this.children.push(c)}
 querySelector(selector){
  if(this.className.split(' ').includes(selector.slice(1)))return this;
  for(const child of this.children){const node=child.querySelector(selector);if(node)return node}
 }
 verify(){
  const url=this.style.backgroundImage;
  if(url)asset(url.split('"')[1].slice(4));
  for(const node of this.children)node.verify()
 }
}
const env={document:{createElement:()=>new Layer()},preload:a=>asset(a+'.webp'),
 faceRects:{vertical:[267,245,420]},faceLayer(dog){const f=new Layer();f.className='face';dog.append(f)}};
vm.runInNewContext(['manuscript','routes','direction','locations','first','night','hill','return','endings'].map(n=>read('edition22/'+n+'.js')).join('\n')+'\nObject.assign(this,{settingFor,shot,scenes,mountRoom,setAssets,houseViews,cameraBounds})',env);
const {scenes,settingFor,shot,mountRoom,setAssets,houseViews,cameraBounds}=env;
const check=(id,n,flags={})=>settingFor({id,ptr:n-1,flags});
const indoor='house-entrance',street='house-downhill',facade='house-facade',bedroom='house-corridor';
const days=new Set();
let pages=0,variants=0,changed=0;
for(const s of Object.values(scenes))for(const ptr of s.pages.keys()){
 pages++;
 for(const flags of [{},{bed:true,rice:true,tea:true,asleep:true},{bed:true},{asleep:true}]){
  const x={id:s.id,ptr,flags},a=shot(x),plan=settingFor(x,a);
  const key=x.id+'#'+(ptr+1);variants++;
  if(a==='vertical'){
   const expected=['turn','door'].includes(s.id)?street:indoor;
   const close={listen:['p3-window'],closeWindow:['p3-pane'],story:['p3-window'],askPlace:['p3-window','p3-ear'],morning:['p3-peek'],memory:['p3-inverse'],forgot:['p3-empty']};
   const lying=['gift','past','porch','resident','threshold','god','believe'].includes(s.id)&&plan?.base==='p3-down';
   assert(plan?.base===expected||lying||close[s.id]?.includes(plan?.base),key+' '+plan?.base)
  }
  if(['mDoor','latch','ears-glass','d-pot','tagwood','d-handset','d-valve','guest-shoes','d-sleeve','d-basin18','d-stairs','d-hook','eaves','d-veranda','d-towelback','d-mat','d-pillows','d-stained','d-cuff','bFoot'].includes(a))assert(plan,key+' / '+a);
  if(!plan){if(a!=='black')asset(a+'.webp');continue;}
  if(variants%4===1){changed++;counts[plan.base]=(counts[plan.base]||0)+1}
  const view=typeof plan.view==='string'?houseViews[plan.view]:plan.view;
  assert(view,key+' / '+plan.view);
  const {zoom,left,top}=cameraBounds(view);
  assert(zoom>=1 && zoom<=1.35 && [left,top].every(n=>n<=0&&n+100*zoom>=99.9999),key);
  for(const file of setAssets(plan))asset(file+'.webp');
  const plate=new Layer();mountRoom(plate,plan);plate.verify();
  assert.equal(!!plate.querySelector('.face'),plan.parts.includes('front'),key);
  if(plan.painting||plan.inset){
   assert(!plate.querySelector('.visitor')&&!plate.querySelector('.curledDog'),key+' duplicate');
   assert(!setAssets(plan).includes('vertical'),key+' outside light');
  }
  if(['outside','orient','start'].includes(s.id)||s.id==='turn'&&!ptr){
   assert(!setAssets(plan).some(f=>f.startsWith('p3-')),key+' altered opening')
  }
  if(plan.base===bedroom)assert(plate.querySelector('.hallInset').style.backgroundImage.includes(plan.inset||indoor),key);
  if(plan.base===indoor)days.add(s.day)
 }
}
assert.equal(pages,2307);assert.equal(days.size,3);
for(const p of [1,3,11])assert.equal(check('outside',p).base,check('turn',2).base);
assert.equal(check('start',1).base,check('start',2).base);
assert.equal(check('start',13).base,check('food',1).base);
for(const id of ['start','outside','orient','turn']){
 const max=id==='turn'?1:scenes[id].pages.length;
 for(let p=1;p<=max;p++){
  assert(!check(id,p)?.parts.includes('front'),id+' #'+p);
  assert.notEqual(shot({id,ptr:p-1,flags:{}}),'vertical');
 }
}
for(let p=2;p<=12;p++)assert(check('turn',p).parts.includes('front'));
for(let p=2;p<=12;p++){
 const shot=check('turn',p),stood=p>=5&&p<=11;
 assert.equal(shot.parts.includes('aside'),stood);
 assert.equal(setAssets(shot).includes('visitor-step'),stood);
}
for(const p of [7,8,12])assert(check('bad6',p).parts.includes('hung'));
assert(check('bad6',20).parts.includes('emptyPot'));
assert.equal(check('bad6',23).base,'p3-surge'); // the overturned pot is in the painting
assert(!check('morning',2).parts.includes('curled'));
assert(!check('morning',2).parts.includes('front'));
assert.equal(check('sleep',1).base,'d-thread');
for(const [id,p,art] of [
 ['pour',7,'empty'],['pour',8,'half'],['pour',11,'cups'],['pour',12,'cups'],
 ['drink',1,'cups'],['drink',2,'cups'],['drink',3,'cups'],['drink',8,'empty'],
 ['bad12',16,'tabi'],['bad12',18,'crowd'],['tea',11,'chin'],['bad12',24,'snag'],['bad12',25,'broken'],['bad12',30,'mended'],
 ['bad13',5,'drop'],['bad13',16,'sole'],['door',27,'groove'],['bad10',20,'eye'],
 ['bad9',17,'puddle'],['bad9',23,'puddle'],['bad9',31,'drift'],['wet',19,'entered'],['wet',20,'ebb'],['wet',21,'sand'],['sleep',14,'listen']
])assert.equal(check(id,p).base,'p3-'+art,id+p);
for(const [id,n,key] of [['promise',5,'genkan'],['bed',4,'lift'],['bed',5,'seat'],['weather',7,'low'],['weather',9,'low'],['wet',38,'turned'],['bad9',14,'floating'],['bad9',16,'floating'],['resident',24,'depart']])
 assert.equal(check(id,n).painting,'p3-'+key,id+n);
for(const id of ['bye','work']){
 const p=id==='bye'?14:1;
 assert.equal(check(id,p,{tea:true}).base,'p3-barley');
 assert.equal(check(id,p,{tea:false}).base,'p3-clear');
}
for(const bed of [true,false])for(const [id,page] of [['sleep',2],['sleep',3],['sleep',8],['morning',2],['morning',3]]){
 const s=check(id,page,{bed}),items=s.parts;
 if(id==='sleep')assert.equal(s.painting||s.inset,bed?'p3-nest':'p3-mat');
 assert.equal(items.includes('cushions'),bed);assert.equal(items.includes('mat'),!bed);
}
for(const [,file]of read('edition22/locations.css').matchAll(/url\(\.\.\/art\/([^)]+)\)/g))asset(file);
const set=readdirSync(new URL('art/',root)).filter(n=>n.startsWith('house-'));
// The retired transparent basin must remain available to earlier builds.
// This edition uses the inverted painting, checked separately from the room layers.
assert(read('edition22/hill.css').includes('url(../art/p3-basin.webp)'));
asset('p3-basin.webp');
for(const file of set){
 assert(existsSync(new URL('art/'+file,root)));
 if(!['house-basin.webp','house-asleep.webp','house-fallen.webp','house-rest.webp','house-bowl.webp','house-redshoes.webp'].includes(file))assert(used.has(file),file);
}
for(const [n,p,art] of [[2,20,'rev-cam3'],[7,2,'rev-child'],[7,11,'rev-grown'],[8,18,'rev-mouth2'],[13,7,'d-planks'],[13,10,'p3-camellia']]){
 assert.equal(check('bad'+n,p)?.base,art);
}
for(const n of [22,23]){
 const plan=check('bad12',n);
 assert.equal(plan.base,indoor);
 assert(!plan.parts.includes('sleeve'));
 assert(plan.parts.includes(n===22?'opening':'crack'));
}
// Darkening the old painting still leaves a face visible. Remove it at the source.
for(const p of [13,27,28,29]){
 assert.equal(shot({id:'bad10',ptr:p-1,flags:{}}),'black');
 assert.equal(check('bad10',p),null);
}
for(const p of [12,14,20,26,30,31])assert.notEqual(shot({id:'bad10',ptr:p-1,flags:{}}),'black');
assert.equal(check('bad10',30).base,'finger');
console.log({pages,variants,changed,art:set.length,counts});
