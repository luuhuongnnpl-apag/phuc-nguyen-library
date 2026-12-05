/* PHÚC NGUYÊN LIBRARY — BÀI GIẢNG (e-learning) trong mỗi học phần (30/11/2026)
   Mỗi chương một bài: slide (nhúng Canva, Google Slides, PDF Drive) + video (YouTube, Drive) + câu hỏi nhanh cuối bài
   rút ngẫu nhiên từ câu hỏi lý thuyết của chương (dữ liệu trang học phần + bản xuất bản Ngân hàng câu hỏi).
   Sinh viên học đủ thời gian tối thiểu mới mở câu hỏi nhanh; đạt ngưỡng = hoàn thành bài, được cộng điểm Kiểm tra thường xuyên
   (danh-gia/qt-apag.js kttxLoad đọc pnl_bg_kq). Chương không có câu hỏi: học đủ thời gian rồi bấm Hoàn thành bài.
   Firestore:
     pnl_bg/{hp}__{NN}     bài giảng chương: {hp,n,t,slide,video,note,pub,at}  — ai cũng đọc; quản trị, GV học phần ghi
     pnl_bg_cfg/{hp}       cài đặt: {soCau,dat,phut,diem,toiDa}                — ai cũng đọc; quản trị, GV học phần ghi
     pnl_bg_kq/{hp}__{mssv} tiến độ: {hp,mssv,hoTen,lop,ch:{N:{dat,tot,lan,ngay}},luc} — SV ghi của mình; quản trị, GV học phần đọc
   Đường dẫn: bg:<học phần> (danh sách bài), bg:<học phần>:<chương> (một bài). */
"use strict";
const BG={les:{},cfg:{},kq:{},q:{},adm:{},tick:null};
const BG_DEF={soCau:5,dat:80,phut:5,diem:0.25,toiDa:1};
const bgCfg=cid=>Object.assign({},BG_DEF,BG.cfg[cid]||{});
const bgSv=()=>{try{const x=JSON.parse(localStorage.getItem("pnl-lop-sv")||"null");return session&&session.sv&&x&&x.mssv?x:null}catch(e){return null}};
const bgNum=v=>String(Math.round(v*100)/100).replace(".",",");

/* ---------- Chuẩn hóa liên kết nhúng ---------- */
function bgEmbed(raw){let u=String(raw||"").trim();if(!u)return "";const m0=u.match(/src\s*=\s*["']([^"']+)["']/i);if(m0)u=m0[1];
  u=u.replace(/&amp;/g,"&");if(!/^https:\/\//i.test(u))return "";
  let m=u.match(/canva\.com\/design\/([A-Za-z0-9_-]+)(?:\/([A-Za-z0-9_-]+))?\/(?:view|edit|watch)/i);
  if(m)return "https://www.canva.com/design/"+m[1]+"/"+(m[2]?m[2]+"/":"")+"view?embed";
  m=u.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i);
  if(m)return "https://www.youtube-nocookie.com/embed/"+m[1]+"?rel=0";
  m=u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([A-Za-z0-9_-]+)/i);if(m)return "https://drive.google.com/file/d/"+m[1]+"/preview";
  m=u.match(/docs\.google\.com\/presentation\/d\/([A-Za-z0-9_-]+)/i);if(m)return "https://docs.google.com/presentation/d/"+m[1]+"/embed?start=false&loop=false";
  return u}
/* 01/12/2026: canva.link (link rút gọn) bị Canva chặn nhúng -> hiện nút mở thẻ mới thay khung trống */
/* 01/12/2026: NotebookLM cũng chặn nhúng (và đòi đăng nhập, chia sẻ sổ) -> nút mở thẻ mới */
const bgShort=u=>/^https:\/\/((www\.)?canva\.link|notebooklm\.google\.com)\//i.test(u||"");
const bgShortMsg=u=>/notebooklm/i.test(u||"")?"Link NotebookLM không nhúng được vào trang (NotebookLM chặn nhúng, sinh viên còn phải được chia sẻ sổ). Trong NotebookLM bấm ⋮ ở Video Overview → Tải xuống, đưa video lên YouTube (chế độ Không công khai) hoặc Drive (Bất kỳ ai có đường liên kết) rồi dán link đó vào đây.":"Link rút gọn canva.link không nhúng được vào trang. Mở link đó trong trình duyệt, sao chép địa chỉ đầy đủ trên thanh địa chỉ (bắt đầu bằng https://www.canva.com/design/…/view) rồi dán vào đây.";
const bgFrame=(src,title)=>bgShort(src)?`<div class="bg-media bg-open"><a class="b2 pri" href="${esc(src)}" target="_blank" rel="noopener">▶ Mở ${esc(title)} (thẻ mới)</a></div>`:src?`<div class="bg-media"><iframe src="${esc(src)}" title="${esc(title)}" loading="lazy" allow="fullscreen; autoplay; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`:"";

