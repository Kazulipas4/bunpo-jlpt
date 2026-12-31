"use strict";
// Capture the three grammar glosses before app.js localizes the lesson objects.
const duelEngine=(()=>{
 const grammar=aulas.map(a=>({level:+a.level,prompt:a.term,context:a.examples[0][0],answers:[a.meaning,...lessonsByLanguage[a.id].slice(0,2)]}));
 const kinds=['k','w','r','g'];
 function parse(hash){
  if(typeof hash!=='string'||hash.length>900)return null;
  const [core,...names]=hash.split('~');
  if(names.length>2)return null;
  try{
   for(let j=0;j<names.length;j++){
    names[j]=decodeURIComponent(names[j]);
    if(names[j]&&!profiles.validName(names[j]))return null;
   }
  }catch{return null}
  const match=/^#duelo\/1\.([2-5])([mkwrg])(5|10|20)\.([0-9a-f]{8})(?:\.([0-3]+)(?:\.([0-3]+))?)?$/.exec(core);
  if(!match)return null;
  const [,level,mode,count,seed,first='',second='']=match;
  if([first,second].some(v=>v&&v.length!==+count))return null;
  if(names[1]&&!second)return null;
  return {level:+level,mode,count:+count,seed,first,second,host:names[0]||'',guest:names[1]||''};
 }
 const encode=({level,mode,count,seed,first,second,host='',guest=''})=>
  ['#duelo/1',level+mode+count,seed,first,second].filter(Boolean).join('.')+
  (host||guest?'~'+encodeURIComponent(host)+(guest?'~'+encodeURIComponent(guest):''):'');
 // A fixed shuffle keeps both players' questions and answer positions identical in any UI language.
 function make(game,entries){
  let state=parseInt(game.seed,16);
  const pick=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return Math.floor(n*state/4294967296)};
  function shuffle(a){
   for(let i=a.length-1;i>0;i--){const j=pick(i+1);[a[i],a[j]]=[a[j],a[i]]}
   return a;
  }
  const k=[],w=[],r=[],seen=new Set();
  const levels=new Map(entries.map(item=>[item.c,item.level]));
  for(const item of entries){
   if(item.level!==game.level)continue;
   k.push({prompt:item.c,answers:item.meaningsRaw,detail:item.words[0].slice(0,2).join(' · ')});
   for(const [prompt,kana,...gloss] of item.examples){
    if(seen.has(prompt)||!/[一-龯々]/u.test(prompt))continue;
    // Keep legacy turn links stable. Live words may use only the selected or easier kanji.
    if(game.seconds&&Array.from(prompt).some(c=>/[一-龯]/u.test(c)&&!(levels.get(c)>=game.level)))continue;
    seen.add(prompt);
    w.push({prompt,answers:gloss,detail:kana});
    r.push({prompt,answers:[kana,kana,kana],extra:gloss});
   }
  }
  const pools={k,w,r,g:grammar.filter(a=>a.level===game.level)};
  const queues={},used=new Set(),rounds=[];
  for(const kind of kinds)queues[kind]=shuffle([...pools[kind]]);
  const schedule=[];
  while(schedule.length<game.count)schedule.push(...(game.mode==='m'?shuffle([...kinds]):[game.mode]));
  for(const kind of schedule.slice(0,game.count)){
   const q=queues[kind].find(a=>!used.has(a.prompt));
   if(!q)throw Error('Empty question pool');
   used.add(q.prompt);
   const choices=[q];
   for(const other of shuffle([...pools[kind]])){
    if(choices.some(x=>x.prompt===other.prompt||x.answers.some((v,i)=>v.trim().toLowerCase()===other.answers[i].trim().toLowerCase())))continue;
    choices.push(other);
    if(choices.length===4)break;
   }
   if(choices.length!==4)throw Error('Empty answer pool');
   shuffle(choices);
   rounds.push({kind,q,choices,right:choices.indexOf(q)});
  }
  return rounds;
 }
 const points=(rounds,picks)=>rounds.reduce((n,r,i)=>n+Number(String(r.right)===picks[i]),0);
 function performance(rounds,picks){
  const groups={};
  let correct=0,streak=0,best=0;
  for(let n=0;n<Math.min(rounds.length,picks.length);n++){
   const {kind,right}=rounds[n];
   const group=groups[kind]||=( {total:0,correct:0} );
   group.total++;
   if(String(right)===picks[n]){
    correct++;group.correct++;streak++;best=Math.max(best,streak);
   }else streak=0;
  }
  return {correct,streak,best,groups};
 }
 return {parse,encode,make,points,performance};
})();

