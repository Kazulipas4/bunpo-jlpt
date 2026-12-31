"use strict";
const liveRoom=(()=>{
 const bytes=n=>crypto.getRandomValues(new Uint8Array(n));
 const hex=n=>Array.from(bytes(n),b=>b.toString(16).padStart(2,'0')).join('');
 const make=c=>'#duelo/live.'+c.level+c.mode+c.count+'.'+c.seconds+'.'+hex(16)+'.'+hex(32);
 function validPhoto(value){
  if(typeof value!=='string'||value.length>48000||!/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(value))return false;
  try{
   const raw=atob(value.split(',')[1]),byte=i=>raw.charCodeAt(i);
   if(raw.length<12||byte(0)!==255||byte(1)!==216||byte(raw.length-2)!==255||byte(raw.length-1)!==217)return false;
   let i=2;
   while(i+4<raw.length){
    if(byte(i++)!==255)return false;
    const marker=byte(i++),length=byte(i)*256+byte(i+1);
    if(length<2||i+length>raw.length)return false;
    if([192,193,194].includes(marker)){
     if(length<8)return false;
     const height=byte(i+3)*256+byte(i+4),width=byte(i+5)*256+byte(i+6);
     return width>0&&height>0&&width<=192&&height<=192;
    }
    if(marker===218||marker===217)return false;
    i+=length;
   }
   return false;
  }catch{return false}
 }
 function parse(hash){
  const m=/^#duelo\/live\.([2-5])([mkrwg])(5|10|20)\.(5|10|15|30)\.([a-f0-9]{32})\.([a-f0-9]{64})$/.exec(hash);
  if(!m)return null;
  return {level:+m[1],mode:m[2],count:+m[3],seconds:+m[4],id:m[5],seed:m[5].slice(0,8),secret:m[6]};
 }
 // MQTT 3.1.1, clean session, one exact subscription at QoS 0. Never retain a message.
 const encoder=new TextEncoder(),decoder=new TextDecoder();
 function frame(type,body){
  const header=[type];let n=body.length;
  do{const part=n%128;n=Math.floor(n/128);header.push(part+(n?128:0))}while(n);
  return Uint8Array.from([...header,...body]);
 }
 function field(text){const a=encoder.encode(text);return [a.length>>8,a.length&255,...a]}
 function relay(topic,receive,status){
  let ws,stopped=false,ready=false,retry,watchdog,ping,pingTimeout,wait=1000;
  const name=field(topic);
  function open(){
   if(stopped)return;
   let buf=new Uint8Array();
   const socket=ws=new WebSocket('wss://broker.emqx.io:8084/mqtt','mqtt');
   socket.binaryType='arraybuffer';
   watchdog=setTimeout(()=>socket.close(),9000);
   socket.onopen=()=>socket.send(frame(16,[...field('MQTT'),4,2,0,30,...field('bp'+hex(10))]));
   socket.onmessage=event=>{
    if(stopped||socket!==ws)return;
    if(!(event.data instanceof ArrayBuffer)||event.data.byteLength>131072)return socket.close();
    if(buf.length+event.data.byteLength>131072)return socket.close();
    const joined=new Uint8Array(buf.length+event.data.byteLength);joined.set(buf);joined.set(new Uint8Array(event.data),buf.length);buf=joined;
    while(buf.length>1){
     let offset=1,n=0,mult=1,b;
     do{
      if(offset>4)return socket.close();
      if(offset>=buf.length)return;
      b=buf[offset++];n+=(b&127)*mult;mult*=128;
     }while(b&128);
     if(n>65536)return socket.close();
     if(offset+n>buf.length)return;
     const type=buf[0],body=buf.slice(offset,offset+n);buf=buf.slice(offset+n);
     if(type===32&&body[1]===0)socket.send(frame(130,[0,1,...name,0]));
     if(type===144&&body[2]===0){
      clearTimeout(watchdog);ready=true;wait=1000;status(true);
      clearInterval(ping);
      ping=setInterval(()=>{
       if(socket.readyState!==1)return;
       socket.send(frame(192,[]));
       clearTimeout(pingTimeout);pingTimeout=setTimeout(()=>socket.close(),10000);
      },15000);
     }
     if(type===208)clearTimeout(pingTimeout);
     if(type===48&&ready&&name.every((v,j)=>body[j]===v))receive(body.slice(name.length));
    }
   };
   socket.onerror=()=>socket.close();
   socket.onclose=()=>{
    clearTimeout(watchdog);clearInterval(ping);clearTimeout(pingTimeout);ready=false;
    if(stopped)return;
    status(false);retry=setTimeout(open,wait);wait=Math.min(wait*2,10000);
   };
  }
  open();
  return {
   send(data){if(ready&&ws.readyState===1&&ws.bufferedAmount<131072)ws.send(frame(48,[...name,...data]))},
   close(){stopped=true;clearTimeout(watchdog);clearTimeout(retry);clearInterval(ping);clearTimeout(pingTimeout);ws.close()}
  };
 }
 async function channel(c,receive,status){
  const topic='bunpo/v1/'+c.id;
  const key=await crypto.subtle.importKey('raw',Uint8Array.from(c.secret.match(/../g),part=>parseInt(part,16)),'AES-GCM',false,['encrypt','decrypt']);
  const params=iv=>({name:'AES-GCM',iv,additionalData:encoder.encode(topic+'/'+c.level+c.mode+c.count+'/'+c.seconds)});
  let closed=false,sequence=0,windowStart=Date.now(),messages=0,receivedBytes=0,decrypting=0;
  const id=hex(10),last=new Map();
  async function incoming(data){
   if(closed||!(data instanceof Uint8Array)||data.length<30||data.length>49152)return;
   const now=Date.now();
   if(now-windowStart>=1000){windowStart=now;messages=0;receivedBytes=0}
   receivedBytes+=data.length;
   if(++messages>32||receivedBytes>262144||decrypting>=4)return;
   decrypting++;
   let msg;
   try{
    const plain=await crypto.subtle.decrypt(params(data.slice(0,12)),key,data.slice(12));
    msg=JSON.parse(decoder.decode(plain));
   }catch{return}finally{decrypting--}
   if(closed||!msg||typeof msg.id!=='string'||msg.id===id||!/^[a-f0-9]{20}$/.test(msg.id)||
    !Number.isSafeInteger(msg.seq)||msg.seq<=(last.get(msg.id)||0)||(!last.has(msg.id)&&last.size>=50))return;
   last.set(msg.id,msg.seq);receive(msg);
  }
  const bus=typeof BroadcastChannel==='function'?new BroadcastChannel(topic):null;
  if(bus)bus.onmessage=e=>incoming(e.data);
  const remote=relay(topic,incoming,status);
  async function send(fields){
   if(closed)return;
   const iv=bytes(12);
   const body=encoder.encode(JSON.stringify({...fields,id,seq:++sequence}));
   const box=await crypto.subtle.encrypt(params(iv),key,body);
   if(closed)return;
   const data=Uint8Array.from([...iv,...new Uint8Array(box)]);
   bus?.postMessage(data);remote.send(data);
  }
  return {id,send,close(){closed=true;bus?.close();remote.close()}};
 }
 const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
 function normalizeCode(value){
  if(typeof value!=='string'||value.length>40)return '';
  const code=value.toUpperCase().replace(/[\s-]/g,'');
  return code.length===16&&Array.from(code).every(c=>alphabet.includes(c))?code:'';
 }
 const shortHash=code=>'#duelo/codigo/'+code;
 async function material(code){
  const digest=async label=>new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(label+code)));
  const topic='bunpo/short/v1/'+Array.from(await digest('bunpo/topic/'),b=>b.toString(16).padStart(2,'0')).join('');
  const key=await crypto.subtle.importKey('raw',await digest('bunpo/key/'),'AES-GCM',false,['encrypt','decrypt']);
  const aad=encoder.encode(topic);
  return {topic,key,aad};
 }
 async function advertise(link,onStatus){
  if(!parse(link))throw Error('Invalid room');
  const code=Array.from(bytes(16),b=>alphabet[b&31]).join('');
  const {topic,key,aad}=await material(code);
  let closed=false,last=0,transport,expiry;
  function close(){
   if(closed)return;
   closed=true;clearTimeout(expiry);transport?.close();
  }
  transport=relay(topic,async data=>{
   if(closed||data.length!==1||data[0]!==1||Date.now()-last<750)return;
   last=Date.now();
   try{
    const iv=bytes(12),cipher=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad},key,encoder.encode(link)));
    if(!closed)transport.send(Uint8Array.from([2,...iv,...cipher]));
   }catch{}
  },online=>{if(!closed)onStatus(online?code:'')});
  expiry=setTimeout(()=>{close();onStatus('')},600000);
  return {close};
 }
 async function resolveCode(value,signal){
  const code=normalizeCode(value);
  if(!code)throw Error('Invalid code');
  const {topic,key,aad}=await material(code);
  if(signal?.aborted)throw Error('Cancelled');
  return new Promise((resolve,reject)=>{
   let transport,repeat,timeout,done=false;
   function finish(error,link){
    if(done)return;
    done=true;clearInterval(repeat);clearTimeout(timeout);transport?.close();
    signal?.removeEventListener('abort',abort);
    if(error)reject(Error(error));else resolve(link);
   }
   const abort=()=>finish('Cancelled');
   signal?.addEventListener('abort',abort,{once:true});
   transport=relay(topic,async data=>{
    if(done||data.length<30||data.length>512||data[0]!==2)return;
    try{
     const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(1,13),additionalData:aad},key,data.slice(13));
     const link=decoder.decode(plain);
     if(parse(link))finish('',link);
    }catch{}
   },online=>{
    clearInterval(repeat);
    if(online&&!done){transport.send(Uint8Array.of(1));repeat=setInterval(()=>transport.send(Uint8Array.of(1)),1300)}
   });
   timeout=setTimeout(()=>finish('Room unavailable'),20000);
  });
 }
 return {make,parse,channel,validPhoto,normalizeCode,shortHash,advertise,resolveCode};
})();

