'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=__dirname;
const ctx=vm.createContext({
 window:{bunpo:{el(){},button(){},jp(){},icon(){}}},
 document:{getElementById(){return {textContent:''}}},
 uiLang:'pt',bilingual:(_en,_zh)=>_en,L10n:s=>s,
 fetch:async url=>({ok:true,json:async()=>JSON.parse(fs.readFileSync(path.join(root,url.split('?')[0]),'utf8'))})
});
for(const file of ['pesquisa.js','kanjis.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx);
(async()=>{
 const lib=vm.runInContext('kanjiLibrary',ctx),all=await lib.load();
 assert.equal(all.length,2218);
 for(const [level,count] of [[5,80],[4,166],[3,370],[2,370],[1,1232]])assert.equal(lib.matches('',level).length,count);
 assert.equal(lib.matches('N1').length,1232);
 assert.equal(lib.matches('JLPT N4').length,166);
 for(const q of ['水','みず','mizu','água'])assert.ok(lib.matches(q).some(x=>x.c==='水'),q);
 assert.ok(lib.matches('刀',1).some(x=>x.c==='刀'));
 assert.ok(lib.matches('sword',1).some(x=>x.c==='刀'));
 assert.equal(lib.matches('zzzz-no-match').length,0);
 const n1=JSON.parse(fs.readFileSync(path.join(root,'dados/jlpt-n1.json'),'utf8'));
 const paths=Object.assign({},...[0,1,2,3].map(i=>JSON.parse(fs.readFileSync(path.join(root,'dados/kanji-n1-'+i+'.json'),'utf8'))));
 for(const c of Object.keys(n1)){
  const p=paths[c];assert.ok(Array.isArray(p)&&p.length>0,c);
  assert.ok(p.every(d=>d.length<=4000&&/^[mMlLcCqQsShHvVzZaAtT0-9.,+\s-]+$/.test(d)),c);
 }
 console.log('Busca N1–N5 e modelos de escrita verificados.');
})().catch(e=>{console.error(e);process.exitCode=1});

// Exercícios determinísticos em modelos locais com velocidades e ruídos diferentes.
function testWriting(){
 const {sources,curvePoints,descriptor,rank}=require('./reconhecer.js');
 const data=Object.assign({},...sources.map(s=>require('./dados/'+s.split('?')[0])));
 const models=new Map(Object.entries(data).map(([c,paths])=>[c,descriptor(paths.map(curvePoints))]));
 assert.equal(models.size,2369);
 for(const [c,m] of models)assert(m?.pixels.length,c);
 const check=vm.runInContext(fs.readFileSync(path.join(root,'escrita.js'),'utf8')+'\ncheckStroke',ctx);
 let seed=64;
 const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647-.5};
 function model(points){
  const d=[0];
  points.slice(1).forEach(([x,y],i)=>d.push(d[i]+Math.hypot(x-points[i][0],y-points[i][1])));
  return {getTotalLength:()=>d.at(-1),getPointAtLength(v){
   let i=1;while(i<d.length-1&&d[i]<v)i++;
   const f=(v-d[i-1])/(d[i]-d[i-1]||1);
   const [x,y]=points[i].map((k,j)=>k*f+points[i-1][j]*(1-f));
   return {x,y};
  }};
 }
 function sample(l,n,noise=0){
  return Array.from({length:n+1},(_,i)=>{
   const {x,y}=l.getPointAtLength(l.getTotalLength()*i/n);
   return [x+noise*rand(),y+noise*rand()];
  });
 }
 const strokes=Object.values(data).flat().filter((_,i)=>i%16===0).map(curvePoints).map(model);
 const accepted=(pts,l,p)=>typeof check(pts,l,p)==='number';
 for(const l of strokes){
  const pts=sample(l,60);
  assert(accepted(pts,l));
  assert(!accepted(pts.slice(0,21),l));
  assert(!accepted(pts.map(([x,y])=>[x+15,y+12]),l));
  assert(!accepted(pts.reverse(),l));
 }
 const noisy=strokes.filter(l=>accepted(sample(l,82,1.3),l)).length;
 assert(noisy>=.98*strokes.length);
 const line=model([[10,50],[99,50]]);
 assert(!accepted([[10,50]],line));
 assert(!accepted([[10,50],[55,85],[99,50]],line));
 assert(accepted([[10,60],[99,60]],line,0));
 assert(!accepted([[10,60],[99,60]],line,2));
 assert.deepEqual(rank([[[1,1]]],models),[]);
 assert(rank([[[15,46],[52,45],[94,44]],[[52,11],[52,48],[52,94]]],models).includes('十'));
 for(const c of '木日水あぬカシツ駅語'){
  const paths=data[c].map(curvePoints).map(line=>line.map(([x,y])=>[x*.84+4+rand(),y*.86+3+rand()]));
  assert(rank(paths,models).includes(c),c);
 }
 console.log('Escrita · '+noisy+'/'+strokes.length+' traços com ruído, sentido, tamanho, posição e '+models.size+' modelos OK');
}
testWriting();
