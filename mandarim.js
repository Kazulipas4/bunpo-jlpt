"use strict";
// Original beginner lessons. Each segment contains hanzi, pinyin and three glosses.
const mandarinLessons=[
 ['Saudações','Greetings','问候',[
  ['你','nǐ','você','you','你'],['好','hǎo','bem','well','好']
 ],['Olá.','Hello.','你好。']],
 ['Apresentação','Introductions','自我介绍',[
  ['我','wǒ','eu','I','我'],['叫','jiào','chamo-me','am called','叫'],['李明','Lǐ Míng','Li Ming (nome)','Li Ming (name)','李明（人名）']
 ],['Meu nome é Li Ming.','My name is Li Ming.','我叫李明。']],
 ['Perguntas com 吗','Questions with 吗','用吗提问',[
  ['你','nǐ','você','you','你'],['是','shì','é','are','是'],['学生','xuésheng','estudante','student','学生'],['吗','ma','partícula de pergunta','question particle','疑问助词']
 ],['Você é estudante?','Are you a student?','你是学生吗？']],
 ['Negação com 不','Negation with 不','用不否定',[
  ['我','wǒ','eu','I','我'],['不','bù','não','do not','不'],['喝','hē','beber','drink','喝'],['咖啡','kāfēi','café','coffee','咖啡']
 ],['Eu não bebo café.','I don’t drink coffee.','我不喝咖啡。']],
 ['Posse com 的','Possession with 的','用的表示所属',[
  ['这','zhè','isto','this','这'],['是','shì','é','is','是'],['我','wǒ','eu','I','我'],['的','de','marca de posse','possessive marker','结构助词'],['书','shū','livro','book','书']
 ],['Este é meu livro.','This is my book.','这是我的书。']],
 ['Números e classificadores','Numbers and classifiers','数字与量词',[
  ['我','wǒ','eu','I','我'],['有','yǒu','tenho','have','有'],['两','liǎng','dois','two','两'],['本','běn','classificador de livros','book classifier','书籍量词'],['书','shū','livros','books','书']
 ],['Tenho dois livros.','I have two books.','我有两本书。']],
 ['Localização','Location','位置',[
  ['书','shū','livro','book','书'],['在','zài','está em','is at','在'],['桌子','zhuōzi','mesa','table','桌子'],['上','shàng','em cima','on top','上']
 ],['O livro está em cima da mesa.','The book is on the table.','书在桌子上。']],
 ['Tempo e rotina','Time and routines','时间与日常',[
  ['我','wǒ','eu','I','我'],['每天','měitiān','todos os dias','every day','每天'],['学习','xuéxí','estudo','study','学习'],['中文','Zhōngwén','chinês','Chinese','中文']
 ],['Estudo chinês todos os dias.','I study Chinese every day.','我每天学习中文。']],
 ['Gostos','Likes','喜好',[
  ['她','tā','ela','she','她'],['喜欢','xǐhuan','gosta de','likes','喜欢'],['听','tīng','ouvir','listen to','听'],['音乐','yīnyuè','música','music','音乐']
 ],['Ela gosta de ouvir música.','She likes listening to music.','她喜欢听音乐。']],
 ['Perguntar onde','Asking where','询问地点',[
  ['图书馆','túshūguǎn','biblioteca','library','图书馆'],['在','zài','fica em','is at','在'],['哪儿','nǎr','onde','where','哪儿']
 ],['Onde fica a biblioteca?','Where is the library?','图书馆在哪儿？']],
 ['Ação concluída','Completed actions','动作完成',[
  ['我','wǒ','eu','I','我'],['吃','chī','comer','eat','吃'],['了','le','marca de conclusão','completion marker','动态助词'],['米饭','mǐfàn','arroz cozido','cooked rice','米饭']
 ],['Comi arroz.','I ate rice.','我吃了米饭。']],
 ['Convites','Invitations','邀请',[
  ['我们','wǒmen','nós','we','我们'],['一起','yìqǐ','juntos','together','一起'],['去','qù','ir','go','去'],['吧','ba','partícula de sugestão','suggestion particle','语气助词']
 ],['Vamos juntos.','Let’s go together.','我们一起去吧。']]
];
const mandarinNotes=[
 ['你好 é uma saudação. Em dois terceiros tons seguidos, o primeiro costuma soar como um segundo tom.','你好 is a greeting. Before another third tone, the first usually sounds like a second tone.','你好是问候语。两个三声相连时，第一个通常读得像二声。'],
 ['叫 apresenta o nome da pessoa. Em mandarim, o sobrenome costuma vir primeiro.','叫 introduces a name. The family name usually comes first in Mandarin.','叫用来介绍名字。中文姓名通常姓在前。'],
 ['吗 no fim transforma a afirmação em pergunta de sim ou não.','Final 吗 turns a statement into a yes-or-no question.','句末的吗把陈述句变成是非问句。'],
 ['不 vem antes do verbo. Antes de um quarto tom, costuma ser pronunciado bú.','不 comes before the verb. Before a fourth tone it is usually pronounced bú.','不放在动词前。第四声前通常读 bú。'],
 ['我 + 的 indica posse. Com familiares, 的 pode ser omitido em muitos contextos.','我 + 的 shows possession. 的 can often be omitted with family members.','我加的表示所属。亲属称谓前的常可省略。'],
 ['Entre o número e o substantivo, 本 classifica livros. 两 é comum antes de classificadores.','本 is a classifier for books, between number and noun. 两 is common before classifiers.','本是书籍量词，放在数字和名词之间。量词前常用两。'],
 ['在 introduz o lugar. 上 especifica a posição em relação à mesa.','在 introduces the location. 上 specifies the position relative to the table.','在引出地点，上说明相对于桌子的位置。'],
 ['每天 costuma vir antes do verbo e indica frequência diária.','每天 usually comes before the verb and indicates daily frequency.','每天通常放在动词前，表示每天发生。'],
 ['喜欢 pode ser seguido de um verbo e seu objeto, como 听音乐.','喜欢 can be followed by a verb and its object, as in 听音乐.','喜欢后面可以接动词和宾语，如听音乐。'],
 ['哪儿 ocupa a posição do lugar desconhecido. Também se usa 哪里.','哪儿 occupies the position of the unknown place. 哪里 is another common form.','哪儿放在未知地点的位置，也可以说哪里。'],
 ['了 depois do verbo pode marcar uma ação concluída. Seu uso depende do contexto.','了 after a verb can mark a completed action. Its use depends on context.','动词后的了可以表示动作完成，具体用法取决于语境。'],
 ['吧 suaviza uma sugestão. 一 em 一起 costuma soar como segundo tom antes do terceiro.','吧 softens a suggestion. 一 in 一起 usually sounds like a second tone before the third tone.','吧让建议更委婉。一起中的一在三声前通常读二声。']
];
function mountMandarin(studio){
 const {el,button}=window.bunpo;
 const tr=(a,b,c)=>uiLang==='pt'?a:uiLang==='en'?b:c,idx=uiLang==='pt'?0:uiLang==='en'?1:2;
 const key='bunpo.mandarin.v1';
 let completed=new Set(),selected=-1;
 try{const data=JSON.parse(profiles.getItem(key)||'[]');if(Array.isArray(data))completed=new Set(data.filter(n=>Number.isInteger(n)&&n>=0&&n<mandarinLessons.length))}catch{}
 const box=(cls,...children)=>{const n=el('div',cls);n.append(...children);return n};
 const han=(tag,cls,s)=>{const n=el(tag,cls,s);n.lang='zh-Hans';return n};
 const save=()=>{try{profiles.setItem(key,JSON.stringify([...completed]))}catch{window.bunpo.toast(tr('Não foi possível salvar.','Could not save.','保存失败。'))}};
 function speak(text){
  const synth=window.speechSynthesis,voice=synth?.getVoices().find(v=>v.localService&&/^zh[-_]?(CN|Hans)/i.test(v.lang));
  if(!voice){window.bunpo.toast(tr('Voz local de mandarim indisponível neste navegador.','A local Mandarin voice is unavailable in this browser.','此浏览器没有可用的本地普通话语音。'));return}
  synth.cancel();const u=new SpeechSynthesisUtterance(text);u.voice=voice;u.lang=voice.lang;u.rate=.8;synth.speak(u);
 }
 const toneData=[['mā','妈'],['má','麻'],['mǎ','马'],['mà','骂'],['ma','吗']];
 const toneNotes=[
  ['Alto e nivelado','High and level','高平'],['Ascendente','Rising','上升'],['Baixo, com subida possível','Low, often rising at the end','低，末尾可上升'],['Descendente','Falling','下降'],['Neutro e breve','Neutral and short','轻声短促']
 ];
 function tones(){
  const cards=box('mnTones');
  toneData.forEach(([p,h],i)=>{
   const b=button('',()=>speak(h),'mnTone');
   b.append(han('strong','',h),el('b','',p),el('small','',toneNotes[i][idx]));
   cards.append(b);
  });
  return box('mnPanel',el('h2','',tr('Os tons do mandarim','Mandarin tones','普通话声调')),
   el('p','muted',tr('Compare a altura da voz em mā, má, mǎ, mà e ma. Toque em um cartão para ouvir a voz local, quando disponível.','Compare the pitch in mā, má, mǎ, mà and ma. Select a card to hear a local voice when available.','比较 mā、má、mǎ、mà 和 ma 的声调。选择卡片可播放可用的本地语音。')),cards);
 }
 function home(){
  selected=-1;studio.replaceChildren();
  const progress=el('progress');progress.max=mandarinLessons.length;progress.value=completed.size;
  studio.append(box('mnPanel',el('h2','',tr('Trilha inicial','Beginner course','入门课程')),
   el('p','muted',completed.size+' / '+mandarinLessons.length+' '+tr('lições concluídas','lessons completed','课已完成')),progress));
  studio.append(tones());
  const grid=box('mnGrid');
  mandarinLessons.forEach((l,i)=>{
   const b=button('',()=>lesson(i),'mnLesson');
   b.append(el('small','',tr('Lição','Lesson','课程')+' '+String(i+1).padStart(2,'0')+(completed.has(i)?' ✓':'')),
    el('strong','',l[idx]),han('span','',l[2]));
   grid.append(b);
  });
  studio.append(grid);
 }
 function lesson(i){
  selected=i;const [pt,en,zh,segments,translation]=mandarinLessons[i];
  const phrase=segments.map(s=>s[0]).join('')+(i===2||i===9?'？':'。');
  const pinyin=segments.map(s=>s[1]).join(' ');
  const details=box('mnSegments');
  for(const s of segments)details.append(box('mnSegment',han('strong','',s[0]),el('span','',s[1]),el('small','',s[idx+2])));
  const panel=box('mnPanel',button(tr('Todas as lições','All lessons','全部课程'),home),
   el('h2','',mandarinLessons[i][idx]),han('p','mnPhrase',phrase),el('p','mnPinyin',pinyin),
   el('p','',translation[idx]),button(tr('Ouvir pronúncia','Play pronunciation','听发音'),()=>speak(phrase)),
   el('h3','',tr('Análise da frase','Sentence breakdown','句子分析')),details,el('p','muted',mandarinNotes[i][idx]));
  const quiz=box('mnPanel',el('h3','',tr('Verifique sua compreensão','Check your understanding','检查理解')),
   el('p','',tr('Qual é a tradução da frase?','What does the sentence mean?','这句话是什么意思？')));
  const options=[i,(i+3)%mandarinLessons.length,(i+7)%mandarinLessons.length].sort((a,b)=>((a*7+5)%13)-((b*7+5)%13));
  const feedback=el('p','muted');feedback.setAttribute('role','status');
  const choices=box('mnChoices');
  const next=button(tr('Próxima lição','Next lesson','下一课'),()=>i+1<mandarinLessons.length?lesson(i+1):home(),'btn primary');
  next.hidden=true;
  for(const n of options)choices.append(button(mandarinLessons[n][4][idx],()=>{
   if(n!==i){feedback.textContent=tr('Tente outra resposta.','Try another answer.','请再试一次。');return}
   completed.add(i);save();feedback.textContent=tr('Correto! Lição concluída.','Correct! Lesson completed.','正确！本课已完成。');
   for(const b of choices.children)b.disabled=true;next.hidden=false;
  }));
  quiz.append(choices,feedback,next);studio.replaceChildren(panel,quiz);
 }
 home();return ()=>window.speechSynthesis?.cancel();
}