function mountLive({link,host,t,el,button,row,main,h,hint,summary,share,display,back,nameField,initialName,initialPhoto,photoChoice,avatar,engine,studio,topics,questions,review,setRound,scorePanel,roundTrack,recap}){
 const c=liveRoom.parse(link),seconds=c.seconds,now=()=>performance.now();
 let stop=false,pipe,peer='',lastSeen=0,phase='wait',deadline=0,index=0,answer=-1,rival=-1;
 let a='',b='',rounds=[],view='',interval,pulse,clock,meter,feedback,grid,score,begin,net='pending';
 let logged=0,sentAt=0,offset=0,shortHandle,shortCode='';
 const defaults=[t('Jogador 1','Player 1','玩家 1'),t('Jogador 2','Player 2','玩家 2')];
 const names=[...defaults],photos=['',''],mine=host?0:1;
 photos[mine]=liveRoom.validPhoto(initialPhoto)?initialPhoto:'';
 let localName=initialName||defaults[mine];names[mine]=localName;
 let opened=now(),photoReceived=false,photoAck=false,peerPhotoVersion=0;
 function acceptPhoto(m,side){
  if(m.photoVersion===2)peerPhotoVersion=2;
  if(m.ack===true)photoAck=true;
  if(!photoReceived&&liveRoom.validPhoto(m.photo)){
   photos[side]=m.photo;photoReceived=true;
   for(const mark of studio.querySelectorAll('[data-du-avatar="'+side+'"]'))mark.replaceWith(avatar(names[side],photos[side],side));
  }
 }
 const title=summary(c)+' · '+seconds+' s';
 const status=hint('');status.setAttribute('role','status');
 const notice=t('Conexão experimental via EMQX. Mantenha a aba aberta. Compartilhe o link só com a outra pessoa.','Experimental connection via EMQX. Keep this tab open and share the link only with your opponent.','通过 EMQX 实验性连接，请保持页面打开，邀请链接仅发给对手。');
 function info(){
  if(stop)return;
  const offline=peer&&now()-lastSeen>5200;
  if(phase!=='done'&&((peer&&now()-lastSeen>25000)||(!peer&&!host&&now()-opened>35000)||(!peer&&host&&now()-opened>600000))){
   failure(t('Sala sem conexão. Crie um novo convite.','Room disconnected. Create a new invitation.','房间连接中断，请创建新的邀请。'));return;
  }
  if(begin)begin.disabled=!peer||!!offline;
  status.textContent=offline?t('Sem sinal do oponente. Reconectando…','Opponent offline. Reconnecting…','对方连接中断，正在重连…'):
   peer?(phase==='wait'?t('Dupla pronta','Both players ready','双方就绪')+' · '+(host?t('Inicie quando quiser.','Start when ready.','请开始。'):t('Aguardando o início.','Waiting to start.','等待开始。')):''):
   net==='online'&&!host?t('Aguardando quem criou a sala…','Waiting for the host…','正在等待房主…'):net==='online'?t('Sala online · aguardando oponente','Room online · waiting for opponent','房间在线，等待对方加入'):
   net==='pending'?t('Conectando à sala…','Connecting…','正在连接…'):
   t('Rede indisponível. Tentando reconectar. Outra aba deste navegador ainda funciona.','Network unavailable. Retrying. A second tab in this browser still works.','网络不可用，正在重试。仍可使用同一浏览器的另一个标签页。');
 }
 function send(){
  if(!pipe||stop)return;
  if(host){
   if(!peer)return;
   pipe.send({kind:'state',to:peer,phase,index,ms:Math.max(0,Math.ceil(deadline-now())),a,b,locked:answer>=0,name:names[0],photoVersion:2,photo:peerPhotoVersion===2&&!photoAck?photos[0]:'',ack:!!photos[1],echo:sentAt?sentAt+now()-lastSeen:0});
  }else pipe.send({kind:'join',index,answer,name:names[1],photoVersion:2,photo:peerPhotoVersion===2&&!photoAck?photos[1]:'',ack:!!photos[0],stamp:now()});
 }
 function change(to,ms){
  phase=to;deadline=now()+ms;
  render();send();
 }
 function hostTick(){
  if(!host||phase==='wait'||phase==='done')return;
  if(phase==='play'&&((answer>=0&&rival>=0)||now()>deadline+450)){
   a+=answer<0?'4':answer;b+=rival<0?'4':rival;change('show',2600);return;
  }
  if(now()<deadline)return;
  if(phase==='count')change('play',seconds*1000);
  else if(phase==='show'){
   if(index===rounds.length-1)change('done',0);
   else{index++;answer=rival=-1;change('play',seconds*1000)}
  }
 }
 function received(m){
  if(stop||!pipe||!rounds.length)return;
  if(host){
   if(m.kind!=='join')return;
   if(peer&&peer!==m.id){
    if(phase==='wait'&&now()-lastSeen>8000){peer='';names[1]=defaults[1];photos[1]='';photoReceived=false;photoAck=false;peerPhotoVersion=0}
    else{pipe.send({kind:'full',to:m.id});return}
   }
   const joined=!peer;
   if(joined){peer=m.id;if(profiles.validName(m.name))names[1]=m.name}
   acceptPhoto(m,1);
   lastSeen=now();sentAt=Number.isFinite(m.stamp)?m.stamp:0;
   if(phase==='play'&&m.index===index&&rival<0&&Number.isInteger(m.answer)&&m.answer>=0&&m.answer<4&&now()<=deadline+450){
    rival=m.answer;render();hostTick();send();
   }else if(joined){view='';render();send()}
   else if(phase==='done')send();
  }else{
   if(m.to!==pipe.id||peer&&peer!==m.id)return;
   if(m.kind==='full'){failure(t('Esta sala já tem dois jogadores.','This room is full.','房间已满。'));return}
   if(m.kind!=='state'||!['wait','count','play','show','done'].includes(m.phase)||
    !Number.isInteger(m.index)||m.index<0||m.index>=c.count||!Number.isFinite(m.ms)||m.ms<0||m.ms>30000||
    typeof m.a!=='string'||typeof m.b!=='string'||!/^[0-4]*$/.test(m.a+m.b)||m.a.length!==m.b.length||
    m.a.length!==m.index+Number(['show','done'].includes(m.phase))||m.phase==='done'&&m.a.length!==c.count)return;
   if(!peer){peer=m.id;if(profiles.validName(m.name))names[0]=m.name;view=''}
   acceptPhoto(m,0);
   lastSeen=now();
   if(m.index!==index)answer=-1;
   // Estimate one-way latency from the echoed guest clock, excluding time spent at the host.
   if(m.echo>0&&m.echo<lastSeen)offset=Math.min(650,(lastSeen-m.echo)/2);
   const target=lastSeen+Math.max(0,m.ms-offset);
   deadline=phase===m.phase&&index===m.index?Math.min(deadline,target):target;
   phase=m.phase;index=m.index;a=m.a;b=m.b;rival=m.locked?1:-1;render();
  }
  info();
 }
 function close(){
  stop=true;clearInterval(interval);clearInterval(pulse);pipe?.close();shortHandle?.close();
 }
 function failure(reason){
  close();display(row('duCard duCenter',h(reason),back()));
 }
 function choose(j){
  if(stop||phase!=='play'||answer!==-1||now()>=deadline)return;
  answer=j;render();send();hostTick();
 }
 function tick(){
  hostTick();
  if(!clock||!['count','play'].includes(phase))return;
  const left=Math.max(0,deadline-now());
  clock.textContent=String(Math.ceil(left/1000))+(phase==='count'?'':' s');
  if(phase==='play'){
   meter.value=left;
   clock.classList.toggle('lvUrgent',left<=3000);
   if(!left&&grid)for(const btn of grid.children)btn.disabled=true;
  }
 }
 function render(){
  if(stop)return;
  // Only count local results confirmed by the host. Repeated state messages are common.
  const confirmed=host?a:b;
  while(logged<confirmed.length){
   const round=rounds[logged];
   window.studyActivity?.record(round.kind,confirmed[logged]===String(round.right));
   logged++;
  }
  const key=phase+index;
  if(view!==key){
   view=key;clock=null;
   const card=row('duCard duCenter lvCard duArena');
   if(phase==='wait'){
    card.append(h(peer?t('Tudo pronto!','Ready!','准备就绪！'):host?t('Convide seu oponente','Invite your opponent','邀请对手'):t('Entrando na sala','Joining room','正在加入房间')),scorePanel(0,0,title,names,photos),status);
    if(host){
     begin=main(t('Iniciar partida','Start match','开始对战'),()=>{if(peer&&phase==='wait')change('count',3000)},'trophy');
     card.append(begin);
     if(!peer){
      if(shortCode){
       const formatted=shortCode.match(/.{4}/g).join('-');
       card.append(el('strong','duRoomCode',formatted),hint(t('Código válido por até 10 minutos enquanto a sala estiver aberta.',
        'Code valid for up to 10 minutes while the room stays open.','房间开放时，代码最多有效 10 分钟。')),
        share(liveRoom.shortHash(shortCode),t('Copiar link curto','Copy short link','复制短链接')),
        button(t('Copiar código','Copy code','复制代码'),async()=>{
         try{await navigator.clipboard.writeText(formatted);status.textContent=t('Código copiado!','Code copied!','代码已复制！')}
         catch{status.textContent=formatted}
        },'btn'));
      }else card.append(share(link,t('Copiar convite longo','Copy full invite','复制完整邀请')));
     }
    }
    card.append(hint(notice),back());
   }else if(phase==='count'){
    clock=el('strong','lvCount','3');card.append(h(t('Prepare-se!','Get ready!','准备！')),clock,hint(title));
   }else if(phase==='done'){
    const x=engine.points(rounds,a),y=engine.points(rounds,b);
    card.append(h(x===y?t('Empate!','Draw!','平局！'):(x>y?names[0]:names[1])+t(' venceu!',' wins!','获胜！')),scorePanel(x,y,title,names,photos),recap(rounds,a,b,names),review(a,b),back());
    clearInterval(interval);
    if(!host){clearInterval(pulse);pipe.close()}
    else{setTimeout(()=>{if(!stop)close()},15000)}
   }else{
    const {kind,q,choices,right}=rounds[index],revealed=phase==='show';
    const x=engine.points(rounds,a),y=engine.points(rounds,b);
    const left=row('lvPlayer',avatar(names[0],photos[0],0),el('b','',names[0]+'  '+x));
    const rightSide=row('lvPlayer',el('b','',y+'  '+names[1]),avatar(names[1],photos[1],1));
    score=row('lvScore',left,el('span','',String(index+1)+' / '+rounds.length),rightSide);
    meter=el('progress','duProgress');meter.max=seconds*1000;meter.value=revealed?0:meter.max;
    meter.setAttribute('aria-label',t('Tempo restante','Time left','剩余时间'));
    clock=el('b','lvClock',revealed?'✓':seconds+' s');
    const prompt=el('div','duPrompt '+kind,q.prompt);prompt.lang='ja';
    const lead=x===y?t('Placar empatado','Scores tied','比分持平'):(x>y?names[0]:names[1])+t(' na frente',' in the lead','领先');
    card.append(score,el('div','duLead',lead),roundTrack(rounds,index+Number(revealed),mine===0?a:b),row('duHead',el('span','','N'+c.level+' · '+topics[kind]),clock),meter,h(questions[kind]),prompt);
    if(q.context)card.append(el('p','duContext',q.context));
    grid=row('duGrid');
    choices.forEach((choice,j)=>{
     const btn=button('',()=>choose(j),'duChoice');
     if(kind==='r')btn.lang='ja';
     btn.append(el('b','',String(j+1)),el('span','',choice.answers[t(0,1,2)]));
     if(revealed){
      btn.disabled=true;
      if(j===right){btn.classList.add('duRight');btn.firstChild.textContent='✓'}
      else if(j===answer)btn.classList.add('duWrong');
     }
     grid.append(btn);
    });
    feedback=hint('');feedback.setAttribute('role','status');
    card.append(grid,feedback,status);
    if(revealed){
     const pick=+(host?a:b)[index];
     const result=pick===4?t('Tempo esgotado','Time’s up','时间到'):pick===right?t('Acertou!','Correct!','正确！'):t('Resposta incorreta','Incorrect','答错了');
     feedback.textContent=[result,q.extra?.[t(0,1,2)]||q.detail].filter(Boolean).join(' · ');
      const streak=engine.performance(rounds,mine===0?a:b).streak;
      if(streak>=2)feedback.append(el('span','duStreak','✦ '+streak+' '+t('acertos seguidos','in a row','连胜')));
    }
   }
   display(card);if(phase!=='wait')card.scrollIntoView({block:'start'});
  }
  if(phase==='play'){
   for(const [j,btn] of [...grid.children].entries()){
    btn.disabled=answer>=0||now()>=deadline;btn.classList.toggle('lvChosen',answer===j);
   }
   feedback.textContent=answer>=0?t('Resposta enviada.','Answer sent.','已作答。'):rival>=0?t('Oponente já respondeu.','Your opponent answered.','对方已作答。'):t('Escolha uma opção.','Choose an answer.','请选择答案。');
  }
  if(phase==='wait')info();
 }
 async function join(){
  opened=now();
  display(hint(t('Preparando a sala…','Preparing room…','正在创建房间…')));
  try{
   const entries=await kanjiLibrary.load();
   if(stop)return;
   rounds=engine.make(c,entries);setRound(rounds,names);
   names[mine]=localName;
   pipe=await liveRoom.channel(c,received,online=>{net=online?'online':'offline';info()});
   if(stop){pipe.close();return}
   render();send();
   if(host){
    liveRoom.advertise(link,code=>{
     if(stop)return;
     shortCode=code;
     if(phase==='wait'){view='';render()}
    }).then(handle=>{if(stop)handle.close();else shortHandle=handle}).catch(()=>{});
   }
   interval=setInterval(tick,80);pulse=setInterval(()=>{if(phase!=='done'||host)send();if(phase!=='done')info()},950);
  }catch{if(!stop)failure(t('Sala indisponível. Tente outra partida.','Room unavailable. Try a new match.','暂时无法连接，请重新创建对战。'))}
 }
 if(host)join();
 else{
  const card=row('duCard duCenter',h(t('Desafio ao vivo','Live challenge','实时挑战')),scorePanel('–','–',title),hint(notice));
  const guestName=nameField(),guestPhoto=photoChoice();card.append(guestName.label,guestPhoto.box);
  card.append(main(t('Entrar na sala','Join room','加入房间'),async()=>{const name=guestName.read();if(name===null)return;localName=name||defaults[mine];names[mine]=localName;photos[mine]=await guestPhoto.read();if(!stop)join()}),back());display(card);
 }
 return close;
}
