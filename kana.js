"use strict";
// Hiragana, katakana, rōmaji, gravação, exemplo e tradução.
const kanaTable=[
 ["あ", "ア", "a", "a", "あめ", "chuva"],
 ["い", "イ", "i", "i", "いぬ", "cachorro"],
 ["う", "ウ", "u", "u", "うみ", "mar"],
 ["え", "エ", "e", "e", "えき", "estação"],
 ["お", "オ", "o", "o", "おと", "som"],
 ["か", "カ", "ka", "ka", "かさ", "guarda-chuva"],
 ["き", "キ", "ki", "ki", "きた", "norte"],
 ["く", "ク", "ku", "ku", "くも", "nuvem"],
 ["け", "ケ", "ke", "ke", "けむり", "fumaça"],
 ["こ", "コ", "ko", "ko", "こえ", "voz"],
 ["さ", "サ", "sa", "sa", "さかな", "peixe"],
 ["し", "シ", "shi", "shi", "しま", "ilha"],
 ["す", "ス", "su", "su", "すし", "sushi"],
 ["せ", "セ", "se", "se", "せかい", "mundo"],
 ["そ", "ソ", "so", "so", "そら", "céu"],
 ["た", "タ", "ta", "ta", "たまご", "ovo"],
 ["ち", "チ", "chi", "chi", "ちず", "mapa"],
 ["つ", "ツ", "tsu", "tsu", "つき", "lua"],
 ["て", "テ", "te", "te", "てがみ", "carta"],
 ["と", "ト", "to", "to", "とり", "pássaro"],
 ["な", "ナ", "na", "na", "なつ", "verão"],
 ["に", "ニ", "ni", "ni", "にく", "carne"],
 ["ぬ", "ヌ", "nu", "nu", "ぬの", "tecido"],
 ["ね", "ネ", "ne", "ne", "ねこ", "gato"],
 ["の", "ノ", "no", "no", "のり", "alga nori"],
 ["は", "ハ", "ha", "ha", "はな", "flor"],
 ["ひ", "ヒ", "hi", "hi", "ひと", "pessoa"],
 ["ふ", "フ", "fu", "fu", "ふね", "barco"],
 ["へ", "ヘ", "he", "he", "へや", "quarto"],
 ["ほ", "ホ", "ho", "ho", "ほし", "estrela"],
 ["ま", "マ", "ma", "ma", "まど", "janela"],
 ["み", "ミ", "mi", "mi", "みず", "água"],
 ["む", "ム", "mu", "mu", "むし", "inseto"],
 ["め", "メ", "me", "me", "めがね", "óculos"],
 ["も", "モ", "mo", "mo", "もり", "floresta"],
 ["や", "ヤ", "ya", "ya", "やま", "montanha"],
 ["ゆ", "ユ", "yu", "yu", "ゆき", "neve"],
 ["よ", "ヨ", "yo", "yo", "よる", "noite"],
 ["ら", "ラ", "ra", "ra", "らいねん", "ano que vem"],
 ["り", "リ", "ri", "ri", "りんご", "maçã"],
 ["る", "ル", "ru", "ru", "るす", "ausência de casa"],
 ["れ", "レ", "re", "re", "れきし", "história"],
 ["ろ", "ロ", "ro", "ro", "ろく", "seis"],
 ["わ", "ワ", "wa", "wa", "わたし", "eu"],
 ["を", "ヲ", "wo", "wo", "ほんをよむ", "ler um livro"],
 ["ん", "ン", "n", "n", "ほん", "livro"],
 ["が", "ガ", "ga", "ga", "がっこう", "escola"],
 ["ぎ", "ギ", "gi", "gi", "ぎん", "prata"],
 ["ぐ", "グ", "gu", "gu", "ぐんて", "luvas de trabalho"],
 ["げ", "ゲ", "ge", "ge", "げんき", "disposição"],
 ["ご", "ゴ", "go", "go", "ごはん", "arroz cozido"],
 ["ざ", "ザ", "za", "za", "ざっし", "revista"],
 ["じ", "ジ", "ji", "ji", "じかん", "tempo"],
 ["ず", "ズ", "zu", "zu", "ずかん", "enciclopédia ilustrada"],
 ["ぜ", "ゼ", "ze", "ze", "ぜんぶ", "tudo"],
 ["ぞ", "ゾ", "zo", "zo", "ぞう", "elefante"],
 ["だ", "ダ", "da", "da", "だいがく", "universidade"],
 ["ぢ", "ヂ", "ji", "di", "はなぢ", "sangramento nasal"],
 ["づ", "ヅ", "zu", "du", "つづく", "continuar"],
 ["で", "デ", "de", "de", "でんわ", "telefone"],
 ["ど", "ド", "do", "do", "どうぶつ", "animal"],
 ["ば", "バ", "ba", "ba", "ばしょ", "lugar"],
 ["び", "ビ", "bi", "bi", "びじゅつ", "artes plásticas"],
 ["ぶ", "ブ", "bu", "bu", "ぶた", "porco"],
 ["べ", "ベ", "be", "be", "べんとう", "marmita"],
 ["ぼ", "ボ", "bo", "bo", "ぼうし", "chapéu"],
 ["ぱ", "パ", "pa", "pa", "パン", "pão"],
 ["ぴ", "ピ", "pi", "pi", "ピアノ", "piano"],
 ["ぷ", "プ", "pu", "pu", "プール", "piscina"],
 ["ぺ", "ペ", "pe", "pe", "ペン", "caneta"],
 ["ぽ", "ポ", "po", "po", "ポスト", "caixa de correio"],
 ["きゃ", "キャ", "kya", "kya", "きゃく", "cliente"],
 ["きゅ", "キュ", "kyu", "kyu", "きゅう", "nove"],
 ["きょ", "キョ", "kyo", "kyo", "きょう", "hoje"],
 ["しゃ", "シャ", "sha", "sya", "しゃしん", "foto"],
 ["しゅ", "シュ", "shu", "syu", "しゅくだい", "tarefa de casa"],
 ["しょ", "ショ", "sho", "syo", "しょうゆ", "molho de soja"],
 ["ちゃ", "チャ", "cha", "cya", "おちゃ", "chá"],
 ["ちゅ", "チュ", "chu", "cyu", "ちゅうい", "atenção"],
 ["ちょ", "チョ", "cho", "cyo", "ちょう", "borboleta"],
 ["にゃ", "ニャ", "nya", "nya", "にゃんこ", "gatinho"],
 ["にゅ", "ニュ", "nyu", "nyu", "にゅうがく", "ingresso na escola"],
 ["にょ", "ニョ", "nyo", "nyo", "にょきにょき", "crescendo rapidamente"],
 ["ひゃ", "ヒャ", "hya", "hya", "ひゃく", "cem"],
 ["ひゅ", "ヒュ", "hyu", "hyu", "ひゅうひゅう", "assobio do vento"],
 ["ひょ", "ヒョ", "hyo", "hyo", "ひょう", "leopardo"],
 ["みゃ", "ミャ", "mya", "mya", "みゃく", "pulso"],
 ["みゅ", "ミュ", "myu", "myu", "ミュージック", "música"],
 ["みょ", "ミョ", "myo", "myo", "みょうじ", "sobrenome"],
 ["りゃ", "リャ", "rya", "rya", "りゃくご", "abreviação"],
 ["りゅ", "リュ", "ryu", "ryu", "りゅう", "dragão"],
 ["りょ", "リョ", "ryo", "ryo", "りょうり", "culinária"],
 ["ぎゃ", "ギャ", "gya", "gya", "ぎゃく", "contrário"],
 ["ぎゅ", "ギュ", "gyu", "gyu", "ぎゅうにゅう", "leite"],
 ["ぎょ", "ギョ", "gyo", "gyo", "ぎょうざ", "guioza"],
 ["じゃ", "ジャ", "ja", "zya", "じゃがいも", "batata"],
 ["じゅ", "ジュ", "ju", "zyu", "じゅう", "dez"],
 ["じょ", "ジョ", "jo", "zyo", "じょうず", "habilidoso"],
 ["びゃ", "ビャ", "bya", "bya", "びゃくや", "noite branca"],
 ["びゅ", "ビュ", "byu", "byu", "びゅうびゅう", "vento soprando forte"],
 ["びょ", "ビョ", "byo", "byo", "びょういん", "hospital"],
 ["ぴゃ", "ピャ", "pya", "pya", "はっぴゃく", "oitocentos"],
 ["ぴゅ", "ピュ", "pyu", "pyu", "ピュア", "puro"],
 ["ぴょ", "ピョ", "pyo", "pyo", "はっぴょう", "apresentação"]
];