/* ---------- Nạp dữ liệu ---------- */
async function bgLoad(cid,force){if(BG.les[cid]&&!force)return;const fs=SH.fs;if(!fs){BG.les[cid]=BG.les[cid]||{};return}
  const [ls,cf]=await Promise.all([fs.collection("pnl_bg").where("hp","==",cid).get().then(s=>s.docs.map(d=>d.data())).catch(e=>{console.warn("pnl_bg",e&&e.code);return []}),
    fs.doc("pnl_bg_cfg/"+cid).get().then(d=>d.exists?d.data():{}).catch(()=>({}))]);
  BG.les[cid]={};ls.forEach(x=>{if(x&&x.n)BG.les[cid][x.n]=x});BG.cfg[cid]=cf||{};
  const sv=bgSv();if(sv&&!BG.kq[cid]){try{const d=await fs.doc("pnl_bg_kq/"+cid+"__"+sv.mssv).get();BG.kq[cid]=d.exists?d.data():{ch:{}}}catch(e){BG.kq[cid]={ch:{}}}}}
/* câu hỏi lý thuyết của học phần: dữ liệu trang (pn-data) + phần chênh của Ngân hàng câu hỏi (pnl_nh_pub) — chỉ câu không thuộc tình huống */
function bgQs(c){if(BG.q[c.id])return BG.q[c.id];
  return BG.q[c.id]=(async()=>{let q=[];
    if(c.src){try{const t=await (await fetch(c.src.split("#")[0],{cache:"no-store"})).text();const m=t.match(/<script id="pn-data" type="application\/json">([\s\S]*?)<\/script>/);if(m)q=(JSON.parse(m[1]).q||[])}catch(e){console.warn("Câu hỏi",e)}}
    try{const d=SH.fs&&await SH.fs.doc("pnl_nh_pub/"+c.id).get();const s=d&&d.exists&&d.data().data;if(s){const P=JSON.parse(s);const del=new Set((P.del||[]).map(String));
      q=q.filter(x=>!del.has(String(x.id)));(P.chg||[]).forEach(f=>{const i=q.findIndex(x=>String(x.id)===String(f.id));if(i>=0)q[i]=f;else q.push(f)});(P.q||[]).forEach(x=>q.push(x))}}catch(e){}
    return q.filter(x=>!x.cid&&Array.isArray(x.o)&&x.o.length>1&&x.a!=null)})()}
const bgDone=(cid,n)=>{const k=BG.kq[cid];return !!(k&&k.ch&&k.ch[n]&&k.ch[n].dat)};
function bgBonus(cid){const cf=bgCfg(cid);const k=BG.kq[cid];const n=k&&k.ch?Object.values(k.ch).filter(x=>x&&x.dat).length:0;return {n,v:Math.min(+cf.toiDa||0,n*(+cf.diem||0))}}

/* ---------- Thời gian học (đếm khi trang bài giảng đang mở và đang hiển thị) ---------- */
const bgTKey=(cid,n)=>{const sv=bgSv();return "pnl-bg-t:"+(sv?sv.mssv:"_")+":"+cid+":"+n};
const bgTGet=(cid,n)=>+(localStorage.getItem(bgTKey(cid,n))||0);
function bgTimer(cid,n){clearInterval(BG.tick);BG.tick=setInterval(()=>{if(cur!=="bg:"+cid+":"+n){clearInterval(BG.tick);return}if(document.hidden)return;
  const s=bgTGet(cid,n)+1;try{localStorage.setItem(bgTKey(cid,n),s)}catch(e){}bgTimeUI(cid,n)},1000)}
