'use strict';
const PNLSync=(()=>{
const FB_CFG={apiKey:"AIzaSyCIYY-dzhJ4rUYsXvBQivIxcziUC3hR1-U",authDomain:"phuc-nguyen-library.firebaseapp.com",projectId:"phuc-nguyen-library",storageBucket:"phuc-nguyen-library.firebasestorage.app",messagingSenderId:"842652271567",appId:"1:842652271567:web:23b95b5c4d6061497988ba"};
const FB_ADMIN_UID="smoIpuX7qseqTeu9nToc9RYigku1";
const FB_ADMIN_EMAILS=["luuhuong.nnpl@gmail.com"];
const fbIsAdmin=u=>!!u&&!u.isAnonymous&&(u.uid===FB_ADMIN_UID||(!!u.email&&u.emailVerified!==false&&FB_ADMIN_EMAILS.includes(u.email.toLowerCase())));
 const root=new URL('../../',document.currentScript.src);
 const local=['localhost','127.0.0.1','[::1]'].includes(location.hostname);
 const main='pnl.city.profile.v1',backup='pnl.city.character.backup';
 const fields=['pnl.nvvp.v1.','pnl.nvvp.daily.v1.','pnl.city.position.v1.','pnl.city.wardrobe.v1.','pnl.city.home.v1.'];
 const get=(k)=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
 const valid=p=>p&&/^city-[a-z0-9-]+$/i.test(p.characterId)&&!p.characterId.startsWith('city-preview-')&&typeof p.nickname==='string'&&Number.isInteger(p.artIndex)&&p.artIndex>=0&&p.artIndex<6;
 const keys=p=>[main,backup,...fields.map(f=>f+p.characterId)];
 let memory=new Map(),auth,ref,owner,rev=0,dirty=false,writing=null,timer,stopped=false,chip,dialog;
 const preview=k=>k==='pnl.city.preview.profile.v1'||k.includes('.city-preview-');
 function identity(user){
  if(!user)return '';
  if(fbIsAdmin(user))return 'admin-'+user.uid;
  if(!user.isAnonymous)return '';
  const sv=get('pnl-lop-sv'),gv=get('pnl-lop-gv');
  if(sv?.uid===user.uid&&/^[A-Z0-9]{4,16}$/.test(sv.mssv))return 'sv-'+sv.mssv;
  if(gv?.uid===user.uid&&/^[a-z0-9._-]{3,100}$/.test(gv.id))return 'gv-'+gv.id;
  return ''
 }
 function modal(title,body,actions){
  if(!dialog){
   dialog=document.createElement('dialog');
   dialog.style.cssText='margin:auto;padding:25px;border:none;border-radius:20px;width:min(415px,90vw);max-height:90dvh;box-sizing:border-box;background:#fffcf3;color:#143d35;text-align:left;font:15px/1.55 system-ui;box-shadow:0 16px 80px #08251d55';
   dialog.addEventListener('cancel',e=>e.preventDefault());document.body.append(dialog);
  }
  const h=document.createElement('strong'),p=document.createElement('p');
  h.textContent=title;h.style.fontSize='21px';p.textContent=body;
  dialog.replaceChildren(h,p);
  for(const [name,action] of actions){
   const b=document.createElement('button');b.textContent=name;
   b.style.cssText='display:block;width:100%;height:auto;margin:8px 0 0;padding:12px;border-radius:12px;border:0;background:#14564b;color:white;font:600 15px system-ui;cursor:pointer';
   b.onclick=action;dialog.append(b)
  }
  if(!dialog.open)dialog.showModal()
 }
 const reload=()=>location.reload(),home=()=>location.assign(root.href);
 const login=()=>{
  window.open(new URL('lop/',root).href,'_blank','noopener');
  const resume=()=>{if(identity(auth.currentUser))reload()};
  addEventListener('focus',resume,{once:true})
 };
 function askLogin(){
  modal('Đăng nhập Thành phố','Mở trang đăng nhập PNL. Sau khi đăng nhập, quay lại đây để tiếp tục chơi với nhân vật của tài khoản.',[['Đăng nhập PNL',login],['Tôi đã đăng nhập',reload],['Về trang chủ',home]])
 }
 const newer='Máy khác đã lưu tiến độ mới hơn. Bản trên tài khoản được giữ nguyên. Tải lại để sử dụng bản đó.';
 function fail(reason){
  stopped=true;clearTimeout(timer);
  modal('Tạm dừng đồng bộ',reason,[['Tải lại từ tài khoản',reload],['Về trang chủ',home]])
 }
 function guard(){
  if(stopped||!owner||identity(auth.currentUser)!==owner)throw Error('session')
 }
 function storeSnapshot(){
  const p=JSON.parse(memory.get(main)||'null');
  if(!valid(p))throw Error('invalid');
  const data=Object.fromEntries(keys(p).filter(k=>memory.has(k)).map(k=>[k,memory.get(k)]));
  const text=JSON.stringify(data);
  if(new Blob([text]).size>900000)throw Error('large');
  return text
 }
 function restore(payload){
  const data=JSON.parse(payload),p=JSON.parse(data[main]);
  if(!valid(p))throw Error('invalid');
  for(const k of keys(p))if(Object.hasOwn(data,k)){
   if(typeof data[k]!=='string')throw Error('invalid');
   if(!k.startsWith('pnl.city.position.')&&!k.startsWith('pnl.city.home.'))JSON.parse(data[k]);
   memory.set(k,data[k])
  }
  memory.set(backup,data[main])
 }
 function label(t){if(chip)chip.textContent=t}
 async function commit(){
  while(dirty){
   guard();
   const payload=storeSnapshot(),base=rev;dirty=false;
   try{
    await ref.firestore.runTransaction(async tx=>{
     const latest=await tx.get(ref);guard();
     if((latest.exists?latest.data().revision:0)!==base)throw Error('conflict');
     tx.set(ref,{version:1,revision:base+1,payload,updatedAt:firebase.firestore.FieldValue.serverTimestamp()})
    });
    rev=base+1
   }catch(e){dirty=true;throw e}
  }
  label(rev?'✓ Đã đồng bộ':'Tài khoản PNL')
 }
 async function flush(){
  clearTimeout(timer);
  if(local)return true;
  if(stopped)return false;
  if(!writing&&dirty)writing=commit().finally(()=>{writing=null});
  try{await writing;guard();return dirty?flush():true}
  catch(e){
   if(e.message==='conflict'||e.message==='session'||e.code==='permission-denied'){
    fail(e.message==='conflict'?newer:'Phiên PNL đã thay đổi hoặc hết hiệu lực. Đăng nhập lại để tiếp tục.')
   }else{
    label('Chưa đồng bộ');
    modal('Chưa lưu được tiến độ','Giữ tab này mở và thử lại khi có kết nối. Chưa nên chuyển máy.',[['Thử lại',async()=>{dialog.close();await flush()}]])
   }
   return false
  }
 }
 const storage=local?localStorage:{
  getItem(k){return preview(k)?sessionStorage.getItem(k):memory.get(k)??null},
  setItem(k,value){
   if(preview(k)){sessionStorage.setItem(k,value);return}
   guard();value=String(value);if(value===memory.get(k))return;
   memory.set(k,value);dirty=true;label('Đang lưu…');clearTimeout(timer);timer=setTimeout(flush,350)
  }
 };
 function go(url){if(local)location.assign(url);else flush().then(ok=>{if(ok)location.assign(url)})}
 function load(src){return new Promise((resolve,reject)=>{
  const s=document.createElement('script');s.onload=resolve;s.onerror=reject;s.src=src;document.head.append(s)
 })}
 async function account(){
  modal('Thành phố nghề luật','Đang kiểm tra tài khoản PNL…',[]);
  await load('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
  await Promise.all(['auth','firestore'].map(lib=>load('https://www.gstatic.com/firebasejs/10.12.2/firebase-'+lib+'-compat.js')));
  const app=firebase.apps.length?firebase.app():firebase.initializeApp(FB_CFG);
  auth=app.auth();const fs=app.firestore();
  const user=await new Promise((resolve,reject)=>{const stop=auth.onAuthStateChanged(u=>{stop();resolve(u)},reject)});
  owner=identity(user);
  if(!owner){askLogin();return false}
  ref=fs.collection('pnl_city_save').doc(owner);
  let snapshot;
  try{snapshot=await ref.get({source:'server'})}
  catch(e){
   if(e.code!=='permission-denied')throw e;
   modal('Chưa mở được nhân vật','Phiên đăng nhập chưa hợp lệ hoặc quản trị viên chưa kích hoạt lưu Thành phố.',[['Đăng nhập lại PNL',login],['Kiểm tra lại',reload],['Về trang chủ',home]]);
   return false
  }
  guard();
  if(snapshot.exists){
   const record=snapshot.data();
   if(record.version!==1||!Number.isSafeInteger(record.revision)||record.revision<1)throw Error('invalid');
   rev=record.revision;restore(record.payload);
  }else{
   const old=valid(get(main))?get(main):get(backup);
   if(valid(old)&&!localStorage.getItem('pnl.city.linked.'+old.characterId)){
    const choice=await new Promise(resolve=>modal('Gắn nhân vật vào tài khoản?',old.nickname+' đang có bản lưu trên máy này. Chỉ chuyển nếu đây là nhân vật của bạn. Tài khoản hiện tại là '+(owner.startsWith('admin-')?'quản trị PNL':owner.slice(3))+'.',[['Chuyển nhân vật và tiến độ',()=>resolve(true)],['Tạo nhân vật mới',()=>resolve(false)],['Về trang chủ',home]]));
    guard();
    if(choice){
     const entries=keys(old).map(k=>[k,localStorage.getItem(k)]).filter(([,v])=>v!==null);
     restore(JSON.stringify({...Object.fromEntries(entries),[main]:JSON.stringify(old)}));
     dirty=true;await commit();
     localStorage.setItem('pnl.city.linked.'+old.characterId,'1')
    }
   }
  }
  dialog.close();
  chip=document.createElement('button');chip.type='button';
  chip.style.cssText='position:fixed;z-index:15000;left:50%;transform:translateX(-50%);bottom:1px;padding:3px 7px;border-radius:12px;background:#103e38ed;color:#fff;font:11px system-ui;border:1px solid #fff6;cursor:pointer;width:auto;height:auto;margin:0';
  chip.onclick=()=>modal('Tài khoản Thành phố', (owner.startsWith('admin-')?'Quản trị PNL':owner.slice(3))+' · '+chip.textContent+'. Đợi thông báo đã đồng bộ trước khi chuyển máy.',[['Lưu và tiếp tục',async()=>{dialog.close();await flush()}],['Đổi tài khoản',async()=>{if(await flush())location.assign(new URL('lop/?out=1',root))}]]);
  document.body.append(chip);label(rev?'✓ Đã đồng bộ':'Tài khoản PNL');
  const changed=()=>{if(identity(auth.currentUser)!==owner)fail('Tài khoản đã thay đổi. Hãy tải lại để mở đúng nhân vật.')};
  auth.onAuthStateChanged(changed);addEventListener('storage',changed);
  addEventListener('beforeunload',e=>{if((dirty||writing)&&!stopped){e.preventDefault();e.returnValue=''}});
  addEventListener('pageshow',e=>{if(e.persisted)reload()});
  // A background tab can lag behind another device. Never replace a pending edit.
  let check=0;
  document.addEventListener('visibilitychange',async()=>{
   const token=++check;
   if(document.hidden){flush();return}
   if(stopped||dirty||writing)return;
   const base=rev;
   const current=()=>token===check&&!stopped&&!dirty&&!writing&&rev===base;
   try{
    guard();
    const latest=await ref.get({source:'server'});
    if(!current())return;
    guard();
    const next=latest.exists?latest.data().revision:0;
    if(next!==base){
     fail(next>base?newer:'Không xác nhận được phiên bản lưu. Tải lại để kiểm tra tài khoản.');
     return
    }
    label(rev?'✓ Đã đồng bộ':'Tài khoản PNL')
   }catch(e){
    if(!current())return;
    if(e.message==='session'||e.code==='permission-denied')fail('Phiên PNL đã thay đổi hoặc hết hiệu lực. Đăng nhập lại để tiếp tục.');
    else label('Chưa kiểm tra được bản lưu')
   }
  });
  return true
 }
 async function start(){
  try{
   if(!local&&!await account())return;
   for(const el of document.querySelectorAll('script[data-city-src]'))await load(el.dataset.citySrc)
  }catch(e){fail(e.code==='permission-denied'?'Chưa có quyền mở bản lưu. Kiểm tra phiên đăng nhập hoặc liên hệ quản trị PNL.':'Không mở được dữ liệu Thành phố. Bản lưu cũ vẫn được giữ nguyên.')}
 }
 return {storage,start,go,flush,local}
})();