for(const row of kanaTable)row[5]=L10n(row[5]);
function mountKana({studio,script,change,initial=null}){
 const {el,jp,button,toast}=window.bunpo;
 const group=(cls,...children)=>{const node=el('div',cls);node.append(...children);return node};
 const names=[L10n('Hiragana'),L10n('Katakana')],categories=[L10n('Básicos'),L10n('Com sinais'),L10n('Combinações')];
 const ranges=[kanaTable.slice(0,46),kanaTable.slice(46,71),kanaTable.slice(71)];
 const notes=[
  L10n('Leia cada linha da esquerda para a direita. As colunas seguem a ordem a, i, u, e, o.'),
  L10n('Os dois risquinhos (゛) mudam o som, como em か → が. O círculo (゜) transforma o som da linha H em P.'),
  L10n('O segundo sinal é pequeno. Diga きゃ (kya) em um só tempo. Já きや (ki-ya) ocupa dois.')
 ];
 const tips={
  'は':L10n('Como partícula de tópico, は se lê wa.'),
  'へ':L10n('Como partícula de direção, へ se lê e.'),
  'を':L10n('Escrevemos wo em rōmaji. Como partícula, costuma soar como o.'),
  'ん':L10n('O som nasal ocupa um tempo próprio. Evite acrescentar uma vogal no fim.'),
  'し':L10n('Como o início de “xícara”, com um i curto.'),
  'つ':L10n('Junte t e s antes do u, sem pôr uma vogal entre eles.'),
  'ふ':L10n('Solte o ar entre os lábios, sem encostar os dentes no lábio.'),
  'ぢ':L10n('Na pronúncia padrão, ぢ soa como じ. Digite di no teclado japonês.'),
  'づ':L10n('Na pronúncia padrão, づ soa como ず. Digite du no teclado japonês.')
 };
 let category=Math.max(0,ranges.findIndex(pool=>pool.includes(initial))),entry=initial||kanaTable[0],stopBoard=()=>{},revision=0,models,showLatin=true;
 const sound=new Audio();
 let playing=0;
 function silence(){playing++;sound.pause()}
 function play(item,slow=false){
  const id=++playing;
  sound.pause();sound.src='audio/'+item[3]+'.mp3';sound.playbackRate=slow ? .72 : 1;
  sound.play().catch(()=>{if(id===playing)toast(L10n('Não deu para tocar o áudio. Confira a conexão e tente de novo.'))});
 }
 function audioButton(item,slow=false){
  const b=button(slow?L10n('Devagar'):L10n('Ouvir'),()=>play(item,slow),'kaAudio'+(slow?' slow':''));
  const wave=group('kaWave',...Array.from({length:5},()=>el('i')));
  wave.setAttribute('aria-hidden','true');b.prepend(wave);return b;
 }
 const listening=item=>group('kaListen',audioButton(item),audioButton(item,true));
 function clear(){
  stopBoard();stopBoard=()=>{};silence();revision++;studio.replaceChildren();
 }
 function switcher(labels,value,callback,cls){
  return group('kaSwitch '+cls,...labels.map((label,i)=>{
   const b=button(label,()=>{if(i!==value)callback(i)},'kaChoice');
   b.setAttribute('aria-pressed',i===value);return b;
  }));
 }
 function progress(){
  const signs=new Set(ranges[category].flatMap(item=>[...item[script]]));
  const done=[...signs].filter(c=>inkRecords[c]).length;
  return done+L10n(' de ')+signs.size+L10n(' sinais escritos');
 }
 function example(item){
  const reading=item[4].replace(/[ぁ-ゖァ-ヶ]/gu,c=>{
   const n=c.charCodeAt(0);
   return String.fromCharCode(script?(n<0x30a0?n+96:n):(n>0x30a0?n-96:n));
  });
  const word=jp('span','',reading);
  word.title=L10n('Leitura para treino. Grafia de referência · ')+item[4];
  return group('kaExample',word,el('span','','· '+item[5]));
 }
 function goHome(){table();studio.scrollIntoView({block:'start'})}
 const back=()=>button(L10n('Tabela'),goHome,'btn','grid');
 function table(){
  clear();
  const scripts=switcher(names,script,i=>{script=i;change(i);table()},'kaScripts');
  ['あ','ア'].forEach((c,i)=>scripts.children[i].prepend(jp('span','',c)));
  const groups=switcher(categories,category,i=>{category=i;entry=ranges[i][0];table()},'kaCategories');
  const read=button(L10n('Leitura'),()=>quiz(false),'btn','cards');
  const hear=button(L10n('Escuta'),()=>quiz(true),'btn primary');
  hear.prepend(group('kaWave',...Array.from({length:5},()=>el('i'))));
  const bar=group('kaBar',scripts,group('kaTests',el('span','',L10n('Treinar')),read,hear));
  const grid=group('kaGrid'+(category===2?' combined':''));
  const tiles=[],selected=group('kaSelected'),pool=ranges[category];
  function select(item,audible=true){
   entry=item;
   if(audible)play(entry);
   const i=pool.indexOf(item);
   tiles.forEach((b,n)=>b.setAttribute('aria-pressed',n===i));
   const title=group('kaTop',el('span','',names[script]),el('span','',String(i+1).padStart(2,'0')+' / '+pool.length));
   const step=delta=>select(pool[(i+delta+pool.length)%pool.length]);
   const prev=button('‹',()=>step(-1),'kaArrow'),next=button('›',()=>step(1),'kaArrow');
   prev.setAttribute('aria-label',L10n('Kana anterior'));next.setAttribute('aria-label',L10n('Próximo kana'));
   const pair=group('kaPair',jp('strong','',item[script]),group('kaReading',el('b','',item[2]),jp('span','',item[1-script])));
   pair.setAttribute('aria-live','polite');
   const face=group('kaFace',title,group('kaDisplay',prev,pair,next),listening(item));
   const write=button(L10n('Escrever ')+item[script],()=>writing(0),'btn primary kaWrite','pen');
   const tip=tips[item[0]]||notes[category];
   selected.replaceChildren(face,group('kaUnder',example(item),el('p','kaNote',tip),write),el('p','kaMobileTip',tip));
  }
  const latin=button(L10n('Rōmaji'),()=>{
   showLatin=!showLatin;latin.setAttribute('aria-pressed',showLatin);grid.classList.toggle('noLatin',!showLatin);
  },'kaLatin');
  latin.setAttribute('aria-pressed',showLatin);grid.classList.toggle('noLatin',!showLatin);
  const info=group('kaInfo',el('span','',progress()),latin);
  for(const [i,item] of pool.entries()){
   if(category===0&&[36,37,44].includes(i))grid.append(el('span','kaBlank'));
   if(category===0&&i===44)grid.append(el('span','kaBlank'),el('span','kaBlank'));
   const b=button('',()=>select(item),'kaTile');
   b.append(jp('span','',item[script]),el('small','',item[2]));
   b.classList.toggle('learned',[...item[script]].every(c=>inkRecords[c]));
   grid.append(b);tiles.push(b);
  }
  const chart=group('kaChart',info,grid);
  studio.append(bar,groups,group('kaLayout',chart,selected));
  select(entry,false);
 }
 async function writing(part){
  clear();
  const id=revision,c=entry[script][part],pool=ranges[category],i=pool.indexOf(entry);
  const step=delta=>{
   if(entry[script][part+delta])return writing(part+delta);
   entry=pool[(i+delta+pool.length)%pool.length];writing(delta<0?entry[script].length-1:0);
  };
  const next=()=>step(1);
  const info=el('span','kaNote');
  function update(){info.textContent=progress()+(inkRecords[c]?L10n(' · Melhor marca ')+inkRecords[c].best+'%':'')}
  update();
  const name=group('kaName',jp('b','',entry[script]),el('span','',entry[2]));
  const head=group('kaBar',back(),name,listening(entry),group('kaSteps',button(L10n('Anterior'),()=>step(-1),'btn'),button(L10n('Próximo'),next,'btn primary')));
  const context=group('kaContext',info);
  if(entry[script].length>1)context.prepend(el('strong','',L10n('Parte ')+(part+1)+L10n(' de 2')),switcher([...entry[script]],part,writing,'kaParts'));
  const pending=el('p','kaNote',L10n('Carregando o modelo…'));
  studio.append(head,context,pending);
  studio.scrollIntoView({block:'start'});
  try{
   if(!models){
    const data=await fetch('dados/kana.json');
    if(!data.ok)throw Error();
    models=await data.json();
   }
   if(id!==revision)return;
   if(!models[c]?.length)throw Error();
   pending.remove();
   stopBoard=mountWriting({studio,c,paths:models[c],kana:{next,update}});
  }catch{
   if(id!==revision)return;
   pending.textContent=L10n('Não foi possível abrir o modelo.');
   studio.append(pending,button(L10n('Tentar de novo'),()=>writing(part)));
  }
 }
 function shuffle(list){
  const result=[...list];
  for(let i=list.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));
   [result[i],result[j]]=[result[j],result[i]];
  }
  return result;
 }
 function quiz(ear,review){
  clear();
  const pool=ranges[category],round=review||shuffle(pool).slice(0,10);
  const missed=[];
  let pos=0;
  const label=el('h2','',ear?L10n('Treino de escuta'):L10n('Treino de leitura'));
  const card=group('kaQuiz'),panel=group('kaPanel',group('kaBar',back(),label,el('span','kaNote',names[script]+' · '+categories[category])),card);
  studio.append(panel);panel.scrollIntoView({block:'start'});
  const key=x=>x[2]==='wo'?'o':x[2];
  function question(){
   const item=round[pos],others=[],used=new Set([key(item)]);
   for(const other of shuffle(pool)){
    if(!used.has(key(other))){others.push(other);used.add(key(other))}
    if(others.length===3)break;
   }
   const count=el('span','',L10n('Questão ')+(pos+1)+L10n(' de ')+round.length);
   const score=el('span','');
   function tally(n){score.textContent=n+(n===1?L10n(' acerto'):L10n(' acertos'))}
   tally(pos-missed.length);
   const prompt=el('h3','',ear?L10n('Qual kana você ouviu?'):L10n('Como se lê este kana?'));
   const face=group('kaFace',group('kaTop',count,score),prompt,ear?listening(item):jp('strong','kaBig',item[script]));
   const choices=group('kaOptions'),feedback=group('kaFeedback');feedback.setAttribute('role','status');
   card.replaceChildren(face,choices,feedback);
   let answered=false,correct;
   for(const choice of shuffle([item,...others])){
    const b=button(ear?choice[script]:choice[2],()=>{
     if(answered)return;
     answered=true;
     window.studyActivity?.record(ear?'ear':'kana',choice===item);
     if(choice!==item){missed.push(item);b.classList.add('wrong')}
     for(const btn of choices.children)btn.disabled=true;
     correct.classList.add('correct');tally(pos+1-missed.length);
     const text=(choice===item?L10n('Acertou! '):L10n('A resposta é '))+item[script]+' · '+item[2];
     const more=button(pos+1===round.length?L10n('Ver resultado'):L10n('Continuar'),()=>{if(++pos<round.length)question();else finish()},'btn primary');
     feedback.append(group('kaAnswer',el('strong','',text),example(item)),...ear?[]:[audioButton(item)],more);
     more.focus({preventScroll:true});play(item);
    },'kaOption');
    if(ear)b.lang='ja';
    if(choice===item)correct=b;
    choices.append(b);
   }
   if(ear)play(item);
  }
  function finish(){
   silence();
   const again=button(L10n('Nova rodada'),()=>quiz(ear),'btn primary');
   const buttons=group('kaAgain',again);
   card.replaceChildren(group('kaFace',el('p','',L10n('Acertos')),el('strong','kaBig',(round.length-missed.length)+' / '+round.length)));
   if(missed.length){
    const list=group('kaAgain');
    for(const item of missed)list.append(button(item[script]+' · '+item[2],()=>{entry=item;writing(0)},'btn','pen'));
    card.append(el('p','kaNote',L10n('Escolha um dos sinais para praticar a escrita.')),list);
    buttons.prepend(button(L10n('Revisar erros'),()=>quiz(ear,shuffle(missed)),'btn'));
   }
   card.append(buttons);
  }
  question();
 }
 table();
 return clear;
}