function bgTimeUI(cid,n){const el=document.querySelector("[data-bgtime]");if(!el)return;const need=Math.round((+bgCfg(cid).phut||0)*60),s=bgTGet(cid,n);
  const mm=x=>Math.floor(x/60)+" phút "+String(x%60).padStart(2,"0")+" giây";
  if(s>=need){el.innerHTML=`Đã học <b>${mm(s)}</b> — đủ thời gian tối thiểu.`;const b=document.querySelector("[data-bgstart]");if(b&&b.disabled){b.disabled=false;b.title=""}}
  else el.innerHTML=`Đã học <b>${mm(s)}</b> / tối thiểu ${mm(need)}. Câu hỏi nhanh mở khi đủ thời gian.`}

/* ---------- Trang danh sách bài ---------- */
function bgChapters(c){return shChaptersOf(c).map(x=>{const l=(BG.les[c.id]||{})[x.n];return {n:x.n,t:(l&&l.t)||x.t,l}}).concat(Object.values(BG.les[c.id]||{}).filter(l=>!shChaptersOf(c).some(x=>x.n===l.n)).map(l=>({n:l.n,t:l.t,l}))).sort((a,b)=>a.n-b.n)}
const bgHas=l=>!!(l&&(l.slide||l.video));
function bgListHTML(c){const adm=shEdit(c.id),cf=bgCfg(c.id),sv=bgSv();const chs=bgChapters(c);const vis=chs.filter(x=>bgHas(x.l)&&(x.l.pub||adm));
  const loading=!BG.les[c.id];
  const bon=bgBonus(c.id),tot=chs.filter(x=>bgHas(x.l)&&x.l.pub).length;
  const head=sv?`<div class="bg-sum"><div><b>Tiến độ của bạn:</b> hoàn thành ${bon.n}/${tot} bài · cộng <b>+${bgNum(bon.v)}</b> điểm Kiểm tra thường xuyên (mỗi bài +${bgNum(cf.diem)}, tối đa +${bgNum(cf.toiDa)}).</div><div class="bg-bar"><span style="width:${tot?Math.round(100*Math.min(bon.n,tot)/tot):0}%"></span></div></div>`
    :!adm?`<p class="note2">Đăng nhập tài khoản lớp để được ghi tiến độ học và cộng điểm.</p>`:"";
  const how=`<p class="muted" style="margin:0 0 12px">Mỗi bài: xem slide, video bài giảng (tối thiểu ${bgNum(cf.phut)} phút) → làm ${cf.soCau} câu hỏi nhanh, đúng từ ${cf.dat}% là hoàn thành bài. Làm lại được nhiều lần.</p>`;
  const cards=vis.map(x=>{const d=bgDone(c.id,x.n),k=BG.kq[c.id]&&BG.kq[c.id].ch&&BG.kq[c.id].ch[x.n];
    return `<button type="button" class="card bg-card${d?" done":""}" data-go="bg:${esc(c.id)}:${x.n}" style="--c1:${d?"#1b6e3a":"#8e2c3f"};--c2:${d?"#3f9a62":"#c4566a"}"><span class="cv">${shSvg("play")}</span><span class="badge">${x.n}</span><span class="nm">Chương ${x.n}. ${esc(x.t)}<small>${x.l.pub?"":"Nháp — sinh viên chưa thấy · "}${[x.l.slide?"Slide":"",x.l.video?"Video":""].filter(Boolean).join(" + ")}${sv?(d?" · ✓ Hoàn thành":k?" · Đã làm "+k.lan+" lần, cao nhất "+k.tot+"%":" · Chưa học"):""}</small></span></button>`}).join("");
  const empty=loading?`<p class="empty">Đang tải…</p>`:`<p class="empty">Giảng viên chưa đưa bài giảng của học phần này.${adm?" Bấm Soạn ở bảng dưới để thêm slide, video cho từng chương.":""}</p>`;
  return `<section class="box"><h2 class="box-title">Bài giảng — e-learning</h2>${head}${how}${vis.length?`<div class="cards tasks">${cards}</div>`:empty}</section>${adm?bgAdminHTML(c,chs):""}`}

