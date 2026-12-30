/* PHÚC NGUYÊN LIBRARY — khung trang theo PND và chế độ quản trị gộp chung (14/11/2026)
   - Đăng nhập Google bằng tài khoản quản trị: hiện nút thêm/sửa ngay trên trang (học phần, chương, tài liệu, thư mục, liên kết, kiểm tra định kỳ).
   - Sinh viên, giảng viên đăng nhập tài khoản (trang lop/): chỉ đọc học phần của lớp. 27/11/2026: bỏ mã lớp.
   Dữ liệu Firestore (dự án phuc-nguyen-library):
     pnl_hp/{id}, pnl_hp_ch/{id}__{NN}  học phần thêm mới / phần bổ sung, nội dung chương (dàn ý, mind map, tóm tắt)
     pnl_docs/{id}     tài liệu: {title,url,driveId,mime,course,folder,star,note,added}
     pnl_folders/{id}  thư mục tài liệu trong học phần: {name,course,parent,order}
     pnl_links/{id}    liên kết thông dụng ở trang chủ: {name,url,order}
     pnl_ma/{MÃ}       mã lớp cũ (đã bỏ 27/11/2026; chỉ còn trong Sao lưu)
   Tệp này được nạp TRƯỚC mã chính của index.html; các biến COURSES, TL, route, session… dùng tại thời điểm gọi. */
"use strict";
const SH={fs:null,docs:[],folders:[],links:[],hp:{},loaded:false,ma:null,layout:{}};
const SH_CLIENT_ID="842652271567-7d5orqj763rlrsiu2kq4ne0170fp9dsr.apps.googleusercontent.com";
const SH_DEF_LINKS=[{id:"_pnd",name:"Phúc Nguyên Digital (PND)",url:"https://luuhuongnnpl-apag.github.io/PN-degital/",c:["#173f66","#3c6ea3"],ab:"PND"},
  {id:"_tvpl",name:"Thư viện pháp luật",url:"https://thuvienphapluat.vn/",c:["#8a1c1c","#c0392b"],ab:"TVPL"}];
const SH_PALETTE=["#1d5677","#3d7fc1","#6fa8d6","#2e7d6b","#7aa62e","#e3b928","#e08a3c","#c0392b","#8e2c3f","#6a3fa0","#4a5d8a","#3e4a57","#8a5a1e","#607d8b"];
const SH_STATUS={an:["Ẩn","Chỉ quản trị thấy"],sap:["Sắp có","Hiện trong danh mục, ghi Sắp có"],mo:["Đã ban hành","Hiện là học phần đã ban hành; giữ nguyên quyền theo lớp/học phần"]};
/* Thứ tự học trong mỗi học phần (14/11/2026): Tóm tắt → Mind map → Câu hỏi lý thuyết → Câu hỏi tình huống → Thi thử → Văn bản */
/* 30/11/2026: thêm "Bài giảng" (e-learning: slide, video, câu hỏi nhanh — assets/pnl-bg.js) đứng đầu */
const SH_TASKS=[["lotrinh","Lộ trình học","Học và luyện tập theo chương",["#254b73","#537899"],"tree"],["baigiang","Bài giảng","Slide, video, câu hỏi nhanh",["#8e2c3f","#c4566a"],"play"],["tomtat","Tóm tắt lý thuyết","Cây kiến thức có cơ sở pháp lý",["#6a3fa0","#9a73c9"],"tree"],["mindmap","Mind map","Sơ đồ tư duy từng chương",["#a5402d","#d36d52"],"map"],
  ["luyentap","Câu hỏi lý thuyết","Theo chương, mức độ",["#1f527d","#5c8fbf"],"q"],["tinhhuong","Câu hỏi tình huống","Vận dụng giải quyết vụ việc",["#2f6f4f","#58a37a"],"case"],
  ["thithu","Thi thử","Đề trộn ngẫu nhiên, chấm điểm",["#173f66","#3c6ea3"],"exam"],["vandap","Vấn đáp","Vòng quay câu hỏi, gợi ý trả lời",["#7a3b6e","#a8679b"],"wheel"],["vanban","Văn bản, án lệ","Văn bản hiện hành, án lệ",["#8a5a1e","#c08a45"],"law"],["daluu","Câu hỏi đã lưu","Sổ tay ôn tập trên thiết bị",["#254b73","#537899"],"bookmark"],["lichsu","Tiến trình tự ôn","Kết quả luyện tập và thi thử",["#254b73","#537899"],"chart"]];
const SH_ICON={play:'<rect x="3" y="5" width="18" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M10 9l5 2.5-5 2.5z" fill="currentColor"/><path d="M8 21h8" stroke="currentColor" stroke-width="1.7"/>',exam:'<path d="M6 3h9l4 4v14H6z" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M9 11l2 2 4-4M9 17h7" stroke="currentColor" stroke-width="1.7" fill="none"/>',
  q:'<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M9.5 9.5a2.5 2.5 0 115 .5c0 1.6-2.5 2-2.5 3.5M12 17h.01" stroke="currentColor" stroke-width="1.8" fill="none"/>',
  case:'<path d="M4 7h16v12H4zM9 7V5h6v2" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M4 12h16" stroke="currentColor" stroke-width="1.7"/>',
  law:'<path d="M12 3v18M5 7h14M5 7l-3 7a3 3 0 006 0zM19 7l-3 7a3 3 0 006 0zM8 21h8" fill="none" stroke="currentColor" stroke-width="1.6"/>',
  tree:'<path d="M5 4h6v5H5zM13 10h6v5h-6zM13 17h6v4h-6zM8 9v10h5M8 12.5h5" fill="none" stroke="currentColor" stroke-width="1.6"/>',
  map:'<circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="4.5" cy="5" r="2" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="19.5" cy="5" r="2" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="4.5" cy="19" r="2" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="19.5" cy="19" r="2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M9.6 10.2L6 6.4M14.4 10.2L18 6.4M9.6 13.8L6 17.6M14.4 13.8L18 17.6" stroke="currentColor" stroke-width="1.4"/>',
  folder:'<path d="M3 6h7l2 2h9v11H3z" fill="none" stroke="currentColor" stroke-width="1.7"/>'};
/* 01/12/2026: mục Vấn đáp chỉ hiện ở học phần đã có bộ câu hỏi vấn đáp (data/van-dap/<id>.json, meta.vandap trong hp/<id>.html) */
SH_ICON.audio='<path d="M3 14v-3a9 9 0 0118 0v3M3 13h4v7H5a2 2 0 01-2-2zM21 13h-4v7h2a2 2 0 002-2z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>';
const SH_VD=new Set(["luat-dan-su"]);
const shTasks=cid=>SH_TASKS.filter(t=>t[0]!=="vandap"||SH_VD.has(cid));
SH_ICON.wheel='<circle cx="12" cy="13" r="8.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 13V4.5M12 13l7.4 4.2M12 13l-7.4 4.2" stroke="currentColor" stroke-width="1.5"/><circle cx="12" cy="13" r="1.8" fill="currentColor"/><path d="M10 1.5h4L12 4z" fill="currentColor"/>';
SH_ICON.bookmark='<path d="M6 4h12v16l-6-4-6 4z" fill="none" stroke="currentColor" stroke-width="1.7"/>';
SH_ICON.chart='<path d="M4 19h16M7 16V9M12 16V5M17 16v-4" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>';
const shSvg=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${SH_ICON[k]||""}</svg>`;
const SH_HOME_IC='<span class="ic-home" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 10.6L12 3l9 7.6V20a1 1 0 01-1 1h-5.5v-6h-5v6H4a1 1 0 01-1-1z" fill="currentColor"/></svg></span>';
const shAdmin=()=>typeof isOwner!=="undefined"&&isOwner&&typeof FBW!=="undefined"&&FBW;
/* 27/11/2026: giảng viên (đăng nhập ở lop/) sửa nội dung học phần được giao: tài liệu (dán liên kết), thư mục, tóm tắt & mind map chương.
   Quy tắc Firestore kiểm tra lại phạm vi ở máy chủ. */
const shGvAny=()=>typeof session!=="undefined"&&!!session&&!!session.gv&&typeof FBW!=="undefined"&&FBW;
const shEdit=cid=>shAdmin()||(shGvAny()&&!!cid&&Array.isArray(session.gvHp)&&session.gvHp.includes(cid));
const shNow=()=>new Date().toISOString();
const shPad=n=>String(n).padStart(2,"0");
const shChId=(id,n)=>id+"__"+shPad(n);
function shSlug(s){return String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/đ/g,"d").replace(/Đ/g,"D").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,60)}
function shToast(t,ms){let el=document.querySelector(".toast2");if(!el){el=document.createElement("div");el.className="toast2";el.setAttribute("role","status");document.body.appendChild(el)}
  el.textContent=t;el.hidden=false;clearTimeout(shToast._t);shToast._t=setTimeout(()=>el.hidden=true,ms||3400)}
function shArm(btn,label,fn){btn.addEventListener("click",async e=>{e.stopPropagation();if(btn.dataset.armed!=="1"){btn.dataset.armed="1";const old=btn.textContent;btn.textContent=label||"Bấm lần nữa";btn.classList.add("armed");
  setTimeout(()=>{if(btn.isConnected&&btn.dataset.armed==="1"){btn.dataset.armed="";btn.textContent=old;btn.classList.remove("armed")}},4000);return}
  btn.dataset.armed="";btn.disabled=true;try{await fn()}catch(err){shToast("Chưa thực hiện được: "+(err.message||err))}finally{if(btn.isConnected)btn.disabled=false}})}
const shErrMsg=ex=>ex&&ex.code==="permission-denied"?"tài khoản chưa có quyền ghi (đăng nhập Google quản trị).":(ex&&ex.message)||String(ex);

/* ================= Nạp dữ liệu ================= */
async function shLoad(fs){SH.fs=fs;
  const get=async(n,q)=>{try{return (await (q||fs.collection(n)).get()).docs.map(d=>Object.assign({id:d.id},d.data()||{}))}catch(e){console.warn(n,e&&e.code);return []}};
  [SH.docs,SH.folders,SH.links]=await Promise.all([get("pnl_docs"),get("pnl_folders"),get("pnl_links")]);
  try{SH.layout=(await fs.doc("pnl_meta/layout").get()).data()||{}}catch(e){SH.layout={}}
  SH.loaded=true;await shLoadAdmin();shApplyOrder();shRefresh()}
/* Thứ tự do quản trị kéo thả (pnl_meta/layout): học phần, 6 mục trong học phần, khung trang chủ */
function shApplyOrder(){const L=SH.layout||{};
  const byList=(arr,list,key)=>{if(!Array.isArray(list)||!list.length)return;const idx=new Map(list.map((x,i)=>[x,i]));const orig=new Map(arr.map((x,i)=>[x,i]));
    arr.sort((a,b)=>{const ia=idx.has(key(a))?idx.get(key(a)):1e4+orig.get(a),ib=idx.has(key(b))?idx.get(key(b)):1e4+orig.get(b);return ia-ib})};
  byList(COURSES,L.courses,c=>c.id);byList(SH_TASKS,L.tasks,t=>t[0]);
  if(Array.isArray(L.tasks)&&!L.tasks.includes("vandap")){const i=SH_TASKS.findIndex(t=>t[0]==="vandap"),v=SH_TASKS.splice(i,1)[0];SH_TASKS.splice(SH_TASKS.findIndex(t=>t[0]==="thithu")+1,0,v)}
  if(Array.isArray(L.tasks)&&!L.tasks.includes("baigiang")){const i=SH_TASKS.findIndex(t=>t[0]==="baigiang");if(i>0)SH_TASKS.unshift(SH_TASKS.splice(i,1)[0])}}
async function shSaveLayout(part){if(!shAdmin())return;Object.assign(SH.layout,part);
  try{await SH.fs.doc("pnl_meta/layout").set(part,{merge:true});shToast("Đã lưu vị trí mới.")}catch(ex){shToast("Chưa lưu được vị trí: "+shErrMsg(ex))}}
/* Kéo thả (chỉ quản trị): sắp xếp phần tử trong một hoặc nhiều khung chứa */
let SH_DRAG=null;
function shSortable(conts,sel,onDone,opt){opt=opt||{};conts=conts.filter(Boolean);if(!shAdmin()||!conts.length)return;
  conts.forEach(cont=>{cont["_dnd"+sel]={conts,onDone,opt};
    cont.querySelectorAll(sel).forEach(el=>{if(el.parentElement!==cont&&!opt.deep)return;el.classList.add("dnd");
      if(opt.handle){const h=el.querySelector(opt.handle);if(!h)return;h.addEventListener("mousedown",()=>{el.draggable=true});h.addEventListener("mouseup",()=>{el.draggable=false})}else el.draggable=true;
      el.addEventListener("dragstart",e=>{if(SH_DRAG)return;e.stopPropagation();SH_DRAG={el,sel,cont,moved:false};el.classList.add("dragging");e.dataTransfer.effectAllowed="move";try{e.dataTransfer.setData("text/plain","pnl")}catch(_){}});
      el.addEventListener("dragend",e=>{e.stopPropagation();el.classList.remove("dragging");if(opt.handle)el.draggable=false;const d=SH_DRAG;SH_DRAG=null;
        if(d&&d.moved){const cfg=d.cont["_dnd"+sel];cfg.onDone()}})});
    if(cont["_dndOn"+sel])return;cont["_dndOn"+sel]=true;
    cont.addEventListener("dragover",e=>{const d=SH_DRAG,cfg=cont["_dnd"+sel];if(!d||d.sel!==sel||!cfg||!cfg.conts.includes(d.cont)&&d.cont!==cont)return;
      e.preventDefault();e.dataTransfer.dropEffect="move";
      let over=e.target.closest&&e.target.closest(sel);if(over&&(!cont.contains(over)||over===d.el||over.contains(d.el)))over=over===d.el?null:over;
      if(over&&over!==d.el&&over.parentElement===cont){const r=over.getBoundingClientRect();const after=cfg.opt.axis==="x"?e.clientX>r.left+r.width/2:e.clientY>r.top+r.height/2;
        const ref=after?over.nextSibling:over;if(ref!==d.el&&d.el.nextSibling!==ref||d.el.parentElement!==cont){cont.insertBefore(d.el,ref);d.moved=true}}
      else if(!over&&cfg.conts.length>1&&d.el.parentElement!==cont){const tail=cfg.opt.before?cont.querySelector(cfg.opt.before):null;cont.insertBefore(d.el,tail);d.moved=true}});
    cont.addEventListener("drop",e=>{if(SH_DRAG&&SH_DRAG.sel===sel)e.preventDefault()})})}
async function shLoadAdmin(){if(!shAdmin()||!SH.fs)return;
  try{(await SH.fs.collection("pnl_hp").get()).docs.forEach(d=>{SH.hp[d.id]=shNormHp(Object.assign({id:d.id},d.data()||{}))})}catch(e){}
  Object.values(SH.hp).forEach(h=>{shApplyHp(h,true);shGhApply(h)});if(SH.loaded)shApplyOrder()}
/* Vẽ lại trang hiện tại, không đổi lịch sử duyệt; trang chủ mà đường dẫn đang trỏ tới trang khác (mở thẳng link) thì đi tới trang đó */
function shRerender(){if(typeof cur==="undefined"||document.querySelector("[data-chapter-editor]"))return;const h=decodeURIComponent((location.hash||"").slice(1));let t=cur;
  if(cur==="home"&&h&&h!=="home"&&(course(h)||tlParse(h)||shKnown(h)))t=h;
  ROUTE_POP=true;try{route(t)}finally{ROUTE_POP=false}}
function shRefresh(){shNav();shSide();if(typeof cur==="undefined")return;
  if(cur==="home"||shAudioRoute(cur)||course(cur)||/^tm:|^qt-|^tim:|^bg:|^aud:/.test(cur))shRerender()}
/* Ghép một học phần (Firestore) vào danh mục đang chạy */
/* 02/12/2026: học phần tạo trên Quản trị (kind "moi") nay đã có trang GitHub (có src) → coi là phần bổ sung, nội dung GitHub là gốc */
function shNormHp(h){if(h&&h.kind==="moi"&&COURSES.some(c=>c.id===h.id&&c.src))h.kind="bo-sung";return h}
function shApplyHp(h,adminView){if(!h||h.kind!=="moi")return;
  let e=COURSES.find(c=>c.id===h.id);
  if(!e){if(!h.pub&&!adminView)return;e={id:h.id,name:h.name,c:h.c||"#1d5677",dyn:true};const i=h.after?COURSES.findIndex(c=>c.id===h.after):-1;if(i>=0)COURSES.splice(i+1,0,e);else COURSES.push(e);if(!ALL.some(c=>c.id===h.id))ALL.push(e)}
  e.name=h.name;e.c=h.c||e.c;e.dyn=true;e.status=h.status||"an";e.hidden=!h.pub;e.img=h.img||"";
  if(!TL[h.id])TL[h.id]={name:h.name,review:h.id,chapters:[],laws:[],refs:[],cases:[]};
  TL[h.id].name=h.name;
  (h.chapters||[]).forEach(x=>{let c=TL[h.id].chapters.find(y=>y.n===x.n);if(!c){c={n:x.n,t:x.t,maps:[]};TL[h.id].chapters.push(c)}c.t=x.t;
    if(x.has&&(!x.draft||adminView)&&!c.loaded){c.dyn=true;c.loaded=false;c.maps=new Array(Math.max(1,x.nmaps|0)).fill(null)}});
  TL[h.id].chapters=TL[h.id].chapters.filter(c=>(h.chapters||[]).some(x=>x.n===c.n)).sort((a,b)=>a.n-b.n);
  const d=DOCS.find(x=>x.id===h.id);if(!d)DOCS.push({id:h.id,name:h.name,img:h.img||coverSVG(h.name,h.c||"#1d5677"),tl:h.id});else{d.name=h.name;d.img=h.img||coverSVG(h.name,h.c||"#1d5677")}}
/* Mọi học phần đều có trang ôn tập: học phần chưa có trang riêng dùng trang chung hp/hoc-phan.html */
function shSrc(c){return c.src||("hp/hoc-phan.html?id="+encodeURIComponent(c.id)+"&ten="+encodeURIComponent(c.name))}
function shHasMaps(id){return !!(TL[id]&&TL[id].chapters.some(x=>x.maps.length))}
function shCourseStatus(c){return c.hidden?"an":(c.status==="mo"||c.status==="sap")?c.status:(c.src||shHasMaps(c.id)?"mo":"sap")}
function shCourseReady(c){return shCourseStatus(c)==="mo"}

/* ================= Định tuyến ================= */
/* Trang ôn tập nhúng: chuyển mục bằng nút menu (đã ẩn) của trang ôn tập */
function shFrameTab(fr,tab,chapter=0,mode="",key=""){const go=()=>{try{const d=fr.contentDocument;if(!d)return false;d.documentElement.classList.add("pn-embed");if(shStudent())d.documentElement.style.setProperty("--f-display","var(--f-body)");if(typeof fr.contentWindow.PNLStudyOpen==="function"){if(!d.querySelector('.pn-menu [data-pn="'+tab+'"]'))return true;fr.contentWindow.PNLStudyOpen(tab,chapter,mode,key);return true}const b=d.querySelector('.pn-menu [data-pn="'+tab+'"]');if(b&&!chapter&&!mode&&!key){b.click();return true}}catch(e){}return false};
  if(!go()){let n=0;const t=setInterval(()=>{if(!fr.isConnected||go()||++n>50)clearInterval(t)},150)}}
// Không dùng quyền đọc học liệu thay cho tư cách thành viên lớp.
function shStudent(){return typeof session!=="undefined" && !!session?.sv && !shAdmin() && !session.gv}
function shAssigned(){
  return COURSES.filter(c=>!c.hidden && session.courses?.includes(c.id) && !needsCode(c.id))
}
function shClasses(cid){
  const ids=shStudent() && session.courses?.includes(cid) && session.courseClasses?.[cid];
  return Array.isArray(ids)?ids:[]
}
const SH_CLASS_TABS=[
  ["kiemtra","Kiểm tra định kỳ","exam"],["baitap","Bài tập & bảng tin","case"],
  ["diemdanh","Điểm danh","tree"],["diem","Điểm học phần","chart"]
];
const shClassChoice=new Map();
function shClassRoute(id,m){
  const [,cid,key]=id.split(":"), c=course(cid), ids=shClasses(cid);
  const tab=SH_CLASS_TABS.find(t=>t[0]===key);
  if(shStudent()&&c&&!c.hidden&&tab&&!ids.length){
    m.innerHTML='<section class="box sv-overview"><h2>'+esc(tab[1])+'</h2><p>Chưa tham gia lớp học</p><button type="button" class="b2" data-go="'+esc(cid)+'">← Tổng quan &amp; tài liệu</button></section>';
    return true
  }
  if(!c||c.hidden||!ids.length||!tab){
    m.innerHTML='<section class="box"><p class="empty">Không có lớp phù hợp. Hãy quay lại không gian học tập để kiểm tra quyền.</p><button class="b2" data-home>Trang chủ</button></section>';
    return true
  }
  const {ma}=shClassState(cid);
  const url="lop/?"+new URLSearchParams({nhung:"1",hp:cid,lop:ma})+"#sv/"+key;
  m.innerHTML='<iframe class="pnl-frame" title="'+esc(tab[1]+" · "+ma)+'" src="'+esc(url)+'"></iframe>';
  return true
}
function shClassState(cid){
  const ids=shClasses(cid);
  const slot=JSON.stringify([session.code,cid]);
  const selected=shClassChoice.get(slot), ma=ids.includes(selected)?selected:ids[0];
  return {ids,slot,ma}
}
function shStudentHeader(id){
  const head=document.getElementById("svCourseHeader");
  const cid=shStudent()&&!shAudioRoute(id)&&scopeForRoute(id);
  const c=cid&&course(cid);
  head.hidden=!c;
  head.innerHTML="";
  if(!c)return;
  const {ids,slot,ma}=shClassState(cid);
  const picker=ids.length?'<select data-sv-class aria-label="Chọn lớp">'+ids.map(x=>'<option value="'+esc(x)+'"'+(x===ma?' selected':'')+'>Lớp '+esc(x)+'</option>').join("")+'</select>':
    '<span class="sv-tag">Chưa tham gia lớp học</span>';
  head.innerHTML='<button type="button">← Không gian học tập</button><div><h1>'+esc(c.name)+'</h1>'+picker+'</div>';
  head.querySelector("button").onclick=()=>route("home");
  const sel=head.querySelector("select");
  if(sel)sel.onchange=()=>{
    if(!ids.includes(sel.value))return;
    shClassChoice.set(slot,sel.value);
    if(id.startsWith("lop:")||id===cid)route(id)
  };
}
function shScope(id){if(/^tim:/.test(id)||id==="tu-hoc"||id==="tien-trinh")return "";if(/^(on|qt|bg|aud|lop):/.test(id))return id.split(":")[1];if(/^tm:/.test(id)){const f=SH.folders.find(x=>x.id===id.slice(3));return f?f.course:""}if(/^qt-/.test(id))return "";return null}
function shAudioRoute(id){return ["audio-library","audio-books","audio-lessons"].includes(id)||/^aud:/.test(id)}
function shKnown(id){return !!(id&&(id==="tu-hoc"||id==="tien-trinh"||shAudioRoute(id)||/^(on|tm|tim|qt|bg|lop):/.test(id)||/^qt-(ma|dg|sl|gy)$/.test(id)))}
function shRoute(id,m){
  const lay=document.getElementById("layout");if(lay)lay.classList.toggle("no-tools",id!=="home");
  if(id.startsWith("lop:"))return shClassRoute(id,m);
  if(id==="tu-hoc"||id==="tien-trinh"){m.innerHTML=shStudyHTML(id==="tien-trinh");shBindPage(m);return true}
  if(/^on:/.test(id)){const [,cid,tab,n,mode0,key0]=id.split(":");const chapter=+n||0,mode=mode0||"",key=key0||"";const c=course(cid);if(!c){route("home");return true}
    if(tab==="mindmap"){route("tl-"+cid);return true}
    if(tab==="audio"){route("aud:"+cid);return true}
    const old=m.querySelector("iframe.pnl-frame[data-cid='"+cid+"']");
    if(old){m.querySelector(".chead").outerHTML=shCourseHead(cid,tab);shBindPage(m);shFrameTab(old,tab,chapter,mode,key);return true}
    m.innerHTML=shCourseHead(cid,tab)+`<iframe class="pnl-frame" data-cid="${esc(cid)}" src="${shSrc(c).split("#")[0]}${tab?"#"+tab:""}" title="Ôn tập ${esc(c.name)}"></iframe>`;
    const fr=m.querySelector("iframe.pnl-frame");fr.addEventListener("load",()=>{try{fr.contentDocument.documentElement.classList.add("pn-embed")}catch(e){}shFrameTab(fr,tab,chapter,mode,key)});shBindPage(m);return true}
  if(shAudioRoute(id)){if(window.PNLAudio)return PNLAudio.route(id,m);m.innerHTML='<section class="box"><h2 class="box-title">Thư viện âm thanh</h2><p class="empty">Không tải được trình phát. Hãy tải lại trang.</p><button class="b2" data-home>Về trang chủ</button></section>';return true}
  if(/^bg:/.test(id)&&typeof bgRoute==="function")return bgRoute(id,m);
  if(/^qt:/.test(id)){const [,cid,k]=id.split(":");const c=course(cid);if(!c||!shEdit(cid)){m.innerHTML='<section class="box"><p class="empty">Đang xác định quyền quản trị học phần. Nếu chưa đăng nhập, hãy đăng nhập tài khoản được cấp quyền.</p></section>';return true}
    if(k==="chuong"){m.innerHTML=shCourseHead(cid,"qt-chuong")+`<section class="box"><h2 class="box-title">${esc(c.name)} · Biên soạn<span class="sp"></span>${shAdmin()?`<button type="button" class="b2 sm" data-editcourse="${esc(cid)}">Thiết lập học phần</button>`:""}</h2>${shChapterAdminHTML(c)}</section>`;shBindPage(m);shGhLoad(c);return true}
    const hash=k==="nh"?"#nganhang/"+encodeURIComponent(cid):"#hocphan/"+encodeURIComponent(cid);
    m.innerHTML=shCourseHead(cid,"qt-"+k)+`<iframe class="pnl-frame" src="lop/?nhung=1${hash}" title="Quản trị ${esc(c.name)}"></iframe>`;shBindPage(m);return true}
  if(/^tm:/.test(id)){m.innerHTML=shFolderHTML(id.slice(3));shBindPage(m);return true}
  if(/^tim:/.test(id)){m.innerHTML=shSearchBar(id.slice(4))+shSearchHTML(id.slice(4));shBindPage(m);return true}
  if(id==="qt-ma"){route("home");return true} /* 27/11/2026: bỏ mã lớp */
  if(id==="qt-dg"){m.innerHTML=shGuard()||`<section class="box"><h2 class="box-title">Quản trị kiểm tra định kỳ<span class="sp"></span><a class="b2 sm" href="danh-gia/#quan-tri" target="_blank" rel="noopener">Mở thẻ mới ↗</a></h2><iframe src="danh-gia/?nhung=1#quan-tri" title="Quản trị kiểm tra định kỳ" style="width:100%;height:calc(100vh - 220px);min-height:640px;border:1px solid var(--p-line);border-radius:6px"></iframe></section>`;shBindPage(m);return true}
  if(id==="qt-sl"){m.innerHTML=shGuard()||shBackupHTML();if(shAdmin())shBackupBind(m);else shBindPage(m);return true}
  const c=course(id);if(c){m.innerHTML=shCourseHTML(c);shBindPage(m);if(shStudent())shStudentNotice(c.id,m);return true}
  return false}