function mountDuel({studio,hash,open}){
 const {el,button,jp,icon}=window.bunpo;
 const {parse,encode,make,points,performance}=duelEngine;
 const i=['pt','en','zh'].indexOf(uiLang),t=(...strings)=>strings[i];
 const topics={m:t('Misto','Mixed','综合'),k:t('Kanjis','Kanji','汉字'),w:t('Palavras','Words','词汇'),r:t('Leitura de palavras','Word readings','词语读音'),g:t('Gramática','Grammar','语法')};
 const questions={k:t('O que significa este kanji?','What does this kanji mean?','这个汉字是什么意思？'),w:t('O que significa esta palavra?','What does this word mean?','这个词是什么意思？'),r:t('Como se lê esta palavra?','How do you read this word?','这个词怎么读？'),g:t('O que esta estrutura indica na frase?','What does this pattern express here?','这个句型在这里表示什么？')};
 const newGame=t('Nova partida','New match','新对战');
 const lastKey='bunpo.duel.last',saveKey='bunpo.duel.v1';
 const row=(cls,...nodes)=>{const d=el('div',cls);d.append(...nodes);return d};
 const hint=s=>el('p','duHint',s);
 const h=s=>el('h2','duTitle',s);
 const main=(label,action,symbol='arrow')=>button(label,action,'btn primary duMain',symbol);
 const back=()=>button(newGame,()=>open(),'btn');
 let config=parse(hash),solo=false,soloClock;
 const codeAbort=new AbortController();
 let alive=true,rounds=[],picks='',answered=false,leaveLive=()=>{},liveNames;
 const summary=c=>'N'+c.level+' · '+topics[c.mode]+' · '+c.count+' '+t('questões','questions','题');
 const sun=config?.host||t('Jogador 1','Player 1','玩家 1'),moon=config?.guest||t('Jogador 2','Player 2','玩家 2');
 let player=config?.first?moon:sun;
 let selectedName=profiles.current?.name||'';
 function nameField(){
  const input=el('input','pfField');input.type='text';input.maxLength=30;
  input.value=selectedName;input.placeholder=t('Seu nome na partida','Your match name','你的对战名称');
  input.addEventListener('input',()=>{selectedName=input.value.trim();input.setCustomValidity('')});
  const label=el('label','pfLabel',t('Nome na partida','Match name','对战名称'));label.append(input);
  return {label,input,read(){
   const name=input.value.normalize('NFC').trim();
   if(name&&!profiles.validName(name)){
    input.setCustomValidity(t('Use até 30 letras, números ou caracteres japoneses.','Use up to 30 letters, numbers or Japanese characters.','请输入最多 30 个文字或数字。'));
    input.reportValidity();return null;
   }
   return name;
  }};
 }
 const hostName=nameField();
 const hostPhoto=photoChoice();
 function store(key,value){try{profiles.setItem(key,value)}catch{}}
 function read(key){try{return profiles.getItem(key)||''}catch{return ''}}
 function display(...content){
  if(!alive)return;
  studio.replaceChildren(...content);
  const title=studio.querySelector('h2');
  if(title){title.tabIndex=-1;title.focus({preventScroll:true})}
 }
 function reveal(node){node.scrollIntoView({block:'nearest'})}
 function avatar(name,photo,side){
  const mark=row('duMedal duAvatar',icon(side===0?'sun':'moon'));
  mark.dataset.duAvatar=String(side);
  if(photo){
   const img=el('img','duPhoto');img.alt='';img.src=photo;
   img.onerror=()=>mark.replaceChildren(icon(side===0?'sun':'moon'));
   mark.replaceChildren(img);
  }
  return mark;
 }
 function photoChoice(){
  const photo=profiles.current?.photo||'';
  const check=el('input');check.type='checkbox';check.checked=true;
  const label=row('duPhotoChoice',check,el('span','',t('Mostrar minha foto nesta sala','Show my photo in this room','在此房间展示我的照片')));
  const note=hint(t('A foto será enviada de forma criptografada ao outro jogador desta sala.','Your photo will be shared with the other player in this room using encryption.','照片将加密发送给此房间的另一位玩家。'));
  const box=row('duPhotoOptions',label,note);box.hidden=!photo;
  async function read(){
   if(!photo||!check.checked)return '';
   try{
    const img=new Image();img.src=photo;await img.decode();
    const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
    for(const size of [192,160,128,96]){
     canvas.width=canvas.height=size;ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,size,size);
     for(const quality of [.9,.82,.74]){
      const data=canvas.toDataURL('image/jpeg',quality);
      if(liveRoom.validPhoto(data))return data;
     }
    }
   }catch{}
   return '';
  }
  return {box,read};
 }
 function scorePanel(a='?',b='?',caption='',names=liveNames||[sun,moon],photos=[]){
  function side(name,symbol,score){
   const mark=avatar(name,photos[symbol==='sun'?0:1],symbol==='sun'?0:1);
   return row('duPlayer '+symbol,mark,el('b','',name),el('strong','',String(score)));
  }
  const panel=row('duBoard',row('duVersus',side(names[0],'sun',a),el('b','duVS','VS'),side(names[1],'moon',b)));
  if(caption)panel.append(row('duCaption',caption));
  return panel;
 }
 function roundTrack(items,position,answers){
  const track=row('duTrack');
  track.setAttribute('role','list');
  track.setAttribute('aria-label',t('Rodadas','Rounds','回合'));
  items.forEach(({right},n)=>{
   const done=n<answers.length;
   const good=done&&answers[n]===String(right);
   const state=done?(good?'correct':'incorrect'):n===position?'current':'upcoming';
   const label=t('Rodada','Round','回合')+' '+(n+1)+' · '+({
    correct:t('Acerto','Correct','正确'),incorrect:t('Erro ou tempo esgotado','Missed','错误或超时'),
    current:t('Atual','Current','当前'),upcoming:t('Próxima','Upcoming','未开始')
   })[state];
   const cell=el('span','duTick '+state,done?(good?'✓':'×'):String(n+1));
   cell.setAttribute('role','listitem');cell.setAttribute('aria-label',label);cell.title=label;
   if(state==='current')cell.setAttribute('aria-current','step');
   track.append(cell);
  });
  return track;
 }
 function recap(items,first,second,names=[sun,moon]){
  const box=row('duRecap');
  box.append(el('h3','',t('Resumo da partida','Match insights','对战总结')));
  for(const [side,picks] of [first,second].entries()){
   if(!picks)continue;
   const stats=performance(items,picks);
   const panel=row('duRecapSide',el('b','',names[side]||defaultsForSide(side)));
   const percent=Math.round(100*stats.correct/items.length);
   const accuracy=el('progress','duAccuracy');accuracy.max=items.length;accuracy.value=stats.correct;
   accuracy.setAttribute('aria-label',t('Precisão','Accuracy','正确率'));
   panel.append(el('strong','',percent+'%'),accuracy,
    el('small','',t('Melhor sequência','Best streak','最长连胜')+' · '+stats.best));
   const categories=row('duCategories');
   for(const [kind,g] of Object.entries(stats.groups)){
    categories.append(el('span','',topics[kind]+' · '+g.correct+'/'+g.total));
   }
   panel.append(categories);box.append(panel);
  }
  return box;
 }
 function defaultsForSide(side){return side?moon:sun}
 function start(c){
  if(hostName.read()===null)return;
  const seed=crypto.getRandomValues(new Uint32Array(1))[0].toString(16).padStart(8,'0');
  open(encode({level:c.level,mode:c.mode,count:c.count,seed,host:hostName.read()||''}));
 }
 function live(link,host,photo=''){
  leaveLive=mountLive({link,host,t,el,button,row,main,h,hint,summary,share,display,back,nameField,initialName:host?hostName.read()||'':'',initialPhoto:photo,photoChoice,avatar,engine:duelEngine,studio,topics,questions,review,scorePanel,roundTrack,recap,
   setRound:(items,names)=>{rounds=items;liveNames=names}});
 }
 function setup(){
  const c={level:Number(profiles.current?.level||5),mode:'r',count:10,seconds:10,live:true};
  const form=row('duCard duForm',h(t('Criar desafio','Create a challenge','创建挑战')));
  function group(title,key,items){
   const area=row('duOptions');
   area.setAttribute('role','group');area.setAttribute('aria-label',title);
   for(const [id,label] of items){
    const b=button(label,()=>{
     c[key]=id;
     for(const item of area.children)item.setAttribute('aria-pressed',String(item===b));
     refreshMode();
    },'duOption');
    b.setAttribute('aria-pressed',String(id===c[key]));area.append(b);
   }
   form.append(el('h3','',title),area);return area;
  }
  group(t('Modo de jogo','Game mode','对战模式'),'live',[[true,t('Ao vivo','Live','实时')],[false,t('Por turnos','Take turns','轮流')],['solo',t('Solo','Solo','单人')]]);
  group(t('Nível JLPT','JLPT level','JLPT 等级'),'level',[5,4,3,2].map(n=>[n,'N'+n]));
  group(t('Categoria','Category','类别'),'mode',Object.entries(topics));
  group(t('Quantidade de questões','Number of questions','题目数量'),'count',[5,10,20].map(n=>[n,String(n)]));
  const timer=group(t('Tempo por questão','Time per question','每题限时'),'seconds',[
   [0,t('Sem limite (solo)','No limit (solo)','不限时（单人）')],...[5,10,15,30].map(v=>[v,v+' s'])]);
  const preview=el('span','',summary(c));
  const info=row('duCard duInfo',scorePanel('–','–',preview),h(t('Como jogar por link','Play by link','链接对战说明')));
  const steps=el('ol','duSteps');
  for(const step of [
   t('Cada acerto vale um ponto.','Each correct answer earns one point.','每答对一题得一分。'),
   t('Envie o link. A outra pessoa joga no tempo dela.','Send the invite link. Your opponent plays whenever they like.','发送邀请链接，对方可随时作答。'),
   t('Peça o link do placar de volta para ver o resultado dos dois.','Ask your opponent to send back the scoreboard link.','请对方发回比分链接，查看双方成绩。')
  ])steps.append(el('li','',step));
  const tip=hint('');
  const guide=el('ol','duSteps');
  for(const text of [
   t('Crie uma sala e envie o convite para uma pessoa.','Create a room and invite one person.','创建房间并邀请一位朋友。'),
   t('Espere a outra pessoa entrar e inicie a contagem regressiva.','Wait for the other player, then start the countdown.','对方加入后，开始倒计时。'),
   t('Cada acerto vale um ponto. A resposta aparece quando os dois jogam ou o tempo acaba.','Each correct answer earns a point. Answers appear when both have played or time runs out.','每答对一题得一分，双方作答或时间结束后公布答案。')
  ])guide.append(el('li','',text));
  const soloGuide=row('duSoloGuide',h(t('Treino individual','Solo practice','单人练习')),
   hint(t('Escolha o nível, a categoria e a quantidade de questões. Você pode jogar com ou sem limite de tempo.',
    'Choose a level, category and question count. Play with or without a time limit.','选择等级、类别和题数，可选择是否限时。')),
   hint(t('Ao terminar, confira sua precisão, sequência e todas as respostas.',
    'Review your accuracy, streak and answers when you finish.','完成后查看正确率、连胜和答案。')));
  info.append(guide,steps,soloGuide,tip);
  const launch=main(t('Criar sala ao vivo','Create live room','创建实时房间'),async()=>{
   if(hostName.read()===null||launch.disabled)return;
   launch.disabled=true;
   try{const photo=await hostPhoto.read();if(alive)live(liveRoom.make(c),true,photo)}
   finally{launch.disabled=false}
  },'trophy');
  const turn=main(t('Começar minha rodada','Start my round','开始我的回合'),()=>start(c));
  const soloButton=main(t('Iniciar desafio solo','Start solo challenge','开始单人挑战'),()=>startSolo(c),'trophy');
  function refreshMode(){
   const isLive=c.live===true,isSolo=c.live==='solo';
   timer.hidden=timer.previousElementSibling.hidden=!(isLive||isSolo);
   timer.children[0].hidden=!isSolo;
   if(!isSolo&&c.seconds===0){c.seconds=10;for(const b of timer.children)b.setAttribute('aria-pressed',String(b.textContent==='10 s'))}
   guide.hidden=launch.hidden=!isLive;
   info.children[0].hidden=info.children[1].hidden=isSolo;
   soloGuide.hidden=!isSolo;
   hostName.label.hidden=isSolo;
   hostPhoto.box.hidden=!isLive||!profiles.current?.photo;
   steps.hidden=turn.hidden=c.live!==false;
   soloButton.hidden=!isSolo;
   preview.textContent=summary(c)+((isLive||isSolo)&&c.seconds?' · '+c.seconds+' s':'');
   tip.textContent=isSolo?t('Pratique sozinho com correção imediata. Nenhum convite é necessário.','Practice alone with instant feedback. No invite needed.','单人练习，立即反馈，无需邀请。'):isLive?t('Conexão experimental via EMQX. Deixe a aba aberta.','Experimental connection via EMQX. Keep your tab open.','通过 EMQX 实验性连接，请保持页面打开。'):t('Também dá para jogar no mesmo aparelho.','You can also take turns on one device.','也可以共用一台设备轮流作答。');
  }
  form.append(hostName.label,hostPhoto.box);
  form.append(launch,turn,soloButton);refreshMode();
  const last=read(lastKey),lastGame=parse(last);
  if(lastGame)form.append(button(t('Retomar','Reopen','继续')+' · '+summary(lastGame),()=>open(last),'duResume'));
  const codeInput=el('input','pfField');codeInput.type='text';codeInput.maxLength=40;
  codeInput.placeholder='ABCD-EFGH-JKLM-NPQR';codeInput.autocomplete='off';codeInput.spellcheck=false;
  const codeLabel=el('label','pfLabel',t('Código da sala','Room code','房间代码'));codeLabel.append(codeInput);
  const codeStatus=hint('');codeStatus.setAttribute('role','status');
  const joinCode=()=>{
   const code=liveRoom.normalizeCode(codeInput.value);
   if(!code){codeStatus.textContent=t('Informe os 16 caracteres do código.','Enter the 16-character code.','请输入 16 位代码。');return}
   open(liveRoom.shortHash(code));
  };
  codeInput.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();joinCode()}});
  const joinBox=row('duCard duCodeJoin',h(t('Entrar com código','Join with a code','通过代码加入')),codeLabel,
   main(t('Entrar na sala','Join room','加入房间'),joinCode),codeStatus);
  display(row('duLayout',form,row('duSetupSide',joinBox,info)));
 }
 function invite(){
  const guestName=nameField();
  const card=row('duCard duCenter',h(t('Você recebeu um desafio!','You’ve been challenged!','你收到了一份挑战！')),scorePanel('?','–',summary(config)),
    hint(t('O placar aparece quando você terminar.','Scores appear when you finish.','完成后可查看比分。')),
    guestName.label,main(t('Aceitar e jogar','Accept and play','接受挑战'),()=>{if(guestName.read()===null)return;store(lastKey,hash);play()}),back());
  display(card);
 }
 function share(link,label){
  const url=new URL(location.pathname,location.origin);
  url.searchParams.set('v','16');url.hash=link;
  const field=el('input','duLink');field.value=url.href;field.readOnly=true;field.setAttribute('aria-label',label);field.onclick=()=>field.select();
  const message=hint('');message.setAttribute('role','status');
  const manual=()=>{field.focus();field.select();message.textContent=t('Copie o link selecionado.','Copy the selected link.','请复制选中的链接。')};
  const buttons=row('duActions',main(label,async()=>{
   try{await navigator.clipboard.writeText(url.href);message.textContent=t('Link copiado!','Link copied!','已复制链接！')}
   catch{manual()}
  },'cards'));
  if(navigator.share)buttons.append(button(t('Compartilhar','Share','分享'),async()=>{
   try{await navigator.share({title:'Bunpō · '+(config?summary(config):t('Competição','Competition','对战')),url:url.href})}catch(e){if(e.name!=='AbortError')manual()}
  }));
  return row('duShare',field,buttons,message);
 }
 function detail(q){return q.extra?.[i]||q.detail||q.context||''}
 function review(first,second){
  const box=el('details','duReview');
  box.append(el('summary','',t('Revisar respostas','Review answers','查看答案')));
  rounds.forEach(({q,choices,right},n)=>{
   const line=row('duLine',jp('b','',q.prompt),el('span','',q.answers[i]),el('small','',detail(q)));
   for(const [name,answers] of [[liveNames?.[0]||sun,first],[liveNames?.[1]||moon,second]]){
    if(!answers)continue;
    const correct=+answers[n]===right;
    line.append(el('span',correct?'duGood':'duBad',name+(correct?' ✓':' ✕ · '+(choices[+answers[n]]?.answers[i]||t('Tempo esgotado','Time’s up','时间到')))));
   }
   box.append(line);
  });
  return box;
 }
 function finished(){
  const {first,second}=config;
  const a=points(rounds,first),b=points(rounds,second);
  const caption=a===b?t('Empate!','It’s a tie!','平局！'):t((a>b?sun:moon)+' venceu!',(a>b?sun:moon)+' wins!',(a>b?sun:moon)+'获胜！');
  const card=row('duCard duCenter',h(caption),scorePanel(a,b,summary(config)),
   hint(t('Compartilhe este link para que os dois possam conferir o resultado.','Share this link so both players can check the scores.','分享此链接，双方即可查看比分。')),
   share(hash,t('Copiar link do placar','Copy scoreboard link','复制比分链接')),
   row('duActions',button(t('Revanche','Rematch','再来一局'),()=>start(config),'btn','trophy'),back()),recap(rounds,first,second),review(first,second));
  display(card);
 }
 function exitSolo(){
  clearInterval(soloClock);solo=false;config=null;picks='';rounds=[];answered=false;player=sun;liveNames=undefined;setup();
 }
 async function startSolo(c){
  clearInterval(soloClock);
  solo=true;config={level:c.level,mode:c.mode,count:c.count,seconds:c.seconds,
   seed:crypto.getRandomValues(new Uint32Array(1))[0].toString(16).padStart(8,'0')};
  player=profiles.current?.name||t('Você','You','你');liveNames=[player];picks='';answered=false;
  display(hint(t('Preparando desafio solo…','Preparing solo challenge…','正在准备单人挑战…')));
  try{
   const entries=await kanjiLibrary.load();
   if(!alive)return;
   rounds=make({...config,seconds:0},entries);play();
  }catch{
   if(alive)display(row('duCard duCenter',h(t('Não foi possível carregar o desafio.','Could not load the challenge.','无法加载挑战。')),
    main(t('Tentar de novo','Try again','重试'),()=>startSolo(c)),button(newGame,exitSolo,'btn')));
  }
 }
 function soloFinished(){
  clearInterval(soloClock);
  const total=points(rounds,picks),percent=Math.round(total*100/rounds.length);
  display(row('duCard duCenter duArena',h(t('Desafio concluído!','Challenge complete!','挑战完成！')),
   el('div','duSoloResult',total+' / '+rounds.length),hint(percent+'% · '+summary(config)),
   roundTrack(rounds,rounds.length,picks),recap(rounds,picks,'',[player]),
   row('duActions',button(t('Jogar novamente','Play again','再玩一次'),()=>startSolo(config),'btn primary','trophy'),
    button(newGame,exitSolo,'btn')),review(picks)));
 }
 function ready(){
  if(config.first){
   const result=encode({...config,second:picks,guest:selectedName});
   store(lastKey,result);open(result);return;
  }
  const link=encode({...config,first:picks});
  const card=row('duCard duCenter',h(t('Convite pronto','Your invite is ready','邀请已生成')),scorePanel(points(rounds,picks),'?',summary(config)),
   hint(t('Envie este link à outra pessoa e peça que ela devolva o link do placar.','Send this link to your opponent and ask for the scoreboard link back.','把链接发给对方，请对方完成后发回比分链接。')),
   share(link,t('Copiar convite','Copy invite','复制邀请链接')),
   row('duActions',button(t('Passar o aparelho','Pass the device','交给另一名玩家'),()=>open(link)),back()),review(picks));
  display(card);
 }
 function play(){
  if(picks.length===rounds.length){if(solo)soloFinished();else ready();return}
  const n=picks.length,{q,kind,choices,right}=rounds[n];
  const meter=el('progress','duProgress');meter.max=rounds.length;meter.value=n;
  meter.setAttribute('aria-label',t('Progresso','Progress','进度'));
  const top=row('duHead',el('b','',player+' · '+(n+1)+' / '+rounds.length),el('span','','N'+config.level+' · '+topics[kind]),el('b','',points(rounds,picks)+' ✓'));
  const prompt=jp('div','duPrompt '+kind,q.prompt);
  const track=roundTrack(rounds,n,picks);
  const streak=performance(rounds,picks).streak;
  const card=row('duCard duCenter duArena',top,track,meter);
  if(streak>=2)card.append(el('div','duStreak','✦ '+streak+' '+t('acertos seguidos','in a row','连胜')));
  card.append(h(questions[kind]),prompt);
  if(q.context)card.append(jp('p','duContext',q.context));
  const grid=row('duGrid'),feedback=row('duFeedback');
  feedback.setAttribute('role','status');
  const leave=button(t('Sair do desafio','Exit challenge','退出挑战'),()=>solo?exitSolo():open(),'duResume');
  let clock,deadline;
  if(solo&&config.seconds){
   clock=el('div','duLead');card.append(clock);
   deadline=window.performance.now()+config.seconds*1000;
  }
  answered=false;
  function answer(j){
   if(!alive||answered||!card.isConnected)return;
   answered=true;clearInterval(soloClock);
   picks+=j;
   if(!solo){store(lastKey,hash);store(saveKey,JSON.stringify({hash,picks}))}
   if(clock)clock.textContent=t('Tempo encerrado','Time stopped','计时结束');
   const good=j===right;
   window.studyActivity?.record(kind,good);
   meter.value=n+1;
   track.replaceWith(roundTrack(rounds,n+1,picks));
   top.lastChild.textContent=points(rounds,picks)+' ✓';
   [...grid.children].forEach((b,index)=>{
    b.disabled=true;
    if(index===right||index===j){
     b.classList.add(index===right?'duRight':'duWrong');
     b.firstChild.textContent=index===right?'✓':'✕';
    }
   });
   const final=n+1===rounds.length;
   const next=main(final?(solo?t('Ver resultado','See results','查看结果'):config.first?t('Ver placar','See scores','查看比分'):t('Gerar convite','Get invite link','生成邀请')):t('Próxima questão','Next question','下一题'),play);
   feedback.append(el('b',good?'duGood':'duBad',good?t('Acertou!','Correct!','正确！'):(j===4?t('Tempo esgotado','Time’s up','时间到')+' · ':'')+t('Resposta correta','Correct answer','正确答案')+' · '+q.answers[i]));
   const streak=performance(rounds,picks).streak;
   if(streak>=2)feedback.append(el('span','duStreak','✦ '+streak+' '+t('acertos seguidos','in a row','连胜')));
   if(!q.context)feedback.append(hint(detail(q)));
   leave.replaceWith(next);next.focus({preventScroll:true});reveal(next);
  }
  choices.forEach((choice,j)=>{
   const b=button('',()=>answer(j),'duChoice');
   b.append(el('b','',String(j+1)),el('span','',choice.answers[i]));
   if(kind==='r')b.lang='ja';
   grid.append(b);
  });
  card.append(grid,feedback,leave);display(card);
  if(clock){
   const tick=()=>{
    if(!alive||answered||!card.isConnected){clearInterval(soloClock);return}
    const left=Math.max(0,deadline-window.performance.now());
    clock.textContent='◷ '+Math.ceil(left/1000)+' s';
    if(!left)answer(4);
   };
   soloClock=setInterval(tick,100);tick();
  }
  card.scrollIntoView({block:'start'});
 }
 function key(e){
  if(!alive||e.ctrlKey||e.altKey||e.metaKey||e.repeat||e.isComposing||document.querySelector('dialog[open]')||/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName))return;
  if(/^[1-4]$/.test(e.key))studio.querySelectorAll('.duChoice')[+e.key-1]?.click();
 }
 function error(text){
  display(row('duCard duCenter',h(text),back()));
 }
 async function init(){
  if(hash==='#duelo'){setup();return}
  if(hash.startsWith('#duelo/codigo/')){
   const code=hash.slice('#duelo/codigo/'.length);
   display(hint(t('Localizando sala…','Finding room…','正在查找房间…')));
   try{
    const link=await liveRoom.resolveCode(code,codeAbort.signal);
    if(alive)live(link,false);
   }catch{
    if(alive)display(row('duCard duCenter',h(t('Sala indisponível','Room unavailable','房间不可用')),
     hint(t('Confira o código e peça um novo convite se a sala tiver expirado.',
      'Check the code and request a new invite if the room expired.','请检查代码，房间过期时请索取新邀请。')),back()));
   }
   return;
  }
  if(liveRoom.parse(hash)){live(hash,false);return}
  if(!config){error(t('Link de duelo inválido','Invalid duel link','对战链接无效'));return}
  display(hint(t('Preparando a rodada…','Preparing the round…','正在准备题目…')));
  try{
   const entries=await kanjiLibrary.load();
   if(!alive)return;
   rounds=make(config,entries);
   if(config.second){store(lastKey,hash);finished();return}
   try{
    const saved=JSON.parse(read(saveKey));
    if(saved?.hash===hash&&typeof saved.picks==='string'&&/^[0-3]+$/.test(saved.picks)&&saved.picks.length<=rounds.length)picks=saved.picks;
   }catch{}
   if(config.first&&!picks){invite();return}
   store(lastKey,hash);play();
  }catch{
   display(row('duCard duCenter',h(t('Não foi possível carregar a rodada.','Round unavailable.','加载失败。')),main(t('Tentar de novo','Try again','重试'),init),back()));
  }
 }
 document.addEventListener('keydown',key);init();
 return ()=>{alive=false;codeAbort.abort();clearInterval(soloClock);leaveLive();document.removeEventListener('keydown',key)};
}
