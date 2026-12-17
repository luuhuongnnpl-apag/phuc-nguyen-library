/* PNL Audio Library — phase 1. Static catalogue, existing course gate, native audio.
 * No Firebase writes. Public files only; restricted server-side content is excluded.
 */
(function(){
"use strict";
const CATALOG="data/audio/catalog.json";
const DEMO={id:"pnl-demo",course:"",title:"Nghe thử trình phát PNL",url:"data/audio/demo.mp3?v=2",kind:"demo",version:"2",chapter:0};
const KEY="pnl.audio.v1.";
let active=null,request=0,cache=null;
function html(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function safeId(s){return typeof s==="string"&&/^[a-z0-9][a-z0-9-]{0,79}$/.test(s)}
function mediaURL(s){
  if(typeof s!=="string"||!s.trim())return "";
  try{const u=new URL(s,document.baseURI);
    if(u.username||u.password||!(u.protocol==="https:"||(u.protocol==="http:"&&u.origin===location.origin)))return "";
    return u.href
  }catch(e){return ""}
}
function allowed(cid){const c=safeId(cid)&&course(cid);return !!(c&&(!c.hidden||shAdmin())&&!needsCode("aud:"+cid)&&(FREE_HP.includes(cid)||!session?.han||todayISO()<=session.han))}
function owner(){
  const raw=okSession(session)?String(session.code||"account"):"guest";
  let h=2166136261;for(let i=0;i<raw.length;i++)h=Math.imul(h^raw.charCodeAt(i),16777619);
  return (h>>>0).toString(36)
}
function key(item){return KEY+owner()+"."+item.id+"."+String(item.version||"1")}
function getProgress(item){try{const p=JSON.parse(localStorage.getItem(key(item))||"null");return p&&Number.isFinite(p.seconds)?Math.max(0,p.seconds):0}catch(e){return 0}}
function save(a,finished=false){if(!a||!a.item||a.local||!a.progressKey||a.audio.readyState<1||a.loading||a.audio.seeking)return;finished=finished||a.audio.ended;const t=a.audio.currentTime;if(!Number.isFinite(t))return;
  try{localStorage.setItem(a.progressKey,JSON.stringify({seconds:finished?0:Math.floor(t),completed:finished,at:Date.now()}))}catch(e){}
}
function time(s){s=Math.max(0,Math.floor(Number(s)||0));return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")}
function load(){
  if(!cache)cache=Promise.all([CATALOG,"data/audio/status.json"].map(url=>fetch(url,{cache:"no-cache"}).then(r=>{if(!r.ok)throw Error("catalog "+r.status);return r.json()}))).then(([x,status])=>{
    if(status?.version!==1||!Array.isArray(status.items))throw Error("catalog status");const states=new Map(status.items.map(z=>[z.id+"@"+z.version,z]));
    if(!x||x.version!==1||!Array.isArray(x.items))throw Error("catalog format");
    const ids=new Set();return x.items.filter(p=>{
      if(!p||!safeId(p.id)||ids.has(p.id)||!safeId(p.course)||p.published!==true||p.access!=="course"||
        !["lesson","book","podcast"].includes(p.kind)||typeof p.title!=="string"||!p.title.trim()||!mediaURL(p.url))return false;
      ids.add(p.id);return true
    }).map(p=>{const z=states.get(p.id+"@"+p.version);return {...p,reviewState:z?.state==="ready"?"ready":"review",reviewReason:z?.reason||"Thiếu kiểm tra phiên bản"}})
  }).catch(e=>{cache=null;throw e});return cache
}
function resetMedia(){
  if(!("mediaSession" in navigator))return;
  try{navigator.mediaSession.metadata=null;navigator.mediaSession.playbackState="none";["play","pause","seekbackward","seekforward","seekto"].forEach(k=>{try{navigator.mediaSession.setActionHandler(k,null)}catch(e){}})}catch(e){}
}
function dispose(a){if(!a)return;if(a.reader)a.reader.dispose();if(a.workbench)a.workbench.dispose();if(a.ux)a.ux.dispose();save(a);a.audio.pause();a.audio.removeAttribute("src");a.audio.load();if(a.objectURL)URL.revokeObjectURL(a.objectURL);resetMedia()}
function leave(id){
  if(active&&active.route!==id){const old=active;active=null;dispose(old)}
  if(!active||active.route!==id)request++
}
function seek(a,delta){if(Number.isFinite(a.duration))a.currentTime=Math.max(0,Math.min(a.duration,a.currentTime+delta))}
function mediaSession(a){
  if(!("mediaSession" in navigator))return;
  try{navigator.mediaSession.metadata=new MediaMetadata({title:a.item.title,artist:"Phúc Nguyên Library",album:a.item.course?(course(a.item.course)||{}).name||"Bài nghe":"Nghe thử"});
    [["play",()=>a.audio.play().catch(()=>{})],["pause",()=>a.audio.pause()],["seekbackward",d=>seek(a.audio,-(d.seekOffset||15))],["seekforward",d=>seek(a.audio,d.seekOffset||15)],["seekto",d=>{if(Number.isFinite(d.seekTime))a.audio.currentTime=d.seekTime}]].forEach(([k,f])=>{try{navigator.mediaSession.setActionHandler(k,f)}catch(e){}})
  }catch(e){}
}
function setState(a,msg){a.root.querySelector("[data-audio-state]").textContent=msg}
function choose(a,item,local=false,objectURL=""){
  if(!a||active!==a||(!local&&item.course&&(!allowed(item.course)||item.reviewState!=="ready")))return;
  if(a.reader)a.reader.stop();save(a);a.audio.pause();if(a.objectURL)URL.revokeObjectURL(a.objectURL);
  a.objectURL=objectURL;a.item=item;a.local=local;a.progressKey=local?"":key(item);a.resume=local?0:getProgress(item);a.lastSave=0;a.loading=true;
  a.root.querySelector("[data-audio-title]").textContent=item.title;
  a.root.querySelector("[data-audio-detail]").textContent=local?"Tệp xem trước · chưa xuất bản":item.kind==="demo"?"Âm thanh thử kỹ thuật, không phải bài giảng":(course(item.course)||{}).name||"Bài nghe";
  a.audio.src=local?objectURL||mediaURL(item.url):mediaURL(item.url);
  a.audio.load();a.audio.playbackRate=Number(a.speed.value)||1;
  a.root.querySelector("[data-audio-player]").hidden=false;
  a.root.querySelectorAll("[data-episode]").forEach(b=>b.classList.toggle("current",b.dataset.episode===item.id));
  setState(a,"Đang tải âm thanh…");mediaSession(a);if(a.ux)a.ux.chosen(item);
  a.audio.play().catch(()=>{if(active===a&&a.item===item&&!a.audio.error)setState(a,"Bấm nút phát để bắt đầu nghe.")})
}
function bindPlayer(a){
  const au=a.audio;
  a.speed.onchange=()=>{au.playbackRate=Number(a.speed.value)||1};
  a.root.querySelector("[data-back]").onclick=()=>seek(au,-15);
  a.root.querySelector("[data-forward]").onclick=()=>seek(au,15);
  au.addEventListener("loadedmetadata",()=>{if(active!==a)return;if(a.resume>0&&a.resume<au.duration-0.25){au.currentTime=a.resume}else a.loading=false;setState(a,au.paused?"Sẵn sàng phát":"Đang phát");a.resume=0});
  au.addEventListener("timeupdate",()=>{if(active!==a)return;if(!a.local&&a.item?.course&&!allowed(a.item.course)){au.pause();setState(a,"Không còn quyền truy cập học phần.");return}if(Date.now()-a.lastSave>10000){save(a);a.lastSave=Date.now()}});
  au.addEventListener("seeked",()=>{if(active===a){a.loading=false;save(a)}});
  au.addEventListener("play",()=>{if(active!==a)return;if(a.reader)a.reader.stop();if(!a.local&&a.item&&a.item.course&&!allowed(a.item.course)){au.pause();setState(a,"Không còn quyền truy cập học phần.");return}setState(a,"Đang phát");try{navigator.mediaSession.playbackState="playing"}catch(e){}});
  au.addEventListener("pause",()=>{if(active!==a)return;save(a,au.ended);if(!au.ended&&!au.error)setState(a,"Đã tạm dừng");try{navigator.mediaSession.playbackState="paused"}catch(e){}});
  au.addEventListener("ended",()=>{if(active!==a)return;save(a,true);setState(a,"Đã nghe xong.");if(a.ux)a.ux.ended();try{navigator.mediaSession.playbackState="paused"}catch(e){}});
  au.addEventListener("error",()=>{if(active===a&&a.item)setState(a,"Không phát được tệp. Kiểm tra URL âm thanh trực tiếp, quyền chia sẻ hoặc định dạng.")});
}
function playerHTML(){return '<section class="pnl-audio-player" data-audio-player hidden><div class="pnl-audio-kicker">ĐANG NGHE</div><h3 data-audio-title></h3><p data-audio-detail></p><audio controls preload="metadata" playsinline aria-label="Trình phát bài nghe"></audio><div class="pnl-audio-actions"><button type="button" data-back>− 15 giây</button><button type="button" data-forward>+ 15 giây</button><label>Tốc độ <select aria-label="Tốc độ phát"><option value="0.75">0,75×</option><option value="1" selected>1×</option><option value="1.25">1,25×</option><option value="1.5">1,5×</option><option value="2">2×</option></select></label></div><p class="pnl-audio-state" data-audio-state role="status"></p><small>Tiến độ nghe lưu trên trình duyệt này; không tính điểm học phần.</small></section>'}
function previewHTML(){return '<details class="pnl-audio-preview"><summary>Xem trước tệp âm thanh (quản trị)</summary><p>Chọn MP3, M4A, OGG hoặc WAV trên thiết bị để nghe thử; không tải tệp lên máy chủ. Hoặc nhập URL âm thanh trực tiếp được phép chia sẻ.</p><label>Tệp âm thanh <input type="file" accept="audio/*,.mp3,.m4a,.ogg,.wav"></label><label>URL HTTPS <input type="url" placeholder="https://…/bai-nghe.mp3"></label><button type="button" data-preview-url>Nghe thử URL</button><p class="pnl-audio-state" data-preview-status role="status"></p><small>Xuất bản chính thức: đưa tệp đã duyệt vào kho âm thanh và thêm mục vào data/audio/catalog.json trên GitHub. Không đưa tệp bí mật hoặc dữ liệu cá nhân vào kho công khai.</small></details>'}
function bindPreview(a){const file=a.root.querySelector('.pnl-audio-preview:not(.pnl-audio-local) input[type="file"]');if(!file)return;const status=a.root.querySelector("[data-preview-status]");
  file.onchange=()=>{const f=file.files[0];if(!f)return;const u=URL.createObjectURL(f);choose(a,{id:"preview",title:f.name,course:a.cid||"",kind:"preview"},true,u);status.textContent="Đang xem trước trên thiết bị; chưa xuất bản."};
  a.root.querySelector("[data-preview-url]").onclick=()=>{const u=mediaURL(a.root.querySelector('input[type="url"]').value);if(!u){status.textContent="Nhập URL HTTPS âm thanh trực tiếp hợp lệ.";return}choose(a,{id:"preview",title:"Tệp từ URL",url:u,course:a.cid||"",kind:"preview"},true);status.textContent="Đang xem trước; chưa xuất bản."}
}
function draw(a,items){
  if(a.ux){a.ux.draw(items);return}
  items=items.filter(x=>x.reviewState==="ready"&&allowed(x.course)&&(a.kind==="all"||(a.kind==="book"?x.kind==="book":x.kind!=="book")));
  const panel=a.root.querySelector("[data-audio-list]");panel.replaceChildren();
  if(!a.cid){
    const p=document.createElement("p");p.className="pnl-audio-note";p.textContent="Chọn học phần để xem danh sách bài nghe. Quyền truy cập kế thừa tài khoản PNL.";panel.append(p);
    const grid=document.createElement("div");grid.className="pnl-audio-grid";
    COURSES.filter(c=>!c.hidden&&shCourseReady(c)).forEach(c=>{
      const b=document.createElement("button");b.type="button";b.className="pnl-audio-course";const yes=allowed(c.id),n=items.filter(x=>x.course===c.id).length;
      b.innerHTML="<strong>"+html(c.name)+"</strong><small>"+(yes?(n?n+" bài nghe":"Đang chuẩn bị bài nghe"):"Yêu cầu quyền học phần")+"</small><span>"+(yes?"›":"🔒")+"</span>";
      b.onclick=()=>route("aud:"+c.id+(a.kind==="book"?":book":""));grid.append(b)
    });panel.append(grid);return
  }
  const rows=items.filter(x=>x.course===a.cid).sort((x,y)=>(Number(x.chapter)||0)-(Number(y.chapter)||0)||(Number(x.order)||0)-(Number(y.order)||0)||x.title.localeCompare(y.title,"vi"));
  if(!rows.length){const p=document.createElement("p");p.className="pnl-audio-empty";p.textContent="Chưa có bài nghe được xuất bản cho học phần này. Nội dung sẽ được bổ sung sau khi kiểm duyệt.";panel.append(p);return}
  rows.forEach(x=>{const b=document.createElement("button");b.type="button";b.className="pnl-audio-episode";b.dataset.episode=x.id;const pos=getProgress(x);
    b.innerHTML='<span class="pnl-audio-play" aria-hidden="true">▶</span><span><strong>'+html(x.title)+'</strong><small>'+html([x.chapter?"Chương "+x.chapter:"",({lesson:"Bài giảng nghe",book:"Sách nói",podcast:"Podcast"})[x.kind],x.duration?time(x.duration):"",pos?"Nghe tiếp từ "+time(pos):""].filter(Boolean).join(" · "))+'</small></span><span>›</span>';
    b.onclick=()=>choose(a,x);panel.append(b)})
}
function localHTML(){return '<details class="pnl-audio-preview pnl-audio-local"><summary>Nghe tệp âm thanh trên thiết bị</summary><p>Chọn tệp MP3, M4A, WAV, OGG có trên thiết bị. Tệp không được tải lên PNL.</p><input type="file" data-local-audio accept="audio/*,.mp3,.m4a,.ogg,.wav" aria-label="Chọn tệp âm thanh"><p data-local-note role="status"></p></details>'}
function open(id,m){
  const parts=id.split(":"),cid=parts[0]==="aud"?parts[1]:"",kind=id==="audio-library"?"all":id==="audio-books"||parts[2]==="book"?"book":"lesson";
  const base=kind==="book"?"audio-books":"audio-lessons",title=kind==="all"?"Thư viện âm thanh":kind==="book"?"Sách nói":"Bài nghe";
  if(parts[0]==="aud"&&(!safeId(cid)||parts.length>3||(parts.length===3&&parts[2]!=="book"))){route("audio-lessons");return true}
  if(cid&&!allowed(cid)){if(course(cid)){pending=id;showGate("");}else route(base);return true}
  const editor=!!(cid?shEdit(cid):shAdmin());
  if(active&&active.route===id&&active.root.isConnected&&active.owner===owner()&&active.editor===editor){const old=active;load().then(items=>{if(active===old&&old.root.isConnected)draw(old,items)}).catch(()=>{});return true}
  if(active){const old=active;active=null;dispose(old)}
  const token=++request;
  m.innerHTML=shCrumbs(cid?[[title,base],[course(cid).name,""]]:[[title,""]])+'<section class="box pnl-audio" data-pnl-audio><header class="pnl-audio-header"><div><h2>'+html(title)+'</h2><p>'+html(cid?course(cid).name:kind==="book"?"Sách, giáo trình và tài liệu được chuyển thể thành âm thanh.":"Bài giảng thu âm và nội dung học tập đọc bằng giọng thiết bị.")+'</p></div>'+(cid?'<button type="button" class="b2 sm" data-go="'+base+'">← '+title+'</button>':"")+'</header><div class="pnl-audio-tabs"><button type="button" data-go="audio-books" aria-current="'+(kind==="book"?"page":"false")+'">Sách nói</button><button type="button" data-go="audio-lessons" aria-current="'+(kind==="lesson"?"page":"false")+'">Bài nghe</button></div>'+playerHTML()+'<div class="pnl-audio-demo"><div><strong>Kiểm tra trình phát</strong><small>Đoạn thử kỹ thuật, không phải nội dung học tập.</small></div><button type="button" data-audio-demo>▶ Nghe thử</button></div><div data-audio-list><p class="pnl-audio-note">Đang tải danh mục…</p></div>'+localHTML()+(editor?previewHTML():"")+'</section>';
  shBindPage(m);const root=m.querySelector("[data-pnl-audio]");const a={route:id,cid,kind,root,audio:root.querySelector("audio"),speed:root.querySelector("select"),owner:owner(),editor,item:null,lastSave:0};active=a;
  bindPlayer(a);if(window.PNLAudioUX)a.ux=PNLAudioUX.mount(a,{allowed,key,getProgress,time,html,choose:x=>choose(a,x)});
  const file=root.querySelector("[data-local-audio]");file.onchange=()=>{const f=file.files?.[0];if(!f)return;if(!/^audio\//i.test(f.type)&&!(/\.(mp3|m4a|wav|ogg|aac|flac|opus)$/i.test(f.name))){root.querySelector("[data-local-note]").textContent="Hãy chọn tệp âm thanh.";return}choose(a,{id:"local-audio",title:f.name,kind:"preview"},true,URL.createObjectURL(f));root.querySelector("[data-local-note]").textContent="Đang mở tệp trên thiết bị; chưa xuất bản.";file.value=""};
  if(kind==="lesson"&&cid&&window.PNLReader)a.reader=PNLReader.mount(a,{allowed,html});
  bindPreview(a);if(editor&&cid&&window.PNLAudioWorkbench)a.workbench=PNLAudioWorkbench.mount(root,cid,a.audio,kind);
  root.querySelector("[data-audio-demo]").onclick=()=>choose(a,DEMO);
  load().then(items=>{if(active===a&&request===token&&root.isConnected)draw(a,items)}).catch(()=>{if(active!==a)return;const p=root.querySelector("[data-audio-list]");p.textContent="Không tải được danh mục âm thanh. ";const b=document.createElement("button");b.type="button";b.textContent="Thử lại";b.onclick=()=>{p.textContent="Đang tải lại…";load().then(items=>{if(active===a)draw(a,items)}).catch(()=>{if(active===a){p.textContent="Vẫn chưa tải được danh mục. ";p.append(b)}})};p.append(b)});
  return true
}
window.addEventListener("pagehide",()=>save(active));
document.addEventListener("visibilitychange",()=>{if(document.hidden)save(active)});
window.addEventListener("storage",e=>{if(e.key!=="pnlib-ma-lop"||!active)return;const old=active;active=null;dispose(old);session=loadSession();if(!okSession(session)||(session.han&&todayISO()>session.han))session=null;route(old.kind==="all"?"audio-library":old.kind==="book"?"audio-books":"audio-lessons")});
window.PNLAudio={route:open,leave};
})();