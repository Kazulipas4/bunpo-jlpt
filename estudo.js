"use strict";
(()=>{
const {el,button:btn,jp,icon,section,body,dialog,toast}=window.bunpo;
const $=id=>document.getElementById(id),studio=$('studio'),input=$('query');
const append=(parent,...items)=>{parent.append(...items);return parent};
const div=(cls,...items)=>append(el('div',cls),...items);
const muted=text=>el('p','muted',text);
const title=text=>el('h2','',text);
const act=(...items)=>div('actions',...items);
const primary=(label,fn,symbol)=>btn(label,fn,'btn primary',symbol);
const label=(name,field)=>append(el('label','',name),field);
const number=n=>n.toLocaleString(document.documentElement.lang);
const originalInput=input.oninput,originalErase=$('erase').onclick;
for(const chapter of historia){
 for(const i of [0,1,5,6])chapter[i]=L10n(chapter[i]);
 for(const line of chapter[3])line[2]=L10n(line[2]);
}
const examples=aulas.flatMap(a=>a.examples);
let page='library',worker,serial=0,delay,context=null,cleanup=()=>{},showCount=18;
const hero=document.querySelector('.hero'),nav=document.querySelector('nav');
const tr=(pt,en,zh)=>uiLang==='pt'?pt:bilingual(en,zh);
$('duelLabel').textContent=tr('Competição','Duel','对战');
$('listenLabel').textContent=tr('Escuta','Listening','听力');
const pages={
 listen:['聴解',tr('Compreensão auditiva','Listening practice','听力练习'),tr('Ouça a conversa e descubra o que ficou combinado.','Listen for what the speakers agree on.','听对话，了解双方的决定。'),''],
 progress:['学習地図',tr('Meu progresso','My progress','我的进度'),tr('Mapa interativo de estudos','Interactive study map','互动学习地图'),''],
 duelo:['対決',tr('Duelo de japonês','Japanese duel','日语对战'),tr('Duas pessoas, as mesmas perguntas. Quem acertar mais vence.','Two players, the same questions. The player with more correct answers wins.','两人回答相同的问题，答对更多者获胜。'),''],
 kanjis:kanjiLibrary.page,
 kana:['仮名',L10n('Hiragana e katakana'),L10n('Toque em um kana para ouvir o som e treinar a escrita.'),''],
 japao:['日本の歴史',L10n('Japão e Brasil'),L10n('História e relações entre os dois países em japonês falado.'),''],
 dictionary:['辞書',L10n('Dicionário'),L10n('Japonês e português brasileiro · Busque também formas conjugadas.'),tr('Ex.: 食べました, neko, ねこ ou amizade','Try 食べました, neko, ねこ or friend','试试 食べました、neko、ねこ 或 朋友')],
 kanji:['書き方',L10n('Escrita de kanji'),L10n('Busque, observe os traços e pratique por nível JLPT.'),tr('Kanji, leitura, rōmaji, significado ou N1–N5…','Kanji, reading, rōmaji, meaning or N1–N5…','汉字、读音、含义或 N1–N5…')],
 anki:['暗記',L10n('Cartões do Anki'),L10n('Busque em japonês ou português e escolha uma sugestão para preencher o cartão.'),'']
};
const routeHashes=['#japao','#japao-brasil','#escrita','#kana','#katakana','#anki'];
function fragment(hash){
 if(location.hash!==hash)history.replaceState(null,'',location.pathname+location.search+hash);
}
function setPage(name,q=''){
 if(name==='listen')fragment('#escuta');
 else if(name==='duelo')fragment(q||'#duelo');
 else if(name==='dictionary'||name==='saved'||name==='kanjis')fragment('#'+name);
 else if(name==='progress')fragment('#progresso');
 else if(name==='anki')fragment('#anki');
 else if(name==='kanji')fragment('#escrita');
 else if(name!=='japao'&&name!=='kana'&&(location.hash.startsWith('#duelo')||routeHashes.includes(location.hash)||['#saved','#dictionary','#kanjis','#progresso','#escuta'].includes(location.hash)))fragment('');
 cleanup();cleanup=()=>{};clearTimeout(delay);serial++;
 if(dialog.open)dialog.close();
 page=name;studio.replaceChildren();studio.dataset.page=name;hero.classList.toggle('inkHero',name==='kanji');hero.classList.toggle('kanaHero',name==='kana');hero.classList.toggle('ankiHero',name==='anki');const tool=pages[name];
 studio.hidden=!tool;$('biblioteca').hidden=!!tool;hero.classList.toggle('compact',!!tool);
 for(const b of nav.children)b.removeAttribute('aria-current');
 $('progress').removeAttribute('aria-current');
 $(name==='kana'||name==='anki'?name+'Tab':name).setAttribute('aria-current','page');
 document.querySelector('.search').hidden=name==='listen'||name==='duelo'||name==='anki'||name==='japao'||name==='kana'||name==='progress';
 document.querySelector('.skip').href=tool?'#studio':'#biblioteca';
 document.querySelector('.kicker').textContent=tool?tool[0]:'日本語文法';
 input.value=name==='duelo'?'':q;input.placeholder=tool?tool[3]:L10n('Buscar em japonês, português ou rōmaji...');
 input.setAttribute('aria-label',input.placeholder);input.maxLength=100;
 if(!tool){section(name==='saved');input.oninput=originalInput;$('erase').onclick=originalErase;return}
 $('title').textContent=tool[1];$('intro').textContent=tool[2];
 if(name==='listen'){cleanup=window.mountListening(studio,tr);window.scrollTo(0,0);return}
 if(name==='progress'){cleanup=window.mountProgress(studio);window.scrollTo(0,0);return}
 function refresh(){document.querySelector('kbd').hidden=!!input.value;$('erase').hidden=!input.value}
 input.oninput=e=>{
  refresh();if(e?.isComposing||page==='kanjis')return;
  if(page==='kanji'){writeSelection='';writeLimit=36;if(/^(?:jlpt\s*)?n[1-5](?:\s|$)/i.test(input.value.trim()))writeLevel=0}
  context=null;showCount=18;clearTimeout(delay);serial++;
  delay=setTimeout(()=>{if(page==='dictionary')search();if(page==='kanji')drawPage()},200);
 };
 input.addEventListener('compositionend',()=>{if(page==='kanji')input.dispatchEvent(new Event('input'))});
 $('erase').onclick=()=>{input.value='';input.dispatchEvent(new Event('input'));input.focus()};refresh();
 window.scrollTo(0,0);
}
function atlas(initial){
 setPage('kanjis',initial??kanjiLibrary.state.text);
 cleanup=kanjiLibrary.mount({studio,input,lookup,card,strokes,openDictionary:lookup},initial);
}
window.bunpo.atlas=atlas;
$('kanjis').onclick=()=>atlas();
for(const name of ['library','saved'])$(name).onclick=()=>setPage(name);
$('dictionary').onclick=()=>lookup('');
let lastCharacter='水',writingLine=null;
$('kanji').onclick=()=>write('');
$('ankiTab').onclick=()=>{if(page!=='anki')card([]);else studio.querySelector('.wordEntry')?.focus()};
$('japao').onclick=()=>readJapan();
let period=0,byLine=false,kana=false,portuguese=false,returnLine;
function readJapan(){
 setPage('japao');
 const tracks=div('readTracks');
 const trackButtons=[L10n('História do Japão'),L10n('Japão e Brasil')].map((text,i)=>{
  const b=btn(text,()=>{period=i*7;draw()});tracks.append(b);return b;
 });
 studio.append(tracks);
 const layout=div('readingLayout'),index=el('aside','timeline'),book=el('article','panel reader');
 const select=el('select','periodChoice');
 select.setAttribute('aria-label',L10n('Capítulo de história'));
 index.append(el('h2','',L10n('Linha do tempo')));
 const number=i=>String(i+1).padStart(2,'0');
 function go(i){
  period=i;draw();book.focus({preventScroll:true});
  book.scrollIntoView({block:'start'});
 }
 const links=historia.map(([date,name],i)=>{
  const link=btn('',()=>go(i),'periodLink'),caption=div('',el('small','',date),el('span','',name));
  link.append(el('span','step',number(i)),caption);index.append(link);
  select.append(new Option(number(i)+' · '+name,i));
  return link;
 });
 select.onchange=()=>go(select.selectedIndex);
 book.tabIndex=-1;
 book.setAttribute('aria-labelledby','chapterName');
 layout.append(index,div('readerColumn',select,book));studio.append(layout);
 function draw(){
  const track=period<7?0:1;
  fragment(routeHashes[track]);
  trackButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===track)));
  links.forEach((b,i)=>{b.hidden=Math.floor(i/7)!==track;select.options[i].hidden=b.hidden});
  select.selectedIndex=period;
  links.forEach((link,i)=>i===period?link.setAttribute('aria-current','step'):link.removeAttribute('aria-current'));
  const [date,name,heading,lines,expression,explanation,source,url]=historia[period];
  $('title').textContent=track?L10n('Japão e Brasil'):L10n('História do Japão');
  document.querySelector('.kicker').textContent=track?'日本とブラジル':'日本の歴史';
  const header=el('div','chapterHead'),h=jp('h2','',heading);
  h.id='chapterName';
  header.append(el('span','kind',number(period)+' / '+historia.length+'  ·  '+date),h,el('p','muted',name));
  const tools=div('readingTools'),passage=div('passage');
  function toggle(label,current,apply){
   const b=btn(label,()=>{
    const on=b.getAttribute('aria-pressed')!=='true';
    b.setAttribute('aria-pressed',String(on));apply(on);renderLines();
   },'chip');
   b.setAttribute('aria-pressed',String(current));tools.append(b);
  }
  toggle(L10n('Frase por frase'),byLine,v=>byLine=v);
  toggle(L10n('Leitura em kana'),kana,v=>kana=v);
  toggle(L10n('Tradução'),portuguese,v=>portuguese=v);
  function renderLines(){
   passage.replaceChildren();
   passage.classList.toggle('segmented',byLine);
   const blocks=byLine?lines:[[0,1,2].map(n=>lines.map(row=>row[n]).join(n===2?' ':''))];
   blocks.forEach(([text,reading,pt],i)=>{
    const line=div('historyLine',jp('p','jpStory',text));
    if(kana)line.append(jp('p','kanaStory',reading));
    if(portuguese)line.append(el('p','translatedStory',pt));
    if(byLine){
     const b=btn(L10n('Cartão da frase'),()=>{
      returnLine=i;card([text,reading,pt,'','',L10n('Japão · ')+name]);
     },'storyCard','anki');
     b.setAttribute('aria-label',L10n('Cartão da frase ')+(i+1));line.append(b);
     if(/\p{Script=Han}/u.test(text)){
      const train=btn(L10n('Praticar kanji'),()=>write(text,i),'storyCard trainLine','pen');
      train.setAttribute('aria-label',L10n('Praticar kanji da frase ')+(i+1));line.append(train);
     }
    }
    passage.append(line);
   });
  }
  renderLines();
  const note=el('aside','speechNote'),citation=el('a','',source+' ↗');
  note.append(el('strong','',L10n('Na fala')),jp('h3','',expression),el('p','',explanation));
  citation.href=url;citation.target='_blank';citation.rel='noopener noreferrer';
  const prev=btn(period===7?L10n('Voltar ao Japão'):L10n('Anterior'),()=>go(period-1)),next=period<historia.length-1?primary(period===6?L10n('Japão e Brasil'):L10n('Próximo capítulo'),()=>go(period+1)):primary(L10n('Voltar ao início'),()=>go(0));
  prev.disabled=period===0;
  const sources=div('source',el('span','muted',L10n('Para consultar')),citation);
  const complements={
   0:['The Met · Yayoi','https://www.metmuseum.org/ja/essays/yayoi-culture-ca-4th-century-b-c-3rd-century-a-d'],
   1:[L10n('The Met · O Conto de Genji'),'https://www.metmuseum.org/exhibitions/listings/2019/tale-of-genji/places-and-people'],
   5:[L10n('Office of the Historian · Manchúria'),'https://history.state.gov/milestones/1921-1936/mukden-incident'],
   6:[L10n('Biblioteca Nacional da Dieta · Constituição'),'https://www.ndl.go.jp/constitution/e/outline/05outline.html'],
   7:[L10n('Ministério dos Negócios Estrangeiros do Japão'),'https://www.mofa.go.jp/mofaj/ms/da/page25_000149.html']
  };
  if(complements[period]){
   const [label,link]=complements[period],extra=el('a','',label+' ↗');
   extra.href=link;extra.target='_blank';extra.rel='noopener noreferrer';sources.append(extra);
  }
  book.replaceChildren(header,tools,passage,note,sources,act(prev,next));
 }
 draw();
}

