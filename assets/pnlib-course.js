/* Phúc Nguyên Library — khuôn web ôn tập dùng chung cho mọi học phần.
   Dữ liệu học phần đặt trong <script id="pn-data" type="application/json">.
   Mẫu chuẩn: Luật Dân sự. Các học phần khác dùng chung file này để thống nhất giao diện và cách làm bài. */
(function(){
"use strict";
/* Ngân hàng câu hỏi (18/11/2026): trước khi dựng, ghép câu và tình huống giảng viên đã xuất bản từ Quản trị
   (Firestore pnl_nh_pub/{id}, đọc công khai qua REST) vào sau dữ liệu sẵn có; quá 4 giây hoặc lỗi thì dựng như cũ. */
const PN_EL=document.getElementById("pn-data");
if(PN_EL&&!PN_EL.dataset.nh&&document.currentScript&&document.currentScript.src&&window.fetch){
  const src=document.currentScript.src;PN_EL.dataset.nh="1";
  pnNhMerge(PN_EL).catch(()=>{}).then(()=>{const s=document.createElement("script");s.src=src;document.body.appendChild(s)});
  return}
async function pnNhMerge(el){const D0=JSON.parse(el.textContent);const id=D0.meta&&D0.meta.id;if(!id)return;
  const ok=await Promise.all([pnNhGet(D0,id).catch(()=>false),D0.meta.dyn?false:pnLyGet(D0,id).catch(()=>false)]);
  if(ok[0]||ok[1])el.textContent=JSON.stringify(D0)}
/* 30/11/2026: chương quản trị sửa tại chỗ (Firestore pnl_hp_ch, pub == true) thay chương cùng số trong Tóm tắt lý thuyết;
   tên học phần sửa ở pnl_hp/{id} thay tên trên đầu trang. */
function pnFv(v){if(!v)return null;if("stringValue" in v)return v.stringValue;if("integerValue" in v)return +v.integerValue;if("doubleValue" in v)return v.doubleValue;if("booleanValue" in v)return v.booleanValue;
  if("arrayValue" in v)return (v.arrayValue.values||[]).map(pnFv);if("mapValue" in v){const o={},f=v.mapValue.fields||{};for(const k in f)o[k]=pnFv(f[k]);return o}return null}
async function pnLyGet(D,id){const PN_FS="https://firestore.googleapis.com/v1/projects/phuc-nguyen-library/databases/(default)/documents",PN_KEY="AIzaSyCIYY-dzhJ4rUYsXvBQivIxcziUC3hR1-U";const ctl=window.AbortController?new AbortController():null;const tm=setTimeout(()=>ctl&&ctl.abort(),4000);let ch=false;
  try{const eq=(f,v)=>({fieldFilter:{field:{fieldPath:f},op:"EQUAL",value:v}});
    const [r,h]=await Promise.all([fetch(PN_FS+":runQuery?key="+PN_KEY,{method:"POST",headers:{"Content-Type":"application/json"},cache:"no-store",signal:ctl?ctl.signal:undefined,
      body:JSON.stringify({structuredQuery:{select:{fields:[{fieldPath:"n"},{fieldPath:"t"},{fieldPath:"ly"}]},from:[{collectionId:"pnl_hp_ch"}],where:{compositeFilter:{op:"AND",filters:[eq("hp",{stringValue:id}),eq("pub",{booleanValue:true})]}}}})}),
      fetch(PN_FS+"/pnl_hp/"+encodeURIComponent(id)+"?key="+PN_KEY,{cache:"no-store",signal:ctl?ctl.signal:undefined}).catch(()=>null)]);
    if(h&&h.ok){const j=await h.json();const nm=pnFv(j.fields&&j.fields.name);if(nm&&j.fields.kind&&pnFv(j.fields.kind)!=="moi"&&nm!==D.meta.name){const o=D.meta.name;D.meta.name=nm;D.meta.title=String(D.meta.title||"").replace(o,nm)||nm;D.meta.menuTitle=nm;ch=true}}
    if(!r.ok)return ch;const rows=(await r.json()).filter(x=>x.document).map(x=>{const f=x.document.fields||{};return {n:pnFv(f.n),t:pnFv(f.t),ly:pnFv(f.ly)}}).filter(x=>x.n&&x.ly);
    if(!rows.length)return ch;D.ly=D.ly||{root:String(D.meta.name||"").toUpperCase(),ch:[]};D.ly.ch=D.ly.ch||[];
    const no=(t,i)=>{const m=String(t||"").match(/^\s*(?:chương\s*)?(\d+)\s*[.:\-–]/i);return m?+m[1]:i+1};
    rows.forEach(x=>{const i=D.ly.ch.findIndex((y,k)=>no(y.t,k)===x.n);if(i>=0)D.ly.ch[i]=x.ly;else{D.ly.ch.push(x.ly);D.ly.ch.sort((a,b)=>no(a.t,0)-no(b.t,0))}
      const c=(D.chapters||[]).find(y=>+y.n===x.n);if(c&&x.t)c.name=x.t});
    return true}finally{clearTimeout(tm)}}
async function pnNhGet(D0,id){
  const ctl=window.AbortController?new AbortController():null;const tm=setTimeout(()=>ctl&&ctl.abort(),4000);
  try{const r=await fetch("https://firestore.googleapis.com/v1/projects/phuc-nguyen-library/databases/(default)/documents/pnl_nh_pub/"+encodeURIComponent(id)+"?key=AIzaSyCIYY-dzhJ4rUYsXvBQivIxcziUC3hR1-U",{cache:"no-store",signal:ctl?ctl.signal:undefined});
    if(!r.ok)return;const j=await r.json();const s=j&&j.fields&&j.fields.data&&j.fields.data.stringValue;if(!s)return;
    return pnNhApply(D0,JSON.parse(s))}finally{clearTimeout(tm)}}
/* Bản xuất bản của Ngân hàng câu hỏi là phần chênh lệch so với dữ liệu của trang:
   del/delc: ẩn câu, tình huống sẵn có; chg/chgc: thay nội dung; q/th: câu, tình huống mới.
   Mã mới theo kiểu sẵn có: câu lý thuyết "chương.số tiếp", tình huống "THchương.NN", câu của tình huống "THchương.NN.k". */
function pnNhApply(D,P){if(!P)return false;D.q=D.q||[];D.th=D.th||[];
  const del=new Set(P.del||[]),delc=new Set(P.delc||[]);
  if(delc.size){D.th.forEach(g=>{g.items=(g.items||[]).filter(c=>!delc.has(c.cid))});D.q=D.q.filter(x=>!(x.cid&&delc.has(x.cid)))}
  if(del.size){D.q=D.q.filter(x=>!del.has(String(x.id)));D.th.forEach(g=>(g.items||[]).forEach(c=>{if(c.mcq)c.mcq=c.mcq.filter(id=>!del.has(String(id)))}))}
  const caseBy=()=>{const m={};D.th.forEach(g=>(g.items||[]).forEach(c=>{if(c.cid)m[c.cid]=c}));return m};
  const thGroup=(n,nhom)=>{let gi=nhom?D.th.findIndex(t=>t.name===nhom):-1;
    if(gi<0)gi=D.th.findIndex(t=>{const m=String(t.name||"").match(/^Chương\s+(\d+)\b/i);return m&&+m[1]===n});
    if(gi<0&&D.th.length&&D.th.length===(D.chapters||[]).length&&!D.th.some(t=>/^Chương\s+\d+/i.test(t.name||""))&&n>=1&&n<=D.th.length)gi=n-1;
    if(gi<0){const c=(D.chapters||[]).find(x=>+x.n===n);D.th.push({name:nhom||("Chương "+n+(c?". "+c.name:"")),items:[]});gi=D.th.length-1}D.th[gi].items=D.th[gi].items||[];return gi};
  /* thay tình huống sẵn có (giữ danh sách câu) */
  (P.chgc||[]).forEach(c=>{const {n,nhom,...f}=c;const cur=caseBy()[f.cid];if(cur){const mcq=cur.mcq;Object.keys(cur).forEach(k=>delete cur[k]);Object.assign(cur,f,{mcq:mcq||[]})}
    else D.th[thGroup(+n,nhom)].items.push(Object.assign({},f,{mcq:[]}))});
  /* thay câu sẵn có; câu đổi tình huống thì chuyển sang danh sách câu của tình huống mới */
  (P.chg||[]).forEach(f=>{const i=D.q.findIndex(x=>String(x.id)===String(f.id));const old=i>=0?D.q[i]:null;if(i>=0)D.q[i]=f;else D.q.push(f);
    if(old&&old.cid!==f.cid){const cb=caseBy();if(old.cid&&cb[old.cid])cb[old.cid].mcq=(cb[old.cid].mcq||[]).filter(id=>String(id)!==String(f.id))}
    if(f.cid){const c=caseBy()[f.cid];if(c&&!(c.mcq||[]).map(String).includes(String(f.id)))(c.mcq=c.mcq||[]).push(f.id)}});
  const ids=new Set(D.q.map(x=>String(x.id)));const uniq=id=>{let v=id,k=1;while(ids.has(v))v=id+"-"+(++k);ids.add(v);return v};
  const nextIn={};const next=g=>{if(nextIn[g]==null){let m=0;D.q.forEach(x=>{if(x.cid)return;const p=String(x.id).split(".");if(p.length===2&&+p[0]===g&&+p[1]>m)m=+p[1]});nextIn[g]=m}return ++nextIn[g]};
  const cidNew={};
  (P.th||[]).forEach(grp=>{const gi=thGroup(+grp.n);const it=D.th[gi].items;
    grp.items.forEach(c=>{const cid=uniq("TH"+grp.n+"."+String(it.length+1).padStart(2,"0"));cidNew[c.cid]=cid;it.push(Object.assign({},c,{cid,mcq:[]}))})});
  (P.q||[]).forEach(x=>{const q=Object.assign({},x);if(q.cid){const cid=cidNew[x.cid]||x.cid;const c=caseBy()[cid];if(!c)return;q.cid=cid;q.id=uniq(cid+"."+((c.mcq||[]).length+1));(c.mcq=c.mcq||[]).push(q.id)}
    else q.id=uniq(q.g+"."+next(+q.g));D.q.push(q)});
  return true}
/* Nơi nhận báo lỗi, góp ý: email giảng viên qua dịch vụ FormSubmit (lần đầu cần bấm xác nhận trong thư). */
const REPORT_TO="luuhuong.nnpl@gmail.com";
const REPORT_URL="https://formsubmit.co/ajax/"+REPORT_TO;

const D=JSON.parse(document.getElementById("pn-data").textContent);
const M=D.meta||{};
const $=(s,r)=>(r||document).querySelector(s), $$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const P="pn:"+M.id+":v2:";
const store={get(k,d){try{const v=localStorage.getItem(P+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(P+k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(P+k)}catch(e){}}};
const L="ABCD";
const LV={NB:"Nhận biết",TH:"Thông hiểu",VD:"Vận dụng",VDC:"Vận dụng cao"}, LVK=["NB","TH","VD"];
function fnv(s){let h=0x811c9dc5;for(const c of String(s)){h^=c.codePointAt(0);h=Math.imul(h,0x01000193)>>>0}return h.toString(36)}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const pad2=n=>String(n).padStart(2,"0");
const fmtTime=ms=>{ms=Math.max(0,ms);const s=Math.round(ms/1000);return pad2(Math.floor(s/60))+":"+pad2(s%60)};
const fmtWhen=t=>{const d=new Date(t);return pad2(d.getDate())+"/"+pad2(d.getMonth()+1)+"/"+d.getFullYear()+" "+pad2(d.getHours())+":"+pad2(d.getMinutes())};
const grade10=(r,n)=>n?(Math.round(r/n*100)/10).toFixed(1).replace(".",","):"0";

/* ---------- Ngân hàng câu hỏi ---------- */
const GROUPS=D.chapters||[];const GN={};GROUPS.forEach(g=>GN[g.n]=g.name);
const Q=(D.q||[]).map(x=>Object.assign({},x,{key:x.id+"@"+fnv(x.q+"|"+x.o.join("|")+"|"+x.a)}));
const byKey={};Q.forEach(q=>byKey[q.key]=q);
const isRight=(q,c)=>c!==undefined&&c!==null&&c===q.a;
const byId={};Q.forEach(q=>byId[q.id]=q);
/* Câu hỏi gắn với tình huống: q.cid trỏ tới tình huống (th[].items[].cid) */
const CTX={};(D.th||[]).forEach(t=>t.items.forEach(c=>{if(c.cid)CTX[c.cid]={title:c.title,text:c.text}}));
const QT=Q.filter(q=>!q.cid), HASCASEQ=Q.some(q=>q.cid);
/* 02/12/2026: mức "Vận dụng cao" (câu khó) chỉ hiện ở học phần có loại câu này; Thi thử luôn trộn 20% câu khó */
if(QT.some(q=>q.lv==="VDC"))LVK.push("VDC");
/* Tình huống có câu ABCD: dùng để bốc nguyên tình huống vào đề thi thử */
const CASEQ=[];(D.th||[]).forEach(t=>t.items.forEach(c=>{const qs=(c.mcq||[]).map(id=>Q.find(q=>q.id===id)).filter(Boolean);if(qs.length)CASEQ.push({cid:c.cid,g:qs[0].g,keys:qs.map(q=>q.key)})}));

/* ---------- Liên kết văn bản pháp luật ---------- */
const DOCS=[];/* {re, url} từ danh mục văn bản */
(D.vb||[]).forEach(s=>s.rows.forEach(r=>{if(!r.url)return;const m=r.t.match(/\d+\/\d{4}\/[A-ZĐa-zđ0-9\-]+/);if(m)DOCS.push({k:m[0],url:r.url})}));
const ALS={};(D.al||[]).forEach(a=>{if(a.url)ALS[a.so]=a.url});
const LAWS=(M.laws||[]).map(l=>({re:new RegExp(l.re),base:l.base,doc:l.doc}));
function lawHTML(b){
  if(!b)return "";
  return String(b).split(/;\s*/).map(seg=>{
    let h=esc(seg);
    const law=LAWS.find(l=>l.re.test(seg));
    if(law&&law.base){h=h.replace(/Điều\s+(\d+)/g,(m,n)=>`<a class="lawlink" href="${law.base}/dieu-${n}" target="_blank" rel="noopener">${m}</a>`)}
    else if(law&&law.doc){h+=` <a class="lawlink" href="${law.doc}" target="_blank" rel="noopener">mở văn bản</a>`}
    DOCS.forEach(d=>{if(seg.includes(d.k))h=h.replace(esc(d.k),`<a class="lawlink" href="${d.url}" target="_blank" rel="noopener">${esc(d.k)}</a>`)});
    h=h.replace(/(\d{2}\/\d{4}\/AL)/g,(m)=>ALS[m]?`<a class="lawlink" href="${ALS[m]}" target="_blank" rel="noopener">${m}</a>`:m);
    return h}).join("; ");
}

/* ---------- Khung trang ---------- */
const ICON={
 thithu:'<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="27" r="15" fill="#f6d77a" stroke="#8a5a00" stroke-width="2.5"/><rect x="20" y="5" width="8" height="6" rx="2" fill="#c0392b"/><path d="M24 27V18M24 27l7 4" stroke="#1f3a5a" stroke-width="3" stroke-linecap="round"/></svg>',
 luyentap:'<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="7" y="31" width="34" height="8" rx="2" fill="#c0392b"/><rect x="9" y="23" width="30" height="8" rx="2" fill="#2e7d4f"/><rect x="6" y="15" width="34" height="8" rx="2" fill="#2f6db0"/><rect x="11" y="8" width="26" height="7" rx="2" fill="#e3a23b"/></svg>',
 tinhhuong:'<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="16" cy="15" r="7" fill="#f2c9a0"/><path d="M9 14c0-6 14-7 14 0" fill="#3b2a20"/><path d="M4 42c1-10 6-15 12-15s11 5 12 15z" fill="#d9534f"/><circle cx="33" cy="16" r="6.5" fill="#f2c9a0"/><path d="M26 15c0-7 14-7 14 0l1 7c-4-3-11-3-15 0z" fill="#5a3a26"/><path d="M21 42c1-9 6-14 12-14s11 5 12 14z" fill="#3f6fb5"/></svg>',
 vanban:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M12 8h22a5 5 0 0 1 0 10H12z" fill="#e8d3a0"/><path d="M12 8c-3 0-5 2-5 5s2 5 5 5h3V8z" fill="#c9a96a"/><path d="M15 18h19v18a5 5 0 0 1-5 5H15z" fill="#f3e4bd"/><path d="M15 36a5 5 0 1 0 10 0" fill="#c9a96a"/><path d="M19 24h11M19 29h11M19 34h7" stroke="#8a6a2a" stroke-width="2" stroke-linecap="round"/><path d="M38 30l3 10-4-2-3 3-1-10z" fill="#c0392b"/></svg>',
 tomtat:'<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="9" y="7" width="30" height="36" rx="3" fill="#e9824a"/><rect x="13" y="12" width="22" height="28" rx="1.5" fill="#fff"/><rect x="18" y="4" width="12" height="7" rx="2" fill="#7a8794"/><path d="M17 19h14M17 25h14M17 31h10" stroke="#e9824a" stroke-width="2.4" stroke-linecap="round"/></svg>',
 vandap:'<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="26" r="17" fill="#fff" stroke="#1f3a5a" stroke-width="2.5"/><path d="M24 26V9a17 17 0 0 1 14.7 8.5z" fill="#e3a23b"/><path d="M24 26l14.7-8.5a17 17 0 0 1 0 17z" fill="#2f6db0"/><path d="M24 26l14.7 8.5A17 17 0 0 1 24 43z" fill="#2e7d4f"/><path d="M24 26v17a17 17 0 0 1-14.7-8.5z" fill="#c0392b"/><path d="M24 26 9.3 34.5a17 17 0 0 1 0-17z" fill="#7a3b6e"/><path d="M24 26 9.3 17.5A17 17 0 0 1 24 9z" fill="#3d6b1f"/><circle cx="24" cy="26" r="4" fill="#1f3a5a"/><path d="M19 3h10l-5 7z" fill="#b3261e"/></svg>',
 lichsu:'<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="25" cy="25" r="16" fill="#dbe7f3" stroke="#2f6db0" stroke-width="2.5"/><path d="M25 16v10l7 4" stroke="#1f3a5a" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M6 22l4 5 5-5" stroke="#c0392b" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>'};
ICON.lotrinh=ICON.tomtat;ICON.daluu=ICON.lichsu;
const VIEWS=[["lotrinh","Lộ trình học"],["daluu","Câu hỏi đã lưu"],["thithu","Thi thử"],...(M.vandap?[["vandap","Vấn đáp"]]:[]),["luyentap","Lý thuyết"],["tinhhuong","Tình huống"],["vanban","Văn bản, án lệ"],["tomtat",M.mindmapTitle||"Tóm tắt lý thuyết"],["lichsu","Lịch sử làm bài"]]
  .filter(([v])=>v!=="tinhhuong"||(D.th&&D.th.length)).filter(([v])=>v!=="luyentap"||QT.length).filter(([v])=>v!=="tomtat"||D.ly);
document.title=(M.title||("Tài liệu "+M.name))+" · Phúc Nguyên Library";
const app=document.getElementById("pn-app");
app.innerHTML=`<header class="pn-band"><div class="pn-wrap"><img class="pn-logo" src="../assets/logo.png" alt="Logo Phúc Nguyên Library"><div class="pn-titles"><div class="pn-kicker">Thư viện Phúc Nguyên</div><h1>${esc(M.title||("Tài liệu "+M.name))}</h1><div class="pn-copy">Bản quyền thuộc Phúc Nguyên</div></div></div></header>
<div class="pn-layout pn-wrap">
  <div class="pn-homebar"><a class="pn-home" href="../index.html" id="pn-home"><span class="ic"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M3 11 12 3l9 8v10h-6v-6H9v6H3z" fill="currentColor"/></svg></span>Trang chủ</a><button type="button" class="linkbtn report-btn" id="pn-report-general">Báo lỗi, góp ý học phần</button></div>
  <div class="pn-top"><aside class="pn-frame pn-menu"><div class="pn-ftitle">${esc(M.menuTitle||M.name)}</div><ul>${VIEWS.map(([v,t])=>`<li><button type="button" data-pn="${v}">${ICON[v]}<span>${t}</span></button></li>`).join("")}</ul></aside>
  <section class="pn-frame pn-ctrl" id="pn-ctrl" aria-live="polite"></section></div>
  <section class="pn-frame pn-body" id="pn-body"></section>
</div>
<dialog class="pn-dialog" id="pn-dlg"></dialog>`;
$("#pn-home").addEventListener("click",e=>{if(window.parent&&window.parent!==window){e.preventDefault();try{window.parent.postMessage({pn:"home"},"*")}catch(err){}}});
const CTRL=$("#pn-ctrl"),BODY=$("#pn-body");
let view="";const R={};
const studyStyle=document.createElement("style");
studyStyle.textContent=`
.pn-study-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:0 0 15px}
.pn-study-stat{min-width:0;border:1px solid var(--line,#dbe3ed);border-radius:12px;padding:12px;background:var(--paper,#fff)}
.pn-study-stat small,.pn-path-card small{display:block;color:var(--muted,#64748b);font-size:12px;line-height:1.5}
.pn-study-stat b{display:block;font-size:23px;color:var(--head,#254b73);line-height:1.25}
.pn-path{display:grid;gap:12px}.pn-path-card{border:1px solid var(--line,#dbe3ed);border-radius:12px;padding:15px;background:var(--paper,#fff)}
.pn-path-title{display:flex;align-items:center;gap:10px;color:var(--head,#254b73)}.pn-path-title>span{flex:none;background:#254b73;color:#fff;border-radius:50%;width:34px;height:34px;display:grid;place-items:center;font-weight:800}
.pn-path-actions{display:flex;flex-wrap:wrap;gap:7px;margin-top:12px}.pn-path-actions .btn{white-space:normal;text-align:left}
.pn-study-note{color:var(--muted,#64748b);font-size:13px;line-height:1.5}
.pn-study-meter{height:6px;border-radius:99px;background:var(--tint,#e6edf6);overflow:hidden;margin:10px 0 5px}.pn-study-meter i{height:100%;display:block;background:#327a70;border-radius:99px}
.pn-bookmark{flex:none;border:1px solid var(--line,#dbe3ed);border-radius:8px;padding:6px 9px;color:var(--head,#254b73);background:var(--paper,#fff);font:600 12px/1.3 var(--f-body);cursor:pointer}.pn-bookmark[aria-pressed="true"]{color:#fff;background:#254b73;border-color:#254b73}
.pn-saved-list{display:grid;gap:8px;margin:12px 0}.pn-saved-list button{text-align:left;white-space:normal;line-height:1.5}
.pn-study-alert{padding:12px 14px;border-left:3px solid #b48442;background:var(--tint,#f2f5fa);border-radius:8px;margin:12px 0;line-height:1.6}
@media(max-width:520px){.pn-study-grid{gap:6px}.pn-study-stat{padding:9px 7px}.pn-study-stat b{font-size:20px}.pn-study-stat small{font-size:11px}.pn-path-card{padding:12px}.pn-path-actions .btn{flex:1 1 42%;min-height:42px}.qmeta{flex-wrap:wrap}.pn-bookmark{min-height:36px}.opt{min-height:50px}}
`;
document.head.appendChild(studyStyle);
/* nhật ký ôn tập (26/11/2026): gửi lên trang chủ (trang chủ ghi vào pnl_nk nếu sinh viên đã đăng nhập tài khoản lớp) */
const nk=(loai,o,opt)=>{try{if(window.parent&&window.parent!==window)window.parent.postMessage({pn:"nk",loai,o:Object.assign({hp:M.id},o||{}),opt},"*")}catch(e){}};
nk("on-tap",{nd:M.name||M.id},{once:M.id,ms:36e5});
function show(v,noScroll){if(!R[v])v="thithu";view=v;store.set("tab",v);nk("on-tap-muc",{nd:((VIEWS.find(x=>x[0]===v)||[])[1]||v)+" · "+(M.name||M.id)},{once:M.id+":"+v,ms:36e5});
  $$(".pn-menu [data-pn]").forEach(b=>b.setAttribute("aria-current",String(b.dataset.pn===v)));
  stopTimer();R[v]();studySnapshot();if(!noScroll&&window.innerWidth<820)CTRL.scrollIntoView({behavior:"smooth",block:"start"})}
$$(".pn-menu [data-pn]").forEach(b=>b.onclick=()=>show(b.dataset.pn));
function head(v,intro){const t=(VIEWS.find(x=>x[0]===v)||[])[1]||"";return `<div class="pn-vh">${t}</div>${intro?`<p class="intro">${intro}</p>`:""}`}

/* Lượt truy cập trên thiết bị */
(function(){const s=store.get("visits",{n:0,first:Date.now()});s.n++;s.prev=s.last||null;s.last=Date.now();store.set("visits",s)})();

/* ---------- Hiển thị một câu hỏi ---------- */
function qHTML(q,c,mode,num){/* mode: "exam" (chưa chấm) | "practice" | "review" */
  const answered=c!==undefined&&c!==null, reveal=mode==="review"||((mode==="practice"||mode==="case")&&answered);
  const ok=isRight(q,c);
  let h=`<div class="qmeta"><span class="qnum">${num||("Câu "+esc(q.id))}</span><span class="tag">${esc(GN[q.g]?("Chương "+q.g+". "+GN[q.g]):"")}</span>${q.lv?`<span class="tag lv">${LV[q.lv]}</span>`:""}<span class="sp"></span>${mode!=="exam"?`<button type="button" class="pn-bookmark" data-bookmark="${esc(q.key)}" aria-pressed="${bookmarks.has(q.key)}">${bookmarks.has(q.key)?"★ Đã lưu":"☆ Lưu câu"}</button>`:""}${reveal?`<button type="button" class="linkbtn report-btn" data-report="${esc(q.key)}">Báo lỗi câu này</button>`:""}</div>
  ${q.cid&&CTX[q.cid]&&mode!=="case"?`<div class="qctx"><b>Tình huống: ${esc(CTX[q.cid].title)}</b><p>${esc(CTX[q.cid].text)}</p></div>`:""}<p class="qtext">${esc(q.q)}</p><div class="opts">`;
  h+=q.o.map((o,i)=>{let cls="opt",mk="";
    if(reveal){if(i===q.a){cls+=" right";mk=i===c?"Bạn chọn · Đúng":"Đáp án đúng"}else if(i===c){cls+=" wrong";mk="Bạn chọn"}}
    else if(answered&&i===c)cls+=" sel";
    return `<button type="button" class="${cls}" data-v="${i}" ${reveal?"disabled":""}><span class="k">${L[i]}</span><span class="t">${esc(o)}</span>${mk?`<span class="mk">${mk}</span>`:""}</button>`}).join("")+"</div>";
  if(reveal){const st=!answered?"na":ok?"ok":"no";
    h+=`<div class="verdict ${st}" role="status"><h3>${!answered?"Chưa trả lời":ok?"Chính xác":"Chưa chính xác"} · Đáp án đúng: ${L[q.a]}</h3>${q.e?`<p>${esc(q.e)}</p>`:""}<p class="basis"><b>Căn cứ pháp lý</b>${lawHTML(q.b)}</p></div>`}
  return h}
function bindReport(root){$$("[data-report]",root).forEach(b=>b.onclick=()=>{const q=byKey[b.dataset.report];report(q?{kind:"Câu hỏi",ref:q.id,text:q.q+"\n"+q.o.map((o,i)=>L[i]+". "+o).join("\n")+"\nĐáp án trên web: "+L[q.a]+"\nCăn cứ: "+q.b}:{kind:"Nội dung",ref:b.dataset.report,text:b.dataset.text||""})})}

/* ---------- Thi thử ---------- */
let exam=store.get("exam",null),tick=null,exI=0,reviewFilter="all";
const cfg=Object.assign({n:(M.exam&&M.exam.n)||20,min:(M.exam&&M.exam.min)||30,lv:["NB","TH","VD"],groups:GROUPS.map(g=>g.n),nc:(M.exam&&M.exam.nc!==undefined)?M.exam.nc:2},store.get("cfg",{}));
if(cfg.nc===undefined)cfg.nc=2;delete cfg.th;
function stopTimer(){clearInterval(tick);tick=null}
function pool(groups,lvs){return QT.filter(q=>groups.includes(q.g)&&(!q.lv||lvs.includes(q.lv)))}
function casePool(groups){return CASEQ.filter(c=>groups.includes(c.g))}
/* Bốc nguyên tình huống, rải đều các chương; câu hỏi giữ đúng thứ tự trong tình huống */
function pickCases(groups,k){const by={};shuffle(casePool(groups)).forEach(c=>(by[c.g]=by[c.g]||[]).push(c));
  const gs=shuffle(Object.keys(by)),out=[];let j=0;while(out.length<k&&gs.some(g=>by[g].length)){const g=gs[j%gs.length];if(by[g].length)out.push(by[g].shift());j++}return out}
function buildExam(){
  const p=pool(cfg.groups,cfg.lv.filter(l=>l!=="VDC")),HH=QT.filter(q=>q.lv==="VDC"&&cfg.groups.includes(q.g)),n=Math.min(cfg.n,p.length+HH.length);
  /* Câu khó (Vận dụng cao): chiếm 1/5 đề (50 câu → 10 câu), rải đều theo chương */
  const spread=(arr,m)=>{const b={};arr.forEach(q=>{const k=q.g+"|"+(q.lv||"");(b[k]=b[k]||[]).push(q)});const ks=shuffle(Object.keys(b));ks.forEach(k=>b[k]=shuffle(b[k]));const out=[];let j=0;while(out.length<m&&ks.length){const q=b[ks[j%ks.length]].shift();if(q)out.push(q.key);j++;if(j>ks.length*400)break}return out};
  const H=HH,E=p;
  let nh=H.length?Math.min(H.length,Math.round(n/5)):0;if(n-nh>E.length)nh=Math.min(H.length,n-E.length);
  const pick=spread(H,nh).concat(spread(E,n-nh));
  const cs=pickCases(cfg.groups,cfg.nc||0);
  return {ids:shuffle(pick).concat(cs.flatMap(c=>c.keys)),nt:pick.length,c:{},start:Date.now(),end:Date.now()+cfg.min*60000,min:cfg.min,cfg:JSON.parse(JSON.stringify(cfg)),done:false}
}
R.thithu=function(){
  if(exam&&!exam.done&&exam.ids.some(k=>!byKey[k])){exam=null;store.del("exam")}
  if(!exam)return examSetup();
  if(exam.done)return examResult(exam,true);
  if(Date.now()>=exam.end)return submit();
  examRun()};
function examSetup(){
  CTRL.innerHTML=head("thithu","Đề thi thử gồm hai phần: <b>câu hỏi lý thuyết</b> trộn ngẫu nhiên theo mức độ và chương bạn chọn, sau đó là <b>tình huống</b> (mỗi tình huống một vụ việc, các câu hỏi nối tiếp nhau theo trình tự giải). Đáp án chỉ hiện sau khi <b>nộp bài</b>; khi xem lại, mỗi câu có đáp án đúng, giải thích và căn cứ pháp lý (bấm để mở văn bản).");
  const cnt=(g,l)=>QT.filter(q=>(g==null||q.g===g)&&(l==null||q.lv===l)).length;
  const ncnt=g=>CASEQ.filter(c=>c.g===g).length;
  BODY.innerHTML=`<div class="card setup">
    ${QT.length?`<div class="field"><span class="lab">Số câu lý thuyết</span><div class="row"><div class="chips" id="c-n">${((M.exam&&M.exam.sizes)||[10,20,30,40,50]).map(v=>`<button type="button" class="chip" data-v="${v}" aria-pressed="${cfg.n===v}">${v} câu</button>`).join("")}</div><label class="lab" for="c-n-in">hoặc nhập</label><input type="number" id="c-n-in" min="0" max="${QT.length}" value="${cfg.n}"></div></div>`:""}
    ${CASEQ.length?`<div class="field"><span class="lab">Số tình huống</span><div class="row"><div class="chips" id="c-nc">${[0,1,2,3].map(v=>`<button type="button" class="chip" data-v="${v}" aria-pressed="${cfg.nc===v}">${v?v+" tình huống":"Không có"}</button>`).join("")}</div></div></div>`:""}
    <div class="field"><span class="lab">Thời gian làm bài</span><div class="row"><div class="chips" id="c-min">${((M.exam&&M.exam.times)||[15,30,45,60]).map(v=>`<button type="button" class="chip" data-v="${v}" aria-pressed="${cfg.min===v}">${v} phút</button>`).join("")}</div><label class="lab" for="c-min-in">hoặc nhập</label><input type="number" id="c-min-in" min="5" max="180" value="${cfg.min}"></div></div>
    ${QT.length?`<div class="field"><span class="lab">Mức độ câu hỏi</span><div class="picks" id="c-lv">${LVK.filter(l=>l!=="VDC").map(l=>`<label><input type="checkbox" value="${l}" ${cfg.lv.includes(l)?"checked":""}><span>${LV[l]} <small>(${cnt(null,l)} câu)</small></span></label>`).join("")}</div>${LVK.includes("VDC")?`<small class="muted">Mỗi đề tự động có 1/5 số câu ở mức Vận dụng cao (đề 50 câu có 10 câu).</small>`:""}</div>`:""}
    <div class="field"><span class="lab">Phạm vi nội dung</span><div class="chips"><button type="button" class="chip" id="g-all">Chọn tất cả</button><button type="button" class="chip" id="g-none">Bỏ chọn</button></div>
      <div class="picks" id="c-g">${GROUPS.map(g=>`<label><input type="checkbox" value="${g.n}" ${cfg.groups.includes(g.n)?"checked":""}><span>Chương ${g.n}. ${esc(g.name)} <small>(${cnt(g.n,null)} câu${ncnt(g.n)?", "+ncnt(g.n)+" tình huống":""})</small></span></label>`).join("")}</div></div>
    <div class="nav-row" style="margin-top:0"><span class="intro" id="cfg-note" style="margin:0"></span><button type="button" class="btn primary" id="go">Bắt đầu làm bài</button></div>
  </div>`;
  const sync=()=>{if($("#c-lv"))cfg.lv=$$("#c-lv input").filter(x=>x.checked).map(x=>x.value);cfg.groups=$$("#c-g input").filter(x=>x.checked).map(x=>+x.value);
    const nv=$("#c-n-in")?parseInt($("#c-n-in").value,10):0;cfg.n=Math.max(0,Math.min(isNaN(nv)?20:nv,QT.length));cfg.min=Math.max(5,Math.min(+$("#c-min-in").value||30,180));store.set("cfg",cfg);
    $$("#c-n .chip").forEach(x=>x.setAttribute("aria-pressed",String(+x.dataset.v===cfg.n)));$$("#c-min .chip").forEach(x=>x.setAttribute("aria-pressed",String(+x.dataset.v===cfg.min)));$$("#c-nc .chip").forEach(x=>x.setAttribute("aria-pressed",String(+x.dataset.v===cfg.nc)));
    const have=Math.min(cfg.n,cfg.lv.length?pool(cfg.groups,cfg.lv).length+QT.filter(q=>q.lv==="VDC"&&cfg.groups.includes(q.g)).length:0),hc=Math.min(cfg.nc||0,casePool(cfg.groups).length),hq=pickCasesCount(hc);$("#go").disabled=!(have+hc);
    $("#cfg-note").textContent=!cfg.groups.length?"Chọn ít nhất một chương.":!(have+hc)?"Chọn ít nhất một mức độ hoặc một tình huống.":`Đề gồm ${QT.length?have+" câu lý thuyết"+(hc?" và ":""):""}${hc?`${hc} tình huống (khoảng ${hq} câu)`:""}${have<cfg.n?` (phạm vi đã chọn chỉ có ${have} câu lý thuyết)`:""}${hc<(cfg.nc||0)?` (phạm vi đã chọn chỉ có ${hc} tình huống)`:""}, làm trong ${cfg.min} phút.`};
  const pickCasesCount=k=>{const p=casePool(cfg.groups);return p.length?Math.round(p.reduce((a,c)=>a+c.keys.length,0)/p.length*k):0};
  $$("#c-nc .chip").forEach(b=>b.onclick=()=>{cfg.nc=+b.dataset.v;sync()});
  $$("#c-n .chip").forEach(b=>b.onclick=()=>{$("#c-n-in").value=b.dataset.v;sync()});
  $$("#c-min .chip").forEach(b=>b.onclick=()=>{$("#c-min-in").value=b.dataset.v;sync()});
  if($("#c-n-in"))$("#c-n-in").oninput=sync;$("#c-min-in").oninput=sync;$$("#c-lv input,#c-g input").forEach(x=>x.onchange=sync);
  $("#g-all").onclick=()=>{$$("#c-g input").forEach(x=>x.checked=true);sync()};$("#g-none").onclick=()=>{$$("#c-g input").forEach(x=>x.checked=false);sync()};
  $("#go").onclick=()=>{exam=buildExam();exI=0;store.set("exam",exam);examRun();scrollTo(0,0)};
  sync()}
function examRun(){
  const e=exam,i=Math.min(exI,e.ids.length-1),q=byKey[e.ids[i]],c=e.c[q.key];
  const nA=e.ids.filter(k=>e.c[k]!==undefined).length;
  CTRL.innerHTML=head("thithu","Chọn một phương án cho mỗi câu. Lựa chọn được tô <b>màu tím</b> và có thể đổi trước khi nộp; đáp án đúng chỉ hiện sau khi nộp bài. Bài tự nộp khi hết giờ.")+
    `<div class="stats"><span>Đã trả lời <b>${nA}</b>/${e.ids.length}</span><span>Thời gian <b>${e.min}</b> phút</span></div><div class="bar"><i style="width:${nA*100/e.ids.length}%"></i></div>`;
  BODY.innerHTML=`<div class="examhead"><div><span class="lab">Thời gian còn lại</span><div class="timer" id="timer">${fmtTime(e.end-Date.now())}</div></div><div id="sub-box"><button type="button" class="btn primary" id="sub">Nộp bài</button></div></div>
  <div class="card">${e.nt!==undefined&&i===e.nt?`<p class="intro" style="margin:0 0 10px"><b>Phần tình huống.</b> Các câu hỏi dưới đây gắn với cùng một vụ việc, làm theo thứ tự.</p>`:""}${qHTML(q,c,"exam",`Câu ${i+1}/${e.ids.length}`)}
  <div class="nav-row"><button type="button" class="btn ghost" id="eprev" ${i===0?"disabled":""}>← Câu trước</button>${c!==undefined?`<button type="button" class="linkbtn" id="eclear">Bỏ chọn</button>`:""}<button type="button" class="btn primary" id="enext" ${i===e.ids.length-1?"disabled":""}>Câu tiếp →</button></div></div>
  <div class="grid-title">Phiếu trả lời</div>
  <div class="qgrid">${e.ids.map((k,j)=>`<button type="button" class="${e.c[k]!==undefined?"a":""}${j===i?" cur":""}" data-j="${j}" aria-label="Câu ${j+1}">${j+1}</button>`).join("")}</div>
  <div class="legend"><span class="la">Đã trả lời</span><span>Chưa trả lời</span></div>
  <p class="kbd">Phím tắt: <kbd>A</kbd>–<kbd>D</kbd> chọn phương án · <kbd>←</kbd> <kbd>→</kbd> chuyển câu</p>`;
  /* Không tự chuyển câu sau khi chọn, tránh chạm nhầm làm câu kế tiếp tự có đáp án */
  $$(".card .opt",BODY).forEach(b=>b.onclick=()=>{e.c[q.key]=+b.dataset.v;store.set("exam",e);examRun()});
  if($("#eclear"))$("#eclear").onclick=()=>{delete e.c[q.key];store.set("exam",e);examRun()};
  $$(".qgrid button",BODY).forEach(b=>b.onclick=()=>{exI=+b.dataset.j;examRun()});
  $("#eprev").onclick=()=>{exI=i-1;examRun()};$("#enext").onclick=()=>{exI=i+1;examRun()};
  $("#sub").onclick=()=>{const left=e.ids.length-nA;
    $("#sub-box").innerHTML=`<div class="confirm">${left?`Còn ${left} câu chưa trả lời. `:""}Nộp bài? <button type="button" class="btn danger sm" id="sy">Nộp</button><button type="button" class="btn ghost sm" id="sn">Làm tiếp</button></div>`;
    $("#sy").onclick=submit;$("#sn").onclick=examRun};
  stopTimer();tick=setInterval(()=>{const t=$("#timer");if(!t||view!=="thithu"){stopTimer();return}const left=exam.end-Date.now();if(left<=0){submit();return}t.textContent=fmtTime(left);t.classList.toggle("low",left<5*60000)},1000)}
function score(e){return e.ids.filter(k=>byKey[k]&&isRight(byKey[k],e.c[k])).length}
function submit(){stopTimer();const e=exam;if(!e)return;e.done=true;e.used=Math.min(Date.now(),e.end)-e.start;e.r=score(e);store.set("exam",e);
  const hist=store.get("hist",[]);hist.unshift({t:Date.now(),ids:e.ids,c:e.c,r:e.r,n:e.ids.length,min:e.min,used:e.used,cfg:e.cfg});store.set("hist",hist.slice(0,30));
  nk("thi-thu",{diem:+grade10(e.r,e.ids.length).replace(",","."),nd:e.r+"/"+e.ids.length+" câu đúng · làm "+Math.round((e.used||0)/60000)+"/"+e.min+" phút · "+(M.name||M.id)});
  reviewFilter="all";examResult(e,true);scrollTo(0,0)}
function examResult(e,current){
  const ids=e.ids.filter(k=>byKey[k]),r=score(e),n=ids.length,blank=ids.filter(k=>e.c[k]===undefined).length;
  const per={},perL={};ids.forEach(k=>{const q=byKey[k],ok=isRight(q,e.c[k]);(per[q.g]=per[q.g]||{r:0,n:0}).n++;if(ok)per[q.g].r++;if(q.lv){(perL[q.lv]=perL[q.lv]||{r:0,n:0}).n++;if(ok)perL[q.lv].r++}});
  CTRL.innerHTML=head(current?"thithu":"lichsu",`Kết quả bài làm lúc ${fmtWhen(e.start||e.t)}. Xem lại từng câu bên dưới: phương án bạn chọn, đáp án đúng, giải thích và căn cứ pháp lý.`)+
    `<div class="toolbar"><span class="lab">Xem lại</span><div class="chips" id="rv"><button type="button" class="chip" data-v="all" aria-pressed="${reviewFilter==="all"}">Tất cả ${n} câu</button><button type="button" class="chip" data-v="wrong" aria-pressed="${reviewFilter==="wrong"}">Sai và bỏ trống (${n-r})</button><button type="button" class="chip" data-v="right" aria-pressed="${reviewFilter==="right"}">Làm đúng (${r})</button></div></div>`;
  const list=ids.filter(k=>{const ok=isRight(byKey[k],e.c[k]);return reviewFilter==="all"||(reviewFilter==="wrong"?!ok:ok)});
  const tbl=(rows,lab)=>`<div class="tbl"><table><thead><tr><th>${lab}</th><th>Đúng</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  BODY.innerHTML=`<div class="card result"><span class="lab">Điểm bài thi thử (thang 10)</span><div class="big">${grade10(r,n)}</div><p class="sub">${r}/${n} câu đúng · ${blank} câu bỏ trống · làm trong ${fmtTime(e.used||0)} / ${e.min} phút</p>
    <div class="nav-row" style="justify-content:center">${current?`<button type="button" class="btn primary" id="again">Làm đề mới cùng cấu hình</button><button type="button" class="btn" id="cfgb">Đổi cấu hình</button>`:`<button type="button" class="btn" id="back">← Về lịch sử làm bài</button>`}</div></div>
  <div class="grid-title">Kết quả theo mức độ</div>${tbl(LVK.filter(l=>perL[l]).map(l=>`<tr><td>${LV[l]}</td><td class="num">${perL[l].r}/${perL[l].n}<span class="meter"><i style="width:${perL[l].r*100/perL[l].n}%"></i></span></td></tr>`).join(""),"Mức độ")}
  <div class="grid-title">Kết quả theo chương</div>${tbl(Object.keys(per).sort((a,b)=>a-b).map(g=>`<tr><td>Chương ${g}. ${esc(GN[g])}</td><td class="num">${per[g].r}/${per[g].n}<span class="meter"><i style="width:${per[g].r*100/per[g].n}%"></i></span></td></tr>`).join(""),"Chương")}
  <div class="review">${list.map(k=>{const q=byKey[k],c=e.c[k],st=c===undefined?"na":isRight(q,c)?"ok":"no";return `<div class="mini is-${st}">${qHTML(q,c,"review","Câu "+(ids.indexOf(k)+1))}</div>`}).join("")||'<div class="mini empty">Không có câu nào trong mục này.</div>'}</div>`;
  if($("#again"))$("#again").onclick=()=>{Object.assign(cfg,e.cfg||{});exam=buildExam();exI=0;store.set("exam",exam);examRun();scrollTo(0,0)};
  if($("#cfgb"))$("#cfgb").onclick=()=>{exam=null;store.del("exam");examSetup()};
  if($("#back"))$("#back").onclick=()=>R.lichsu();
  $$("#rv .chip").forEach(b=>b.onclick=()=>{reviewFilter=b.dataset.v;examResult(e,current)});
  bindReport(BODY)}

/* ---------- Lý thuyết (luyện tập từng câu) ---------- */
let ans=store.get("ans",{});
const bookmarks=new Set((Array.isArray(store.get("bookmarks",[]))?store.get("bookmarks",[]):[]).filter(k=>byKey[k]));
function studyStats(){const done=Q.filter(q=>Number.isInteger(ans[q.key])&&ans[q.key]>=0&&ans[q.key]<q.o.length),right=done.filter(q=>isRight(q,ans[q.key]));
  return {total:Q.length,answered:done.length,correct:right.length,wrong:done.length-right.length,saved:bookmarks.size,chapters:GROUPS.map(g=>{const all=Q.filter(q=>+q.g===+g.n),a=done.filter(q=>+q.g===+g.n),r=a.filter(q=>isRight(q,ans[q.key])).length;return {n:g.n,name:g.name,total:all.length,answered:a.length,correct:r,wrong:a.length-r}})}}
function studySnapshot(){const s=studyStats();if(JSON.stringify(store.get("study-summary",null))!==JSON.stringify(s))store.set("study-summary",s);return s}
function studyLast(v,n,key){store.set("study-last",{tab:v,chapter:n||0,key:key||"",at:Date.now()})}
function studyCards(s){return '<div class="pn-study-grid"><div class="pn-study-stat"><small>Câu đã luyện</small><b>'+s.answered+'/'+s.total+'</b></div><div class="pn-study-stat"><small>Tỷ lệ đúng</small><b>'+(s.answered?Math.round(100*s.correct/s.answered)+"%":"—")+'</b></div><div class="pn-study-stat"><small>Câu đã lưu</small><b>'+s.saved+'</b></div></div>'}
BODY.addEventListener("click",e=>{const b=e.target.closest("[data-bookmark]");if(!b||!byKey[b.dataset.bookmark])return;const key=b.dataset.bookmark;if(bookmarks.has(key))bookmarks.delete(key);else bookmarks.add(key);store.set("bookmarks",[...bookmarks]);studySnapshot();if(view==="daluu"){R.daluu();return}$$("[data-bookmark]",BODY).forEach(x=>{if(x.dataset.bookmark===key){x.setAttribute("aria-pressed",String(bookmarks.has(key)));x.textContent=bookmarks.has(key)?"★ Đã lưu":"☆ Lưu câu"}})});
let savedKey="";
R.daluu=function(){
  const saved=Q.filter(q=>bookmarks.has(q.key));CTRL.innerHTML=head("daluu","Sổ tay ôn tập trên thiết bị này. Lưu câu hỏi cần xem lại bằng nút ☆ Lưu câu trong lúc luyện tập.")+studyCards(studySnapshot());
  if(!saved.length){BODY.innerHTML='<div class="card empty">Chưa có câu hỏi đã lưu. <button type="button" class="btn primary" id="study-practice">Luyện tập</button></div>';$("#study-practice").onclick=()=>openStudy("luyentap");return}
  if(!saved.some(q=>q.key===savedKey))savedKey=saved[0].key;const q=byKey[savedKey];
  BODY.innerHTML='<div class="toolbar"><label class="lab" for="saved-jump">Chọn câu đã lưu</label><select id="saved-jump">'+saved.map((x,i)=>'<option value="'+esc(x.key)+'" '+(x.key===savedKey?"selected":"")+'>'+esc((i+1)+". "+x.q.slice(0,100))+'</option>').join("")+'</select></div><div class="card">'+qHTML(q,ans[q.key],"practice")+'<div class="nav-row"><button type="button" class="btn" id="saved-retry">Làm lại câu</button><button type="button" class="btn primary" id="saved-next">Câu tiếp theo →</button></div></div>';
  $("#saved-jump").onchange=e=>{savedKey=e.target.value;R.daluu()};$("#saved-retry").onclick=()=>{delete ans[q.key];store.set("ans",ans);R.daluu()};$("#saved-next").onclick=()=>{savedKey=saved[(saved.findIndex(x=>x.key===savedKey)+1)%saved.length].key;R.daluu()};
  $$(".opt",BODY).forEach(b=>b.onclick=()=>{if(ans[q.key]!==undefined)return;ans[q.key]=+b.dataset.v;store.set("ans",ans);R.daluu()});bindReport(BODY)
};
function openStudy(v,n=0,mode="",key=""){if(v==="luyentap"){st.g=n?String(n):"";st.lv="";st.mode=mode==="wrong"?"wrong":"seq";st.resumeKey=key||""}
  if(v==="tomtat"&&n&&D.ly){const i=D.ly.ch.findIndex((x,j)=>+(String(x.t).match(/^Chương\s*(\d+)/i)||[])[1]===+n);const j=i>=0?i:GROUPS.findIndex(g=>+g.n===+n);if(j>=0&&j<D.ly.ch.length)store.set("ly-last",String(j))}
  if(v==="tinhhuong"&&n){const i=(D.th||[]).findIndex(x=>+(String(x.name).match(/^Chương\s*(\d+)/i)||[])[1]===+n);cg=String(i>=0?i+1:n)}
  if(v==="daluu"&&key)savedKey=key;
  show(v,true)
}
function studyGo(v,n=0,mode="",key=""){if(window.parent!==window){try{if(typeof window.parent.route==="function"){if(v==="baigiang"){window.parent.route("bg:"+M.id+(n?":"+n:""));return}if(v==="mindmap"){window.parent.route("tl-"+M.id+(n?"-"+n:""));return}window.parent.route("on:"+M.id+":"+v+(n||mode||key?":"+[n||0,mode,key].map(encodeURIComponent).join(":"):""));return}}catch(e){}}
  if(v==="baigiang"||v==="mindmap"){location.href="../index.html#"+(v==="baigiang"?"bg:"+M.id+(n?":"+n:""):"tl-"+M.id+(n?"-"+n:""));return}openStudy(v,n,mode,key)}
R.lotrinh=function(){const s=studySnapshot();CTRL.innerHTML=head("lotrinh","Chọn chương và nội dung cần học. Không bắt buộc hoàn thành chương trước mới được chuyển sang chương sau.")+studyCards(s);
  const btn=(v,n,t)=>'<button type="button" class="btn sm" data-study-view="'+v+'" data-study-ch="'+n+'">'+t+'</button>';
  BODY.innerHTML='<p class="pn-study-note">Tiến độ câu hỏi tính từ lần trả lời hiện có trên trình duyệt này, không phải điểm chính thức.</p><div class="pn-path">'+s.chapters.map(x=>{
    const n=x.n,p=x.total?Math.round(x.answered*100/x.total):0,hasLy=!!(D.ly&&D.ly.ch&&D.ly.ch.length),hasCases=(D.th||[]).some((t,i)=>((+(String(t.name).match(/^Chương\s*(\d+)/i)||[])[1]||i+1)===+n)&&(t.items||[]).length);
    return '<section class="pn-path-card"><div class="pn-path-title"><span>'+esc(n)+'</span><div><b>'+esc(String(x.name).replace(/^Chương\s*\d+[.:\-–]\s*/i,""))+'</b><small>'+(x.total?x.answered+'/'+x.total+' câu đã luyện · '+(x.answered?Math.round(x.correct*100/x.answered)+'% đúng':'Chưa luyện'):'Chưa có câu hỏi để thống kê')+'</small></div></div><div class="pn-study-meter"><i style="width:'+p+'%"></i></div><div class="pn-path-actions">'+btn("baigiang",n,"Bài giảng")+(hasLy?btn("tomtat",n,"Tóm tắt"): "")+btn("mindmap",n,"Mind map")+(QT.some(q=>+q.g===+n)?btn("luyentap",n,"Luyện lý thuyết"):"")+(hasCases?btn("tinhhuong",n,"Tình huống"):"")+'</div></section>'}).join("")+'</div>';
  $$("[data-study-view]",BODY).forEach(b=>b.onclick=()=>studyGo(b.dataset.studyView,+b.dataset.studyCh))
};
const st={g:"",lv:"",mode:"seq",list:[],i:0};
R.luyentap=function(){
  CTRL.innerHTML=head("luyentap",`${QT.length} câu trắc nghiệm theo chương và mức độ. Chọn đáp án để xem ngay đúng hay sai, kèm giải thích và căn cứ pháp lý; có thể <b>Làm lại câu này</b>. Kết quả lưu trên trình duyệt của bạn.`)+
  `<div class="toolbar"><label class="lab" for="f-g">Chương</label><select id="f-g"><option value="">Tất cả các chương (${QT.length} câu)</option>${GROUPS.map(g=>`<option value="${g.n}" ${String(g.n)===st.g?"selected":""}>Chương ${g.n}. ${esc(g.name)}</option>`).join("")}</select></div>
  <div class="toolbar"><div class="chips" id="f-lv">${[["","Mọi mức độ"]].concat(LVK.map(l=>[l,LV[l]])).map(([v,t])=>`<button type="button" class="chip" data-v="${v}" aria-pressed="${st.lv===v}">${t}</button>`).join("")}</div>
  <div class="chips" id="f-mode"><button type="button" class="chip" data-v="seq" aria-pressed="${st.mode==="seq"}">Lần lượt</button><button type="button" class="chip" data-v="wrong" aria-pressed="${st.mode==="wrong"}">Ôn câu đã làm sai</button></div></div>
  <div class="stats" id="stats"></div><div class="bar"><i id="pbar"></i></div>`;
  $("#f-g").onchange=e=>{st.g=e.target.value;rebuild()};
  $$("#f-lv .chip").forEach(b=>b.onclick=()=>{st.lv=b.dataset.v;$$("#f-lv .chip").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));rebuild()});
  $$("#f-mode .chip").forEach(b=>b.onclick=()=>{st.mode=b.dataset.v;$$("#f-mode .chip").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));rebuild()});
  rebuild()};
function rebuild(){const p=QT.filter(q=>(!st.g||q.g==st.g)&&(!st.lv||q.lv===st.lv));
  if(st.mode==="wrong"){st.list=p.filter(q=>q.key in ans&&!isRight(q,ans[q.key])).map(q=>q.key);st.i=0}
  else{st.list=p.map(q=>q.key);const k=st.list.findIndex(id=>!(id in ans));st.i=k<0?0:k}
  if(st.resumeKey){const j=st.list.indexOf(st.resumeKey);if(j>=0)st.i=j;st.resumeKey=""}practice()}
function practice(){
  studySnapshot();const Ls=st.list,done=Ls.filter(k=>ans[k]!==undefined),right=done.filter(k=>isRight(byKey[k],ans[k]));
  $("#stats").innerHTML=`<span>Đã làm <b>${done.length}</b>/${Ls.length}</span><span>Đúng <b>${right.length}</b></span><span>Tỷ lệ <b>${done.length?Math.round(right.length*100/done.length):0}%</b></span>`;
  $("#pbar").style.width=(Ls.length?done.length*100/Ls.length:0)+"%";
  if(!Ls.length){BODY.innerHTML=`<div class="card empty">${st.mode==="wrong"?"Chưa có câu nào làm sai trong phạm vi đã chọn.":"Không có câu hỏi phù hợp bộ lọc."}</div>`;return}
  st.i=Math.max(0,Math.min(st.i,Ls.length-1));const q=byKey[Ls[st.i]],c=ans[q.key];studyLast("luyentap",st.g||q.g,q.key);
  BODY.innerHTML=`<div class="card">${qHTML(q,c,"practice",`Câu ${st.i+1}/${Ls.length}`)}
  <div class="nav-row"><button type="button" class="btn ghost" id="pprev" ${st.i===0?"disabled":""}>← Câu trước</button>${c!==undefined?`<button type="button" class="btn" id="retry">Làm lại câu này</button>`:""}<button type="button" class="btn primary" id="pnext" ${st.i===Ls.length-1?"disabled":""}>Câu tiếp →</button></div></div>
  <div class="grid-title">Bảng câu hỏi (bấm để chuyển nhanh)</div>
  <div class="qgrid">${Ls.map((k,j)=>{const a=ans[k];return `<button type="button" class="${a===undefined?"":isRight(byKey[k],a)?"r":"w"}${j===st.i?" cur":""}" data-j="${j}" aria-label="Câu ${j+1}">${j+1}</button>`}).join("")}</div>
  <div class="legend"><span class="lr">Làm đúng</span><span class="lw">Làm sai</span><span>Chưa làm</span></div>
  <div class="nav-row" style="margin-top:22px"><div id="reset-box"><button type="button" class="btn ghost sm" id="rs">Xóa kết quả luyện tập</button></div></div>
  <p class="kbd">Phím tắt: <kbd>A</kbd>–<kbd>D</kbd> chọn phương án · <kbd>←</kbd> <kbd>→</kbd> chuyển câu</p>`;
  $$(".card .opt",BODY).forEach(b=>b.onclick=()=>{if(ans[q.key]!==undefined)return;ans[q.key]=+b.dataset.v;store.set("ans",ans);practice()});
  if($("#retry"))$("#retry").onclick=()=>{delete ans[q.key];store.set("ans",ans);practice()};
  $("#pprev").onclick=()=>{st.i--;practice()};$("#pnext").onclick=()=>{st.i++;practice()};
  $$(".qgrid button",BODY).forEach(b=>b.onclick=()=>{st.i=+b.dataset.j;practice()});
  $("#rs").onclick=()=>{$("#reset-box").innerHTML='<div class="confirm">Xóa toàn bộ kết quả luyện tập trên trình duyệt này? <button type="button" class="btn danger sm" id="rs-y">Xóa</button><button type="button" class="btn ghost sm" id="rs-n">Giữ lại</button></div>';
    $("#rs-y").onclick=()=>{ans={};store.set("ans",ans);rebuild()};$("#rs-n").onclick=practice};
  bindReport(BODY)}
document.addEventListener("keydown",e=>{if(/TEXTAREA|SELECT|INPUT/.test(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey||$("#pn-dlg").open)return;const k=e.key.toLowerCase(),i="abcd".indexOf(k);
  if(view==="luyentap"&&st.list.length){const q=byKey[st.list[st.i]];
    if(k==="arrowright"&&st.i<st.list.length-1){st.i++;practice()}else if(k==="arrowleft"&&st.i>0){st.i--;practice()}
    else if(i>=0&&i<q.o.length&&ans[q.key]===undefined){ans[q.key]=i;store.set("ans",ans);practice()}}
  else if(view==="thithu"&&exam&&!exam.done){const q=byKey[exam.ids[exI]];
    if(k==="arrowright"&&exI<exam.ids.length-1){exI++;examRun()}else if(k==="arrowleft"&&exI>0){exI--;examRun()}
    else if(i>=0&&q&&i<q.o.length){exam.c[q.key]=i;store.set("exam",exam);examRun()}}});

/* ---------- Tình huống ---------- */
let drafts=store.get("drafts",{}),opened=store.get("opened",{}),cg="";
const CASES=[];(D.th||[]).forEach((t,gi)=>t.items.forEach((c,i)=>CASES.push(Object.assign({},c,{id:(gi+1)+"."+(i+1),g:gi+1,gname:t.name}))));
R.tinhhuong=function(){
  CTRL.innerHTML=head("tinhhuong",HASCASEQ?"Mỗi tình huống là một vụ việc; các câu hỏi nối tiếp nhau theo trình tự giải: xác định vấn đề → áp dụng quy định vào dữ kiện → kết luận → hướng xử lý. Chọn đáp án để xem ngay đúng hay sai, kèm giải thích và căn cứ pháp lý."+(CASES.some(c=>(c.guide||[]).length)?" Sau đó tự giải phần <b>Yêu cầu</b> vào ô nháp rồi bấm <b>Xem hướng dẫn giải</b> để đối chiếu.":"")+" Kết quả lưu trên trình duyệt của bạn.":"Tự giải theo trình tự: xác định vấn đề pháp lý, nêu căn cứ (điều, khoản), áp dụng vào dữ kiện, kết luận. Ghi bài làm vào ô nháp rồi bấm <b>Xem hướng dẫn giải</b> để đối chiếu. Bài nháp chỉ lưu trên trình duyệt của bạn.")+
  `<div class="toolbar"><div class="chips" id="c-group"><button type="button" class="chip" data-g="" aria-pressed="${!cg}">Tất cả</button>${(D.th||[]).map((t,i)=>`<button type="button" class="chip" data-g="${i+1}" aria-pressed="${cg==String(i+1)}">${/^Chương/.test(t.name)?esc(t.name):"Nhóm "+(i+1)+". "+esc(t.name)}</button>`).join("")}</div></div>
  <div class="toolbar"><label class="lab" for="c-jump">Chuyển nhanh</label><select id="c-jump"></select></div><div class="stats" id="c-stats"></div>`;
  $$("#c-group .chip").forEach(b=>b.onclick=()=>{cg=b.dataset.g;$$("#c-group .chip").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));cases()});
  cases()};
function cases(){studySnapshot();studyLast("tinhhuong",cg||0);const list=CASES.filter(c=>!cg||c.g==cg);
  const cqk=list.flatMap(c=>(c.mcq||[]).map(id=>byId[id]).filter(Boolean).map(q=>q.key));
  $("#c-stats").innerHTML=`<span>Tình huống <b>${list.length}</b></span>${cqk.length?`<span>Đã làm <b>${cqk.filter(k=>ans[k]!==undefined).length}</b>/${cqk.length} câu, đúng <b>${cqk.filter(k=>isRight(byKey[k],ans[k])).length}</b></span>`:""}${list.some(c=>(c.guide||[]).length)?`<span>Đã xem hướng dẫn <b>${list.filter(c=>opened[c.id]).length}</b>/${list.length}</span>`:""}`;
  $("#c-jump").innerHTML='<option value="">— Chọn tình huống —</option>'+list.map(c=>`<option value="${c.id}">${c.id}. ${esc(c.title)}</option>`).join("");
  $("#c-jump").onchange=e=>{const el=document.getElementById("case-"+e.target.value.replace(".","-"));if(el)el.scrollIntoView({behavior:"smooth",block:"start"})};
  BODY.innerHTML=list.map(c=>{const k=c.id.replace(".","-");return `<article class="case" id="case-${k}">
    <h3>Tình huống ${c.id}. ${esc(c.title)}${opened[c.id]?'<span class="done">Đã đối chiếu</span>':""}</h3>
    <p style="white-space:pre-line">${esc(c.text)}</p>
    ${(c.mcq||[]).length?`<div class="cqs">${c.mcq.map((id,j)=>{const q=byId[id];return q?`<div class="cq" data-qk="${esc(q.key)}" data-num="Câu ${j+1}">${qHTML(q,ans[q.key],"case","Câu "+(j+1))}</div>`:""}).join("")}</div>`:""}
    ${(c.ask||[]).length?`<div class="q-list"><span class="lab">Yêu cầu</span><ol>${c.ask.map(a=>`<li>${esc(a)}</li>`).join("")}</ol></div>
    <label class="draft-label" for="d-${k}">Bài làm nháp</label><textarea id="d-${k}" data-id="${c.id}" placeholder="Vấn đề pháp lý → Căn cứ → Áp dụng → Kết luận">${esc(drafts[c.id]||"")}</textarea>`:""}
    <div class="case-actions">${(c.guide||[]).length?`<button type="button" class="btn primary" data-toggle="${c.id}" aria-expanded="false">Xem hướng dẫn giải</button><span class="saved" data-saved="${c.id}"></span>`:""}<span style="flex:1"></span><button type="button" class="linkbtn report-btn" data-report="Tình huống ${c.id}" data-text="${esc(c.title+"\n"+c.text)}">Báo lỗi tình huống</button></div>
    ${(c.guide||[]).length?`<div class="answer" data-ans="${c.id}" hidden><h4>Hướng dẫn giải</h4><ul>${c.guide.map(x=>`<li style="white-space:pre-line">${esc(x)}</li>`).join("")}</ul>${c.basis?`<p class="basis"><b>Căn cứ chính:</b> ${lawHTML(c.basis)}</p>`:""}</div>`:""}</article>`}).join("");
  const bindCq=box=>{$$(".opt",box).forEach(b=>b.onclick=()=>{const key=box.dataset.qk;if(ans[key]!==undefined)return;ans[key]=+b.dataset.v;store.set("ans",ans);studySnapshot();box.innerHTML=qHTML(byKey[key],ans[key],"case",box.dataset.num)+`<p style="margin:8px 0 0"><button type="button" class="linkbtn" data-redo>Làm lại câu này</button></p>`;bindCq(box);bindReport(box)});
    const rd=$("[data-redo]",box);if(rd)rd.onclick=()=>{delete ans[box.dataset.qk];store.set("ans",ans);studySnapshot();box.innerHTML=qHTML(byKey[box.dataset.qk],undefined,"case",box.dataset.num);bindCq(box)}};
  $$(".cq",BODY).forEach(bindCq);
  $$("textarea",BODY).forEach(t=>{let tm;t.oninput=()=>{clearTimeout(tm);tm=setTimeout(()=>{drafts[t.dataset.id]=t.value;store.set("drafts",drafts);const s=$(`[data-saved="${t.dataset.id}"]`);if(s)s.textContent="Đã lưu nháp"},400)}});
  $$("[data-toggle]",BODY).forEach(b=>b.onclick=()=>{const id=b.dataset.toggle,a=$(`[data-ans="${id}"]`);a.hidden=!a.hidden;b.setAttribute("aria-expanded",String(!a.hidden));b.textContent=a.hidden?"Xem hướng dẫn giải":"Ẩn hướng dẫn giải";if(!a.hidden&&!opened[id]){opened[id]=1;store.set("opened",opened)}});
  bindReport(BODY)}

/* ---------- Văn bản, án lệ ---------- */
R.vanban=function(){
  CTRL.innerHTML=head("vanban","Văn bản quy phạm pháp luật và án lệ dùng để trả lời câu hỏi, giải tình huống. Bấm <b>Đọc</b> để mở văn bản ở thẻ mới; nên đối chiếu bản đã cập nhật các lần sửa đổi, bổ sung.")+
  `<div class="toolbar"><input type="search" id="law-q" placeholder="Tìm văn bản, số án lệ hoặc nội dung (ví dụ: đặt cọc, thừa kế, 2022)" aria-label="Tìm văn bản hoặc án lệ"></div>`;
  const draw=term=>{const t=(term||"").trim().toLowerCase(),m=s=>!t||s.toLowerCase().includes(t);
    const go=u=>u?`<a class="btn sm" href="${esc(u)}" target="_blank" rel="noopener">Đọc ↗</a>`:"";
    let h=(D.vb||[]).map(sec=>{const rows=sec.rows.filter(r=>m([r.t,r.d,r.org,r.note].join(" ")));if(!rows.length)return "";
      return `<h2>${esc(sec.name)}</h2><div class="tbl"><table><thead><tr><th>STT</th><th>Tên văn bản</th><th>Ngày ban hành</th><th>Ghi chú</th><th></th></tr></thead><tbody>${rows.map((r,i)=>`<tr><td class="num">${i+1}</td><td>${esc(r.t)}<br><small style="color:var(--muted)">${esc(r.org||"")}</small></td><td class="date">${esc(r.d||"")}</td><td>${esc(r.note||"")}</td><td>${go(r.url)}</td></tr>`).join("")}</tbody></table></div>`}).join("");
    const al=(D.al||[]).filter(a=>m([a.so,a.nd,a.lv].join(" ")));
    if(al.length)h+=`<h2>Án lệ tham khảo (${al.length})</h2><div class="tbl"><table><thead><tr><th>Số án lệ</th><th>Nội dung</th><th>Lĩnh vực</th><th></th></tr></thead><tbody>${al.map(a=>`<tr><td class="date">${esc(a.so)}</td><td>${esc(a.nd)}</td><td>${esc(a.lv||"")}</td><td>${go(a.url)}</td></tr>`).join("")}</tbody></table></div>`;
    BODY.innerHTML=`<div class="law">${h||'<p class="empty">Không tìm thấy văn bản hoặc án lệ phù hợp.</p>'}</div>`};
  $("#law-q").oninput=e=>draw(e.target.value);draw("")};

/* ---------- Tóm tắt lý thuyết ----------
   11/12/2026 (sếp yêu cầu): chỉ chia theo CHƯƠNG, mỗi chương trình bày như Bản đầy đủ (đề mục, nội dung, cơ sở pháp lý liền mạch).
   Bỏ cây mục nhỏ và các ô "Ý con", "Cùng cấp". Mục lục: Toàn học phần (bản đầy đủ) hoặc từng chương; nút Chương trước / Chương sau. */
R.tomtat=function(){
  const K=D.ly,chs=K.ch.map((c,i)=>({k:String(i),n:c}));if(K.upd)chs.push({k:"upd",n:K.upd,upd:true});
  CTRL.innerHTML=head("tomtat",`Chọn <b>chương</b> trong Mục lục để đọc tóm tắt cả chương kèm cơ sở pháp lý, hoặc chọn <b>Toàn học phần</b> để đọc liền mạch tất cả các chương.`)+
    `<div class="kbar"><label class="lab" for="k-jump">Mục lục</label><select id="k-jump"><option value="all">Toàn học phần (bản đầy đủ)</option>${chs.map(x=>`<option value="${x.k}">${esc(x.n.t)}</option>`).join("")}</select></div>`;
  function fullNode(node,depth=1){
    const marker=depth===1?"−":"+";
    let html='<section class="kfull-node depth-'+Math.min(depth,5)+'"><div class="kfull-label"><span aria-hidden="true">'+marker+'</span><strong>'+esc(node.t)+'</strong></div>';
    if(node.b&&node.b.length)html+='<div class="kfull-text">'+node.b.map(x=>'<p>'+esc(x)+'</p>').join("")+'</div>';
    if(node.cs)html+='<p class="kfull-law"><b>Cơ sở pháp lý:</b> '+lawHTML(node.cs)+'</p>';
    if(node.c&&node.c.length)html+=node.c.map(child=>fullNode(child,depth+1)).join("");
    return html+'</section>'}
  const chHTML=x=>x.upd?'<section class="kfull-chapter">'+fullNode(x.n,1)+'</section>':'<section class="kfull-chapter"><h3>'+esc(x.n.t)+'</h3>'+(x.n.b&&x.n.b.length?'<p class="kfull-intro">'+x.n.b.map(esc).join(" ")+'</p>':"")+(x.n.cs?'<p class="kfull-law"><b>Cơ sở pháp lý:</b> '+lawHTML(x.n.cs)+'</p>':"")+(x.n.c||[]).map(node=>fullNode(node,1)).join("")+'</section>';
  const txt=n=>[n.t].concat(n.b||[],n.cs?["Cơ sở pháp lý: "+n.cs]:[],(n.c||[]).map(txt)).join("\n");
  function show(k,scroll){const sel=$("#k-jump");sel.value=k;store.set("ly-last",k);const x=chs.find(x=>x.k===k);studyLast("tomtat",x&&!x.upd?+(String(x.n.t).match(/^Chương\s*(\d+)/i)||[])[1]||GROUPS[+k]?.n||0:0);
    if(k==="all"){BODY.innerHTML=`<article class="kfull"><h2>${esc(M.name)} — Bản đầy đủ</h2>${chs.map(chHTML).join("")}</article>`}
    else{const i=chs.findIndex(x=>x.k===k),x=chs[i],pv=chs[i-1],nx=chs[i+1];
      BODY.innerHTML=`<article class="kfull">${chHTML(x)}<div class="knav"><button type="button" class="btn sm" data-go="${pv?pv.k:"all"}">← <span>${esc(pv?pv.n.t:"Toàn học phần")}</span></button>${nx?`<button type="button" class="btn sm" data-go="${nx.k}"><span>${esc(nx.n.t)}</span> →</button>`:"<span></span>"}</div>
        <div class="knav" style="border:0;padding-top:4px"><span></span><button type="button" class="linkbtn report-btn" data-report="Tóm tắt: ${esc(x.n.t)}" data-text="${esc(txt(x.n))}">Báo lỗi chương này</button></div></article>`;
      $$("[data-go]",BODY).forEach(b=>b.onclick=()=>show(b.dataset.go,true));bindReport(BODY)}
    if(scroll)CTRL.scrollIntoView({behavior:"smooth",block:"start"})}
  $("#k-jump").onchange=e=>show(e.target.value,true);
  const last=store.get("ly-last","0");show(last==="all"||chs.some(x=>x.k===last)?last:(chs[0]?chs[0].k:"all"),false)};

/* ---------- Vấn đáp (01/12/2026): vòng quay bốc ngẫu nhiên câu hỏi vấn đáp để sinh viên tự ôn ----------
   Dữ liệu: file JSON tại M.vandap ({meta:{chuong:{số:tên}}, items:[{id,ch,loai:"LT"|"TH",tinh?,hoi:[],goi:[[]]}]}).
   Mỗi câu nhiều ý; gợi ý trả lời xếp theo từng ý. Trạng thái tự đánh giá lưu trên thiết bị. */
let VD=null,vdErr="",vdCur=null,vdRot=0,vdSpin=false,vdTick=null,vdOpen=false;
const vdS=Object.assign({loai:"all",bo:false,seen:[],st:{}},store.get("vd",{}));
const vdSave=()=>store.set("vd",vdS);
const VDL={LT:"Lý thuyết",TH:"Tình huống"};
const VDC=["#1d5a4f","#2f5d8a","#8a5a00","#7a3b6e","#b3261e","#3d6b1f","#4b4f9c","#5a6b7a","#9c5a1f","#1f6b6b"];
async function vdLoad(){if(VD||vdErr)return;
  try{const r=await fetch(M.vandap,{cache:"no-cache"});if(!r.ok)throw new Error(r.status);VD=await r.json();
    VD.items=(VD.items||[]).filter(x=>x&&x.id&&Array.isArray(x.hoi)&&x.hoi.length);
    const ch=(VD.meta&&VD.meta.chuong)||{};VD.chs=Object.keys(ch).map(Number).sort((a,b)=>a-b);
    if(!VD.chs.length)VD.chs=[...new Set(VD.items.map(x=>+x.ch))].sort((a,b)=>a-b);VD.cn=ch}
  catch(e){vdErr="Chưa tải được bộ câu hỏi vấn đáp. Kiểm tra kết nối mạng rồi bấm lại mục Vấn đáp."}}
const vdPool=()=>VD.items.filter(x=>(vdS.loai==="all"||x.loai===vdS.loai)&&!(vdS.bo&&vdS.st[x.id]==="ok"));
/* Vấn đáp: lý do có dấu ngoặc chứa tên văn bản → gắn link điều luật như các mục khác */
function vdText(t){return String(t).split(/(\([^()]*(?:BLDS|HNGĐ|Bộ luật|Luật)[^()]*\))/).map((p,i)=>i%2?"("+lawHTML(p.slice(1,-1))+")":esc(p)).join("")}
function vdStopTick(){clearInterval(vdTick);vdTick=null}
R.vandap=async function(){vdStopTick();
  CTRL.innerHTML=head("vandap","Bấm <b>Quay</b> để bốc ngẫu nhiên một câu hỏi vấn đáp trong toàn bộ học phần (lý thuyết hoặc tình huống, mỗi câu nhiều ý — tương đương 5 điểm). Hãy <b>tự trả lời</b> (nói thành tiếng hoặc ghi ý ra giấy, nên bấm giờ) rồi mới mở <b>Gợi ý trả lời</b> để đối chiếu. Đánh dấu <b>Đã thuộc</b> hoặc <b>Cần ôn lại</b>: lượt quay sau ưu tiên câu cần ôn và không lặp lại câu đã quay cho đến khi hết bộ.");
  BODY.innerHTML='<div class="card empty">Đang tải bộ câu hỏi vấn đáp…</div>';
  await vdLoad();if(view!=="vandap")return;
  if(vdErr){BODY.innerHTML=`<div class="card empty">${esc(vdErr)}</div>`;vdErr="";return}
  vdRender()};
function vdStats(){const all=VD.items,ok=all.filter(x=>vdS.st[x.id]==="ok").length,on=all.filter(x=>vdS.st[x.id]==="on").length;
  const p=vdPool(),left=p.filter(x=>!vdS.seen.includes(x.id)).length;
  return `<div class="vd-stats"><span><b>${all.length}</b> câu trong bộ</span><span><b>${p.length-left}/${p.length}</b> đã quay ở lượt này</span><span class="ok"><b>${ok}</b> đã thuộc</span><span class="on"><b>${on}</b> cần ôn lại</span></div>`}
function vdWheel(){const n=VD.chs.length,a=360/n,R0=96,C=100;
  const pt=(deg,r)=>{const t=(deg-90)*Math.PI/180;return [C+r*Math.cos(t),C+r*Math.sin(t)]};
  const seg=VD.chs.map((c,i)=>{const [x1,y1]=pt(i*a,R0),[x2,y2]=pt((i+1)*a,R0),[tx,ty]=pt(i*a+a/2,R0*0.64);
    return `<path d="M${C},${C}L${x1.toFixed(2)},${y1.toFixed(2)}A${R0},${R0} 0 ${a>180?1:0} 1 ${x2.toFixed(2)},${y2.toFixed(2)}Z" fill="${VDC[i%VDC.length]}"/><text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" transform="rotate(${(i*a+a/2).toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)})">C${c}</text>`}).join("");
  return `<div class="vd-wheelbox"><svg class="vd-pin" viewBox="0 0 30 26" aria-hidden="true"><path d="M2 2h26L15 24z"/></svg>
    <svg class="vd-wheel" id="vd-wheel" viewBox="0 0 200 200" role="img" aria-label="Vòng quay câu hỏi theo chương" style="transform:rotate(${vdRot}deg)"><circle cx="100" cy="100" r="99" class="rim"/>${seg}<circle cx="100" cy="100" r="15" class="hub"/></svg></div>`}
function vdRender(){
  const chips=[["all","Tất cả"],["LT","Lý thuyết"],["TH","Tình huống"]];
  BODY.innerHTML=`<div class="vd-grid"><div class="card vd-left">
      <div class="field"><span class="lab">Loại câu hỏi</span><div class="chips" id="vd-loai">${chips.map(([v,t])=>`<button type="button" class="chip" data-v="${v}" aria-pressed="${vdS.loai===v}">${t} <small>(${v==="all"?VD.items.length:VD.items.filter(x=>x.loai===v).length})</small></button>`).join("")}</div></div>
      <label class="vd-bo"><input type="checkbox" id="vd-bo" ${vdS.bo?"checked":""}><span>Bỏ qua câu đã thuộc</span></label>
      ${vdWheel()}
      <button type="button" class="btn primary vd-go" id="vd-go">Quay</button>
      <div id="vd-stats">${vdStats()}</div>
      <div class="vd-legend">${VD.chs.map((c,i)=>`<span><i style="background:${VDC[i%VDC.length]}"></i>Chương ${c}${VD.cn[c]?". "+esc(VD.cn[c]):""}</span>`).join("")}</div>
      <button type="button" class="linkbtn" id="vd-reset">Bắt đầu lượt quay mới</button>
    </div><div class="vd-right" id="vd-q">${vdCur?vdCard(vdCur):'<div class="card empty">Bấm <b>Quay</b> để nhận câu hỏi đầu tiên.</div>'}</div></div>`;
  $$("#vd-loai .chip").forEach(b=>b.onclick=()=>{vdS.loai=b.dataset.v;vdSave();$$("#vd-loai .chip").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));$("#vd-stats").innerHTML=vdStats()});
  $("#vd-bo").onchange=e=>{vdS.bo=e.target.checked;vdSave();$("#vd-stats").innerHTML=vdStats()};
  $("#vd-go").onclick=vdGo;
  $("#vd-reset").onclick=()=>{vdS.seen=[];vdSave();$("#vd-stats").innerHTML=vdStats()};
  if(vdCur)vdBind()}
function vdPick(){const p=vdPool();if(!p.length)return null;
  let c=p.filter(x=>!vdS.seen.includes(x.id)),fresh=false;
  if(!c.length){const ids=new Set(p.map(x=>x.id));vdS.seen=vdS.seen.filter(id=>!ids.has(id));c=p;fresh=true}
  if(vdCur&&c.length>1)c=c.filter(x=>x.id!==vdCur.id);
  const w=c.map(x=>vdS.st[x.id]==="on"?3:1),t=w.reduce((a,b)=>a+b,0);let r=Math.random()*t,i=0;while(r>=w[i]){r-=w[i];i++}
  return {q:c[Math.min(i,c.length-1)],fresh}}
function vdGo(){if(vdSpin)return;const pk=vdPick();
  if(!pk){$("#vd-q").innerHTML='<div class="card empty">Không còn câu nào phù hợp (có thể bạn đã đánh dấu thuộc hết). Bỏ chọn <b>Bỏ qua câu đã thuộc</b> hoặc đổi loại câu hỏi.</div>';return}
  const q=pk.q,k=Math.max(0,VD.chs.indexOf(+q.ch)),a=360/VD.chs.length;
  const target=((360-(k*a+a/2)+(Math.random()-.5)*a*0.6)%360+360)%360;
  const reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches,ms=reduce?300:2600;
  vdRot=vdRot+(reduce?0:360*5)+((target-vdRot)%360+360)%360;
  vdSpin=true;vdStopTick();const go=$("#vd-go");go.disabled=true;go.textContent="Đang quay…";
  const wh=$("#vd-wheel");wh.style.transition=`transform ${ms}ms cubic-bezier(.17,.67,.2,1)`;wh.style.transform=`rotate(${vdRot}deg)`;
  $("#vd-q").innerHTML='<div class="card empty">Vòng quay đang chọn câu hỏi…</div>';
  setTimeout(()=>{vdSpin=false;if(view!=="vandap")return;vdCur=q;vdOpen=false;if(!vdS.seen.includes(q.id))vdS.seen.push(q.id);vdSave();
    go.disabled=false;go.textContent="Quay câu khác";$("#vd-stats").innerHTML=vdStats();
    $("#vd-q").innerHTML=(pk.fresh?'<p class="intro vd-note">Bạn đã quay hết các câu của lựa chọn này — bắt đầu lượt mới.</p>':"")+vdCard(q);vdBind();
    $("#vd-q").scrollIntoView({behavior:reduce?"auto":"smooth",block:"nearest"})},ms+60)}
function vdCard(q){const st=vdS.st[q.id];
  return `<article class="card vd-card" data-id="${esc(q.id)}">
    <div class="qmeta"><span class="qnum">Câu ${esc(q.id)}</span><span class="tag">Chương ${esc(q.ch)}${VD.cn[q.ch]?". "+esc(VD.cn[q.ch]):""}</span><span class="tag lv">${VDL[q.loai]||""}</span>${st?`<span class="tag vd-st ${st}">${st==="ok"?"Đã thuộc":"Cần ôn lại"}</span>`:""}<span class="sp"></span><button type="button" class="linkbtn report-btn" id="vd-rp">Báo lỗi câu này</button></div>
    ${q.tinh?`<div class="qctx"><b>Tình huống</b><p>${esc(q.tinh)}</p></div>`:""}
    <div class="vd-ask"><b>${q.tinh?"Yêu cầu":"Câu hỏi"}</b><ol>${q.hoi.map(h=>`<li>${esc(h)}</li>`).join("")}</ol></div>
    <div class="vd-timer"><span>Thời gian chuẩn bị</span><div class="chips" id="vd-min">${[1,2,3,5].map(m=>`<button type="button" class="chip" data-v="${m}" aria-pressed="${(vdS.min||2)===m}">${m} phút</button>`).join("")}</div><b id="vd-clock">${fmtTime((vdS.min||2)*60000)}</b><button type="button" class="btn sm" id="vd-run">Bắt đầu tính giờ</button></div>
    <div class="nav-row"><span></span><button type="button" class="btn primary" id="vd-show" aria-expanded="${vdOpen}">${vdOpen?"Ẩn gợi ý":"Xem gợi ý trả lời"}</button></div>
    <section class="vd-ans" id="vd-ans" ${vdOpen?"":"hidden"}><h3>Gợi ý trả lời</h3>${q.goi.map((g,i)=>`<div class="vd-y"><div class="vd-yh">Ý ${i+1}. ${esc(q.hoi[i]||"")}</div><ul>${(g||[]).map(b=>`<li>${vdText(b)}</li>`).join("")}</ul></div>`).join("")}
      <div class="vd-self"><span>Bạn tự đánh giá:</span><button type="button" class="btn sm ${st==="ok"?"primary":""}" data-st="ok">Đã thuộc</button><button type="button" class="btn sm ${st==="on"?"danger":""}" data-st="on">Cần ôn lại</button></div></section>
  </article>`}
function vdBind(){const q=vdCur;if(!q)return;
  $("#vd-show").onclick=()=>{vdOpen=!vdOpen;$("#vd-ans").hidden=!vdOpen;$("#vd-show").textContent=vdOpen?"Ẩn gợi ý":"Xem gợi ý trả lời";$("#vd-show").setAttribute("aria-expanded",String(vdOpen));if(vdOpen){vdStopTick();$("#vd-ans").scrollIntoView({behavior:"smooth",block:"nearest"})}};
  $$("#vd-min .chip").forEach(b=>b.onclick=()=>{vdStopTick();vdS.min=+b.dataset.v;vdSave();$$("#vd-min .chip").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));$("#vd-clock").textContent=fmtTime(vdS.min*60000);$("#vd-clock").className="";$("#vd-run").textContent="Bắt đầu tính giờ"});
  $("#vd-run").onclick=()=>{if(vdTick){vdStopTick();$("#vd-run").textContent="Tính giờ lại";return}
    const end=Date.now()+(vdS.min||2)*60000,clk=$("#vd-clock");clk.className="run";$("#vd-run").textContent="Dừng";
    const f=()=>{const left=end-Date.now();if(!document.body.contains(clk)){vdStopTick();return}clk.textContent=fmtTime(left);
      if(left<=0){vdStopTick();clk.textContent="Hết giờ";clk.className="out";$("#vd-run").textContent="Tính giờ lại"}};f();vdTick=setInterval(f,500)};
  $$(".vd-self [data-st]").forEach(b=>b.onclick=()=>{const v=b.dataset.st;if(vdS.st[q.id]===v)delete vdS.st[q.id];else vdS.st[q.id]=v;vdSave();
    $("#vd-q").innerHTML=vdCard(q);vdBind();$("#vd-stats").innerHTML=vdStats()});
  $("#vd-rp").onclick=()=>report({kind:"Câu vấn đáp",ref:q.id,text:(q.tinh?q.tinh+"\n":"")+q.hoi.map((h,i)=>(i+1)+". "+h).join("\n")})}

