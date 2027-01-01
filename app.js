"use strict";
(() => {
const $ = id => document.getElementById(id);
const icons = {
 user:'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2',
 trophy:'M6 3h12v6a6 6 0 0 1-12 0zM6 5H2q0 7 5 7M18 5h4q0 7-5 7M12 15v5M7 21h10',
 arrow:'M5 12h14m-6-6 6 6-6 6',
 translate:'M2 5h12M8 3v2m3 0c0 5-4 10-9 12M5 9c1 2 3 5 6 6m1 6 5-12 5 12m-8-4h6',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20Z',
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
try{local=JSON.parse(profiles.getItem(key))||{}}catch{}
function loadSet(k){return new Set(Array.isArray(local[k])?local[k].filter(id=>byId.has(id)):[])}
const copy=(pt,en,zh)=>uiLang==='pt'?pt:bilingual(en,zh);
$('studyNav').textContent=copy('Estudar','Study','学习');
$('reviewNav').textContent=copy('Revisão','Review','复习');
$('overviewTitle').textContent=L10n('Progresso');
$('overview').onclick=()=>$('progress').click();
$('resumeLabel').textContent=copy('Continuar','Resume','继续学习');
let recent;
try{recent=byId.get(profiles.getItem('bunpo.recent'))}catch{}
function updateStatus(){
 const size=aulas.length;
 $('meter').max=size;$('meter').value=done.size;
 $('percent').textContent=(done.size/size).toLocaleString(document.documentElement.lang,{style:'percent',maximumFractionDigits:1});
 $('meterText').textContent=done.size+' / '+size+copy(' estudadas',' studied',' 条已学');
 $('resume').hidden=!recent;
 if(recent)$('resumeTerm').textContent=recent.term;
}
function resumeLesson(){
 const a=recent;
 if(!a)return;
 if(!results.includes(a)||$('biblioteca').hidden)$('library').click();
 lesson(a);
}
$('resume').onclick=resumeLesson;
const saved=loadSet('saved'),done=loadSet('done');
let dark=local.dark===true, list=local.list===true, onlySaved=false, level='',status='',order='',limit=24, results=[], timer, storageOK=true;
const dialog=$('dialog'), body=$('body'), input=$('query');
function toast(msg){const t=document.querySelector('.toast');t.textContent=msg;t.hidden=false;clearTimeout(timer);timer=setTimeout(()=>t.hidden=true,2700)}
function persist(){
 try{profiles.setItem(key,JSON.stringify({saved:[...saved],done:[...done],dark,list}));storageOK=true}
 catch{storageOK=false;toast(L10n('Armazenamento indisponível. Alterações valem só nesta sessão.'))}
}
function appearance(){
 document.documentElement.classList.toggle('dark',dark);
 $('mode').replaceChildren(icon(dark?'sun':'moon'));$('mode').setAttribute('aria-label',dark?L10n('Tema claro'):L10n('Tema escuro'));
 $('items').classList.toggle('list',list);pressed($('grid'),!list);pressed($('list'),list);
}
appearance();
$('mode').onclick=()=>{dark=!dark;appearance();persist()};
for(const id of ['grid','list'])$(id).onclick=()=>{list=id==='list';appearance();persist()};
function norm(s){
 return s.toLowerCase().normalize('NFKC').replace(/[\u30a1-\u30f6]/g,x=>String.fromCharCode(x.charCodeAt(0)-96)).replace(/[a-zà-ž]+/gi,w=>w.normalize('NFD').replace(/[\u0300-\u036f]/g,'')).replace(/[〜~～・\s（()）]/g,'');
}
// Diálogos em português ficam separados dos exemplos com análise por trecho.
const everyday=typeof cotidiano!=='undefined' && uiLang==='pt'?cotidiano:[];
const talksByLesson=new Map();
for(const pair of everyday){
 for(const id of pair[0]){
  if(!talksByLesson.has(id))talksByLesson.set(id,[]);
  talksByLesson.get(id).push(pair);
 }
}
const talkText=pair=>norm(pair.slice(1).flat().join('|'));
function turnCard(line,label,level,open=false){
 const box=el('div','talkLine');
 box.append(el('strong','kind',label),jp('p','sentence',line[0]));
 const hint=el('details');
 hint.open=open;
 hint.append(el('summary','','Leitura e tradução'),jp('p','reading',line[1]),el('p','',line[2]),
  button('Cartão da frase',()=>window.bunpo.card([...line,'','','Dia a dia · N'+level]),'btn','anki'));
 box.append(hint);
 return box;
}
function everydayPanel(host,a,rows,initial){
 let cursor=initial;
 function draw(){
  const pair=rows[cursor],bar=el('div','talkHead');
  bar.append(el('strong','','Dia a dia · '+(cursor+1)+' de '+rows.length));
  if(rows.length>1){
   for(const [label,delta] of [['Anterior',-1],['Seguinte',1]]){
    bar.append(button(label,()=>{
     cursor=(cursor+delta+rows.length)%rows.length;
     draw();
     host.querySelectorAll('.talkHead button')[delta===1?1:0].focus({preventScroll:true});
    }));
   }
  }
  host.replaceChildren(bar,turnCard(pair[1],'A',a.level,true),turnCard(pair[2],'B',a.level,true));
  host.append(button('Treinar estas conversas',()=>talkRound(shuffled(rows),false,a),'btn primary'));
 }
 draw();
}
function talkRound(rows,invert,origin){
 let index=0;
 const again=[];
 function show(){
  const pair=rows[index],level=pair[0][0][1];
  modal('Dia a dia · N'+level+' · '+(index+1)+' de '+rows.length,invert?'Como começar esta conversa?':'Como você responderia?');
  body.append(el('p','muted','Fale em voz alta ou escreva em japonês. Depois, compare com uma possibilidade.'),
   turnCard(pair[invert?2:1],invert?'Resposta de B':'Fala de A',level));
  const draft=el('textarea','talkDraft');
  draft.placeholder='Sua fala em japonês (opcional)';
  draft.setAttribute('aria-label',draft.placeholder);
  draft.lang='ja';draft.rows=2;
  body.append(draft);
  const reveal=button('Conferir sugestão',()=>{
   reveal.parentElement.remove();
   const sample=turnCard(pair[invert?1:2],invert?'Uma fala possível de A':'Uma resposta possível de B',level,true);
   body.append(sample);
   const controls=actionRow(button('Quero repetir',()=>mark(true)),button('Consegui',()=>mark(false),'btn primary'));
   body.append(el('h3','','Estruturas da conversa'));
   for(const id of pair[0]){
    const a=byId.get(id);
    body.append(el('p','',a.term+' · '+a.meaning));
   }
   controls.lastChild.focus({preventScroll:true});
   sample.scrollIntoView({block:'nearest'});
  },'btn primary');
  actionRow(reveal);
 }
 function mark(retry){
  if(retry)again.push(rows[index]);
  if(++index<rows.length)return show();
  modal('Dia a dia','Rodada concluída');
  body.append(el('p','',rows.length+' conversas · '+again.length+' para repetir'));
  if(again.length)actionRow(button('Repetir as difíceis',()=>talkRound(again,invert,origin),'btn primary'));
  actionRow(button('Inverter os papéis',()=>talkRound(rows,!invert,origin)),button(origin?'Voltar à aula':'Novo treino',()=>origin?lesson(origin):practice()));
 }
 if(rows.length)show();
}

const contexts={
 ...(typeof extras5==='object'&&extras5),...(typeof extras4==='object'&&extras4),
 ...(typeof extras3==='object'&&extras3),...(typeof extras2==='object'&&extras2)
};
for(const a of aulas){
 a.examples.push(...(contexts[a.id]||[]));
 if(uiLang!=='pt')localLesson(a);
 a.key=norm(a.term);a.roman=norm(a.romaji);
 a.index=norm([...(talksByLesson.get(a.id)||[]).map(talkText),a.term,a.romaji,a.meaning,a.pattern,a.note,...a.examples.flatMap(e=>e.slice(0,3).concat(e[4]||''))].join('|'));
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
 const yes=saved.has(a.id),action=yes?L10n('Remover dos salvos'):L10n('Salvar');
 const b=button(full?(yes?L10n('Salvo'):L10n('Salvar')):'',()=>{
  toggle(saved,a.id);render(false);
  if(full){b.replaceWith(bookmark(a,true))}
  else{document.querySelector('[data-save="'+a.id+'"]')?.focus({preventScroll:true});if(storageOK)toast(saved.has(a.id)?L10n('Adicionado aos salvos'):L10n('Removido dos salvos'))}
 },full?'btn save':'mark','bookmark');
 b.dataset.save=a.id;b.title=action;b.setAttribute('aria-label',action+' · '+a.term);pressed(b,yes);return b;
}
function card(a){
 const c=el('article','card'),top=el('div','cardTop'),word=el('div','word');
 c.dataset.l=a.level;top.append(badge(a));
 if(done.has(a.id)){const tag=el('span','done',L10n('Estudado'));tag.prepend(icon('check'));top.append(tag)}
 top.append(bookmark(a));
 const open=button(a.term,()=>lesson(a),'term'+(a.term.length>7?' long':''));open.lang='ja';open.dataset.open=a.id;
 open.setAttribute('aria-label',a.term+' · '+a.meaning);
 word.append(open,el('span','romaji',a.romaji));
 const sample=el('div','sampleLine'),translation=el('p','quickTranslation',a.examples[0][2]);
 translation.hidden=true;translation.id='translation-'+a.id;
 const reveal=button('',()=>{
  translation.hidden=!translation.hidden;
  reveal.setAttribute('aria-expanded',String(!translation.hidden));
  reveal.title=translation.hidden?L10n('Tradução'):copy('Ocultar tradução','Hide translation','隐藏译文');
 },'quickRead','translate');
 reveal.title=L10n('Tradução');
 reveal.setAttribute('aria-label',reveal.title+' · '+a.term);
 reveal.setAttribute('aria-expanded','false');reveal.setAttribute('aria-controls',translation.id);
 sample.append(sentence(a,a.examples[0][0],'example'),reveal);
 c.append(top,word,el('p','meaning',a.meaning),sample,translation);return c;
}
for(const n of ['',...levels]){
 const b=button(n?'N'+n:L10n('Todos'),()=>{level=n;render()},'');
 if(n)b.prepend(el('span','dot'));b.dataset.l=n;$('levels').append(b);
}
function render(reset=true){
 updateStatus();
 if(reset)limit=24;
 const raw=input.value.trim().normalize('NFKC');
 const filter=raw.match(/^(?:jlpt\s*)?n([2-5])(?:\s+|$)/i);
 const phrase=raw.slice(filter?.[0].length||0).replace(/[。！？?!]/g,'');
 const q=norm(phrase),reading=phrase.length>1?jpSearch.reading(phrase):'';
 const parts=phrase.split(/\s+/).filter(Boolean).map(norm);
 results=aulas.filter(a=>(!filter||filter[1]===a.level)&&(!level||a.level===level)&&(!onlySaved||saved.has(a.id))&&(!status||(status==='done'?done.has(a.id):!done.has(a.id)))&&(!q||a.index.includes(q)||(reading&&a.index.includes(reading))||(parts.length>1&&parts.every(v=>a.index.includes(v)))||(q==='wo'&&a.term==='を')));
 const rank=a=>a.key===q||a.roman===q||a.key===reading?0:a.key.startsWith(q)||a.roman.startsWith(q)?1:a.key.includes(q)||a.roman.includes(q)?2:3;
 if(order==='abc')results.sort((a,b)=>a.romaji.localeCompare(b.romaji,'en'));
 else if(q)results.sort((a,b)=>rank(a)-rank(b));
 for(const b of $('levels').children)pressed(b,b.dataset.l===level);
 $('filters').classList.toggle('active',!!(status||order));$('reset').hidden=!(level||status||order||input.value);
 $('erase').hidden=!input.value;document.querySelector('kbd').hidden=!!input.value;
 $('count').replaceChildren(el('strong','',results.length),results.length===1?L10n(' estrutura'):L10n(' estruturas'));
 $('items').replaceChildren(...results.slice(0,limit).map(card));
 $('more').hidden=limit>=results.length;
 const jump=$('searchLinks');
 jump.hidden=!q;jump.replaceChildren();
 if(q)jump.append(button(L10n('Dicionário'),()=>window.bunpo.lookup(phrase),'chip','dictionary'),
   button(copy('Kanjis','Kanji','汉字'),()=>window.bunpo.atlas(phrase),'chip','pen'));
 if(!results.length){
  const empty=el('div','empty'),none=onlySaved&&!saved.size;
  empty.append(el('h2','',none?L10n('Seus salvos ficam aqui'):L10n('Nenhuma estrutura encontrada')),el('p','',none?L10n('Use o marcador no canto de cada cartão para guardar uma aula.'):L10n('Experimente outra palavra ou remova os filtros.')),button(none?L10n('Explorar gramática'):L10n('Limpar filtros'),()=>section(none?false:onlySaved),'btn primary'));
  $('items').append(empty);
 }
}
function section(isSaved){
 onlySaved=isSaved;input.value='';level=order=status='';
 $('title').textContent=isSaved?L10n('Estruturas salvas'):L10n('Gramática japonesa');
 $('intro').textContent=isSaved?L10n('Reveja as aulas que você guardou neste navegador.'):L10n('Do JLPT N5 ao N2, com frases em contexto e tempos verbais.');
 $('library').removeAttribute('aria-current');$('saved').removeAttribute('aria-current');$(isSaved?'saved':'library').setAttribute('aria-current','page');render();
}
$('saved').onclick=()=>section(true);$('library').onclick=()=>section(false);$('reset').onclick=()=>section(onlySaved);
$('more').onclick=()=>{const old=limit;limit+=24;render(false);$('items').children[old]?.querySelector('.term').focus({preventScroll:true})};
input.oninput=()=>render();$('erase').onclick=()=>{input.value='';render();input.focus()};
document.addEventListener('keydown',e=>{if(e.key==='/'&&!['TEXTAREA','INPUT','SELECT'].includes(document.activeElement.tagName)&&!dialog.open&&input.offsetWidth&&document.activeElement!==input&&!e.ctrlKey&&!e.altKey&&!e.metaKey){e.preventDefault();input.focus()}});
// Only our own background is inert. Extension popups are separate document nodes.
const background = document.querySelectorAll('body > :is(header,main,footer,.skip)');
const shade=$('shade');
let returnId,opener;
function lockPage(locked){
 for(const part of background)part.inert=locked;
 shade.hidden=!locked;
}
function modal(tag,title,japanese=false){
 $('meta').replaceChildren(tag);body.replaceChildren();
 const h=japanese?jp('h2','jp',title):el('h2','',title);h.id='modalTitle';body.append(h);
 // A modal in the browser's top layer would cover Yomitan, regardless of z-index.
 if(!dialog.open){
  opener=document.activeElement;
  dialog.show();
  lockPage(true);
 }
 dialog.scrollTop=0;$('close').focus({preventScroll:true});
}
$('close').onclick=()=>dialog.close();
shade.onclick=()=>dialog.close();
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&dialog.open&&!event.defaultPrevented&&!event.isComposing&&
    (dialog.contains(event.target)||event.target===document.body)){
  event.preventDefault();dialog.close();
 }
});
dialog.onclose=()=>{
 if(dialog.open)return;
 lockPage(false);
 const target=returnId?document.querySelector('[data-open="'+returnId+'"]'):opener;
 if(target?.isConnected&&target.getClientRects().length)target.focus({preventScroll:true});
 opener=returnId=null;
};
function actionRow(...buttons){const row=el('div','actions');row.append(...buttons);body.append(row);return row}
function explain(a,example,host=body){
 const [text,reading,pt,parts]=example;
 if(uiLang!=='pt')explainLocalized(a,example,host,{el,button,jp,sentence});
 else {
 host.append(sentence(a,text,'sentence'),jp('p','reading',reading),el('p','',pt));
 if(example[4]){
  const note=el('aside','tenseNote');
  note.append(el('h3','',L10n('Tempo e aspecto')),el('p','',example[4]));host.append(note);
 }
 host.append(el('h3','',L10n('Trecho por trecho')));
 for(const [piece,desc] of parts){
  const row=el('div','line'),word=button(piece,()=>window.bunpo.lookup(piece.replace(/[。、！？「」『』]/g,''),example),'piece');
  word.lang='ja';word.title=L10n('Consultar no dicionário');row.append(word,el('span','',desc));host.append(row);
 }
 }
 const bar=actionRow(button(L10n('Consultar seleção'),()=>{
  const selected=window.getSelection().toString().trim();
  if(!selected||!text.includes(selected)||selected.length>60){bar.firstChild.textContent=L10n('Selecione um trecho da frase acima');return}
  window.bunpo.lookup(selected,example);
 }),button(L10n('Cartão da frase'),()=>window.bunpo.card([text,reading,example[2],'','',L10n('Gramática N')+a.level]),'btn','anki'));
 if(host!==body)host.append(bar);
 bar.firstChild.onpointerdown=e=>e.preventDefault();
}
// Cada linha combina a forma de dicionário, a negativa, a base de ます e a forma em て.
const verbs=[
 ['食べる','食べない','食べ','食べて','パンを',L10n('pão'),'como','comer','comi','comendo'],
 ['書く','書かない','書き','書いて','日記を','no diário','escrevo','escrever','escrevi','escrevendo'],
 ['読む','読まない','読み','読んで','本を','um livro','leio','ler','li','lendo'],
 ['見る','見ない','見','見て','映画を','um filme','vejo','ver','vi','vendo'],
 ['話す','話さない','話し','話して','日本語を','japonês','falo','falar','falei','falando'],
 ['勉強する','勉強しない','勉強し','勉強して','数学を','matemática','estudo','estudar','estudei','estudando'],
 ['飲む','飲まない','飲み','飲んで','お茶を',L10n('chá'),'bebo','beber','bebi','bebendo'],
 ['待つ','待たない','待ち','待って','バスを','o ônibus','espero','esperar','esperei','esperando'],
 ['泳ぐ','泳がない','泳ぎ','泳いで','海で','no mar','nado','nadar','nadei','nadando'],
 ['遊ぶ','遊ばない','遊び','遊んで','外で','lá fora','brinco','brincar','brinquei','brincando'],
 ['買う','買わない','買い','買って','果物を','frutas','compro','comprar','comprei','comprando'],
 ['走る','走らない','走り','走って','公園で','no parque','corro','correr','corri','correndo'],
 ['聞く','聞かない','聞き','聞いて','ラジオを','rádio','ouço','ouvir','ouvi','ouvindo'],
 ['する','しない','し','して','運動を','exercício','faço','fazer','fiz','fazendo'],
 ['行く','行かない','行き','行って','学校に','à escola','vou','ir','fui','indo'],
 ['来る','来ない','来','来て','ここに','aqui','venho','vir','vim','vindo']
];
function compareVerbs(text){
 const details=el('details','verbLab'),summary=el('summary','',L10n('Comparar tempos verbais'));
 const tools=el('div','verbTools'),pick=el('select'),grid=el('div','verbGrid');
 const register=el('select');pick.setAttribute('aria-label',L10n('Verbo de comparação'));
 register.setAttribute('aria-label',L10n('Registro de fala'));
 register.append(new Option(L10n('Forma simples'),'plain'),new Option(L10n('Forma polida'),'polite'));
 verbs.forEach(([v,,,,,,,inf],i)=>pick.append(new Option(v+' · '+(uiLang==='pt'?inf:verbData[i][uiLang==='en'?0:3]),i)));
 const match=verbs.findIndex(([v,n,stem])=>text.includes(v)||text.includes(n.slice(0,-1))||(/\p{Script=Han}/u.test(stem[0])&&text.includes(stem[0])));
 pick.selectedIndex=Math.max(0,match);
 tools.append(pick,register);
 details.append(summary,el('p','muted',L10n('Compare o mesmo verbo em frases de treino. A forma não passada pode indicar hábito ou futuro. Observe a expressão de tempo.')),tools,grid);
 function draw(){
  const [v,n,stem,te,obj,pt,now,inf,past,ger]=verbs[pick.selectedIndex];
  const polite=register.value==='polite',base=polite?stem+'ます':v;
  const negative=polite?stem+'ません':n;
  const pastJP=polite?stem+'ました':te.slice(0,-1)+(te.endsWith('で')?'だ':'た');
  const motion=v==='行く'||v==='来る';
  grid.replaceChildren();let formNo=0;
  for(const [label,when,form,tr] of [
   [L10n('Hábito'),'毎日',base,'Todo dia '+now],
   [L10n('Futuro'),'明日',base,v==='行く'?'Amanhã vou':'Amanhã vou '+inf],
   [L10n('Futuro negativo'),'明日',negative,v==='行く'?'Amanhã não vou':'Amanhã não vou '+inf],
   [L10n('Passado'),'昨日',pastJP,'Ontem '+past],
   [L10n('Passado negativo'),'昨日',polite?stem+'ませんでした':n.slice(0,-1)+'かった','Ontem não '+past],
   [motion?L10n('Estado atual'):L10n('Em andamento'),'今',te+(polite?'います':'いる'),motion?'Agora estou':'Agora estou '+ger],
   [motion?L10n('Estado passado'):L10n('Em andamento no passado'),'そのとき',te+(polite?'いました':'いた'),motion?'Naquele momento eu estava':'Naquele momento eu estava '+ger]
  ]){
   const row=el('div'),line=jp('div','',when+'、'+obj);
   line.append(jp('mark','',form),'。');
   row.append(el('strong','',label),line,el('span','muted',uiLang!=='pt'?verbPhrase(pick.selectedIndex,formNo++):tr+' '+(v==='行く'&&form.startsWith(te)?'na escola':pt)+'.'));grid.append(row);
  }
  if(motion)grid.append(el('p','muted',L10n('Com 行く e 来る, a forma em ている pode expressar o estado de quem já chegou ao destino. Nos dois últimos exemplos, a pessoa já está lá.')));
  if(v==='来る')grid.append(el('p','muted',L10n('Leituras de 来る, 来ない, 来ます e 来て em ordem — くる, こない, きます e きて.')));
 }
 details.ontoggle=()=>{if(details.open)draw()};register.onchange=pick.onchange=draw;
 return details;
}
function lesson(a){
 recent=a;
 try{profiles.setItem('bunpo.recent',a.id)}catch{}
 updateStatus();
 returnId=a.id;modal(badge(a),a.term,true);$('meta').append(a.romaji);
 body.append(el('p','muted',a.meaning),el('h3','',L10n('Como formar')),el('div','pattern',a.pattern),el('p','',a.note));
 if(uiLang!=='pt'&&!detailedLessons[a.id]){
  const hint=el('details','formHelp');
  hint.append(el('summary','',bilingual('How to build the form','接续提示')),el('p','muted',formTip(a)));body.append(hint);
 }
 const tabs=el('div','exampleTabs'),panel=el('section','examplePanel');
 tabs.setAttribute('role','group');tabs.setAttribute('aria-label',L10n('Escolher frase'));
 body.append(el('h3','',L10n('Frases em contexto')),tabs,panel);
 const query=norm(input.value.trim().replace(/^(?:jlpt\s*)?n[2-5](?:\s+|$)/i,'').replace(/[。！？?!]/g,'')),examples=a.examples;
 const conversations=talksByLesson.get(a.id)||[];
 const dailyMatch=query&&!a.key.includes(query)&&!a.roman.includes(query)?conversations.findIndex(pair=>talkText(pair).includes(query)):-1;
 const firstLong=examples.findIndex(e=>e.length>4);
 const match=query&&!a.key.includes(query)&&!a.roman.includes(query)
   ? examples.findIndex(e=>norm([...e.slice(0,3),e[4]||''].join('|')).includes(query)) : -1;
 function show(i){
  const example=examples[i];
  Array.from(tabs.children).forEach((b,j)=>pressed(b,i===j));
  panel.replaceChildren();panel.setAttribute('aria-label',L10n('Frase ')+(i+1)+L10n(' de ')+examples.length);
  if(i===examples.length){
   panel.setAttribute('aria-label','Conversas do dia a dia');
   everydayPanel(panel,a,conversations,Math.max(0,dailyMatch));
   return;
  }
  explain(a,example,panel);
  panel.append(compareVerbs(example[0]));
 }
 examples.forEach((e,i)=>{
  const name=e.length>4?(i===firstLong?L10n('Frase longa'):L10n('Outro uso')):(firstLong>1?L10n('Base ')+(i+1):L10n('Frase base'));
  tabs.append(button(name,()=>show(i),'btn'));
 });
 if(conversations.length)tabs.append(button('Dia a dia ('+conversations.length+')',()=>show(examples.length),'btn'));
 show(match>=0?match:dailyMatch>=0?examples.length:uiLang==='pt'?Math.max(0,firstLong):0);
 const next=results[results.indexOf(a)+1];
 function check(){
  const b=button(done.has(a.id)?L10n('Estudado'):L10n('Marcar como estudado'),()=>{toggle(done,a.id);render(false);const other=check();b.replaceWith(other);other.focus({preventScroll:true})},'btn primary','check');
  pressed(b,done.has(a.id));return b;
 }
 const row=actionRow(check(),bookmark(a,true));if(next)row.append(button(L10n('Próxima aula'),()=>lesson(next)));
 if(!storageOK)body.append(el('p','muted',L10n('Armazenamento indisponível neste navegador.')));
}
function choice(id,label,values,current){
 const l=el('label','',label),s=el('select'),w=el('div','selectWrap');l.htmlFor=id;s.id=id;
 for(const [v,t] of values){const o=el('option','',t);o.value=v;s.append(o)}
 s.value=current;w.append(s,icon('down'));body.append(l,w);return s;
}
$('filters').onclick=()=>{
 modal(L10n('Biblioteca'),L10n('Filtros'));
 const s=choice('state',L10n('Progresso'),[['',L10n('Todos os tópicos')],['new',L10n('Ainda não estudados')],['done',L10n('Estudados')]],status);
 const o=choice('order',L10n('Ordenar por'),[['',L10n('Ordem de estudo')],['abc',L10n('Rōmaji de A a Z')]],order);
 actionRow(button(L10n('Aplicar filtros'),()=>{status=s.value;order=o.value;dialog.close();render()},'btn primary'),button(L10n('Limpar'),()=>{s.value=o.value=''}));
};
$('progress').onclick=()=>{
 modal(L10n('Meu estudo'),L10n('Progresso'));
 if(recent)actionRow(button($('resumeLabel').textContent+' · '+recent.term,resumeLesson,'btn','arrow'));
 body.append(el('p','muted',done.size+L10n(' de ')+aulas.length+L10n(' estruturas estudadas · ')+saved.size+L10n(' salvas')));
 for(const l of levels){
  const all=aulas.filter(a=>a.level===l),n=all.filter(a=>done.has(a.id)).length;
  const row=el('div','cardTop'),meter=el('progress');meter.max=all.length;meter.value=n;meter.setAttribute('aria-label','N'+l);
  row.append(badge(all[0]),el('span','',n+L10n(' de ')+all.length));body.append(row,meter);
 }
 body.append(el('p','muted',L10n('Abra uma aula e marque como estudada para atualizar seu progresso neste navegador.')));
 actionRow(button(L10n('Ver pendentes'),()=>{dialog.close();$('library').click();status='new';render()},'btn primary'));
};
$('info').onclick=()=>{
 modal('Bunpō',L10n('Sobre a biblioteca'));
 body.append(el('p','',L10n('Os níveis N5 a N2 são referências de estudo. O JLPT não divulga uma lista oficial fechada de gramática. Um mesmo padrão pode aparecer em níveis diferentes conforme o material didático.')),
 el('h3','',L10n('Como estudar')),el('p','',L10n('Procure uma expressão, sua leitura em letras latinas ou um significado. Abra uma aula e alterne entre a frase base e os dois exemplos comentados. Cada exemplo novo tem uma leitura em kana e uma análise de tempo e aspecto. Abra “Comparar tempos verbais” para praticar as formas simples e polidas. Depois, pratique com questões de tradução.')),
 ...(everyday.length?[el('p','muted','Na aba Dia a dia, alterne entre diálogos, abra a leitura e pratique respostas. Em Praticar, selecione Dia a dia para iniciar uma conversa ou responder.')]:[]),
 el('h3','',L10n('Privacidade')),el('p','',L10n('O navegador guarda o progresso, os salvos, as preferências e o mapeamento de campos do Anki. O AnkiConnect é acessado no computador somente por solicitação. A busca é local. A escrita salva localmente os kanjis concluídos e a melhor pontuação de cada um. Traços adicionais são consultados no KanjiVG pelo GitHub, que recebe o código do caractere. Limpar os dados do site apaga as preferências e o progresso.')));
};
function shuffled(items){
 const copy=items.slice();
 for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]]}
 return copy;
}
function practice(){
 modal(L10n('Praticar'),everyday.length?'Tradução e conversa':L10n('Treino de tradução'));
 body.append(el('p','muted',everyday.length?'Escolha uma modalidade de Dia a dia para praticar os dois lados da conversa ou treine a tradução das frases.':L10n('Leia cada frase em japonês e escolha a tradução. Confira a explicação após responder.')));
 const groups=[['',L10n('Todos os níveis')],...levels.map(n=>[n,'JLPT N'+n])];
 if(saved.size)groups.push(['saved',L10n('Salvos (')+saved.size+')']);
 if(done.size)groups.push(['done',L10n('Estudados (')+done.size+')']);
 const g=choice('group',L10n('Conteúdo'),groups,onlySaved&&saved.size?'saved':level);
 const type=choice('exampleType',L10n('Tipo de frase'),[['mix',L10n('Todas as frases')],['long',L10n('Frases longas')],['context',L10n('Com análise de tempo e aspecto')],['base',L10n('Frases base')]],'mix');
 if(uiLang!=='pt')body.append(el('p','muted',bilingual('Practice uses examples translated into English, including those translated on this device during this session.','练习仅使用已有中文译文的例句，包括本次在设备上翻译的例句。')));
 if(everyday.length){
  const select=type;
  select.add(new Option('Dia a dia · Responder','reply'));
  select.add(new Option('Dia a dia · Iniciar a conversa','ask'));
 }
 const count=choice('size' ,L10n('Questões por rodada'),[['5',L10n('Até 5')],['10',L10n('Até 10')],['20',L10n('Até 20')]],'5');
 actionRow(button(L10n('Iniciar treino'),()=>{
 const pool=aulas.filter(a=>!g.value||a.level===g.value||(g.value==='saved'&&saved.has(a.id))||(g.value==='done'&&done.has(a.id)));
 if(type.value==='reply'||type.value==='ask'){
  const selected=new Set(pool.map(a=>a.id));
  const candidates=shuffled(everyday.filter(pair=>pair[0].some(id=>selected.has(id))));
  const seen=new Set(),batch=[];
  for(const pair of candidates){
   const cue=pair[type.value==='reply'?1:2][0];
   if(seen.has(cue))continue;
   seen.add(cue);batch.push(pair);
   if(batch.length>=Number(count.value))break;
  }
  if(batch.length)talkRound(batch,type.value==='ask');
  else body.append(el('p','muted','Não há conversas para este filtro.'));
  return;
 }
 const pick=a=>{
  const options=a.examples.filter(e=>e[2]&&(type.value==='mix'||(type.value==='base'?!e[4]:!!e[4])));
  return type.value==='long'?options[0]:shuffled(options)[0];
 };
 const batch=shuffled(pool).map(a=>({a,ex:pick(a)})).filter(x=>x.ex).slice(0,Number(count.value));
 if(!batch.length){body.append(el('p','muted',L10n('Nenhuma frase disponível neste filtro. Escolha outro tipo de frase.')));return}
 play(batch);
 },'btn primary'));
}
function play(batch){
 let index=0,hits=0;const missed=[];
 function question(){
  const {a,ex}=batch[index],right=ex[2];
  modal(L10n('Questão ')+(index+1)+L10n(' de ')+batch.length,L10n('Qual é a tradução?'));$('meta').append(badge(a));
  body.append(jp('p','sentence',ex[0]));
  const reading=jp('p','reading',ex[1]);reading.hidden=true;
  body.append(button(L10n('Ver leitura'),e=>{reading.hidden=!reading.hidden;e.currentTarget.textContent=reading.hidden?L10n('Ver leitura'):L10n('Ocultar leitura')},'muted'),reading);
  const choices=new Set([right]);
  for(const x of shuffled(aulas.filter(x=>x.level===a.level&&x!==a))){choices.add((x.examples.find(e=>e[2]&&!!e[4]===!!ex[4])||x.examples[0])[2]);if(choices.size===4)break}
  const answers=el('div','answers');body.append(answers);
  for(const text of shuffled([...choices])){
   const b=button(text,()=>{
    for(const child of answers.children){child.disabled=true;if(child.textContent===right)child.classList.add('correct')}
    window.studyActivity?.record('g',text===right);
    if(text===right)hits++;else{b.classList.add('wrong');missed.push(batch[index])}
    const feedback=el('p','pattern '+(text===right?'correct':'wrong'),text===right?L10n('Acertou!'):L10n('Resposta correta: ')+right);
    feedback.setAttribute('role','status');body.append(feedback);
    const next=button(index+1===batch.length?L10n('Ver resultado'):L10n('Próxima questão'),()=>{index++;if(index<batch.length)question();else finish()},'btn primary');
    actionRow(next);body.append(el('h3','',a.term+' · '+a.meaning),el('p','',a.note));explain(a,ex);
    next.focus({preventScroll:true});feedback.scrollIntoView({block:'nearest'});next.scrollIntoView({block:'nearest'});
   },'btn answer');answers.append(b);
  }
 }
 function finish(){
  modal(L10n('Resultado'),L10n('Você acertou ')+hits+L10n(' de ')+batch.length);
  body.append(el('p','muted',missed.length?L10n('Revise as frases que geraram dúvidas e tente outra vez.'):L10n('Você acertou a rodada inteira!')));
  const row=actionRow();if(missed.length)row.append(button(L10n('Revisar erros'),()=>play(missed),'btn primary'));
  row.append(button(L10n('Novo treino'),practice,'btn'+(!missed.length?' primary':'')));
 }
 question();
}
$('practice').onclick=practice;render();
function refreshAccount(){
 local={};recent=null;
 try{local=JSON.parse(profiles.getItem(key))||{};recent=byId.get(profiles.getItem('bunpo.recent'))}catch{}
 saved.clear();done.clear();
 for(const id of loadSet('saved'))saved.add(id);
 for(const id of loadSet('done'))done.add(id);
 list=local.list===true;dark=local.dark===true;
 appearance();render();
}
window.bunpo={refreshAccount,el,button,jp,icon,choice,section,modal,lesson,body,dialog,toast};
})();
