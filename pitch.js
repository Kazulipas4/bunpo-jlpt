"use strict";
// Tokyo accent patterns from Kanjium. Readings are matched exactly.
(()=>{
 const cache=new Map(),targets=new WeakMap();
 const hira=s=>s.normalize('NFKC').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
 const morae=s=>{
  const out=[];
  for(const c of s){
   if(/[ぁぃぅぇぉゃゅょゎゕゖ]/.test(c)&&out.length)out[out.length-1]+=c;
   else out.push(c);
  }
  return out;
 };
 const words={
  pt:['Acento tonal','Plano','Inicial','Medial','Final','Partícula seguinte','Dados indisponíveis'],
  en:['Pitch accent','Heiban','Atamadaka','Nakadaka','Odaka','Following particle','Data unavailable'],
  zh:['音高重音','平板型','头高型','中高型','尾高型','后接助词','数据不可用']
 };
 const t=words[uiLang]||words.pt;
 function pattern(n,a,i){return a===0?(i===0?0:1):a===1?(i===0?1:0):(i>0&&i<a?1:0)}
 function type(n,a){return a===0?t[1]:a===1?t[2]:a===n?t[4]:t[3]}
 function load(shard){
  if(!cache.has(shard)){
   const p=fetch('dados/pitch/'+shard.toString(16)+'.tsv').then(r=>{
    if(!r.ok)throw Error('pitch');return r.text();
   }).then(text=>{
    const map=new Map();
    for(const line of text.split('\n')){
     if(!line)continue;
     const [w,r,a]=line.split('\t'),key=w+'\t'+r;
     if(!map.has(key))map.set(key,new Set());
     for(const v of a.split(','))map.get(key).add(Number(v));
    }
    return map;
   }).catch(e=>{cache.delete(shard);throw e});
   cache.set(shard,p);
  }
  return cache.get(shard);
 }
 function draw(target,reading,accents){
  target.replaceChildren();
  const caption=document.createElement('span');caption.className='pitchLabel';caption.textContent=t[0];target.append(caption);
  const ms=morae(reading);
  for(const a of accents){
   if(!Number.isInteger(a)||a<0||a>ms.length)continue;
   const row=document.createElement('div');row.className='pitchRow';
   const graph=document.createElement('span');graph.className='pitchGraph';graph.lang='ja';
   graph.setAttribute('aria-hidden','true');
   [...ms,'・'].forEach((m,i)=>{
    const cell=document.createElement('span');
    const high=i===ms.length?a===0:pattern(ms.length,a,i)===1;
    cell.className='pitchMora '+(high?'high':'low')+(a>0&&i===a-1?' drop':'')+(i===ms.length?' particle':'');
    cell.textContent=m;if(i===ms.length)cell.title=t[5];graph.append(cell);
   });
   const desc=document.createElement('span');desc.className='pitchType';
   desc.textContent=type(ms.length,a)+' ['+a+']';
   row.setAttribute('role','img');row.setAttribute('aria-label',t[0]+': '+reading+' ['+a+'], '+type(ms.length,a)+'. '+t[5]);
   row.append(graph,desc);target.append(row);
  }
  target.hidden=!target.querySelector('.pitchRow');
 }
 async function fill(target,word,reading,token){
  const w=word.normalize('NFKC').trim(),r=hira(reading||'').trim();
  if(!w||!r||!/^[ぁ-ゖー]+$/.test(r))return;
  try{
   const map=await load(w.codePointAt(0)%16);
   if(targets.get(target)!==token||!target.isConnected)return;
   const accents=map.get(w+'\t'+r);
   if(accents?.size)draw(target,r,[...accents].sort((a,b)=>a-b));
  }catch{/* A missing dataset must never block study. */}
 }
 function mount(target,word,reading){
  const token={};targets.set(target,token);
  target.classList.add('pitchAccent');target.hidden=true;target.replaceChildren();
  if(!word||!reading)return;
  const run=()=>fill(target,word,reading,token);
  if('IntersectionObserver' in window){
   observer.observe(target);
   pending.set(target,run);
  }else run();
 }
 const pending=new WeakMap();
 // Observe the containing element because a hidden element has no layout box.
 const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>{
  for(const e of entries)if(e.isIntersecting){
   observer.unobserve(e.target);const run=pending.get(e.target);pending.delete(e.target);run?.();
  }
 },{rootMargin:'200px'}):null;
 function attach(target,word,reading){
  // Keep the target in layout until its parent becomes visible.
  mount(target,word,reading);
  if(observer&&word&&reading){
   observer.unobserve(target);
   const run=pending.get(target);pending.delete(target);
   if(run&&target.parentElement){
    const parent=target.parentElement;
    const watcher=new IntersectionObserver(entries=>{
     if(entries.some(e=>e.isIntersecting)){watcher.disconnect();run()}
    },{rootMargin:'200px'});
    watcher.observe(parent);
   }else if(run)run();
  }
 }
 function help(){
  const d=document.createElement('details');d.className='pitchHelp';
  const s=document.createElement('summary');s.textContent=t[0];d.append(s);
  const p=document.createElement('p');
  p.textContent=uiLang==='en'?'Upper lines mark high pitch and lower lines mark low pitch. The vertical line marks the drop. The dot represents the following particle. Patterns follow Tokyo Japanese.':uiLang==='zh'?'上线表示高音，下线表示低音，竖线表示下降。圆点表示后接助词。采用东京音调。':'A linha superior indica tom alto e a inferior indica tom baixo. A linha vertical marca a queda. O ponto representa a partícula seguinte. Os padrões seguem a pronúncia de Tóquio.';
  d.append(p);return d;
 }
 window.pitchAccent={mount:attach,help,pattern,morae,type};
})();
