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
const number=n=>n.toLocaleString('pt-BR');
const originalInput=input.oninput,originalErase=$('erase').onclick;
const examples=aulas.flatMap(a=>a.examples);
let page='library',worker,serial=0,delay,context=null,cleanup=()=>{},showCount=18;
const hero=document.querySelector('.hero'),nav=document.querySelector('nav');
const pages={
 brasil:['ブラジルの歴史','História do Brasil','Dos povos originários à redemocratização, em japonês falado.',''],
 dictionary:['辞書','Dicionário','Japonês e português brasileiro · Busque também formas conjugadas.','Ex.: 食べました, ねこ ou amizade'],
 kanji:['書き方','Escrita de kanji','Observe a ordem dos traços e pratique com o dedo, a caneta ou o mouse.','Digite um kanji ou uma palavra, como 日本語'],
 anki:['暗記','Cartões do Anki','Monte um cartão, confira os campos e envie ao Anki no computador.','']
};
const historyHash='#historia-do-brasil';
function setPage(name,q=''){
 if(name==='brasil'||location.hash===historyHash){
  const fragment=name==='brasil'?historyHash:'';
  if(location.hash!==fragment)history.replaceState(null,'',location.pathname+location.search+fragment);
 }
 cleanup();cleanup=()=>{};clearTimeout(delay);serial++;
 if(dialog.open)dialog.close();
 page=name;studio.replaceChildren();const tool=pages[name];
 studio.hidden=!tool;$('biblioteca').hidden=!!tool;hero.classList.toggle('compact',!!tool);
 for(const b of nav.children)b.removeAttribute('aria-current');
 $(name).setAttribute('aria-current','page');
 document.querySelector('.search').hidden=name==='anki'||name==='brasil';
 document.querySelector('.skip').href=tool?'#studio':'#biblioteca';
 document.querySelector('.kicker').textContent=tool?tool[0]:'日本語文法';
 input.value=q;input.placeholder=tool?tool[3]:'Buscar em japonês, português ou rōmaji...';
 input.setAttribute('aria-label',input.placeholder);input.maxLength=100;
 if(!tool){section(name==='saved');input.oninput=originalInput;$('erase').onclick=originalErase;return}
 $('title').textContent=tool[1];$('intro').textContent=tool[2];
 function refresh(){document.querySelector('kbd').hidden=!!input.value;$('erase').hidden=!input.value}
 input.oninput=e=>{
  refresh();if(e?.isComposing)return;
  context=null;showCount=18;clearTimeout(delay);serial++;
  delay=setTimeout(()=>{if(page==='dictionary')search();if(page==='kanji')drawPage()},200);
 };
 $('erase').onclick=()=>{input.value='';input.oninput();input.focus()};refresh();
 window.scrollTo(0,0);
}
for(const name of ['library','saved'])$(name).onclick=()=>setPage(name);
$('dictionary').onclick=()=>lookup('');
$('kanji').onclick=()=>write('日');
$('anki').onclick=()=>card([]);
$('brasil').onclick=()=>readBrazil();
let period=0,byLine=false,kana=false,portuguese=false,returnLine;
function readBrazil(){
 setPage('brasil');
 const layout=div('readingLayout'),index=el('aside','timeline'),book=el('article','panel reader');
 const select=el('select','periodChoice');
 select.setAttribute('aria-label','Capítulo de história');
 index.append(el('h2','','Linha do tempo'));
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
  select.selectedIndex=period;
  links.forEach((link,i)=>i===period?link.setAttribute('aria-current','step'):link.removeAttribute('aria-current'));
  const [date,name,heading,lines,expression,explanation,source,url]=historia[period];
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
  toggle('Frase por frase',byLine,v=>byLine=v);
  toggle('Leitura em kana',kana,v=>kana=v);
  toggle('Tradução',portuguese,v=>portuguese=v);
  function renderLines(){
   passage.replaceChildren();
   passage.classList.toggle('segmented',byLine);
   const blocks=byLine?lines:[[0,1,2].map(n=>lines.map(row=>row[n]).join(n===2?' ':''))];
   blocks.forEach(([text,reading,pt],i)=>{
    const line=div('historyLine',jp('p','jpStory',text));
    if(kana)line.append(jp('p','kanaStory',reading));
    if(portuguese)line.append(el('p','translatedStory',pt));
    if(byLine){
     const b=btn('Cartão da frase',()=>{
      returnLine=i;card([text,reading,pt,'','','História do Brasil · '+name]);
     },'storyCard','anki');
     b.setAttribute('aria-label','Cartão da frase '+(i+1));line.append(b);
    }
    passage.append(line);
   });
  }
  renderLines();
  const note=el('aside','speechNote'),citation=el('a','',source+' ↗');
  note.append(el('strong','','Na fala'),jp('h3','',expression),el('p','',explanation));
  citation.href=url;citation.target='_blank';citation.rel='noopener noreferrer';
  const prev=btn('Anterior',()=>go(period-1)),next=period<historia.length-1?primary('Próximo capítulo',()=>go(period+1)):primary('Voltar ao início',()=>go(0));
  prev.disabled=period===0;
  book.replaceChildren(header,tools,passage,note,div('source',el('span','muted','Fonte histórica'),citation),act(prev,next));
 }
 draw();
}

