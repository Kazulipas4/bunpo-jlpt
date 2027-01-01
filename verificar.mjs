import {readFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
const root=new URL('./',import.meta.url);
const read=file=>readFileSync(new URL(file,root),'utf8');
const data=JSON.parse(read('aulas.js').replace(/^const aulas = /,'').replace(/;\s*$/,''));
const clean=s=>s.replace(/[、。？！「」『』…・！？，\s]/g,'');
const ids=new Set(),terms=new Set(),examples=new Set(),counts={};
let parts=0, annotated=0;
const extra={};
for(const l of '5432'){
 const raw=read('frases-n'+l+'.js');
 assert(raw.startsWith('const extras'+l+' = '));
 const set=JSON.parse(raw.split(' = ').slice(1).join(' = ').replace(/;\s*$/,''));
 for(const [k,v] of Object.entries(set)){
  assert.equal(k[1],l);
  assert.equal(v.length,2,k);
  assert(v.every(e=>e.length===5&&e[4]?.trim().length>=24&&e[3].length>=3),k);
  assert(v[0][0].length>=v[1][0].length&&v[0][0].length>=15,k+' '+v[0][0]);
  extra[k]=v;
 }
}
assert.equal(Object.keys(extra).length,data.length);
for(const lesson of data){
 const {id,level,term,romaji,meaning,pattern,note}=lesson;
 assert.ok([id,level,term,romaji,meaning,pattern,note].every(s=>s?.trim()),term);
 assert.match(id,/^n[2-5]-\d+$/);assert.equal(id[1],level);
 assert(!ids.has(id)&&!terms.has(term),term);
 ids.add(id);terms.add(term);counts[level]=(counts[level]||0)+1;
 assert(lesson.examples.length>0);
 assert(extra[id],id);
 assert(extra[id][0][0].length>lesson.examples[0][0].length,id);
 lesson.examples.push(...extra[id]);
 annotated+=extra[id].length;
 for(const [jp,kana,pt,chunks] of lesson.examples){
  assert(jp&&kana&&pt&&chunks.length>=3,term);
  assert(!examples.has(jp),jp);examples.add(jp);
  assert(!/\p{Script=Han}/u.test(kana),kana);
  assert(chunks.every(c=>c.length===2&&c.every(s=>s.trim())),jp);
  assert.equal(clean(chunks.map(c=>c[0]).join('')),clean(jp));
  parts+=chunks.length;
 }
}
for(const l of '5432')assert(counts[l]>0);
const html=read('index.html');
const daily=JSON.parse(read('cotidiano.js').replace(/^const cotidiano = /,'').replace(/;\s*$/,''));
assert(html.indexOf('src="cotidiano.js')>=0 && html.indexOf('src="cotidiano.js')<html.indexOf('src="app.js'));
const covered=new Map(),pairs=new Set(),dailyCounts={};
for(const [topics,a,b] of daily){
 assert(topics.length && new Set(topics).size===topics.length);
 const level=topics[0][1];
 dailyCounts[level]=(dailyCounts[level]||0)+1;
 for(const id of topics){
  assert(ids.has(id) && id[1]===level,id);
  covered.set(id,(covered.get(id)||0)+1);
 }
 for(const line of [a,b]){
  assert(line.length===3 && line.every(s=>s.trim()&&!/[{}\[\]|]/.test(s)),line.join(' '));
  assert(/^[ぁ-んー。！？、…「」・〜]+$/u.test(line[1]),line[1]);
 }
 const key=clean(a[0])+'|'+clean(b[0]);
 assert(!pairs.has(key),key);pairs.add(key);
}
for(const id of ids)assert(covered.get(id)>=2,id);
for(const [level,min] of Object.entries({5:500,4:160,3:160,2:180}))assert(dailyCounts[level]>=min);
console.log('Dia a dia',dailyCounts,covered.size,'aulas');
for(const [,link] of html.matchAll(/(?:src|href)="([^"]+)"/g)){
 if(!link.startsWith('#')&&link!=='./') assert(readFileSync(new URL(link.split('?')[0],root)).length>0);
}
console.log({counts,lessons:ids.size,examples:examples.size,annotated,parts});