function shGuard(){return shAdmin()?"":`<section class="box"><h2 class="box-title">Dành cho quản trị</h2><p class="empty">Đăng nhập Google bằng tài khoản quản trị để dùng chức năng này.</p><div class="page-tools"><button type="button" class="hl" data-glogin>Đăng nhập Google</button><button type="button" data-home>Về trang chủ</button></div></section>`}
function shCrumbs(parts){return `<div class="crumbs"><a class="home-link" data-home>${SH_HOME_IC}Trang chủ</a>${parts.map((p,i)=>`<span>/</span>`+(i===parts.length-1||!p[1]?`<span>${esc(p[0])}</span>`:`<a data-go="${esc(p[1])}">${esc(p[0])}</a>`)).join("")}</div>`}

/* ================= Khung: thanh trên, danh mục, cột phải ================= */
function shWho(){const w=document.getElementById("who"),act=document.getElementById("topAct");if(!w||!act)return;
  const adm=shAdmin(),acc=!adm&&session&&!session.admin&&(session.sv||session.gv)?session:null;
  w.textContent=adm?"Quản trị · "+((fbAuth&&fbAuth.currentUser&&fbAuth.currentUser.email)||""):acc?(acc.gv?"Giảng viên · ":"Sinh viên · ")+(acc.label||""):"";
  act.querySelectorAll("[data-dyn]").forEach(x=>x.remove());
  /* tài khoản lớp (sinh viên) / giảng viên: nút Quản trị mở không gian của mình ở lop/; Đăng xuất hủy phiên ở trang Lớp học rồi quay về */
  if(acc){w.insertAdjacentHTML("afterend",'<a class="tbtn hl" data-dyn href="lop/'+(acc.gv?"#home":"#sv")+'" style="text-decoration:none">Quản trị</a><a class="tbtn" data-dyn href="lop/?out=1" style="text-decoration:none">Đăng xuất</a>');return}
  w.insertAdjacentHTML("afterend",adm?'<a class="tbtn hl" data-dyn href="lop/#home" style="text-decoration:none">Quản trị</a><button type="button" class="tbtn" data-dyn data-out>Đăng xuất</button>':'<button type="button" class="tbtn hl" data-dyn data-in>Đăng nhập</button>');
  act.querySelectorAll("[data-in]").forEach(b=>b.onclick=shLoginDlg);
  act.querySelectorAll("[data-out]").forEach(b=>b.onclick=()=>shLogout())}
function shLoginDlg(){const d=shDlg("Đăng nhập",`<p class="note2">Sinh viên và giảng viên đăng nhập bằng <b>tài khoản</b> được cấp. Chưa có tài khoản thì không có quyền đăng nhập.</p>
    <div class="row2"><a class="b2 pri" href="lop/" style="justify-content:center;padding:14px;text-decoration:none">🎓 Sinh viên, giảng viên: đăng nhập tài khoản</a><button type="button" class="b2" data-google style="justify-content:center;padding:14px">🔑 Quản trị: đăng nhập Google</button></div>
    <p class="muted">Sinh viên: ID là mã sinh viên, mật khẩu do giảng viên cấp. Giảng viên: ID và mật khẩu do quản trị cấp.</p>`,`<button type="button" class="b2" data-x>Đóng</button>`);
  d.querySelector("[data-google]").onclick=()=>{d.close();shLogin()}}
async function shLogin(){if(!fbAuth){shToast("Chưa kết nối máy chủ, tải lại trang rồi thử lại.");return}
  const p=new firebase.auth.GoogleAuthProvider();p.setCustomParameters({prompt:"select_account",login_hint:FB_ADMIN_EMAILS[0]});
  try{const r=await fbAuth.signInWithPopup(p);UID=r.user.uid;isOwner=fbIsAdmin(r.user);
    if(!isOwner){const em=r.user.email;await fbAuth.signOut();shToast("Tài khoản "+em+" không phải quản trị. Hãy chọn "+FB_ADMIN_EMAILS[0]+".",6000);return}
    grantAdmin();renderWho();await shLoadAdmin();shToast("Đã đăng nhập quản trị.");shRefresh()}
  catch(err){if(err.code==="auth/popup-blocked"||err.code==="auth/operation-not-supported-in-this-environment"){fbAuth.signInWithRedirect(p);return}
    if(err.code!=="auth/popup-closed-by-user"&&err.code!=="auth/cancelled-popup-request")shToast("Chưa đăng nhập được ("+(err.code||"lỗi mạng")+").")}}
async function shLogout(){if(!confirm("Đăng xuất quản trị trên máy này? (đăng xuất chung PNL, PNW, PND)"))return;try{await fbAuth.signOut()}catch(e){}location.href=location.pathname}
/* 11/12/2026 (sếp yêu cầu): vào một học phần thì thanh bên đổi thành mục lục của học phần đó (nội dung học tập + quản trị),
   bấm mục nào mở ngay ở khung nội dung bên phải — bỏ danh sách học phần, ô thẻ và thanh tab ngang lặp lại. */
function shTaskOn(cid){if(typeof cur==="undefined")return "";if(cur===cid)return "home";const p=String(cur).split(":");
  if(p[0]==="lop"&&p[1]===cid)return "lop-"+p[2];if(p[0]==="on"&&p[1]===cid)return p[2]||"";if(p[0]==="bg"&&p[1]===cid)return "baigiang";if(p[0]==="qt"&&p[1]===cid)return "qt-"+p[2];const t=tlParse(cur);if(t&&t.k===cid)return "mindmap";return ""}
function shCourseNav(nav,cid){const c=course(cid)||{id:cid,name:cid};const has=shHasMaps(cid),on=shTaskOn(cid),ed=shEdit(cid);
  const it=(k,go,ic,t,off,col)=>`<button type="button" class="cat ctask${on===k?" on":""}${off?" soon":""}" ${off?"disabled":`data-go="${esc(go)}"`}>${ic?`<span class="tic" style="--c1:${col||"#1d5677"}">${ic}</span>`:""}<span class="nm">${t}</span>${off?'<span class="tag">Đang soạn</span>':""}</button>`;
  let h=`<button type="button" class="cat back" data-home>← ${shStudent()?"Không gian học tập":"Tất cả học phần"}</button>
    <div class="chd"><span class="dot" style="background:${esc(c.c||"#1d5677")}"></span><b>${esc(c.name)}</b></div>
    ${it("home",cid,shSvg("folder"),"Tổng quan &amp; tài liệu")}
    ${shStudent()?'<div class="nav-h">Lớp học</div>'+SH_CLASS_TABS.map(([k,t,ic])=>it("lop-"+k,"lop:"+cid+":"+k,shSvg(ic),esc(t))).join(""):""}
    <div class="nav-h">Nội dung học tập</div>`+shTasks(cid).map(([k,t,,col,ic])=>(shStudent()&&k==="daluu"?'<div class="nav-h">Tự ôn</div>':"")+it(k,k==="mindmap"&&!has&&ed?"qt:"+cid+":chuong":shTaskHref(cid,k),shSvg(shStudent()&&k==="tomtat"?"folder":ic),t,k==="mindmap"&&!has&&!ed,col[0])).join("");
  if(ed)h+=`<div class="nav-h">Quản trị học phần</div>${it("qt-chuong","qt:"+cid+":chuong","","🗺 Tóm tắt &amp; mind map")}${it("qt-nh","qt:"+cid+":nh","","❓ Ngân hàng câu hỏi")}${it("qt-lop","qt:"+cid+":lop","","🏫 Lớp &amp; kiểm tra định kỳ")}${shAdmin()?`<button type="button" class="cat ctask" data-editcourse="${esc(cid)}"><span class="nm">✎ Sửa học phần</span></button>`:""}`;
  nav.innerHTML=h;nav.classList.add("incourse");const an=document.getElementById("adminNav");if(an)an.hidden=true;
  shBindNav();nav.querySelectorAll("[data-editcourse]").forEach(b=>b.onclick=()=>shCourseDlg(SH.hp[b.dataset.editcourse]||null,b.dataset.editcourse))}
function shNav(){const nav=document.getElementById("catNav");if(!nav||typeof COURSES==="undefined")return;const adm=shAdmin();
  const curC=typeof cur==="undefined"||shAudioRoute(cur)?"":(shScope(cur)||(course(cur)?cur:(tlParse(cur)||{}).k||""));
  if(curC&&course(curC)&&cur!=="home"&&!/^tim:/.test(cur)){shCourseNav(nav,curC);return}nav.classList.remove("incourse");
  let h=`<button type="button" class="cat home${cur==="home"?" on":""}" data-home>${SH_HOME_IC}<span class="nm">TRANG CHỦ</span></button>`;
  h+='<div class="nav-h">Học phần</div>';
  COURSES.forEach(c=>{if(c.hidden&&!adm)return;const n=SH.docs.filter(d=>d.course===c.id).length,ready=shCourseReady(c);
    h+=`<button type="button" class="cat${curC===c.id?" on":""}${ready?"":" soon"}" data-go="${esc(c.id)}"><span class="dot" style="background:${esc(c.c||"#1d5677")}"></span><span class="nm">${esc(c.name)}</span>${c.hidden?'<span class="tag">Ẩn</span>':!ready?'<span class="tag">Sắp có</span>':n?`<span class="n">${n}</span>`:""}</button>`});
  if(adm){h+=`<button type="button" class="cat add" data-newcourse><span class="nm">＋ Thêm học phần</span></button>`}
  h+='<div class="nav-h">Học liệu</div>'+shModuleLinks();
  nav.innerHTML=h;
  const adminNav=document.getElementById("adminNav");
  if(adminNav){adminNav.hidden=!adm;if(adm)adminNav.querySelector(".catnav").innerHTML='<div class="nav-h">Quản trị</div><a class="cat" href="lop/#home" style="text-decoration:none"><span style="width:18px;text-align:center">🏫</span><span class="nm">Không gian quản trị</span></a><a class="cat" href="lop/#hethong" style="text-decoration:none"><span style="width:18px;text-align:center">🔄</span><span class="nm">Đồng bộ &amp; quy tắc dữ liệu</span></a><p class="muted" style="margin:4px 10px 0;font-size:12px">Lớp, sinh viên, mã lớp, kiểm tra định kỳ, góp ý — tất cả ở một nơi. Sửa nội dung thì bấm nút sửa ngay trên trang.</p>'+[["qt-sl","💾","Sao lưu dữ liệu"]].map(([k,ic,t])=>`<button type="button" class="cat${cur===k?" on":""}" data-go="${k}"><span style="width:18px;text-align:center">${ic}</span><span class="nm">${t}</span></button>`).join("")}
  shBindNav();
  shSortable([nav],".cat[data-go]:not(.pnl-module)",()=>shSaveCourseOrder([...nav.querySelectorAll(".cat[data-go]:not(.pnl-module)")].map(b=>b.dataset.go)),{axis:"y"})}
function shSaveCourseOrder(ids){ids=ids.filter(id=>COURSES.some(c=>c.id===id));const rest=COURSES.map(c=>c.id).filter(id=>!ids.includes(id));ids=ids.concat(rest);
  SH.layout.courses=ids;shApplyOrder();shSaveLayout({courses:ids});shNav();if(cur==="home")route("home")}
function shBindNav(){document.querySelectorAll(".side-nav [data-go]").forEach(b=>b.onclick=()=>route(b.dataset.go));
  document.querySelectorAll(".side-nav [data-home]").forEach(b=>b.onclick=()=>route("home"));
  document.querySelectorAll(".side-nav [data-newcourse]").forEach(b=>b.onclick=()=>shCourseDlg(null))}
const SH_MODULES=[["audio-books","Sách nói","Sách và giáo trình dạng âm thanh","audio"],["audio-lessons","Bài nghe","Nghe nội dung học tập theo chủ đề","play"]];
function shModuleLinks(){return SH_MODULES.map(([id,label,,ic])=>`<button type="button" class="cat pnl-module${(cur===id||(/^aud:/.test(cur)&&(id==="audio-books")===cur.endsWith(":book"))||cur==="audio-library"&&id==="audio-lessons")?" on":""}" data-go="${id}">${shSvg(ic)}<span class="nm">${label}</span></button>`).join("")}
const SH_BLK_DEF={main:["hocphan","tailieu","audio","lienket"],side:["huongdan"]};
function shBlocks(){const L=(SH.layout&&SH.layout.home)||{};const all=[...SH_BLK_DEF.main,...SH_BLK_DEF.side];
  let main=Array.isArray(L.main)?L.main.filter(k=>all.includes(k)&&k!=="audio"):SH_BLK_DEF.main.filter(k=>k!=="audio"),side=Array.isArray(L.side)?L.side.filter(k=>all.includes(k)&&k!=="audio"&&!main.includes(k)):SH_BLK_DEF.side.slice();
  all.filter(k=>k!=="audio").forEach(k=>{if(!main.includes(k)&&!side.includes(k))(SH_BLK_DEF.side.includes(k)?side:main).push(k)});
  main.splice(main.includes("tailieu")?main.indexOf("tailieu")+1:main.includes("hocphan")?main.indexOf("hocphan")+1:main.length,0,"audio");
  return {main,side}}
function shGuideHTML(){return `<section class="box"><h2 class="box-title">Hướng dẫn sử dụng</h2><ol class="guide2">
      <li>Bấm <b>Đăng nhập</b> trên cùng, đăng nhập <b>tài khoản</b> giảng viên cấp (ID là mã sinh viên). Các học phần của lớp mở ngay.</li>
      <li>Chọn <b>học phần</b> ở danh mục bên trái hoặc ô học phần ở trang chủ.</li>
      <li>Học theo thứ tự: <b>Bài giảng</b> (slide, video, câu hỏi nhanh — hoàn thành bài được cộng điểm Kiểm tra thường xuyên) → <b>Tóm tắt lý thuyết</b> → <b>Mind map</b> → <b>Câu hỏi lý thuyết</b> → <b>Câu hỏi tình huống</b> → <b>Thi thử</b>; tra <b>Văn bản, án lệ</b> khi cần.</li>
      <li>Đọc thêm tài liệu, giáo trình trong từng học phần.</li>
      <li><b>Kiểm tra định kỳ</b>: vào <b>Quản trị → Kiểm tra định kỳ</b> sau khi đăng nhập; bài nào đang mở thì bấm Làm bài.</li></ol>
      <p class="muted" style="margin:8px 0 0">Tài liệu phục vụ học tập được cung cấp miễn phí trong phạm vi học phần được cấp quyền hoặc mở công khai. Nhu cầu sử dụng thêm tài nguyên ngoài phạm vi này được đăng ký riêng có trả phí.</p>
      <button type="button" class="sbtn ghost" data-go="gop-y">Gửi góp ý, báo lỗi</button></section>`}
function shBlockHTML(k){const adm=shAdmin();
  const h=k==="huongdan"?shGuideHTML():shHomePart(k);
  return `<div class="blk" data-blk="${k}">${adm?'<button type="button" class="dh" title="Giữ và kéo để chuyển khung sang vị trí khác">⠿</button>':""}${h}</div>`}
function shSide(){const s=document.getElementById("sideExtra");if(!s)return;
  if(typeof cur!=="undefined"&&cur!=="home"){s.innerHTML="";return}
  s.innerHTML=shBlocks().side.map(shBlockHTML).join("");
  s.querySelectorAll("[data-go]").forEach(b=>b.onclick=e=>{e.preventDefault();route(b.dataset.go)});
  shBindPage(s);
  const m=document.getElementById("main");
  shSortable([m,s],".blk",()=>shSaveLayout({home:{main:[...m.querySelectorAll(":scope>.blk")].map(x=>x.dataset.blk),side:[...s.querySelectorAll(":scope>.blk")].map(x=>x.dataset.blk)}}),{axis:"y",handle:".dh"});
  if(m.querySelector(".htiles"))shSortable([m.querySelector(".htiles")],".htile",()=>shSaveCourseOrder([...m.querySelectorAll(".htile")].map(b=>b.dataset.go)),{axis:"x"});
  const lk=document.querySelector(".links");if(lk)shSortable([lk],".lnk[data-lid]",()=>shSaveLinkOrder([...lk.querySelectorAll(".lnk[data-lid]")].map(a=>a.dataset.lid)),{axis:"x"})}
