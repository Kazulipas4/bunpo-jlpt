"use strict";
// Modo Livre. Roda apenas no worker. Os modelos originais já acompanham o site.
// KanjiVG, Ulrich Apel e colaboradores, CC BY-SA 3.0. Veja dados/creditos.txt.
const side=28;
const sources=['kanji.json?v=12','kana.json',...[0,1,2,3].map(i=>'kanji-n1-'+i+'.json?v=1')];

// Os modelos locais usam exclusivamente movimentos e curvas cúbicas SVG.
// A subdivisão inclui os pontos de controle refletidos nos comandos S/s.
function curvePoints(d){
 const tokens=d.match(/[a-zA-Z]|[-+]?(?:\d+\.?\d*|\.\d+)/g)||[];
 let x=0,y=0,px=0,py=0,i=0,cmd;
 const points=[];
 while(i<tokens.length){
  if(/^[a-z]$/i.test(tokens[i]))cmd=tokens[i++];
  if(!cmd||!/[MmCcSs]/.test(cmd))throw Error('SVG');
  const rel=cmd===cmd.toLowerCase();
  const X=()=>Number(tokens[i++])+(rel?x:0),Y=()=>Number(tokens[i++])+(rel?y:0);
  if(cmd==='M'||cmd==='m'){
   px=x=X();py=y=Y();points.push([x,y]);cmd=null;continue;
  }
  const smooth=cmd==='S'||cmd==='s',a=smooth?2*x-px:X(),b=smooth?2*y-py:Y();
  px=X();py=Y();
  const u=X(),v=Y();
  if(!Number.isFinite(u+v))throw Error('SVG');
  for(let k=1;k<=8;k++){
   const t=k/8,s=1-t;
   points.push([s*s*s*x+3*s*s*t*a+3*s*t*t*px+t*t*t*u,s*s*s*y+3*s*s*t*b+3*s*t*t*py+t*t*t*v]);
  }
  x=u;y=v;
 }
 return points;
}

// Distância aproximada à tinta mais próxima. Uma pequena lacuna entre dois
// traços não divide o caractere, nem obriga a escrever sempre na mesma ordem.
function field(pixels){
 const n=side*side,d=new Uint8Array(n);
 d.fill(120);
 for(const p of pixels)d[p]=0;
 for(const dir of [1,-1]){
  for(let i=dir>0?side+1:n-side-2;i>=side+1&&i<n-side-1;i+=dir){
   if(!d[i])continue;
   const row=i-dir*side;
   d[i]=Math.min(d[i],d[i-dir]+3,d[row]+3,d[row-1]+4,d[row+1]+4);
  }
 }
 return d;
}
function descriptor(lines){
 let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
 for(const line of lines)for(const [x,y] of line){
  left=Math.min(left,x);right=Math.max(right,x);
  top=Math.min(top,y);bottom=Math.max(bottom,y);
 }
 const w=right-left,h=bottom-top,size=Math.max(w,h);
 if(!Number.isFinite(size)||size<2)return null;
 // Mesma escala nos dois eixos, com compensação parcial de proporção.
 const sx=(side-5)/Math.max(.48*size,.16*size+.84*w),sy=(side-5)/Math.max(.48*size,.16*size+.84*h);
 const cx=(right+left)/2,cy=(bottom+top)/2;
 const pixels=[],ends=[],seen=new Uint8Array(side*side);
 for(const line of lines){
  let a,b;
  for(let i=0;i<line.length;i++){
   const x=(line[i][0]-cx)*sx+(side-1)/2,y=(line[i][1]-cy)*sy+(side-1)/2;
   if(!i){a=x;b=y;ends.push(x,y)}
   const steps=Math.max(1,Math.ceil(Math.hypot(x-a,y-b)*1.4));
   for(let k=1;k<=steps;k++){
    const p=Math.round(a+(x-a)*k/steps)+side*Math.round(b+(y-b)*k/steps);
    if(!seen[p]){seen[p]=1;pixels.push(p)}
   }
   a=x;b=y;
  }
  ends.push(a,b);
 }
 return {n:lines.length,pixels:Uint16Array.from(pixels),d:field(pixels),ends:Float32Array.from(ends)};
}
function nearest(a,b){
 let sum=0;
 for(const p of a.pixels)sum+=Math.min(15,b.d[p]);
 return sum/a.pixels.length;
}
function cost(a,b){
 const gap=Math.abs(a.n-b.n);
 let order=0;
 if(!gap){
  for(let i=0;i<a.ends.length;i++)order+=Math.min(8,Math.abs(a.ends[i]-b.ends[i]));
  order/=a.ends.length;
 }
 return nearest(a,b)+nearest(b,a)+Math.min(3,gap)*(a.n<5?2.6:1.25)+order*.65;
}
function rank(lines,models){
 const a=descriptor(lines);
 if(!a)return [];
 const hits=[];
 for(const [char,b] of models){
  if(Math.abs(a.n-b.n)>Math.max(2,a.n*.32))continue;
  hits.push([char,cost(a,b)]);
 }
 hits.sort((u,v)=>u[1]-v[1]);
 return hits.slice(0,6).map(([char])=>char);
}
let loading,latest;
async function load(){
 const models=new Map();
 const files=await Promise.all(sources.map(async name=>{
  const res=await fetch('dados/'+name);
  if(!res.ok)throw Error('model');
  return res.json();
 }));
 for(const file of files)for(const [c,paths] of Object.entries(file)){
  const m=descriptor(paths.map(curvePoints));
  if(m)models.set(c,m);
 }
 return models;
}
if(typeof self!=='undefined')self.onmessage=async({data})=>{
 latest=data.id;
 try{
  const models=await(loading??=load());
  if(data.id===latest)self.postMessage({id:data.id,chars:rank(data.lines,models)});
 }catch{
  loading=null;
  if(data.id===latest)self.postMessage({id:data.id,error:true});
 }
};
if(typeof module!=='undefined')module.exports={rank,descriptor,curvePoints,sources};
