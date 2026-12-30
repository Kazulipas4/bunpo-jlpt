"use strict";
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {webcrypto}=require('node:crypto');
const local=new Map(),records=new Map();
const indexedDB={open(){const r={};queueMicrotask(()=>{
 r.result={createObjectStore(){},close(){},transaction(){
  const tx={objectStore(){return {
   get(k){const q={};queueMicrotask(()=>{q.result=structuredClone(records.get(k));q.onsuccess?.();queueMicrotask(()=>tx.oncomplete?.())});return q},
   put(v,k){records.set(k,structuredClone(v));queueMicrotask(()=>tx.oncomplete?.())},
   delete(k){records.delete(k);queueMicrotask(()=>tx.oncomplete?.())}
  }}};return tx
 }};r.onupgradeneeded?.();r.onsuccess?.()
 });return r}};
const source=fs.readFileSync(path.join(__dirname,'anki-vault.js'),'utf8')+'\nankiVault';
function tab(){return vm.runInNewContext(source,{crypto:webcrypto,TextEncoder,TextDecoder,Uint8Array,indexedDB,
 localStorage:{getItem:k=>local.get(k)??null,setItem:(k,v)=>local.set(k,v),removeItem:k=>local.delete(k)}})}
(async()=>{
 const first=tab();assert.equal(await first.load(),null);
 await first.save('test-only-key');
 const record=records.get('connection');assert.equal(record.key.extractable,false);
 assert(!JSON.stringify(record).includes('test-only-key'));
 const reload=tab();assert.equal((await reload.load()).apiKey,'test-only-key');
 await reload.clear();assert.equal(await tab().load(),null);assert.equal(records.size,0);
 await first.save('');assert.equal((await tab().load()).apiKey,'');await first.clear();
 console.log('Conexão Anki lembrada e removida com segurança local OK');
})().catch(e=>{console.error(e);process.exitCode=1});
