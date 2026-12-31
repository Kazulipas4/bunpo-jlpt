"use strict";
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {webcrypto}=require('node:crypto');
// Simulates MQTT subscriptions and publications without an external broker.
function fixture(){
 const clients=new Set();
 class Socket{
  static OPEN=1;
  constructor(){this.readyState=0;this.bufferedAmount=0;clients.add(this);queueMicrotask(()=>{if(this.readyState===0){this.readyState=1;this.onopen?.()}})}
  deliver(bytes){queueMicrotask(()=>{if(this.readyState===1)this.onmessage?.({data:Uint8Array.from(bytes).buffer})})}
  send(raw){
   const data=Uint8Array.from(raw),type=data[0];let p=1;
   while(data[p++]&128){}
   if(type===16)this.deliver([32,2,0,0]);
   if(type===130){
    const n=(data[p+2]<<8)|data[p+3];this.topic=String.fromCharCode(...data.slice(p+4,p+4+n));
    this.deliver([144,3,0,1,0]);
   }
   if(type===48){
    const n=(data[p]<<8)|data[p+1],topic=String.fromCharCode(...data.slice(p+2,p+2+n));
    for(const c of clients)if(c.topic===topic)c.deliver(data);
   }
   if(type===192)this.deliver([208,0]);
  }
  close(){if(this.readyState===3)return;this.readyState=3;clients.delete(this);this.onclose?.()}
 }
 const ctx={crypto:webcrypto,TextEncoder,TextDecoder,Uint8Array,ArrayBuffer,WebSocket:Socket,
  setTimeout,clearTimeout,setInterval,clearInterval,atob,Date,AbortController};
 vm.createContext(ctx);
 const room=vm.runInContext(fs.readFileSync(__dirname+'/vivo.js','utf8')+';liveRoom',ctx);
 return {room,clients};
}
test('código normaliza e resolve o convite cifrado pelo relay',async()=>{
 const {room,clients}=fixture();
 const link=room.make({level:5,mode:'r',count:10,seconds:10});
 let ready;
 const online=new Promise(resolve=>{ready=resolve});
 const host=await room.advertise(link,code=>{if(code)ready(code)});
 try{
  const code=await online;
  assert.equal(code.length,16);
  const formatted=code.match(/.{4}/g).join('-').toLowerCase();
  assert.equal(room.normalizeCode(formatted),code);
  assert.equal(await room.resolveCode(formatted),link);
 }finally{host.close()}
 assert.equal(clients.size,0);
});
test('rejeita código inválido e cancela a busca',async()=>{
 const {room,clients}=fixture();
 assert.equal(room.normalizeCode('abc'), '');
 await assert.rejects(room.resolveCode('abc'));
 const abort=new AbortController();abort.abort();
 await assert.rejects(room.resolveCode('ABCD-EFGH-JKLM-NPQR',abort.signal));
 assert.equal(clients.size,0);
});