import {gunzipSync} from 'node:zlib';
const dictionary=JSON.parse(read('dados/lexico.json'));
const names=new Set(),readings=new Set();
for(const part of dictionary.files){
 const rows=JSON.parse(gunzipSync(readFileSync(new URL('dados/'+part,root))));
 for(const [word,kana,cls,rank,pt] of rows){
  assert(word.trim()&&pt.trim()&&typeof kana==='string'&&typeof cls==='string'&&Number.isFinite(rank));
  names.add(word);readings.add(word+'|'+kana);
 }
}
assert.equal(names.size,dictionary.headwords);
assert.equal(readings.size,dictionary.entries);
const paths=JSON.parse(read('dados/kanji.json'));
assert.equal(paths['日'].length,4);
for(const [kanji,strokes] of Object.entries(paths)){
 assert(strokes.length&&strokes.every(p=>/^[Mm]/.test(p)),kanji);
}
console.log({grafias:names.size,pares:readings.size,kanji:Object.keys(paths).length});

assert(!read('app.js').includes('.showModal('),'A camada modal impede o uso do Yomitan');
assert(html.includes('id="shade"'));

const chapters=JSON.parse(read('japao.js').split('const historia = ')[1].replace(/;\s*$/,''));
assert.equal(chapters.length,14);
let count=0;
for(const [period,chapter,jp,lines,phrase,note,source,link] of chapters){
 assert([period,chapter,jp,phrase,note,source].every(x=>x.trim()));
 assert.equal(new URL(link).protocol,'https:');
 assert(lines.length>=4);
 for(const [text,reading,translation] of lines){
  assert(text&&translation&&reading,chapter);
  assert.match(reading,/^[ぁ-ゖー「」『』、。・？]+$/u);
  assert.equal(text.replace(/[^。、？]/g,''),reading.replace(/[^。、？]/g,''));
  assert(!examples.has(text),text);examples.add(text);count++;
 }
}
const sets=JSON.parse(read('escrita.js').split('const colecoes=')[1].split(';')[0]);
const featured=new Set();
for(const [, ...items] of sets)for(const item of items){
 const [c,word,reading,meaning]=item.split(' ');
 assert(paths[c]&&word.includes(c)&&reading&&meaning,c);assert(!featured.has(c));featured.add(c);
}
assert(!html.includes('id="brasil"')&&html.includes('id="japao"'));
console.log({capitulos:chapters.length,frases:count,colecoes:sets.length,kanjis:featured.size});

const kanaData=JSON.parse(read('kana.js').split('const kanaTable=')[1].split(';')[0]);
const kanaPaths=JSON.parse(read('dados/kana.json'));
assert(html.includes('id="kanaTab"')&&html.includes("media-src 'self'"));
assert.equal(kanaData.length,104);
for(const i of [0,1])assert.equal(new Set(kanaData.map(x=>x[i])).size,104);
assert.equal(new Set(kanaData.map(x=>x[3])).size,104);
for(const [i,[h,k,romaji,audio,word,pt]] of kanaData.entries()){
 assert.equal(h.length,i<71?1:2);
 assert.equal(k,[...h].map(ch=>String.fromCharCode(ch.charCodeAt(0)+96)).join(''));
 assert(word.includes(h)||word.includes(k),word);
 assert(pt&&romaji);
 assert.match(audio,/^[a-z]+$/);
 const mp3=readFileSync(new URL('audio/'+audio+'.mp3',root));
 assert(mp3.length>4000&&(mp3.toString('ascii',0,3)==='ID3'||mp3[0]===255),audio);
 for(const c of h+k)assert(kanaPaths[c]?.length,c);
}
for(const [c,lines] of Object.entries(kanaPaths)){
 assert(lines.length&&lines.every(d=>/^[Mm][MmLlCcQqSsHhVvZzAaTt0-9.,+\s-]+$/.test(d)),c);
}
console.log({formas:kanaData.length*2,audios:kanaData.length,modelosKana:Object.keys(kanaPaths).length});