/* ---------- Lịch sử làm bài ---------- */
R.lichsu=function(){
  const hist=store.get("hist",[]),vs=store.get("visits",{n:1});
  const done=Object.keys(ans).filter(k=>byKey[k]),right=done.filter(k=>isRight(byKey[k],ans[k]));
  CTRL.innerHTML=head("lichsu","Lịch sử truy cập và các bài thi thử được lưu trên trình duyệt của thiết bị này (không cần đăng nhập). Bấm <b>Xem lại</b> để mở lại toàn bộ bài làm kèm đáp án, giải thích và căn cứ pháp lý.")+
    `<div class="stats"><span>Số lần truy cập <b>${vs.n||1}</b></span>${vs.prev?`<span>Lần trước <b>${fmtWhen(vs.prev)}</b></span>`:""}<span>Bài thi đã nộp <b>${hist.length}</b></span><span>Luyện tập <b>${done.length}</b>/${Q.length} câu, đúng <b>${right.length}</b></span></div>`;
  const perG=GROUPS.map(g=>{const ks=Q.filter(q=>q.g===g.n).map(q=>q.key),d=ks.filter(k=>ans[k]!==undefined);return {g,n:ks.length,d:d.length,r:d.filter(k=>isRight(byKey[k],ans[k])).length}});const s=studySnapshot();const weak=s.chapters.filter(x=>x.answered>=5&&x.correct/x.answered<.7).sort((a,b)=>a.correct/a.answered-b.correct/b.answered).slice(0,3);
  BODY.innerHTML=studyCards(s)+`<p class="pn-study-note">Kết quả tự ôn trên thiết bị, không phải điểm học tập chính thức.</p>${weak.length?`<div class="pn-study-alert"><b>Chương nên ôn thêm</b>${weak.map(x=>`<div style="margin-top:6px">${esc(x.name)} · ${Math.round(x.correct*100/x.answered)}% đúng trên ${x.answered} câu ${QT.some(q=>+q.g===+x.n&&q.key in ans&&!isRight(q,ans[q.key]))?`<button class="btn sm" type="button" data-weak="${x.n}">Ôn câu sai</button>`:""}</div>`).join("")}</div>`:""}<div class="grid-title" style="margin-top:0">Các bài thi thử đã nộp</div>
  ${hist.length?`<div class="tbl"><table><thead><tr><th>Thời điểm</th><th>Điểm</th><th>Đúng</th><th>Thời gian</th><th>Phạm vi</th><th></th></tr></thead><tbody>${hist.map((x,i)=>`<tr><td class="date">${fmtWhen(x.t)}</td><td class="num"><b>${grade10(x.r,x.n)}</b></td><td class="num">${x.r}/${x.n}</td><td class="num">${fmtTime(x.used)} / ${x.min} phút</td><td>${x.cfg?esc((x.cfg.lv||[]).map(l=>LV[l]).join(", ")+" · "+(x.cfg.groups||[]).length+" chương"):""}</td><td><button type="button" class="btn sm" data-h="${i}">Xem lại</button></td></tr>`).join("")}</tbody></table></div>
  <div class="nav-row"><span></span><div id="hclr"><button type="button" class="btn ghost sm" id="hc">Xóa lịch sử thi thử</button></div></div>`:'<div class="card empty">Chưa có bài thi thử nào. Vào mục <b>Thi thử</b> để làm bài.</div>'}
  <div class="grid-title">Tiến độ luyện tập theo chương</div>
  <div class="tbl"><table><thead><tr><th>Chương</th><th>Đã làm</th><th>Đúng</th><th>Tỷ lệ đúng</th></tr></thead><tbody>${perG.map(x=>`<tr><td>Chương ${x.g.n}. ${esc(x.g.name)}</td><td class="num">${x.d}/${x.n}<span class="meter"><i style="width:${x.n?x.d*100/x.n:0}%"></i></span></td><td class="num">${x.r}</td><td class="num">${x.d?Math.round(x.r*100/x.d)+"%":"—"}</td></tr>`).join("")}</tbody></table></div>`;
  $$("[data-weak]",BODY).forEach(b=>b.onclick=()=>studyGo("luyentap",+b.dataset.weak,"wrong"));
  $$("[data-h]",BODY).forEach(b=>b.onclick=()=>{const x=hist[+b.dataset.h];reviewFilter="all";examResult({ids:x.ids,c:x.c,used:x.used,min:x.min,start:x.t,t:x.t},false);scrollTo(0,0)});
  if($("#hc"))$("#hc").onclick=()=>{$("#hclr").innerHTML='<div class="confirm">Xóa toàn bộ lịch sử thi thử? <button type="button" class="btn danger sm" id="hy">Xóa</button><button type="button" class="btn ghost sm" id="hn">Giữ lại</button></div>';$("#hy").onclick=()=>{store.set("hist",[]);R.lichsu()};$("#hn").onclick=R.lichsu}};

