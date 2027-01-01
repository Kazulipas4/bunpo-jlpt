"use strict";
// Os exemplos mostram uma leitura em contexto, não todas as leituras possíveis.
const colecoes=[
 ["Natureza","水 水 みず Água","火 火 ひ Fogo","木 木 き Árvore","山 山 やま Montanha","川 川 かわ Rio","空 空 そら Céu","月 月 つき Lua","日 日 ひ Sol","雨 雨 あめ Chuva","花 花 はな Flor","海 海 うみ Mar","雪 雪 ゆき Neve"],
 ["Primeiros passos","一 一つ ひとつ Um","二 二つ ふたつ Dois","三 三つ みっつ Três","十 十 じゅう Dez","人 人 ひと Pessoa","大 大きい おおきい Grande","小 小さい ちいさい Pequeno","上 上 うえ Em cima","下 下 した Embaixo","中 中 なか Dentro","口 口 くち Boca","目 目 め Olho"],
 ["Dia a dia","本 本 ほん Livro","学 学校 がっこう Escola","語 日本語 にほんご Japonês","車 車 くるま Carro","駅 駅 えき Estação","家 家 いえ Casa","友 友達 ともだち Amigo","猫 猫 ねこ Gato","犬 犬 いぬ Cachorro","食 食べる たべる Comer","飲 飲む のむ Beber","書 書く かく Escrever"],
 ["Desafio","愛 愛 あい Amor","夢 夢 ゆめ Sonho","心 心 こころ Coração","龍 龍 りゅう Dragão","桜 桜 さくら Cerejeira","難 難しい むずかしい Difícil","風 風 かぜ Vento","電 電車 でんしゃ Trem","魚 魚 さかな Peixe","鳥 鳥 とり Pássaro","漢 漢字 かんじ Kanji","旅 旅 たび Viagem"]
];
for(const pack of colecoes)pack[0]=L10n(pack[0]);
const inkWords=new Map();
for(const [, ...items] of colecoes)for(const item of items){
 const [key,word,reading,...pt]=item.split(' ');
 inkWords.set(key,[word,reading,L10n(pt.join(' '))]);
}
const inkPrefs={mode:0,grid:true,speed:1,pack:0,brush:0,precision:1};
const scoreKey='bunpo.escrita.v1';
let inkRecords={};
try{
 const saved=JSON.parse(profiles.getItem(scoreKey));
 if(saved&&typeof saved==='object'&&!Array.isArray(saved))inkRecords=saved;
}catch{}

