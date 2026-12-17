/* Phase 3 listening controls. Account-local state, no new collection. */
(function(){
"use strict";
const K={lesson:"Bài giảng nghe",book:"Sách nói",podcast:"Podcast"};
const norm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[đĐ]/g,"d").toLowerCase().trim();
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k)||"null")??f}catch(e){return f}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
function mount(a,api){
 const r=a.root,player=r.querySelector("[data-audio-player]"),au=a.audio,prefix="pnl.audio.ux."+a.owner+".";
 const filters=document.createElement("div");filters.className="pnl-audio-filters";
 filters.innerHTML='<label>Tìm bài nghe<input type="search" data-au-query placeholder="Tên bài, học phần…"></label><label>Loại học liệu<select data-au-kind><option value="all">Tất cả</option>' +(a.kind==='all'?'<option value="lesson">Bài giảng nghe</option><option value="book">Sách nói</option><option value="podcast">Podcast</option>':a.kind==='book'?'':'<option value="lesson">Bài giảng nghe</option><option value="podcast">Podcast</option>')+ '<option value="fav">Yêu thích</option><option value="resume">Đang nghe</option><option value="done">Đã nghe xong</option></select></label>';
 r.querySelector("[data-audio-list]").before(filters);
 const panel=document.createElement("div");panel.className="pnl-audio-extra";
 panel.innerHTML='<div class="pnl-audio-actions"><label>Hẹn dừng <select data-au-sleep><option value="0">Tắt</option><option value="15">15 phút</option><option value="30">30 phút</option><option value="45">45 phút</option><option value="60">60 phút</option></select></label><small data-au-sleep-note></small></div><div data-au-personal hidden><div class="pnl-audio-actions"><button type="button" data-au-fav>♡ Yêu thích</button><button type="button" data-au-mark>＋ Đánh dấu</button></div><div data-au-marks></div></div><details data-au-transcript hidden><summary>Lời bài nghe</summary><div data-au-text></div></details>';
 player.append(panel);
 const q=s=>r.querySelector(s),favKey=x=>prefix+"fav."+x.id,markKey=x=>prefix+"marks."+x.id+"."+x.version;
 const favorite=x=>read(favKey(x),false)===true;
 const marks=x=>{const v=read(markKey(x),[]);return Array.isArray(v)?v.filter(n=>Number.isFinite(n)&&n>=0).slice(0,100):[]};
 let items=[],chosen=null,deadline=0,timer=null,cues=[],dead=false,seq=0,prev=null,heard=0,counted=false;
 const ready=x=>x.reviewState==="ready"&&api.allowed(x.course);
 const progress=x=>read(api.key(x),{})||{};
 function toggle(x){put(favKey(x),!favorite(x));draw(items);showMarks()}
 function stopTimer(){clearTimeout(timer);timer=null;deadline=0;q("[data-au-sleep-note]").textContent="";q("[data-au-sleep]").value="0"}
 function checkTimer(){if(dead||!deadline)return;if(Date.now()>=deadline){stopTimer();au.pause();q("[data-au-sleep-note]").textContent="Đã dừng theo hẹn giờ."}}
 function showMarks(){
   const visible=chosen&&!a.local&&chosen.course&&ready(chosen);
   q("[data-au-personal]").hidden=!visible;
   const list=q("[data-au-marks]");list.replaceChildren();if(!visible)return;
   const f=q("[data-au-fav]");f.textContent=favorite(chosen)?"♥ Đã yêu thích":"♡ Yêu thích";f.setAttribute("aria-pressed",String(favorite(chosen)));
   const item=chosen;
   for(const n of marks(item)){const row=document.createElement("span");row.className="pnl-audio-mark";const b=document.createElement("button");b.type="button";b.textContent=api.time(n);b.onclick=()=>{if(chosen===item&&Number.isFinite(au.duration))au.currentTime=Math.min(n,au.duration)};const del=document.createElement("button");del.type="button";del.textContent="×";del.setAttribute("aria-label","Xóa đánh dấu "+api.time(n));del.onclick=()=>{put(markKey(item),marks(item).filter(v=>v!==n));showMarks()};row.append(b,del);list.append(row)}
 }
 async function showTranscript(item){
   const token=++seq,details=q("[data-au-transcript]"),body=q("[data-au-text]");details.hidden=true;details.open=false;body.replaceChildren();cues=[];
   if(a.local||!item.course||!ready(item)||!/^data\/audio\/transcripts\/[a-z0-9-]+\.json$/.test(item.transcript||""))return;
   try{const res=await fetch(item.transcript,{cache:"no-cache"});if(!res.ok)throw Error("Bản lời không khả dụng");const x=await res.json();if(dead||seq!==token)return;
     const data=Array.isArray(x.cues)?x.cues:[];
     const valid=data.length>0&&data.length<=1000&&data.every((z,i)=>z&&Number.isFinite(z.start)&&z.start>=0&&z.start<item.duration&&(!i||z.start>data[i-1].start)&&typeof z.text==="string"&&z.text.length<=3000);
     if(valid){cues=data.map(z=>{const b=document.createElement("button");b.type="button";b.className="pnl-audio-cue";b.textContent=api.time(z.start)+" · "+z.text;b.onclick=()=>{if(chosen===item&&Number.isFinite(au.duration))au.currentTime=z.start};body.append(b);return {start:z.start,b}})}
     else if(typeof x.text==="string"){const p=document.createElement("div");p.className="pnl-audio-transcript";p.textContent=x.text;body.append(p)}
     details.hidden=!body.childNodes.length
   }catch(e){if(!dead&&seq===token){body.textContent="Không tải được bản lời.";details.hidden=false}}
 }
 function draw(list){
   items=list;const out=q("[data-audio-list]");out.replaceChildren();
   const mode=q("[data-au-kind]").value,term=norm(q("[data-au-query]").value);
   const inKind=x=>a.kind==="all"||(a.kind==="book"?x.kind==="book":x.kind!=="book");
   const allowed=list.filter(x=>inKind(x)&&(!a.cid||x.course===a.cid)&&ready(x));
   const rows=allowed.filter(x=>(mode==="all"||x.kind===mode||mode==="fav"&&favorite(x)||mode==="resume"&&api.getProgress(x)>0||mode==="done"&&progress(x).completed)&&(!term||norm([x.title,course(x.course)?.name,K[x.kind],x.chapter?"Chương "+x.chapter:""].join(" ")).includes(term)));
   rows.sort((x,y)=>mode==="resume"?(progress(y).at||0)-(progress(x).at||0):(Number(x.chapter)||0)-(Number(y.chapter)||0)||(Number(x.order)||0)-(Number(y.order)||0)||x.title.localeCompare(y.title,"vi"));
   if(!rows.length){const p=document.createElement("p");p.className="pnl-audio-empty";p.textContent=allowed.length?"Không có bài nghe phù hợp.":(a.kind==="book"?"Chưa có sách nói được kiểm duyệt và xuất bản.":"Chưa có bài thu âm được kiểm duyệt và xuất bản. Chọn học phần để nghe nội dung bằng giọng thiết bị nếu được hỗ trợ.");out.append(p)}
   for(const x of rows){const line=document.createElement("div");line.className="pnl-audio-line";const b=document.createElement("button");b.type="button";b.dataset.episode=x.id;b.className="pnl-audio-episode"+(chosen?.id===x.id?" current":"");b.innerHTML='<span class="pnl-audio-play">▶</span><span><strong>'+api.html(x.title)+'</strong><small>'+api.html([!a.cid?course(x.course)?.name:"",K[x.kind],x.chapter?"Chương "+x.chapter:"",api.time(x.duration),progress(x).completed?"Đã nghe xong":api.getProgress(x)>0?"Nghe tiếp từ "+api.time(api.getProgress(x)):""].filter(Boolean).join(" · "))+'</small></span><span>›</span>';b.onclick=()=>api.choose(x);const fav=document.createElement("button");fav.type="button";fav.className="pnl-audio-fav";fav.textContent=favorite(x)?"♥":"♡";fav.setAttribute("aria-pressed",String(favorite(x)));fav.setAttribute("aria-label","Yêu thích "+x.title);fav.onclick=()=>toggle(x);line.append(b,fav);out.append(line)}
   if(a.editor){const stale=list.filter(x=>inKind(x)&&(!a.cid||x.course===a.cid)&&x.reviewState!=="ready"&&api.allowed(x.course));if(stale.length){const box=document.createElement("div");box.className="pnl-audio-review";box.textContent="Cần duyệt lại: "+stale.length+" bài";for(const x of stale){const p=document.createElement("p");p.textContent=x.title+" · "+x.reviewReason;box.append(p)}out.append(box)}}
   if(!a.cid&&mode==="all"){const grid=document.createElement("div");grid.className="pnl-audio-grid";const h=document.createElement("h3");h.textContent="Theo học phần";out.append(h);for(const c of COURSES.filter(c=>!c.hidden&&shCourseReady(c)&&(!term||norm(c.name).includes(term)))){const b=document.createElement("button");b.type="button";b.className="pnl-audio-course";const yes=api.allowed(c.id),n=allowed.filter(x=>x.course===c.id).length;b.innerHTML="<strong>"+api.html(c.name)+"</strong><small>"+(yes?(n?n+(a.kind==="book"?" sách nói":" bài nghe"):(a.kind==="book"?"Chưa có sách nói":"Mở nội dung đọc")):"Yêu cầu quyền học phần")+"</small><span>"+(yes?"›":"🔒")+"</span>";b.onclick=()=>route("aud:"+c.id+(a.kind==="book"?":book":""));grid.append(b)}out.append(grid)}
 }
 q("[data-au-query]").oninput=()=>draw(items);q("[data-au-kind]").onchange=()=>draw(items);
 q("[data-au-sleep]").onchange=e=>{const n=Number(e.target.value);stopTimer();if(![15,30,45,60].includes(n))return;e.target.value=String(n);deadline=Date.now()+n*60000;q("[data-au-sleep-note]").textContent="Dừng sau "+n+" phút";timer=setTimeout(checkTimer,n*60000)};
 q("[data-au-fav]").onclick=()=>{if(chosen&&ready(chosen))toggle(chosen)};
 q("[data-au-mark]").onclick=()=>{if(!chosen||!ready(chosen)||au.readyState<1)return;const n=Math.floor(au.currentTime),v=marks(chosen);if(!v.includes(n)&&v.length<100)put(markKey(chosen),[...v,n].sort((x,y)=>x-y));showMarks()};
 const tick=()=>{checkTimer();const t=au.currentTime;let active=-1;for(let i=0;i<cues.length&&cues[i].start<=t;i++)active=i;cues.forEach((z,i)=>z.b.classList.toggle("on",i===active));const now=Date.now(),last=prev;prev={t,now};if(!last||au.paused||au.seeking||!chosen||!ready(chosen)||a.local||counted||session?.admin||session?.gv||isOwner)return;const dt=t-last.t,wall=(now-last.now)/1000;if(dt>0&&wall>0&&wall<5&&dt<=wall*au.playbackRate+.35)heard+=dt;if(heard>=10&&window.PNLTraffic&&document.visibilityState==="visible"){counted=true;for(const k of ["audio-all","audio-"+chosen.kind,"audio-hp-"+chosen.course].filter(PNLTraffic.scopeOk))void PNLTraffic.record(k)}};
 const onSeek=()=>{prev=null};const vis=()=>{if(!document.hidden)checkTimer()};
 au.addEventListener("timeupdate",tick);au.addEventListener("seeking",onSeek);document.addEventListener("visibilitychange",vis);
 const previousSpeed=read(prefix+"speed",1);if([.75,1,1.25,1.5,2].includes(previousSpeed))a.speed.value=String(previousSpeed);
 a.speed.addEventListener("change",()=>put(prefix+"speed",Number(a.speed.value)));
 return {draw,chosen(item){chosen=item;prev=null;heard=0;counted=false;showMarks();void showTranscript(item);if(items.length)draw(items)},ended(){draw(items)},dispose(){dead=true;seq++;stopTimer();au.removeEventListener("timeupdate",tick);au.removeEventListener("seeking",onSeek);document.removeEventListener("visibilitychange",vis)}}
}
window.PNLAudioUX={mount};
})();