/* ---------- Báo lỗi, góp ý (gửi về email giảng viên) ---------- */
let lastSent=0;
function report(ctx){
  const dlg=$("#pn-dlg");ctx=ctx||{kind:"Học phần",ref:M.name,text:""};
  const TYPES=ctx.kind==="Câu hỏi"?["Nhầm lẫn điều, khoản hoặc căn cứ pháp lý","Không có đáp án đúng / đáp án trên web sai","Có hơn một đáp án đúng","Câu hỏi hoặc phương án khó hiểu","Lỗi chính tả, trình bày","Khác"]:["Sai nội dung, sai căn cứ pháp lý","Văn bản đã hết hiệu lực hoặc link không mở được","Lỗi hiển thị, không dùng được chức năng","Góp ý cải thiện","Khác"];
  dlg.innerHTML=`<form method="dialog" id="rp-f" novalidate><h2>Báo lỗi, góp ý</h2>
    <div class="ctx"><b>Học phần:</b> ${esc(M.name)}<br><b>${esc(ctx.kind)}:</b> ${esc(ctx.ref)}${ctx.text?`<br><span style="white-space:pre-line">${esc(ctx.text.slice(0,600))}</span>`:""}</div>
    <div class="types">${TYPES.map((t,i)=>`<label><input type="radio" name="rp-t" value="${esc(t)}" ${i===0?"checked":""}><span>${esc(t)}</span></label>`).join("")}</div>
    <label class="lab" for="rp-m">Mô tả lỗi hoặc đề xuất sửa (ví dụ: đúng phải là khoản 2 Điều 132)</label><textarea id="rp-m" maxlength="2000" required></textarea>
    <label class="lab" for="rp-n">Họ tên, lớp (không bắt buộc)</label><input type="text" id="rp-n" maxlength="80" autocomplete="name">
    <div class="err" id="rp-err" role="alert"></div>
    <div class="acts"><button type="button" class="btn ghost" id="rp-x">Đóng</button><button type="submit" class="btn primary" id="rp-s">Gửi cho giảng viên</button></div></form>`;
  dlg.showModal();$("#rp-m").focus();
  $("#rp-x").onclick=()=>dlg.close();
  $("#rp-f").onsubmit=async e=>{e.preventDefault();const msg=$("#rp-m").value.trim();
    if(msg.length<5){$("#rp-err").textContent="Viết vài dòng mô tả lỗi trước khi gửi.";return}
    if(Date.now()-lastSent<20000){$("#rp-err").textContent="Bạn vừa gửi; vui lòng đợi ít giây rồi gửi tiếp.";return}
    const type=($("input[name=rp-t]:checked")||{}).value||"";
    const body={_subject:`[Phúc Nguyên Library] Báo lỗi ${M.name} – ${ctx.ref}`,_template:"box",_captcha:"false",
      "Học phần":M.name,"Vị trí":ctx.kind+": "+ctx.ref,"Loại lỗi":type,"Mô tả":msg,"Người gửi":$("#rp-n").value.trim()||"(không ghi tên)","Nội dung đang xem":ctx.text||"","Trang":location.href,"Thời điểm":fmtWhen(Date.now())};
    const btn=$("#rp-s");btn.disabled=true;btn.textContent="Đang gửi…";$("#rp-err").textContent="";
    let ok=false;try{const r=await fetch(REPORT_URL,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(body)});const j=await r.json().catch(()=>({}));ok=r.ok&&String(j.success)==="true"}catch(err){ok=false}
    if(ok){lastSent=Date.now();dlg.querySelector("form").innerHTML='<h2>Đã gửi</h2><p class="ok">Cảm ơn bạn! Báo lỗi đã được gửi tới giảng viên để kiểm tra và sửa.</p><div class="acts"><button type="button" class="btn primary" id="rp-x2">Đóng</button></div>';$("#rp-x2").onclick=()=>dlg.close()}
    else{btn.disabled=false;btn.textContent="Gửi lại";
      const mail="mailto:"+REPORT_TO+"?subject="+encodeURIComponent(body._subject)+"&body="+encodeURIComponent(Object.entries(body).filter(([k])=>k[0]!=="_").map(([k,v])=>k+": "+v).join("\n"));
      $("#rp-err").innerHTML=`Chưa gửi được qua web. Bấm <a href="${mail}">gửi bằng email</a> (nội dung đã điền sẵn).`}}}
$("#pn-report-general").onclick=()=>report({kind:"Mục",ref:(VIEWS.find(v=>v[0]===view)||["","Chung"])[1],text:""});

/* ---------- Khởi động ---------- */
window.PNLStudyOpen=openStudy;
const hp0=(location.hash||"").slice(1).split(":");const h0=hp0[0];if(R[h0]&&hp0.length>1)openStudy(h0,+hp0[1]||0,decodeURIComponent(hp0[2]||""),decodeURIComponent(hp0[3]||""));else show(R[h0]?h0:store.get("tab","thithu"),true);
})();