async function shSaveLinkOrder(ids){try{
    if(!SH.links.length){for(const [i,id] of ids.entries()){const l=SH_DEF_LINKS.find(x=>x.id===id);const r=await SH.fs.collection("pnl_links").add({name:l.name,url:l.url,order:i});SH.links.push({id:r.id,name:l.name,url:l.url,order:i})}}
    else for(const [i,id] of ids.entries()){const l=SH.links.find(x=>x.id===id);if(l&&l.order!==i){l.order=i;await SH.fs.doc("pnl_links/"+id).set({order:i},{merge:true})}}
    shToast("Đã lưu thứ tự liên kết.");if(cur==="home")route("home")}catch(ex){shToast("Chưa lưu được: "+shErrMsg(ex))}}

/* ================= Trang chủ ================= */
function shStudyLocal(cid,key,fallback=null){try{const x=localStorage.getItem("pn:"+cid+":v2:"+key);return x?JSON.parse(x):fallback}catch(e){return fallback}}
function shStudyAllowed(){return COURSES.filter(c=>!c.hidden&&(c.src||c.dyn&&c.status==="mo")&&!needsCode(c.id))}
function shStudyLink(c,last){if(!last||!["luyentap","tomtat","tinhhuong","baigiang","mindmap"].includes(last.tab))return "on:"+c.id+":lotrinh";if(last.tab==="baigiang")return "bg:"+c.id+(last.chapter?":"+last.chapter:"");if(last.tab==="mindmap")return "tl-"+c.id+(last.chapter?"-"+last.chapter:"");return "on:"+c.id+":"+last.tab+":"+[last.chapter||0,"",last.key||""].map(encodeURIComponent).join(":")}
function shStudyRows(){return shStudyAllowed().map(c=>({c,last:shStudyLocal(c.id,"study-last"),s:shStudyLocal(c.id,"study-summary")}))}
function shStudyResume(){const row=shStudyRows().filter(x=>x.last&&Number.isFinite(x.last.at)).sort((a,b)=>b.last.at-a.last.at)[0];if(!row)return "";const {c,last,s}=row;const t=({luyentap:"Luyện tập",tomtat:"Tóm tắt lý thuyết",tinhhuong:"Tình huống",baigiang:"Bài giảng",mindmap:"Mind map"})[last.tab]||"Lộ trình học";const p=s&&s.total?Math.round(s.answered*100/s.total):null;return '<button type="button" class="pnl-resume" data-go="'+esc(shStudyLink(c,last))+'"><small>HỌC TIẾP</small><strong>'+esc(c.name)+'</strong><span>'+esc(t)+(last.chapter?' · Chương '+esc(last.chapter):'')+'</span>'+(p!==null?'<div class="pnl-study-track"><i style="width:'+p+'%"></i></div><small>'+p+'% câu hỏi đã luyện</small>':'')+'<span class="pnl-resume-go">Tiếp tục →</span></button>'}
function shStudyQuick(){const rows=shStudyRows(),saved=rows.reduce((n,x)=>n+(x.s?.saved||0),0),wrong=rows.reduce((n,x)=>n+(x.s?.wrong||0),0);return '<div class="pnl-study-shortcuts"><button type="button" data-go="tu-hoc">'+shSvg("bookmark")+'<span><b>Ôn tập cá nhân</b><small>'+saved+' câu đã lưu · '+wrong+' câu sai</small></span><i>›</i></button><button type="button" data-go="tien-trinh">'+shSvg("chart")+'<span><b>Tiến trình tự ôn</b><small>Xem theo học phần</small></span><i>›</i></button></div>'}
function shStudyHome(){
  if(shStudent()){
    const list=shAssigned();
    const items=list.map(c=>'<button type="button" data-go="'+esc(c.id)+'">'+shSvg("law")+'<span>'+esc(c.name)+'</span></button>').join("");
    return '<section class="pnl-study-home pnl-study-assigned"><div class="pnl-study-heading"><h2>Không gian học tập</h2><small>'+list.length+' học phần</small></div>'+
      (items?'<div class="pnl-study-my"><div>'+items+'</div></div>':'<p class="empty">'+(session.checkedAt?'Chưa có học phần được gán.':'Đang tải học phần…')+'</p>')+
      '</section>'
  }
  if(shAdmin()||shGvAny())return "";const rows=shStudyRows();return '<section class="pnl-study-home"><div class="pnl-study-heading"><h2>Không gian học tập</h2><small>Dữ liệu tự ôn trên thiết bị</small></div>'+shStudyResume()+(rows.length?'<div class="pnl-study-my"><h3>Học phần của tôi</h3><div>'+rows.map(({c})=>'<button type="button" data-go="'+esc(c.id)+'">'+shSvg("law")+'<span>'+esc(c.name)+'</span></button>').join("")+'</div></div>':'')+shStudyQuick()+'</section>'}
function shStudyHTML(progress){const rows=shStudyRows();const total=rows.reduce((n,x)=>n+(x.s?.answered||0),0),right=rows.reduce((n,x)=>n+(x.s?.correct||0),0),saved=rows.reduce((n,x)=>n+(x.s?.saved||0),0);const go=(c,tab,mode="")=>esc("on:"+c.id+":"+tab+(mode?":0:"+mode:""));return '<section class="box pnl-study-page"><h2 class="box-title">'+(progress?"Tiến trình tự ôn":"Ôn tập cá nhân")+'</h2>'+shCrumbs([[progress?"Tiến trình tự ôn":"Ôn tập cá nhân",""]])+'<p class="muted">Kết quả trên trình duyệt của thiết bị này, không phải điểm học tập chính thức.</p>'+shStudyResume()+'<div class="pnl-study-metrics"><div><small>Đã luyện</small><b>'+total+'</b></div><div><small>Tỷ lệ đúng</small><b>'+(total?Math.round(right*100/total)+'%':'—')+'</b></div><div><small>Đã lưu</small><b>'+saved+'</b></div></div>'+(!rows.length?'<p class="empty">Đăng nhập để mở học phần của lớp hoặc chọn học phần mở công khai.</p>':'')+rows.map(({c,s})=>{const a=s?.answered||0,t=s?.total||0,p=t?Math.round(a*100/t):0;return '<article class="pnl-study-course"><h3>'+esc(c.name)+'</h3><small>'+(s?a+'/'+t+' câu đã luyện · '+(a?Math.round(100*s.correct/a)+'% đúng':'Chưa luyện'):'Chưa có dữ liệu tự ôn')+'</small><div class="pnl-study-track"><i style="width:'+p+'%"></i></div><div class="pnl-study-actions"><button type="button" class="b2" data-go="'+go(c,"lotrinh")+'">Lộ trình</button><button type="button" class="b2" data-go="'+go(c,"daluu")+'">Câu đã lưu ('+(s?.saved||0)+')</button><button type="button" class="b2" data-go="'+go(c,"luyentap","wrong")+'">Ôn câu sai</button><button type="button" class="b2" data-go="'+go(c,"lichsu")+'">Chi tiết</button></div></article>'}).join("")+'<p><a href="lop/#sv">Kết quả học tập và điểm chính thức →</a></p></section>'}
function shHomeHTML(){return shSearchBar("")+shStudyHome()+shBlocks().main.map(shBlockHTML).join("")}
/* Tìm kiếm (như PND): tên học phần, chương, ý trong mind map, tài liệu */
const shFold=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d").replace(/Đ/g,"D").toLowerCase();
function shSearchBar(q){return `<form class="searchbar" data-search role="search"><input type="search" name="q" value="${esc(q)}" placeholder="Tìm học phần, chương, ý trong mind map, tài liệu… (đặt trong ngoặc kép để tìm đúng cụm từ)" aria-label="Tìm kiếm"><button type="submit">Tìm</button></form>`}
function shSearchHTML(q){q=String(q||"").trim();if(!q)return `<section class="box"><p class="empty">Nhập từ cần tìm.</p></section>`;
  const phr=[...q.matchAll(/"([^"]+)"/g)].map(m=>shFold(m[1])),words=shFold(q.replace(/"[^"]*"/g," ")).split(/\s+/).filter(w=>w.length>1);
  const hit=t=>{const f=shFold(t);return (phr.length||words.length)&&phr.every(p=>f.includes(p))&&words.every(w=>f.includes(w))};
  const adm=shAdmin(),out={hp:[],ch:[],mm:[],doc:[]};
  COURSES.forEach(c=>{if(c.hidden&&!adm)return;if(hit(c.name))out.hp.push(c);const T=TL[c.id];if(!T)return;
    T.chapters.forEach(x=>{if(hit("Chương "+x.n+" "+x.t))out.ch.push([c,x]);
      (x.maps||[]).forEach((mp,mi)=>{if(!mp)return;const walk=(n,path)=>{if(out.mm.length>=60)return;const txt=n.t+" "+(n.d||"");if(hit(txt))out.mm.push([c,x,mi,n.t,n.d||"",path]);(n.c||[]).forEach(k=>walk(k,path.concat(n.t)))};(mp.c||[]).forEach(n=>walk(n,[]))})})});
  SH.docs.forEach(d=>{if(hit(d.title+" "+(d.note||"")))out.doc.push(d)});
  const n=out.hp.length+out.ch.length+out.mm.length+out.doc.length;
  const sec=(t,arr,f)=>arr.length?`<div class="grp-title">${t} <span class="muted" style="text-transform:none">(${arr.length})</span></div><div class="sres">${arr.map(f).join("")}</div>`:"";
  return `<section class="box"><h2 class="box-title">Kết quả tìm “${esc(q)}”<small>· ${n} kết quả</small></h2>${shCrumbs([["Tìm kiếm",""]])}
    ${n?"":`<p class="empty">Không tìm thấy. Thử từ khác, bỏ dấu ngoặc kép hoặc ít từ hơn.</p>`}
    ${sec("Học phần",out.hp,c=>`<button type="button" data-go="${esc(c.id)}"><b>${esc(c.name)}</b><small>Học phần</small></button>`)}
    ${sec("Chương",out.ch,([c,x])=>`<button type="button" data-go="${x.maps.length?`tl-${esc(c.id)}-${x.n}`:esc(c.id)}"><b>Chương ${x.n}. ${esc(x.t)}</b><small>${esc(c.name)}</small></button>`)}
    ${sec("Ý trong mind map",out.mm,([c,x,mi,t,d,path])=>`<button type="button" data-go="tl-${esc(c.id)}-${x.n}-${mi+1}"><b>${esc(t)}</b>${d?`<span>${esc(d.length>160?d.slice(0,158)+"…":d)}</span>`:""}<small>${esc(c.name)} · Chương ${x.n}${path.length?" · "+esc(path.join(" › ")):""}</small></button>`)}
    ${sec("Tài liệu",out.doc,d=>`<button type="button" data-open="${esc(d.id)}"><b>${esc(d.title)}</b><small>${esc((course(d.course)||{}).name||"Tài liệu chung")}</small></button>`)}</section>`}
function shHomePart(k){const adm=shAdmin();
  if(k==="hocphan"){const tiles=COURSES.filter(c=>!c.hidden||adm).map(c=>{const d=DOCS.find(x=>x.id===c.id),img=(d&&d.img)||coverSVG(c.name,c.c||"#1d5677"),ready=shCourseReady(c);
      return `<button type="button" class="htile${ready?"":" soon"}" data-go="${esc(c.id)}"><span class="im"><img src="${esc(img)}" alt="" loading="lazy" draggable="false">${c.hidden?'<span class="tg">Ẩn</span>':ready?"":'<span class="tg">Sắp có</span>'}</span><span class="nm"><i style="background:${esc(c.c||"#1d5677")}"></i>${esc(c.name)}</span></button>`}).join("");
    return `<section class="box"><h2 class="box-title">Học phần<span class="sp"></span>${adm?'<button type="button" class="b2 sm" data-newcourse>＋ Thêm học phần</button>':""}</h2><div class="htiles">${tiles}</div></section>`}
  if(k==="audio")return `<section class="box pnl-audio-home"><h2 class="box-title">Học liệu</h2><div class="pnl-module-grid">${SH_MODULES.map(([id,label,desc,ic])=>`<button type="button" class="pnl-module-card" data-go="${id}"><span class="pnl-module-icon">${shSvg(ic)}</span><strong>${label}</strong><small>${desc}</small></button>`).join("")}</div></section>`;

  if(k==="tailieu"){const stars=SH.docs.filter(d=>d.star).sort((a,b)=>String(b.added||"").localeCompare(String(a.added||"")));
    return `<section class="box"><h2 class="box-title">Tài liệu, giáo trình ★<span class="sp"></span>${adm?'<button type="button" class="b2 sm" data-adddoc="">⤒ Thêm tài liệu</button>':""}</h2>
    ${stars.length?`<div class="docs-grid">${stars.map(shDocCard).join("")}</div>`:`<p class="empty">${SH.loaded?"Tài liệu, giáo trình được đánh dấu ★ sẽ hiện ở đây."+(adm?" (Đánh dấu ★ khi thêm tài liệu hoặc ở bảng tài liệu của học phần.)":""):"Đang tải…"}</p>`}</section>`}
  if(k==="lienket"){const links=(SH.links.length?SH.links.slice().sort((a,b)=>(a.order||0)-(b.order||0)):SH_DEF_LINKS);
    return `<section class="box"><h2 class="box-title">Liên kết thông dụng</h2>
    <div class="links">${links.map(l=>shLinkHTML(l,adm&&SH.links.length)).join("")}${adm?'<button type="button" class="lnk add" data-addlink>＋ Thêm liên kết</button>':'<span class="lnk soon"><span class="ic">＋</span><span><b>Đang bổ sung</b><small>Liên kết khác sẽ cập nhật thêm</small></span></span>'}</div></section>`}
  return ""}
function shLinkHTML(l,edit){const def=SH_DEF_LINKS.find(x=>x.url===l.url)||{};const c=l.c||def.c||["#1f527d","#5c8fbf"];let host="";try{host=new URL(l.url).hostname.replace(/^www\./,"")}catch(e){}
  const ab=l.ab||def.ab||String(l.name||"?").split(/\s+/).map(w=>w[0]).join("").slice(0,4).toUpperCase();
  return `<a class="lnk" data-lid="${esc(l.id||"")}" draggable="false" href="${esc(l.url)}" target="_blank" rel="noopener" style="--c1:${c[0]};--c2:${c[1]}"><span class="ic">${esc(ab)}</span><span><b>${esc(l.name)}</b><small>${esc(host)}</small></span>${edit?`<button type="button" class="x" data-dellink="${esc(l.id)}" title="Xóa liên kết">✕</button>`:""}</a>`}
function shFmt(d){const u=String(d.url||""),m=String(d.mime||""),n=String(d.title||"")+" "+u;
  if(/pdf/i.test(m)||/\.pdf(\?|$)/i.test(n))return ["PDF",["#a5402d","#d36d52"]];
  if(/word|document/i.test(m)||/\.docx?(\?|$)/i.test(n)||/docs\.google\.com\/document/.test(u))return ["DOC",["#1f527d","#5c8fbf"]];
  if(/presentation|powerpoint/i.test(m)||/\.pptx?(\?|$)/i.test(n)||/docs\.google\.com\/presentation/.test(u))return ["PPT",["#b45309","#e08a3c"]];
  if(/sheet|excel/i.test(m)||/\.xlsx?(\?|$)/i.test(n)||/docs\.google\.com\/spreadsheets/.test(u))return ["XLS",["#2f6f4f","#58a37a"]];
  if(/image/i.test(m))return ["ẢNH",["#6a3fa0","#9a73c9"]];
  if(/video|youtube|youtu\.be/i.test(m+u))return ["VIDEO",["#8e2c3f","#c4566a"]];
  return [d.driveId?"TỆP":"LINK",["#3e4a57","#6b7a8c"]]}
function shDocCard(d){const [f,c]=shFmt(d);const hp=course(d.course);return `<button type="button" class="dcard" data-open="${esc(d.id)}" title="${esc(d.title)}"><span class="bk" style="--c1:${c[0]};--c2:${c[1]}"><span class="fmt">${f}</span><span class="tt">${esc(d.title)}</span><span class="hp">${esc(hp?hp.name:"Phúc Nguyên Library")}</span></span><span class="t">${esc(d.title)}</span></button>`}

/* ================= Trang học phần ================= */
function shTaskHref(cid,k){return k==="mindmap"?"tl-"+cid:k==="baigiang"?"bg:"+cid:"on:"+cid+":"+k}
/* Đầu trang học phần: tên, đường dẫn, thanh task theo thứ tự học — dùng cho trang học phần và các trang mind map */
function shCourseHead(cid,active,sub){const c=course(cid)||{id:cid,name:(TL[cid]||{}).name||cid};const has=shHasMaps(cid);
  if(sub===" "){const pp=typeof cur!=="undefined"&&tlParse(cur);sub=pp&&pp.ch?"Chương "+pp.ch:""}
  const crumbs=[[c.name,active==="home"?"":cid]];if(active==="mindmap")crumbs.push(["Mind map",sub?"tl-"+cid:""]);if(active==="baigiang")crumbs.push(["Bài giảng",sub?"bg:"+cid:""]);if(sub)crumbs.push([sub,""]);
  const tk=SH_TASKS.find(x=>x[0]===active);if(tk&&!crumbs.some(x=>x[0]===tk[1]))crumbs.push([tk[1],""]);
  /* thanh tab ngang chỉ hiện trên điện thoại (thanh bên bị ẩn); máy tính dùng mục lục ở thanh bên */
  const mob=`<nav class="ctabs mob" aria-label="Nội dung học phần"><button type="button" class="${active==="home"?"on":""}" data-go="${esc(cid)}" style="--c1:#1d5677">${shSvg("folder")}Tài liệu</button>${shTasks(cid).map(([k,t,,col,ic])=>{const off=k==="mindmap"&&!has&&!shEdit(cid);return `<button type="button" class="${active===k?"on":""}${off?" off":""}" ${off?"disabled":`data-go="${k==="mindmap"&&!has?"qt:"+cid+":chuong":shTaskHref(cid,k)}"`} style="--c1:${col[0]}">${shSvg(ic)}${t}</button>`}).join("")}</nav>`;
  return `<section class="box chead">${shCrumbs(crumbs)}${mob}${shAdminBar(cid,active,sub)}</section>`}
/* 30/11/2026: thanh quản trị ngay trong học phần — quản trị, giảng viên học phần sửa tại chỗ, không phải sang trang quản trị riêng */
function shAdminBar(cid,active,sub){if(!shEdit(cid))return "";const pp0=typeof cur!=="undefined"&&tlParse(cur);const ch0=active==="mindmap"&&pp0&&pp0.ch?pp0.ch:0;
  return `<div class="abar">${ch0?`<button type="button" class="hl" data-edch="${esc(cid)}|${ch0}">✎ Sửa Chương ${ch0}</button>`:""}${active==="qt-chuong"?"":`<button type="button" data-go="qt:${esc(cid)}:chuong">Biên soạn chương</button>`}<button type="button" data-go="qt:${esc(cid)}:nh">Ngân hàng câu hỏi</button>${shAdmin()?`<button type="button" data-editcourse="${esc(cid)}">Thiết lập học phần</button>`:""}</div>`;}
function shAdminBarCu(cid,active,sub){if(!shEdit(cid))return "";const c=course(cid)||{};const pp=typeof cur!=="undefined"&&tlParse(cur);const chN=active==="mindmap"&&pp&&pp.ch?pp.ch:0;
  const b=(k,ic,t,go)=>`<button type="button" class="${active===k?"on":""}" data-go="${go}">${ic} ${t}</button>`;
  return `<div class="abar"><span class="lb">Quản trị học phần</span>${chN?`<button type="button" class="hl" data-edch="${esc(cid)}|${chN}">✎ Sửa Chương ${chN}</button>`:""}${shAdmin()?`<button type="button" data-editcourse="${esc(cid)}">✎ Sửa học phần</button>`:""}
    ${b("qt-chuong","🗺","Tóm tắt & mind map","qt:"+cid+":chuong")}${b("qt-nh","❓","Ngân hàng câu hỏi","qt:"+cid+":nh")}${b("qt-lop","🏫","Lớp & kiểm tra định kỳ","qt:"+cid+":lop")}${b("home","📁","Tài liệu, thư mục",cid)}</div>`}
const SH_CBLK=["chapters","docs"];
/* điện thoại: thanh bên bị ẩn → trang học phần hiện danh sách Nội dung học tập (máy tính dùng thanh bên) */
function shMobList(cid){const has=shHasMaps(cid),ed=shEdit(cid);return `<div class="mlist only-mob"><div class="grp-title">Nội dung học tập</div>${shTasks(cid).map(([k,t,sub,col,ic])=>{const off=k==="mindmap"&&!has&&!ed;
  return `<button type="button" class="mrow${off?" off":""}" ${off?"disabled":`data-go="${k==="mindmap"&&!has?"qt:"+cid+":chuong":shTaskHref(cid,k)}"`} style="--c1:${col[0]}"><span class="tic">${shSvg(ic)}</span><span class="nm"><b>${t}</b><small>${off?"Đang biên soạn":sub}</small></span><span class="go">›</span></button>`}).join("")}</div>`}
