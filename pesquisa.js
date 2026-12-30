"use strict";
// Shared by the lesson library, the dictionary worker and the kanji index.
const jpSearch=(()=>{
 const hira=s=>s.normalize('NFKC').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
 const plain=s=>s.normalize('NFKC').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().replace(/\s+/g,' ');
 const key=s=>plain(hira(s)).normalize('NFC').replace(/[〜~・\s（()）.\-]/g,'');
 const syllables=new Map();
 for(const [stem,line] of Object.entries({'':'あいうえお',k:'かきくけこ',g:'がぎぐげご',s:'さしすせそ',z:'ざじずぜぞ',t:'たちつてと',d:'だぢづでど',n:'なにぬねの',h:'はひふへほ',b:'ばびぶべぼ',p:'ぱぴぷぺぽ',m:'まみむめも',r:'らりるれろ',y:'や-ゆ-よ',w:'わ---を',f:'ふぁ ふぃ ふ ふぇ ふぉ'})){
  const row=line.includes(' ')?line.split(' '):[...line];
  row.forEach((k,i)=>{if(k!=='-')syllables.set(stem+'aiueo'[i],k)});
 }
 for(const [s,k] of Object.entries({shi:'し',chi:'ち',tsu:'つ',ji:'じ',she:'しぇ',che:'ちぇ',je:'じぇ',wi:'うぃ',we:'うぇ',vu:'ゔ'}))syllables.set(s,k);
 for(const [s,k] of Object.entries({ky:'き',gy:'ぎ',sh:'し',sy:'し',j:'じ',jy:'じ',zy:'じ',ch:'ち',ty:'ち',ny:'に',hy:'ひ',by:'び',py:'ぴ',my:'み',ry:'り'}))
  for(const [i,v] of [...'auo'].entries())syllables.set(s+v,k+'ゃゅょ'[i]);
 function reading(value){
  let s=value.normalize('NFKC').toLowerCase().trim().replace(/[ōô]/g,'ou').replace(/[ūû]/g,'uu').replace(/ā/g,'aa').replace(/ī/g,'ii').replace(/ē/g,'ee').replace(/[\s-]/g,'').replace(/’/g,"'");
  if(!/^[a-z']+$/.test(s))return '';
  let result='';
  while(s){
   if(/^n(?![aiueoy])/.test(s)){result+='ん';s=s.slice(s[1]==="'"?2:1);continue}
   if(/^([bcdfghjkmprstz])\1|^tch/.test(s)){result+='っ';s=s.slice(1);continue}
   let unit;
   for(const size of [3,2,1]){
    const k=s.slice(0,size);
    if(syllables.has(k)){unit=k;break}
   }
   if(!unit)return '';
   result+=syllables.get(unit);s=s.slice(unit.length);
  }
  return result;
 }
 return {hira,plain,key,reading};
})();
