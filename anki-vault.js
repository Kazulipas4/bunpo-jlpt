"use strict";
// Remember the user's explicit Anki connection preference in this browser.
const ankiVault=(()=>{
 const marker='bunpo.anki.remember.v1',enc=new TextEncoder(),dec=new TextDecoder();
 const enabled=()=>{try{return localStorage.getItem(marker)==='1'}catch{return false}};
 function open(){
  return new Promise((resolve,reject)=>{
   const r=indexedDB.open('bunpo.anki.vault.v1',1);
   r.onupgradeneeded=()=>r.result.createObjectStore('vault');
   r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('blocked'));
  });
 }
 async function record(action,value){
  const db=await open();
  try{return await new Promise((resolve,reject)=>{
   const tx=db.transaction('vault',action==='get'?'readonly':'readwrite'),store=tx.objectStore('vault');
   let result;
   if(action==='get'){const r=store.get('connection');r.onsuccess=()=>{result=r.result}}
   else if(action==='put')store.put(value,'connection');
   else store.delete('connection');
   tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('aborted'));
  })}finally{db.close()}
 }
 async function save(apiKey){
  if(typeof apiKey!=='string'||apiKey.length>256)throw Error('invalid');
  const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const box=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(apiKey));
  await record('put',{key,iv,box});
  localStorage.setItem(marker,'1');
 }
 async function load(){
  if(!enabled())return null;
  try{
   const item=await record('get');
   if(!item||item.key?.algorithm?.name!=='AES-GCM'||item.iv?.byteLength!==12||item.box?.byteLength>1024)return null;
   const apiKey=dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:item.iv},item.key,item.box));
   return enabled()&&apiKey.length<=256?{apiKey}:null;
  }catch{return null}
 }
 async function clear(){
  try{localStorage.removeItem(marker)}catch{}
  try{await record('delete')}catch{}
 }
 return {enabled,save,load,clear,marker};
})();
