// Uses the runner's own Chrome and ChromeDriver. No remote accounts or services.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {setTimeout as sleep} from 'node:timers/promises';
const http=spawn('python3',['-m','http.server','8732','--bind','127.0.0.1']);
const driver=spawn('chromedriver',['--port=9526'],{stdio:'inherit'});
let id;
async function request(path,data,method='POST'){
 const res=await fetch('http://127.0.0.1:9526'+path,{method,headers:{'content-type':'application/json'},body:data?JSON.stringify(data):undefined});
 const {value}=await res.json();
 if(!res.ok)throw Error(value.message);
 return value;
}
const call=(path,data)=>request('/session/'+id+path,data);
const run=(script,...args)=>call('/execute/sync',{script,args});
const until=async script=>{
 for(let i=0;i<60;i++){if(await run(script))return;await sleep(125)}
 throw Error(script+' failed. '+await run('return document.body.innerText.slice(0,550)'));
};
try{
 await sleep(1200);
 id=(await request('/session',{capabilities:{alwaysMatch:{browserName:'chrome','goog:chromeOptions':{args:['--headless=new','--autoplay-policy=no-user-gesture-required','--disable-dev-shm-usage']}}}})).sessionId;
 for(const [width,lang] of [[390,'pt'],[1366,'en'],[340,'zh']]){
  await call('/goog/cdp/execute',{cmd:'Emulation.setDeviceMetricsOverride',params:{width,height:844,mobile:width<600,deviceScaleFactor:1}});
  await call('/url',{url:'http://127.0.0.1:8732/?lang='+lang+'#escuta'});
  await until('return document.querySelectorAll(".lsItem").length===8');
  assert.equal(await run('return document.documentElement.scrollWidth<=innerWidth'),true,'overflow '+width);
  for(let i=0;i<8;i++){
   await run('document.querySelectorAll(".lsItem")[arguments[0]].click()',i);
   await until('return document.querySelector("audio").duration>5');
   if(i===0){
    await run('document.querySelector(".lsChip").click();document.querySelector(".lsBody details").open=true;document.querySelector(".lsPlay").click()');
    await until('const a=document.querySelector("audio");return a.playbackRate===0.75&&a.currentTime>0.35&&!a.paused');
    await until('const a=document.querySelector("audio");return a.paused&&a.currentTime<2.3');
   }
   await run('const b=document.querySelector(".lsAnswer");b.click();b.click()');
   assert.equal(await run('return document.querySelectorAll(".lsAnswer:disabled").length'),3);
  }
  await run('document.querySelector("#progress").click()');
  await until('return document.querySelector(".acMetrics strong")');
  assert.equal(await run('return document.querySelector(".acMetrics strong").textContent'),String(8*(['pt','en','zh'].indexOf(lang)+1)));
  await run('document.querySelectorAll(".acTab")[2].click()');
  assert.equal(await run('return document.querySelectorAll(".acDay").length'),90);
  assert.equal(await run('return document.documentElement.scrollWidth<=innerWidth'),true,'progress overflow '+width);
  await call('/refresh',{});
  await until('return Number(document.querySelector(".acMetrics strong")?.textContent)>=8');
  console.log(lang,width,'px · reprodução, revisão, respostas, histórico e largura OK');
 }
}finally{
 if(id)await request('/session/'+id,undefined,'DELETE').catch(()=>{});
 driver.kill();http.kill();
}