function lookup(word,example=null){
 context=example;setPage('dictionary',word);showCount=18;
 const stats=div('smallprint'),chips=div('chips');
 for(const w of ['食べました','大好き','猫','友達','勉強','ゲーム','日本語'])chips.append(btn(w,()=>lookup(w),'chip'));
 const output=el('div','lexgrid');output.id='hits';stats.id='lexstate';stats.setAttribute('role','status');
 studio.append(chips,window.pitchAccent.help(),stats,output,muted(L10n('JMdict em português, versão comunitária. Há traduções imprecisas e trechos em outros idiomas. Confira o contexto antes de salvar.')));search();
}
function search(){
 const text=input.value.trim();
 if(!text){
  $('lexstate').textContent=L10n('232.883 grafias de base · 245.404 pares de grafia e leitura · 1.172.828 formas pesquisáveis com flexões');
  showRows([['食べる','たべる','v1 vt',0,L10n('Comer • Alimentar-se')],['猫','ねこ','n',0,L10n('Gato ou gata')],['友達','ともだち','n',0,L10n('Amigo ou amiga')],['勉強','べんきょう','n vs',0,L10n('Estudo • Com する, estudar')],['水','みず','n',0,L10n('Água')],['話す','はなす','v5s vt',0,L10n('Falar • Conversar • Contar')]],6);return
 }
 $('lexstate').textContent=L10n('Consultando o dicionário…');
 $('hits').replaceChildren();
 queryLexicon(text,showCount,!!context,({count,rows,loaded,total})=>{
  $('lexstate').textContent=number(count)+(count===1?L10n(' resultado'):L10n(' resultados'))+(loaded<total?L10n(' · Carregando índice ')+loaded+'/'+total:L10n(' · Japonês ↔ português'));
  showRows(rows,count,loaded<total);
 },()=>$('lexstate').replaceChildren(L10n('A consulta não foi concluída. Verifique a conexão ou use um navegador atualizado. '),btn(L10n('Tentar novamente'),search)));
}
// A consulta mais recente substitui a anterior nas duas abas.
function queryLexicon(text,limit,phrase,result,fail){
 const id=++serial;
 function failure(){
  worker?.terminate();worker=null;
  if(id===serial)fail();
 }
 try{
  worker??=new Worker('busca.js?v=12&lang='+uiLang);
  worker.onmessage=({data})=>{
   if(data.error)return failure();
   if(id===serial&&data.id===id)result(data);
  };
  worker.onerror=failure;
  worker.postMessage({id,text,limit,phrase,suggest:page==='anki'});
 }catch{failure()}
}
const posLabel=pos=>pos.split(' ').map(k=>({n:L10n('Substantivo'),vs:L10n('Verbo com する'),v1:L10n('Verbo ichidan'),vt:L10n('Transitivo'),vi:L10n('Intransitivo'),exp:L10n('Expressão'),adv:L10n('Advérbio'),'adj-i':L10n('Adjetivo い'),'adj-na':L10n('Adjetivo な'),pn:L10n('Pronome'),int:L10n('Interjeição'),vk:L10n('Verbo irregular'),'vs-i':L10n('Verbo irregular')}[k]||(k.startsWith('v5')?L10n('Verbo godan'):''))).filter(Boolean).slice(0,2).join(' · ')||L10n('Vocabulário');
function showRows(rows,count,loading=false){
 const box=$('hits');if(!box)return;box.replaceChildren();
 if(!count&&!loading){
  box.append(div('empty',title(L10n('Nenhum resultado')),muted(L10n('Tente uma palavra mais curta ou consulte o trecho nas aulas.')),btn(L10n('Buscar na gramática'),()=>{const q=input.value;setPage('library');input.value=q;originalInput()})));return
 }
 for(const [w,k,pos,,gloss,form] of rows){
  const pt=gloss.split(' • '),kind=posLabel(pos);
  const entry=el('article','panel lex');
  const chars=[...new Set(w.match(/\p{Script=Han}/gu)||[])];
  const headline=div('lexhead',jp('h3','jp',w),jp('span','muted',k));
  const values=wordCard([w,k,pos,0,gloss],context),ex=values[3]&&[values[3],values[6],values[4]];
  const desc=el('p','translation',pt.slice(0,3).join(' · '));
  const edit=()=>card(values);
  entry.append(el('span','kind',kind),headline);
  const accent=el('div');entry.append(accent);window.pitchAccent.mount(accent,w,k||w);
  if(form)entry.append(el('div','formnote',input.value+' · '+L10n(form)));
  entry.append(desc);
  if(pt.length>3||ex){
   const more=el('details');more.append(el('summary','',pt.length>3?L10n('Mais sentidos e contexto'):L10n('Exemplo em contexto')));
   if(pt.length>3)more.append(el('p','',pt.slice(3).join(' · ')));
   if(ex)more.append(jp('p','sample',ex[0]),jp('p','muted',ex[1]),el('p','',ex[2]));
   entry.append(more);
  }
  const controls=act(primary('Anki',edit,'anki'));
  if(chars.length)controls.append(btn($('catalogLabel').textContent,()=>atlas(w),'btn'),btn(L10n('Escrever'),()=>write(w),'btn','pen'));
  entry.append(controls);box.append(entry);
 }
 if(count>rows.length)box.append(btn(L10n('Mostrar mais'),()=>{showCount+=24;search()},'more'));
}
function wordCard([w,k,pos,,gloss],source){
 const ex=source||examples.find(e=>e[2]&&w.length>1&&e[0].includes(w))||examples.find(e=>e[2]&&e[3].some(([piece])=>piece===w||piece===w+'が'||piece===w+'を'||piece===w+'は'));
 return [w,k||w,gloss,ex?.[0]||'',ex?.[2]||'',posLabel(pos),ex?.[1]||''];
}
window.bunpo.lookup=lookup;
const fields=[L10n('Palavra'),L10n('Leitura'),L10n('Significado'),L10n('Frase em japonês'),L10n('Tradução da frase'),L10n('Classe ou observação'),L10n('Leitura da frase')];
const prefsKey='bunpo.anki.v2';
let prefs={};
try{prefs=JSON.parse(profiles.getItem(prefsKey))||{}}catch{}
let session=null;
window.addEventListener('storage',e=>{if(e.key===ankiVault.marker&&e.newValue===null)session=null});
async function callAnki(action,params={},key=''){
 const payload={action,version:6,params};if(key)payload.key=key;
 let response;
 try{
  response=await fetch('http://127.0.0.1:8765/',{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify(payload),credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(action==='requestPermission'?60000:12000)});
 }catch{
  if(action==='addNote')throw Error(L10n('Envio sem confirmação. Confira se a nota apareceu no Anki antes de tentar de novo.'));
  throw Error(L10n('Abra o Anki neste computador e confira o AnkiConnect e a permissão de rede local. Veja “Como conectar”.'));
 }
 if(!response.ok)throw Error(L10n('O AnkiConnect não respondeu corretamente.'));
 const data=await response.json();
 if(data.error)throw Error(/duplicate/i.test(data.error)?L10n('Esta nota já existe no Anki.'):String(data.error).slice(0,260));
 return data.result;
}
function select(values,current,action){
 const s=el('select');
 for(const v of values){const o=el('option','',v);o.value=v;s.append(o)}
 if(values.includes(current))s.value=current;s.onchange=action;return s;
}
const escapeHTML=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('[sound:','&#91;sound:').replace(/\r?\n/g,'<br>');
let tagPreset=uiLang==='pt'?'bunpo japones':'bunpo japanese',added=0;
function card(values){
 const origin=page,prior=input.value,previousContext=context;
 setPage('anki');
 let active=true,busy=false,connecting=false,seq=0,deck,model,names=[],mapping=[],backup;
 const canonical=['Ignorar','Palavra','Leitura','Significado','Frase em japonês','Tradução da frase','Classe ou observação','Leitura da frase','Verso completo','Palavra e leitura'];
 const choices=[L10n('Ignorar'),...fields,L10n('Verso completo'),L10n('Palavra e leitura')];
 const fold=(text,...children)=>append(el('details','akFold'),el('summary','',text),...children);
 const edit=fields.map((name,i)=>{
  const x=el([2,3,4].includes(i)?'textarea':'input');
  x.autocomplete='off';x.value=values[i]||'';
  x.placeholder=[L10n('猫, ねこ ou gato'),'ねこ',L10n('Gato'),'猫が好きです。',L10n('Gosto de gatos.'),L10n('Substantivo'),'ねこがすきです。'][i];
  if([0,1,3,6].includes(i))x.lang='ja';
  x.oninput=()=>{message();update()};return x;
 });
 const tags=el('input');tags.value=tagPreset;tags.oninput=()=>{tagPreset=tags.value};
 const status=el('p','akStatus');status.setAttribute('role','status');
 function message(text='',tone=''){status.textContent=text;status.dataset.tone=tone}
 const searchBox=edit[0],results=div('akResults'),hint=el('p','akHint');
 searchBox.className='wordEntry';searchBox.maxLength=500;
 results.hidden=true;results.id='akResults';results.setAttribute('role','listbox');results.setAttribute('aria-label',L10n('Sugestões do dicionário'));
 searchBox.setAttribute('role','combobox');searchBox.setAttribute('aria-controls',results.id);
 searchBox.setAttribute('aria-expanded','false');searchBox.setAttribute('aria-autocomplete','list');
 const finder=div('akFinder',label(L10n('Palavra ou frase'),searchBox),icon('search'),results);
 let selected=-1,rows=[],filled=null;
 function closeList(){
  clearTimeout(delay);serial++;selected=-1;rows=[];results.hidden=true;
  searchBox.setAttribute('aria-expanded','false');searchBox.removeAttribute('aria-activedescendant');
 }
 function populate(data){
  closeList();filled=null;
  edit.forEach((x,i)=>x.value=data[i]||'');
  undo.hidden=!backup;message();hint.textContent='';update();
 }
 function choose(row){
  if(busy)return;
  backup=edit.map(x=>x.value);populate(wordCard(row));filled=edit.map(x=>x.value);
  hint.textContent=L10n('Confira o significado e ajuste o cartão se precisar.');
  edit[2].focus({preventScroll:true});
 }
 function highlight(i){
  selected=i;
  [...results.children].forEach((node,n)=>node.setAttribute('aria-selected',n===i));
  searchBox.setAttribute('aria-activedescendant',results.children[i].id);
  results.children[i].scrollIntoView({block:'nearest'});
 }
 function suggest(){
  closeList();message();hint.textContent='';
  const q=searchBox.value.trim();
  if(filled&&q!==filled[0]){
   // Limpa somente os dados automáticos da palavra anterior.
   backup=edit.map(x=>x.value);backup[0]=filled[0];undo.hidden=false;
   edit.forEach((x,i)=>{if(i&&x.value===filled[i])x.value=''});
   filled=null;
  }
  update();
  if(!q||q.length>100)return;
  delay=setTimeout(()=>{
   hint.textContent=L10n('Buscando no dicionário…');
   queryLexicon(q,5,false,({rows:matches,loaded,total})=>{
    if(!matches.length){
     hint.textContent=loaded<total?L10n('Buscando no dicionário…'):L10n('Sem sugestões. Você pode preencher os campos à mão.');
     return;
    }
    if(selected>=0||results.contains(document.activeElement))return;
    rows=matches;
    results.replaceChildren(...rows.map((row,i)=>{
     const [w,k,,,pt]=row;
     const b=btn('',()=>choose(row),'akMatch');b.tabIndex=-1;
     b.id='akMatch'+i;b.setAttribute('role','option');b.setAttribute('aria-selected','false');
     b.append(jp('b','',w),jp('span','',k),el('span','',pt.split(' • ').slice(0,2).join(' · ')));
     b.onmousedown=e=>e.preventDefault();return b;
    }));
    hint.textContent='';results.hidden=false;searchBox.setAttribute('aria-expanded','true');
   },()=>hint.textContent=L10n('Dicionário indisponível. Você pode preencher à mão.'));
  },160);
 }
 searchBox.oninput=e=>{if(e.isComposing){closeList();update()}else suggest()};
 searchBox.oncompositionend=suggest;
 searchBox.onkeydown=e=>{
  if(e.isComposing||e.keyCode===229||e.ctrlKey||e.metaKey||e.altKey||!rows.length)return;
  if(e.key==='Escape'){e.preventDefault();closeList()}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   e.preventDefault();highlight(e.key==='ArrowDown'?(selected+1)%rows.length:selected<=0?rows.length-1:selected-1);
  }
  if(e.key==='Enter'){e.preventDefault();choose(rows[Math.max(selected,0)])}
 };
 finder.onfocusout=e=>{if(!finder.contains(e.relatedTarget))closeList()};
 const undo=btn(L10n('Desfazer'),()=>{const before=backup;backup=null;populate(before);searchBox.focus()},'akLink');
 undo.hidden=true;
 const clear=btn(L10n('Limpar'),()=>{
  backup=edit.map(x=>x.value);populate([]);searchBox.focus();
 },'akLink','close');
 const extra=fold(L10n('Frase, tradução e observações'),...[3,6,4,5].map(i=>label(fields[i],edit[i])));
 const heading=div('akHead',title(L10n('Novo cartão')),div('akTools',undo,clear));
 const tagsFold=fold(L10n('Tags'),label(L10n('Separe as tags por espaços'),tags));
 const form=div('panel akForm',heading,div('akPair',finder,label(L10n('Leitura'),edit[1])),hint,label(L10n('Significado'),edit[2]),extra,tagsFold);
 const setup=el('details','setup'),link=el('a','','AnkiConnect · 2055492159');
 link.href='https://ankiweb.net/shared/info/2055492159';link.target='_blank';link.rel='noopener noreferrer';
 setup.append(el('summary','',L10n('Como conectar')),el('p','',L10n('No Anki Desktop, abra Ferramentas → Extensões → Obter extensões. Instale o complemento abaixo e reinicie o Anki.')),link,el('p','',L10n('Mantenha o Anki aberto. Autorize apenas a origem deste site quando solicitado e permita o acesso à rede local no navegador. O acesso vale para toda a origem, inclusive outros projetos no mesmo domínio. Não use curingas nem exponha a porta à internet.')),el('p','',L10n('Se o navegador bloquear o envio ou se estiver no celular, baixe o TSV e importe no Anki Desktop, com uma coluna para cada campo.')));
 const api=el('input');api.type='password';api.autocomplete='off';api.placeholder=L10n('Se configurada no AnkiConnect');api.maxLength=256;
 const keyDetails=el('details','setup');keyDetails.append(el('summary','',L10n('Chave de API opcional')),label(tr('Chave opcional · lembrada neste navegador ao conectar','Optional key · remembered in this browser when connecting','可选密钥 · 连接后保存在此浏览器'),api));

 const stage=div('akStage'),state=el('strong','akState'),notice=el('p','akNotice');
 notice.setAttribute('role','status');
 const connect=primary(L10n('Conectar ao Anki'),()=>connectNow());
 const disconnect=btn(L10n('Desconectar'),()=>{
  resetSession();ankiVault.clear();notice.textContent=L10n('Sessão encerrada.');
 },'akLink');
 const connection=div('panel akConnect',div('akRow',state,stage,div('akTools',disconnect,connect)),notice,div('akSupport',setup,keyDetails));
 const preview=div('akPreview'),mappingBox=div('akMap');
 const mappingFold=fold(L10n('Campos do Anki'),mappingBox);
 const tally=el('span','akCount');
 const front=jp('strong',''),reading=jp('span',''),back=el('p',''),sample=jp('p',''),translation=el('p','');
 const accent=el('div'),frontBox=div('akFront',front,reading,accent);
 const flash=div('akFlash',frontBox,div('akBack',back,sample,translation));
 let accentKey='',accentTimer;
 const side=div('panel akSide',div('akHead',title(L10n('Prévia')),tally),flash,fold(L10n('Conferir campos'),preview),mappingFold);
 const download=btn(L10n('Baixar TSV'),exportTSV,'btn');
 const send=primary(L10n('Adicionar ao Anki'),sendNote,'anki');
 const shortcut=el('span','akShortcut',/Mac|iPhone|iPad/.test(navigator.platform)?'⌘ + Enter':'Ctrl + Enter');
 send.append(shortcut);
 const actions=div('akActions',send,download),footer=div('akFooter',status,actions);
 form.append(footer);
 if(origin==='japao')studio.append(btn(L10n('Voltar à leitura'),()=>{
  readJapan();const line=studio.querySelectorAll('.storyCard')[returnLine];
  line?.focus({preventScroll:true});line?.closest('.historyLine').scrollIntoView({block:'center'});
 },'btn back'));
 if(origin==='dictionary')studio.append(btn(L10n('Voltar à consulta'),()=>lookup(prior,previousContext),'btn back'));

 studio.append(connection,div('columns akColumns',form,side));
 function content(name){
  const get=i=>edit[i].value.trim();
  if(name===L10n('Verso completo'))return [1,2,3,6,4,5].map(get).filter(Boolean).join('\n');
  if(name===L10n('Palavra e leitura'))return [get(0),get(1)].filter(Boolean).join(' · ');
  return fields.includes(name)?get(fields.indexOf(name)):'';
 }
 function mapped(){
  return names.length?names.map((name,i)=>[name,content(mapping[i].value)]):fields.map((name,i)=>[name,edit[i].value.trim()]);
 }

 function update(){
  const entries=mapped(),word=edit[0].value.trim(),gloss=edit[2].value.trim();
  const ready=!!names.length&&!!entries[0][1]&&entries.slice(1).some(([,v])=>v);
  preview.replaceChildren();
  for(const [k,v] of entries)if(v)preview.append(div('mapped',el('small','',k),el('span','',v)));
  if(!preview.children.length)preview.append(muted(L10n('Preencha o cartão para conferir os campos.')));
  front.classList.toggle('long',word.length>8);front.textContent=word||'言葉';reading.textContent=edit[1].value.trim()||(!word?'ことば':'');
  const readingValue=edit[1].value.trim(),key=word+'\t'+readingValue;
  if(key!==accentKey){
   accentKey=key;clearTimeout(accentTimer);window.pitchAccent.mount(accent,'','');
   if(word&&readingValue)accentTimer=setTimeout(()=>window.pitchAccent.mount(accent,word,readingValue),300);
  }
  back.textContent=gloss||(!word?L10n('Palavra'):'');sample.textContent=edit[3].value.trim();translation.textContent=edit[4].value.trim();
  flash.classList.toggle('akEmpty',!word&&!gloss);
  tally.textContent=added?added+L10n(' nesta sessão'):(!word&&!gloss?L10n('Exemplo'):'');
  extra.querySelector('summary').textContent=edit[3].value.trim()?L10n('Frase e detalhes do exemplo'):L10n('Frase, tradução e observações');
  mappingFold.hidden=!names.length;
  clear.disabled=busy||!edit.some(x=>x.value);
  undo.disabled=connect.disabled=disconnect.disabled=busy||connecting;
  for(const x of [...edit,tags,...mapping,deck,model])if(x)x.disabled=busy;
  api.disabled=connecting||busy;
  send.disabled=busy||!ready;
  download.disabled=busy||!entries[0][1];
  if(!status.textContent||status.dataset.tone==='hint'){
   const note=!session?L10n('Conecte o Anki no computador ou exporte em TSV.'):!names.length?L10n('Confira a conexão e o tipo de nota.'):!word?L10n('Digite uma palavra para começar.'):!ready?L10n('Preencha a frente e o verso ou ajuste os campos.'):'';
   message(note,'hint');
  }
 }
 function save(){
  if(!names.length)return;
  prefs={deck:deck.value,model:model.value,names,values:mapping.map(m=>canonical[choices.indexOf(m.value)])};
  try{profiles.setItem(prefsKey,JSON.stringify(prefs))}catch{}
 }
 function auto(name,i){
  const same=prefs.model===model.value&&prefs.names?.[i]===name;
  if(same&&canonical.includes(prefs.values?.[i]))return L10n(prefs.values[i]);
  if(names.length===2)return i===0?L10n('Palavra'):L10n('Verso completo');
  const n=name.toLowerCase();
  if(/例句.*读音|sentence.*read|leitura.*frase/.test(n))return fields[6];
  if(/例句.*翻译|译文|tradu.*frase|sentence.*(meaning|trans)/.test(n))return fields[4];
  if(/例句|senten|frase|exemplo/.test(n))return fields[3];
  if(/读音|假名|read|kana|leitura|furigana/.test(n))return fields[1];
  if(/背面|释义|意思|翻译|gloss|meaning|signif|tradu|defini|verso|back/.test(n))return fields[2];
  if(/词性|备注|class|notas|notes|observ/.test(n))return fields[5];
  if(!i||/正面|单词|词语|word|expres|palavra|termo|frente/.test(n))return fields[0];
  return L10n('Ignorar');
 }

 function resetSession(){
  seq++;session=null;names=[];mapping=[];deck=model=null;stage.replaceChildren();
  disconnect.hidden=true;connect.textContent=L10n('Conectar ao Anki');state.textContent=L10n('Anki desconectado');
  connection.classList.remove('online');message();update();
 }
 async function modelFields(){
  const n=++seq;names=[];mapping=[];mappingBox.replaceChildren();message();update();
  notice.textContent=L10n('Consultando os campos…');
  try{
   const list=await callAnki('modelFieldNames',{modelName:model.value},session.key);
   if(!active||n!==seq)return;
   if(!Array.isArray(list)||list.length<2)throw Error(L10n('Escolha um tipo de nota com pelo menos dois campos.'));
   names=list;
   mapping=names.map((field,i)=>{
    const s=select(choices,auto(field,i),()=>{save();message();update()});
    mappingBox.append(label(field,s));return s;
   });
   notice.textContent='';save();update();
  }catch(err){if(active&&n===seq)notice.textContent=err.message}
 }
 async function connectNow(automatic=false,rememberedKey=''){
  if(busy||connecting)return;
  const key=automatic?rememberedKey:(api.value||session?.key||'');api.value='';connecting=true;resetSession();
  notice.textContent=L10n('Confirme a permissão no Anki…');
  try{
   const auth=await callAnki('requestPermission');
   if(!active)return;
   if(auth?.permission!=='granted')throw Error(L10n('O Anki não autorizou a conexão a partir deste site.'));
   if(auth.requireApiKey&&!key){keyDetails.open=true;throw Error(L10n('Insira a chave configurada em “Chave de API opcional”.'))}
   const [decks,models]=await Promise.all(['deckNames','modelNames'].map(x=>callAnki(x,{},key)));
   if(!active)return;
   if(!decks?.length||!models?.length)throw Error(L10n('Crie um baralho e um tipo de nota no Anki.'));
   if(automatic&&!ankiVault.enabled())return;
   session={decks,models,key};setup.open=keyDetails.open=false;
   if(!automatic){
    try{await ankiVault.save(key)}
    catch{window.bunpo?.toast(tr('Não foi possível lembrar a conexão neste navegador.','Could not remember the connection in this browser.','无法在此浏览器中保存连接。'))}
   }
   if(!active)return;
   await connected();
  }catch(err){if(active)notice.textContent=err.message}
  finally{connecting=false;if(active)update()}
 }
 function connected(){
  deck=select(session.decks,prefs.deck,()=>{save();message();update()});
  model=select(session.models,prefs.model||session.models.find(v=>/^(básico|basic)$/i.test(v)),modelFields);
  stage.replaceChildren(label(L10n('Baralho'),deck),label(L10n('Tipo de nota'),model));
  connect.textContent=L10n('Reconectar');disconnect.hidden=false;state.textContent=L10n('Anki conectado');
  connection.classList.add('online');return modelFields();
 }
 async function sendNote(){
  if(!active||busy||!session||send.disabled||dialog.open)return;
  closeList();
  const note={deckName:deck.value,modelName:model.value,fields:Object.fromEntries(mapped().map(([k,v])=>[k,escapeHTML(v)])),tags:tags.value.trim().split(/\s+/).filter(Boolean),options:{allowDuplicate:false}};
  busy=true;message(L10n('Adicionando…'));update();
  try{
   const id=await callAnki('addNote',{note},session.key);
   if(!Number.isSafeInteger(id))throw Error(L10n('Envio sem confirmação. Confira a coleção antes de repetir.'));
   added++;
   if(!active){toast(L10n('Nota adicionada a ')+note.deckName+'.');return}
   const word=edit[0].value.trim();backup=null;populate([]);
   message(L10n('✓ Cartão de ')+word+L10n(' salvo em ')+note.deckName+'.','ok');
   extra.open=tagsFold.open=false;
  }catch(err){if(active)message(err.message,'error');else toast(err.message)}
  finally{
   busy=false;
   if(active){update();if(status.dataset.tone==='ok')searchBox.focus()}
  }
 }
 function shortcutSend(e){
  if(form.contains(e.target)&&e.key==='Enter'&&(e.ctrlKey||e.metaKey)&&!e.isComposing&&!e.repeat&&!dialog.open){
   e.preventDefault();sendNote();
  }
 }
 studio.addEventListener('keydown',shortcutSend);
 cleanup=()=>{active=false;seq++;closeList();studio.removeEventListener('keydown',shortcutSend);window.removeEventListener('storage',onVaultChange)};
 function exportTSV(){
  const line=mapped().map(([,v])=>escapeHTML(v).replace(/\t/g,' ')).concat(tags.value.replace(/[\r\n\t]+/g,' '));
  const content='#separator:tab\n#html:true\n#tags column:'+line.length+'\n'+line.map(s=>'"'+s.replaceAll('"','""')+'"').join('\t')+'\n';
  const a=el('a');a.download='bunpo-anki.tsv';a.href=URL.createObjectURL(new Blob([content],{type:'text/tab-separated-values;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 }

 async function restoreConnection(){
  const saved=await ankiVault.load();
  if(active&&!session&&!connecting&&saved)await connectNow(true,saved.apiKey);
 }
 function onVaultChange(e){
  if(e.key===ankiVault.marker&&e.newValue===null&&active){
   resetSession();notice.textContent=L10n('Sessão encerrada.');
  }
 }
 window.addEventListener('storage',onVaultChange);
 if(session)connected();else{resetSession();restoreConnection()}
 if(!values.length&&matchMedia('(pointer:fine)').matches)searchBox.focus({preventScroll:true});
}
window.bunpo.card=card;
let localPaths;
const n1StrokeShards=new Map();
async function n1Strokes(c){
 const shard=c.codePointAt(0)%4;
 if(!n1StrokeShards.has(shard)){
  const request=fetch('dados/kanji-n1-'+shard+'.json?v=1').then(r=>{
   if(!r.ok)throw Error('N1');
   return r.json();
  }).catch(e=>{n1StrokeShards.delete(shard);throw e});
  n1StrokeShards.set(shard,request);
 }
 return (await n1StrokeShards.get(shard))[c];
}
async function strokes(c){
 localPaths??=await (await fetch('dados/kanji.json?v=12')).json();
 if(localPaths[c])return localPaths[c];
 let bundled;
 try{bundled=await n1Strokes(c)}catch{}
 if(bundled?.length&&bundled.length<=80&&bundled.every(d=>typeof d==='string'&&d.length<=4000&&/^[mMlLcCqQsShHvVzZaAtT0-9.,+\s-]+$/.test(d)))return localPaths[c]=bundled;
 const code=c.codePointAt(0).toString(16).padStart(5,'0');
 const res=await fetch('https://raw.githubusercontent.com/KanjiVG/kanjivg/9b39713b8901dbd8ac7fc69d27935168e3e44553/kanji/'+code+'.svg',{credentials:'omit',redirect:'error',signal:AbortSignal.timeout(9000)});
 if(!res.ok)throw Error(L10n('Traços indisponíveis'));
 const raw=await res.text();
 // Only numeric SVG path commands are used. No external markup enters the page.
 const paths=[...raw.matchAll(/<path\b[^>]*\sd="([^"]+)"/g)].map(m=>m[1]);
 if(!paths.length||paths.length>80||paths.some(d=>d.length>4000||!/^[mMlLcCqQsShHvVzZaAtT0-9.,+\s-]+$/.test(d)))throw Error(L10n('Dados indisponíveis'));
 return localPaths[c]=paths;
}
let writeLevel=0,writeSelection='',writeLimit=36;
window.bunpo.write=write;
function write(text='',line=null){
 writingLine=line;writeLevel=0;writeSelection='';writeLimit=36;
 setPage('kanji',text);drawPage();
}
async function drawPage(chosen='',focusBoard=false){
 cleanup();cleanup=()=>{};
 const id=++serial,text=input.value.trim();
 const top=[];
 if(writingLine!==null)top.push(btn(L10n('Voltar à leitura'),()=>{
  const n=writingLine;readJapan();
  const target=studio.querySelectorAll('.historyLine')[n];
  target?.querySelector('.trainLine')?.focus({preventScroll:true});target?.scrollIntoView({block:'center'});
 },'btn back'));
 studio.replaceChildren(...top,muted(L10n('Carregando o catálogo…')));
 let all;
 try{all=await kanjiLibrary.load()}catch{
  if(id===serial)studio.replaceChildren(...top,div('empty',title(L10n('Catálogo indisponível')),btn(L10n('Tentar novamente'),()=>drawPage(),'btn primary')));
  return;
 }
 if(id!==serial)return;
 const results=kanjiLibrary.matches(text,writeLevel);
 // Characters outside the JLPT catalog can still be practiced when pasted.
 if(!writeLevel){
  const known=new Set(all.map(x=>x.c));
  for(const c of new Set(text.match(/\p{Script=Han}/gu)||[])){
   if(!known.has(c))results.push({c,level:0,n:0,gloss:c,on:[],kun:[],words:[]});
  }
 }
 const active=results.find(x=>x.c===(chosen||writeSelection))||results.find(x=>x.c===lastCharacter)||results[0];
 const catalog=div('wrCatalog'),levels=div('wrLevels'),grid=div('wrGrid');
 const heading=div('wrHead',title(L10n('Catálogo de escrita')),muted(results.length+' '+tr('kanjis encontrados','kanji found','个汉字')));
 catalog.append(heading,levels);
 const code=text.match(/^(?:jlpt\s*)?n([1-5])(?:\s+|$)/i);
 for(const level of [0,5,4,3,2,1]){
  const b=btn(level?'N'+level:L10n('Todos'),()=>{
   if(code){
    input.value=input.value.replace(/^(?:jlpt\s*)?n[1-5]\s*/i,'');
    document.querySelector('kbd').hidden=!!input.value;$('erase').hidden=!input.value;
   }
   writeLevel=level;writeSelection='';writeLimit=36;drawPage();
  },'chip');
  b.setAttribute('aria-pressed',String((code?Number(code[1]):writeLevel)===level));levels.append(b);
 }
 studio.replaceChildren(...top,catalog);
 if(!active){
  catalog.append(div('empty',title(L10n('Nenhum resultado')),muted(tr('Tente um kanji, leitura, rōmaji ou significado.','Try a kanji, reading, rōmaji or meaning.','请尝试汉字、读音、罗马字或含义。')),btn(L10n('Limpar filtros'),()=>{
   input.value='';writeLevel=0;writeSelection='';writeLimit=36;input.dispatchEvent(new Event('input'));
  },'btn primary')));return;
 }
 const index=results.indexOf(active);
 writeSelection=active.c;writeLimit=Math.max(writeLimit,Math.ceil((index+1)/36)*36);
 const more=btn(L10n('Mostrar mais'),()=>{writeLimit+=36;fill()},'more');
 function fill(){
  for(const item of results.slice(grid.children.length,writeLimit)){
   const b=btn('',()=>drawPage(item.c,true),'wrTile');b.lang='ja';
   b.setAttribute('aria-pressed',String(item.c===active.c));
   b.append(jp('strong','',item.c),el('small','',item.level?'N'+item.level:'—'),el('span','',item.gloss.split(/[,、]/)[0]));
   if(inkRecords[item.c])b.classList.add('learned');
   grid.append(b);
  }
  more.hidden=writeLimit>=results.length;
 }
 catalog.append(grid,more);fill();
 const board=div('wrBoard',div('wrHead',title(L10n('Prática de escrita')),btn(tr('Voltar ao catálogo','Back to catalog','返回目录'),()=>catalog.scrollIntoView({block:'start'}),'btn')),muted(active.gloss));
 studio.append(board);
 if(!inkWords.has(active.c))inkWords.set(active.c,[active.c,(active.kun[0]||active.on[0]||'').replace('.',''),active.gloss]);
 lastCharacter=active.c;
 let paths=[],unavailable=false;
 const loading=muted(L10n('Carregando os traços…'));board.append(loading);
 try{paths=await strokes(active.c)}catch{unavailable=true}
 if(id!==serial)return;
 loading.remove();
 if(unavailable)board.append(div('empty',muted(L10n('Modelo de traços indisponível. Verifique a conexão e tente novamente.')),btn(L10n('Tentar novamente'),()=>drawPage(active.c),'btn')));
 else{
  cleanup=mountWriting({studio:board,c:active.c,paths,chars:[active.c],sequence:results.map(x=>x.c),
   choose:ch=>drawPage(ch,true),lookup,card});
 }
 if(active.level){
  board.querySelector('.inkWork')?.before(kanjiLibrary.readings(active));
  if(active.words.length)board.append(kanjiLibrary.vocabulary(active,lookup,card));
 }
 if(focusBoard&&board.isConnected)board.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
let lastScript=0;
function kanaPage(script,initial=null){
 setPage('kana');
 const change=i=>{lastScript=i;fragment(routeHashes[3+i])};
 change(script);
 cleanup=mountKana({studio,script,change,initial});
}
window.bunpo.openKana=(c,script)=>{const row=kanaTable.find(r=>r[script]===c);kanaPage(script,row||null)};
 $('kanaTab').onclick=()=>kanaPage(lastScript);
function duel(hash='#duelo'){
 setPage('duelo',hash);
 cleanup=mountDuel({studio,hash,open:duel});
}
$('duelo').onclick=()=>{if(page!=='duelo')duel()};
$('listen').onclick=()=>setPage('listen');
$('progress').onclick=()=>setPage('progress');
 function handleRoute(){
 const target=routeHashes.indexOf(location.hash);
 if(location.hash==='#escuta')setPage('listen');
 else if(location.hash==='#progresso')setPage('progress');
 else if(location.hash==='#duelo'||location.hash.startsWith('#duelo/'))duel(location.hash);
 else if(location.hash==='#kanjis')atlas();
 else if(location.hash==='#dictionary')lookup('');
 else if(location.hash==='#saved')setPage('saved');
 else if(target===5)card([]);
 else if(target>=3)kanaPage(target-3);
 else if(target===2)write('');
 else if(target>=0){period=target*7;readJapan()}
}
initProfiles(()=>{
 const currentHash=location.hash;
 session=null;tagPreset=uiLang==='pt'?'bunpo japones':'bunpo japanese';added=0;
 prefs={};inkRecords={};context=null;writingLine=null;lastCharacter='水';
 try{prefs=JSON.parse(profiles.getItem(prefsKey))||{};inkRecords=JSON.parse(profiles.getItem(scoreKey))||{}}catch{}
 Object.assign(kanjiLibrary.state,{level:0,selected:'水',text:'',writing:false,limit:36});
 setPage('library');window.bunpo.refreshAccount();
 if(currentHash){history.replaceState(null,'',location.pathname+location.search+currentHash);handleRoute()}
 else window.scrollTo(0,0);
});
handleRoute();
window.addEventListener('hashchange',handleRoute);
profiles.restore().then(ok=>{if(ok)window.dispatchEvent(new Event('bunpo:session'))});
})();

