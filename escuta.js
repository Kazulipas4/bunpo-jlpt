'use strict';
(()=>{
 const lessons=[
 [5,'Na estação|At the station|在车站',
 'Onde está quem começou a conversa?|Where is the person who spoke first?|先开口的人在哪里？',
 ['No trem|On the train|在电车上','Dentro da estação|Inside the station|在车站里','Em frente à estação|Outside the station|在车站前'],1,
 'そっちは？ devolve a pergunta. A primeira pessoa responde com 中, “dentro”.|そっちは？ asks the question back. The first speaker says 中, “inside”.|そっちは？表示反问。第一位说话人用了中，表示里面。',
 ['今、どこにいるの？|Onde você tá agora?|Where are you now?|你现在在哪儿？','駅の前だよ。そっちは？|Tô em frente à estação. E você?|In front of the station. You?|在车站前面。你呢？','あ、私、駅の中だよ。|Ah, eu tô dentro da estação.|Oh, I’m inside the station.|啊，我在车站里面。']],
 [5,'Uma bebida|Something to drink|喝点什么',
 'O que a pessoa acaba pedindo?|What does the person end up asking for?|最后要了什么？',
 ['Água|Water|水','Chá gelado|Iced tea|冰茶','Café|Coffee|咖啡'],0,
 '水ならあるよ oferece uma alternativa. じゃあ sinaliza a decisão final.|水ならあるよ offers an alternative. じゃあ introduces the final choice.|水ならあるよ提出另一个选择。じゃあ引出最后的决定。',
 ['何か飲む？|Quer beber alguma coisa?|Want something to drink?|喝点什么？','うん、冷たいお茶、ある？|Sim, tem chá gelado?|Yeah, do you have cold tea?|嗯，有冰茶吗？','お茶はないけど、水ならあるよ。|Chá não tem, mas tem água.|I’m out of tea, but I’ve got water.|没有茶，不过有水。','じゃあ、水をお願い。|Então, água, por favor.|Water, then, please.|那就给我水吧。']],
 [4,'Saída amanhã|Leaving tomorrow|明天出发',
 'A que horas passa o ônibus?|What time is the bus?|公交车是几点的？',
 ['7h50|7:50|七点五十','8h|8:00|八点','8h10|8:10|八点十分'],2,
 '八時 é a sugestão de saída. Depois de でも, vem o horário do ônibus, 八時十分.|八時 is the proposed departure time. After でも comes the bus time, 八時十分.|八時是建议出发的时间。でも之后的八時十分才是公交车时间。',
 ['明日、何時に出る？|Amanhã a gente sai que horas?|When are we leaving tomorrow?|明天几点出发？','八時でいいんじゃない？|Que tal às oito?|Wouldn’t eight work?|八点不就行了吗？','でも、バス、八時十分だよ。|Mas o ônibus passa às oito e dez.|But the bus is at eight ten.|可是公交车是八点十分的。']],
 [4,'Dia de chuva|Rainy day|下雨天',
 'Por que ela pode emprestar o guarda-chuva?|Why can she lend her umbrella?|她为什么能把伞借出去？',
 ['Ela vai de carro|She’s driving|她开车','Ela tem outro|She has another one|她还有一把','Parou de chover|It stopped raining|雨停了'],1,
 'もう一本 quer dizer “mais um”. 本 conta objetos alongados, como guarda-chuvas.|もう一本 means “one more”. 本 counts long objects like umbrellas.|もう一本是“还有一把”。本是细长物品的量词。',
 ['あれ、傘は？|Ué, cadê o guarda-chuva?|Hey, where’s your umbrella?|咦，伞呢？','電車に忘れちゃったみたい。|Acho que esqueci no trem.|I think I left it on the train.|好像忘在电车上了。','これ、使って。私、もう一本あるから。|Usa este aqui. Eu tenho outro.|Use this one. I’ve got another.|用这把吧。我还有一把。','えっ、いいの？ 助かるよ。|Sério, posso? Vai me ajudar muito.|Really? That’s a big help.|真的可以吗？帮大忙了。']],
 [3,'Planos de cinema|Movie plans|看电影的计划',
 'O que os dois combinaram?|What do they agree on?|他们最后怎么决定的？',
 ['Ir na semana que vem|Go next week|下周去','Ir depois do trabalho hoje|Go after work today|今天下班后去','Desistir do filme|Skip the film altogether|不去看了'],0,
 '長引きそう sugere que o trabalho vai se estender. 来週なら apresenta uma condição que funciona.|長引きそう means work might run late. 来週なら gives a condition that works.|長引きそう表示工作可能拖延。来週なら提出可行的时间。',
 ['今日、映画、行けそう？|Acha que dá pra ir ao cinema hoje?|Think you can make it to the movies today?|今天能去看电影吗？','うーん、仕事が長引きそうでさ。|Hum, acho que o trabalho vai se estender.|Hmm, I might be stuck at work late.|嗯，工作可能要拖到很晚。','じゃ、来週にしようか。|Então vamos deixar pra semana que vem?|Shall we do next week instead?|那改到下周吧？','ごめんね。来週なら絶対行ける。|Foi mal. Semana que vem eu consigo com certeza.|Sorry. I can definitely go next week.|抱歉。下周的话肯定能去。']],
 [3,'Na porta do restaurante|Outside a restaurant|餐厅门口',
 'Por que deixam a visita para depois?|Why do they put off going in?|为什么决定下次再来？',
 ['A fila está enorme|There’s a long line|排队的人太多','O restaurante fechou|The restaurant closed|餐厅关门了','Uma delas acabou de comer|One of them just ate|其中一人刚吃过饭'],2,
 '食べたばっかり é a forma coloquial de 食べたばかり. A frase fica em aberto com で, e a amiga entende a recusa.|食べたばっかり is casual for 食べたばかり. The trailing で lets the listener infer the refusal.|食べたばっかり是食べたばかり的口语形式。句末的で让对方理解委婉拒绝。',
 ['この店、いつも並んでるよね。|Sempre tem fila aqui, né?|There’s always a line here, right?|这家店总是要排队啊。','今日は空いてるし、入ってみる？|Hoje tá vazio. Quer experimentar?|It’s quiet today. Want to try it?|今天人少，要进去试试吗？','実は、さっき食べたばっかりで。|É que eu acabei de comer…|Actually, I just ate…|其实我刚吃过饭……','ああ、じゃあ、また今度にしよう。|Ah, então fica pra próxima.|Oh, let’s go another time, then.|那下次再去吧。']],
 [2,'Antes da reunião|Before the meeting|开会之前',
 'O que ele vai fazer enquanto ela confere os dados?|What will he do while she checks the figures?|她核对数字时，他会做什么？',
 ['Imprimir o material|Print the documents|打印资料','Reservar a sala|Book the meeting room|预订会议室','Reenviar o arquivo|Resend the file|重新发送文件'],1,
 '先に indica o que vem primeiro. 予約しとく é a contração de 予約しておく, reservar com antecedência.|先に signals priority. 予約しとく contracts 予約しておく, to book in advance.|先に表示先做的事。予約しとく是予約しておく的缩略，表示提前预订。',
 ['例の資料、もう送った？|Já enviou aquele material?|Did you send those documents?|那份资料发了吗？','一応ね。ただ、数字がちょっと気になって。|Enviei, mas tô meio preocupado com os números.|I did, but I’m a bit concerned about the figures.|算是发了，不过数字有点让我在意。','私が確認するまで、印刷は待ってくれる？|Pode esperar eu conferir antes de imprimir?|Could you hold off on printing until I check?|能等我确认后再打印吗？','わかった。先に会議室だけ予約しとくよ。|Tá. Por enquanto, vou só reservar a sala.|Okay. I’ll just book the meeting room for now.|好。我先把会议室订好。']],
 [2,'Mudança de casa|Moving house|搬家',
 'O que fez a pessoa desistir dessa vez?|What made the speaker decide against it this time?|这次放弃的原因是什么？',
 ['O barulho à noite|Noise at night|夜间噪音','O aluguel alto|High rent|高房租','A distância até a estação|Distance from the station|离车站太远'],0,
 'いや corrige a suposição anterior. 見送る aqui significa deixar a ideia de lado por enquanto.|いや rejects the assumption. Here 見送る means to pass on the idea for now.|いや否定了前面的猜测。这里的見送る表示暂时放弃。',
 ['引っ越すって話、どうなった？|E aquela história de se mudar, como ficou?|What happened with your plans to move?|搬家的事怎么样了？','やっぱり、家賃が高いの？|O aluguel é alto mesmo?|Is the rent too high after all?|果然是房租太高吗？','いや、夜の騒音がね。今回は見送ることにした。|Não, é o barulho à noite. Resolvi deixar pra lá desta vez.|No, it’s the noise at night. I decided to pass this time.|不是，是晚上的噪音。这次决定先不搬了。']]
 ];
 const cues=[[0.15, 1.7, 3.95], [0.15, 1.61, 3.81, 6.48], [0.15, 1.95, 3.82], [0.15, 1.58, 4.04, 7.11], [0.15, 2.06, 4.99, 6.74], [0.15, 2.75, 5.81, 8.64], [0.15, 2.2, 5.28, 8.815], [0.15, 2.45, 4.61]];
 function mount(studio,t){
  const {el,jp,button}=window.bunpo,local=s=>t(...s.split('|'));
  const list=el('aside','lsGuide'),box=el('section','lsBody'),root=el('div','listenStack');
  const results=new Map(),items=[];
  let current=0,rate=1,dispose=()=>{};
  root.append(box,list);studio.append(root);
  list.append(el('h3','',t('Conversas','Conversations','对话')));
  lessons.forEach(([level,title],i)=>{
   const item=button('',()=>show(i,true),'lsItem');
   item.append(el('small','','N'+level),el('span','',local(title)));items.push(item);list.append(item);
  });
  list.append(el('p','lsNote',t('Vozes sintéticas. Níveis sugeridos para estudo.','Synthetic voices. Levels are study suggestions.','合成语音。等级仅供学习参考。')));
  function show(i,focus=false){
   dispose();current=i;
   const [level,title,question,choices,right,tip,lines]=lessons[i];
   const hero=el('div','lsHero'),player=el('audio'),speeds=el('div','lsRow'),error=el('p','lsHelp');
   const track='audio/escuta/'+(i+1)+'.mp3';
   const heading=el('h2','',local(title));heading.tabIndex=-1;
   player.controls=true;player.preload='metadata';player.src=track;
   player.setAttribute('aria-label',local(title));player.defaultPlaybackRate=rate;player.playbackRate=rate;
   let boundary=Infinity,active=true,frame=0;
   const retry=button(t('Recarregar áudio','Reload audio','重新加载音频'),()=>{error.hidden=true;player.load()},'btn');
   error.append(t('Não foi possível tocar o áudio. ','Audio unavailable. ','无法播放音频。'),retry);error.hidden=true;
   player.onerror=()=>{if(active)error.hidden=false};
   function monitor(){
    if(!active||player.paused||!Number.isFinite(boundary))return;
    if(player.currentTime>=boundary){player.pause();boundary=Infinity;return}
    frame=requestAnimationFrame(monitor);
   }
   function play(start,end=Infinity){
    cancelAnimationFrame(frame);boundary=end;player.currentTime=start;
    player.play().then(()=>{if(active){cancelAnimationFrame(frame);monitor()}}).catch(e=>{if(active&&e.name!=='AbortError')error.hidden=false});
   }
   player.onpause=()=>{if(player.paused){boundary=Infinity;cancelAnimationFrame(frame)}};
   dispose=()=>{active=false;cancelAnimationFrame(frame);player.pause();player.removeAttribute('src');player.load()};
   for(const n of [.75,1,1.15]){
    const speed=button(n+'×',()=>{
     rate=n;player.defaultPlaybackRate=n;player.playbackRate=n;
     for(const b of speeds.children)b.setAttribute('aria-pressed',String(b===speed));
    },'lsChip');speed.setAttribute('aria-pressed',String(n===rate));speeds.append(speed);
   }
   const tools=el('div','lsBottom');
   tools.append(speeds,button(t('Ouvir do início','Replay','重新播放'),()=>play(0),'lsChip'));
   hero.append(el('span','lsMeta','聴解   /   N'+level+'   ·   '+(i+1)+' / '+lessons.length),heading,player,tools);
   const feedback=el('div','lsResult'),grid=el('div','lsChoices'),script=el('details'),text=el('div','lsText');
   feedback.setAttribute('role','status');
   script.append(el('summary','',t('Transcrição e tradução','Transcript and translation','原文与翻译')),text);
   lines.forEach((line,j)=>{
    const [ja,...translations]=line.split('|'),wrap=el('div','lsLine'),copy=el('div');
    const listen=button('▶',()=>play(cues[i][j],cues[i][j+1]??Infinity),'lsPlay');
    listen.setAttribute('aria-label',t('Ouvir fala ','Play line ','播放第 ')+(j+1));
    copy.append(jp('p','',ja),el('span','',t(...translations)));wrap.append(listen,copy);text.append(wrap);
   });
   function mark(){
    items.forEach((item,j)=>{
     item.setAttribute('aria-current',String(j===current));
     const pick=results.get(j),status=pick===undefined?'':pick===lessons[j][4]?'✓ ':'× ';
     item.firstChild.textContent=status+'N'+lessons[j][0];
    });
   }
   function reveal(pick){
    const good=pick===right;
    [...grid.children].forEach((b,j)=>{
     b.disabled=true;
     if(j===right||j===pick){b.classList.add(j===right?'hit':'miss');b.firstChild.textContent=j===right?'✓':'×'}
    });
    feedback.append(el('b',good?'hit':'miss',good?t('Acertou!','Correct!','答对了！'):t('Resposta correta · ','Correct answer · ','正确答案 · ')+local(choices[right])),el('p','lsNote',local(tip)));
    mark();
    if(results.size===lessons.length){
     const correct=[...results].filter(([n,j])=>j===lessons[n][4]).length;
     feedback.append(el('b','',t('Resultado','Score','成绩')+' · '+correct+' / '+lessons.length),
      button(t('Treinar novamente','Start again','重新练习'),()=>{results.clear();show(0,true)},'btn primary'));
    }else{
     const next=Array.from({length:lessons.length},(_,n)=>(i+n+1)%lessons.length).find(n=>!results.has(n));
     feedback.append(button(t('Próxima conversa','Next conversation','下一段对话'),()=>show(next,true),'btn primary'));
    }
   }
   choices.forEach((choice,j)=>{
    const btn=button('',()=>{
     if(!active||results.has(i))return;
     results.set(i,j);window.studyActivity.record('listen',j===right);reveal(j);
    },'lsAnswer');
    btn.append(el('b','','ABC'[j]),el('span','',local(choice)));grid.append(btn);
   });
   mark();if(results.has(i))reveal(results.get(i));
   box.replaceChildren(hero,error,el('h3','lsQuestion',local(question)),grid,feedback,script);
   if(focus){heading.focus({preventScroll:true});box.scrollIntoView({block:'start'})}
  }
  show(0);return ()=>dispose();
 }
 if(typeof window!=='undefined')window.mountListening=mount;
 if(typeof module!=='undefined')module.exports={lessons,cues};
})();