const localeData=read('languages.js');
function catalog(name){
 const part=localeData.split('const '+name+'=')[1].split(';\n')[0];
 return JSON.parse(part);
}
const localUI=catalog('interfaceText'),translations=catalog('lessonsByLanguage');
const detailed=catalog('detailedLessons'),usage=catalog('usageNotes');
const checkPair=v=>assert(v?.length===2&&v.every(x=>typeof x==='string'&&x.trim()),JSON.stringify(v));
assert.equal(Object.keys(translations).length,ids.size);
assert.equal(Object.keys(usage).length+Object.keys(detailed).length,ids.size);
let localized=0;
for(const {id,examples} of data){
 const tr=translations[id],parts=detailed[id];
 assert(tr?.length===6&&tr.every(x=>typeof x==='string'&&x.trim()),id);
 checkPair(parts?.slice(0,2)||usage[id]);
 if(!parts){localized++;continue}
 assert.equal(parts.length,examples.length+2,id);
 examples.forEach((ex,i)=>{
  const row=parts[2+i];
  checkPair(row.slice(0,2));
  if(ex.length>4)checkPair(row.slice(4,6));
  for(const lang of [2,3])assert(row[lang]?.length===ex[3].length&&row[lang].every(x=>x.trim()),id);
  localized++;
 });
}
for(const pair of Object.values(localUI))checkPair(pair);
for(const entry of kanaData)checkPair(localUI[entry[5]]);
for(const [date,name,,lines,,note,source] of chapters)
 for(const key of [date,name,note,source,...lines.map(line=>line[2])])checkPair(localUI[key]);
for(const group of sets){
 checkPair(localUI[group[0]]);
 for(const entry of group.slice(1))checkPair(localUI[entry.split(' ').slice(3).join(' ')]);
}
for(const lang of ['en','zh']){
 const meta=JSON.parse(read('dados/lexico-'+lang+'.json')),words=new Set();
 let total=0;
 for(const file of meta.files){
  assert(file.startsWith(lang+'-'));
  for(const [word,kana,pos,rank,gloss] of JSON.parse(gunzipSync(readFileSync(new URL('dados/'+file,root))))){
   assert(word.trim()&&gloss.trim()&&typeof kana==='string'&&typeof pos==='string'&&Number.isFinite(rank));
   total++;words.add(word);
  }
 }
 assert.equal(total,meta.entries);
 assert.equal(words.size,meta.headwords);
 console.log({lang,words:words.size,entries:total,localized,lessons:ids.size});
}

const kanjis=JSON.parse(read('dados/jlpt.json'));
const totals={}, chars=Object.keys(kanjis);
let wordsInUse=0;
for(const [c,[level,n,pt,en,zh,on,kun,words]] of Object.entries(kanjis)){
 assert(/^[\p{Script=Han}]$/u.test(c)&&[2,3,4,5].includes(level),c);
 assert.equal(paths[c]?.length,n,c);
 assert(paths[c].every(path=>/^[Mm][MmLlCcQqSsHhVvZzAaTt0-9., +\-]+$/.test(path)),c);
 assert([pt,en,zh].every(x=>x.trim())&&(on.length||kun.length),c);
 assert(words.length>=2&&words.every(w=>w.length===5&&w[0].includes(c)&&w.every(x=>x.trim())),c);
 totals[level]=(totals[level]||0)+1;wordsInUse+=words.length;
}
assert.equal(chars.length,986);
console.log({kanjis:chars.length,totals,wordsInUse});