// Meça a distância percorrida, sem depender da velocidade ou da taxa de eventos.
const strokeCache=new WeakMap();
function strokeModel(line){
 let model=strokeCache.get(line);
 if(!model){
  const total=line.getTotalLength();
  const samples=Array.from({length:33},(_,i)=>{
   const {x,y}=line.getPointAtLength(total*i/32);
   return [x,y];
  });
  model={total,samples};strokeCache.set(line,model);
 }
 return model;
}
function inkDistance(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1])}
function cleanStroke(points,radius){
 // Simplificação por desvio perpendicular. Mantém cantos e as duas pontas.
 // Só suavize vizinhos próximos. Uma amostra esparsa pode ser uma
 // quina intencional e não deve ser arredondada pelo filtro.
 const last=points.length-1;
 points=points.map(([x,y],i)=>{
  if(!i||i===last)return points[i];
  let sx=x*3,sy=y*3,n=3;
  for(const step of [-1,1])for(let k=1;k<=3;k++){
   const p=points[i+step*k];
   if(!p||(p[0]-x)**2+(p[1]-y)**2>5)break;
   const w=4-k;sx+=w*p[0];sy+=w*p[1];n+=w;
  }
  return [sx/n,sy/n];
 });
 const keep=new Uint8Array(points.length),stack=[0,last];
 keep[0]=keep[last]=1;
 while(stack.length){
  const b=stack.pop(),a=stack.pop(),[x,y]=points[a],dx=points[b][0]-x,dy=points[b][1]-y;
  const len2=dx*dx+dy*dy||1;
  let best=radius*radius,pivot=-1;
  for(let i=a+1;i<b;i++){
   const u=points[i][0]-x,v=points[i][1]-y,t=Math.max(0,Math.min(1,(u*dx+v*dy)/len2));
   const d=(u-t*dx)**2+(v-t*dy)**2;
   if(d>best){best=d;pivot=i}
  }
  if(pivot>=0){keep[pivot]=1;stack.push(a,pivot,pivot,b)}
 }
 return points.filter((_,i)=>keep[i]);
}
function checkStroke(points,line,precision=1){
 const {total,samples}=strokeModel(line);
 const short=L10n('Arraste até o fim do traço.');
 if(points.length<2||!(total>0)||points.some(([x,y])=>!Number.isFinite(x)||!Number.isFinite(y)))return short;
 const slack=[1.24,1,.76][precision]||1;
 const path=cleanStroke(points,Math.min(1.15,Math.max(.55,total*.032)));
 const lengths=[0];
 for(let i=1;i<path.length;i++)lengths.push(lengths[i-1]+inkDistance(path[i-1],path[i]));
 const len=lengths.at(-1),ratio=len/total;
 if(ratio<.22||len<.5)return short;
 const first=inkDistance(path[0],samples[0]),last=inkDistance(path.at(-1),samples.at(-1));
 let offsetX=0,offsetY=0,j=1,backward=0,forward=0;
 const deltas=[];
 for(let i=0;i<=32;i++){
  const travel=len*i/32;
  while(j<lengths.length-1&&lengths[j]<travel)j++;
  const t=(travel-lengths[j-1])/(lengths[j]-lengths[j-1]||1);
  const x=path[j-1][0]+(path[j][0]-path[j-1][0])*t;
  const y=path[j-1][1]+(path[j][1]-path[j-1][1])*t;
  const dx=x-samples[i][0],dy=y-samples[i][1];
  deltas.push([dx,dy]);offsetX+=dx;offsetY+=dy;
  forward+=dx*dx+dy*dy;
  backward+=(x-samples[32-i][0])**2+(y-samples[32-i][1])**2;
 }
 // A comparação nas duas direções funciona também para curvas quase fechadas.
 if(backward<forward)return L10n('Sentido invertido. Comece pela outra ponta.');
 const span=Math.min(1,total/42),shift=Math.hypot(offsetX,offsetY)/33;
 const limit=(7.4+3*span)*slack;
 if(first>limit*1.42)return L10n('Ajuste o ponto de partida deste traço.');
 if(ratio<1-.45*slack)return L10n('Ficou curto. Estenda um pouco mais.');
 if(ratio>1+.65*slack)return L10n('Faça só um traço antes de levantar a mão.');
 if(last>limit*1.55)return L10n('Confira a posição da ponta final.');
 // Separe um deslocamento uniforme da mudança de forma, sem liberar o traço
 // para qualquer região do quadro. Desvios locais grandes ainda são erros.
 let shape=0,worst=0;
 for(const [x,y] of deltas){
  const d=Math.hypot(x-offsetX/33,y-offsetY/33);
  shape+=d;worst=Math.max(worst,d);
 }
 shape/=33;
 if(shift>limit||shape>(2.2+4.9*span)*slack||worst>(4.9+9*span)*slack)
  return L10n('Ajuste a curva ou a posição. Tente seguir o modelo.');
 return Math.max(1,Math.round(100-Math.hypot(shift*2.7,shape*4)-Math.abs(1-ratio)*17));
}
function mountWriting({studio,c,paths,chars,isUnknown,choose,lookup,card,kana,embedded,sequence}){
 const {button,el,jp,toast}=window.bunpo;
 const box=(cls,...nodes)=>{const x=el('div',cls);x.append(...nodes);return x};
 const signs={
  play:'M6 4L19 12 6 20Z',pause:'M8 5v14M16 5v14',previous:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',
  back:'M5 8h10a6 6 0 0 1 0 12h-4M9 3L4 8l5 5',redo:'M19 8H9a6 6 0 0 0 0 12h4M15 3l5 5-5 5',
  retry:'M3 12a9 9 0 1 0 2-6l-2 2m0-6v6h6',grid:'M3 3h18v18H3ZM12 3v18M3 12h18',
  dice:'M7 3h10q4 0 4 4v10q0 4-4 4H7q-4 0-4-4V7q0-4 4-4M7.5 7.5h.1M12 12h.1M16.5 16.5h.1',
  hint:'M9 21h6M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9Z',
  check:'M4 12l5 5L20 6',save:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',eye:'M2 12Q12-3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  brush:'M9 15 19 3l2 2-10 12M10 16C3 12 7 21 2 21q11 1 8-5'
 };
 function svgNode(tag,attrs){
  const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);return node;
 }
 function pict(key){
  const svg=svgNode('svg',{viewBox:'0 0 24 24','aria-hidden':'true'});
  svg.append(svgNode('path',{d:signs[key]}));return svg;
 }
 function control(label,key,fn,cls='inkButton',compact=false){
  const b=button(compact?'':label,fn,cls);
  b.prepend(pict(key));b.title=label;b.setAttribute('aria-label',label);return b;
 }
 const circle=(label,key,fn)=>control(label,key,fn,'inkRound',true);
 const press=(b,v)=>b.setAttribute('aria-pressed',String(v));
 const N=paths.length,word=inkWords.get(c);
 let next,selected,statsUpdate;
 if(kana||embedded){
  next=(kana||embedded).next;statsUpdate=(kana||embedded).update;
 }else{
 const found=colecoes.findIndex(group=>group.slice(1).some(x=>x[0]===c));
 if(found>=0)inkPrefs.pack=found;
 const pack=colecoes[inkPrefs.pack],series=pack.slice(1).map(x=>x[0]);
 const pool=sequence?.length?sequence:chars.length>1?chars:series;
 const current=pool.indexOf(c);
 next=()=>choose(pool[(current+1)%pool.length]);
 const random=()=>{const others=pool.filter(x=>x!==c);choose(others[Math.floor(Math.random()*others.length)])};
 const packSelect=el('select','inkSelect');packSelect.setAttribute('aria-label',L10n('Coleção de kanjis'));
 colecoes.forEach(([name],i)=>packSelect.append(new Option(name,i)));
 packSelect.selectedIndex=inkPrefs.pack;
 packSelect.onchange=()=>{
  inkPrefs.pack=packSelect.selectedIndex;choose(colecoes[inkPrefs.pack][1][0],true);
 };
 const picks=box('inkPicks');
 const kanjis=[...new Set([...chars,...series])];
 const pickButtons=kanjis.map(ch=>{
  const b=button(ch,()=>choose(ch),'inkPick');b.lang='ja';b.classList.toggle('learned',!!inkRecords[ch]);press(b,ch===c);
  b.title=inkWords.get(ch)?.[2]||ch;picks.append(b);return b;
 });
 const shelf=box('inkShelf',packSelect,picks,circle(L10n('Sortear outro kanji'),'dice',random));
 const brand=jp('span','inkSeal',c);
 const definition=box('inkName',el('h2','',word?word[2]:L10n('Kanji ')+c),jp('p','',word?word[0]+'   '+word[1]:c));
 const stats=el('span','inkStats');
 statsUpdate=()=>{
  const record=inkRecords[c];
  stats.textContent=(N?N+L10n(' traço')+(N>1&&uiLang!=='zh'?'s':''):L10n('Sem modelo'))+(record?L10n('   ·   Melhor marca ')+record.best+'%':'')+ (sequence?'':'   ·   '+series.filter(x=>inkRecords[x]).length+'/'+series.length+L10n(' na coleção'));
 }
 const openDict=button(L10n('Dicionário'),()=>lookup(word?.[0]||c),'inkLink','dictionary');
 const anki=button('Anki',()=>card(word?[...word,'','',L10n('Escrita · ')+c]:[c]),'inkLink','anki');
 const heading=box('inkHeading',brand,definition,stats,box('inkLinks',openDict,anki,control(L10n('Próximo'),'next',next,'inkNext')));
 if(chars.length>1){
  const label=el('span','inkSubset',L10n('Da frase'));
  picks.prepend(label);
  for(const [i,b] of pickButtons.entries())if(i<chars.length)b.classList.add('fromPhrase');
  if(pickButtons[chars.length])picks.insertBefore(el('span','inkSubset',pack[0]),pickButtons[chars.length]);
 }
 if(!sequence)studio.append(shelf);
 if(isUnknown)studio.append(el('p','muted',L10n('Digite um kanji para buscar. Enquanto isso, pratique com o exemplo abaixo.')));
 studio.append(heading);statsUpdate();
 if(word&&chars.length>1)studio.append(el('p','inkContext',L10n('Exemplo de leitura do kanji. A pronúncia pode mudar na frase.')));
 selected=pickButtons[kanjis.indexOf(c)];
 if(selected)picks.scrollLeft=Math.max(0,selected.offsetLeft-picks.clientWidth/2+20);
 }
 const work=box('inkWork'),model=box('inkModel'),practice=box('inkPractice');
 studio.append(work);work.append(model,practice);
 const diagram=svgNode('svg',{viewBox:'0 0 109 109',role:'img','aria-label':L10n('Sequência de traços de ')+c});
 const pathNodes=paths.map(d=>svgNode('path',{d}));
 const inkPaths=paths.map(d=>new Path2D(d));
 const dot=svgNode('circle',{r:2.6,class:'inkDot'});
 diagram.append(...paths.map(d=>svgNode('path',{d,class:'inkGhost'})),...pathNodes,dot);
 dot.setAttribute('visibility','hidden');
 const status=el('span','inkCount'),speed=el('select','inkSpeed');
 speed.setAttribute('aria-label',L10n('Velocidade do modelo'));
 for(const v of [.5,1,1.5,2])speed.append(new Option(v.toLocaleString(document.documentElement.lang)+'×',v));
 speed.value=String(inkPrefs.speed);speed.onchange=()=>inkPrefs.speed=Number(speed.value);
 const demo=box('inkSheet',N?diagram:jp('span','inkNoModel',c));
 const play=control(L10n('Reproduzir'),'play',playPause,'inkPlay');
 const back=circle(L10n('Traço anterior'),'previous',()=>showStep(Math.max(0,step-1)));
 const forward=circle(L10n('Próximo traço'),'next',()=>showStep(Math.min(N-1,step+1)));
 const repeat=circle(L10n('Repetir este traço'),'retry',()=>startAnimation(step,true));
 const thumbnails=box('inkFrames'),bar=box('inkTransport',back,play,forward,repeat,speed);
 const caption=box('inkCaption',el('h3','',L10n('Ordem dos traços')),status);
 model.append(caption,demo,bar,thumbnails);
 const cover=box('inkCover',pict('eye'),el('h3','',L10n('Teste de memória')),el('p','',L10n('Desenhe sem olhar o modelo. Peça uma pista para ver o próximo traço.')),button(L10n('Revelar modelo'),()=>reveal(true),'inkPlay'));
 model.append(cover);cover.hidden=true;
 let frame=0,step=0,fraction=1,playing=false,single=false,lastTime=0,wait=0,showing=false;
 const lengths=pathNodes.map(p=>p.getTotalLength());
 const frames=paths.map((d,i)=>{
  const b=button('',()=>startAnimation(i,true),'inkFrame');
  const thumb=svgNode('svg',{viewBox:'0 0 109 109','aria-hidden':'true'});
  if(i)thumb.append(svgNode('path',{d:paths.slice(0,i).join(' ')}));
  thumb.append(svgNode('path',{d,class:'inkHot'}));b.append(thumb,el('small','',String(i+1)));
  b.setAttribute('aria-label',L10n('Ver traço ')+(i+1));thumbnails.append(b);return b;
 });
 let displayed=-1;
 function display(i,t=1){
  step=i;fraction=t;
  if(displayed!==i)pathNodes.forEach((p,k)=>{
   p.setAttribute('class',k===i?'inkHot':'inkSolid');
   p.setAttribute('visibility',k>i||k===i&&t===0?'hidden':'visible');
   if(k===i)p.setAttribute('stroke-dasharray',lengths[k]+' '+lengths[k]);
   else p.removeAttribute('stroke-dasharray');
  });
  displayed=i;
  pathNodes[i].setAttribute('visibility',t===0?'hidden':'visible');
  pathNodes[i].setAttribute('stroke-dashoffset',(1-t)*lengths[i]);
  const point=pathNodes[i].getPointAtLength(lengths[i]*t);
  dot.setAttribute('cx',point.x);dot.setAttribute('cy',point.y);dot.setAttribute('visibility',t<1?'visible':'hidden');
  if(frames[i].getAttribute('aria-pressed')==='true')return;
  status.textContent=L10n('Traço ')+(i+1)+L10n(' de ')+N;
  back.disabled=i===0;forward.disabled=i===N-1;
  frames.forEach((b,k)=>press(b,i===k));
  const b=frames[i],start=b.offsetLeft;
  if(start<thumbnails.scrollLeft||start+b.offsetWidth>thumbnails.scrollLeft+thumbnails.clientWidth)
   thumbnails.scrollLeft=start-thumbnails.clientWidth/2+b.offsetWidth/2;
 }
 function stop(){
  cancelAnimationFrame(frame);playing=false;lastTime=0;
  play.replaceChildren(pict('play'),fraction<1||wait>0?L10n('Continuar'):L10n('Reproduzir'));
  play.setAttribute('aria-label',play.textContent);play.title=play.textContent;
 }
 function showStep(i){wait=0;display(i);stop()}
 function tick(now){
  const dt=Math.min(80,now-(lastTime||now))*inkPrefs.speed;lastTime=now;
  if(wait>0){wait-=dt;if(wait<=0)display(step+1,0)}
  else{
   display(step,Math.min(1,fraction+dt/(370+lengths[step]*6)));
   if(fraction===1){if(single||step===N-1){stop();return}wait=175}
  }
  frame=requestAnimationFrame(tick);
 }
 function startAnimation(i,only=false,resume=false){
  stop();single=only;wait=0;playing=true;
  display(i,resume?fraction:0);play.replaceChildren(pict('pause'),L10n('Pausar'));play.title=L10n('Pausar');play.setAttribute('aria-label',L10n('Pausar'));
  frame=requestAnimationFrame(tick);
 }
 function playPause(){
  if(playing){stop();return}
  if(wait>0&&step<N-1){startAnimation(step+1);return}
  if(fraction<1){startAnimation(step,single,true);return}
  startAnimation(0);
 }
 if(N)display(N-1);
 else{status.textContent=L10n('Modelo tipográfico');bar.hidden=thumbnails.hidden=true;model.append(el('p','inkUnavailable',L10n('A ordem dos traços não está disponível. Você pode escrever livremente.')))}
 let mode=N?inkPrefs.mode:2,writing=[],pointer=null,trace=[],future=[],feedbackTimer,flash=[],hint=false,replayFrame=0;
 const sheet=box('inkSheet'),pad=el('canvas');pad.width=pad.height=872;
 pad.setAttribute('aria-label',L10n('Desenhe ')+c+L10n(' com o dedo, a caneta ou o mouse'));
 const ctx=pad.getContext('2d');ctx.scale(8,8);ctx.lineJoin=ctx.lineCap='round';
 const tabs=box('inkModes'),count=el('span','inkCount'),msg=el('p','inkMessage'),meter=el('progress','inkProgress');
 msg.setAttribute('role','status');meter.max=N||1;meter.setAttribute('aria-label',L10n('Progresso da escrita'));
 const modes=[L10n('Guiado'),L10n('Memória'),L10n('Livre')].map((text,i)=>{
  const b=button(text,()=>{if(mode===i)return;inkPrefs.mode=mode=i;reset()},'inkMode');
  b.disabled=!N&&i!==2;tabs.append(b);return b;
 });
 const tr=(pt,en,zh)=>uiLang==='pt'?pt:bilingual(en,zh);
 const sensitivity=el('select','inkSpeed');
 const precisionLabel=el('label','inkPrecision',tr('Tolerância','Tolerance','容错度'));
 for(const [i,label] of [
  tr('Maior','High','较高'),tr('Normal','Normal','标准'),tr('Menor','Low','较低')
 ].entries())sensitivity.append(new Option(label,i));
 sensitivity.value=String(inkPrefs.precision);
 sensitivity.onchange=()=>{inkPrefs.precision=Number(sensitivity.value)};
 precisionLabel.append(sensitivity);
 const suggestions=box('inkMatches');
 suggestions.setAttribute('aria-live','polite');
 const freeTip=tr('Desenhe um caractere para ver sugestões.','Draw one character to see suggestions.','写一个字查看候选。');
 let finder,delaySearch,revision=0;
 function clearSearch(){
  clearTimeout(delaySearch);revision++;
  suggestions.hidden=true;suggestions.replaceChildren();
 }
 function failedSearch(){
  finder?.terminate();finder=null;
  if(mode!==2||!trace.length)return;
  suggestions.hidden=false;
  suggestions.replaceChildren(el('span','',tr('Não foi possível carregar os modelos.','Could not load models.','无法加载模型。')),
   button(tr('Tentar de novo','Retry','重试'),searchInk,'inkButton'));
 }
 function searchInk(){
  clearSearch();
  if(mode!==2||!trace.length||trace.length>40)return;
  const id=revision;
  delaySearch=setTimeout(()=>{
   suggestions.hidden=false;
   suggestions.textContent=tr('Comparando traços…','Comparing strokes…','正在比对笔画…');
   try{
    if(!finder){
     finder=new Worker('reconhecer.js?v=1');
     finder.onerror=failedSearch;
     finder.onmessage=({data})=>{
      if(data.id!==revision||mode!==2)return;
      if(data.error){failedSearch();return}
      if(!data.chars.length){suggestions.textContent=freeTip;return}
      const label=tr('Toque para consultar no dicionário','Tap to look up in the dictionary','点击查词典');
      const candidates=box('inkCandidates');
      for(const ch of data.chars){
       const b=button(ch,()=>window.bunpo.lookup(ch),'inkPick');
       b.lang='ja';b.title=label+' · '+ch;
       candidates.append(b);
      }
      suggestions.replaceChildren(el('span','',label),candidates);
     };
    }
    finder.postMessage({id,lines:trace.map(s=>s.points)});
   }catch{failedSearch()}
  },280);
 }
 const undo=circle(L10n('Desfazer'),'back',()=>{if(trace.length){future.push(trace.pop());afterEdit()}});
 const redo=circle(L10n('Refazer'),'redo',()=>{if(future.length){trace.push(future.pop());afterEdit()}});
 const grid=circle(L10n('Alternar grade'),'grid',()=>{inkPrefs.grid=!inkPrefs.grid;setGrid()});
 function setGrid(){press(grid,inkPrefs.grid);work.classList.toggle('plainSheet',!inkPrefs.grid)}
 const brush=circle(L10n('Alternar espessura do pincel'),'brush',()=>{
  inkPrefs.brush=(inkPrefs.brush+1)%3;paint();say(L10n('Pincel ')+[L10n('médio'),L10n('grosso'),L10n('fino')][inkPrefs.brush]+'.');
 });
 const clean=control(L10n('Limpar'),'retry',reset);
 const tip=control(L10n('Pista'),'hint',()=>{
  if(trace.length>=N)return;
  hint=true;paint();
  if(mode===1)reveal(true);
  startAnimation(trace.length,true);say(L10n('Observe o traço ')+(trace.length+1)+L10n(' e tente acompanhar a direção.'));
 });
 const replay=circle(L10n('Rever minha escrita'),'play',()=>{
  cancelAnimationFrame(replayFrame);
  const start=performance.now(),steps=trace.map(x=>x.points);
  function draw(now){
   const t=(now-start)/520;
   if(t>=steps.length){paint();return}
   const i=Math.floor(t);
   paint(steps.slice(0,i).concat([steps[i].slice(0,1+Math.floor(steps[i].length*(t-i)))]));
   replayFrame=requestAnimationFrame(draw);
  }
  replayFrame=requestAnimationFrame(draw);
 });
 const result=box('inkResult',el('strong','',''),button(L10n('Repetir'),reset,'inkButton'),control(L10n('Próximo'),'next',next,'inkNext'));
 result.hidden=true;
 const hide=button(L10n('Ocultar modelo'),()=>reveal(false),'hideModel');
 model.append(hide);
 function reveal(show){
  showing=mode!==1||show;
  cover.hidden=showing;model.classList.toggle('covered',!showing);
  for(const block of [caption,demo,bar,thumbnails])block.inert=!showing;
  hide.hidden=mode!==1||!showing;
  if(!showing)stop();
 }
 const tools=box('inkTools',undo,redo,brush,grid,replay,tip,clean);
 sheet.append(pad);practice.append(box('inkCaption',tabs,count),meter,sheet,msg,precisionLabel,suggestions,tools,result);
 const help=el('p','inkFooter',L10n('A avaliação compara a posição, o sentido, o comprimento e a forma do traço. A pontuação é aproximada. Traços do KanjiVG · CC BY-SA 3.0.'));
 studio.append(help);
 function say(text,kind=''){msg.textContent=text;msg.dataset.kind=kind}
 const brushWidth=()=>[2.9,4.1,1.8][inkPrefs.brush];
 function renderTrace(points,color,width){
  if(!points.length)return;
  ctx.strokeStyle=ctx.fillStyle=color;ctx.lineWidth=width;
  ctx.beginPath();ctx.moveTo(...points[0]);
  if(points.length===1){ctx.arc(...points[0],width/2,0,Math.PI*2);ctx.fill();return}
  for(let i=1;i<points.length-1;i++){
   const [x,y]=points[i],next=points[i+1];
   ctx.quadraticCurveTo(x,y,(x+next[0])/2,(y+next[1])/2);
  }
  ctx.lineTo(...points.at(-1));ctx.stroke();
 }
 let colors;
 function syncColors(){
  const style=getComputedStyle(studio);
  colors={ink:style.getPropertyValue('--ink').trim(),accent:style.getPropertyValue('--accent').trim()};
 }
 syncColors();
 function paint(visible,includeGesture=true){
  const {ink,accent}=colors;
  ctx.clearRect(0,0,109,109);
  const i=trace.length;
  if(mode===0&&!visible){
   ctx.lineWidth=3.4;ctx.globalAlpha=.13;ctx.strokeStyle=ink;for(const p of inkPaths)ctx.stroke(p);ctx.globalAlpha=1;
  }
  if((mode===0||hint)&&mode!==2&&i<N&&!visible){
   ctx.strokeStyle=accent;ctx.globalAlpha=.35;ctx.lineWidth=3.5;ctx.stroke(inkPaths[i]);ctx.globalAlpha=1;
   const line=pathNodes[i],a=line.getPointAtLength(0),b=line.getPointAtLength(Math.min(lengths[i]*.58,13)),before=line.getPointAtLength(Math.min(lengths[i]*.42,10));
   const angle=Math.atan2(b.y-before.y,b.x-before.x);
   ctx.fillStyle=accent;ctx.beginPath();ctx.arc(a.x,a.y,2.45,0,Math.PI*2);ctx.fill();
   ctx.save();ctx.translate(b.x,b.y);ctx.rotate(angle);ctx.beginPath();ctx.moveTo(2,0);ctx.lineTo(-2,-2.7);ctx.lineTo(-2,2.7);ctx.closePath();ctx.fill();ctx.restore();
  }
  const width=brushWidth();
  for(const segment of visible||trace.map(s=>s.points))renderTrace(segment,ink,width);
  renderTrace(flash,accent,width);if(includeGesture)renderTrace(writing,ink,width);
 }
 function controls(){
  undo.disabled=replay.disabled=!trace.length;redo.disabled=!future.length;
  tip.hidden=mode===2;tip.disabled=trace.length>=N;
  count.textContent=mode===2?trace.length+L10n(' traços'):trace.length+' / '+N;
  meter.hidden=precisionLabel.hidden=mode===2;meter.value=trace.length;
  searchInk();
  result.hidden=mode===2||trace.length!==N;
  if(!result.hidden){
   const average=Math.round(trace.reduce((sum,entry)=>sum+entry.score,0)/N);
   result.firstChild.textContent=L10n('Concluído · ')+average+'%';
   inkRecords[c]={best:Math.max(Number(inkRecords[c]?.best)||0,average)};
   try{profiles.setItem(scoreKey,JSON.stringify(inkRecords))}catch{toast(L10n('O resultado ficará somente nesta sessão.'))}
   selected?.classList.add('learned');statsUpdate();reveal(true);showStep(N-1);
   say(L10n('Você completou ')+c+L10n('! Veja sua escrita ou avance para o próximo.'),'good');
  }
 }
 function cancelGesture(){
  pointer=null;writing=[];flash=[];clearTimeout(feedbackTimer);cancelAnimationFrame(replayFrame);
  cancelAnimationFrame(drawFrame);drawFrame=0;
 }
 function afterEdit(){
  cancelGesture();hint=false;if(mode===1)reveal(false);
  say(mode===2?freeTip:L10n('Continue a partir do traço ')+Math.min(trace.length+1,N)+'.');
  controls();paint();
 }
 function reset(){
  cancelGesture();trace=[];future=[];hint=false;reveal(false);
  modes.forEach((b,i)=>press(b,i===mode));
  say([L10n('Comece no ponto vermelho e siga a seta.'),L10n('Escreva de memória. Use a pista se precisar.'),freeTip][mode]);
  controls();paint();
 }
 // Guarde a camada pronta durante o gesto. Cada quadro redesenha apenas
 // o traço atual, mesmo que o navegador entregue vários eventos de uma vez.
 let drawFrame=0;
 const base=document.createElement('canvas');base.width=base.height=pad.width;
 const layer=base.getContext('2d');
 function captureBase(){
  paint(undefined,false);
  layer.clearRect(0,0,base.width,base.height);layer.drawImage(pad,0,0);
 }
 function drawGesture(){
  drawFrame=0;
  ctx.clearRect(0,0,109,109);ctx.drawImage(base,0,0,109,109);
  renderTrace(writing,colors.ink,brushWidth());
 }
 function record(e,coalesced=false){
  const r=pad.getBoundingClientRect();
  if(!r.width||!r.height)return;
  const add=evt=>{
   const x=(evt.clientX-r.left)*109/r.width,y=(evt.clientY-r.top)*109/r.height;
   const prev=writing.at(-1);
   if(!prev||Math.hypot(x-prev[0],y-prev[1])>.15)writing.push([x,y]);
  };
  if(coalesced)for(const evt of e.getCoalescedEvents?.()||[])add(evt);
  add(e);
 }
 pad.onpointerdown=e=>{
  if(pointer!==null||e.button!==0||mode!==2&&trace.length===N)return;
  cancelGesture();clearSearch();pointer=e.pointerId;pad.setPointerCapture(pointer);
  captureBase();record(e);drawGesture();
 };
 pad.onpointermove=e=>{
  if(e.pointerId!==pointer)return;
  record(e,true);
  if(!drawFrame)drawFrame=requestAnimationFrame(drawGesture);
 };
 pad.onpointerup=e=>{
  if(e.pointerId!==pointer)return;
  cancelAnimationFrame(drawFrame);drawFrame=0;pointer=null;record(e);
  if(!writing.length){paint();searchInk();return}
  const score=mode===2?0:checkStroke(writing,pathNodes[trace.length],inkPrefs.precision);
  if(typeof score==='string'){
   flash=writing;say(score,'retry');
   feedbackTimer=setTimeout(()=>{flash=[];paint()},600);
  }else{
   trace.push({points:writing,score});future=[];hint=false;
   if(mode===1&&showing)reveal(false);
   say(mode===2?L10n('Traço registrado.'):L10n('Traço ')+trace.length+' · '+score+L10n('% de semelhança. Continue!'),'good');
  }
  writing=[];controls();paint();
 };
 pad.onlostpointercapture=pad.onpointercancel=e=>{if(pointer===e.pointerId){cancelGesture();paint();searchInk()}};
 setGrid();reset();
 const observer=new MutationObserver(()=>{syncColors();if(pointer===null)paint();else{captureBase();drawGesture()}});observer.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
 return ()=>{observer.disconnect();stop();cancelGesture();clearSearch();finder?.terminate()};
}
