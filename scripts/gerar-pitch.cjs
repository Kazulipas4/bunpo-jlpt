"use strict";
// Usage: node scripts/gerar-pitch.cjs /path/to/kanjium/accents.txt
const fs=require('node:fs'),path=require('node:path');
const input=process.argv[2];
if(!input)throw Error('Informe o arquivo accents.txt do Kanjium.');
const output=path.resolve(__dirname,'../dados/pitch');
const shards=Array.from({length:16},()=>[]);
const hira=s=>s.normalize('NFKC').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
for(const line of fs.readFileSync(input,'utf8').split('\n')){
 let [w,r,a]=line.split('\t');
 if(!w||!a||!/^\d+(,\d+)*$/.test(a))continue;
 w=w.normalize('NFKC');r=hira(r||w);
 if(!/^[ぁ-ゖー]+$/.test(r))continue;
 const n=[...r].filter(c=>!/[ぁぃぅぇぉゃゅょゎゕゖ]/.test(c)).length;
 const accents=[...new Set(a.split(',').map(Number))].filter(x=>x<=n);
 if(accents.length)shards[w.codePointAt(0)%16].push([w,r,accents.join(',')].join('\t'));
}
fs.mkdirSync(output,{recursive:true});
shards.forEach((rows,i)=>fs.writeFileSync(path.join(output,i.toString(16)+'.tsv'),rows.join('\n')+'\n'));
