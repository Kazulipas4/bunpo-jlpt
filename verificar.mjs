import {readFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
const root=new URL('./',import.meta.url);
const read=file=>readFileSync(new URL(file,root),'utf8');
const data=JSON.parse(read('aulas.js').replace(/^const aulas = /,'').replace(/;\s*$/,''));
const clean=s=>s.replace(/[、。？！「」『』…・！？，\s]/g,'');
const ids=new Set(),terms=new Set(),examples=new Set(),counts={};
let parts=0, annotated=0;
const extra={};
for(const l of '5432'){
 const raw=read('frases-n'+l+'.js');
 assert(raw.startsWith('const extras'+l+' = '));
 const set=JSON.parse(raw.split(' = ').slice(1).join(' = ').replace(/;\s*$/,''));
 for(const [k,v] of Object.entries(set)){
  assert.equal(k[1],l);
  assert.equal(v.length,2,k);
  assert(v.every(e=>e.length===5&&e[4]?.trim().length>=24&&e[3].length>=3),k);
  assert(v[0][0].length>=v[1][0].length&&v[0][0].length>=15,k+' '+v[0][0]);
  extra[k]=v;
 }
}
assert.equal(Object.keys(extra).length,data.length);
for(const lesson of data){
 const {id,level,term,romaji,meaning,pattern,note}=lesson;
 assert.ok([id,level,term,romaji,meaning,pattern,note].every(s=>s?.trim()),term);
 assert.match(id,/^n[2-5]-\d+$/);assert.equal(id[1],level);
 assert(!ids.has(id)&&!terms.has(term),term);
 ids.add(id);terms.add(term);counts[level]=(counts[level]||0)+1;
 assert(lesson.examples.length>0);
 assert(extra[id],id);
 assert(extra[id][0][0].length>lesson.examples[0][0].length,id);
 lesson.examples.push(...extra[id]);
 annotated+=extra[id].length;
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
 if(!link.startsWith('#')&&link!=='./') assert(readFileSync(new URL(link.split('?')[0],root)).length>0);
}
console.log({counts,lessons:ids.size,examples:examples.size,annotated,parts});

import {gunzipSync} from 'node:zlib';
const dictionary=JSON.parse(read('dados/lexico.json'));
const names=new Set(),readings=new Set();
for(const part of dictionary.files){
 const rows=JSON.parse(gunzipSync(readFileSync(new URL('dados/'+part,root))));
 for(const [word,kana,cls,rank,pt] of rows){
  assert(word.trim()&&pt.trim()&&typeof kana==='string'&&typeof cls==='string'&&Number.isFinite(rank));
  names.add(word);readings.add(word+'|'+kana);
 }
}
assert.equal(names.size,dictionary.headwords);
assert.equal(readings.size,dictionary.entries);
const paths=JSON.parse(read('dados/kanji.json'));
assert.equal(paths['日'].length,4);
for(const [kanji,strokes] of Object.entries(paths)){
 assert(strokes.length&&strokes.every(p=>/^[Mm]/.test(p)),kanji);
}
console.log({grafias:names.size,pares:readings.size,kanji:Object.keys(paths).length});

const chapters=JSON.parse(read('brasil.js').split('const historia = ')[1].replace(/;\s*$/,''));
assert.equal(chapters.length,10);
let lineCount=0;
for(const [period,chapter,jp,lines,phrase,note,source,link] of chapters){
 assert([period,chapter,jp,phrase,note,source].every(x=>x.trim()));
 assert.equal(new URL(link).protocol,'https:');
 assert(lines.length>=5);
 for(const [text,reading,translation] of lines){
  assert(text&&translation&&reading,chapter);
  assert.match(reading,/^[ぁ-ゖー「」、。・？]+$/u);
  assert.equal(text.replace(/[^。、？]/g,''),reading.replace(/[^。、？]/g,''));
  assert(!examples.has(text),text);examples.add(text);
  lineCount++;
 }
}
assert(!read('app.js').includes('.showModal('),'A camada modal impede o uso do Yomitan');
assert(html.includes('id="shade"')&&html.includes('id="brasil"'));
console.log({chapters:chapters.length,lines:lineCount});