// Chỉ đọc thông báo thuộc lớp đang chọn. Không đánh dấu đã xem trên bảng tin.
async function shStudentNotice(cid,m){
  const el=m.querySelector("[data-sv-notice]");
  if(!el)return;
  const {ma}=shClassState(cid);
  if(!ma){el.textContent="Chưa tham gia lớp học";return}
  if(typeof DYN_FS==="undefined"||!DYN_FS){el.textContent="Mở bảng tin để xem thông báo của lớp.";return}
  const q=DYN_FS.collection("pnl_tin").where("maLop","==",ma);
  try{
    let rows;
    try{rows=(await q.orderBy("luc","desc").limit(1).get()).docs}
    catch(e){
      if(e.code!=="failed-precondition")throw e;
      rows=(await q.get()).docs.sort((a,b)=>(b.data().luc?.seconds||0)-(a.data().luc?.seconds||0))
    }
    const item=rows[0]?.data();
    if(item&&item.maLop!==ma)return;
    el.textContent=item?[item.tieuDe,item.noiDung].filter(Boolean).join(" · "):"Chưa có thông báo nào."
  }catch(e){el.textContent="Mở bảng tin để xem thông báo của lớp."}
}
function shCourseHTML(c){const adm=shEdit(c.id),own=shAdmin();const has=shHasMaps(c.id);
  if(shStudent()){
    const news='<section class="sv-news"><h3>Thông báo của lớp</h3><p data-sv-notice>Đang tải…</p><button type="button" data-go="lop:'+esc(c.id)+':baitap">'+shSvg("case")+'Bài tập &amp; bảng tin</button></section>';
    return '<section class="box sv-overview"><h2>Tổng quan &amp; tài liệu</h2>'+shDocsBlock(c.id,"")+news+'</section>'
  }
  const st=SH_STATUS[shCourseStatus(c)][0];
  const tasks=shTasks(c.id).map(([k,t,sub,col,ic],i)=>{const off=k==="mindmap"&&!has;
    return `<button type="button" class="card${off?" off":""}" data-task="${k}" ${off?"":`data-go="${shTaskHref(c.id,k)}"`} style="--c1:${col[0]};--c2:${col[1]}"><span class="cv">${shSvg(ic)}</span><span class="badge">${i+1}</span><span class="nm">${t}<small>${off?"Đang biên soạn":sub}</small></span></button>`}).join("");
  const T=TL[c.id],chs=T?T.chapters:[];
  const parts={
    tasks:`<div class="grp-title">Nội dung học tập</div><div class="cards tasks">${tasks}</div>`,
    mindmap:chs.length?`<div class="grp-title">Mind map theo chương</div><div class="chips2">${chs.map(x=>x.maps.length?`<button type="button" data-go="tl-${esc(c.id)}-${x.n}"><b>Chương ${x.n}</b>${esc(x.t)}<small>${x.maps.length} sơ đồ</small></button>`:`<span class="off"><b>Chương ${x.n}</b>${esc(x.t)}<small>Đang biên soạn</small></span>`).join("")}</div>`:"",
    chapters:adm?(shGhLoad(c),shChapterAdminHTML(c)):"",
    docs:shDocsBlock(c.id,"")};
  const L=(SH.layout&&SH.layout.course)||[];const order=L.filter(k=>SH_CBLK.includes(k)).concat(SH_CBLK.filter(k=>!L.includes(k)));
  const tools=adm?`<div class="page-tools"><button type="button" class="hl" data-adddoc="${esc(c.id)}">⤒ Thêm tài liệu</button><button type="button" data-newfolder="${esc(c.id)}|">＋ Thư mục mới</button>
</div><p class="muted" style="margin:-6px 0 12px">${own?"Quản trị: giữ nút ⠿ để chuyển khung; kéo ô, thư mục, dòng tài liệu để đổi thứ tự; kéo tệp từ máy thả vào khung Tài liệu để tải lên.":"Giảng viên học phần: thêm tài liệu bằng liên kết (Google Drive, Docs…), tạo thư mục, soạn tóm tắt & mind map chương."}</p>`:"";
  return `<section class="box"><h2 class="box-title">${esc(c.name)}${st?`<small>· ${esc(st)}</small>`:""}</h2>${shCrumbs([[c.name,""]])}<p class="muted only-desk" style="margin:0 0 12px">Chọn nội dung học ở thanh bên trái: Bài giảng, Tóm tắt lý thuyết, Mind map, Câu hỏi, Thi thử, Văn bản.</p>${shMobList(c.id)}${tools}
    <div class="cblks" data-cblks>${order.filter(k=>parts[k]).map(k=>`<div class="cblk" data-cblk="${k}">${own?'<button type="button" class="dh" title="Giữ và kéo để đổi vị trí khung">⠿</button>':""}${parts[k]}</div>`).join("")}</div></section>`}
function shDocsBlock(cid,fid){const adm=shEdit(cid);
  const kids=SH.folders.filter(f=>f.course===cid&&(f.parent||"")===fid).sort((a,b)=>(a.order||0)-(b.order||0)||String(a.name).localeCompare(String(b.name),"vi"));
  const docs=SH.docs.filter(d=>d.course===cid&&(d.folder||"")===fid).sort((a,b)=>String(b.added||"").localeCompare(String(a.added||"")));
  const folders=kids.map(f=>{const n=SH.docs.filter(d=>d.folder===f.id).length;return `<div class="card-wrap" data-fid="${esc(f.id)}"><button type="button" class="card" data-go="tm:${esc(f.id)}" style="--c1:#2e5c8a;--c2:#4f86b8"><span class="cv">${shSvg("folder")}</span><span class="nm">${esc(f.name)}<small>${n} tài liệu</small></span></button>${adm?`<span class="ftools"><button type="button" title="Đổi tên" data-renfolder="${esc(f.id)}">✎</button><button type="button" title="Xóa thư mục" data-delfolder="${esc(f.id)}">🗑</button></span>`:""}</div>`}).join("");
  docs.sort((a,b)=>(a.order??1e9)-(b.order??1e9)||String(b.added||"").localeCompare(String(a.added||"")));
  if(!fid&&shStudent()){
    const links=docs.map(d=>'<button type="button" data-open="'+esc(d.id)+'">'+esc(shFmt(d)[0])+' · '+esc(d.title)+(d.note?'<small>'+esc(d.note)+'</small>':'')+'</button>').join("");
    return '<section class="sv-docs"><h3>Tài liệu, giáo trình</h3>'+(folders?'<div class="cards">'+folders+'</div>':'')+(links||(!folders?'<p>'+(SH.loaded?'Chưa có tài liệu.':'Đang tải…')+'</p>':''))+'</section>'
  }
  if(!folders&&!docs.length&&!adm)return `<div class="grp-title">Tài liệu, giáo trình</div><p class="empty">${SH.loaded?"Giảng viên chưa đưa tài liệu lên mục này.":"Đang tải…"}</p>`;
  return `<div class="${shAdmin()?"dropz":""}" data-dropz="${esc(cid)}|${esc(fid)}"><div class="grp-title">${fid?"Nội dung thư mục":"Tài liệu, giáo trình"}</div>${folders||adm?`<div class="cards" style="margin-bottom:14px">${folders}${adm?`<button type="button" class="add-card" data-newfolder="${esc(cid)}|${esc(fid)}">＋ Thư mục mới</button><button type="button" class="add-card" data-adddoc="${esc(cid)}|${esc(fid)}">⤒ Thêm tài liệu${fid?" vào đây":""}</button>`:""}</div>`:""}
    ${docs.length?shDocTable(docs):folders?"":`<p class="empty">Chưa có tài liệu.</p>`}${shAdmin()?'<p class="drophint">Kéo tệp từ máy tính thả vào khung này để tải lên.</p>':""}</div>`}
function shDocTable(docs){const adm=shAdmin()||(docs.length>0&&docs.every(d=>shEdit(d.course)));
  return `<div class="dtbl"><table><thead><tr><th>Tài liệu</th><th>Loại</th><th>Ngày thêm</th>${adm?"<th></th>":""}</tr></thead><tbody>${docs.map(d=>{const [f,c]=shFmt(d);
    return `<tr data-did="${esc(d.id)}"><td><button type="button" class="dn" data-open="${esc(d.id)}"><span class="fi" style="--c1:${c[0]};--c2:${c[1]}">${f}</span><span>${d.star?'<span class="star-on">★</span> ':""}${esc(d.title)}${d.note?`<br><span class="muted">${esc(d.note)}</span>`:""}</span></button></td><td>${f}</td><td style="white-space:nowrap">${esc(fmtDate(String(d.added||"").slice(0,10)))}</td>
      ${adm?`<td class="act">${shAdmin()?`<button type="button" class="${d.star?"on":""}" data-star="${esc(d.id)}" title="Đánh dấu ★ để hiện ở trang chủ">★</button>`:""}<button type="button" data-editdoc="${esc(d.id)}">Sửa</button><button type="button" class="del" data-deldoc="${esc(d.id)}">Gỡ</button></td>`:""}</tr>`}).join("")}</tbody></table></div>`}
function shFolderHTML(fid){const f=SH.folders.find(x=>x.id===fid);if(!f)return `<section class="box"><p class="empty">${SH.loaded?"Không tìm thấy thư mục.":"Đang tải…"}</p><div class="page-tools"><button type="button" data-home>Về trang chủ</button></div></section>`;
  const c=course(f.course)||{id:f.course,name:f.course};const path=[];let p=f,g=0;while(p&&g++<10){path.unshift(p);p=SH.folders.find(x=>x.id===p.parent)}
  const adm=shEdit(f.course);
  return `<section class="box"><h2 class="box-title">${esc(f.name)}</h2>${shCrumbs([[c.name,c.id]].concat(path.map((x,i)=>[x.name,i===path.length-1?"":"tm:"+x.id])))}
    ${adm?`<div class="page-tools"><button type="button" class="hl" data-adddoc="${esc(c.id)}|${esc(fid)}">⤒ Thêm tài liệu vào đây</button><button type="button" data-newfolder="${esc(c.id)}|${esc(fid)}">＋ Thư mục con</button><button type="button" data-renfolder="${esc(fid)}">✎ Đổi tên thư mục</button></div>`:""}
    ${shDocsBlock(c.id,fid)}</section>`}
function shChapterAdminHTML(c){const chs=shChaptersOf(c);
  return `<div class="grp-title">Tóm tắt & mind map theo chương <span class="muted" style="text-transform:none;font-weight:500">(chỉ quản trị, giảng viên học phần thấy)</span></div>
    ${chs.length?`<div class="dtbl" style="margin-bottom:6px"><table><tbody>${chs.map(x=>`<tr><td style="width:110px"><b>Chương ${x.n}</b></td><td>${esc(x.t)}</td><td>${x.has?(x.draft?`<span class="muted" style="color:#8a5a00">Nháp, chưa hiện${x.gh?" (sinh viên vẫn xem bản gốc)":""}</span>`:`<span class="muted" style="color:#1b6e3a">${x.gh?"Đã sửa":"Đã công bố"} · ${x.nmaps} sơ đồ</span>`):x.gh?`<span class="muted">Bản gốc${x.ghMaps?" · "+x.ghMaps+" sơ đồ":""}</span>`:'<span class="muted">Chưa soạn</span>'}</td>
      <td class="act" style="text-align:right">${x.ghMaps||x.has&&!x.draft&&!c.dyn?`<button type="button" class="b2 sm" data-go="tl-${esc(c.id)}-${x.n}">Xem</button> `:""}<button type="button" class="b2 sm${x.has||x.gh?"":" pri"}" data-edch="${esc(c.id)}|${x.n}">${x.has||x.gh?"Sửa":"Soạn"}</button></td></tr>`).join("")}</tbody></table></div>`:`<p class="empty">${!c.dyn&&c.src&&!(SH.ghc[c.id]&&SH.ghc[c.id].done)?"Đang tải danh sách chương…":"Học phần chưa có danh sách chương."+(c.dyn?" Bấm ✎ Sửa học phần để thêm chương (có thể đọc từ đề cương).":"")}</p>`}
    <button type="button" class="b2 sm" data-addch="${esc(c.id)}">＋ Thêm chương</button>`}
function shChaptersOf(c){const h=SH.hp[c.id]||{},ov=h.chapters||[],out=[];
  if(c.dyn){ov.forEach(x=>out.push({n:x.n,t:x.t,gh:false,has:!!x.has,draft:!!x.draft,nmaps:x.nmaps|0}));return out.sort((a,b)=>a.n-b.n)}
  const G=SH.ghc[c.id],gl=G&&G.ly||{};
  ((TL[c.id]&&TL[c.id].chapters)||[]).forEach(x=>{const o=ov.find(y=>y.n===x.n);const gm=x.dyn?(x.ghMaps||[]).length:x.maps.length;out.push({n:x.n,t:(o&&o.t)||x.t,gh:gm>0||!!gl[x.n],ghMaps:gm,has:!!(o&&o.has),draft:!!(o&&o.draft),nmaps:o?o.nmaps|0:0})});
  ((G&&G.chapters)||[]).forEach(x=>{if(out.some(y=>y.n===x.n))return;const o=ov.find(y=>y.n===x.n);out.push({n:x.n,t:(o&&o.t)||x.t,gh:!!gl[x.n],ghMaps:0,has:!!(o&&o.has),draft:!!(o&&o.draft),nmaps:o?o.nmaps|0:0})});
  ov.forEach(o=>{if(!out.some(x=>x.n===o.n))out.push({n:o.n,t:o.t,gh:false,has:!!o.has,draft:!!o.draft,nmaps:o.nmaps|0})});
  return out.sort((a,b)=>a.n-b.n)}
/* Đọc danh sách chương và Tóm tắt lý thuyết có sẵn trong trang học phần trên GitHub (khối pn-data) — để sửa tại chỗ */
SH.ghc={};
function shChNo(t,i){const m=String(t||"").match(/^\s*(?:chương\s*)?(\d+)\s*[.:\-–]/i);return m?+m[1]:i+1}
function shChName(t){return String(t||"").replace(/^\s*(?:chương\s*)?\d+\s*[.:\-–]\s*/i,"").trim()}
function shGhLoad(c){if(!c||c.dyn||!c.src)return Promise.resolve(null);if(SH.ghc[c.id])return SH.ghc[c.id].p;
  const G=SH.ghc[c.id]={chapters:[],ly:{},done:false};
  G.p=fetch(c.src.split("#")[0],{cache:"no-store"}).then(r=>r.text()).then(t=>{const m=t.match(/<script id="pn-data" type="application\/json">([\s\S]*?)<\/script>/);if(!m)return G;
    const D=JSON.parse(m[1]);((D.ly&&D.ly.ch)||[]).forEach((x,i)=>{const n=shChNo(x.t,i);G.ly[n]=x});
    const seen={};(D.chapters||[]).forEach(x=>{const n=+x.n;if(n&&!seen[n]){seen[n]=1;G.chapters.push({n,t:x.name||shChName((G.ly[n]||{}).t)})}});
    Object.keys(G.ly).forEach(k=>{const n=+k;if(!seen[n]){seen[n]=1;G.chapters.push({n,t:shChName(G.ly[n].t)})}});G.chapters.sort((a,b)=>a.n-b.n);return G})
    .catch(e=>{console.warn("Chưa đọc được trang học phần",e);return G}).then(g=>{G.done=true;if(typeof cur!=="undefined"&&(cur===c.id||cur==="qt:"+c.id+":chuong"))shRerender();return g});
  return G.p}
function shLyToMd(n){const out=[];const cs=x=>{if(x.cs)out.push("> CS: "+x.cs)},bs=x=>(x.b||[]).forEach(v=>out.push("- "+v));let group=0;
  cs(n);bs(n);(function kids(x,lv){(x.c||[]).forEach(k=>{out.push("");if(n.mmMode==="manual"&&(k.mmGroup||0)>group){out.push("---","");group=k.mmGroup}out.push(n.mmMode==="manual"&&shNumberHeading(k.t)?k.t:"#".repeat(Math.min(6,lv))+" "+k.t);cs(k);bs(k);kids(k,lv+1)})})(n,2);
  return out.join("\n").replace(/^\n+/,"")}
