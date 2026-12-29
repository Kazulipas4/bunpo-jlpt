import {readFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
const root=new URL('./',import.meta.url);
const read=file=>readFileSync(new URL(file,root),'utf8');
const data=JSON.parse(read('aulas.js').replace(/^const aulas = /,'').replace(/;\s*$/,''));
const clean=s=>s.replace(/[、。？！「」『』…・！？，\s]/g,'');
const ids=new Set(),terms=new Set(),examples=new Set(),counts={};
let parts=0;
for(const lesson of data){
 const {id,level,term,romaji,meaning,pattern,note}=lesson;
 assert.ok([id,level,term,romaji,meaning,pattern,note].every(s=>s?.trim()),term);
 assert.match(id,/^n[2-5]-\d+$/);assert.equal(id[1],level);
 assert(!ids.has(id)&&!terms.has(term),term);
 ids.add(id);terms.add(term);counts[level]=(counts[level]||0)+1;
 assert(lesson.examples.length>0);
 for(const [jp,kana,pt,chunks] of lesson.examples){
  assert(jp&&kana&&pt&&chunks.length>=3,term);
  assert(!examples.has(jp),jp);examples.add(jp);
  assert(!/\p{Script=Han}/u.test(kana),kana);
  assert(chunks.every(c=>c.length===2&&c.every(s=>s.trim())),jp);
  assert.equal(clean(chunks.map(c=>c[0]).join('')),clean(jp));
  parts+=chunks.length;
 }
}
for(const l of '5432')assert(counts[l]>0);
const html=read('index.html');
for(const [,link] of html.matchAll(/(?:src|href)="([^"]+)"/g)){
 if(!link.startsWith('#')&&link!=='./') assert(readFileSync(new URL(link,root)).length>0);
}
console.log({counts,lessons:ids.size,examples:examples.size,parts});
