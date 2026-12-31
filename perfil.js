"use strict";
// Optional local accounts. Remembered keys are non-extractable and stored in IndexedDB.
const profiles=(()=>{
 const prefix='bunpo.profile.v1.',enc=new TextEncoder(),dec=new TextDecoder();
 const fields=['bunpo.jlpt.v1','bunpo.recent','bunpo.escrita.v1','bunpo.duel.last','bunpo.duel.v1','bunpo.anki.v2','bunpo.activity.v1'];
 let active=null,queue=Promise.resolve();
 const marker='bunpo.session.v1';
 function sessionDB(){
  return new Promise((resolve,reject)=>{
   if(!globalThis.indexedDB){reject(Error('unavailable'));return}
   const request=indexedDB.open('bunpo.sessions.v1',1);
   request.onupgradeneeded=()=>request.result.createObjectStore('keys');
   request.onsuccess=()=>resolve(request.result);
   request.onerror=()=>reject(request.error);
   request.onblocked=()=>reject(Error('blocked'));
  });
 }
 async function sessionRecord(action,value){
  const db=await sessionDB();
  try{return await new Promise((resolve,reject)=>{
   const tx=db.transaction('keys',action==='get'?'readonly':'readwrite'),store=tx.objectStore('keys');
   let result;
   if(action==='get'){const r=store.get('current');r.onsuccess=()=>{result=r.result}}
   else if(action==='put')store.put(value,'current');
   else {const r=store.get('current');r.onsuccess=()=>{if(!value||r.result?.token===value)store.delete('current')}}
   tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('aborted'));
  })}finally{db.close()}
 }
 async function remember(user){
  const token=b64(fresh(24));
  try{
   await sessionRecord('put',{id:user.id,key:user.key,token});
   localStorage.setItem(marker,token);user.token=token;
  }catch{
   try{localStorage.removeItem(marker)}catch{}
   globalThis.window?.bunpo?.toast(tr('Não foi possível manter a sessão neste navegador.','This browser could not remember the session.','此浏览器无法保持登录状态。'));
  }
 }
 async function forget(user){
  try{if(!user?.token||localStorage.getItem(marker)===user.token)localStorage.removeItem(marker)}catch{}
  try{await sessionRecord('delete',user?.token)}catch{}
 }
 async function restore(){
  if(active)return false;
  try{
   const token=localStorage.getItem(marker);
   if(!token)return false;
   const session=await sessionRecord('get');
   if(!session||session.token!==token||!validId(session.id)||session.key?.algorithm?.name!=='AES-GCM')return false;
   const record=localStorage.getItem(prefix+session.id),{id,salt,iv,box}=check(record);
   if(id!==session.id)return false;
   const data=JSON.parse(dec.decode(await crypto.subtle.decrypt(params(id,iv),session.key,un64(box))));
   validate(data);
   if(active||localStorage.getItem(marker)!==token)return false;
   active={id,salt,key:session.key,data,original:record,token};return true;
  }catch{return false}
 }
 if(typeof window!=='undefined')window.addEventListener('storage',event=>{
  if(event.key===marker&&active&&event.newValue!==active.token){
   active=null;window.dispatchEvent(new Event('bunpo:session'));
  }
 });
 const normalize=s=>s.normalize('NFKC').trim().toLowerCase();
 const validId=id=>typeof id==='string'&&/^[\p{L}\p{M}\p{N}_.-]{3,32}$/u.test(id)&&normalize(id)===id;
 const validName=s=>typeof s==='string'&&/^[\p{L}\p{M}\p{N}々ー・ ._'’-]{1,30}$/u.test(s)&&!!s.trim();
 function b64(bytes){
  let text='';
  for(let i=0;i<bytes.length;i+=8192)text+=String.fromCharCode(...bytes.subarray(i,i+8192));
  return btoa(text);
 }
 function un64(text){return Uint8Array.from(atob(text),c=>c.charCodeAt(0))}
 const fresh=n=>crypto.getRandomValues(new Uint8Array(n));
 async function derive(password,salt){
  const raw=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',salt:un64(salt),iterations:600000,hash:'SHA-256'},raw,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
 }
 function params(id,iv){return {name:'AES-GCM',iv:un64(iv),additionalData:enc.encode(prefix+id)}}
 async function pack(user){
  const {id,salt,key,data}=user,iv=b64(fresh(12));
  const box=b64(new Uint8Array(await crypto.subtle.encrypt(params(id,iv),key,enc.encode(JSON.stringify(data)))));
  return JSON.stringify({v:1,id,salt,iv,box});
 }
 function check(record){
  if(typeof record!=='string'||record.length>520000)throw Error('invalid');
  const {v,id,salt,iv,box}=JSON.parse(record);
  if(v!==1||!validId(id)||typeof box!=='string'||typeof salt!=='string'||typeof iv!=='string'||un64(salt).length!==16||un64(iv).length!==12)throw Error('invalid');
  return {id,salt,iv,box};
 }
 function validate(data){
  if(!validName(data.name)||typeof data.photo!=='string'||(data.photo&&!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(data.photo))||
   !['2','3','4','5'].includes(data.level)||typeof data.bio!=='string'||data.bio.length>120||!data.study||typeof data.study!=='object')throw Error('invalid');
  for(const [name,value] of Object.entries(data.study)){
   if(!fields.includes(name)||typeof value!=='string')throw Error('invalid');
   if(name==='bunpo.activity.v1'||name==='bunpo.jlpt.v1'||name==='bunpo.escrita.v1'||name==='bunpo.anki.v2'){
    const o=JSON.parse(value);
    if(!o||typeof o!=='object'||Array.isArray(o))throw Error('invalid');
   }
  }
 }
 async function save(user){
  const record=await pack(user),slot=prefix+user.id;
  const write=()=>{
   if(localStorage.getItem(slot)!==user.original)throw Error('conflict');
   localStorage.setItem(slot,record);
   user.original=record;
  };
  if(navigator.locks)await navigator.locks.request(slot,write);else write();
 }
 function persist(user){
  queue=queue.catch(()=>{}).then(()=>save(user));
  queue.catch(()=>window.bunpo?.toast(tr('Falha ao salvar. Exporte uma cópia antes de sair.','Save failed. Export a copy before signing out.','保存失败，请先导出备份。')));
  return queue;
 }
 function tr(pt,en,zh){return uiLang==='pt'?pt:uiLang==='en'?en:zh}
 async function create(id,password,details,copy=false){
  id=normalize(id);
  if(active||!validId(id)||password.length<12||password.length>128)throw Error('invalid');
  const study={};
  if(copy)for(const name of [...fields.slice(0,3),'bunpo.activity.v1']){
   const value=localStorage.getItem(name);if(value)study[name]=value;
  }
  const data={...details,study};
  validate(data);
  const salt=b64(fresh(16)),key=await derive(password,salt);
  const user={id,salt,data,key,original:null};
  await save(user);active=user;await remember(user);
 }
 async function login(id,password,backup){
  id=normalize(id);
  if(active||!validId(id))throw Error('invalid');
  const record=backup??localStorage.getItem(prefix+id);
  const {id:owner,salt,iv,box}=check(record);
  if(id!==owner)throw Error('invalid');
  const key=await derive(password,salt);
  const data=JSON.parse(dec.decode(await crypto.subtle.decrypt(params(id,iv),key,un64(box))));
  validate(data);
  const user={id,salt,data,key,original:backup?null:record};
  if(backup)await save(user);
  active=user;await remember(user);
 }
 function getItem(name){return active?active.data.study[name]??null:localStorage.getItem(name)}
 function setItem(name,value){
  if(!active)return localStorage.setItem(name,value);
  if(!fields.includes(name))throw Error('invalid');
  active.data.study[name]=value;persist(active);
 }
 async function update(details){
  const data={...active.data,...details};validate(data);
  const previous=active.data;active.data=data;
  try{await persist(active)}catch(e){active.data=previous;throw e}
 }
 async function deleteAccount(password){
  if(!active||typeof password!=='string'||password.length>128)throw Error('invalid');
  const user=active;
  await queue;
  const record=localStorage.getItem(prefix+user.id);
  if(record!==user.original)throw Error('conflict');
  const {id,salt,iv,box}=check(record);
  const key=await derive(password,salt);
  await crypto.subtle.decrypt(params(id,iv),key,un64(box));
  const remove=()=>{
   if(active!==user||localStorage.getItem(prefix+user.id)!==record)throw Error('conflict');
   localStorage.removeItem(prefix+user.id);
   active=null;
  };
  if(navigator.locks)await navigator.locks.request(prefix+user.id,remove);else remove();
  await forget(user);
 }
 async function logout(){await queue;const user=active;active=null;await forget(user)}
 return {getItem,setItem,create,login,restore,update,logout,deleteAccount,validName,validId,normalize,tr,
  get current(){return active?.data??null},get id(){return active?.id??''},backup:()=>pack(active)};
})();

