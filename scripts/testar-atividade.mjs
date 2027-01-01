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
 await call('/url',{url:'http://127.0.0.1:8732/?lang=pt'});
 await until('return document.querySelector("[data-open]")');
 const click=selector=>run('document.querySelector(arguments[0]).click()',selector);
 await run('const q=document.querySelector("#query");q.value="entrar na chamada";q.dispatchEvent(new Event("input",{bubbles:true}))');
 await click('[data-open="n5-73"]');
 assert.deepEqual(await run('return [...document.querySelectorAll(".examplePanel .talkLine .sentence")].map(t=>t.textContent)'),['通話に入る？','マイクをつないでからにしよう。']);
 await click('#close');
 await run('const q=document.querySelector("#query");q.value="昼まで寝るよ";q.dispatchEvent(new Event("input",{bubbles:true}))');
 await click('[data-open="n5-1"]');
 assert.equal(await run('return document.querySelectorAll(".examplePanel .talkLine").length'),2);
 assert.equal(await run('return document.querySelector(".talkLine .sentence").textContent'),'今日は休み？');
 await click('.talkHead button:last-child');
 assert.equal(await run('return document.querySelector(".talkLine .sentence").textContent'),'今日は仕事？');
 await click('.examplePanel .primary');
 await until('return document.querySelector(".talkDraft")');
 assert.equal(await run('return document.querySelectorAll(".talkLine").length'),1);
 await click('#body .actions .primary');
 assert.equal(await run('return document.querySelectorAll(".talkLine").length'),2);
 assert.equal(await run('return document.querySelector("#dialog").scrollWidth<=document.querySelector("#dialog").clientWidth'),true);
 await click('#body .actions .primary');
 assert.equal(await run('return document.querySelectorAll(".talkLine").length'),1);
 await click('#close');
 await click('#practice');
 await run('document.querySelector("#group").value="2";document.querySelector("#exampleType").value="ask"');
 await click('#body .actions .primary');
 assert.match(await run('return document.querySelector("#meta").textContent'),/N2/);
 assert.match(await run('return document.querySelector(".talkLine").textContent'),/Resposta de B/);
 await click('#body .actions .primary');
 const sentence=await run('return document.querySelectorAll(".talkLine .sentence")[1].textContent');
 await run('document.querySelectorAll(".talkLine .btn")[1].click()');
 await until('return document.querySelector(".wordEntry")');
 assert.equal(await run('return document.querySelector(".wordEntry").value'),sentence);
 console.log('Dia a dia · busca, aula, resposta, pergunta e cartão OK');
 // Exercite eventos de toque reais no quadro em largura de celular.
 await run('window.bunpo.write("一")');
 await until('return document.querySelector(".inkPractice canvas") && document.querySelector(".inkSeal")?.textContent==="一"');
 const cdp=(cmd,params)=>call('/goog/cdp/execute',{cmd,params});
 await cdp('Emulation.setTouchEmulationEnabled',{enabled:true});
 async function swipe(points){
  await run('document.querySelector(".inkPractice canvas").scrollIntoView({block:"center",behavior:"instant"})');
  const rect=await run('const r=document.querySelector(".inkPractice canvas").getBoundingClientRect();return [r.left,r.top,r.width,r.height]');
  for(const [i,[x,y]] of points.entries()){
   const point={x:rect[0]+x*rect[2]/109,y:rect[1]+y*rect[3]/109,id:1};
   await cdp('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[point]});
  }
  await cdp('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 }
 const horizontal=[[12,54],[26,54],[45,53],[65,51],[82,50],[97,50]];
 await swipe([...horizontal].reverse());
 assert.equal(await run('return document.querySelector(".inkMessage").dataset.kind'),'retry');
 await swipe(horizontal);
 await until('return !document.querySelector(".inkResult").hidden');
 await click('.inkTools button:first-child');
 assert.equal(await run('return document.querySelector(".inkResult").hidden'),true);
 await click('.inkTools button:nth-child(2)');
 assert.equal(await run('return document.querySelector(".inkResult").hidden'),false);
 await click('.inkModes button:nth-child(2)');
 await swipe(horizontal);
 await until('return !document.querySelector(".inkResult").hidden');
 await click('.inkModes button:last-child');
 await swipe([[15,46],[52,45],[94,44]]);
 await swipe([[52,11],[52,48],[52,94]]);
 await until('return [...document.querySelectorAll(".inkCandidates button")].some(b=>b.textContent==="十")');
 assert.equal(await run('return document.querySelector(".inkPractice").scrollWidth<=document.querySelector(".inkPractice").clientWidth'),true);
 await run('[...document.querySelectorAll(".inkCandidates button")].find(b=>b.textContent==="十").click()');
 await until('return document.querySelector("#hits") && document.querySelector("#query").value==="十"');
 console.log('Escrita · toque, sentido, desfazer, refazer, memória, sugestões e dicionário OK');
}finally{
 if(id)await request('/session/'+id,undefined,'DELETE').catch(()=>{});
 driver.kill();http.kill();
}
