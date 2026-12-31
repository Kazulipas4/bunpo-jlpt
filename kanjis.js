"use strict";
const kanjiLibrary=(()=>{
 const {el,button,jp,icon}=window.bunpo;
 const msg=(pt,en,zh)=>uiLang==='pt'?pt:bilingual(en,zh);
 const lang={pt:0,en:1,zh:2}[uiLang];
 const name=msg('Kanjis','Kanji','汉字');
 document.getElementById('catalogLabel').textContent=name;
 const page=['漢字',msg('Kanjis do JLPT','JLPT kanji','JLPT 汉字'),msg('Escolha um kanji para ver as leituras, explorar palavras e treinar a escrita.','Choose a kanji to see its readings, explore words and practice writing.','选择汉字，查看读音和词汇，练习书写。'),msg('Busque por 水, みず, mizu, água ou uma palavra…','Search 水, みず, mizu, water or a word…','搜索 水、みず、mizu、含义或词语…')];
 const block=(cls,...children)=>{const n=el('div',cls);n.append(...children);return n};
 const key=jpSearch.key;
 const strokeLabel=n=>n+msg(n===1?' traço':' traços',n===1?' stroke':' strokes',' 画');
 let records,loading;
 function load(){
  return loading??=Promise.all(['dados/jlpt.json?v=12','dados/jlpt-n1.json?v=1'].map(url=>fetch(url).then(r=>{
   if(!r.ok)throw Error('JLPT');
   return r.json();
  }))).then(parts=>{
   const raw=Object.assign({},...parts);
   records=Object.entries(raw).map(([c,[level,n,pt,en,zh,on,kun,examples]])=>{
    const preferred=[pt,en,zh][lang],gloss=preferred||en||c;
    const words=examples.map(v=>[v[0],v[1],v[lang+2]||v[2]||v[3]||v[0]]);
    const meanings=[pt,en,zh].filter(Boolean).flatMap(t=>t.split(/[,、]/)).map(key);
    const sounds=[...on,...kun].flatMap(s=>[key(s),key(s.split('.')[0])]).filter(Boolean);
    const terms=examples.flatMap(v=>v.filter(x=>typeof x==='string').map(key));
    return {c,level,n,on,kun,words,gloss,glossFallback:!preferred,meanings,sounds,terms,meaningsRaw:[pt||en, en, zh||en],examples};
   });
   return records;
  }).catch(error=>{loading=null;throw error});
 }
 function matches(text,level=0){
  const raw=text.normalize('NFKC').trim();
  const code=raw.match(/^(?:jlpt\s*)?n([1-5])(?:\s+|$)/i);
  const s=raw.slice(code?.[0].length||0).replace(/[。！？?!]/g,'');
  const q=key(s),reading=jpSearch.reading(s),found=[];
  for(const item of records){
   if((level&&item.level!==level)||(code&&item.level!==Number(code[1])))continue;
   const {c,n,meanings,sounds,terms}=item;
   let rank;
   if(!q||q===c)rank=0;
   else if(s.includes(c))rank=1+s.indexOf(c)/100;
   else if(meanings.includes(q))rank=2;
   else if(sounds.includes(q)||sounds.includes(reading))rank=3;
   else if(terms.includes(q)||reading&&terms.includes(reading))rank=4;
   else if(q===String(n)||meanings.some(x=>x.startsWith(q)))rank=5;
   else if(sounds.some(x=>x.startsWith(reading||q)))rank=6;
   else if(meanings.some(x=>x.includes(q)))rank=7;
   else if(terms.some(x=>x.includes(q)||reading&&x.includes(reading)))rank=8;
   else continue;
   found.push({item,rank});
  }
  return found.sort((a,b)=>a.rank-b.rank).map(x=>x.item);
 }
 function vocabulary(item,lookup,card){
  const list=block('kjWords');
  list.append(el('h3','',msg('Palavras com ','Words with ','含此字的词语 · ')+item.c));
  for(const [word,kana,gloss] of item.words){
   const find=button('',()=>lookup(word),'kjLookup');
   find.title=L10n('Consultar no dicionário');
   find.append(jp('b','',word),jp('span','',kana),el('small','',gloss));
   const add=button('Anki',()=>card([word,kana,gloss,'','','JLPT N'+item.level+' · '+item.c]),'kjAdd','anki');
   add.setAttribute('aria-label','Anki · '+word);
   list.append(block('kjWord',find,add));
  }
  return list;
 }
 function readings(item){
  const list=block('kjReadings');
  for(const [label,values] of [[msg('On’yomi','On’yomi','音读'),item.on],[msg('Kun’yomi','Kun’yomi','训读'),item.kun]]){
   if(!values.length)continue;
   const row=block('kjReading',el('b','',label));
   for(const value of values){
    const [stem,ending]=value.split('.');
    const r=jp('span','',stem);
    if(ending)r.append(jp('em','',ending));
    row.append(r);
   }
   list.append(row);
  }
  return list;
 }
 function head(item){
  const tag=el('span','badge','N'+item.level);tag.dataset.l=item.level;
  const title=block('kjTitle',block('kjMeta',tag,el('small','',strokeLabel(item.n))),el('h2','',item.gloss+(item.glossFallback?' · EN':'')));
  const record=inkRecords[item.c];
  if(record)title.append(el('small','',msg('Melhor nota','Best score','最高分')+' · '+record.best+'%'));
  return block('kjHead',jp('div','kjGlyph',item.c),title);
 }
 const state={level:0,selected:'水',text:'',writing:false,limit:36};
 function mount({studio,input,lookup,card,strokes,openDictionary},initial){
  let alive=true,stop=()=>{},version=0,results=[],active;
  if(typeof initial==='string')Object.assign(state,{text:initial,selected:'',level:0,writing:false,limit:36});
  const levels=block('kjLevels'),controls=block('kjBar',levels),counter=el('div','kjCount');
  counter.setAttribute('role','status');
  const tabs=block('kjSwitch');
  controls.append(tabs);
  const content=block('kjContent'),footer=el('p','kjCredits',msg('Níveis de referência para estudo. A classificação pode variar entre materiais.','Level estimates are study guides and may vary by resource.','级别仅供参考，不同教材可能有所差异。'));
  studio.append(controls,counter,content,footer);
  function pickLevel(l){
   state.level=l;state.limit=36;state.selected='';
   if(/^\s*(?:jlpt\s*)?n[1-5](?:\s|$)/i.test(input.value)){
    input.value=input.value.replace(/^\s*(?:jlpt\s*)?n[1-5]\s*/i,'');
    input.dispatchEvent(new Event('input'));return;
   }
   refresh();
  }
  for(const n of [0,5,4,3,2,1]){
   const b=button(n?'N'+n:L10n('Todos'),()=>pickLevel(n),'chip');
   b.dataset.l=String(n);
   if(n)b.prepend(el('span','dot'));
   levels.append(b);
  }
  const modes=[msg('Explorar','Explore','浏览'),L10n('Escrever')];
  modes.forEach((label,i)=>tabs.append(button(label,()=>switchMode(!!i),'',i?'pen':'grid')));
  function switchMode(writing){
   state.writing=writing;
   draw();
   controls.scrollIntoView({block:'nearest'});
  }
  function press(group,i){
   [...group.children].forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
  }
  function update(){
   press(tabs,Number(state.writing));
   for(const b of levels.children)b.setAttribute('aria-pressed',String(Number(b.dataset.l)===state.level));
   const done=results.filter(x=>inkRecords[x.c]).length;
   counter.textContent=results.length+msg(results.length===1?' kanji':' kanjis',' kanji',' 个汉字')+'  ·  '+done+msg(' com treino concluído',' practiced',' 个已练习');
  }
  function refresh(reset=false){
   if(!records||!alive)return;
   if(reset){state.limit=36;state.selected=''}
   results=matches(state.text,state.level);
   active=results.find(x=>x.c===state.selected)||results[0];
   state.selected=active?.c||'';
   state.limit=Math.max(state.limit,results.indexOf(active)+1);
   draw();
  }
  function navigate(delta){
   active=results[(results.indexOf(active)+delta+results.length)%results.length];
   state.selected=active.c;draw();
  }
  function draw(){
   if(!alive||!records)return;
   stop();stop=()=>{};const current=++version;
   update();content.replaceChildren();
   if(!active){
    const empty=block('empty',el('h2','',L10n('Nenhum resultado')),el('p','',msg('Tente outro nível, uma leitura ou um significado.','Try another level, reading or meaning.','请尝试其他级别、读音或含义。')));
    empty.append(button(L10n('Limpar filtros'),()=>{input.value='';state.level=0;input.dispatchEvent(new Event('input'))},'btn primary'));
    if(state.text.trim())empty.append(button(L10n('Dicionário'),()=>openDictionary(state.text),'btn','dictionary'));
    content.append(empty);return;
   }
   if(state.writing){
    const previous=button('←',()=>navigate(-1),'btn'),next=button(L10n('Próximo'),()=>navigate(1),'btn','arrow');
    previous.setAttribute('aria-label',L10n('Anterior'));previous.disabled=next.disabled=results.length<2;
    const detail=head(active),info=block('kjTrainInfo',detail,readings(active),block('kjMove',previous,next));
    const pad=block('kjPad'),loading=el('p','muted',L10n('Carregando os traços…'));
    pad.append(loading);content.append(info,pad,vocabulary(active,lookup,card));
    strokes(active.c).then(paths=>{
     if(!alive||current!==version)return;
     pad.replaceChildren();
     stop=mountWriting({studio:pad,c:active.c,paths,embedded:{next:()=>navigate(1),update:()=>{
      update();detail.replaceWith(head(active));
     }}});
    }).catch(()=>{if(alive&&current===version)pad.replaceChildren(button(L10n('Tentar novamente'),draw))});
    return;
   }
   const grid=block('kjGrid'),side=block('panel kjDetail'),more=button(L10n('Mostrar mais'),()=>{const from=state.limit;state.limit+=36;fill();grid.children[from]?.focus({preventScroll:true})},'more');
   const shell=block('kjLayout',block('kjCards',grid,more),side);
   content.append(shell);
   function detail(){
    side.replaceChildren(head(active),readings(active),button(modes[1]+' '+active.c,()=>switchMode(true),'btn primary kjWrite','pen'),vocabulary(active,lookup,card));
   }
   function fill(){
    for(const item of results.slice(grid.children.length,state.limit)){
     const b=button('',()=>{
      active=item;state.selected=item.c;
      grid.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed','false');
      b.setAttribute('aria-pressed','true');detail();
      if(matchMedia('(max-width:760px)').matches)side.scrollIntoView({block:'start'});
     },'kjTile');
     b.dataset.l=item.level;b.setAttribute('aria-pressed',String(item===active));
     b.append(el('small','', 'N'+item.level),jp('b','',item.c),el('span','',item.gloss.split(/[,、]/)[0]));
     if(inkRecords[item.c])b.prepend(icon('check'));
     grid.append(b);
    }
    more.hidden=state.limit>=results.length;
   }
   fill();detail();
  }
  const change=e=>{
   if(e?.isComposing)return;
   state.text=input.value;
   if(/^\s*(?:jlpt\s*)?n[1-5](?:\s|$)/i.test(state.text))state.level=0;
   refresh(true);
  };
  input.addEventListener('input',change);
  input.addEventListener('compositionend',change);
  function start(){
   counter.textContent=msg('Carregando kanjis…','Loading kanji…','正在加载汉字…');
   content.replaceChildren();
   load().then(()=>refresh()).catch(()=>{if(alive){counter.textContent='';content.append(button(L10n('Tentar novamente'),start))}});
  }
  start();
  return ()=>{alive=false;stop();input.removeEventListener('input',change);input.removeEventListener('compositionend',change)};
 }
 return {page,state,load,matches,mount,readings,vocabulary};
})();