// Run the actual search code with local files in place of network requests.
import {createContext,runInContext} from 'node:vm';
const localFetch=async path=>new Response(readFileSync(new URL(path,root)));
const catalogContext=createContext({uiLang:'pt',window:{bunpo:{}},document:{getElementById:()=>({})},fetch:localFetch});
runInContext(read('pesquisa.js'),catalogContext);
const kanjiCatalog=runInContext(read('kanjis.js')+'\nkanjiLibrary',catalogContext);
await kanjiCatalog.load();
for(const [query,c] of [['agua','水'],['みず','水'],['mizu','水'],['escola','校'],['N5 水','水'],['食べる','食']]){
 assert.equal(kanjiCatalog.matches(query)[0]?.c,c,query);
}
for(const level of [2,3,4,5])assert.equal(kanjiCatalog.matches('',level).length,totals[level]);
async function verifyWorker(lang,samples){
 const ctx=createContext({URL,Blob,Response,DecompressionStream,Uint8Array,fetch:localFetch,
  self:{location:{href:'https://example.test/busca.js?lang='+lang}},onmessage:null,postMessage:r=>{ctx.result=r}});
 ctx.importScripts=file=>runInContext(read(file.split('?')[0]),ctx);
 await runInContext(read('busca.js'),ctx);
 for(const [text,expected] of [...samples,['neko','猫'],['tabemashita','食べる'],['食べました','食べる'],['ｶﾞｯｺｳ','学校']]){
  ctx.onmessage({data:{text,id:1,limit:5}});
  assert.equal(ctx.result.loaded,ctx.result.total);
  assert.equal(ctx.result.rows[0]?.[0],expected,lang+' '+text);
 }
}
await verifyWorker('pt',[['agua','水'],['gato','猫']]);
await verifyWorker('en',[['water','水'],['eat','食べる']]);
await verifyWorker('zh',[['朋友','友達']]);
console.log('Buscas OK');

// Invitation and result hashes must reproduce the same round across browsers.
const duelContext=createContext({aulas:data});
runInContext(read('languages.js'),duelContext);
const duel=runInContext(read('duelo.js')+'\nduelEngine',duelContext);
const entries=await kanjiCatalog.load();
for(const level of [5,4,3,2])for(const mode of 'mkwrg')for(const count of [5,10,20]){
 const game={seed:'ae0025af',level,mode,count};
 const rounds=duel.make(game,entries);
 assert.equal(new Set(rounds.map(r=>r.q.prompt)).size,count);
 if(mode==='m')assert.equal(new Set(rounds.map(r=>r.kind)).size,4);
 for(const r of rounds){
  for(const i of [0,1,2])assert.equal(new Set(r.choices.map(x=>x.answers[i])).size,4);
  assert.equal(r.choices[r.right],r.q);
 }
 const first=rounds.map(r=>r.right).join(''),second=rounds.map(r=>(r.right+1)%4).join('');
 const invite=duel.parse(duel.encode({...game,first}));
 const guest=duel.make(invite,entries);
 assert.deepEqual(guest,rounds);
 assert.equal(duel.points(guest,invite.first),count);
 const result=duel.parse(duel.encode({...invite,second}));
 assert.equal(duel.points(guest,result.second),0);
 assert.equal(duel.encode(result),duel.encode({...game,first,second}));
}
for(const x of ['#duelo/1.1k5.00000000','#duelo/1.5m100.00000000','#duelo/1.5m5.00000000.0000','#duelo/1.5m5.00000000.11114','#duelo/1.5m5.00000000.00000.00000.x'])assert.equal(duel.parse(x),null);
console.log('60 formatos de duelo OK');

// Exercise optional accounts with a throwaway, memory-only store.
import {webcrypto} from 'node:crypto';
const memory=new Map();
const browser=createContext({crypto:webcrypto,TextEncoder,TextDecoder,btoa,atob,navigator:{},
 localStorage:{getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)}});
