"use strict";
(()=>{
 const bar=document.querySelector('.bar'),toggle=document.getElementById('mobileSections');
 const nav=document.getElementById('siteSections'),current=document.getElementById('mobileCurrent');
 const small=matchMedia('(max-width: 1100px)');
 const labels={pt:'Seções',en:'Sections',zh:'栏目'};
 document.getElementById('mobileSectionLabel').textContent=labels[uiLang]||labels.pt;
 function sync(){
  const active=nav.querySelector('button[aria-current="page"]');
  if(!active){current.textContent='';return}
  const label=active.cloneNode(true);
  label.querySelectorAll('[aria-hidden=true],svg').forEach(node=>node.remove());
  current.textContent=label.textContent.trim();
 }
 function open(value){
  bar.classList.toggle('sectionsOpen',value);
  toggle.setAttribute('aria-expanded',String(value));
 }
 bar.classList.add('mobileReady');
 toggle.hidden=false;
 toggle.addEventListener('click',()=>open(!bar.classList.contains('sectionsOpen')));
 nav.addEventListener('click',e=>{
  if(small.matches&&e.target.closest('button'))open(false);
 });
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&small.matches&&bar.classList.contains('sectionsOpen')){
   open(false);toggle.focus();
  }
 });
 document.addEventListener('click',e=>{
  if(small.matches&&!bar.contains(e.target))open(false);
 });
 small.addEventListener('change',()=>open(false));
 new MutationObserver(sync).observe(nav,{subtree:true,attributes:true,attributeFilter:['aria-current'],childList:true,characterData:true});
 sync();
})();
