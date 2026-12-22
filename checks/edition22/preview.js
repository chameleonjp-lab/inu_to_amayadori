'use strict';
(()=>{
  const get=id=>document.getElementById(id),sizes=[[402,874],[320,568],[390,844],[430,932],[844,390]];
  const q=new URLSearchParams(location.search),frames=new Map(),rows=new Map(),started=performance.now();
  // Manual captures use the same disposable player as the automatic checks.
  // No automated input or save restoration in this mode. Keep native viewport
  // dimensions even when a row of pictures is wider than the screen.
  if(q.has('stills')){
    const [w,h]=sizes.find(([n])=>String(n)===q.get('size'))||sizes[0];
    const keys=q.get('stills').split(',').slice(0,3).filter(k=>/^[a-zA-Z0-9]+[.][1-9][0-9]{0,2}(?:[.](?:end|big|done|blink|pillow|tea|left|right|mid))?$/.test(k));
    const container=get('frames');
    if(!keys.length){get('summary').textContent='場面を指定してください';return}
    document.body.prepend(container);
    document.body.style.cssText='margin:0;padding:0;max-width:none';
    container.style.flexWrap='nowrap';
    let loaded=0;
    for(const k of keys){
      const [scene,page,view=""]=k.split('.');
      const f=document.createElement('iframe');
      f.width=w;f.height=h;f.title=k;f.style.flex='none';
      f.addEventListener('load',async()=>{
        const part=f.contentDocument;
        await part.fonts.ready;
        await Promise.allSettled(part.getAnimations().filter(a=>a.playState!=='paused'&&a.effect.getComputedTiming().endTime<=1800).map(a=>a.finished));
        if(++loaded===keys.length) get('summary').textContent='表示完了 '+keys.join(' / ');
      },{once:true});
      f.src='sample22.html?'+new URLSearchParams({scene,page,view});
      container.append(f);
    }
    return;
  }
  function update(){
    let n=0,count=0,pages=0,actions=0,finales=0,clicks=0,errors=[];
    for(const [size,x] of rows){
      if(x.done)n++;
      count+=x.errors?.length||0;
      pages+=x.pages||0;actions+=x.actions||0;finales+=x.ends?.length||0;clicks+=x.clicks||0;
      get('s'+size).textContent=size+'　'+x.phase+'　画面 '+(x.pages||0)+'　旧操作の通過 '+(x.cuts||0)+'　追加操作 '+(x.actions||0)+'　結末 '+(x.ends?.length||0)+'　要確認 '+(x.errors?.length||0)+(x.tea?'　麦茶 '+(x.tea.samePage?'本文保持':'移動')+'　1.1秒後に再生中 '+x.tea.at1100.filter(s=>s!=='finished').length:'');
      for(const e of x.errors||[])errors.push(size+' '+e);
    }
    const complete=n===frames.size,elapsed=Math.round((performance.now()-started)/1000);
    document.body.dataset.status=complete?(count?'fail':'pass'):'running';
    get('summary').textContent=(complete?(count?'要確認':'合格'):'検査中')+' '+n+'/'+frames.size+'　画面 '+pages+'　追加操作 '+actions+'　結末 '+finales+'　クリック '+clicks+'　要確認 '+count+'　'+elapsed+'秒';
    get('issues').textContent=errors.join('\n');
    get('report').textContent=JSON.stringify(Object.fromEntries(rows),null,2);
  }
  window.addEventListener('message',e=>{
    if(e.origin!==location.origin||e.data?.name!=='qa22')return;
    for(const [key,f] of frames)if(f.contentWindow===e.source){
      rows.set(key,e.data.result);update();return;
    }
  });
  const chosen=sizes.filter(([w])=>!q.has('size')||String(w)===q.get('size'));
  if(!chosen.length)throw Error('Unsupported size');
  const scale=Math.min(1,Math.max(.11,(Math.min(innerWidth-32,1220)-chosen.length*8)/chosen.reduce((n,[w])=>n+w,0)));
  for(const [w,h] of chosen){
    const size=w+'x'+h,row=document.createElement('div'),box=document.createElement('article'),f=document.createElement('iframe');
    row.id='s'+size;get('results').append(row);
    box.style.width=Math.ceil(w*scale)+'px';box.style.height=Math.ceil(h*scale)+'px';
    f.style.transform='scale('+scale+')';f.width=w;f.height=h;f.title=size;
    // Survives only an iframe reload. No localStorage or sessionStorage is shared.
    f.qa22={data:new Map()};f.src='sample22.html?auto=1'+(q.has('quick')?'&quick':'');
    box.append(f);get('frames').append(box);frames.set(size,f);rows.set(size,{phase:'読込中'});
  }
  update();
  setTimeout(()=>{
    for(const [k,x] of rows)if(!x.done)rows.set(k,{...x,done:true,phase:'時間切れ',errors:[...(x.errors||[]),'360秒経過']});
    update();
  },360000);
})();
