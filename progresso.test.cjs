'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const crypto=require('node:crypto');
const vm=require('node:vm');
const path=require('node:path');
const {percent}=require('./progresso.js');
assert.equal(percent(0,0),0);
assert.equal(percent(1,4),25);
assert.equal(percent(500,100),100);
assert.equal(percent(-1,10),0);
class Element{
 constructor(tag){this.tag=tag;this.className='';this.children=[];this.attrs={};this.style={setProperty(){}};this.isConnected=true;this.listeners={};this.textContent=''}
 append(...els){this.children.push(...els)}
 replaceChildren(...els){this.children=els}
 setAttribute(k,v){this.attrs[k]=v}
 addEventListener(k,v){this.listeners[k]=v}
 removeEventListener(k){delete this.listeners[k]}
 scrollIntoView(){}
 querySelector(){return null}
}
const dialog=new Element('dialog'),studio=new Element('section'),events={};
const storage={'bunpo.jlpt.v1':JSON.stringify({done:['n5-1','unknown']}),'bunpo.escrita.v1':JSON.stringify({'水':{best:92}})};
const context={
 window:{bunpo:{},addEventListener(k,v){events[k]=v},removeEventListener(k){delete events[k]}},
 document:{createElement:tag=>new Element(tag),getElementById:()=>dialog},
 profiles:{getItem:k=>storage[k]||null},uiLang:'pt',bilingual:()=>'',matchMedia:()=>({matches:false}),
 aulas:[{id:'n5-1',level:'5',term:'は',romaji:'wa',meaning:'tópico'},{id:'n4-1',level:'4',term:'て',romaji:'te',meaning:'forma'}],
 kanjiLibrary:{load:()=>Promise.resolve([{c:'水',level:5,gloss:'água'}])}
};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'progresso.js'),'utf8'),context);
const stop=context.window.mountProgress(studio);
const root=studio.children[0],hero=root.children[0],stats=root.children[1],map=root.children[2],detail=root.children[3];
assert.equal(hero.children[1].children[0].children[0].textContent,'50%');
assert.equal(stats.children[0].children[0].textContent,'1/2');
const nodes=map.children[2].children;
assert.equal(nodes.length,8);
nodes[0].onclick();
assert.equal(detail.children[1].children.length,4);
const controls=detail.children[2],search=controls.children[0],filter=controls.children[1];
filter.value='new';filter.onchange();
assert.equal(detail.children[4].children.length,1);
search.value='missing';search.oninput();
assert.equal(detail.children[4].children.length,1);
assert.equal(detail.children[4].children[0].className,'pmEmpty');
detail.children[4].children[0].children[1].onclick();
assert.equal(detail.children[2].children[1].value,'all');
stop();assert.equal(Object.keys(events).length,0);
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
for(const file of ['progresso.js','progresso.css','estudo.js','kana.js']){
 const digest='sha256-'+crypto.createHash('sha256').update(fs.readFileSync(path.join(__dirname,file))).digest('base64');
 assert.ok(html.includes('integrity="'+digest+'"'),file+' SRI');
 if(file.endsWith('.js'))assert.ok(html.includes("'"+digest+"'"),file+' CSP');
}
console.log('Mapa de progresso, filtros, limpeza e integridade verificados.');