/* ---------- Quản trị (quản trị, giảng viên học phần) ---------- */
function bgAdminHTML(c,chs){const cf=bgCfg(c.id);
  return `<section class="box"><h2 class="box-title">Quản trị bài giảng<small>· chỉ quản trị, giảng viên học phần thấy</small></h2>
    <div class="grp-title">Cài đặt học phần</div>
    <div class="bg-cfg"><label class="fld2"><span>Số câu hỏi nhanh mỗi bài</span><input type="number" min="1" max="30" data-cf="soCau" value="${cf.soCau}"></label>
      <label class="fld2"><span>Ngưỡng đạt (%)</span><input type="number" min="10" max="100" data-cf="dat" value="${cf.dat}"></label>
      <label class="fld2"><span>Thời gian học tối thiểu (phút)</span><input type="number" min="0" max="120" step="0.5" data-cf="phut" value="${cf.phut}"></label>
      <label class="fld2"><span>Điểm cộng mỗi bài hoàn thành</span><input type="number" min="0" max="2" step="0.05" data-cf="diem" value="${cf.diem}"></label>
      <label class="fld2"><span>Cộng tối đa vào KTTX</span><input type="number" min="0" max="5" step="0.25" data-cf="toiDa" value="${cf.toiDa}"></label>
      <div class="fld2"><span>&nbsp;</span><button type="button" class="b2 pri" data-bgcfg="${esc(c.id)}">Lưu cài đặt</button></div></div>
    <p class="muted" data-bgcfgmsg style="margin:4px 0 14px">Điểm cộng vào <b>Kiểm tra thường xuyên</b> của mọi lớp học học phần này (tối đa 10), tính khi mở Bảng điểm.</p>
    <div class="grp-title">Bài giảng theo chương</div>
    ${chs.length?`<div class="dtbl"><table><thead><tr><th style="width:96px">Chương</th><th>Tên bài</th><th>Nội dung</th><th>Trạng thái</th><th></th></tr></thead><tbody>${chs.map(x=>`<tr><td><b>Chương ${x.n}</b></td><td>${esc(x.t)}</td>
      <td>${x.l?[x.l.slide?"Slide":"",x.l.video?"Video":""].filter(Boolean).join(" + ")||"—":"—"}</td><td>${!bgHas(x.l)?'<span class="muted">Chưa soạn</span>':x.l.pub?'<span class="muted" style="color:#1b6e3a">Công bố</span>':'<span class="muted" style="color:#8a5a00">Nháp</span>'}</td>
      <td class="act" style="text-align:right;white-space:nowrap">${bgHas(x.l)?`<button type="button" class="b2 sm" data-go="bg:${esc(c.id)}:${x.n}">Xem</button> `:""}<button type="button" class="b2 sm${bgHas(x.l)?"":" pri"}" data-bged="${esc(c.id)}|${x.n}">${bgHas(x.l)?"Sửa":"Soạn"}</button></td></tr>`).join("")}</tbody></table></div>`
      :`<p class="empty">${c.dyn?"Học phần chưa có danh sách chương.":"Đang tải danh sách chương…"}</p>`}
    <button type="button" class="b2 sm" data-bged="${esc(c.id)}|0" style="margin-top:8px">＋ Thêm bài ngoài danh sách chương</button>
    <div class="grp-title" style="margin-top:18px">Tiến độ sinh viên</div>
    <div data-bgprog="${esc(c.id)}">${BG.adm[c.id]?bgProgHTML(c):`<button type="button" class="b2" data-bgprogload="${esc(c.id)}">Xem tiến độ sinh viên</button>`}</div></section>`}
function bgProgHTML(c){const rows=BG.adm[c.id]||[],cf=bgCfg(c.id);if(!rows.length)return `<p class="empty">Chưa có sinh viên nào làm câu hỏi nhanh.</p>`;
  return `<div class="dtbl"><table><thead><tr><th>Mã SV</th><th>Họ tên</th><th>Lớp</th><th>Bài hoàn thành</th><th>Cộng KTTX</th><th>Lần gần nhất</th></tr></thead><tbody>${rows.map(r=>{const ch=r.ch||{};const ok=Object.keys(ch).filter(k=>ch[k]&&ch[k].dat).map(Number).sort((a,b)=>a-b);
    const t=r.luc&&r.luc.toDate?r.luc.toDate():null;return `<tr><td>${esc(r.mssv)}</td><td>${esc(r.hoTen||"")}</td><td>${esc((r.lop||[]).join(", "))}</td><td>${ok.length?ok.map(n=>"C"+n).join(", "):"—"}${Object.keys(ch).length>ok.length?`<br><span class="muted">đang làm: ${Object.keys(ch).filter(k=>!ch[k].dat).map(k=>"C"+k+" ("+ch[k].tot+"%)").join(", ")}</span>`:""}</td>
      <td><b>+${bgNum(Math.min(+cf.toiDa,ok.length*+cf.diem))}</b></td><td style="white-space:nowrap">${t?t.toLocaleString("vi-VN"):""}</td></tr>`}).join("")}</tbody></table></div>`}
