"use strict";
// UI choice and progress are independent. Links can also set the study language.
const uiLang=(()=>{
 const allowed=['pt','en','zh'],key='bunpo.studyLanguage';
 const requested=new URL(location.href).searchParams.get('lang');
 let saved;
 try{saved=localStorage.getItem(key)}catch{}
 const lang=allowed.includes(requested)?requested:allowed.includes(saved)?saved:'pt';
 try{localStorage.setItem(key,lang)}catch{}
 return lang;
})();
const langIndex=['en','zh'].indexOf(uiLang);
function L10n(text){return interfaceText[text]?.[langIndex]??text}
function bilingual(en,zh){return uiLang==='zh'?zh:en}
(()=>{
 const select=document.getElementById('language');
 document.documentElement.lang={pt:'pt-BR',en:'en',zh:'zh-Hans'}[uiLang];
 select.value=uiLang;
 const base=new URL(location.href);
 base.searchParams.set('lang',uiLang);base.hash='';
 document.querySelector('.brand').href=base.href;
 select.onchange=()=>{
  const dirty=[...document.querySelectorAll('.akForm input:not([type=password]),.akForm textarea')].some(n=>n.value&&n.closest('.akPair, .akForm > label, .akFold:first-of-type'));
  if(dirty&&!confirm(L10n('Trocar de idioma vai fechar o cartão atual do Anki. Continuar?'))){select.value=uiLang;return}
  const url=new URL(location.href);
  url.searchParams.set('lang',select.value);
  location.replace(url.href);
 };
 if(uiLang==='pt')return;
 document.title='Bunpō · '+L10n('Gramática japonesa');
 document.querySelector('meta[name=description]').content=bilingual('Study Japanese from JLPT N5 to N2 with English translations, kana, kanji and verb practice.','用简体中文学习日语，涵盖 JLPT N5 至 N2 语法、假名、汉字和动词变形。');
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 while(walker.nextNode()){
  const node=walker.currentNode,key=node.data.trim();
  if(key&&interfaceText[key])node.data=node.data.replace(key,()=>L10n(key));
 }
 for(const attr of ['placeholder','aria-label','title']){
  for(const node of document.querySelectorAll('['+attr+']'))node.setAttribute(attr,L10n(node.getAttribute(attr)));
 }
})();
const verbData=[
 ['eat bread','ate bread','eating bread','吃面包'],
 ['write in my diary','wrote in my diary','writing in my diary','写日记'],
 ['read a book','read a book','reading a book','读书'],
 ['watch a movie','watched a movie','watching a movie','看电影'],
 ['speak Japanese','spoke Japanese','speaking Japanese','说日语'],
 ['study math','studied math','studying math','学数学'],
 ['drink tea','drank tea','drinking tea','喝茶'],
 ['wait for the bus','waited for the bus','waiting for the bus','等公交车'],
 ['swim in the ocean','swam in the ocean','swimming in the ocean','在海里游泳'],
 ['play outside','played outside','playing outside','在外面玩'],
 ['buy fruit','bought fruit','buying fruit','买水果'],
 ['run in the park','ran in the park','running in the park','在公园跑步'],
 ['listen to the radio','listened to the radio','listening to the radio','听广播'],
 ['exercise','exercised','exercising','锻炼'],
 ['go to school','went to school','at school','去学校'],
 ['come here','came here','here','来这里']
];
function verbPhrase(i,f){
 const [v,p,g,z]=verbData[i];
 if(uiLang==='en')return ['I '+v+' every day.',"I'll "+v+' tomorrow.',"I won't "+v+' tomorrow.','I '+p+' yesterday.',"I didn't "+v+' yesterday.',"I'm "+g+' now.','I was '+g+' at the time.'][f];
 const state=i===14?'在学校':i===15?'在这里':'正在'+z;
 return ['我每天都'+z,'我明天要'+z,'我明天不'+z,'我昨天'+z+'了','我昨天没'+z,'我现在'+state,'我当时'+state][f]+'。';
}
// Each form tip includes a worked transformation, independent of browser translation.
function formTip(a){
 const form=lessonsByLanguage[a.id][4];
 for(const [pattern,en,zh] of [
  [/ます-stem|verb stem/,'Start with the polite verb and remove ます. For example, 読みます gives 読み and 食べます gives 食べ. Then attach the ending shown above.','从动词的ます形去掉ます。例如読みます变成読み，食べます变成食べ，再接上面的表达。'],
  [/ている/,'Start with the て-form and keep いる before the next expression. For example, 読む becomes 読んでいる. The context tells you whether this is an ongoing action or a state.','先用动词て形加いる，再接后面的表达。例如読む变成読んでいる。要根据语境判断这是持续的动作还是状态。'],
  [/て-form|ても-form|in て /,'Check the verb group before you attach the ending. 食べる becomes 食べて, 書く becomes 書いて and 読む becomes 読んで. Keep the voiced で in 読んで.','接续之前先看动词类别。食べる变成食べて，書く变成書いて，読む变成読んで。注意保留読んで中的浊音で。'],
  [/た-form|past form|in た/,'Make the た-form by changing the last て or で of the て-form to た or だ. For example, 書いて becomes 書いた and 読んで becomes 読んだ.','把て形末尾的て或で换成た或だ，就得到た形。例如書いて变成書いた，読んで变成読んだ。'],
  [/ない|negative stem/,'Check the negative form first. 書く becomes 書かない, 食べる becomes 食べない, and する becomes しない. Follow the pattern above to see whether to keep ない.','先确认否定形式。書く变成書かない，食べる变成食べない，する变成しない。再看上面的接续，确认是否保留ない。'],
  [/volitional/,'Compare 読む → 読もう and 食べる → 食べよう. The irregular verbs are する → しよう and 来る → 来よう (こよう).','比较読む → 読もう和食べる → 食べよう。不规则动词为する → しよう、来る → 来よう（こよう）。'],
  [/dictionary.form/,'Use the form listed in the dictionary. For example, change 行きます to 行く and 見ます to 見る before adding the expression.','使用词典中的动词原形。例如把行きます变为行く，把見ます变为見る，再接相应的表达。'],
  [/plain/,'For a verb, choose the plain form that fits the meaning. 行く and 行かない are nonpast. 行った and 行かなかった are past. Check whether the example affirms or negates the action.','动词要选用符合语义的简体形式。行く、行かない是非过去式，行った、行かなかった是过去式。注意例句中动作的肯定与否定。'],
  [/な-adjective|い-adjective|adjective/,'Compare 高い店 and 静かな店. 高い keeps い before a noun, while 静か needs な. Check how the ending changes in this pattern.','比较高い店和静かな店。修饰名词时，高い保留い，静か需要加な。注意此处词尾如何变化。'],
  [/number|quantity/,'Read the number and counter as one unit. Compare 一本 (いっぽん) and 三本 (さんぼん). Check the kana line for the pronunciation in this example.','把数字和量词合在一起读。比较一本（いっぽん）和三本（さんぼん），再对照例句的假名读音。'],
  [/^noun \+ /,'Find the noun just before the expression. Try replacing it with another noun of the same kind, keeping the particles in the same order.','找出紧接在表达前的名词。试着换成同一类的另一个名词，同时保持助词顺序不变。']
 ])if(pattern.test(form))return bilingual(en,zh);
 return bilingual('Read the example once without the translation. Find the part that conveys “'+a.meaning+'”, then compare its position with the pattern above.','先不看译文读例句，找出表示“'+a.meaning+'”的部分，再与上面的接续顺序对照。');
}
const sourceText=new WeakMap();
function localLesson(a){
 const item=lessonsByLanguage[a.id],rich=detailedLessons[a.id],j=langIndex;
 const note=a.note;
 a.meaning=item[j];a.pattern=item[4+j];a.note=rich?.[j]||usageNotes[a.id][j];
 a.examples.forEach((ex,i)=>{
  const details=rich?.[2+i];
  sourceText.set(ex,{note,translation:ex[2],segments:ex[3].map(pair=>pair[1]),tense:ex[4]});
  ex[2]=details?.[j]||(!i?item[2+j]:'');
  ex[3]=ex[3].map(([piece],n)=>[piece,details?.[2+j][n]||'']);
  if(ex[4])ex[4]=details?.[4+j]||'';
 });
}
// Only published lesson strings are translated. No card, selection or search data.
let localTranslator;
async function translateExample(ex){
 const source=sourceText.get(ex);
 const translator=localTranslator??=await Translator.create({sourceLanguage:'pt',targetLanguage:bilingual('en','zh-Hans')});
 const translate=text=>translator.translate(text);
 const note=await translate(source.note);
 const translation=ex[2]||await translate(source.translation);
 const parts=[];
 for(const segment of source.segments)parts.push(await translate(segment));
 const tense=source.tense&&await translate(source.tense);
 ex[2]=translation;
 ex[3].forEach((piece,i)=>piece[1]=parts[i]);
 if(tense)ex[4]=tense;
 source.auto=note;
}
function explainLocalized(a,ex,host,{el,button,jp,sentence}){
 const view=el('div','localized'),source=sourceText.get(ex);
 host.append(view);
 function draw(){
  view.replaceChildren(sentence(a,ex[0],'sentence'),jp('p','reading',ex[1]));
  if(ex[2])view.append(el('p','',ex[2]));
  if(source.auto)view.append(el('h3','',bilingual('On-device translation','设备端翻译')),el('p','',source.auto));
  if(typeof ex[4]==='string'){
   const box=el('aside','tenseNote');
   box.append(el('h3','',L10n('Tempo e aspecto')),el('p','',ex[4]));view.append(box);
  }
  const full=!!ex[3][0][1],parts=el('div',full?'':'langParts');
  view.append(el('h3','',full?L10n('Trecho por trecho'):bilingual('Tap a phrase to look it up','点击片段查词')),parts);
  for(const [piece,desc] of ex[3]){
   const word=button(piece,()=>window.bunpo.lookup(piece.replace(/[。、！？「」『』]/g,''),ex),'piece');
   word.lang='ja';word.title=L10n('Consultar no dicionário');
   if(full){const row=el('div','line');row.append(word,el('span','',desc));parts.append(row)}
   else parts.append(word);
  }
  if(full)return;
  const offer=el('details','langNote'),link=el('a','',bilingual('Open in Google Translate ↗','在谷歌翻译中查看 ↗'));
  const lines=[source.note,ex[0],source.translation,source.tense,...ex[3].map(([part],i)=>part+' — '+source.segments[i])];
  const url=new URL('https://translate.google.com/');
  url.search=new URLSearchParams({sl:'pt',tl:bilingual('en','zh-CN'),text:lines.filter(Boolean).join('\n\n'),op:'translate'});
  link.href=url.href;link.target='_blank';link.rel='noopener noreferrer';
  const hint=el('p','',bilingual('The extended notes are in Portuguese. Opening the link sends only this published example and its notes to Google.','补充解析的原文为葡萄牙语。点击链接只会将此公开例句与解析发送给谷歌。'));
  offer.append(el('summary','',ex[2]?bilingual('Extended analysis','补充解析'):bilingual('Translate this example and its notes','翻译例句与解析')),hint,link);
  offer.open=!ex[2];view.append(offer);
  if(!('Translator' in window))return;
  const start=button(bilingual('Translate on device','在设备上翻译'),async()=>{
   offer.open=true;start.disabled=true;start.textContent=bilingual('Preparing translation…','正在准备翻译…');
   try{await translateExample(ex);draw()}
   catch{start.remove();hint.prepend(bilingual('On-device translation unavailable. ','本设备暂无法翻译。'))}
  });
  if(localTranslator){offer.insertBefore(start,link);start.click()}
  else Translator.availability({sourceLanguage:'pt',targetLanguage:bilingual('en','zh-Hans')}).then(state=>{
   if(state==='unavailable'||!view.isConnected)return;
   offer.insertBefore(start,link);
   if(state==='available')start.click();
   else hint.prepend(bilingual('On-device translation may download a language pack. ','设备端翻译可能需要下载语言包。'));
  }).catch(()=>{});
 }
 draw();
}
