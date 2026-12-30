"use strict";
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const context={window:{},uiLang:'pt',document:{},Map,WeakMap,Set};
vm.runInNewContext(fs.readFileSync('pitch.js','utf8'),context);
const {pattern,morae,type}=context.window.pitchAccent;
assert.deepEqual(Array.from(morae('きょう')),['きょ','う']);
assert.deepEqual(Array.from(morae('がっこう')),['が','っ','こ','う']);
assert.deepEqual([0,1,2,3].map(i=>pattern(4,2,i)),[0,1,0,0]);
assert.deepEqual([0,1,2].map(i=>pattern(3,0,i)),[0,1,1]);
assert.equal(type(3,3),'Final');
const samples=new Map();
let count=0;
for(let i=0;i<16;i++){
 const data=fs.readFileSync('dados/pitch/'+i.toString(16)+'.tsv','utf8');
 for(const line of data.trimEnd().split('\n')){
  const [w,r,a]=line.split('\t');
  assert.equal(w.codePointAt(0)%16,i);
  assert.match(r,/^[ぁ-ゖー]+$/);
  assert.match(a,/^\d+(,\d+)*$/);
  for(const n of a.split(',').map(Number))assert.ok(n<=morae(r).length);
  if(['橋','箸','端','雨','飴','猫'].includes(w))samples.set(w+'\t'+r,a);
  count++;
 }
}
assert.ok(count>100000);
for(const [key,accent] of [['橋\tはし','2'],['箸\tはし','1'],['端\tはし','0'],['雨\tあめ','1'],['飴\tあめ','0'],['猫\tねこ','1']])assert.equal(samples.get(key),accent,key);
console.log('Acentos tonais e leituras OK:',count);
