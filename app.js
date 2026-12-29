"use strict";
(() => {
const $ = id => document.getElementById(id);
const icons = {
 dictionary:'M4 5a2 2 0 0 1 2-2h13v18H6a2 2 0 0 1-2-2zM4 19q0-2 2-2h13M8 13l3-7 3 7m-5-2h4',
 pen:'M15 5l4 4M3 21l5-1L21 7a2 2 0 0 0 0-3l-1-1a2 2 0 0 0-3 0L4 16zM4 16l4 4',
 anki:'M12 2l3 6.5 7 1-5 5 1 7-6-3.5-6 3.5 1-7-5-5 7-1z',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 cards:'M4 16 2 6l12-3 1 4M7 8h15v12H7zM12 14h5m-2.5-2.5v5',
 bookmark:'M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1Z',
 bars:'M4 20v-6h3v6zM11 20V9h3v11zM18 20V4h3v16z',
 moon:'M21 13A9 9 0 0 1 11 3 9.1 9.1 0 1 0 21 13Z',
 sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 list:'M8 5h13M8 12h13M8 19h13M3 5h1M3 12h1M3 19h1',
 filter:'M3 7h3m4 0h11M3 17h11m4 0h3M10 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M18 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 search:'M18 10.5A7.5 7.5 0 1 1 3 10.5a7.5 7.5 0 0 1 15 0ZM16 16l5 5',
 close:'M6 6l12 12M6 18 18 6',check:'M4 12l5 5L20 6',down:'M6 9l6 6 6-6'
};
function icon(name){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');path.setAttribute('d',icons[name]);svg.append(path);return svg;
}
function el(tag,cls='',value=''){
 const node=document.createElement(tag);node.className=cls;node.textContent=value;return node;
}
function jp(tag,cls,value){const node=el(tag,cls,value);node.lang='ja';return node}
function button(label,fn,cls='btn',symbol){
 const b=el('button',cls,label);b.type='button';b.onclick=fn;if(symbol)b.prepend(icon(symbol));return b;
}
function pressed(b,value){b.setAttribute('aria-pressed',String(value))}
for(const el of document.querySelectorAll('[data-icon]'))el.prepend(icon(el.dataset.icon));
const levels=['5','4','3','2'], byId=new Map(aulas.map(a=>[a.id,a]));
const key='bunpo.jlpt.v1';
let local={};
try{local=JSON.parse(localStorage.getItem(key))||{}}catch{}
function loadSet(k){return new Set(Array.isArray(local[k])?local[k].filter(id=>byId.has(id)):[])}
const saved=loadSet('saved'),done=loadSet('done');
let dark=local.dark===true, list=local.list===true, onlySaved=false, level='',status='',order='',limit=24, results=[], timer, storageOK=true;
const dialog=$('dialog'), body=$('body'), input=$('query');
function toast(msg){const t=document.querySelector('.toast');t.textContent=msg;t.hidden=false;clearTimeout(timer);timer=setTimeout(()=>t.hidden=true,2700)}
function persist(){
 try{localStorage.setItem(key,JSON.stringify({saved:[...saved],done:[...done],dark,list}));storageOK=true}
 catch{storageOK=false;toast('Armazenamento indisponível. Alterações valem só nesta sessão.')}
}
function appearance(){
 document.documentElement.classList.toggle('dark',dark);
 $('mode').replaceChildren(icon(dark?'sun':'moon'));$('mode').setAttribute('aria-label',dark?'Tema claro':'Tema escuro');
 $('items').classList.toggle('list',list);pressed($('grid'),!list);pressed($('list'),list);
}
appearance();
$('mode').onclick=()=>{dark=!dark;appearance();persist()};
for(const id of ['grid','list'])$(id).onclick=()=>{list=id==='list';appearance();persist()};
function norm(s){
 return s.toLowerCase().normalize('NFKC').replace(/[\u30a1-\u30f6]/g,x=>String.fromCharCode(x.charCodeAt(0)-96)).replace(/[a-zà-ž]+/gi,w=>w.normalize('NFD').replace(/[\u0300-\u036f]/g,'')).replace(/[〜~～・\s（()）]/g,'');
}
for(const a of aulas){
 a.key=norm(a.term);a.roman=norm(a.romaji);
 a.index=norm([a.term,a.romaji,a.meaning,a.pattern,a.note,...a.examples.flatMap(e=>e.slice(0,3))].join('|'));
}
function badge(a){const b=el('span','badge','N'+a.level);b.dataset.l=a.level;return b}
function sentence(a,text,cls){
 const line=jp('p',cls,'');
 const keys=a.term.split('（')[0].split(/[〜・]/).filter(Boolean).sort((x,y)=>y.length-x.length);
 const match=keys.find(k=>text.includes(k));
 if(!match){line.textContent=text;return line}
 const i=text.indexOf(match);
 line.append(text.slice(0,i),jp('mark','',match),text.slice(i+match.length));return line;
}
function toggle(set,id){if(set.has(id))set.delete(id);else set.add(id);persist()}
function bookmark(a,full=false){
 const yes=saved.has(a.id),action=yes?'Remover dos salvos':'Salvar';
 const b=button(full?(yes?'Salvo':'Salvar'):'',()=>{
  toggle(saved,a.id);render(false);
  if(full){b.replaceWith(bookmark(a,true))}
  else{document.querySelector('[data-save="'+a.id+'"]')?.focus({preventScroll:true});if(storageOK)toast(saved.has(a.id)?'Adicionado aos salvos':'Removido dos salvos')}
 },full?'btn save':'mark','bookmark');
 b.dataset.save=a.id;b.title=action;b.setAttribute('aria-label',action+' · '+a.term);pressed(b,yes);return b;
}
function card(a){
 const c=el('article','card'),top=el('div','cardTop'),word=el('div','word');
 c.dataset.l=a.level;top.append(badge(a));
 if(done.has(a.id)){const tag=el('span','done','Estudado');tag.prepend(icon('check'));top.append(tag)}
 top.append(bookmark(a));
 const open=button(a.term,()=>lesson(a),'term'+(a.term.length>7?' long':''));open.lang='ja';open.dataset.open=a.id;
 open.setAttribute('aria-label',a.term+' · '+a.meaning);
 word.append(open,el('span','romaji',a.romaji));
 c.append(top,word,el('p','meaning',a.meaning),sentence(a,a.examples[0][0],'example'));return c;
}
for(const n of ['',...levels]){
 const b=button(n?'N'+n:'Todos',()=>{level=n;render()},'');
 if(n)b.prepend(el('span','dot'));b.dataset.l=n;$('levels').append(b);
}
function render(reset=true){
 if(reset)limit=24;
 const q=norm(input.value.trim());
 results=aulas.filter(a=>(!level||a.level===level)&&(!onlySaved||saved.has(a.id))&&(!status||(status==='done'?done.has(a.id):!done.has(a.id)))&&(!q||a.index.includes(q)||(q==='wo'&&a.term==='を')));
 const rank=a=>a.key===q||a.roman===q?0:a.key.startsWith(q)||a.roman.startsWith(q)?1:a.key.includes(q)||a.roman.includes(q)?2:3;
 if(order==='abc')results.sort((a,b)=>a.romaji.localeCompare(b.romaji,'pt-BR'));
 else if(q)results.sort((a,b)=>rank(a)-rank(b));
 for(const b of $('levels').children)pressed(b,b.dataset.l===level);
 $('filters').classList.toggle('active',!!(status||order));$('reset').hidden=!(level||status||order||input.value);
 $('erase').hidden=!input.value;document.querySelector('kbd').hidden=!!input.value;
 $('count').replaceChildren(el('strong','',results.length),results.length===1?' estrutura':' estruturas');
 $('items').replaceChildren(...results.slice(0,limit).map(card));
 $('more').hidden=limit>=results.length;
 if(!results.length){
  const empty=el('div','empty'),none=onlySaved&&!saved.size;
  empty.append(el('h2','',none?'Seus salvos ficam aqui':'Nenhuma estrutura encontrada'),el('p','',none?'Use o marcador no canto de cada cartão para guardar uma aula.':'Experimente outra palavra ou remova os filtros.'),button(none?'Explorar gramática':'Limpar filtros',()=>section(none?false:onlySaved),'btn primary'));
  $('items').append(empty);
 }
}
function section(isSaved){
 onlySaved=isSaved;input.value='';level=order=status='';
 $('title').textContent=isSaved?'Estruturas salvas':'Gramática japonesa';
 $('intro').textContent=isSaved?'Reveja as aulas que você guardou neste navegador.':'Do JLPT N5 ao N2, com exemplos explicados passo a passo.';
 $('library').removeAttribute('aria-current');$('saved').removeAttribute('aria-current');$(isSaved?'saved':'library').setAttribute('aria-current','page');render();
}
$('saved').onclick=()=>section(true);$('library').onclick=()=>section(false);$('reset').onclick=()=>section(onlySaved);
$('more').onclick=()=>{const old=limit;limit+=24;render(false);$('items').children[old]?.querySelector('.term').focus({preventScroll:true})};
input.oninput=()=>render();$('erase').onclick=()=>{input.value='';render();input.focus()};
document.addEventListener('keydown',e=>{if(e.key==='/'&&!['TEXTAREA','INPUT','SELECT'].includes(document.activeElement.tagName)&&!dialog.open&&document.activeElement!==input&&!e.ctrlKey&&!e.altKey&&!e.metaKey){e.preventDefault();input.focus()}});
let returnId;
function modal(tag,title,japanese=false){
 $('meta').replaceChildren(tag);body.replaceChildren();
 const h=japanese?jp('h2','jp',title):el('h2','',title);h.id='modalTitle';body.append(h);
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0;$('close').focus({preventScroll:true});
}
$('close').onclick=()=>dialog.close();
dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close()});
dialog.onclose=()=>{if(returnId)document.querySelector('[data-open="'+returnId+'"]')?.focus({preventScroll:true});returnId=null};
function actionRow(...buttons){const row=el('div','actions');row.append(...buttons);body.append(row);return row}
function explain(a,example){
 const [text,reading,pt,parts]=example;
 body.append(sentence(a,text,'sentence'),jp('p','reading',reading),el('p','',pt),el('h3','','Trecho por trecho'));
 for(const [piece,desc] of parts){
  const row=el('div','line'),word=button(piece,()=>window.bunpo.lookup(piece,example),'piece');
  word.lang='ja';word.title='Consultar no dicionário';row.append(word,el('span','',desc));body.append(row);
 }
 const bar=actionRow(button('Consultar seleção',()=>{
  const selected=window.getSelection().toString().trim();
  if(!selected||!text.includes(selected)||selected.length>60){bar.firstChild.textContent='Selecione um trecho da frase acima';return}
  window.bunpo.lookup(selected,example);
 }),button('Cartão da frase',()=>window.bunpo.card([text,reading,pt,'','','Gramática N'+a.level]),'btn','anki'));
 bar.firstChild.onpointerdown=e=>e.preventDefault();
}
function lesson(a){
 returnId=a.id;modal(badge(a),a.term,true);$('meta').append(a.romaji);
 body.append(el('p','muted',a.meaning),el('h3','','Como formar'),el('div','pattern',a.pattern),el('p','',a.note));
 a.examples.forEach((e,i)=>{body.append(el('h3','',a.examples.length>1?'Exemplo '+(i+1):'Exemplo'));explain(a,e)});
 const next=results[results.indexOf(a)+1];
 function check(){
  const b=button(done.has(a.id)?'Estudado':'Marcar como estudado',()=>{toggle(done,a.id);render(false);const other=check();b.replaceWith(other);other.focus({preventScroll:true})},'btn primary','check');
  pressed(b,done.has(a.id));return b;
 }
 const row=actionRow(check(),bookmark(a,true));if(next)row.append(button('Próxima aula',()=>lesson(next)));
 if(!storageOK)body.append(el('p','muted','Armazenamento indisponível neste navegador.'));
}
function choice(id,label,values,current){
 const l=el('label','',label),s=el('select'),w=el('div','selectWrap');l.htmlFor=id;s.id=id;
 for(const [v,t] of values){const o=el('option','',t);o.value=v;s.append(o)}
 s.value=current;w.append(s,icon('down'));body.append(l,w);return s;
}
$('filters').onclick=()=>{
 modal('Biblioteca','Filtros');
 const s=choice('state','Progresso',[['','Todos os tópicos'],['new','Ainda não estudados'],['done','Estudados']],status);
 const o=choice('order','Ordenar por',[['','Ordem de estudo'],['abc','Rōmaji de A a Z']],order);
 actionRow(button('Aplicar filtros',()=>{status=s.value;order=o.value;dialog.close();render()},'btn primary'),button('Limpar',()=>{s.value=o.value=''}));
};
$('progress').onclick=()=>{
 modal('Meu estudo','Progresso');
 body.append(el('p','muted',done.size+' de '+aulas.length+' estruturas estudadas · '+saved.size+' salvas'));
 for(const l of levels){
  const all=aulas.filter(a=>a.level===l),n=all.filter(a=>done.has(a.id)).length;
  const row=el('div','cardTop'),meter=el('progress');meter.max=all.length;meter.value=n;meter.setAttribute('aria-label','N'+l);
  row.append(badge(all[0]),el('span','',n+' de '+all.length));body.append(row,meter);
 }
 body.append(el('p','muted','Abra uma aula e marque como estudada para atualizar seu progresso neste navegador.'));
 actionRow(button('Ver pendentes',()=>{dialog.close();section(false);status='new';render()},'btn primary'));
};
$('info').onclick=()=>{
 modal('Bunpō','Sobre a biblioteca');
 body.append(el('p','','Os níveis N5 a N2 são referências de estudo. O JLPT não divulga uma lista oficial fechada de gramática. Um mesmo padrão pode aparecer em níveis diferentes conforme o material didático.'),
 el('h3','','Como estudar'),el('p','','Procure uma expressão, sua leitura em letras latinas ou um significado. Abra o cartão para ver a formação, a frase em kana e a função de cada trecho. Depois, pratique com questões de tradução.'),
 el('h3','','Privacidade'),el('p','','O navegador guarda o progresso, os salvos, as preferências e o mapeamento de campos do Anki. O AnkiConnect é acessado no computador somente por solicitação. A busca é local. Traços adicionais são consultados no KanjiVG pelo GitHub, que recebe o código do caractere. Limpar os dados do site apaga as preferências e o progresso.'));
};
function shuffled(items){
 const copy=items.slice();
 for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]]}
 return copy;
}
function practice(){
 modal('Praticar','Treino de tradução');
 body.append(el('p','muted','Leia cada frase em japonês e escolha a tradução. Confira a explicação após responder.'));
 const groups=[['','Todos os níveis'],...levels.map(n=>[n,'JLPT N'+n])];
 if(saved.size)groups.push(['saved','Salvos ('+saved.size+')']);
 if(done.size)groups.push(['done','Estudados ('+done.size+')']);
 const g=choice('group','Conteúdo',groups,onlySaved&&saved.size?'saved':level);
 const count=choice('size','Questões por rodada',[['5','Até 5'],['10','Até 10'],['20','Até 20']],'5');
 actionRow(button('Iniciar treino',()=>{
 const pool=aulas.filter(a=>!g.value||a.level===g.value||(g.value==='saved'&&saved.has(a.id))||(g.value==='done'&&done.has(a.id)));
 play(shuffled(pool).slice(0,Number(count.value)));
 },'btn primary'));
}
function play(batch){
 let index=0,hits=0;const missed=[];
 function question(){
  const a=batch[index],ex=shuffled(a.examples)[0],right=ex[2];
  modal('Questão '+(index+1)+' de '+batch.length,'Qual é a tradução?');$('meta').append(badge(a));
  body.append(jp('p','sentence',ex[0]));
  const reading=jp('p','reading',ex[1]);reading.hidden=true;
  body.append(button('Ver leitura',e=>{reading.hidden=!reading.hidden;e.currentTarget.textContent=reading.hidden?'Ver leitura':'Ocultar leitura'},'muted'),reading);
  const choices=new Set([right]);
  for(const x of shuffled(aulas.filter(x=>x.level===a.level&&x!==a))){choices.add(x.examples[0][2]);if(choices.size===4)break}
  const answers=el('div','answers');body.append(answers);
  for(const text of shuffled([...choices])){
   const b=button(text,()=>{
    for(const child of answers.children){child.disabled=true;if(child.textContent===right)child.classList.add('correct')}
    if(text===right)hits++;else{b.classList.add('wrong');missed.push(a)}
    const feedback=el('p','pattern '+(text===right?'correct':'wrong'),text===right?'Acertou!':'Resposta correta: '+right);
    feedback.setAttribute('role','status');body.append(feedback);
    const next=button(index+1===batch.length?'Ver resultado':'Próxima questão',()=>{index++;if(index<batch.length)question();else finish()},'btn primary');
    actionRow(next);body.append(el('h3','',a.term+' · '+a.meaning),el('p','',a.note));explain(a,ex);
    next.focus({preventScroll:true});feedback.scrollIntoView({block:'nearest'});next.scrollIntoView({block:'nearest'});
   },'btn answer');answers.append(b);
  }
 }
 function finish(){
  modal('Resultado','Você acertou '+hits+' de '+batch.length);
  body.append(el('p','muted',missed.length?'Revise as frases que geraram dúvidas e tente outra vez.':'Você acertou a rodada inteira!'));
  const row=actionRow();if(missed.length)row.append(button('Revisar erros',()=>play(missed),'btn primary'));
  row.append(button('Novo treino',practice,'btn'+(!missed.length?' primary':'')));
 }
 question();
}
$('practice').onclick=practice;render();
window.bunpo={el,button,jp,icon,choice,section,modal,lesson,body,dialog,toast};
})();
