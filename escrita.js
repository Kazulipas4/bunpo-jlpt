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
const inkPrefs={mode:0,grid:true,speed:1,pack:0,brush:0};
const scoreKey='bunpo.escrita.v1';
let inkRecords={};
try{
 const saved=JSON.parse(profiles.getItem(scoreKey));
 if(saved&&typeof saved==='object'&&!Array.isArray(saved))inkRecords=saved;
}catch{}

// Compare caminhos com o mesmo intervalo de distância, independente da velocidade do gesto.
function checkStroke(points,line){
 const lengths=[0];
 for(let i=1;i<points.length;i++)lengths.push(lengths[i-1]+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
 const len=lengths.at(-1),total=line.getTotalLength();
 const distance=([x,y],p)=>Math.hypot(x-p.x,y-p.y);
 const start=line.getPointAtLength(0),end=line.getPointAtLength(total);
 const first=distance(points[0],start),last=distance(points.at(-1),end);
 if(len<total*.18)return L10n('Arraste até o fim do traço.');
 if(first+last>distance(points[0],end)+distance(points.at(-1),start)+8)return L10n('Sentido invertido. Comece pela outra ponta.');
 if(first>12)return L10n('Ajuste o ponto de partida deste traço.');
 if(len<total*.60)return L10n('Ficou curto. Estenda um pouco mais.');
 if(len>total*1.8)return L10n('Faça só um traço antes de levantar a mão.');
 if(last>14)return L10n('Confira a posição da ponta final.');
 let sum=0,j=1,max=0;
 for(let n=0;n<=24;n++){
  const travel=len*n/24;
  while(j<lengths.length-1&&lengths[j]<travel)j++;
  const factor=(travel-lengths[j-1])/(lengths[j]-lengths[j-1]||1);
  const p=points[j-1].map((x,k)=>x+(points[j][k]-x)*factor);
  const error=distance(p,line.getPointAtLength(total*n/24));
  sum+=error;max=Math.max(max,error);
 }
 if(sum/25>8||max>16)return L10n('Ajuste a curva ou a posição. Tente seguir o modelo.');
 return Math.max(1,Math.round(100-sum/25*4-Math.abs(1-len/total)*14));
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
 function display(i,t=1){
  step=i;fraction=t;
  pathNodes.forEach((p,k)=>{
   p.setAttribute('class',k===i?'inkHot':'inkSolid');
   p.setAttribute('visibility',k>i||k===i&&t===0?'hidden':'visible');
   if(k===i){p.setAttribute('stroke-dasharray',lengths[k]+' '+lengths[k]);p.setAttribute('stroke-dashoffset',(1-t)*lengths[k])}
   else p.removeAttribute('stroke-dasharray');
  });
  const point=pathNodes[i].getPointAtLength(lengths[i]*t);
  dot.setAttribute('cx',point.x);dot.setAttribute('cy',point.y);dot.setAttribute('visibility',t<1?'visible':'hidden');
  status.textContent=L10n('Traço ')+(i+1)+L10n(' de ')+N;
  back.disabled=i===0;forward.disabled=i===N-1;
  if(frames[i].getAttribute('aria-pressed')!=='true'){
   frames.forEach((b,k)=>press(b,i===k));
   const b=frames[i],start=b.offsetLeft;
   if(start<thumbnails.scrollLeft||start+b.offsetWidth>thumbnails.scrollLeft+thumbnails.clientWidth)
    thumbnails.scrollLeft=start-thumbnails.clientWidth/2+b.offsetWidth/2;
  }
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
 sheet.append(pad);practice.append(box('inkCaption',tabs,count),meter,sheet,msg,tools,result);
 const help=el('p','inkFooter',L10n('A avaliação compara a posição, o sentido, o comprimento e a forma do traço. A pontuação é aproximada. Traços do KanjiVG · CC BY-SA 3.0.')+(kana?'':L10n(' 188 modelos locais e mais via GitHub.').replace('188','989')));
 studio.append(help);
 function say(text,kind=''){msg.textContent=text;msg.dataset.kind=kind}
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
 function paint(visible){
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
  const width=[2.9,4.1,1.8][inkPrefs.brush];
  for(const segment of visible||trace.map(s=>s.points))renderTrace(segment,ink,width);
  renderTrace(flash,accent,width);renderTrace(writing,ink,width);
 }
 function controls(){
  undo.disabled=replay.disabled=!trace.length;redo.disabled=!future.length;
  tip.hidden=mode===2;tip.disabled=trace.length>=N;
  count.textContent=mode===2?trace.length+L10n(' traços'):trace.length+' / '+N;
  meter.hidden=mode===2;meter.value=trace.length;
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
 }
 function afterEdit(){
  cancelGesture();hint=false;if(mode===1)reveal(false);
  say(mode===2?L10n('Escreva como preferir.'):L10n('Continue a partir do traço ')+Math.min(trace.length+1,N)+'.');
  controls();paint();
 }
 function reset(){
  cancelGesture();trace=[];future=[];hint=false;reveal(false);
  modes.forEach((b,i)=>press(b,i===mode));
  say([L10n('Comece no ponto vermelho e siga a seta.'),L10n('Escreva de memória. Use a pista se precisar.'),L10n('Escrita livre, sem correção automática.')][mode]);
  controls();paint();
 }
 function position(e){
  const r=pad.getBoundingClientRect();
  return [(e.clientX-r.left)*109/r.width,(e.clientY-r.top)*109/r.height];
 }
 pad.onpointerdown=e=>{
  if(pointer!==null||e.button!==0||mode!==2&&trace.length===N)return;
  cancelGesture();pointer=e.pointerId;pad.setPointerCapture(pointer);writing=[position(e)];paint();
 };
 pad.onpointermove=e=>{
  if(e.pointerId!==pointer)return;
  for(const evt of e.getCoalescedEvents?.()||[e]){
   const xy=position(evt),prev=writing.at(-1);
   if(Math.hypot(xy[0]-prev[0],xy[1]-prev[1])>.15)writing.push(xy);
  }
  paint();
 };
 pad.onpointerup=e=>{
  if(e.pointerId!==pointer)return;
  pointer=null;writing.push(position(e));
  const score=mode===2?0:checkStroke(writing,pathNodes[trace.length]);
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
 pad.onlostpointercapture=pad.onpointercancel=e=>{if(pointer===e.pointerId){cancelGesture();paint()}};
 setGrid();reset();
 const observer=new MutationObserver(()=>{syncColors();paint()});observer.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
 return ()=>{observer.disconnect();stop();cancelGesture()};
}
