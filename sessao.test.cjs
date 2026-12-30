const vm=require('node:vm'),assert=require('node:assert/strict'),{webcrypto}=require('node:crypto'),fs=require('node:fs');
const mem=new Map(),dbData=new Map();let created=false;
const idb={open(){
 const request={};queueMicrotask(()=>{
  request.result={createObjectStore(){created=true},close(){},transaction(){
   const tx={objectStore(){return {
    get(k){const r={};queueMicrotask(()=>{r.result=structuredClone(dbData.get(k));r.onsuccess?.();queueMicrotask(()=>tx.oncomplete?.())});return r},
    put(v,k){dbData.set(k,structuredClone(v));queueMicrotask(()=>tx.oncomplete?.())},
    delete(k){dbData.delete(k)}
   }} };return tx
  }};
  if(!created)request.onupgradeneeded?.();request.onsuccess?.()
 });return request
}};
const source=fs.readFileSync(require('node:path').join(__dirname,'perfil.js'),'utf8')+'\nprofiles';
function tab(){return vm.runInContext(source,vm.createContext({crypto:webcrypto,TextEncoder,TextDecoder,btoa,atob,indexedDB:idb,navigator:{},localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)}}))}
(async()=>{
const p=tab(),pwd=webcrypto.randomUUID();
await p.create('testuser',pwd,{name:'花子',level:'5',bio:'',photo:''});
p.setItem('bunpo.recent','n5-1');await p.update({bio:'test'});
assert.equal(dbData.get('current').key.extractable,false);
const reload=tab();assert.equal(await reload.restore(),true);
assert.equal(reload.current.name,'花子');assert.equal(reload.getItem('bunpo.recent'),'n5-1');
await reload.logout();assert.equal(dbData.size,0);
const after=tab();assert.equal(await after.restore(),false);
await after.login('testuser',pwd);assert(after.current);
await after.deleteAccount(pwd);assert.equal(await tab().restore(),false);
console.log('Sessão persistente, restauração, saída e exclusão OK');
})().catch(e=>{console.error(e);process.exitCode=1});
