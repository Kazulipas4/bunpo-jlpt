"use strict";
importScripts('formas.js');
importScripts('pesquisa.js?v=12');
const requested=new URL(self.location.href).searchParams.get('lang');
const locale=['en','zh'].includes(requested)?requested:'pt';
// Prefer common neutral forms when several verbs share their first gloss.
const beginnerForms=new Set(['食べる','飲む','読む','書く','行く','来る','見る','する','言う','話す','聞く','買う','待つ','走る','遊ぶ','泳ぐ']);
const rules=regrasJaponesas(),db=[];
const kana=s=>s.normalize('NFKC').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
const latin=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
let latest,loaded=0,total=22;
function query(){
 if(!latest)return;
 const {text,id,limit}=latest;
 const raw=text.normalize('NFKC').trim().replace(/[。、！？!?]+$/g,'');
 const ja=/[ぁ-ヿ㐀-鿿々]/.test(raw);
 const q=ja?kana(raw).replace(/\s/g,''):jpSearch.plain(raw);
 if(!q){postMessage({id,loaded,total,count:0,rows:[]});return}
 const reading=ja?q:jpSearch.reading(raw);
 const forms=new Map();
 if(reading)for(const [tag,end,suffix,label] of rules){
  if(!reading.endsWith(suffix))continue;
  const root=reading.slice(0,-suffix.length)+end;
  if(!forms.has(root))forms.set(root,[]);
  forms.get(root).push([tag,label]);
 }
 const hits=[];
 for(const d of db){
  const [w,k,pos,rank,g,k1,k2,pt]=d;
  let score=0,note='';
  if(reading){
   if(k1===reading)score=100;
   else if(k2===reading)score=100;
   else{
    const opts=forms.get(k1)||forms.get(k2);
    const form=opts?.find(([tag])=>(' '+pos+' ').includes(' '+tag+' '));
    if(form){score=91;note=form[1]}
    else if(latest.phrase&&reading.startsWith(k1)&&k1.length>0){score=71+Math.min(18,k1.length);note='início do trecho'}
    else if(k1.startsWith(reading)||k2.startsWith(reading))score=70;
    else if(ja&&(k1.includes(q)||k2.includes(q)))score=40;
   }
  }
  if(!ja&&pt.includes(q)){
   const idx=pt.indexOf(q);
   const readingScore=score;
   // Uma tradução com sinônimos também pode corresponder ao termo inteiro.
   if(pt===q||(pt.startsWith(q+' ou ')||pt.startsWith(q+' • ')||pt.startsWith(q+', ')))score=100;
   else if(idx===0)score=/[ ,•.]/.test(pt[q.length])?93:78;
   else if(pt.includes('• '+q)||pt.includes(', '+q))score=72;
   else if(idx>0)score=pt.includes(' '+q)?55:33;
   if(score===100&&beginnerForms.has(w))score++;
   if(score>readingScore)note='';
   score=Math.max(score,readingScore);
  }
  if(locale==='zh'&&ja&&pt.includes(q)){
   score=Math.max(score,pt===q?100:pt.startsWith(q)?92:52);
  }
  if(locale==='en'&&(pt==='to '+q||pt.startsWith('to '+q+' • ')||pt.startsWith(q+' (')))score=Math.max(score,beginnerForms.has(w)?101:99);
  if(score)hits.push([score*10000+rank-Math.min(w.length,20)*3,d,note]);
 }
 hits.sort((a,b)=>b[0]-a[0]);
 postMessage({id,loaded,total,count:hits.length,rows:hits.slice(0,limit).map(([,d,n])=>[...d.slice(0,5),n])});
}
onmessage=e=>{latest=e.data;query()};
async function get(file){
 const response=await fetch('./dados/'+file);
 if(!response.ok)throw Error('arquivo indisponível');
 const bytes=new Uint8Array(await response.arrayBuffer());
 const raw=bytes[0]===31?new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))):new Response(bytes);
 for(const row of await raw.json()){
  const [w,k,,,g]=row;
  row.push(kana(w),kana(k),latin(g));db.push(row);
 }
 loaded++;
 if(loaded===1||loaded===total||loaded%5===0)query();
}
(async()=>{
 const index=await (await fetch('./dados/lexico'+(locale==='pt'?'':'-'+locale)+'.json')).json();total=index.files.length;
 const queue=index.files.slice();
 await get(queue.shift());
 async function load(){while(queue.length)await get(queue.shift())}
 await Promise.all([load(),load(),load()]);
})().catch(()=>postMessage({error:true}));
