'use strict';
(()=>{
 const key='bunpo.activity.v1',types=['g','k','w','r','kana','ear','listen'];
 // Store local calendar days, not 24-hour intervals across DST changes.
 function day(date,offset=0){
  const d=new Date(date.getFullYear(),date.getMonth(),date.getDate()+offset,12);
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 }
 function history(now){
  const log={};
  try{
   const data=JSON.parse(profiles.getItem(key)),min=day(now,-89),max=day(now);
   for(const [date,bucket] of Object.entries(data||{})){
    if(!/^\d{4}-\d\d-\d\d$/.test(date)||date<min||date>max)continue;
    for(const type of types){
     const v=bucket?.[type];
     if(Array.isArray(v)&&v.length===2&&v.every(Number.isSafeInteger)&&v[0]>=0&&v[0]<=v[1]&&v[1]>0&&v[1]<=100000)
      (log[date]??={})[type]=v;
    }
   }
  }catch{}
  return log;
 }
 function record(type,correct,now=new Date()){
  if(!types.includes(type)||typeof correct!=='boolean')return;
  const data=history(now),bucket=data[day(now)]??={},pair=bucket[type]??=[0,0];
  if(pair[1]>=100000)return;
  pair[0]+=Number(correct);pair[1]++;
  try{profiles.setItem(key,JSON.stringify(data))}catch{window.bunpo?.toast?.(labels('Não foi possível salvar a resposta.','Could not save this attempt.','无法保存记录。'))}
 }
 function report(data,now,span){
  const groups={},days=[];let hits=0,total=0,active=0,streak=0,longest=0;
  for(let i=1-span;i<=0;i++){
   const date=day(now,i);let h=0,n=0;
   for(const type of types){
    const pair=data[date]?.[type];if(!pair)continue;
    const sum=groups[type]??=[0,0];sum[0]+=pair[0];sum[1]+=pair[1];
    h+=pair[0];n+=pair[1];
   }
   days.push({date,h,n});hits+=h;total+=n;
   if(n){active++;streak++;longest=Math.max(longest,streak)}else streak=0;
  }
  return {days,hits,total,active,longest,groups};
 }
 const labels=(pt,en,zh)=>uiLang==='pt'?pt:uiLang==='en'?en:zh;
 function panel(){
  const {el,button}=window.bunpo,t=labels;
  const box=el('section','pmMap activity'),head=el('div','acHead'),tabs=el('div','acTabs'),body=el('div','acBody');
  const names={g:t('Gramática','Grammar','语法'),k:'Kanji',w:t('Vocabulário','Vocabulary','词汇'),r:t('Leitura','Reading','读音'),kana:'Kana',ear:t('Escuta de kana','Kana listening','假名听力'),listen:t('Diálogos','Dialogues','对话')};
  let span=7;
  for(const n of [7,30,90]){
   const b=button(n+t(' dias',' days',' 天'),()=>{span=n;draw()},'acTab');tabs.append(b);
  }
  head.append(el('h3','',t('Estatísticas','Statistics','学习统计')),tabs);box.append(head,body);
  const pct=(h,n)=>n?Math.round(h*100/n)+'%':'—';
  const fmt=date=>new Date(date+'T12:00:00').toLocaleDateString(document.documentElement.lang,{day:'numeric',month:'short'});
  function draw(){
   const now=new Date(),r=report(history(now),now,span);
   [...tabs.children].forEach((b,i)=>b.setAttribute('aria-pressed',String([7,30,90][i]===span)));
   const metrics=el('div','acMetrics');
   for(const [value,label] of [[r.total,t('Respostas','Answers','答题数')],[pct(r.hits,r.total),t('Precisão','Accuracy','正确率')],[r.active+'/'+span,t('Dias ativos','Active days','活跃天数')],[r.longest,t('Dias seguidos · recorde','Longest run in days','最长连续天数')]]){
    const cell=el('div','');cell.append(el('strong','',String(value)),el('span','',label));metrics.append(cell);
   }
   const grid=el('div','acGrid acGrid'+span),info=el('p','pmHint'),bars=el('div','acBars');
   info.setAttribute('aria-live','polite');
   const max=Math.max(1,...r.days.map(d=>d.n));
   function choose(b){for(const x of grid.children)x.setAttribute('aria-pressed',String(x===b));info.textContent=b.title}
   for(const d of r.days){
    const b=button(String(+d.date.slice(-2)),()=>choose(b),'acDay acTone'+Math.ceil(4*d.n/max));
    b.title=fmt(d.date)+' · '+d.h+'/'+d.n+t(' acertos',' correct',' 正确')+' · '+pct(d.h,d.n);
    b.setAttribute('aria-label',b.title);grid.append(b);
   }
   choose(grid.lastChild);
   body.replaceChildren(metrics,el('b','',t('Respostas por dia','Daily answers','每日答题量')),grid,info);
   const groups=Object.entries(r.groups).sort(([,a],[,b])=>a[0]/a[1]-b[0]/b[1]);
   for(const [type,[hits,total]] of groups){
    const line=el('div','acBar'),meter=el('progress','');meter.max=total;meter.value=hits;
    meter.setAttribute('aria-label',names[type]);
    line.append(el('span','',names[type]),meter,el('b','',hits+'/'+total+' · '+pct(hits,total)));bars.append(line);
   }
   if(r.total)body.append(el('b','',t('Acertos por habilidade','Accuracy by skill','各项正确率')),bars);
   const focus=groups.find(([,v])=>v[1]>=5&&v[0]<v[1]);
   if(focus)body.append(el('p','acFocus',t('Para revisar','Review next','建议复习')+' · '+names[focus[0]]+' · '+(focus[1][1]-focus[1][0])+t(' erros',' missed',' 题错题')));
   body.append(el('p','pmHint',t('Inclui novas respostas de prática, kana, escuta e competição neste navegador. Toque em um dia para ver os acertos.','Counts new practice, kana, listening and duel answers in this browser. Select a day for details.','记录本浏览器中新增的练习、假名、听力和对战答题。点击日期查看详情。')),
    button(t('Treinar escuta','Practice listening','练习听力'),()=>document.getElementById('listen').click(),'pmAction'));
  }
  draw();return {box,draw};
 }
 if(typeof window!=='undefined')window.studyActivity={record,panel};
 if(typeof module!=='undefined')module.exports={record,history,report,day};
})();
