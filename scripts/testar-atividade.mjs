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
async function waitForDriver(){
 for(let i=0;i<100;i++){
  if(driver.exitCode!==null)throw Error('ChromeDriver exited with code '+driver.exitCode);
  try{
   if((await request('/status',undefined,'GET')).ready)return;
  }catch(error){
   if(error.cause?.code!=='ECONNREFUSED')throw error;
  }
  await sleep(200);
 }
 throw Error('ChromeDriver was not ready within 20 seconds');
}
try{
 await waitForDriver();
 id=(await request('/session',{capabilities:{alwaysMatch:{browserName:'chrome','goog:chromeOptions':{args:['--headless=new','--autoplay-policy=no-user-gesture-required','--disable-dev-shm-usage']}}}})).sessionId;
 for(const [width,lang] of [[390,'pt'],[1366,'en'],[340,'zh']]){
  await call('/goog/cdp/execute',{cmd:'Emulation.setDeviceMetricsOverride',params:{width,height:844,mobile:width<600,deviceScaleFactor:1}});
  await call('/url',{url:'http://127.0.0.1:8732/?lang='+lang+'#kana'});
  await until('return document.querySelector(".kaTests .primary")');
  assert.equal(await run('return document.querySelector("#listen,script[src*=escuta]")'),null);
  await run('document.querySelector(".kaTests .primary").click()');
  await until('return document.querySelectorAll(".kaOption").length===4');
  await run('const b=document.querySelector(".kaOption");b.click();b.click()');
  assert.equal(await run('return document.querySelectorAll(".kaOption:disabled").length'),4);
  await run('document.querySelector("#progress").click()');
  await until('return document.querySelector(".acMetrics strong")');
  const expected=['pt','en','zh'].indexOf(lang)+1;
  assert.equal(await run('return document.querySelector(".acMetrics strong").textContent'),String(expected));
  assert.equal(await run('return document.querySelectorAll(".activity .pmAction").length'),0);
  for(const [index,days] of [7,30,90].entries()){
   await run('document.querySelectorAll(".acTab")[arguments[0]].click()',index);
   assert.equal(await run('return document.querySelectorAll(".acDay").length'),days);
   assert.equal(await run('return document.documentElement.scrollWidth<=innerWidth'),true,'progress overflow '+width);
  }
  await call('/refresh',{});
  await until('return document.querySelector(".acMetrics strong")');
  assert.equal(await run('return document.querySelector(".acMetrics strong").textContent'),String(expected));
  console.log(lang,width,'px · navegação, kana, estatísticas e histórico OK');
 }
}finally{
 if(id)await request('/session/'+id,undefined,'DELETE').catch(()=>{});
 driver.kill();http.kill();
}
