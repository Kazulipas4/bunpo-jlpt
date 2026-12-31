'use strict';
(function(){
 const $=id=>document.getElementById(id);
 const percent=(n,total)=>total?Math.min(100,Math.max(0,Math.round(n*100/total))):0;
 const read=(key)=>{try{const v=JSON.parse(profiles.getItem(key));return v&&typeof v==='object'?v:{}}catch{return {}}};
 const labels=(pt,en,zh)=>uiLang==='pt'?pt:bilingual(en,zh);
 const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
 const click=(text,fn,cls)=>{const e=make('button',cls,text);e.type='button';e.onclick=fn;return e};
 const safeDone=()=>new Set(Array.isArray(read('bunpo.jlpt.v1').done)?read('bunpo.jlpt.v1').done:[]);
 const safeInk=()=>read('bunpo.escrita.v1');
 function mount(studio){
  let selected='grammar',level='',filter='all',query='',limit=36,kanji=null,error=false,alive=true;
  const root=make('div','pm'),hero=make('section','pmHero'),intro=make('div','pmIntro');
  const t=labels;
  intro.append(make('p','pmEyebrow',t('中央学習 · CENTRAL DE ESTUDOS','学習 · STUDY HUB','学习中心')),
   make('h2','',t('Seu mapa de estudos','Your study map','你的学习地图')),
   make('p','',t('Explore as trilhas, acompanhe seu avanço e retome de onde parou.','Explore learning paths, track progress and pick up where you left off.','探索学习路线，查看进度并继续学习。')));
  const resume=click('',()=>{
   let id;try{id=profiles.getItem('bunpo.recent')}catch{}
   const a=aulas.find(x=>x.id===id);if(a)window.bunpo.lesson(a);
  },'pmAction pmResume');
  intro.append(resume);
  const ring=make('div','pmRing'),ringInner=make('div','pmRingInner'),number=make('strong'),ringCaption=make('small','',t('Gramática','Grammar','语法'));
  ringInner.append(number,ringCaption);ring.append(ringInner);hero.append(intro,ring);
  const stats=make('div','pmStats'),map=make('section','pmMap'),heading=make('h3','',t('Trilhas de aprendizagem','Learning paths','学习路线'));
  const hint=make('p','pmHint',t('Selecione uma trilha para ver os conteúdos e praticar.','Select a path to browse and practice.','选择路线以浏览和练习。'));
  const tracks=make('div','pmTracks'),detail=make('section','pmDetail');
  map.append(heading,hint,tracks);root.append(hero,stats,map,detail);studio.append(root);
  const activity=window.studyActivity?.panel();
  if(activity)root.insertBefore(activity.box,map);
  const definitions=[
   ['grammar','文法',t('Gramática','Grammar','语法')],
   ['kana','仮名','Kana'],
   ['kanji','漢字','Kanji'],
   ['writing','書','Writing'],
   ['dictionary','辞','Dictionary'],
   ['history','史',t('História','History','历史')],
   ['duel','対','Duel'],
   ['anki','暗','Anki']
  ];
  function snapshot(){
   const done=safeDone(),ink=safeInk(),valid=aulas.filter(a=>done.has(a.id)).length;
   return {done,ink,valid,inkCount:Object.keys(ink).filter(k=>ink[k]&&Number.isFinite(Number(ink[k].best))).length};
  }
  function openModule(id){
   if(id==='kana')$('kanaTab').click();
   if(id==='kanji')window.bunpo.atlas();
   if(id==='writing')$('kanji').click();
   if(id==='dictionary')$('dictionary').click();
   if(id==='history')$('japao').click();
   if(id==='duel')$('duelo').click();
   if(id==='anki')$('ankiTab').click();
  }
  function select(id){
   selected=id;level='';filter='all';query='';limit=36;draw();
   detail.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
  }
  function draw(){
   if(!alive)return;
   const s=snapshot(),p=percent(s.valid,aulas.length);
   let recent;try{recent=aulas.find(a=>a.id===profiles.getItem('bunpo.recent'))}catch{}
   resume.hidden=!recent;resume.textContent=recent?t('Continuar','Resume','继续')+' · '+recent.term:'';
   number.textContent=p+'%';ring.style.setProperty('--pm-progress',p+'%');
   ring.setAttribute('aria-label',p+'% '+ringCaption.textContent);
   stats.replaceChildren();
   for(const [n,caption] of [[s.valid+'/'+aulas.length,t('Estruturas estudadas','Lessons studied','已学语法')],[s.inkCount,t('Caracteres praticados','Characters practiced','已练习字符')],[aulas.filter(a=>s.done.has(a.id)&&a.level==='5').length+' / '+aulas.filter(a=>a.level==='5').length,t('Gramática N5','N5 grammar','N5 语法')]]){
    const item=make('div','pmStat');item.append(make('strong','',n),make('span','',caption));stats.append(item);
   }
   tracks.replaceChildren();
   for(const [id,glyph,title] of definitions){
    const card=click('',()=>select(id),'pmNode');card.setAttribute('aria-pressed',String(id===selected));
    const label=id==='writing'?t('Escrita','Writing','书写'):id==='dictionary'?t('Dicionário','Dictionary','词典'):id==='duel'?t('Competição','Duel','对战'):title;
    const status=id==='grammar'?s.valid+' / '+aulas.length:id==='writing'?s.inkCount+' '+t('praticados','practiced','已练习'):t('Explorar','Explore','探索');
    card.append(make('span','pmGlyph',glyph),make('strong','',label),make('small','',status));
    tracks.append(card);
   }
   drawDetail(s);
  }
  function drawDetail(s){
   detail.replaceChildren();
   const title=definitions.find(d=>d[0]===selected)[2];
   const top=make('div','pmDetailHead');
   top.append(make('h3','',selected==='writing'?t('Escrita','Writing','书写'):selected==='dictionary'?t('Dicionário','Dictionary','词典'):selected==='duel'?t('Competição','Duel','对战'):title));
   detail.append(top);
   if(selected==='grammar'){
    const levels=make('div','pmLevels');
    for(const l of ['5','4','3','2']){
     const all=aulas.filter(a=>a.level===l),n=all.filter(a=>s.done.has(a.id)).length;
     const b=click('',()=>{level=level===l?'':l;limit=36;draw()},'pmLevel');
     b.setAttribute('aria-pressed',String(level===l));
     const bar=make('progress');bar.max=all.length||1;bar.value=n;bar.setAttribute('aria-label','N'+l);
     b.append(make('span','pmStep',String(['5','4','3','2'].indexOf(l)+1).padStart(2,'0')),make('strong','','N'+l),make('small','',n+'/'+all.length),bar);levels.append(b);
    }
    detail.append(levels);
   }else if(!['kanji','writing','kana'].includes(selected)){
    const descriptions={
     kana:t('Explore os 208 formatos e pratique a escrita e a pronúncia.','Explore kana forms and practice writing and pronunciation.','探索假名并练习书写和发音。'),
     dictionary:t('Busque palavras, leituras e exemplos no dicionário.','Search words, readings and examples.','搜索词语、读音和例句。'),
     history:t('Explore a história do Japão e suas relações com o Brasil.','Explore Japanese history and relations with Brazil.','探索日本历史及日巴关系。'),
     duel:t('Convide outra pessoa e pratique em tempo real.','Invite another person and practice in real time.','邀请他人实时练习。'),
     anki:t('Prepare cartões para revisar no Anki.','Prepare cards for review in Anki.','准备 Anki 复习卡片。')
    };
    detail.append(make('p','pmHint',descriptions[selected]),click(t('Abrir seção','Open section','打开栏目'),()=>openModule(selected),'pmAction'));return;
   }
   const controls=make('div','pmControls'),search=make('input','pmSearch');
   search.type='search';search.placeholder=t('Buscar nesta trilha…','Search this path…','搜索此路线…');search.setAttribute('aria-label',search.placeholder);search.value=query;
   const sel=make('select','pmFilter');sel.setAttribute('aria-label',t('Filtrar por progresso','Filter by progress','按进度筛选'));
   for(const [v,label] of [['all',t('Todos','All','全部')],['done',t('Praticados','Studied','已练习')],['new',t('Pendentes','Pending','待学习')]]){
    const o=make('option','',label);o.value=v;sel.append(o);
   }
   sel.value=filter;
   const results=make('div','pmResults'),count=make('p','pmCount');count.setAttribute('aria-live','polite');
   function fill(){
    results.replaceChildren();
    if(selected==='kanji'&&!kanji){
     count.textContent=error?t('Não foi possível carregar os kanjis.','Could not load kanji.','无法加载汉字。'):t('Carregando kanjis…','Loading kanji…','正在加载汉字…');
     if(error)results.append(click(t('Tentar novamente','Retry','重试'),()=>{error=false;loadKanji()},'pmAction'));
     return;
    }
    const items=selected==='grammar'?aulas.map(a=>({id:a.id,label:a.term,sub:'N'+a.level+' · '+a.romaji+' · '+a.meaning,done:s.done.has(a.id),level:a.level,action:()=>window.bunpo.lesson(a)})):
      selected==='kana'?kanaTable.flatMap(row=>[0,1].map(script=>({id:script+row[0],label:row[script],sub:row[2]+' · '+(script?'Katakana':'Hiragana'),done:[...row[script]].every(c=>!!s.ink[c]),action:()=>window.bunpo.openKana(row[script],script)}))):
      selected==='kanji'?kanji.map(k=>({id:k.c,label:k.c,sub:'N'+k.level+' · '+k.gloss,done:!!s.ink[k.c],action:()=>window.bunpo.atlas(k.c)})):
      Object.entries(s.ink).filter(([c,r])=>r&&Number.isFinite(Number(r.best))).map(([c,r])=>({id:c,label:c,sub:t('Melhor marca','Best score','最佳成绩')+' '+r.best+'%',done:true,action:()=>{if(/\p{Script=Han}/u.test(c))window.bunpo.write(c);else $('kanaTab').click()}}));
    if(selected==='writing'){
     count.textContent=t('Resultados de escrita registrados.','Recorded writing results.','已记录的书写结果。');
     detail.querySelector('.pmWriteStart')?.remove();
     const start=click(t('Abrir treino de escrita','Open writing practice','打开书写练习'),()=>openModule('writing'),'pmAction pmWriteStart');top.append(start);
    }
    const q=query.trim().toLowerCase();
    const found=items.filter(x=>(!level||x.level===level)&&(filter==='all'||(filter==='done'?x.done:!x.done))&&(!q||(x.label+' '+x.sub).toLowerCase().includes(q)));
    count.textContent=found.length+' '+t('itens encontrados','items found','项结果');
    if(!found.length){
     const empty=make('div','pmEmpty');
     const noRecords=selected==='writing'&&!Object.keys(s.ink).length;
     empty.append(make('p','pmHint',noRecords
      ?t('Nenhuma escrita registrada ainda. Abra o treino e pratique um caractere para ver sua marca aqui.','No writing results yet. Open practice and write a character to record a score.','暂无书写记录。打开练习并书写一个字符以记录成绩。')
      :t('Nenhum conteúdo corresponde a esta seleção. Experimente limpar os filtros.','No items match this selection. Try clearing the filters.','没有符合筛选条件的内容。请尝试清除筛选。')));
     if(!noRecords)empty.append(click(t('Limpar filtros','Clear filters','清除筛选'),()=>{level='';filter='all';query='';limit=36;draw()},'pmAction'));
     results.append(empty);return;
    }
    for(const item of found.slice(0,limit)){
     const b=click('',item.action,'pmResult');b.append(make('strong','',item.label),make('span','',item.sub),make('small',item.done?'pmDone':'',item.done?t('Praticado','Studied','已练习'):t('Pendente','Pending','待学习')));results.append(b);
    }
    if(found.length>limit)results.append(click(t('Mostrar mais','Show more','显示更多'),()=>{limit+=36;fill()},'pmAction'));
   }
   search.oninput=()=>{query=search.value;limit=36;fill()};
   sel.onchange=()=>{filter=sel.value;limit=36;fill()};
   controls.append(search,sel);detail.append(controls,count,results);fill();
  }
  function loadKanji(){
   kanjiLibrary.load().then(list=>{if(!alive)return;kanji=list;if(selected==='kanji')draw()}).catch(()=>{if(!alive)return;error=true;if(selected==='kanji')draw()});
  }
  const refresh=()=>{if(root.isConnected){draw();activity?.draw()}};
  const dialog=document.getElementById('dialog');dialog.addEventListener('close',refresh);
  window.addEventListener('bunpo:session',refresh);
  window.addEventListener('storage',refresh);
  draw();loadKanji();
  return ()=>{alive=false;dialog.removeEventListener('close',refresh);window.removeEventListener('bunpo:session',refresh);window.removeEventListener('storage',refresh)};
 }
 if(typeof window!=='undefined')window.mountProgress=mount;
 if(typeof module!=='undefined'&&module.exports)module.exports={percent};
})();
