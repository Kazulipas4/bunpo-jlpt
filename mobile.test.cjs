"use strict";
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const css=fs.readFileSync('mobile.css','utf8');
assert.match(html,/<meta name="viewport" content="width=device-width, initial-scale=1">/);
assert.match(html,/aria-controls="siteSections"/);
assert.match(css,/@media\(max-width:1100px\)/);
assert.match(css,/touch-action:none/);
function element(){
 const events={},attrs={},classes=new Set();
 return {events,attrs,classes,hidden:true,textContent:'',
  classList:{add:c=>classes.add(c),contains:c=>classes.has(c),toggle:(c,v)=>v?classes.add(c):classes.delete(c)},
  addEventListener:(n,f)=>events[n]=f,setAttribute:(n,v)=>attrs[n]=v,
  contains:()=>false,focus(){this.focused=true}};
}
const bar=element(),toggle=element(),current=element(),label=element(),nav=element(),doc=element(),media=element();
let active={cloneNode:()=>({textContent:'Kana',querySelectorAll:()=>[]})};
nav.querySelector=()=>active;
doc.querySelector=()=>bar;
doc.getElementById=id=>({mobileSections:toggle,siteSections:nav,mobileCurrent:current,mobileSectionLabel:label})[id];
media.matches=true;
let observe;
vm.runInNewContext(fs.readFileSync('mobile.js','utf8'),{
 document:doc,uiLang:'pt',matchMedia:()=>media,
 MutationObserver:class{constructor(fn){observe=fn}observe(){}}
});
assert.equal(current.textContent,'Kana');
assert.equal(label.textContent,'Seções');
assert.equal(toggle.hidden,false);
toggle.events.click();
assert.equal(toggle.attrs['aria-expanded'],'true');
nav.events.click({target:{closest:()=>true}});
assert.equal(toggle.attrs['aria-expanded'],'false');
toggle.events.click();
doc.events.keydown({key:'Escape'});
assert.equal(toggle.focused,true);
assert.equal(toggle.attrs['aria-expanded'],'false');
toggle.events.click();
media.events.change();
assert.equal(toggle.attrs['aria-expanded'],'false');
active=null;observe();
assert.equal(current.textContent,'');
console.log('Navegação móvel OK');