function bgEditDlg(cid,n){const c=course(cid);if(!c||!shEdit(cid))return;const chs=bgChapters(c);const x=chs.find(y=>y.n===n)||{n:0,t:""};const l=x.l||{};
  const d=shDlg(n?"Bài giảng Chương "+n:"Thêm bài giảng",`
    <div class="row2"><label class="fld2"><span>Số chương</span><input type="number" min="1" max="60" data-f="n" value="${n||""}" ${n?"readonly":""}></label>
      <label class="fld2"><span>Tên bài</span><input data-f="t" maxlength="200" value="${esc(l.t||x.t||"")}"></label></div>
    <label class="fld2"><span>Slide — liên kết Canva (Chia sẻ → Xem công khai / Nhúng), Google Slides hoặc PDF trên Drive</span><input data-f="slide" value="${esc(l.slideRaw||l.slide||"")}" placeholder="https://www.canva.com/design/…/view"></label>
    <label class="fld2"><span>Video bài giảng — YouTube (Không công khai) hoặc video trên Drive (không bắt buộc)</span><input data-f="video" value="${esc(l.videoRaw||l.video||"")}" placeholder="https://youtu.be/…"></label>
    <label class="fld2"><span>Ghi chú cho sinh viên (không bắt buộc)</span><textarea data-f="note" rows="3" maxlength="1500">${esc(l.note||"")}</textarea></label>
    ${PnlCanCu.form(l.review||{})}
    <label class="chk2"><input type="checkbox" data-f="pub" ${l.pub===true?"checked":""}> Công bố cho sinh viên</label>
    <p class="note2">Canva: mở thiết kế → <b>Chia sẻ</b> → <b>Xem công khai</b> (hoặc <b>Nhúng</b>) → sao chép liên kết dán vào đây. Ai có liên kết này đều xem được slide; trên PNL chỉ tài khoản lớp mới thấy bài. Video trên Drive phải mở chế độ ai có liên kết được xem.</p>
    <p class="err2" data-err role="alert"></p><div data-prev></div>`,
    `${bgHas(l)?'<button type="button" class="b2 danger" data-del>Xóa bài</button>':""}<span class="sp"></span><button type="button" class="b2" data-prevbtn>Xem thử slide</button><button type="button" class="b2" data-x>Hủy</button><button type="button" class="b2 pri" data-save>Lưu</button>`,true);
  const q=s=>d.querySelector(s),err=t=>q("[data-err]").textContent=t||"";
  PnlCanCu.bind(d);
  q("[data-prevbtn]").onclick=()=>{const s=bgEmbed(q("[data-f=slide]").value)||bgEmbed(q("[data-f=video]").value);err(s?"":"Chưa nhận ra liên kết (cần bắt đầu bằng https://).");q("[data-prev]").innerHTML=bgFrame(s,"Xem thử")};
  q("[data-save]").onclick=async()=>{const nn=+q("[data-f=n]").value,t=q("[data-f=t]").value.trim(),sr=q("[data-f=slide]").value.trim(),vr=q("[data-f=video]").value.trim();
    if(!(nn>=1&&nn<=60))return err("Nhập số chương (1–60).");if(!t)return err("Nhập tên bài.");
    const slide=bgEmbed(sr),video=bgEmbed(vr);if(sr&&!slide)return err("Liên kết slide chưa đúng (phải bắt đầu bằng https://).");if(vr&&!video)return err("Liên kết video chưa đúng (phải bắt đầu bằng https://).");
    if(!slide&&!video)return err("Cần ít nhất slide hoặc video.");
    if(bgShort(slide)||bgShort(video))return err(bgShortMsg(bgShort(slide)?slide:video));if(/canva\.com\/design\/[^/]+\/[^/]+\/edit/i.test(sr))return err("Đây là liên kết CHỈNH SỬA của Canva. Lấy liên kết Xem công khai (Chia sẻ → Xem công khai) để sinh viên xem được.");
    if(!n&&(BG.les[cid]||{})[nn]&&!confirm("Chương "+nn+" đã có bài giảng — thay bằng bài này?"))return;
    const review=PnlCanCu.read(d),pub=q("[data-f=pub]").checked;
    if(pub&&!PnlCanCu.valid(review))return err(PnlCanCu.error(review));
    const o={hp:cid,n:nn,t,slide,video,slideRaw:sr,videoRaw:vr,note:q("[data-f=note]").value.trim(),pub,review,at:shNow()};
    q("[data-save]").disabled=true;try{await SH.fs.doc("pnl_bg/"+shChId(cid,nn)).set(o);(BG.les[cid]=BG.les[cid]||{})[nn]=o;d.close();shToast("Đã lưu bài giảng Chương "+nn+".");shRerender()}
    catch(ex){err("Chưa lưu được: "+shErrMsg(ex)+(ex&&ex.code==="permission-denied"?" Nếu đã đăng nhập quản trị: vào Quản trị, bấm Cập nhật ngay (quy tắc máy chủ mới) rồi lưu lại.":""));q("[data-save]").disabled=false}};
  const del=q("[data-del]");if(del)shArm(del,"Bấm lần nữa để xóa",async()=>{await SH.fs.doc("pnl_bg/"+shChId(cid,n)).delete();delete (BG.les[cid]||{})[n];d.close();shToast("Đã xóa bài giảng Chương "+n+".");shRerender()})}