async function shGhMd(c,n){const nn=shPad(n);
  try{const r=await fetch("noi-dung/"+encodeURIComponent(c.id)+"/chuong-"+nn+".md",{cache:"no-store"});if(r.ok){const t=await r.text();if(/^#\s/m.test(t)&&!/<html/i.test(t))return t.replace(/^#\s[^\n]*\n?/,"").replace(/^\s+/,"")}}catch(e){}
  const G=await shGhLoad(c);const x=G&&G.ly[n];return x?shLyToMd(x):""}
function shBindPage(m){
  m.querySelectorAll("[data-home]").forEach(b=>b.onclick=()=>route("home"));
  m.querySelectorAll("[data-go]").forEach(b=>b.onclick=e=>{e.preventDefault();route(b.dataset.go)});
  m.querySelectorAll("[data-glogin]").forEach(b=>b.onclick=shLogin);
  m.querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>shOpenDoc(b.dataset.open));
  m.querySelectorAll("[data-search]").forEach(f=>f.onsubmit=e=>{e.preventDefault();const v=f.q.value.trim();route(v?"tim:"+v:"home")});
  if(!shAdmin()&&!shGvAny())return;
  m.querySelectorAll("[data-adddoc]").forEach(b=>b.onclick=()=>{const [c,f]=b.dataset.adddoc.split("|");shDocDlg(null,c||"",f||"")});
  m.querySelectorAll("[data-editdoc]").forEach(b=>b.onclick=()=>shDocDlg(SH.docs.find(d=>d.id===b.dataset.editdoc)));
  m.querySelectorAll("[data-star]").forEach(b=>b.onclick=async()=>{const d=SH.docs.find(x=>x.id===b.dataset.star);if(!d)return;d.star=!d.star;
    try{await SH.fs.doc("pnl_docs/"+d.id).set({star:d.star},{merge:true});shToast(d.star?"Đã đánh dấu ★ — hiện ở trang chủ":"Đã bỏ ★");shRerender()}catch(ex){d.star=!d.star;shToast("Chưa lưu được: "+shErrMsg(ex))}});
  m.querySelectorAll("[data-deldoc]").forEach(b=>shArm(b,"Gỡ?",async()=>{await SH.fs.doc("pnl_docs/"+b.dataset.deldoc).delete();SH.docs=SH.docs.filter(d=>d.id!==b.dataset.deldoc);shToast("Đã gỡ khỏi thư viện (tệp trên Drive vẫn giữ)");shRefresh()}));
  m.querySelectorAll("[data-newfolder]").forEach(b=>b.onclick=()=>{const [c,p]=b.dataset.newfolder.split("|");shFolderDlg(null,c,p||"")});
  m.querySelectorAll("[data-renfolder]").forEach(b=>b.onclick=e=>{e.stopPropagation();shFolderDlg(SH.folders.find(f=>f.id===b.dataset.renfolder))});
  m.querySelectorAll("[data-delfolder]").forEach(b=>shArm(b,"✓",async()=>{const id=b.dataset.delfolder;
    if(SH.docs.some(d=>d.folder===id)||SH.folders.some(f=>f.parent===id))throw new Error("Thư mục còn tài liệu hoặc thư mục con, chuyển hoặc gỡ trước.");
    await SH.fs.doc("pnl_folders/"+id).delete();SH.folders=SH.folders.filter(f=>f.id!==id);shToast("Đã xóa thư mục");shRefresh()}));
  m.querySelectorAll("[data-editcourse]").forEach(b=>b.onclick=()=>shCourseDlg(SH.hp[b.dataset.editcourse],b.dataset.editcourse));
  m.querySelectorAll("[data-chapters]").forEach(b=>b.onclick=()=>{const t=m.querySelector(".grp-title:nth-of-type(2)");const x=[...m.querySelectorAll(".grp-title")].find(g=>/Tóm tắt & mind map/.test(g.textContent));if(x)x.scrollIntoView({behavior:"smooth"})});
  m.querySelectorAll("[data-edch]").forEach(b=>b.onclick=()=>{const [cid,n]=b.dataset.edch.split("|");const c=course(cid);const ch=shChaptersOf(c).find(x=>x.n===+n);shEditor(c,ch)});
  m.querySelectorAll("[data-addch]").forEach(b=>b.onclick=()=>{const c=course(b.dataset.addch);const chs=shChaptersOf(c);const n=Math.max(0,...chs.map(x=>x.n))+1;
    shPrompt("Thêm chương bổ sung","Tên Chương "+n+" (theo đề cương chi tiết)","",t=>shEditor(c,{n,t,gh:false,has:false,draft:false}))});
  m.querySelectorAll("[data-addlink]").forEach(b=>b.onclick=()=>shLinkDlg());
  m.querySelectorAll("[data-newcourse]").forEach(b=>b.onclick=()=>shCourseDlg(null));
  const cb=m.querySelector("[data-cblks]");if(cb)shSortable([cb],".cblk",()=>shSaveLayout({course:[...cb.querySelectorAll(":scope>.cblk")].map(x=>x.dataset.cblk)}),{axis:"y",handle:".dh"});
  m.querySelectorAll(".dtbl tbody").forEach(tb=>{if(!tb.querySelector("tr[data-did]"))return;shSortable([tb],"tr[data-did]",async()=>{const ids=[...tb.querySelectorAll("tr[data-did]")].map(x=>x.dataset.did);
    try{for(const [i,id] of ids.entries()){const d=SH.docs.find(x=>x.id===id);if(d&&d.order!==i){d.order=i;await SH.fs.doc("pnl_docs/"+id).set({order:i},{merge:true})}}shToast("Đã lưu thứ tự tài liệu.")}catch(ex){shToast("Chưa lưu được: "+shErrMsg(ex))}},{axis:"y"})});
  m.querySelectorAll("[data-dropz]").forEach(z=>{if(z._dz)return;z._dz=1;const isF=e=>e.dataTransfer&&[...e.dataTransfer.types].includes("Files");
    z.addEventListener("dragover",e=>{if(SH_DRAG||!isF(e))return;e.preventDefault();z.classList.add("drag")});
    z.addEventListener("dragleave",e=>{if(!z.contains(e.relatedTarget))z.classList.remove("drag")});
    z.addEventListener("drop",e=>{if(SH_DRAG||!isF(e)||!e.dataTransfer.files.length)return;e.preventDefault();z.classList.remove("drag");const [c,f]=z.dataset.dropz.split("|");shDocDlg(null,c,f||"",e.dataTransfer.files[0])})});
  const tk=m.querySelector(".cards.tasks");if(tk)shSortable([tk],".card[data-task]",()=>{const keys=[...tk.querySelectorAll(".card[data-task]")].map(x=>x.dataset.task);SH.layout.tasks=keys;shApplyOrder();shSaveLayout({tasks:keys});shRerender()},{axis:"x"});
  m.querySelectorAll(".cards").forEach(cs=>{if(!cs.querySelector(":scope>.card-wrap[data-fid]"))return;shSortable([cs],".card-wrap[data-fid]",async()=>{const ids=[...cs.querySelectorAll(":scope>.card-wrap[data-fid]")].map(x=>x.dataset.fid);
    try{for(const [i,id] of ids.entries()){const f=SH.folders.find(x=>x.id===id);if(f&&f.order!==i){f.order=i;await SH.fs.doc("pnl_folders/"+id).set({order:i},{merge:true})}}shToast("Đã lưu thứ tự thư mục.")}catch(ex){shToast("Chưa lưu được: "+shErrMsg(ex))}},{axis:"x"})});
  m.querySelectorAll("[data-dellink]").forEach(b=>shArm(b,"✓",async()=>{await SH.fs.doc("pnl_links/"+b.dataset.dellink).delete();SH.links=SH.links.filter(l=>l.id!==b.dataset.dellink);shRefresh()}));
  m.querySelectorAll("[data-dellink]").forEach(b=>b.addEventListener("click",e=>e.preventDefault()))}

/* ================= Xem tài liệu toàn màn hình ================= */
function shOpenDoc(id){const d=SH.docs.find(x=>x.id===id);if(!d)return;
  const prev=d.driveId?"https://drive.google.com/file/d/"+encodeURIComponent(d.driveId)+"/preview":/docs\.google\.com\/(document|presentation|spreadsheets)\/d\//.test(d.url)?d.url.replace(/\/(edit|view)[^/]*$/,"/preview"):"";
  if(!prev){window.open(d.url,"_blank","noopener");return}
  const v=document.createElement("div");v.className="dview";v.innerHTML=`<div class="dview-top"><b>${esc(d.title)}</b><a class="tbtn" href="${esc(d.url)}" target="_blank" rel="noopener">Mở thẻ mới ↗</a><button type="button" class="tbtn" data-x>✕ Đóng</button></div><iframe src="${esc(prev)}" title="${esc(d.title)}" allow="autoplay"></iframe>`;
  document.body.appendChild(v);document.body.style.overflow="hidden";const close=()=>{v.remove();document.body.style.overflow="";document.removeEventListener("keydown",k)};const k=e=>{if(e.key==="Escape")close()};
  v.querySelector("[data-x]").onclick=close;document.addEventListener("keydown",k)}

/* ================= Hộp thoại chung ================= */
function shDlg(title,body,foot,wide){const d=document.createElement("div");d.className="dlg";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");
  d.innerHTML=`<div class="dlg-card"${wide?' style="width:min(900px,100%)"':""}><div class="dlg-head"><h3>${esc(title)}</h3><button type="button" data-x aria-label="Đóng">×</button></div><div class="dlg-body">${body}</div><div class="dlg-foot">${foot}</div></div>`;
  document.body.appendChild(d);const close=()=>{d.remove();document.removeEventListener("keydown",k)};const k=e=>{if(e.key==="Escape")close()};
  d.querySelectorAll("[data-x]").forEach(b=>b.onclick=close);document.addEventListener("keydown",k);d.close=close;
  setTimeout(()=>{const f=d.querySelector("input:not([type=file]):not([type=checkbox]):not([readonly]),textarea");if(f)f.focus()},40);return d}
function shPrompt(title,label,val,cb){const d=shDlg(title,`<label class="fld2"><span>${esc(label)}</span><input data-v value="${esc(val||"")}" maxlength="160"></label>`,`<button type="button" class="b2" data-x>Hủy</button><button type="button" class="b2 pri" data-ok>Đồng ý</button>`);
  const ok=()=>{const v=d.querySelector("[data-v]").value.trim().replace(/\s+/g," ");if(!v)return;d.close();cb(v)};d.querySelector("[data-ok]").onclick=ok;d.querySelector("[data-v]").onkeydown=e=>{if(e.key==="Enter")ok()}}

/* ---- Học phần ---- */
function shCourseDlg(h,cid){if(!shAdmin())return;const cc=cid&&course(cid);if(cc&&!cc.dyn)return shCourseGhDlg(cc);const isNew=!h;h=h||{name:"",c:SH_PALETTE[0],status:"an",after:"",img:"",chapters:[]};
  const others=COURSES.filter(c=>c.id!==h.id);
  const d=shDlg(isNew?"Thêm học phần":"Sửa học phần",`
    <div class="row2"><label class="fld2"><span>Tên học phần</span><input data-f="name" maxlength="120" value="${esc(h.name)}" placeholder="Ví dụ: Luật Hôn nhân và gia đình"></label>
      <label class="fld2"><span>Vị trí trong danh mục</span><select data-f="after"><option value="">Cuối danh mục</option>${others.map(c=>`<option value="${esc(c.id)}"${h.after===c.id?" selected":""}>Sau: ${esc(c.name)}</option>`).join("")}</select></label></div>
    <div class="row2"><div class="fld2"><span>Trạng thái</span><div class="seg2" data-f="status">${Object.entries(SH_STATUS).map(([k,v])=>`<button type="button" data-v="${k}" class="${h.status===k?"on":""}">${v[0]}</button>`).join("")}</div><small data-hint>${SH_STATUS[h.status||"an"][1]}</small></div>
      <div class="fld2"><span>Màu sách (chấm màu ở danh mục)</span><div class="sw2" data-f="color">${SH_PALETTE.map(p=>`<button type="button" data-c="${p}" style="background:${p}" class="${p===h.c?"on":""}" aria-label="Màu ${p}"></button>`).join("")}<input type="color" data-f="colorIn" value="${esc(h.c||SH_PALETTE[0])}" style="width:38px;height:28px;padding:0;border:1px solid #cbd5e1;border-radius:4px"></div></div></div>
    <div class="fld2"><span>Ảnh bìa</span><div style="display:flex;gap:12px;align-items:center"><span class="cvprev" data-cv></span><div class="drop2" data-cover style="flex:1" tabindex="0"><b>Kéo thả, dán (Ctrl+V) hoặc bấm để chọn ảnh</b>Để trống: tự tạo bìa theo tên và màu<input type="file" accept="image/*" hidden data-coverin></div><button type="button" class="b2 sm" data-coverclr>Bìa tự tạo</button></div></div>
    <div class="fld2"><span>Danh sách chương — mỗi dòng một chương</span>
      <div class="drop2" data-dc tabindex="0"><b>⤒ Tải đề cương chi tiết học phần (PDF, Word .docx, .txt) để đọc danh sách chương</b>Hệ thống tìm các dòng "Chương 1…", "Chương 2…" trong đề cương; sếp xem lại trước khi lưu.<input type="file" accept=".pdf,.docx,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain" hidden data-dcin></div>
      <p class="ok2" data-dcmsg></p>
      <textarea data-f="ch" rows="9" placeholder="Chương 1. Khái quát chung về …&#10;Chương 2. …">${esc((h.chapters||[]).map(c=>"Chương "+c.n+". "+c.t).join("\n"))}</textarea>
      <small>Học phần mới tự có đủ các mục: Bài giảng, Thi thử, Lý thuyết, Tình huống, Văn bản & án lệ, Tóm tắt lý thuyết, Mind map và Tài liệu, giáo trình.</small></div>
    <p class="err2" data-err role="alert"></p>`,
    `${isNew?"":`<button type="button" class="b2 danger" data-del>Xóa học phần</button>`}<span class="sp"></span><span class="muted" data-msg></span><button type="button" class="b2" data-x>Hủy</button><button type="button" class="b2 pri" data-save>${isNew?"Tạo học phần":"Lưu"}</button>`,true);
  const q=s=>d.querySelector(s);let color=h.c||SH_PALETTE[0],status=h.status||"an",img=h.img||"";
  const pv=()=>{q("[data-cv]").style.backgroundImage=`url('${(img||coverSVG(q('[data-f=name]').value||"Học phần mới",color)).replace(/'/g,"%27")}')`};pv();
  q("[data-f=name]").oninput=pv;
  q("[data-f=status]").onclick=e=>{const b=e.target.closest("button");if(!b)return;status=b.dataset.v;d.querySelectorAll("[data-f=status] button").forEach(x=>x.classList.toggle("on",x===b));q("[data-hint]").textContent=SH_STATUS[status][1]};
  q("[data-f=color]").onclick=e=>{const b=e.target.closest("button[data-c]");if(!b)return;color=b.dataset.c;q("[data-f=colorIn]").value=color;d.querySelectorAll("[data-f=color] button").forEach(x=>x.classList.toggle("on",x===b));pv()};
  q("[data-f=colorIn]").oninput=e=>{color=e.target.value;pv()};
  shPicker(q("[data-cover]"),q("[data-coverin]"),f=>shResizeImg(f).then(u=>{img=u;pv()}));q("[data-coverclr]").onclick=()=>{img="";pv()};
  shPicker(q("[data-dc]"),q("[data-dcin]"),async f=>{q("[data-dcmsg]").className="ok2";q("[data-dcmsg]").textContent="Đang đọc "+f.name+"…";
    try{const txt=await shReadText(f,t=>{q("[data-dcmsg]").textContent=t});const chs=shChaptersFromText(txt);
      if(!chs.length){q("[data-dcmsg]").className="err2";q("[data-dcmsg]").textContent="Không tìm thấy dòng nào bắt đầu bằng \"Chương …\" trong tệp. Hãy dán danh sách chương bằng tay.";return}
      const ta=q("[data-f=ch]");if(ta.value.trim()&&!confirm("Thay danh sách chương đang có bằng "+chs.length+" chương đọc được từ đề cương?"))return;
      ta.value=chs.map(c=>"Chương "+c.n+". "+c.t).join("\n");q("[data-dcmsg]").textContent="Đã đọc "+chs.length+" chương từ "+f.name+". Sếp xem lại tên chương trước khi lưu."}
    catch(ex){q("[data-dcmsg]").className="err2";q("[data-dcmsg]").textContent="Chưa đọc được tệp: "+(ex.message||ex)}},true);
  if(!isNew)shArm(q("[data-del]"),"Bấm lần nữa để xóa hẳn",async()=>{for(const c of (h.chapters||[]))await SH.fs.doc("pnl_hp_ch/"+shChId(h.id,c.n)).delete().catch(()=>{});
    await SH.fs.doc("pnl_hp/"+h.id).delete();delete SH.hp[h.id];const i=COURSES.findIndex(c=>c.id===h.id);if(i>=0)COURSES.splice(i,1);d.close();shToast("Đã xóa học phần "+h.name);route("home")});
  q("[data-save]").onclick=async()=>{const err=t=>{q("[data-err]").textContent=t};
    const name=q("[data-f=name]").value.trim().replace(/\s+/g," "),id=isNew?shSlug(name):h.id;
    if(name.length<3)return err("Nhập tên học phần.");
    if(isNew&&(course(id)||SH.hp[id]))return err("Đã có học phần trùng tên (mã "+id+"). Đổi tên khác.");
    const chs=shParseChapters(q("[data-f=ch]").value);if(!chs.length)return err("Nhập ít nhất một chương (hoặc tải đề cương để đọc).");
    if(new Set(chs.map(c=>c.n)).size!==chs.length)return err("Có hai chương trùng số, kiểm tra lại.");
    const old=h.chapters||[],gone=old.filter(o=>o.has&&!chs.some(c=>c.n===o.n));
    if(gone.length&&!confirm("Các chương đã có nội dung sẽ bị xóa: "+gone.map(x=>"Chương "+x.n).join(", ")+". Tiếp tục?"))return;
    const chapters=chs.map(c=>{const o=old.find(x=>x.n===c.n)||{};return {n:c.n,t:c.t,has:!!o.has,nmaps:o.nmaps|0,draft:!!o.draft}});
    const pub=status!=="an",data={kind:"moi",name,c:color,status,pub,after:q("[data-f=after]").value,img,chapters,updated:shNow()};if(isNew)data.created=shNow();
    q("[data-save]").disabled=true;q("[data-msg]").textContent="Đang lưu…";
    try{await SH.fs.doc("pnl_hp/"+id).set(data,{merge:true});
      for(const g of gone)await SH.fs.doc("pnl_hp_ch/"+shChId(id,g.n)).delete().catch(()=>{});
      for(const c of chapters.filter(x=>x.has))await SH.fs.doc("pnl_hp_ch/"+shChId(id,c.n)).set({pub:pub&&!c.draft,t:c.t},{merge:true}).catch(()=>{});
      SH.hp[id]=Object.assign({id},SH.hp[id]||{},data);
      if(!isNew){const i=COURSES.findIndex(c=>c.id===id);if(i>=0){const e=COURSES.splice(i,1)[0];const j=data.after?COURSES.findIndex(c=>c.id===data.after):-1;if(j>=0)COURSES.splice(j+1,0,e);else COURSES.push(e)}}
      shApplyHp(SH.hp[id],true);d.close();shToast(isNew?"Đã tạo học phần "+name+" với đủ các mục mặc định":"Đã lưu học phần");shNav();route(id)}
    catch(ex){err("Chưa lưu được: "+shErrMsg(ex))}finally{q("[data-save]").disabled=false;q("[data-msg]").textContent=""}}}
/* Học phần có trang trên GitHub: sửa tên, màu, ảnh bìa (lưu pnl_hp/{id} kind "bo-sung"); chương sửa ở Tóm tắt & mind map */
function shCourseGhDlg(c){const h=SH.hp[c.id]||{};const D=DOCS.find(x=>x.id===c.id)||{};let color=c.c||SH_PALETTE[0],img=h.img||"",status=shCourseStatus(c);
  const d=shDlg("Sửa học phần",`<label class="fld2"><span>Tên học phần</span><input data-f="name" maxlength="120" value="${esc(c.name)}"></label>
    <label class="fld2"><span>Trạng thái ban hành</span><select data-f="publication"><option value="sap"${status==="sap"?" selected":""}>Sắp có</option><option value="mo"${status==="mo"?" selected":""}>Đã ban hành</option></select><small>Chỉ thay đổi trạng thái hiển thị, không cấp quyền truy cập hoặc công bố bản nháp của từng chương.</small></label><div class="fld2"><span>Màu sách</span><div class="sw2" data-f="color">${SH_PALETTE.map(p=>`<button type="button" data-c="${p}" style="background:${p}" class="${p===color?"on":""}" aria-label="Màu ${p}"></button>`).join("")}<input type="color" data-f="colorIn" value="${esc(color)}" style="width:38px;height:28px;padding:0;border:1px solid #cbd5e1;border-radius:4px"></div></div>
    <div class="fld2"><span>Ảnh bìa</span><div style="display:flex;gap:12px;align-items:center"><span class="cvprev" data-cv></span><div class="drop2" data-cover style="flex:1" tabindex="0"><b>Kéo thả, dán (Ctrl+V) hoặc bấm để chọn ảnh</b>Để trống: giữ ảnh bìa hiện có<input type="file" accept="image/*" hidden data-coverin></div><button type="button" class="b2 sm" data-coverclr>Ảnh gốc</button></div></div>
    <p class="note2">Chương: sửa nội dung, đổi tên, thêm chương ở <b>🗺 Tóm tắt & mind map</b>. Thứ tự học phần: kéo thả ở danh mục. Câu hỏi: <b>❓ Ngân hàng câu hỏi</b>.</p><p class="err2" data-err role="alert"></p>`,
    `<span class="sp"></span><span class="muted" data-msg></span><button type="button" class="b2" data-x>Hủy</button><button type="button" class="b2 pri" data-save>Lưu</button>`,true);
  const q=s=>d.querySelector(s);const base=D.img0||D.img||coverSVG(c.name,color);
  const pv=()=>{q("[data-cv]").style.backgroundImage=`url('${String(img||base).replace(/'/g,"%27")}')`};pv();
  q("[data-f=color]").onclick=e=>{const b=e.target.closest("button[data-c]");if(!b)return;color=b.dataset.c;q("[data-f=colorIn]").value=color;d.querySelectorAll("[data-f=color] button").forEach(x=>x.classList.toggle("on",x===b))};
  q("[data-f=colorIn]").oninput=e=>{color=e.target.value};
  shPicker(q("[data-cover]"),q("[data-coverin]"),f=>shResizeImg(f).then(u=>{img=u;pv()}));q("[data-coverclr]").onclick=()=>{img="";pv()};
  q("[data-save]").onclick=async()=>{const name=q("[data-f=name]").value.trim().replace(/\s+/g," ");if(name.length<3){q("[data-err]").textContent="Nhập tên học phần.";return}
    const data={kind:h.kind||"bo-sung",name,c:color,img,pub:true,status:q("[data-f=publication]").value,chapters:h.chapters||[],updated:shNow()};if(!h.created)data.created=shNow();
    q("[data-save]").disabled=true;q("[data-msg]").textContent="Đang lưu…";
    try{await SH.fs.doc("pnl_hp/"+c.id).set(data,{merge:true});SH.hp[c.id]=Object.assign({id:c.id},h,data);shGhApply(SH.hp[c.id]);d.close();shToast("Đã lưu học phần");shNav();shRerender()}
    catch(ex){q("[data-err]").textContent="Chưa lưu được: "+shErrMsg(ex)}finally{q("[data-save]").disabled=false;q("[data-msg]").textContent=""}}}
/* Áp phần bổ sung (tên, màu, ảnh bìa) lên học phần có trang trên GitHub */
function shGhApply(h){if(!h)return;const e=course(h.id);if(!e)return;if(h.status==="mo"||h.status==="sap")e.status=h.status;if(h.kind==="moi"||e.dyn)return;
  if(h.name)e.name=h.name;if(h.c)e.c=h.c;const d=DOCS.find(x=>x.id===h.id);if(d){if(d.img0===undefined)d.img0=d.img||"";d.img=h.img||d.img0||d.img;if(h.name)d.name=h.name}
  if(TL[h.id]&&h.name)TL[h.id].name=h.name}
function shParseChapters(t){const out=[];let next=1;
  String(t||"").split(/\r?\n/).map(x=>x.trim()).filter(Boolean).forEach(line=>{
    const m=line.match(/^(?:CHƯƠNG|Chương|chương)\s+(\d+|[IVXLC]+)\s*[.:\-–—]?\s*(.*)$/);let n,tt;
    if(m){n=/^\d+$/.test(m[1])?+m[1]:shRoman(m[1]);tt=m[2]}else{const k=line.match(/^(\d+)\s*[.)\-–]\s*(.+)$/);if(k){n=+k[1];tt=k[2]}else{n=next;tt=line}}
    tt=String(tt).replace(/\s+/g," ").replace(/[.;:,]+$/,"").trim();if(!tt)return;out.push({n,t:tt});next=n+1});return out}
function shRoman(s){const v={I:1,V:5,X:10,L:50,C:100};let r=0;s=s.toUpperCase();for(let i=0;i<s.length;i++){const a=v[s[i]],b=v[s[i+1]]||0;r+=a<b?-a:a}return r}
/* Đọc chương từ đề cương: lấy các dòng "Chương N…"; tên chương nằm ở dòng sau nếu dòng đó trống tên; mỗi số chương lấy tên đầy đủ nhất */
function shChaptersFromText(txt){const lines=String(txt||"").split(/\r?\n/).map(x=>x.replace(/\s+/g," ").trim());const found={};
  lines.forEach((l,i)=>{const m=l.match(/^(?:CHƯƠNG|Chương)\s+(\d{1,2}|[IVX]{1,5})\s*[.:\-–—]?\s*(.*)$/);if(!m)return;
    const n=/^\d+$/.test(m[1])?+m[1]:shRoman(m[1]);if(!(n>=1&&n<=30))return;
    let t=m[2]||"";if(t.length<4&&lines[i+1]&&!/^(?:CHƯƠNG|Chương)\s/.test(lines[i+1]))t=(t+" "+lines[i+1]).trim();
    t=t.replace(/\s*\(?\d+\s*(tiết|giờ)\)?.*$/i,"").replace(/(\s+\d+(?:[.,]\d+)?){1,6}\s*$/,"").replace(/[.;:,\s]+$/,"").trim();
    if(t.length<4)return;if(/^[A-ZĐÀ-Ỹ\s,;]+$/.test(t)&&t.length>6)t=t.charAt(0)+t.slice(1).toLowerCase();
    const cur=found[n];if(!cur||(t.length>cur.length&&t.length<220))found[n]=t});
  return Object.keys(found).map(Number).sort((a,b)=>a-b).map(n=>({n,t:found[n]}))}
function shLoadScript(src){return new Promise((res,rej)=>{const s=document.createElement("script");s.src=src;s.onload=res;s.onerror=()=>rej(new Error("Không tải được thư viện đọc tệp"));document.head.appendChild(s)})}
/* Đọc chữ trong tệp: .txt/.md, .docx (mammoth), PDF có chữ (pdf.js); PDF scan (ảnh) → nhận dạng chữ tiếng Việt bằng Tesseract ngay trên máy */
async function shReadText(f,prog){const nm=f.name.toLowerCase();prog=prog||(()=>{});
  if(/\.(txt|md)$/.test(nm)||/^text\//.test(f.type))return await f.text();
  if(/\.docx$/.test(nm)){if(!window.mammoth)await shLoadScript("https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js");
    return (await mammoth.extractRawText({arrayBuffer:await f.arrayBuffer()})).value}
  if(/\.pdf$/.test(nm)||f.type==="application/pdf"){if(!window.pdfjsLib){await shLoadScript("https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js");pdfjsLib.GlobalWorkerOptions.workerSrc="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js"}
    const pdf=await pdfjsLib.getDocument({data:new Uint8Array(await f.arrayBuffer())}).promise;let out=[];
    for(let p=1;p<=pdf.numPages;p++){const tc=await (await pdf.getPage(p)).getTextContent();const rows={};
      tc.items.forEach(it=>{if(!it.str)return;const y=Math.round(it.transform[5]/3)*3;(rows[y]=rows[y]||[]).push(it)});
      Object.keys(rows).map(Number).sort((a,b)=>b-a).forEach(y=>out.push(rows[y].sort((a,b)=>a.transform[4]-b.transform[4]).map(x=>x.str).join(" ")))}
    const txt=out.join("\n");
    if(txt.replace(/\s/g,"").length>=60*Math.min(pdf.numPages,5))return txt;
    /* Bản scan: nhận dạng chữ từng trang (tối đa 40 trang) */
    if(!window.Tesseract)await shLoadScript("https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js");
    prog("Tệp là bản scan, đang chuẩn bị nhận dạng chữ tiếng Việt (lần đầu tải khoảng 15 MB)…");
    const worker=await Tesseract.createWorker("vie",1,{workerPath:"https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/worker.min.js",corePath:"https://cdn.jsdelivr.net/npm/tesseract.js-core@5.1.1",langPath:"https://cdn.jsdelivr.net/npm/@tesseract.js-data/vie/4.0.0_best_int"});
    const lines=[];const N=Math.min(pdf.numPages,40);
    try{for(let p=1;p<=N;p++){prog("Đang nhận dạng chữ trang "+p+"/"+N+"…");const page=await pdf.getPage(p);const vp=page.getViewport({scale:2});const cv=document.createElement("canvas");cv.width=vp.width;cv.height=vp.height;
        await page.render({canvasContext:cv.getContext("2d"),viewport:vp}).promise;const r=await worker.recognize(cv);lines.push(r.data.text)}}
    finally{await worker.terminate()}
    return lines.join("\n")}
  if(/\.doc$/.test(nm))throw new Error("Tệp .doc cũ chưa đọc được, hãy lưu lại thành .docx hoặc PDF.");
  throw new Error("Chỉ đọc được PDF, .docx hoặc .txt.")}
function shPicker(box,inp,cb,anyFile){
  const take=f=>{if(!f)return;if(!anyFile&&!/^image\//.test(f.type)){shToast("Chọn tệp ảnh (JPG, PNG, WebP).");return}cb(f)};
  box.onclick=e=>{if(e.target!==inp)inp.click()};box.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();inp.click()}};
  inp.onchange=()=>{take(inp.files[0]);inp.value=""};
  box.ondragover=e=>{e.preventDefault();box.classList.add("drag")};box.ondragleave=()=>box.classList.remove("drag");
  box.ondrop=e=>{e.preventDefault();box.classList.remove("drag");take(e.dataTransfer.files[0])};
  if(!anyFile)box.onpaste=e=>{const it=[...((e.clipboardData||{}).items||[])].find(x=>x.type.startsWith("image/"));if(it)take(it.getAsFile())}}
function shResizeImg(f,W,H){W=W||640;H=H||400;return new Promise((res,rej)=>{const rd=new FileReader();rd.onerror=rej;rd.onload=()=>{const im=new Image();im.onerror=rej;im.onload=()=>{const cv=document.createElement("canvas");cv.width=W;cv.height=H;const g=cv.getContext("2d");
  const s=Math.max(W/im.width,H/im.height),w=im.width*s,h=im.height*s;g.drawImage(im,(W-w)/2,(H-h)/2,w,h);res(cv.toDataURL("image/jpeg",.82))};im.src=rd.result};rd.readAsDataURL(f)})}

/* ---- Tài liệu ---- */
async function shPndFiles() {
  const snap=await SH.fs.collection("pnd_items").where("access","==","cong-khai").get();
  return snap.docs.flatMap(entry=>{
    const item=entry.data(), mime=item.fmime||item.mime||"";
    const link=String(item.link||"");
    const id=item.driveId||link.match(/^https:\/\/(?:drive|docs)\.google\.com\/.*?\/d\/([\w-]+)/)?.[1]
      ||link.match(/^https:\/\/drive\.google\.com\/open\?id=([\w-]+)/)?.[1];
    if(item.shared!==true||item.isNote||item.locked||!id||!item.name||!/^[\w-]+$/.test(id))return [];
    return [{pndId:entry.id,title:item.name,driveId:id,mime,url:"https://drive.google.com/file/d/"+id+"/view"}];
  }).sort((a,b)=>a.title.localeCompare(b.title,"vi"));
}
function shDocDlg(doc,cid,fid,preFile){if(!shEdit(doc?doc.course:cid))return;const own=shAdmin();const isNew=!doc;doc=doc||{title:"",url:"",course:cid||"",folder:fid||"",star:false,note:""};
  const folderOpts=c=>`<option value="">— Thư mục gốc của học phần —</option>`+SH.folders.filter(f=>f.course===c).map(f=>`<option value="${esc(f.id)}"${doc.folder===f.id?" selected":""}>${esc(f.name)}</option>`).join("");
  const d=shDlg(isNew?"Thêm tài liệu":"Sửa tài liệu",`
    ${isNew&&own?`<div class="seg2" data-src><button type="button" data-v="file" class="on">⤒ Tải tệp lên Google Drive</button><button type="button" data-v="link">🔗 Dán liên kết</button><button type="button" data-v="pnd">Chọn tệp từ PND</button></div>`:""}
    ${isNew&&!own?`<p class="note2">Giảng viên thêm tài liệu bằng <b>liên kết</b> (Google Drive, Docs, trang web). Tệp trên Drive cần mở chế độ ai có liên kết được xem.</p>`:""}
    ${isNew&&own?`<div class="drop2" data-file tabindex="0"><b>Kéo thả tệp vào đây hoặc bấm để chọn</b>PDF, Word, PowerPoint, Excel, ảnh… Tệp lưu vào Google Drive của sếp (thư mục "PNL - Phúc Nguyên Library"), mở chế độ ai có link được xem.<input type="file" hidden data-filein></div><p class="muted" data-fname></p>`:""}
    ${isNew&&own?`<div data-pndrow hidden>
      <label class="fld2"><span>Tìm theo tên tệp PND</span><input type="search" data-pndsearch></label>
      <label class="fld2"><span>Tệp được chọn</span><select data-pndselect></select></label>
      <p class="muted" data-pndmsg role="status"></p>
    </div>`:""}
    <label class="fld2" data-linkrow ${isNew&&own?"hidden":""}><span>Liên kết (Google Drive, Google Docs, trang web…)</span><input data-f="url" value="${esc(doc.url)}" placeholder="https://drive.google.com/…"></label>
    <label class="fld2"><span>Tên tài liệu</span><input data-f="title" maxlength="200" value="${esc(doc.title)}" placeholder="Ví dụ: Giáo trình Luật Dân sự tập 1"></label>
    <div class="row2"><label class="fld2"><span>Học phần</span><select data-f="course">${own?'<option value="">— Chung (chỉ hiện ở trang chủ khi có ★) —</option>':""}${COURSES.filter(c=>own||shEdit(c.id)).map(c=>`<option value="${esc(c.id)}"${doc.course===c.id?" selected":""}>${esc(c.name)}</option>`).join("")}</select></label>
      <label class="fld2"><span>Thư mục</span><select data-f="folder">${folderOpts(doc.course)}</select></label></div>
    <label class="fld2"><span>Ghi chú (không bắt buộc)</span><input data-f="note" maxlength="200" value="${esc(doc.note||"")}" placeholder="Ví dụ: Bản cập nhật 2026, dùng cho chương 3–5"></label>
    ${own?`<label class="chk2"><input type="checkbox" data-f="star" ${doc.star?"checked":""}> ★ Tài liệu, giáo trình thông dụng — hiện ở trang chủ</label>`:""}
    <p class="err2" data-err role="alert"></p>`,
    `<span class="sp"></span><span class="muted" data-msg></span><button type="button" class="b2" data-x>Hủy</button><button type="button" class="b2 pri" data-save>${isNew?"Thêm tài liệu":"Lưu"}</button>`);
  const q=s=>d.querySelector(s);let mode=own?"file":"link",file=null,pndFiles=null,pndLoading=false;
  const renderPnd=()=>{
    const select=q("[data-pndselect]"), previous=select.value;
    const term=q("[data-pndsearch]").value.trim().toLocaleLowerCase("vi");
    const matches=pndFiles.filter(item=>item.title.toLocaleLowerCase("vi").includes(term));
    select.innerHTML='<option value="">— Chọn tệp —</option>'+matches.map(item=>
      `<option value="${esc(item.pndId)}">${esc(item.title)}</option>`).join("");
    if(matches.some(item=>item.pndId===previous))select.value=previous;
    q("[data-pndmsg]").textContent=matches.length?matches.length+" tệp công khai có thể chọn.":"Không tìm thấy tệp PND đã mở chia sẻ.";
  };
  async function loadPnd(){
    if(pndLoading||pndFiles)return;
    pndLoading=true;
    q("[data-pndmsg]").textContent="Đang đọc thư viện PND…";
    try{pndFiles=await shPndFiles();renderPnd()}
    catch(ex){q("[data-pndmsg]").textContent="Chưa đọc được PND: "+shErrMsg(ex)+" Bấm Chọn tệp từ PND để thử lại."}
    finally{pndLoading=false}
  }
  q("[data-f=course]").onchange=e=>{doc.folder="";q("[data-f=folder]").innerHTML=folderOpts(e.target.value)};
  if(isNew&&own){q("[data-src]").onclick=e=>{const b=e.target.closest("button");if(!b)return;mode=b.dataset.v;d.querySelectorAll("[data-src] button").forEach(x=>x.classList.toggle("on",x===b));q("[data-file]").hidden=mode!=="file";q("[data-fname]").hidden=mode!=="file";q("[data-linkrow]").hidden=mode!=="link";q("[data-pndrow]").hidden=mode!=="pnd";if(mode==="pnd")void loadPnd()};
    q("[data-pndsearch]").oninput=()=>{if(pndFiles)renderPnd()};
    q("[data-pndselect]").onchange=e=>{
      const item=pndFiles?.find(x=>x.pndId===e.target.value);
      if(item)q("[data-f=title]").value=item.title.slice(0,200);
    };
    const takeF=f=>{file=f;q("[data-fname]").textContent="Đã chọn: "+f.name+" ("+Math.round(f.size/1024)+" KB)";if(!q("[data-f=title]").value.trim())q("[data-f=title]").value=f.name.replace(/\.[^.]+$/,"").replace(/[_-]+/g," ")};
    if(preFile)setTimeout(()=>takeF(preFile),0);
    shPicker(q("[data-file]"),q("[data-filein]"),f=>{file=f;q("[data-fname]").textContent="Đã chọn: "+f.name+" ("+Math.round(f.size/1024)+" KB)";if(!q("[data-f=title]").value.trim())q("[data-f=title]").value=f.name.replace(/\.[^.]+$/,"").replace(/[_-]+/g," ")},true)}
  q("[data-save]").onclick=async()=>{const err=t=>{q("[data-err]").textContent=t};const title=q("[data-f=title]").value.trim();
    if(title.length<2)return err("Nhập tên tài liệu.");if(!own&&!shEdit(q("[data-f=course]").value))return err("Chọn học phần được giao.");
    const data={title,course:q("[data-f=course]").value,folder:q("[data-f=folder]").value,note:q("[data-f=note]").value.trim(),star:own?q("[data-f=star]").checked:!!doc.star,updated:shNow()};
    q("[data-save]").disabled=true;
    try{if(isNew&&mode==="file"){if(!file)throw new Error("Chọn tệp cần tải lên.");q("[data-msg]").textContent="Đang kết nối Google Drive…";
        const parent=await shDriveFolder(data.course);q("[data-msg]").textContent="Đang tải lên "+file.name+"…";
        const up=await shDriveUpload(file,parent);await shDriveShare(up.id);Object.assign(data,{url:up.webViewLink||("https://drive.google.com/file/d/"+up.id+"/view"),driveId:up.id,mime:up.mimeType||file.type||"",size:file.size|0})}
      else if(isNew&&mode==="pnd"){
        const item=pndFiles?.find(x=>x.pndId===q("[data-pndselect]").value);
        if(!item)throw new Error("Chọn một tệp từ PND.");
        const source=await SH.fs.doc("pnd_items/"+item.pndId).get();
        const current=source.data();
        if(current?.access!=="cong-khai"||current.shared!==true||current.locked||current.isNote)
          throw new Error("Tệp PND hiện không còn được mở chia sẻ.");
        Object.assign(data,{pndId:item.pndId,url:item.url,driveId:item.driveId,mime:item.mime});
      }
      else{const url=q("[data-f=url]").value.trim();if(!/^https?:\/\//i.test(url))throw new Error("Dán liên kết bắt đầu bằng https://");data.url=url;const m=url.match(/\/d\/([A-Za-z0-9_-]{20,})/)||url.match(/[?&]id=([A-Za-z0-9_-]{20,})/);data.driveId=/drive\.google\.com/.test(url)&&m?m[1]:""}
      q("[data-msg]").textContent="Đang lưu…";
      if(isNew){data.added=shNow();const r=await SH.fs.collection("pnl_docs").add(data);SH.docs.push(Object.assign({id:r.id},data))}
      else{await SH.fs.doc("pnl_docs/"+doc.id).set(data,{merge:true});Object.assign(SH.docs.find(x=>x.id===doc.id),data)}
      d.close();shToast(isNew?"Đã thêm tài liệu "+title:"Đã lưu");shRefresh()}
    catch(ex){err(shErrMsg(ex))}finally{q("[data-save]").disabled=false;q("[data-msg]").textContent=""}}}
function shFolderDlg(f,cid,parent){if(!shEdit(f?f.course:cid))return;
  shPrompt(f?"Đổi tên thư mục":"Thư mục mới","Tên thư mục",f?f.name:"",async name=>{
    try{if(f){await SH.fs.doc("pnl_folders/"+f.id).set({name},{merge:true});f.name=name}
      else{const data={name,course:cid,parent:parent||"",order:SH.folders.filter(x=>x.course===cid&&(x.parent||"")===(parent||"")).length,created:shNow()};const r=await SH.fs.collection("pnl_folders").add(data);SH.folders.push(Object.assign({id:r.id},data))}
      shToast(f?"Đã đổi tên":"Đã tạo thư mục "+name);shRefresh()}catch(ex){shToast("Chưa lưu được: "+shErrMsg(ex))}})}
function shLinkDlg(){const d=shDlg("Thêm liên kết thông dụng",`<label class="fld2"><span>Tên hiển thị</span><input data-f="name" maxlength="60" placeholder="Ví dụ: Cổng thông tin điện tử Chính phủ"></label><label class="fld2"><span>Địa chỉ</span><input data-f="url" placeholder="https://…"></label><p class="note2">Liên kết đầu tiên sếp thêm sẽ thay bộ mặc định; em tự đưa PND và Thư viện pháp luật vào danh sách để không mất.</p><p class="err2" data-err></p>`,
    `<button type="button" class="b2" data-x>Hủy</button><button type="button" class="b2 pri" data-save>Thêm</button>`);
  const q=s=>d.querySelector(s);
  q("[data-save]").onclick=async()=>{const name=q("[data-f=name]").value.trim(),url=q("[data-f=url]").value.trim();
    if(!name||!/^https?:\/\//i.test(url)){q("[data-err]").textContent="Nhập tên và địa chỉ bắt đầu bằng https://";return}
    try{if(!SH.links.length)for(const [i,l] of SH_DEF_LINKS.entries()){const r=await SH.fs.collection("pnl_links").add({name:l.name,url:l.url,order:i});SH.links.push({id:r.id,name:l.name,url:l.url,order:i})}
      const data={name,url,order:SH.links.length};const r=await SH.fs.collection("pnl_links").add(data);SH.links.push(Object.assign({id:r.id},data));d.close();shRefresh()}
    catch(ex){q("[data-err]").textContent="Chưa lưu được: "+shErrMsg(ex)}}}

/* ---- Google Drive (chỉ quyền drive.file: tệp, thư mục do thư viện tạo) ---- */
let shDriveTok=null;
function shDriveToken(prompt){return new Promise((res,rej)=>{
  if(shDriveTok&&shDriveTok.exp>Date.now()+60000)return res(shDriveTok.t);
  if(!(window.google&&google.accounts&&google.accounts.oauth2))return rej(new Error("Chưa tải được dịch vụ đăng nhập Google, tải lại trang rồi thử lại."));
  const hint=(fbAuth&&fbAuth.currentUser&&fbAuth.currentUser.email)||FB_ADMIN_EMAILS[0];
  const c=google.accounts.oauth2.initTokenClient({client_id:SH_CLIENT_ID,scope:"https://www.googleapis.com/auth/drive.file",hint,login_hint:hint,prompt:prompt||"",
    callback:r=>{if(r&&r.access_token){shDriveTok={t:r.access_token,exp:Date.now()+(r.expires_in|0)*1000};res(r.access_token)}else rej(new Error((r&&r.error)||"Chưa cấp quyền Drive"))},
    error_callback:e=>rej(new Error(e&&e.type==="popup_closed"?"Cửa sổ cấp quyền Google Drive đã đóng.":"Chưa mở được cửa sổ cấp quyền Google Drive (cho phép cửa sổ bật lên)."))});
  c.requestAccessToken({prompt:prompt||"",hint,login_hint:hint})})}
async function shDrive(url,opt){const tk=await shDriveToken();const r=await fetch(url,Object.assign({},opt,{headers:Object.assign({},(opt||{}).headers||{},{Authorization:"Bearer "+tk})}));
  const j=await r.json().catch(()=>({}));if(r.status===401){shDriveTok=null}if(!r.ok)throw new Error((j.error&&j.error.message)||"Google Drive "+r.status);return j}
async function shDriveFolder(cid){const meta=SH.fs.doc("pnl_meta/drive");let m={};try{m=(await meta.get()).data()||{}}catch(e){}
  const make=async(name,parent)=>(await shDrive("https://www.googleapis.com/drive/v3/files?fields=id",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name,mimeType:"application/vnd.google-apps.folder",parents:parent?[parent]:undefined})})).id;
  const alive=async id=>{if(!id)return false;try{const j=await shDrive("https://www.googleapis.com/drive/v3/files/"+id+"?fields=id,trashed");return !j.trashed}catch(e){return false}};
  if(!(await alive(m.root))){m.root=await make("PNL - Phúc Nguyên Library");m.courses={}}
  m.courses=m.courses||{};const key=cid||"_chung";
  if(!(await alive(m.courses[key]))){const c=course(cid);m.courses[key]=await make(c?c.name:"Tài liệu chung",m.root)}
  await meta.set(m,{merge:true});return m.courses[key]}
async function shDriveUpload(file,parent){const tk=await shDriveToken();
  const start=await fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,name,mimeType,webViewLink",{method:"POST",headers:{Authorization:"Bearer "+tk,"Content-Type":"application/json; charset=UTF-8","X-Upload-Content-Type":file.type||"application/octet-stream"},body:JSON.stringify({name:file.name,parents:[parent]})});
  if(!start.ok)throw new Error("Không khởi tạo được tải lên Drive ("+start.status+").");
  const r=await fetch(start.headers.get("Location"),{method:"PUT",headers:{"Content-Type":file.type||"application/octet-stream"},body:file});const j=await r.json().catch(()=>({}));
  if(!r.ok)throw new Error((j.error&&j.error.message)||"Tải lên lỗi "+r.status);return j}
const shDriveShare=id=>shDrive("https://www.googleapis.com/drive/v3/files/"+encodeURIComponent(id)+"/permissions?sendNotificationEmail=false",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({role:"reader",type:"anyone"})});

/* ================= Soạn Tóm tắt & Mind map của một chương ================= */
const SH_SO_MUC=/^(?:\d+(?:\.\d+)*\.?|[a-zđ]\)|[IVXLC]+\.)\s+/,SH_DIEU=/\bĐiều\s+\d+/i,SH_Y_CON=/^([^:]{2,70}):\s+(.+)$/;
const shClean=s=>String(s).trim().replace(/\*\*|__/g,"").replace(/\s+/g," ");
function shNumberHeading(line){
  const m=String(line).trim().match(/^([IVXLCDM]+)\.\s+(.+)$/);
  if(m)return {cap:2,title:shClean(m[1]+". "+m[2]),numbered:true};
  const n=String(line).trim().match(/^(\d+(?:\.\d+){0,3})(\.)?\s+(.+)$/);
  if(n&&(n[2]||n[1].includes(".")))return {cap:2+n[1].split(".").length,title:shClean(n[1]+". "+n[3]),numbered:true};
  return null}
