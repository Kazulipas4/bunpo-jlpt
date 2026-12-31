"use strict";
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
class Element{
 constructor(tag,cls='',text=''){this.tagName=tag.toUpperCase();this.className=cls;this._text=text;this.children=[];this.attrs={};this.dataset={};this.classList={add:()=>{},toggle:()=>{}}}
 append(...nodes){for(const n of nodes){n.parent=this;this.children.push(n)}}
 replaceChildren(...nodes){this.children=[];this.append(...nodes)}
 replaceWith(n){const p=this.parent;if(!p)return;const i=p.children.indexOf(this);p.children[i]=n;n.parent=p;this.parent=null}
 querySelector(sel){return this.find(n=>n.tagName===sel.toUpperCase())||null}
 setAttribute(k,v){this.attrs[k]=v}
 get previousElementSibling(){return this.parent?.children[this.parent.children.indexOf(this)-1]}
 get lastChild(){return this.children.at(-1)}
 get firstChild(){return this.children[0]}
 get isConnected(){return this.root||!!this.parent?.isConnected}
 get textContent(){return this._text+this.children.map(x=>x.textContent).join('')}
 set textContent(s){this._text=s;this.children=[]}
 addEventListener(){} focus(){} scrollIntoView(){} setCustomValidity(){} reportValidity(){return true}
 click(){if(!this.disabled)this.action?.()}
 find(fn){if(fn(this))return this;for(const child of this.children){const hit=child.find(fn);if(hit)return hit}}
}
function fixture(){
 const root=new Element('div');root.root=true;
 let now=0,callback;
 const el=(tag,cls,text)=>new Element(tag,cls,text);
 const button=(label,action,cls)=>{const b=el('button',cls,label);b.action=action;return b};
 const entries=Array.from({length:25},(_,n)=>({c:String.fromCharCode(0x4e00+n),level:5,meaningsRaw:['p'+n,'e'+n,'z'+n],words:[['w'+n,'r'+n]],examples:[[String.fromCharCode(0x4e00+n),'かな'+n,'pt'+n,'en'+n,'zh'+n]]}));
 const ctx={AbortController,aulas:[],lessonsByLanguage:{},uiLang:'pt',profiles:{current:null,getItem:()=>'',setItem:()=>{}},
  window:{bunpo:{el,button,jp:el,icon:()=>el('span')},performance:{now:()=>now}},
  liveRoom:{parse:()=>null},kanjiLibrary:{load:async()=>entries},
  crypto:require('node:crypto').webcrypto,document:{addEventListener(){},removeEventListener(){},querySelector(){return null}},
  setInterval:fn=>{callback=fn;return 1},clearInterval:()=>{callback=null}};
 vm.createContext(ctx);vm.runInContext(fs.readFileSync(__dirname+'/duelo.js','utf8'),ctx);
 const close=ctx.mountDuel({studio:root,hash:'#duelo',open:()=>{}});
 const click=label=>{const b=root.find(n=>n.tagName==='BUTTON'&&n.textContent===label);assert.ok(b,label);b.click()};
 return {root,click,close,advance:ms=>{now+=ms;callback?.()}};
}
const settle=()=>new Promise(resolve=>setImmediate(resolve));
test('solo sem limite termina com resumo e permite voltar',async()=>{
 const f=fixture();
 f.click('Solo');f.click('5');f.click('Sem limite (solo)');f.click('Iniciar desafio solo');await settle();
 for(let n=0;n<5;n++){
  const choice=f.root.find(x=>x.className==='duChoice');assert.ok(choice);choice.click();
  f.click(n===4?'Ver resultado':'Próxima questão');
 }
 assert.match(f.root.textContent,/Desafio concluído/);
 assert.match(f.root.textContent,/Melhor sequência/);
 f.click('Nova partida');assert.match(f.root.textContent,/Criar desafio/);f.close();
});
test('tempo esgotado corrige sem criar convite',async()=>{
 const f=fixture();f.click('Solo');f.click('Iniciar desafio solo');await settle();
 f.advance(11000);assert.match(f.root.textContent,/Tempo esgotado/);
 f.click('Próxima questão');f.close();
});