/* ---------- Trang một bài ---------- */
function bgLessonHTML(c,n){const l=(BG.les[c.id]||{})[n],adm=shEdit(c.id),sv=bgSv(),cf=bgCfg(c.id);
  if(!BG.les[c.id])return `<section class="box"><p class="empty">Đang tải…</p></section>`;
  if(!bgHas(l)||(!l.pub&&!adm))return `<section class="box"><p class="empty">Chương ${n} chưa có bài giảng.</p><div class="page-tools"><button type="button" data-go="bg:${esc(c.id)}">← Danh sách bài giảng</button></div></section>`;
  const vis=bgChapters(c).filter(x=>bgHas(x.l)&&(x.l.pub||adm)),i=vis.findIndex(x=>x.n===n),pv=vis[i-1],nx=vis[i+1];const done=bgDone(c.id,n);
  return `<section class="box"><h2 class="box-title">Chương ${n}. ${esc(l.t)}${done?'<small style="color:#1b6e3a">· ✓ Đã hoàn thành</small>':""}${l.pub?"":"<small>· Nháp</small>"}<span class="sp"></span>${adm?`<button type="button" class="b2 sm" data-bged="${esc(c.id)}|${n}">✎ Sửa bài</button>`:""}</h2>
    ${adm&&(bgShort(l.slide)||bgShort(l.video))?`<p class="err2" style="margin:0 0 10px">${esc(bgShortMsg(bgShort(l.slide)?l.slide:l.video))} Hiện sinh viên chỉ mở được ở thẻ mới.</p>`:""}${l.note?`<p class="note2" style="margin-bottom:12px">${esc(l.note).replace(/\n/g,"<br>")}</p>`:""}
    ${l.slide&&l.video?`<div class="seg2 bg-seg"><button type="button" class="on" data-bgv="slide">Slide bài giảng</button><button type="button" data-bgv="video">Video bài giảng</button></div>`:""}
    <div data-bgpane="slide"${l.slide?"":" hidden"}>${bgFrame(l.slide,"Slide Chương "+n)}</div><div data-bgpane="video"${l.slide?" hidden":""}>${bgFrame(l.video,"Video Chương "+n)}</div>
    <p class="muted" style="margin:6px 0 0">Slide không hiện? <a href="${esc(l.slide||l.video)}" target="_blank" rel="noopener">Mở trong thẻ mới ↗</a></p></section>
    <section class="box"><h2 class="box-title">Câu hỏi nhanh cuối bài</h2>
      ${sv?`<p class="muted" data-bgtime style="margin:0 0 10px"></p>`:adm?`<p class="muted" style="margin:0 0 10px">Quản trị, giảng viên làm thử — kết quả không ghi.</p>`:`<p class="note2" style="margin-bottom:10px">Đăng nhập tài khoản lớp để được ghi kết quả.</p>`}
      <div data-bgquiz><button type="button" class="b2 pri" data-bgstart ${sv&&bgTGet(c.id,n)<(+cf.phut||0)*60?"disabled":""}>Làm ${cf.soCau} câu hỏi nhanh</button>
      <span class="muted" style="margin-left:8px">Đúng từ ${cf.dat}% là hoàn thành bài${sv?" (+"+bgNum(cf.diem)+" điểm KTTX)":""}.</span></div></section>
    <div class="page-tools">${pv?`<button type="button" data-go="bg:${esc(c.id)}:${pv.n}">← Chương ${pv.n}</button>`:""}<button type="button" data-go="bg:${esc(c.id)}">Danh sách bài giảng</button>${nx?`<button type="button" class="hl" data-go="bg:${esc(c.id)}:${nx.n}">Chương ${nx.n} →</button>`:""}</div>`}
function bgShuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
async function bgQuiz(c,n,box){const cf=bgCfg(c.id);box.innerHTML='<p class="muted">Đang lấy câu hỏi…</p>';
  const all=(await bgQs(c)).filter(x=>+x.g===+n);
  if(!all.length){box.innerHTML=`<p class="muted">Chương này chưa có câu hỏi lý thuyết. Học đủ thời gian rồi bấm Hoàn thành bài.</p><button type="button" class="b2 pri" data-bgfin>Hoàn thành bài</button>`;
    box.querySelector("[data-bgfin]").onclick=()=>bgSave(c,n,100,0,0,box);return}
  const qs=bgShuffle(all).slice(0,Math.max(1,+cf.soCau||5));
  box.innerHTML=`<ol class="bg-qs">${qs.map((q,i)=>`<li data-qi="${i}"><p class="bg-q">${esc(q.q)}</p>${q.o.map((o,k)=>`<label class="bg-o"><input type="radio" name="bgq${i}" value="${k}"> <b>${"ABCDEFGH"[k]}.</b> ${esc(o)}</label>`).join("")}<div class="bg-ex" hidden></div></li>`).join("")}</ol>
    <p class="err2" data-bgerr role="alert"></p><button type="button" class="b2 pri" data-bgsub>Nộp bài</button>`;
  box.querySelector("[data-bgsub]").onclick=()=>{const ans=qs.map((q,i)=>{const r=box.querySelector(`input[name=bgq${i}]:checked`);return r?+r.value:null});
    if(ans.some(a=>a==null)&&!confirm("Còn câu chưa chọn — vẫn nộp?"))return;
    let ok=0;qs.forEach((q,i)=>{const li=box.querySelector(`[data-qi="${i}"]`),good=ans[i]===+q.a;if(good)ok++;li.classList.add(good?"ok":"bad");li.querySelectorAll("input").forEach(x=>{x.disabled=true;const v=+x.value;if(v===+q.a)x.parentNode.classList.add("right");else if(v===ans[i])x.parentNode.classList.add("wrong")});
      const ex=li.querySelector(".bg-ex");ex.hidden=false;ex.innerHTML=`<b>${good?"Đúng":"Chưa đúng"}</b> — đáp án ${"ABCDEFGH"[+q.a]}.${q.b?` <i>Căn cứ: ${esc(q.b)}.</i>`:""}${q.e?"<br>"+esc(q.e):""}`});
    const pct=Math.round(100*ok/qs.length);box.querySelector("[data-bgsub]").remove();bgSave(c,n,pct,ok,qs.length,box)}}