function lookup(word,example=null){
 context=example;setPage('dictionary',word);showCount=18;
 const stats=div('smallprint'),chips=div('chips');
 for(const w of ['食べました','大好き','猫','友達','勉強','ゲーム','日本語'])chips.append(btn(w,()=>lookup(w),'chip'));
 const output=el('div','lexgrid');output.id='hits';stats.id='lexstate';stats.setAttribute('role','status');
 studio.append(chips,stats,output,muted('JMdict em português, versão comunitária. Há traduções imprecisas e trechos em outros idiomas. Confira o contexto antes de salvar.'));search();
}
function search(){
 const text=input.value.trim();
 if(!text){
  $('lexstate').textContent='232.883 grafias de base · 245.404 pares de grafia e leitura · 1.172.828 formas pesquisáveis com flexões';
  showRows([['食べる','たべる','v1 vt',0,'Comer • Alimentar-se'],['猫','ねこ','n',0,'Gato ou gata'],['友達','ともだち','n',0,'Amigo ou amiga'],['勉強','べんきょう','n vs',0,'Estudo • Com する, estudar'],['水','みず','n',0,'Água'],['話す','はなす','v5s vt',0,'Falar • Conversar • Contar']],6);return
 }
 $('lexstate').textContent='Consultando o dicionário…';
 $('hits').replaceChildren();
 if(!worker){
  worker=new Worker('busca.js');
  worker.onmessage=({data})=>{
   if(data.error){failure();return}
   if(data.id!==serial||page!=='dictionary')return;
   const {count,rows,loaded,total}=data;
   $('lexstate').textContent=number(count)+(count===1?' resultado':' resultados')+(loaded<total?' · Carregando índice '+loaded+'/'+total:' · Japonês ↔ português');
   showRows(rows,count,loaded<total);
  };
  worker.onerror=failure;
 }
 worker.postMessage({id:++serial,text,limit:showCount,phrase:!!context});
 function failure(){
  worker?.terminate();worker=null;
  if(page==='dictionary')$('lexstate').replaceChildren('A consulta não foi concluída. Verifique a conexão ou use um navegador atualizado. ',btn('Tentar novamente',search));
 }
}
const posLabel=pos=>pos.split(' ').map(k=>({n:'Substantivo',vs:'Verbo com する',v1:'Verbo ichidan',vt:'Transitivo',vi:'Intransitivo',exp:'Expressão',adv:'Advérbio','adj-i':'Adjetivo い','adj-na':'Adjetivo な',pn:'Pronome',int:'Interjeição',vk:'Verbo irregular','vs-i':'Verbo irregular'}[k]||(k.startsWith('v5')?'Verbo godan':''))).filter(Boolean).slice(0,2).join(' · ')||'Vocabulário';
function showRows(rows,count,loading=false){
 const box=$('hits');if(!box)return;box.replaceChildren();
 if(!count&&!loading){
  box.append(div('empty',title('Nenhum resultado'),muted('Tente uma palavra mais curta ou consulte o trecho nas aulas.'),btn('Buscar na gramática',()=>{const q=input.value;setPage('library');input.value=q;originalInput()})));return
 }
 for(const [w,k,pos,,gloss,form] of rows){
  const pt=gloss.split(' • '),reading=k||w,kind=posLabel(pos);
  const entry=el('article','panel lex');
  const chars=[...new Set(w.match(/\p{Script=Han}/gu)||[])];
  const headline=div('lexhead',jp('h3','jp',w),jp('span','muted',k));
  const ex=context||examples.find(e=>e[0].includes(w)&&w.length>1)||examples.find(e=>e[3].some(([piece])=>piece===w||piece===w+'が'||piece===w+'を'||piece===w+'は'));
  const desc=el('p','translation',pt.slice(0,3).join(' · '));
  const edit=()=>card([w,reading,gloss,ex?.[0]||'',ex?.[2]||'',kind,ex?.[1]||'']);
  entry.append(el('span','kind',kind),headline);
  if(form)entry.append(el('div','formnote',input.value+' · '+form));
  entry.append(desc);
  if(pt.length>3||ex){
   const more=el('details');more.append(el('summary','',pt.length>3?'Mais sentidos e contexto':'Exemplo em contexto'));
   if(pt.length>3)more.append(el('p','',pt.slice(3).join(' · ')));
   if(ex)more.append(jp('p','sample',ex[0]),jp('p','muted',ex[1]),el('p','',ex[2]));
   entry.append(more);
  }
  const controls=act(primary('Anki',edit,'anki'));
  if(chars.length)controls.append(btn('Escrever',()=>write(w),'btn','pen'));
  entry.append(controls);box.append(entry);
 }
 if(count>rows.length)box.append(btn('Mostrar mais',()=>{showCount+=24;search()},'more'));
}
window.bunpo.lookup=lookup;
const fields=['Palavra','Leitura','Significado','Frase em japonês','Tradução da frase','Classe ou observação','Leitura da frase'];
const prefsKey='bunpo.anki.v2';
let prefs={};
try{prefs=JSON.parse(localStorage.getItem(prefsKey))||{}}catch{}
let session=null;
async function callAnki(action,params={},key=''){
 const payload={action,version:6,params};if(key)payload.key=key;
 let response;
 try{
  response=await fetch('http://127.0.0.1:8765/',{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify(payload),credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(action==='requestPermission'?60000:12000)});
 }catch{throw Error('Não foi possível confirmar a resposta. Confira o Anki no mesmo computador, o AnkiConnect e as permissões de rede local do navegador. Antes de tentar de novo, confira se a nota já apareceu.')}
 if(!response.ok)throw Error('O AnkiConnect não respondeu corretamente.');
 const data=await response.json();
 if(data.error)throw Error(/duplicate/i.test(data.error)?'Esta nota já existe no Anki.':String(data.error).slice(0,260));
 return data.result;
}
function select(values,current,action){
 const s=el('select');
 for(const v of values){const o=el('option','',v);o.value=v;s.append(o)}
 if(values.includes(current))s.value=current;s.onchange=action;return s;
}
const escapeHTML=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('[sound:','&#91;sound:').replace(/\r?\n/g,'<br>');
function card(values){
 const origin=page,prior=input.value,previousContext=context;
 setPage('anki');const form=div('panel editor',title('Conteúdo do cartão')),controls=div('panel settings',title('Destino no Anki'));
 const edit=fields.map((name,i)=>{
  const x=el(i===2||i===3||i===4?'textarea':'input');x.value=values[i]||'';x.autocomplete='off';
  x.placeholder=['食べる','たべる','Comer','朝ご飯を食べる。','Tomo café da manhã.','Verbo ichidan','あさごはんをたべる。'][i];
  if([0,1,3,6].includes(i))x.lang='ja';x.oninput=update;return x
 });
 const tags=el('input');tags.value='bunpo japones';
 form.append(div('pair',label(fields[0],edit[0]),label(fields[1],edit[1])));
 for(let i=2;i<edit.length;i++)form.append(label(fields[i],edit[i]));
 form.append(label('Tags separadas por espaços',tags));
 const setup=el('details','setup'),link=el('a','','AnkiConnect · 2055492159');
 link.href='https://ankiweb.net/shared/info/2055492159';link.target='_blank';link.rel='noopener noreferrer';
 setup.append(el('summary','','Como conectar'),el('p','','No Anki Desktop, abra Ferramentas → Extensões → Obter extensões. Instale o complemento abaixo e reinicie o Anki.'),link,el('p','','Mantenha o Anki aberto. Autorize apenas a origem deste site quando solicitado e permita o acesso à rede local no navegador. O acesso vale para toda a origem, inclusive outros projetos no mesmo domínio. Não use curingas nem exponha a porta à internet.'),el('p','','Se o navegador bloquear o envio ou se estiver no celular, baixe o TSV e importe no Anki Desktop, com uma coluna para cada campo.'));
 const api=el('input');api.type='password';api.autocomplete='off';api.placeholder='Se configurada no AnkiConnect';
 const keyDetails=el('details','setup');keyDetails.append(el('summary','','Chave de API opcional'),label('Somente nesta sessão',api));
 const stage=div('stage'),notice=muted('Conecte-se para escolher o baralho e o tipo de nota.');notice.setAttribute('role','status');
 const connect=primary('Conectar ao Anki',connectNow);
 const preview=div('preview'),download=btn('Baixar TSV',exportTSV),send=primary('Enviar ao Anki',sendNote,'anki');
 let deck,model,names=[],mapping=[],seq=0,sent=false,busy=false;
 const choices=['Ignorar',...fields,'Verso completo','Palavra e leitura'];
 controls.append(muted('Conexão local via AnkiConnect no computador.'),setup,keyDetails,act(connect),stage,el('h3','','Prévia dos campos'),preview,notice,act(send,download));
 if(origin==='brasil')studio.append(btn('Voltar à leitura',()=>{
  readBrazil();const line=studio.querySelectorAll('.storyCard')[returnLine];
  line?.focus({preventScroll:true});line?.closest('.historyLine').scrollIntoView({block:'center'});
 },'btn back'));
 if(origin==='dictionary')studio.append(btn('Voltar à consulta',()=>lookup(prior,previousContext),'btn back'));
 studio.append(div('columns',form,controls));
 function content(name){
  const get=i=>edit[i].value.trim();
  if(name==='Verso completo')return [1,2,3,6,4,5].map(get).filter(Boolean).join('\n');
  if(name==='Palavra e leitura')return [get(0),get(1)].filter(Boolean).join(' · ');
  return fields.includes(name)?get(fields.indexOf(name)):'';
 }
 function mapped(){
  return names.length?names.map((name,i)=>[name,content(mapping[i].value)]):fields.map((name,i)=>[name,edit[i].value.trim()]);
 }
 function update(){
  sent=false;
  const entries=mapped();preview.replaceChildren();
  for(const [k,v] of entries)if(v)preview.append(div('mapped',el('small','',k),el('span','',v)));
  if(!preview.children.length)preview.append(muted('Preencha os campos do cartão para conferir a nota.'));
  send.disabled=busy||!names.length||!entries[0][1]||!entries.slice(1).some(([,v])=>v);
  download.disabled=!entries[0][1];
 }
 function save(){
  prefs={deck:deck.value,model:model.value,names,values:mapping.map(m=>m.value)};
  try{localStorage.setItem(prefsKey,JSON.stringify(prefs))}catch{}
 }
 function auto(name,i){
  const same=prefs.model===model.value&&prefs.names?.[i]===name;
  if(same&&choices.includes(prefs.values?.[i]))return prefs.values[i];
  if(names.length===2)return i===0?'Palavra':'Verso completo';
  const n=name.toLowerCase();
  if(/sentence.*read|leitura.*frase/.test(n))return fields[6];
  if(/tradu.*frase|sentence.*(meaning|trans)/.test(n))return fields[4];
  if(/senten|frase|exemplo/.test(n))return fields[3];
  if(/read|kana|leitura|furigana/.test(n))return fields[1];
  if(/gloss|meaning|signif|tradu|defini|verso|back/.test(n))return fields[2];
  if(/class|notas|notes|observ/.test(n))return fields[5];
  if(!i||/word|expres|palavra|termo|frente/.test(n))return fields[0];
  return 'Ignorar';
 }
 async function modelFields(){
  const n=++seq;names=[];mapping=[];stage.replaceChildren(div('pair',label('Baralho',deck),label('Tipo de nota',model)));update();
  notice.textContent='Consultando os campos…';
  try{
   const list=await callAnki('modelFieldNames',{modelName:model.value},session.key);
   if(n!==seq)return;
   if(!Array.isArray(list)||list.length<2)throw Error('Escolha um tipo de nota com pelo menos dois campos.');
   names=list;stage.append(el('h3','','Mapeamento'));
   mapping=names.map((field,i)=>{
    const s=select(choices,auto(field,i),()=>{save();update()});
    stage.append(label(field,s));return s
   });
   notice.textContent='Conectado. Confira os campos antes de enviar.';save();update();
  }catch(err){notice.textContent=err.message}
 }
 async function connectNow(){
  const key=api.value;api.value='';connect.disabled=true;notice.textContent='Confirme a permissão no Anki…';session=null;seq++;stage.replaceChildren();names=[];update();
  try{
   const auth=await callAnki('requestPermission');
   if(auth?.permission!=='granted')throw Error('O Anki não autorizou a conexão a partir deste site.');
   if(auth.requireApiKey&&!key)throw Error('Insira a chave configurada em “Chave de API opcional”.');
   const [decks,models]=await Promise.all(['deckNames','modelNames'].map(x=>callAnki(x,{},key)));
   if(!decks?.length||!models?.length)throw Error('Crie um baralho e um tipo de nota no Anki.');
   session={decks,models,key};await connected();
  }catch(err){notice.textContent=err.message}
  finally{connect.disabled=false}
 }
 async function connected(){
  deck=select(session.decks,prefs.deck,()=>{save();update()});
  model=select(session.models,prefs.model||session.models.find(v=>/^(básico|basic)$/i.test(v)),modelFields);
  connect.textContent='Reconectar';
  const disconnect=btn('Desconectar',()=>{session=null;seq++;stage.replaceChildren();names=[];disconnect.remove();connect.textContent='Conectar ao Anki';notice.textContent='Sessão encerrada neste site.';update()});
  connect.parentNode.querySelector('.disconnect')?.remove();disconnect.classList.add('disconnect');connect.after(disconnect);
  await modelFields();
 }
 async function sendNote(){
  if(sent||busy||!session||send.disabled)return;
  const note={deckName:deck.value,modelName:model.value,fields:Object.fromEntries(mapped().map(([k,v])=>[k,escapeHTML(v)])),tags:tags.value.trim().split(/\s+/).filter(Boolean),options:{allowDuplicate:false}};
  busy=true;send.disabled=true;notice.textContent='Enviando…';
  try{
   const id=await callAnki('addNote',{note},session.key);
   if(!Number.isSafeInteger(id))throw Error('Envio sem confirmação. Confira a coleção antes de repetir.');
   sent=true;notice.textContent='Nota adicionada a '+note.deckName+'.';
  }catch(err){notice.textContent=err.message}
  finally{busy=false;send.disabled=sent}
 }
 function exportTSV(){
  const line=mapped().map(([,v])=>escapeHTML(v).replace(/\t/g,' ')).concat(tags.value.replace(/[\r\n\t]+/g,' '));
  const content='#separator:tab\n#html:true\n#tags column:'+line.length+'\n'+line.map(s=>'"'+s.replaceAll('"','""')+'"').join('\t')+'\n';
  const a=el('a');a.download='bunpo-anki.tsv';a.href=URL.createObjectURL(new Blob([content],{type:'text/tab-separated-values;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 }
 update();if(session)connected();
}
window.bunpo.card=card;
let localPaths;
async function strokes(c){
 localPaths??=await (await fetch('dados/kanji.json')).json();
 if(localPaths[c])return localPaths[c];
 const code=c.codePointAt(0).toString(16).padStart(5,'0');
 const res=await fetch('https://raw.githubusercontent.com/KanjiVG/kanjivg/9b39713b8901dbd8ac7fc69d27935168e3e44553/kanji/'+code+'.svg',{credentials:'omit',redirect:'error',signal:AbortSignal.timeout(9000)});
 if(!res.ok)throw Error('Traços indisponíveis');
 const raw=await res.text();
 // Only numeric SVG path commands are used. No external markup enters the page.
 const paths=[...raw.matchAll(/<path\b[^>]*\sd="([^"]+)"/g)].map(m=>m[1]);
 if(!paths.length||paths.length>80||paths.some(d=>d.length>4000||!/^[mMlLcCqQsShHvVzZaAtT0-9.,+\s-]+$/.test(d)))throw Error('Dados indisponíveis');
 return localPaths[c]=paths;
}
function write(text){setPage('kanji',text);drawPage()}
async function drawPage(chosen){
 cleanup();cleanup=()=>{};
 const id=++serial,chars=[...new Set(input.value.match(/\p{Script=Han}/gu)||[])],c=chosen||chars[0]||'日';
 const picks=div('chips kanjiPicks');
 for(const ch of new Set([...chars,...'日水木人山本語学愛猫食書夢心桜'])){
  const b=btn(ch,()=>{if(chars.includes(ch))drawPage(ch);else write(ch)},'chip');b.lang='ja';b.setAttribute('aria-pressed',String(ch===c));picks.append(b)
 }
 const pending=muted('Carregando os traços…');studio.replaceChildren(picks,pending);
 if(input.value.trim()&&!chars.length){pending.textContent='Insira um kanji ou escolha um dos exemplos acima.';return}
 let paths=[];
 try{paths=await strokes(c)}catch{}
 if(id!==serial)return;
 pending.remove();
 let frame=0,timer=0,pointer=null,writing=[],trace=[],guided=!!paths.length,showGuide=true,speed=1;
 function stop(){cancelAnimationFrame(frame);clearTimeout(timer)}
 cleanup=stop;
 const demo=div('panel board'),practice=div('panel board'),info=div('lexhead',jp('h2','jp',c),muted(paths.length?paths.length+' traços':'Treino livre'));
 const progress=el('span','kind','Ordem dos traços');
 const ns='http://www.w3.org/2000/svg';
 function svgNode(tag,props){
  const x=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(props))x.setAttribute(k,v);return x
 }
 const svg=svgNode('svg',{viewBox:'0 0 109 109',role:'img','aria-label':'Modelo de '+c});
 const layers=paths.map(d=>{
  const ghost=svgNode('path',{d,class:'ghost'});svg.append(ghost);return ghost
 });
 const lines=paths.map(d=>{const p=svgNode('path',{d});svg.append(p);return p});
 const marker=svgNode('circle',{r:2.35,class:'tip'});svg.append(marker);
 const pad=el('canvas');pad.width=pad.height=872;pad.setAttribute('aria-label','Desenhe '+c+' com o dedo ou o mouse');
 const ctx=pad.getContext('2d');ctx.scale(8,8);ctx.lineCap=ctx.lineJoin='round';
 const msg=muted('');msg.setAttribute('role','status');
 const counter=el('span','kind');
 let step=paths.length;
 function display(completed,fraction=0){
  step=completed;const i=completed;
  lines.forEach((line,n)=>{
   const len=line.getTotalLength();
   line.setAttribute('stroke-dasharray',len+' '+len);
   line.setAttribute('stroke-dashoffset',len*(n<i?0:n===i?1-fraction:1));
   line.setAttribute('class',n===i?'current':'ink');
  });
  marker.setAttribute('visibility',i<paths.length?'visible':'hidden');
  if(i<paths.length){
   const p=lines[i].getPointAtLength(lines[i].getTotalLength()*fraction);marker.setAttribute('cx',p.x);marker.setAttribute('cy',p.y)
  }
  progress.textContent=(fraction>0?i+1:i)+' de '+paths.length+' traços';
 }
 function animate(i=0){
  stop();if(i>=paths.length){display(paths.length);return}
  const duration=(430+lines[i].getTotalLength()*5)/speed;
  let start;
  function tick(now){
   start??=now;const t=Math.min(1,(now-start)/duration);display(i,t);
   if(t<1)frame=requestAnimationFrame(tick);else{display(i+1);timer=setTimeout(()=>animate(i+1),220/speed)}
  }
  frame=requestAnimationFrame(tick)
 }
 const run=primary('Animar',()=>animate(0)),prev=btn('Anterior',()=>{stop();display(Math.max(0,step-1))}),next=btn('Próximo',()=>{stop();display(Math.min(paths.length,step+1))});
 const slow=btn('Devagar',()=>{speed=speed===1?.5:1;slow.setAttribute('aria-pressed',speed===.5);animate(0)});
 demo.append(div('cardTop',info,progress),div('paper',svg),act(run,prev,next,slow));
 if(!paths.length){
  demo.children[1].replaceChildren(jp('span','fallback',c));demo.lastChild.remove();
  demo.append(muted('Não há guia disponível para este caractere no momento. Use o modelo para escrever livremente.'))
 }
 function reset(){trace=[];writing=[];pointer=null;paint();msg.textContent=guided?'Comece no ponto vermelho e siga a linha.':'Escreva livremente sobre a grade.'}
 function paint(){
  const style=getComputedStyle(document.documentElement),ink=style.getPropertyValue('--ink'),accent=style.getPropertyValue('--accent');
  ctx.clearRect(0,0,109,109);ctx.lineWidth=3;
  if(showGuide){
   ctx.strokeStyle=ink;ctx.globalAlpha=.11;for(const d of paths)ctx.stroke(new Path2D(d));ctx.globalAlpha=1;
   if(guided&&paths[trace.length]){
    ctx.strokeStyle=accent;ctx.globalAlpha=.32;ctx.stroke(new Path2D(paths[trace.length]));ctx.globalAlpha=1;
    const p=lines[trace.length].getPointAtLength(0);ctx.beginPath();ctx.arc(p.x,p.y,2,0,Math.PI*2);ctx.fillStyle=accent;ctx.fill();
   }
  }
  ctx.strokeStyle=ink;ctx.lineWidth=2.6;
  for(const segment of [...trace,writing]){
   if(!segment.length)continue;
   ctx.beginPath();ctx.moveTo(...segment[0]);for(const p of segment)ctx.lineTo(...p);ctx.stroke()
  }
  counter.textContent=guided?trace.length+' de '+paths.length:trace.length+' traços';
 }
 function position(e){const r=pad.getBoundingClientRect();return [(e.clientX-r.left)*109/r.width,(e.clientY-r.top)*109/r.height]}
 function matches(points,line){
  const lengths=[0];for(let j=1;j<points.length;j++)lengths.push(lengths[j-1]+Math.hypot(points[j][0]-points[j-1][0],points[j][1]-points[j-1][1]));
  const actual=lengths.at(-1),expected=line.getTotalLength();
  if(actual<expected*.42||actual>expected*1.95)return false;
  let error=0,j=1;
  for(let n=0;n<=16;n++){
   const target=line.getPointAtLength(expected*n/16),travel=actual*n/16;
   while(j<lengths.length-1&&lengths[j]<travel)j++;
   const scale=(travel-lengths[j-1])/(lengths[j]-lengths[j-1]||1);
   const [x,y]=points[j-1].map((v,k)=>v+(points[j][k]-v)*scale);
   const distance=Math.hypot(target.x-x,target.y-y);
   if((n===0||n===16)&&distance>14)return false;error+=distance
  }
  return error/17<9;
 }
 pad.onpointerdown=e=>{
  if(pointer!==null||e.button!==0||guided&&trace.length===paths.length)return;
  pointer=e.pointerId;pad.setPointerCapture(pointer);writing=[position(e)];paint()
 };
 pad.onpointermove=e=>{if(pointer===e.pointerId){writing.push(position(e));paint()}};
 pad.onpointerup=e=>{
  if(pointer!==e.pointerId)return;
  writing.push(position(e));pointer=null;
  if(guided&&!matches(writing,lines[trace.length]))msg.textContent='Tente de novo. Confira o ponto de início e a direção do traço '+(trace.length+1)+'.';
  else{
   trace.push(writing);msg.textContent=guided?(trace.length===paths.length?'Kanji concluído! Tente agora sem o guia.':'Bom traço. Continue no próximo ponto.'):'Traço registrado.';
  }
  writing=[];paint();
 };
 pad.onpointercancel=()=>{pointer=null;writing=[];paint()};
 const toggle=btn('Ocultar guia',()=>{showGuide=!showGuide;toggle.textContent=showGuide?'Ocultar guia':'Mostrar guia';paint()});
 const mode=btn('Modo livre',()=>{guided=!guided;mode.textContent=guided?'Modo livre':'Modo guiado';reset()});
 const actions=act(btn('Desfazer',()=>{trace.pop();msg.textContent='Continue de onde parou.';paint()}),btn('Limpar',reset));
 if(paths.length)actions.append(toggle,mode);
 practice.append(div('cardTop',el('h3','','Sua escrita'),counter),div('paper',pad),actions,msg);
 studio.append(div('columns boards',demo,practice),act(primary('Consultar '+c,()=>lookup(c),'dictionary'),btn('Criar cartão',()=>card([c]),'btn','anki')),muted('Guia aproximado de direção e posição. 188 modelos locais. Outros caracteres usam o KanjiVG via GitHub. Traços © Ulrich Apel e colaboradores · CC BY-SA 3.0.'));
 if(paths.length)display(paths.length);reset();
 const observer=new MutationObserver(paint);observer.observe(document.documentElement,{attributes:true,attributeFilter:['class']});cleanup=()=>{stop();observer.disconnect()}
}
if(location.hash===historyHash)readBrazil();
window.addEventListener('hashchange',()=>{if(location.hash===historyHash&&page!=='brasil')readBrazil()});
})();
