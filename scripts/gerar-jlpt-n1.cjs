'use strict';
// Usage: node scripts/gerar-jlpt-n1.cjs /path/to/kanji-data/kanji.json /path/to/kanjivg/kanji
const fs=require('node:fs'),path=require('node:path'),z=require('node:zlib');
const [source,svgDir]=process.argv.slice(2);
if(!source||!svgDir)throw Error('Informe kanji.json e a pasta kanji do KanjiVG.');
const root=path.resolve(__dirname,'..'),data=path.join(root,'dados');
const sourceData=JSON.parse(fs.readFileSync(source,'utf8'));
const n1=Object.entries(sourceData).filter(([,v])=>v.jlpt_new===1);
const candidates=new Map(n1.map(([c])=>[c,[]]));
for(const file of fs.readdirSync(data).filter(n=>/^jp-\d+\.bin$/.test(n)).sort()){
 const rows=JSON.parse(z.gunzipSync(fs.readFileSync(path.join(data,file))));
 for(const [w,r,pos,rank,gloss] of rows){
  if(!w||!r||!gloss||!/[ぁ-ゖァ-ヺ]/u.test(r)||w.length>5)continue;
  for(const c of new Set(w))candidates.get(c)?.push({w,r,gloss,rank:Number(rank)||0});
 }
}
const out={},shards=[{},{},{},{}];
for(const [c,v] of n1){
 const list=candidates.get(c).sort((a,b)=>b.rank-a.rank||a.w.length-b.w);
 const single=list.find(x=>x.w===c);
 const gloss=single?.gloss?.split(' • ').slice(0,2).join(', ').slice(0,100)||null;
 const seen=new Set(),examples=[];
 for(const x of list){
  if(seen.has(x.w)||x.w===c)continue;
  seen.add(x.w);examples.push([x.w,x.r,x.gloss,null,null]);if(examples.length===3)break;
 }
 const on=(v.readings_on||[]).map(s=>s.replace(/[ぁ-ゖ]/g,k=>String.fromCharCode(k.charCodeAt(0)+96)));
 out[c]=[1,v.strokes||0,gloss,(v.meanings||[]).slice(0,3).join(', ')||c,null,on,v.readings_kun||[],examples];
 const svg=fs.readFileSync(path.join(svgDir,c.codePointAt(0).toString(16).padStart(5,'0')+'.svg'),'utf8');
 const strokes=[...svg.matchAll(/<path\b[^>]*\sd="([^"]+)"/g)].map(m=>m[1]);
 if(!strokes.length||strokes.length>80||strokes.some(d=>d.length>4000||!/^[mMlLcCqQsShHvVzZaAtT0-9.,+\s-]+$/.test(d)))throw Error('Traços inválidos: '+c);
 shards[c.codePointAt(0)%4][c]=strokes;
}
fs.writeFileSync(path.join(data,'jlpt-n1.json'),JSON.stringify(out));
shards.forEach((s,i)=>fs.writeFileSync(path.join(data,'kanji-n1-'+i+'.json'),JSON.stringify(s)));
console.log('N1:',n1.length);