async function bgSave(c,n,pct,ok,tot,box){const cf=bgCfg(c.id),dat=pct>=+cf.dat,sv=bgSv();
  const res=document.createElement("div");res.className="bg-res "+(dat?"ok":"bad");
  res.innerHTML=(tot?`Kết quả: <b>${ok}/${tot}</b> câu (${pct}%). `:"")+(dat?"<b>Đạt — hoàn thành bài.</b>":`Chưa đạt ${cf.dat}%. Xem lại slide, video rồi làm lại.`)+` <button type="button" class="b2 sm" data-bgagain>Làm lại câu hỏi khác</button>`;
  box.appendChild(res);res.querySelector("[data-bgagain]").onclick=()=>bgQuiz(c,n,box);res.scrollIntoView({behavior:"smooth",block:"nearest"});
  if(!sv)return;const u=fbAuth&&fbAuth.currentUser;if(!u||u.uid!==sv.uid){res.insertAdjacentHTML("beforeend",'<br><span class="err2">Phiên đăng nhập đã hết — đăng nhập lại để ghi kết quả.</span>');return}
  const K=BG.kq[c.id]=BG.kq[c.id]||{ch:{}};K.ch=K.ch||{};const p=K.ch[n]||{};
  const x={dat:!!(p.dat||dat),tot:Math.max(+p.tot||0,pct),lan:(+p.lan||0)+1,ngay:p.ngay||(dat?new Date().toISOString().slice(0,10):"")};
  try{await SH.fs.doc("pnl_bg_kq/"+c.id+"__"+sv.mssv).set({hp:c.id,mssv:sv.mssv,hoTen:sv.hoTen||"",lop:(sv.lop||[]).slice(0,10).map(String),ch:{[n]:x},luc:firebase.firestore.FieldValue.serverTimestamp()},{merge:true});
    K.ch[n]=x;window.PNK&&PNK.log("bai-giang",{hp:c.id,nd:"Chương "+n+(tot?": "+ok+"/"+tot+" câu":"")+(dat?" — đạt":""),diem:pct});
    if(dat&&!p.dat){const b=bgBonus(c.id);res.insertAdjacentHTML("beforeend",`<br>Đã ghi: hoàn thành ${b.n} bài, cộng +${bgNum(b.v)} điểm Kiểm tra thường xuyên.`)}}
  catch(ex){console.warn("pnl_bg_kq",ex);res.insertAdjacentHTML("beforeend",'<br><span class="err2">Chưa ghi được kết quả lên máy chủ. Báo giảng viên.</span>')}}

/* ---------- Định tuyến, gắn sự kiện ---------- */
function bgRoute(id,m){const p=id.split(":"),cid=p[1],n=+p[2]||0,c=course(cid);if(!c){route("home");return true}
  const draw=()=>{if(cur!==id)return;m.innerHTML=shCourseHead(cid,"baigiang",n?"Chương "+n:"")+(n?bgLessonHTML(c,n):bgListHTML(c));shBindPage(m);bgBind(m,c,n);if(n&&BG.les[cid])bgTimer(cid,n)};
  draw();if(!SH.fs){const t=setInterval(()=>{if(cur!==id){clearInterval(t);return}if(SH.fs){clearInterval(t);bgLoad(cid).then(draw)}},300)}else bgLoad(cid).then(draw);
  if(!c.dyn&&c.src&&!(SH.ghc[cid]&&SH.ghc[cid].done))shGhLoad(c).then(draw);return true}
function bgBind(m,c,n){
  m.querySelectorAll("[data-bged]").forEach(b=>b.onclick=()=>{const [cid,k]=b.dataset.bged.split("|");bgEditDlg(cid,+k)});
  m.querySelectorAll("[data-bgv]").forEach(b=>b.onclick=()=>{m.querySelectorAll("[data-bgv]").forEach(x=>x.classList.toggle("on",x===b));m.querySelectorAll("[data-bgpane]").forEach(x=>x.hidden=x.dataset.bgpane!==b.dataset.bgv)});
  const st=m.querySelector("[data-bgstart]");if(st)st.onclick=()=>bgQuiz(c,n,m.querySelector("[data-bgquiz]"));if(n)bgTimeUI(c.id,n);
  m.querySelectorAll("[data-bgcfg]").forEach(b=>b.onclick=async()=>{const o={};m.querySelectorAll("[data-cf]").forEach(i=>{const v=+i.value;if(!isNaN(v)&&i.value!=="")o[i.dataset.cf]=v});
    if(o.soCau)o.soCau=Math.max(1,Math.round(o.soCau));const msg=m.querySelector("[data-bgcfgmsg]");
    try{await SH.fs.doc("pnl_bg_cfg/"+c.id).set(o,{merge:true});BG.cfg[c.id]=Object.assign(BG.cfg[c.id]||{},o);shToast("Đã lưu cài đặt bài giảng.");shRerender()}catch(ex){msg.textContent="Chưa lưu được: "+shErrMsg(ex)}});
  m.querySelectorAll("[data-bgprogload]").forEach(b=>b.onclick=async()=>{b.disabled=true;try{const s=await SH.fs.collection("pnl_bg_kq").where("hp","==",c.id).get();
      BG.adm[c.id]=s.docs.map(d=>d.data()).sort((a,b)=>String(a.mssv).localeCompare(String(b.mssv)));m.querySelector("[data-bgprog]").innerHTML=bgProgHTML(c)}
    catch(ex){b.disabled=false;shToast("Chưa đọc được tiến độ: "+shErrMsg(ex))}})}
