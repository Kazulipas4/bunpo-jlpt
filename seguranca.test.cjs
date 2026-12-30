"use strict";
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {webcrypto}=require('node:crypto');
const buses=new Map();
class Bus{
 constructor(topic){this.topic=topic;if(!buses.has(topic))buses.set(topic,new Set());buses.get(topic).add(this)}
 postMessage(data){for(const bus of buses.get(this.topic))if(bus!==this){bus.last=data;queueMicrotask(()=>bus.onmessage?.({data}))}}
 close(){buses.get(this.topic).delete(this)}
}
class Socket{constructor(){this.readyState=0}close(){this.readyState=3;this.onclose?.()}}
const ctx=vm.createContext({crypto:webcrypto,TextEncoder,TextDecoder,Uint8Array,ArrayBuffer,
 BroadcastChannel:Bus,WebSocket:Socket,setTimeout,clearTimeout,setInterval,clearInterval,Date});
const live=vm.runInContext(fs.readFileSync(path.join(__dirname,'vivo.js'),'utf8')+'\nliveRoom',ctx);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const hash=live.make({level:5,mode:'r',count:10,seconds:10}),room=live.parse(hash);
 assert(room);assert.equal(live.parse(hash+'x'),null);
 const received=[];
 const a=await live.channel(room,()=>{},()=>{});
 const b=await live.channel(room,m=>received.push(m),()=>{});
 try{
  await a.send({kind:'join',name:'花子',photo:'data:image/jpeg;base64,/9j/test'});
  for(let i=0;i<50&&!received.length;i++)await wait(10);
  assert.equal(received.length,1);assert.equal(received[0].name,'花子');
  const large='data:image/jpeg;base64,'+'A'.repeat(40000);
  await a.send({kind:'join',name:'花子',photo:large});
  for(let i=0;i<50&&received.length<2;i++)await wait(10);
  assert.equal(received[1].photo,large);assert.equal(received[0].photo,'data:image/jpeg;base64,/9j/test');
  const peers=[...buses.values()][0],receiver=[...peers].find(p=>p.last);
  receiver.onmessage({data:receiver.last});
  const bad=Uint8Array.from(receiver.last);bad[bad.length-1]^=1;
  receiver.onmessage({data:bad});
  await wait(100);assert.equal(received.length,2);
  for(let i=0;i<60;i++)await a.send({kind:'join',name:'花子'});
  await wait(100);assert(received.length<=33);
 }finally{a.close();b.close()}
 console.log('Criptografia, repetição e limite de mensagens OK');
})().catch(e=>{console.error(e);process.exitCode=1});