const accounts=runInContext(read('perfil.js')+'\nprofiles',browser);
duelContext.profiles=accounts;
const namedGame={level:3,mode:'w',count:5,seed:'f0000001',first:'01320',second:'02103',host:'山田 太郎',guest:'はるか'};
assert.equal(duel.parse(duel.encode({...namedGame,second:'',guest:''})).host,namedGame.host);
assert.equal(duel.parse(duel.encode({...namedGame,host:'',guest:'花子'})).guest,'花子');
assert.equal(duel.parse(duel.encode({...namedGame,host:'<script>'})),null);
assert.equal(duel.parse(duel.encode(namedGame)).guest,namedGame.guest);
assert.equal(duel.parse(duel.encode(namedGame)).host,namedGame.host);
assert.equal(duel.parse(duel.encode(namedGame)+'~other'),null);
assert.equal(duel.parse('#duelo/1.5m5.aa0025af~%ZZ~'),null);
const pwd=webcrypto.randomUUID(),personal={name:'サクラ',bio:'夢と希望',level:'3',photo:''};
accounts.setItem('bunpo.recent','n5-1');
await accounts.create('user_1',pwd,personal,true);
assert.equal(accounts.getItem('bunpo.recent'),'n5-1');
accounts.setItem('bunpo.recent','n4-3');
await accounts.update({...personal,name:'さくら'});
const backup=await accounts.backup();
assert(!backup.includes('さくら')&&!backup.includes(pwd)&&!backup.includes('n4-3'));
await accounts.logout();
assert.equal(accounts.getItem('bunpo.recent'),'n5-1');
await assert.rejects(accounts.login('user_1','wrong password'));
await assert.rejects(accounts.create('user_1',pwd,personal));
await accounts.create('user_2',pwd,personal);
assert.equal(accounts.getItem('bunpo.recent'),null);
await accounts.logout();
await accounts.login('user_1',pwd);
assert.equal(accounts.current.name,'さくら');
assert.equal(accounts.getItem('bunpo.recent'),'n4-3');
await accounts.logout();
memory.clear();
const tamper=JSON.parse(backup);tamper.iv=btoa('twelve-bytes');
await assert.rejects(accounts.login('user_1',pwd,JSON.stringify(tamper)));
await accounts.login('user_1',pwd,backup);
assert.equal(accounts.getItem('bunpo.recent'),'n4-3');
await accounts.logout();
console.log('Perfis, separação de progresso e cópia protegida OK');

const liveContext=createContext({crypto:webcrypto,TextEncoder,TextDecoder});
const live=runInContext(read('vivo.js')+'\nliveRoom',liveContext);
const levelOf=new Map(entries.map(e=>[e.c,e.level]));
for(const level of [5,4,3,2])for(const mode of 'rkwmg')for(const seconds of [5,10,15,30]){
 const room=live.parse(live.make({mode,level,seconds,count:20}));
 assert.equal(room.seconds,seconds);assert.equal(room.mode,mode);assert.equal(room.level,level);
 const batch=duel.make(room,entries);
 assert.equal(batch.length,20);
 assert.equal(duel.points(batch,'4'.repeat(20)),0);
 for(const round of batch)if(['w','r'].includes(round.kind)){
  for(const choice of round.choices)for(const c of choice.prompt)if(/[一-龯]/u.test(c))assert(levelOf.get(c)>=level);
 }
}
assert.equal(live.parse('#duelo/live.5r20.99.invalid'),null);
console.log('80 combinações de nível, categoria e tempo ao vivo OK');

await accounts.login('user_1',pwd);
await assert.rejects(accounts.deleteAccount('wrong password'));
assert.equal(accounts.current.name,'さくら');
await accounts.deleteAccount(pwd);
assert.equal(accounts.current,null);
await assert.rejects(accounts.login('user_1',pwd));
console.log('Exclusão autenticada de perfil local OK');
