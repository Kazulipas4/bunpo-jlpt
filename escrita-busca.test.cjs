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