function shOutline(md,so,tenCh){const loi=[],cb=[],root={t:"Chương "+so+". "+tenCh};let stack=[root],cur0=root,group=0,pending=false,numbered=false,split=false,seen=false;
  String(md||"").split(/\r?\n/).forEach((raw,i)=>{const line=raw.trim(),L=i+1;
    if(!line||line.startsWith("<!--"))return;
    if(/^===TỰ KIỂM|^===TU KIEM/i.test(line))return;
    if(/^---$/.test(line)){
      if(!seen||pending){loi.push("Dòng "+L+": dấu --- phải nằm giữa hai đề mục.");return}
      pending=true;split=true;return}
    const chapter=line.match(/^(?:#\s+)?Chương\s+(\d+)\s*[.,:–—-]\s*(.+)$/i);
    if(chapter&&!seen&&!root.b&&!root.cs){if(+chapter[1]!==+so)loi.push("Dòng "+L+": số chương không khớp Chương "+so);return}
    const h=line.match(/^(#{1,6})\s+(.*)$/);
    const nh=!h&&shNumberHeading(line);
    if(h||nh){const cap=h?h[1].length:nh.cap;let title=h?shClean(h[2]):nh.title;
      if(!title){loi.push("Dòng "+L+": đề mục trống");return}
      if(cap===1)return;
      if(cap-1>stack.length){loi.push("Dòng "+L+": nhảy cấp đề mục ở \""+title+"\" — bổ sung cấp cha trước.");return}
      if(h)title=title.replace(SH_SO_MUC,"");
      if(nh)numbered=true;
      if(pending){group++;pending=false}
      seen=true;
      if(SH_DIEU.test(title))cb.push("Dòng "+L+": tên đề mục có số điều luật — nên chuyển sang dòng CS: \""+title+"\"");
      if(title.split(/\s+/).length>14)cb.push("Dòng "+L+": tên đề mục dài, mind map sẽ khó đọc: \""+title+"\"");
      const node={t:title,mmGroup:group};stack.length=cap-1;(stack[stack.length-1].c=stack[stack.length-1].c||[]).push(node);stack.push(node);cur0=node;return}
    if(pending){loi.push("Dòng "+L+": sau --- cần một đề mục (I., 1., 1.1. hoặc ##).");return}
    const cs=line.match(/^\s*>?\s*CS\s*:\s*(.*)$/i);
    if(cs){const v=shClean(cs[1]);if(cur0.cs){cb.push("Dòng "+L+": \""+cur0.t+"\" có hơn một dòng CS — đã nối lại");cur0.cs+="; "+v}else cur0.cs=v;return}
    const b=line.match(/^\s*[-*+•]\s+(.*)$/);let v;
    if(b)v=shClean(b[1]);else{v=shClean(line);cb.push("Dòng "+L+": dòng không có dấu \"- \" ở đầu, đã coi là một ý")}
    if(/\[(KIỂM TRA|KIEM TRA)\]/i.test(v)){cb.push("Dòng "+L+": còn nhãn [KIỂM TRA] (ẩn trên web, cần tra lại)");v=v.replace(/\s*\[(KIỂM TRA|KIEM TRA)\]\s*/ig," ").trim()}
    if(v)(cur0.b=cur0.b||[]).push(v)});
  if(pending)loi.push("Sau dấu --- cuối chương chưa có đề mục.");
  (function soat(n,path){if(!n.b&&!n.c)cb.push("\""+path.join(" › ")+"\" chưa có ý nội dung nào");if(n!==root&&!n.cs)cb.push("\""+path.join(" › ")+"\" thiếu dòng CS (cơ sở pháp lý, nếu có)");(n.c||[]).forEach(k=>soat(k,path.concat(k.t)))})(root,["Chương "+so]);
  if(!root.c&&!root.b)loi.push("Chưa có nội dung. Bắt đầu bằng I. Tên mục hoặc ## Tên mục, rồi các ý - …");
  if(numbered||split)root.mmMode="manual";
  else (function clean(n){delete n.mmGroup;(n.c||[]).forEach(clean)})(root);
  return {root,loi,cb}}
function shManualGroups(root){
  let count=1;function scan(n){count=Math.max(count,(n.mmGroup||0)+1);(n.c||[]).forEach(scan)}scan(root);
  const pick=(n,g)=>{const kids=(n.c||[]).map(k=>pick(k,g)).filter(Boolean),own=(n.mmGroup||0)===g;
    if(!own&&!kids.length)return null;const out={t:n.t};if(own&&n.b)out.b=n.b;if(kids.length)out.c=kids;return out};
  return Array.from({length:count},(_,g)=>(root.c||[]).map(n=>pick(n,g)).filter(Boolean))}
const shBoCham=s=>s.endsWith(".")&&!s.endsWith("..")?s.slice(0,-1):s;
/* Số đề mục dùng để phân cấp dàn ý; không phải tên nhánh mind map. */
function shMmTitle(t){return String(t||"").trim().replace(/^(?:[IVXLCDM]+\.|\d+\.(?:\d+(?:\.\d+)*\.?)?)\s+/,"")}
function shMmLabel(t){const s=String(t||"");const m=s.match(/^(Sơ đồ \d+ · )(.+)$/);return m?m[1]+m[2].split(" · ").map(shMmTitle).join(" · "):s}
function shMmData(n){const out={t:shMmTitle(n.t)};let kids=n.c||[],bs=n.b||[];
  if(!kids.length&&bs.length>=2&&bs.every(x=>SH_Y_CON.test(x))){kids=bs.map(x=>{const m=x.match(SH_Y_CON),v=m[2].trim();return {t:m[1].trim(),b:[v.charAt(0).toUpperCase()+v.slice(1)]}});bs=[]}
  if(kids.length){out.c=kids.map(shMmData);out.l=out.c.some(k=>k.c)?"row":kids.length>=5?"cols2":"stack"}
  if(bs.length)out.d=bs.flatMap(x=>shBoCham(x).split(/\s*;\s+/)).filter(Boolean).map(x=>x.charAt(0).toUpperCase()+x.slice(1)).join(" · ");
  return out}
function shMeasure(sheet){let h=document.getElementById("shMeasure");if(!h){h=document.createElement("div");h.id="shMeasure";h.className="mm-canvas";h.setAttribute("aria-hidden","true");h.style.cssText="position:absolute;left:-99999px;top:0;visibility:hidden;width:max-content";document.body.appendChild(h)}
  h.innerHTML=mmHTML(sheet);const r=[h.scrollWidth,h.scrollHeight];h.innerHTML="";return r}
function shTenTo(ts){let s=ts.join(" · ");if(ts.length>1&&s.length>48)s=s.slice(0,46).replace(/\s+\S*$/,"").replace(/[ ·]+$/,"")+" …";return s}
function shMaps(root,so,tenCh){const h1="Chương "+so,muc=root.c||[];const W1=1500,W2=1720,H2=1150;
  if(!muc.length)return [{k:"Sơ đồ Chương "+so,h1,h2:tenCh,c:[shMmData({t:tenCh,b:root.b||[]})]}];
  const to=nodes=>({k:"",h1,h2:tenCh,c:nodes});
  if(root.mmMode==="manual"){const groups=shManualGroups(root);
    return groups.map((nodes,i)=>{const content=nodes.map(shMmData);if(i===0&&root.b&&root.b.length)content.unshift(shMmData({t:tenCh,b:root.b}));const sheet=to(content);sheet.k=groups.length===1?"Sơ đồ Chương "+so:"Sơ đồ "+(i+1)+" · "+shTenTo(nodes.map(n=>shMmTitle(n.t)));return sheet})}
  const dv=[];
  if(root.b&&root.b.length)dv.push([[shMmData({t:tenCh,b:root.b})],[tenCh],null]);
  muc.forEach(m=>{const top=shMmData(m);if(top.c)top.l="row";const kids=top.c||[];
    if(!kids.length||shMeasure(to([top]))[0]<=W1){dv.push([[top],[top.t],null]);return}
    const nhom=[];let g=[];kids.forEach(k=>{const thu=g.concat([k]);if(g.length&&shMeasure(to([{...top,l:"row",c:thu}]))[0]>W1){nhom.push(g);g=[k]}else g=thu});if(g.length)nhom.push(g);
    nhom.forEach((x,p)=>dv.push([[{...top,l:"row",c:x}],[top.t],`(${p+1}/${nhom.length})`]))});
  const maps=[];let i=0;
  while(i<dv.length){let [nodes,ts,phan]=dv[i];nodes=nodes.slice();ts=ts.slice();let j=i+1;
    while(phan===null&&j<dv.length&&dv[j][2]===null){const [w,hh]=shMeasure(to(nodes.concat(dv[j][0])));if(w>W2||hh>H2)break;nodes=nodes.concat(dv[j][0]);ts=ts.concat(dv[j][1]);j++}
    const sheet=to(nodes);if(phan)sheet.h3=`${ts[0]} (phần ${phan.slice(1,-1)})`;sheet.k=dv.length>1?`${maps.length+1}. ${shTenTo(ts)}${phan?" "+phan:""}`:"Sơ đồ Chương "+so;maps.push(sheet);i=j}
  if(maps.length===1)maps[0].k="Sơ đồ Chương "+so;return JSON.parse(JSON.stringify(maps))}
function shSheetHTML(m){return `<p style="font:700 13px var(--p-sans);color:var(--p-navy);margin:0 0 6px">${esc(shMmLabel(m.k))}</p><section class="sheet" style="margin:0 0 16px"><div class="sheet-deco" aria-hidden="true"></div><img class="sheet-logo" src="assets/logo.png" alt=""><div class="mm-vp" style="overflow:auto"><div class="mm-sizer"><div class="mm-canvas">${mmHTML(m)}</div></div></div></section>`}
function shFit(root){root.querySelectorAll(".mm-vp").forEach(vp=>{const sz=vp.querySelector(".mm-sizer"),cv=vp.querySelector(".mm-canvas");cv.style.transform="none";cv.style.transformOrigin="0 0";
  const w=cv.scrollWidth,h=cv.scrollHeight,s=Math.max(.35,Math.min(1,(vp.clientWidth-4)/w));cv.style.transform=`scale(${s})`;sz.style.width=Math.ceil(w*s)+"px";sz.style.height=Math.ceil(h*s)+"px"})}
/* Keep preview state independent from typing and speech recognition. */
function shPreviewState(){
  return {page:0,valid:[],hasValid:false,offsets:new Map(),key:"",html:null,
    accept(r,maps){if(!r.loi.length){this.valid=maps;this.hasValid=true}return this.valid},
    choose(i){this.page=Math.max(0,Math.min(Math.max(0,this.valid.length-1),Number(i)||0));return this.page},
    remember(p){if(!this.key)return;const vp=p.querySelector(".mm-vp");this.offsets.set(this.key,{top:p.scrollTop,left:p.scrollLeft,x:vp?.scrollLeft||0,y:vp?.scrollTop||0})},
    paint(p,key,html,fit){if(this.key===key&&this.html===html)return false;
      this.remember(p);const saved=this.offsets.get(key)||{top:0,left:0,x:0,y:0};
      p.innerHTML=html;this.key=key;this.html=html;
      if(fit)fit(p);const vp=p.querySelector(".mm-vp");if(vp){vp.scrollLeft=saved.x;vp.scrollTop=saved.y}
      p.scrollTop=saved.top;p.scrollLeft=saved.left;return true}
  }
}
const SH_TPL="I. Khái niệm và đặc điểm\n1. Khái niệm\n- Nội dung khái niệm.\n1.1. Phân tích khái niệm\n- Ý phân tích.\n1.1.1. Ví dụ\n- Nội dung ví dụ.\n2. Đặc điểm\n- Đặc điểm thứ nhất.\n- Đặc điểm thứ hai.\n\n---\n\nII. Mục tiếp theo\n1. Nội dung\n> CS: Điều … (nếu có)\n- Ý nội dung.";
function shNextHeading(before,level){
  const counts=[0,0,0,0,0];const roman=n=>{let out="";for(const [v,s] of [[1000,"M"],[900,"CM"],[500,"D"],[400,"CD"],[100,"C"],[90,"XC"],[50,"L"],[40,"XL"],[10,"X"],[9,"IX"],[5,"V"],[4,"IV"],[1,"I"]])while(n>=v){out+=s;n-=v}return out||"I"};
  const romanNum=s=>{const v={I:1,V:5,X:10,L:50,C:100,D:500,M:1000};return [...s].reduce((n,c,i)=>n+(v[c]<(v[s[i+1]]||0)?-v[c]:v[c]),0)};
  String(before).split(/\r?\n/).forEach(line=>{const m=line.trim().match(/^([IVXLCDM]+)\.\s+\S/),d=line.trim().match(/^(\d+(?:\.\d+){0,3})\.?\s+\S/),h=line.trim().match(/^(#{2,5})\s+\S/);
    if(m){counts[1]=romanNum(m[1]);counts.fill(0,2)}else if(d&&(d[1].includes(".")||/^\d+\./.test(line.trim()))){const nums=d[1].split(".").map(Number);nums.forEach((n,i)=>{if(i+2<counts.length)counts[i+2]=n});counts.fill(0,Math.min(5,nums.length+2))}else if(h){const k=h[1].length-1;counts[k]++;counts.fill(0,k+1)}});
  counts[level]++;for(let i=2;i<level;i++)if(!counts[i])counts[i]=1;
  return level===1?roman(counts[1])+". ":counts.slice(2,level+1).join(".")+". "}
/* Vietnamese dictation: browser recognition; audio is not stored by PNL. */
function shVoiceCommands(s){
  const marks={"dấu chấm phẩy":";","dấu hai chấm":":","dấu chấm hỏi":"?","dấu chấm than":"!","dấu phẩy":",","dấu chấm":".","xuống dòng":"\n","xuống đoạn":"\n\n"};
  return String(s||"").trim().replace(/(?:^|[ \t]+)(dấu chấm phẩy|dấu hai chấm|dấu chấm hỏi|dấu chấm than|dấu phẩy|dấu chấm|xuống dòng|xuống đoạn)(?=$|[\s.,;:!?])(?:[ \t]*[.,;:!?](?=\s|$))?/giu,(_,cmd)=>marks[cmd.toLowerCase()]+(marks[cmd.toLowerCase()].includes("\n")?"":" "))
    .replace(/[ \t]+([,;:!?])/g,"$1").replace(/[ \t]*\n[ \t]*/g,"\n").replace(/[ \t]+([.])(?=\s|$)/g,"$1").replace(/([,;:!?])(?=[.,;:!?])/g,"").replace(/[ \t]{2,}/g," ");
}
const shVoiceHeading=/^\s*(?:#{1,6}\s|[IVXLCDM]+\.\s|\d+(?:\.\d+)*\.?\s)/;
function shVoiceCap(t,start){
  const cap=s=>s.replace(/\p{L}/u,c=>c.toLocaleUpperCase("vi"));
  let text=String(t||"");
  if(start)text=cap(text);
  return text.replace(/([.!?][ \t]+|\n[ \t]*(?:(?:[-*+]|#{1,6}|[IVXLCDM]+\.|\d+(?:\.\d+)*\.?)\s+)?)([\p{Ll}])/gu,(_,a,c)=>a+c.toLocaleUpperCase("vi"));
}
function shVoiceText(value,pos,spoken,mark=""){
  let t=shVoiceCommands(spoken).replace(/^[ \t]+|[ \t]+$/g,"");if(!t)return {value,pos};
  let left=value.slice(0,pos),right=value.slice(pos);
  const line=left.slice(left.lastIndexOf("\n")+1),heading=shVoiceHeading.test(line),body=left.trimEnd();
  // Do not infer punctuation in outline titles or in the middle of existing text.
  if(mark&&!heading&&line.trim().length>12&&/[^\s.,;:!?]$/.test(body)&&!/^[\s.,;:!?]/.test(t)&&!/^[-*+]\s*$/.test(line)){
    left=body+mark;
  }
  if(/^[.,;:!?]/.test(t)&&/[.,;:!?]$/.test(left.trimEnd())&&!/^\s*(?:[IVXLCDM]+\.|\d+(?:\.\d+)*\.)\s*$/.test(line))left=left.trimEnd().replace(/[.,;:!?]+$/,"");
  if(/^[.,;:!?]/.test(t))left=left.replace(/[ \t]+$/,"");
  const nowLine=left.slice(left.lastIndexOf("\n")+1);
  const atStart=!nowLine.trim()||/^\s*(?:(?:[-*+•]|#{1,6}|[IVXLCDM]+\.|\d+(?:\.\d+)*\.?)\s*|>?\s*CS\s*:\s*)$/i.test(nowLine)||/[.!?]["”’)]*[ \t]*$/.test(nowLine);
  t=shVoiceCap(t,atStart&&!/^[.,;:!?]/.test(t));
  const before=left&&!/\s$/.test(left)&&!/[.,;:!?\n)]/.test(t[0])&&!/[(]$/.test(left)?" ":"";
  const after=right&&!/^[\s.,;:!?)]/.test(right)&&!/\s$/.test(t)?" ":"";
  const chunk=before+t;
  return {value:left+chunk+after+right,pos:left.length+chunk.length}
}
// Use silence duration as a hint, not a semantic rule for legal punctuation.
function shVoicePauseMark(ms){return ms>=1450?".":ms>=550?",":""}
function shVoiceWords(t){return String(t||"").normalize("NFC").toLocaleLowerCase("vi").match(/[\p{L}\p{N}]+/gu)||[]}
// A pause may occur inside a single recognition result. Anchor it to the exact
// interim word prefix; never guess a cut when the recognizer revises the words.
function shVoiceCuts(text,cuts){
  let t=String(text||"");const words=[...t.matchAll(/[\p{L}\p{N}]+/gu)],norm=shVoiceWords(t);const insert=new Map();
  for(const c of cuts||[]){const n=c.words.length;if(!n||n>words.length||!c.words.every((w,i)=>w===norm[i]))continue;
    const at=words[n-1].index+words[n-1][0].length;
    if(/^\s*[.,;:!?]/.test(t.slice(at)))continue;
    if(!insert.has(at)||c.mark===".")insert.set(at,c.mark)}
  for(const [at,mark] of [...insert].sort((a,b)=>b[0]-a[0]))t=t.slice(0,at)+mark+t.slice(at);
  return t
}
function shVoicePause(s,gap,enabled){
  const mark=enabled?shVoicePauseMark(gap):"";if(!mark)return;
  if(s.partial&&s.partial.words.length){
    const key=s.partial.index,cuts=s.cuts.get(key)||[];
    cuts.push({words:s.partial.words.slice(),mark});s.cuts.set(key,cuts)
  }else if(s.seen.size)s.mark=mark
}
// Measure the real quiet intervals using the microphone level; speech events
// remain a fallback if the audio API is unavailable. No audio is recorded.
async function shVoiceMeter(s,isActive,onPause){
  if(typeof navigator==="undefined"||!navigator.mediaDevices?.getUserMedia)return;
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  let stream,ctx,timer;
  const release=()=>{if(timer)clearInterval(timer);if(stream)stream.getTracks().forEach(t=>t.stop());if(ctx)ctx.close().catch(()=>{});s.meter=false};
  try{
    stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false});
    if(!isActive()){release();return}
    s.releaseMeter=release;ctx=new AC();if(ctx.state==="suspended")await ctx.resume();
    if(!isActive()){release();return}
    const source=ctx.createMediaStreamSource(stream),an=ctx.createAnalyser();an.fftSize=1024;source.connect(an);
    const data=new Float32Array(an.fftSize);let lastVoice=0,started=false,loud=0,noise=.004;
    s.meter=true;s.pause=null;
    timer=setInterval(()=>{if(!isActive()){release();return}an.getFloatTimeDomainData(data);
      const rms=Math.sqrt(data.reduce((sum,v)=>sum+v*v,0)/data.length),now=Date.now();
      const threshold=Math.max(.009,Math.min(.035,noise*3.2));
      if(rms>=threshold){
        if(++loud>=2){if(started&&now-lastVoice>=550)onPause(now-lastVoice);lastVoice=now;started=true}
      }else{loud=0;noise=noise*.98+Math.min(rms,.016)*.02}
    },50);
  }catch(_){release()}
}
function shBindVoice(ed,src,later){
  const button=ed.querySelector("[data-voice]"),msg=ed.querySelector("[data-voice-msg]"),preview=ed.querySelector("[data-voice-preview]"),auto=ed.querySelector("[data-voice-auto]");
  const Engine=window.SpeechRecognition||window.webkitSpeechRecognition;
  let active=null;
  const say=t=>{msg.textContent=t};
  const lock=()=>{const controls=[...ed.querySelectorAll("[data-ins],[data-level],[data-break],[data-file],[data-tpl],[data-save],[data-del]")];const prev=controls.map(x=>[x,x.disabled]);controls.forEach(x=>x.disabled=true);const read=src.readOnly;src.readOnly=true;return ()=>{prev.forEach(([x,v])=>x.disabled=v);src.readOnly=read}};
  const finish=(s,t)=>{if(active!==s)return;active=null;clearTimeout(s.timer);s.releaseMeter?.();s.unlock();button.disabled=false;button.textContent="🎙 Đọc thành văn bản";button.setAttribute("aria-pressed","false");preview.textContent="";say(t||"Đã dừng. Chỉnh sửa hoặc đặt con trỏ rồi đọc tiếp.")};
  const cancel=()=>{if(!active)return;const s=active;finish(s,"Đã dừng micro.");try{s.rec.abort()}catch(_){}};
  if(!Engine){button.disabled=true;say("Trình duyệt chưa hỗ trợ nhận dạng giọng nói. Thử Chrome hoặc nhập bằng bàn phím.");return {cancel}}
  button.onclick=()=>{
    if(active){const s=active;s.stopping=true;button.disabled=true;button.textContent="Đang kết thúc…";say("Đang nhận phần lời đọc cuối cùng…");try{s.rec.stop();if(active===s)s.timer=setTimeout(()=>{if(active===s){finish(s,"Đã dừng; phần đã nhận dạng được giữ nguyên.");try{s.rec.abort()}catch(_){}}},5000)}catch(_){finish(s)}return}
    if(ed.querySelector("[data-save]").disabled)return;
    let rec;try{rec=new Engine()}catch(_){say("Không khởi tạo được nhận dạng giọng nói.");return}
    const s={rec,pos:src.selectionStart,seen:new Set(),unlock:lock(),timer:null,error:"",pause:null,mark:"",lastPos:-1,partial:null,cuts:new Map(),meter:false,releaseMeter:null,stopping:false};active=s;
    rec.lang="vi-VN";rec.continuous=true;rec.interimResults=true;rec.maxAlternatives=1;
    button.textContent="■ Dừng đọc";button.setAttribute("aria-pressed","true");say("Đang mở micro…");
    rec.onstart=()=>{if(active===s)say("Đang nghe tiếng Việt. Đọc rõ từng câu; bấm Dừng đọc khi xong.")};
    const pause=gap=>shVoicePause(s,gap,auto.checked);
    rec.onspeechend=()=>{if(active===s&&!s.meter)s.pause=Date.now()};
    rec.onspeechstart=()=>{if(active===s&&!s.meter&&s.pause!=null){pause(Date.now()-s.pause);s.pause=null}};
    const update=out=>{const top=src.scrollTop,left=src.scrollLeft,follow=src.scrollHeight-src.clientHeight-top<24&&s.pos>=src.value.length;src.value=out.value;s.pos=out.pos;s.lastPos=s.pos;src.setSelectionRange(s.pos,s.pos);src.scrollTop=follow?src.scrollHeight:top;src.scrollLeft=left;later()};
    rec.onresult=e=>{if(active!==s||!ed.isConnected)return;let interim=[];s.partial=null;
      for(let i=e.resultIndex;i<e.results.length;i++){const r=e.results[i],t=r[0]?.transcript||"";
        if(r.isFinal){if(s.seen.has(i))continue;s.seen.add(i);
          const line=src.value.slice(0,s.pos).split("\n").pop(),heading=shVoiceHeading.test(line);
          const spoken=auto.checked&&!heading?shVoiceCuts(t,s.cuts.get(i)):t;
          s.cuts.delete(i);const out=shVoiceText(src.value,s.pos,spoken,auto.checked?s.mark:"");s.mark="";update(out)}
        else {interim.push(t);s.partial={index:i,words:shVoiceWords(t)}}}
      preview.textContent=interim.join(" ").trim()};
    rec.onerror=e=>{if(active!==s)return;const why={"not-allowed":"Chưa được cấp quyền micro. Hãy cho phép micro trong trình duyệt.","service-not-allowed":"Dịch vụ nhận dạng bị trình duyệt chặn.","audio-capture":"Không tìm thấy micro hoạt động.","network":"Lỗi kết nối dịch vụ nhận dạng. Kiểm tra mạng rồi thử lại.","no-speech":"Chưa nghe thấy giọng nói. Bấm nút để đọc tiếp.","language-not-supported":"Trình duyệt không hỗ trợ nhận dạng tiếng Việt.","aborted":"Đã dừng micro."};s.error=why[e.error]||"Không nhận dạng được giọng nói. Thử lại.";finish(s,s.error);try{rec.abort()}catch(_){}};
    rec.onend=()=>{if(active!==s)return;if(s.stopping&&auto.checked&&s.seen.size){const left=src.value.slice(0,s.pos),right=src.value.slice(s.pos),line=left.split("\n").pop();if(!shVoiceHeading.test(line)&&line.trim().length>12&&/[\p{L}\p{N})”]$/u.test(left.trimEnd())&&(!right||/^\s*\n/.test(right)))update(shVoiceText(src.value,s.pos,"dấu chấm"))}finish(s,s.error||"Đã dừng. Văn bản đã nhận dạng được giữ lại; bấm nút để đọc tiếp.")};
    try{rec.start();void shVoiceMeter(s,()=>active===s,pause)}catch(e){finish(s,"Chưa mở được micro: "+(e.message||e))}
  };
  const observer=new MutationObserver(()=>{if(!ed.isConnected){cancel();observer.disconnect()}});
  observer.observe(document.body,{childList:true});
  return {cancel}
}
async function shEditor(c,ch){if(!c||!ch||!shEdit(c.id))return;let rec=null;
  if(ch.has){try{const s=await SH.fs.doc("pnl_hp_ch/"+shChId(c.id,ch.n)).get();if(s.exists)rec=s.data()}catch(e){}}
  const ghost=!!c.src&&!c.dyn&&!rec;let md=rec?rec.md||"":"";if(ghost){shToast("Đang mở bản gốc Chương "+ch.n+"…");md=await shGhMd(c,ch.n)}
  const isOv=!c.dyn&&!!rec;let title=ch.t,dirty=false,last=null,tab="mm";const view=shPreviewState();
  const ed=document.createElement("div");ed.className="dlg";ed.dataset.chapterEditor="true";ed.style.cssText="padding:0;align-items:stretch;overflow:hidden";
  ed.innerHTML=`<div style="background:var(--p-bg);width:100%;display:flex;flex-direction:column;height:100dvh;max-height:100vh;overflow:hidden">
    <div class="dview-top"><b>Chương ${ch.n}. <span data-t>${esc(title)}</span> <span style="font-weight:400;color:#cfe0ea">· ${esc(c.name)} · soạn dàn ý bên trái, xem trước bên phải</span></b><button type="button" class="tbtn" data-ren>Đổi tên chương</button><button type="button" class="tbtn" data-close>✕ Đóng</button></div>
    <div style="flex:1;min-height:0;min-width:0;overflow:hidden;display:grid;grid-template-columns:minmax(320px,42%) minmax(0,1fr)" class="ed-grid">
      <div style="display:flex;flex-direction:column;min-height:0;min-width:0;overflow:hidden;background:#fff;border-right:1px solid var(--p-line)">
        <div style="display:flex;gap:6px;flex-wrap:wrap;padding:8px 10px;border-bottom:1px solid var(--p-line);background:#f8fafc">
          <button type="button" class="b2 sm" data-level="1">＋ I. Mục lớn</button><button type="button" class="b2 sm" data-level="2">＋ 1. Ý nhỏ</button><button type="button" class="b2 sm" data-level="3">＋ 1.1.</button><button type="button" class="b2 sm" data-level="4">＋ 1.1.1.</button><button type="button" class="b2 sm" data-break>＋ Sơ đồ mới</button>
          <button type="button" class="b2 sm" data-ins="- ">＋ Ý nội dung</button><button type="button" class="b2 sm" data-ins="> CS: ">＋ Cơ sở pháp lý</button>
          <button type="button" class="b2 sm" data-voice aria-pressed="false">🎙 Đọc thành văn bản</button>
          <label class="b2 sm">📂 Mở tệp (.md, .txt, .docx)<input type="file" accept=".md,.txt,.docx,text/plain" hidden data-file></label>${md?"":'<button type="button" class="b2 sm" data-tpl>Mẫu chương</button>'}</div>
        <div style="padding:6px 14px;border-bottom:1px solid var(--p-line);background:#f8fafc;font-size:12px"><label class="chk2"><input type="checkbox" data-voice-auto checked> Gợi ý dấu câu theo nhịp nghỉ</label><div data-voice-msg role="status" class="muted" style="height:3.4em;overflow:auto">Đặt con trỏ rồi bấm Đọc thành văn bản. Có thể đọc “dấu phẩy”, “dấu chấm”, “dấu chấm phẩy”, “dấu hai chấm”, “xuống dòng”. Tự viết hoa đầu dòng, đầu câu. Nghỉ ngắn gợi ý dấu phẩy, nghỉ dài gợi ý dấu chấm; đọc “dấu chấm phẩy” khi cần chính xác. Kiểm tra trước khi lưu. Âm thanh có thể được dịch vụ trình duyệt xử lý trực tuyến; PNL không lưu bản ghi âm.</div><div data-voice-preview style="color:#1d5677;white-space:pre-wrap;height:1.5em;overflow:hidden"></div></div>
        <textarea data-src spellcheck="false" style="flex:1;min-height:0;border:0;resize:none;padding:14px 16px;font:14px/1.65 var(--p-sans);outline:none" placeholder="I. Tên mục&#10;1. Ý nhỏ&#10;1.1. Ý nhỏ hơn&#10;1.1.1. Ý nhỏ hơn nữa&#10;- Nội dung&#10;---&#10;II. Mục tiếp theo">${esc(md)}</textarea>
        <div class="muted" style="border-top:1px solid var(--p-line);padding:8px 14px;background:#f8fafc">I. Mục lớn · 1. Ý nhỏ · 1.1. Ý nhỏ hơn · 1.1.1. Ý chi tiết (số đề mục chỉ hiện trong Tóm tắt) · <b>---</b> trước đề mục để sang sơ đồ mới · "- " một ý · "&gt; CS:" cơ sở pháp lý nếu có. Cú pháp ## cũ vẫn dùng được.</div></div>
      <div style="display:flex;flex-direction:column;min-height:0;min-width:0;overflow:hidden">
        <div class="seg2" data-tabs style="margin:8px 12px;align-self:flex-start"><button type="button" data-v="mm" class="on">Mind map</button><button type="button" data-v="ly">Tóm tắt lý thuyết</button><button type="button" data-v="ck">Kiểm tra <span data-ck></span></button></div>
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:0 12px 6px;min-height:36px;flex-shrink:0"><div data-mapnav style="display:flex;align-items:center;gap:5px;min-width:0;flex:1"><button type="button" class="b2 sm" data-prev-map aria-label="Sơ đồ trước">‹</button><select data-map-select aria-label="Chọn sơ đồ" style="min-width:0;max-width:260px;flex:1;padding:5px;border:1px solid #cbd5e1;border-radius:5px;background:white;color:var(--p-navy)"></select><button type="button" class="b2 sm" data-next-map aria-label="Sơ đồ sau">›</button></div><label class="chk2" style="font-size:12px"><input type="checkbox" data-live checked> Tự cập nhật</label><button type="button" class="b2 sm" data-preview-refresh>Cập nhật</button></div>
        <div data-preview-note role="status" class="muted" style="min-height:1.5em;max-height:2.8em;overflow:auto;padding:0 16px;font-size:12px"></div>
        <div data-pane style="flex:1;min-height:0;min-width:0;overflow:auto;overflow-anchor:none;overscroll-behavior:contain;padding:4px 16px 16px"></div></div></div>
    <div class="dlg-foot"><span class="muted" data-msg>${ghost&&md?"Đang sửa từ bản gốc. Lưu xong, bản sửa thay bản gốc trên Tóm tắt và Mind map.":isOv?"Bản đã sửa (bản gốc vẫn giữ, có thể dùng lại).":""}</span><span class="sp"></span><label class="chk2"><input type="checkbox" data-draft ${ch.draft?"checked":""}> Lưu nháp (chưa hiện cho sinh viên)</label>
      ${ch.has?`<button type="button" class="b2 danger" data-del>${isOv?"Bỏ bản sửa, dùng lại bản gốc":"Xóa nội dung chương"}</button>`:""}<button type="button" class="b2" data-close>Hủy</button><button type="button" class="b2 pri" data-save>Lưu</button></div></div>`;
  document.body.appendChild(ed);document.body.style.overflow="hidden";
  if(innerWidth<860){const grid=ed.querySelector(".ed-grid");grid.style.gridTemplateColumns="minmax(0,1fr)";grid.style.gridTemplateRows="minmax(0,1fr) minmax(0,1fr)"}
  const q=s=>ed.querySelector(s),src=q("[data-src]");
  const build=()=>{const r=shOutline(src.value,ch.n,title);let maps=[];if(!r.loi.length&&(r.root.c||r.root.b)){try{maps=shMaps(r.root,ch.n,title);if(r.root.mmMode==="manual")maps.forEach((m,i)=>{const [w,h]=shMeasure(m);if(w>1720||h>1150)r.cb.push("Sơ đồ "+(i+1)+" khá lớn; có thể đặt --- trước đề mục phù hợp để chia sơ đồ. Hệ thống không tự ngắt.")})}catch(e){r.loi.push("Chưa dựng được mind map: "+e.message)}}last={r,maps};return last};
  const show=()=>{if(!ed.isConnected)return;const {r,maps}=last||build(),p=q("[data-pane]");q("[data-ck]").textContent=r.loi.length?`(${r.loi.length} lỗi)`:r.cb.length?`(${r.cb.length})`:"✓";
    const current=view.accept(r,maps),i=view.choose(view.page),sel=q("[data-map-select]"),nav=q("[data-mapnav]"),note=q("[data-preview-note]");
    nav.style.display=tab==="mm"?"flex":"none";
    const options=current.map((m,j)=>`<option value="${j}">Sơ đồ ${j+1}/${current.length} · ${esc(shMmLabel(m.k))}</option>`).join("");
    if(sel.dataset.options!==options){sel.innerHTML=options;sel.dataset.options=options}sel.value=String(i);sel.disabled=!current.length;
    q("[data-prev-map]").disabled=i===0||!current.length;q("[data-next-map]").disabled=i>=current.length-1;
    note.textContent=r.loi.length?(view.hasValid?"Dàn ý đang có lỗi tạm thời; giữ bản sơ đồ hợp lệ gần nhất. Xem mục Kiểm tra.":"Dàn ý đang có lỗi. Xem mục Kiểm tra."):(tab==="mm"?current.length+" sơ đồ · giữ nguyên vị trí đang xem.":"");
    if(tab==="mm"){
      const html=current[i]?shSheetHTML(current[i]):'<p class="empty">Soạn dàn ý bên trái, mind map hiện ở đây.</p>';
      view.paint(p,"mm:"+i,html,current[i]?shFit:null)
    }else if(tab==="ly")view.paint(p,"ly",`<section class="frame"><div class="ftitle">${esc(r.root.t)}</div>${lyHTML(r.root)}</section>`);
    else view.paint(p,"ck",`${r.loi.length?`<h4 style="color:var(--p-err);margin:6px 0">Lỗi phải sửa</h4><ul>${r.loi.map(x=>`<li class="err2">${esc(x)}</li>`).join("")}</ul>`:'<p class="ok2" style="font-weight:700">Không có lỗi.</p>'}${r.cb.length?`<h4 style="color:#8a5a00;margin:12px 0 6px">Nên xem lại</h4><ul>${r.cb.map(x=>`<li style="color:#8a5a00;font-size:13px">${esc(x)}</li>`).join("")}</ul>`:""}<p class="muted">Mỗi đề mục cần có nội dung; bổ sung cơ sở pháp lý nếu có.</p>`)};
  let tm=null;const refreshPreview=()=>{clearTimeout(tm);if(ed.isConnected){build();show()}};
  const later=()=>{dirty=true;clearTimeout(tm);if(q("[data-live]").checked)tm=setTimeout(refreshPreview,850);else q("[data-preview-note]").textContent="Có nội dung mới. Bấm Cập nhật để xem; vị trí hiện tại được giữ."};
  q("[data-preview-refresh]").onclick=refreshPreview;
  q("[data-live]").onchange=()=>{if(q("[data-live]").checked)refreshPreview();else{clearTimeout(tm);q("[data-preview-note]").textContent="Đã tạm dừng cập nhật tự động."}};
  q("[data-map-select]").onchange=e=>{view.choose(e.target.value);show()};
  q("[data-prev-map]").onclick=()=>{view.choose(view.page-1);show()};
  q("[data-next-map]").onclick=()=>{view.choose(view.page+1);show()};
  src.addEventListener("input",later);
  const voice=shBindVoice(ed,src,later);
  const insertText=v=>{src.focus();const p=src.selectionStart,end=src.selectionEnd,ls=src.value.lastIndexOf("\n",p-1)+1,lead=src.value.slice(ls,p).trim()?"\n":"";src.setRangeText(lead+v,p,end,"end");later()};
  ed.querySelectorAll("[data-ins]").forEach(b=>b.onclick=()=>insertText(b.dataset.ins));
  ed.querySelectorAll("[data-level]").forEach(b=>b.onclick=()=>insertText(shNextHeading(src.value.slice(0,src.selectionStart),+b.dataset.level)));
  q("[data-break]").onclick=()=>insertText("---\n");
  q("[data-file]").onchange=async e=>{const f=e.target.files[0];e.target.value="";if(!f)return;try{const t=await shReadText(f);if(src.value.trim()&&!confirm("Thay toàn bộ dàn ý đang soạn bằng nội dung tệp?"))return;src.value=t;later()}catch(ex){shToast(ex.message)}};
  if(q("[data-tpl]"))q("[data-tpl]").onclick=()=>{if(src.value.trim()&&!confirm("Thay nội dung đang soạn bằng mẫu?"))return;src.value=SH_TPL;later()};
  q("[data-tabs]").onclick=e=>{const b=e.target.closest("button");if(!b)return;tab=b.dataset.v;ed.querySelectorAll("[data-tabs] button").forEach(x=>x.classList.toggle("on",x===b));show()};
  q("[data-ren]").onclick=()=>shPrompt("Đổi tên chương","Tên chương",title,t=>{title=t;q("[data-t]").textContent=t;later()});
  const close=(force)=>{if(!force&&dirty&&!confirm("Đóng mà không lưu thay đổi?"))return;clearTimeout(tm);voice.cancel();ed.remove();document.body.style.overflow="";shRerender()};
  ed.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>close());
  if(q("[data-del]"))shArm(q("[data-del]"),"Bấm lần nữa để xóa",async()=>{await SH.fs.doc("pnl_hp_ch/"+shChId(c.id,ch.n)).delete();await shChMeta(c,ch.n,title,null);shToast(isOv?"Đã dùng lại bản gốc Chương "+ch.n:"Đã xóa nội dung Chương "+ch.n);close(true)});
  q("[data-save]").onclick=async()=>{clearTimeout(tm);if(document.fonts&&document.fonts.ready)await document.fonts.ready;const {r,maps}=build();show();
    if(r.loi.length){tab="ck";ed.querySelectorAll("[data-tabs] button").forEach(x=>x.classList.toggle("on",x.dataset.v==="ck"));show();q("[data-msg]").innerHTML='<span class="err2">Còn lỗi, xem mục Kiểm tra.</span>';return}
    const draft=q("[data-draft]").checked,h=SH.hp[c.id],coursePub=c.dyn?!!(h&&h.pub):true;
    const data={hp:c.id,n:ch.n,t:title,md:src.value,maps,ly:JSON.parse(JSON.stringify(r.root)),draft,pub:coursePub&&!draft,updated:shNow()};
    if(new Blob([JSON.stringify(data)]).size>900000){q("[data-msg]").innerHTML='<span class="err2">Chương quá dài để lưu một lần (khoảng 900 KB). Hãy tách bớt.</span>';return}
    q("[data-save]").disabled=true;q("[data-msg]").textContent="Đang lưu…";
    try{await SH.fs.doc("pnl_hp_ch/"+shChId(c.id,ch.n)).set(data);await shChMeta(c,ch.n,title,{has:true,nmaps:maps.length,draft});
      const T=TL[c.id]||(TL[c.id]={name:c.name,review:c.id,chapters:[],laws:[],refs:[],cases:[]});let tc=T.chapters.find(x=>x.n===ch.n);if(!tc){tc={n:ch.n,t:title,maps:[]};T.chapters.push(tc);T.chapters.sort((a,b)=>a.n-b.n)}
      if(!tc.dyn&&tc.maps.length&&!tc.ghMaps)tc.ghMaps=tc.maps;Object.assign(tc,{t:title,maps,ly:data.ly,dyn:true,loaded:true});if(!DOCS.some(x=>x.id===c.id))DOCS.push({id:c.id,name:c.name,img:coverSVG(c.name,c.c||"#1d5677"),tl:c.id});
      dirty=false;ch.has=true;ch.draft=draft;q("[data-msg]").innerHTML=`<span class="ok2">Đã lưu ${maps.length} sơ đồ${draft?" (nháp)":coursePub?" — đã công bố nội dung chương":" — học phần đang ẩn"}.</span>`;shToast("Đã lưu Chương "+ch.n)}
    catch(ex){q("[data-msg]").innerHTML=`<span class="err2">Chưa lưu được: ${esc(shErrMsg(ex))}</span>`}finally{q("[data-save]").disabled=false}};
  if(document.fonts&&document.fonts.ready)await document.fonts.ready;build();show()}
async function shChMeta(c,n,t,meta){let h=SH.hp[c.id];if(!h)h={kind:"bo-sung",name:c.name,c:c.c||"",pub:true,status:shCourseStatus(c)==="mo"?"mo":"sap",chapters:[],created:shNow()};
  const chs=(h.chapters||[]).filter(x=>x.n!==n);
  if(meta)chs.push({n,t,has:!!meta.has,nmaps:meta.nmaps|0,draft:!!meta.draft});else if(h.kind==="moi")chs.push({n,t,has:false,nmaps:0,draft:false});
  chs.sort((a,b)=>a.n-b.n);h=Object.assign({},h,{chapters:chs,updated:shNow()});if(h.kind==="bo-sung"){h.pub=true;h.name=c.name}
  const {id,...data}=h;await SH.fs.doc("pnl_hp/"+c.id).set(data);SH.hp[c.id]=Object.assign({id:c.id},data);
  if(!meta&&TL[c.id]){const tc=TL[c.id].chapters.find(x=>x.n===n);if(tc&&tc.dyn){tc.maps=tc.ghMaps||[];tc.ly=null;if(tc.ghMaps){tc.dyn=false;delete tc.ghMaps}}}}

/* ================= Mã lớp ================= */

/* ================= Sao lưu ================= */
function shBackupHTML(){return `<section class="box"><h2 class="box-title">Sao lưu dữ liệu</h2><p class="empty">Tải một tệp JSON gồm học phần, chương (dàn ý, mind map), tài liệu, thư mục, liên kết và mã lớp nhập trên trang. Nội dung trên GitHub có lịch sử riêng nên không cần sao lưu ở đây.</p><div class="page-tools" style="margin-top:12px"><button type="button" class="hl" data-bk>⬇ Tải bản sao lưu</button><span class="muted" data-bkmsg></span></div></section>`}
function shBackupBind(m){shBindPage(m);m.querySelector("[data-bk]").onclick=async()=>{const msg=m.querySelector("[data-bkmsg]");msg.textContent="Đang gom dữ liệu…";
  try{const out={xuat:shNow(),nguon:"Phúc Nguyên Library"};for(const n of ["pnl_hp","pnl_hp_ch","pnl_docs","pnl_folders","pnl_links","pnl_ma"])out[n]=(await SH.fs.collection(n).get()).docs.map(d=>Object.assign({_id:d.id},d.data()));
    const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(out,null,1)],{type:"application/json"}));a.download="PNL-sao-luu-"+todayISO()+".json";a.click();
    msg.textContent="Đã tải: "+out.pnl_hp.length+" học phần, "+out.pnl_hp_ch.length+" chương, "+out.pnl_docs.length+" tài liệu, "+out.pnl_ma.length+" mã."}catch(ex){msg.textContent="Chưa tải được: "+shErrMsg(ex)}}}
