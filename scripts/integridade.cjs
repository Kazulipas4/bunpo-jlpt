"use strict";
// Run after changing a script or stylesheet: node scripts/integridade.cjs
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const root=path.resolve(__dirname,'..');
const index=path.join(root,'index.html');
const original=fs.readFileSync(index,'utf8');
const hashes=[];
function digest(name){
 if(!/^[a-zA-Z0-9_-]+\.(js|css)$/.test(name))throw Error('Asset inválido: '+name);
 return 'sha256-'+createHash('sha256').update(fs.readFileSync(path.join(root,name))).digest('base64');
}
let html=original.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,tag=>{
 const src=/\bsrc="([^"]+)"/.exec(tag);
 if(!src)throw Error('Scripts inline não são permitidos.');
 const name=src[1].split('?')[0],hash=digest(name);
 if(!name.endsWith('.js'))throw Error('Script inválido: '+name);
 hashes.push("'"+hash+"'");
 return tag.replace(/\s+integrity="[^"]*"/g,'').replace(/<script\b/,'<script integrity="'+hash+'"');
});
html=html.replace(/<link\b[^>]*>/gi,tag=>{
 if(!/\brel="stylesheet"/i.test(tag))return tag;
 const href=/\bhref="([^"]+)"/.exec(tag);
 if(!href)throw Error('Folha de estilo sem href.');
 const name=href[1].split('?')[0],hash=digest(name);
 if(!name.endsWith('.css'))throw Error('Folha de estilo inválida: '+name);
 return tag.replace(/\s+integrity="[^"]*"/g,'').replace(/<link\b/,'<link integrity="'+hash+'"');
});
if(!hashes.length||!/<meta http-equiv="Content-Security-Policy"[^>]*>/.test(html))throw Error('CSP ausente.');
html=html.replace(/(script-src )[^;]+/,(_,prefix)=>prefix+[...new Set(hashes)].join(' '));
if(process.argv.includes('--check')){
 if(html!==original){console.error('Integridade desatualizada. Execute node scripts/integridade.cjs');process.exitCode=1}
 else console.log('CSP e integridade dos arquivos OK');
}else{fs.writeFileSync(index,html);console.log('CSP e integridade atualizadas')}