function initProfiles(refresh){
 const {el,icon,button,dialog,body,modal,toast}=window.bunpo,{tr:t}=profiles;
 const account=document.getElementById('account');
 const login=t('Entrar','Sign in','登录'),signup=t('Criar conta','Create account','注册'),restore=t('Importar','Import','导入');
 const privateNote=t('A sessão permanece neste navegador até você sair. Em aparelhos compartilhados, saia ao terminar. Para transferir o perfil, exporte uma cópia.','Your session stays signed in on this browser until you sign out. Sign out on shared devices. Export a copy to move your profile.','登录状态会保留在此浏览器，直到你退出。共用设备请记得退出。可导出备份转移资料。');
 const box=(tag,cls,...children)=>{const node=el(tag,cls);node.append(...children);return node};
 const sub=s=>el('p','pfNote',s);
 const label=(title,input)=>box('label','pfLabel',title,input);
 function input(type,auto,placeholder,max=32){
  const n=el('input','pfField');n.type=type;n.placeholder=placeholder;n.autocomplete=auto;n.maxLength=max;n.required=true;return n;
 }
 function avatar(name,photo){
  if(photo){const n=el('img','pfFace');n.alt='';n.src=photo;return n}
  return box('span','pfFace',name?Array.from(name)[0]:icon('user'));
 }
 function update(){
  const data=profiles.current;
  account.replaceChildren(avatar(data?.name,data?.photo),el('span','pfAccountName',data?.name||login));
  account.title=data?data.name+' · N'+data.level:login;
  account.setAttribute('aria-label',data?t('Meu perfil','My profile','个人资料')+' · '+data.name:login);
 }
 async function crop(file){
  if(!file||file.size>5000000||!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('photo');
  const img=await createImageBitmap(file);
  try{
   const n=Math.min(img.width,img.height);
   const canvas=el('canvas'),ctx=canvas.getContext('2d');
   for(const size of [384,320,256]){
    canvas.width=canvas.height=size;ctx.imageSmoothingQuality='high';
    ctx.fillStyle='#ffffff';ctx.fillRect(0,0,size,size);
    ctx.drawImage(img,(img.width-n)/2,(img.height-n)/2,n,n,0,0,size,size);
    const data=canvas.toDataURL('image/jpeg',.9);
    if(data.length<=240000)return data;
   }
   throw Error('photo');
  }finally{img.close()}
 }
 let busy=false;
 function show(mode){
  if(busy)return;
  const edit=mode==='edit',create=mode==='create',importing=mode==='import',data=profiles.current;
  const title=edit?t('Meu perfil','My profile','个人资料'):create?signup:importing?t('Importar perfil','Import profile','导入个人资料'):login;
  modal('Bunpō · '+t('Conta local','Local account','本地账号'),title);
  const form=el('form','pfForm');
  const status=el('p','pfError');status.setAttribute('role','alert');
  const error=msg=>{status.textContent=msg;status.scrollIntoView({block:'nearest'})};
  const id=input('text','username','sakura07'),pass=input('password',create?'new-password':'current-password','••••••••••••',128);
  const repeat=input('password','new-password','••••••••••••',128);
  id.autocapitalize='none';id.spellcheck=false;
  const name=input('text','nickname','桜 ・ さくら ・ Sakura',30),bio=input('text','off',t('Uma frase sobre você','A little about you','一句话介绍自己'),120);
  bio.required=false;
  const level=el('select','pfField'),file=el('input','pfFile'),transfer=el('input');
  transfer.type='checkbox';file.type='file';
  const submit=el('button','btn primary',edit?t('Salvar perfil','Save profile','保存资料'):title);
  submit.type='submit';
  let photo=data?.photo||'',imageVersion=0;
  if(!edit){
   const tabs=box('div','pfTabs');
   for(const [k,title] of [['login',login],['create',signup],['import',restore]]){
    const b=button(title,()=>show(k),'pfTab');b.setAttribute('aria-pressed',String(mode===k));tabs.append(b);
   }
   form.append(tabs);
  }
  if(create||edit){
   name.value=data?.name||'';bio.value=data?.bio||'';
   for(const v of [5,4,3,2])level.add(new Option('JLPT N'+v,String(v)));
   level.value=data?.level||'5';
   file.accept='image/png,image/jpeg,image/webp';
   const face=box('div','pfPreview',avatar(name.value,photo));
   const remove=button(t('Remover foto','Remove photo','移除照片'),()=>{
    imageVersion++;photo='';file.value='';submit.disabled=false;paint();
   },'pfRemove');
   function paint(){face.replaceChildren(avatar(name.value.trim(),photo));remove.hidden=!photo}
   paint();name.oninput=paint;
   file.onchange=async()=>{
    const source=file.files[0];if(!source)return;
    const token=++imageVersion;submit.disabled=true;status.textContent='';
    try{const value=await crop(source);if(token===imageVersion){photo=value;paint()}}
    catch{error(t('Escolha uma imagem JPG, PNG ou WebP de até 5 MB.','Choose a JPG, PNG or WebP up to 5 MB.','请选择不超过 5 MB 的 JPG、PNG 或 WebP 图片。'))}
    finally{if(token===imageVersion)submit.disabled=false}
   };
   form.append(box('div','pfHero',face,box('div','pfPhoto',box('label','pfUpload',t('Escolher foto','Choose photo','选择照片'),file),remove,el('small','','JPG, PNG, WebP · 5 MB'))));
   if(edit)form.append(el('b','pfId','@'+profiles.id));
   form.append(box('div','pfPair',label(t('Nome no perfil','Display name','显示名称'),name),label(t('Meta','Target','目标'),level)),
    label(t('Bio opcional','Bio (optional)','个人简介（可选）'),bio));
  }
  if(importing){
   file.accept='.json,application/json';file.required=true;
   form.append(label(t('Cópia do Bunpō','Bunpō backup','Bunpō 备份'),file),sub(t('Use o usuário e a senha da cópia. Uma conta já existente não será substituída.','Enter your backup’s username and password. Existing accounts cannot be overwritten.','请输入原账号和密码。已有账号不会被覆盖。')));
  }
  if(!edit){
   const loginName=label(t('Usuário','Username','用户名'),id),secret=label(t('Senha','Password','密码'),pass);
   if(create)form.append(loginName,box('div','pfSecrets',secret,label(t('Confirmar senha','Confirm password','确认密码'),repeat)));
   else form.append(loginName,secret);
   if(create){
    form.append(sub(t('Use pelo menos 12 caracteres e uma senha exclusiva. Não há recuperação de senha.','Use a unique password of at least 12 characters. There is no password reset.','请使用至少 12 个字符的独立密码。无法重置密码。')),
     box('label','pfCheck',transfer,t('Copiar aulas, salvos e escrita de visitante','Copy guest lessons, bookmarks and writing progress','复制游客课程进度、收藏和书写记录')));
   }
  }
  form.append(status,submit);
  if(edit){
   const backup=button(t('Exportar cópia','Export backup','导出备份'),async()=>{
    try{
     const content=await profiles.backup();
     const link=el('a');link.href=URL.createObjectURL(new Blob([content],{type:'application/json'}));
     link.download='bunpo-perfil.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000);
    }catch{error(t('Falha ao exportar.','Export failed.','导出失败。'))}
   });
   const leave=button(t('Sair da conta','Sign out','退出登录'),async()=>{
    if(busy)return;
    busy=true;
    try{await profiles.logout();update();refresh()}
    catch{error(t('Exporte uma cópia antes de fechar esta aba.','Export a copy before closing this tab.','请先导出备份再关闭页面。'))}
    finally{busy=false}
   },'btn pfSignout');
   const deletion=box('div','pfDelete');
   deletion.hidden=true;
   const verify=input('password','current-password',t('Senha atual','Current password','当前密码'),128);
   verify.required=false;
   const removeAccount=button(t('Excluir permanentemente','Delete permanently','永久删除'),async()=>{
    if(busy||!verify.value)return;
    if(!confirm(t('Excluir este perfil e todo o progresso local dele? Esta ação não pode ser desfeita.','Delete this profile and all its local progress? This cannot be undone.','删除此资料及其本地学习进度？此操作无法撤销。')))return;
    const password=verify.value;verify.value='';busy=true;removeAccount.disabled=true;
    try{await profiles.deleteAccount(password);dialog.close();update();refresh();toast(t('Perfil excluído.','Profile deleted.','资料已删除。'))}
    catch{error(t('Não foi possível excluir. Confira a senha e se o perfil mudou em outra aba.','Could not delete. Check your password and whether the profile changed in another tab.','删除失败，请检查密码及其他标签页中的资料变更。'))}
    finally{busy=false;removeAccount.disabled=false}
   },'btn pfSignout');
   verify.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();removeAccount.click()}});
   deletion.append(sub(t('A exclusão remove o perfil deste navegador. Cópias exportadas permanecem com você.','Deletion removes this profile from this browser. Exported backups remain yours.','删除会移除此浏览器中的资料。已导出的备份仍然保留。')),label(t('Confirme com sua senha','Confirm with your password','输入密码确认'),verify),removeAccount);
   const revealDelete=button(t('Excluir perfil','Delete profile','删除资料'),()=>{
    deletion.hidden=!deletion.hidden;if(!deletion.hidden)verify.focus();else verify.value='';
   },'btn pfSignout');
   form.append(box('div','pfActions',backup,leave,revealDelete),deletion);
  }else form.append(button(t('Continuar como visitante','Continue as guest','以游客身份继续'),()=>dialog.close(),'pfGuest'));
  form.append(sub(privateNote));
  form.onsubmit=async event=>{
   event.preventDefault();
   if(busy||submit.disabled)return;
   const user=profiles.normalize(id.value),details={name:name.value.normalize('NFC').trim(),level:level.value,bio:bio.value.trim(),photo};
   if((edit||create)&&!profiles.validName(details.name))return error(t('Use letras, kana ou kanjis no nome.','Use letters, kana or kanji for your name.','请使用文字、假名或汉字作为名字。'));
   if(!edit&&!profiles.validId(user))return error(t('Use de 3 a 32 letras ou números no usuário. Também vale japonês.','Use 3–32 letters or digits for your username. Japanese is welcome.','用户名为 3 至 32 个字母、文字或数字。'));
   if(create&&pass.value.length<12)return error(t('A senha precisa de pelo menos 12 caracteres.','Use at least 12 characters.','密码至少需要 12 个字符。'));
   if(create&&pass.value!==repeat.value)return error(t('As senhas não coincidem.','The passwords do not match.','两次输入的密码不一致。'));
   repeat.value='';
   busy=true;submit.disabled=true;status.textContent='';
   const password=pass.value;pass.value='';
   try{
    if(create)await profiles.create(user,password,details,transfer.checked);
    else if(edit)await profiles.update(details);
    else{
     if(importing&&(!file.files[0]||file.files[0].size>520000))throw Error('invalid');
     await profiles.login(user,password,importing?await file.files[0].text():undefined);
    }
    update();
    if(edit)dialog.close();else refresh();
    toast(t('Perfil salvo','Profile saved','已保存')+' · '+profiles.current.name);
   }catch(e){
    if(e.message==='conflict')error(edit?t('O perfil mudou em outra aba. Exporte uma cópia.','Profile changed in another tab. Export a backup.','资料在其他标签页中已更新，请先备份。'):t('Este usuário já existe neste navegador.','Username already registered here.','此账号已存在。'));
    else if(edit||create||['SecurityError','QuotaExceededError'].includes(e.name))error(t('Não foi possível salvar. Verifique o armazenamento deste navegador.','Unable to save. Check browser storage.','保存失败，请检查浏览器存储。'));
    else error(t('Confira o usuário, a senha e, se for o caso, o arquivo de backup.','Check your username, password and backup file if applicable.','请检查用户名、密码和备份文件。'));
   }finally{busy=false;submit.disabled=false}
  };
  body.append(form);
 }
 account.onclick=()=>{
  if(!profiles.current&&[...document.querySelectorAll('.akForm input:not([type=password]),.akForm textarea')].some(n=>n.value&&n.closest('.akPair, .akForm > label, .akFold:first-of-type'))&&!confirm(t('Entrar fechará o cartão atual do Anki. Continuar?','Signing in will close the current Anki card. Continue?','登录会关闭当前 Anki 卡片。继续吗？')))return;
  show(profiles.current?'edit':'login');
 };
 dialog.addEventListener('close',()=>{if(!dialog.open&&body.querySelector('.pfForm'))body.replaceChildren()});
 window.addEventListener('bunpo:session',()=>{update();refresh()});
 update();
}
