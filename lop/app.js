"use strict";
/* PHÚC NGUYÊN LIBRARY — Không gian quản trị (lop/) — khung Azota, 17/11/2026
   Một màn đăng nhập chung: sinh viên ID + mật khẩu (mật khẩu chung của lớp do giảng viên đặt), giảng viên/quản trị Google.
   Dữ liệu Firestore:
     pnl_dg_lop/{mã}   lớp (dùng chung với Kiểm tra định kỳ) + nhom, luuTru, diemKhoa, ghiChu
     pnl_dg_ds/{mã}    danh sách lớp {rows, matKhau} — chỉ quản trị đọc
     pnl_dg_sv/{mã}__{mssv}  tên sinh viên cho Kiểm tra định kỳ
     pnl_tk/{mssv}     tài khoản sinh viên {hoTen, lop[], pw (băm), pwDefault} — quản trị ghi; sinh viên chỉ đổi pw của mình
     pnl_phien/{uid}   phiên đăng nhập sinh viên: tạo được khi băm mật khẩu gửi lên khớp pnl_tk (quy tắc đối chiếu, không ai đọc được băm)
     pnl_gv/{id}       tài khoản giảng viên {ten, email, pw (băm), pwDefault, lop[], hp[], khoa} — quản trị ghi (27/11/2026)
     pnl_phien_gv/{uid} phiên đăng nhập giảng viên (như pnl_phien); pnl_gv_ma/{id} mã cấp ban đầu (chỉ quản trị)
     pnl_gopy/{uid} góp ý. 27/11/2026: bỏ mã lớp ôn tập — mọi người vào học phần bằng tài khoản. */
const FB_CFG={apiKey:"AIzaSyCIYY-dzhJ4rUYsXvBQivIxcziUC3hR1-U",authDomain:"phuc-nguyen-library.firebaseapp.com",projectId:"phuc-nguyen-library",storageBucket:"phuc-nguyen-library.firebasestorage.app",messagingSenderId:"842652271567",appId:"1:842652271567:web:23b95b5c4d6061497988ba"};
const FB_ADMIN_UID="smoIpuX7qseqTeu9nToc9RYigku1";
const FB_ADMIN_EMAILS=["luuhuong.nnpl@gmail.com"];
const ADMIN_NAME="Lưu Hương NNPL";
const fbIsAdmin=u=>!!u&&!u.isAnonymous&&(u.uid===FB_ADMIN_UID||(!!u.email&&u.emailVerified!==false&&FB_ADMIN_EMAILS.includes(u.email.toLowerCase())));
const SV_KEY="pnl-lop-sv";          /* phiên sinh viên trên máy này */
const GV_KEY="pnl-lop-gv";          /* phiên giảng viên trên máy này (27/11/2026) */
const HOME_KEY="pnlib-ma-lop";      /* phiên mã lớp của trang chủ: cấp cho sinh viên đã đăng nhập để mở học phần */
const COURSES_URL="../assets/pnl-courses.json";
const HOME="../index.html",DG="../danh-gia/";

/* ============ tiện ích ============ */
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const strip=s=>String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/đ/g,"d").replace(/Đ/g,"D").toLowerCase();
const normId=s=>String(s||"").trim().toUpperCase().replace(/\s+/g,"");
const normMa=s=>String(s||"").trim().toUpperCase().replace(/[^A-Z0-9._-]/g,"");
const initials=n=>{const p=String(n||"").trim().split(/\s+/);return p.length>1?(p[p.length-2][0]+p[p.length-1][0]).toUpperCase():(p[0]||"?").slice(0,2).toUpperCase()};
const AVC=["#1d5677","#6fa8d6","#6a3fa0","#c0392b","#2e7d6b","#e08a3c","#4a5d8a","#8e2c3f"];
const avc=s=>AVC[[...String(s)].reduce((a,c)=>a+c.charCodeAt(0),0)%AVC.length];
async function sha(t){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(t));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}
const pwHash=(mssv,pw)=>sha("PNL-SV|"+normId(mssv)+"|"+String(pw));
/* Giảng viên (27/11/2026): ID = tên viết liền không dấu (chữ thường, số, . _ -), mật khẩu = mã quản trị cấp */
const normGv=s=>strip(s).replace(/[^a-z0-9._-]/g,"");
const gvHash=(id,pw)=>sha("PNL-GV|"+normGv(id)+"|"+String(pw));
const laSvId=id=>/^[0-9A-Z]{4,16}$/.test(normId(id))&&/\d/.test(id);
function toast(t,ms){const el=$("#toast");el.textContent=t;el.classList.remove("hidden");clearTimeout(toast._t);toast._t=setTimeout(()=>el.classList.add("hidden"),ms||3400)}
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const errMsg=x=>x&&x.code==="permission-denied"?"chưa có quyền ghi (đăng nhập Google quản trị, hoặc quy tắc Firestore chưa cập nhật).":(x&&x.message)||String(x);
const fmtD=d=>{if(!d)return"";const t=d.toDate?d.toDate():new Date(d);return isNaN(t)?"":t.toLocaleDateString("vi-VN")};
const todayISO=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const fmtISO=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||"")?s.slice(8,10)+"/"+s.slice(5,7)+"/"+s.slice(0,4):(s||"");
const P='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
const I={
  hist:P+'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/></svg>',
  home:P+'<path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z"/></svg>',
  lop:P+'<path d="M12 3 2 8l10 5 10-5-10-5Z"/><path d="M2 13l10 5 10-5"/></svg>',
  hp:P+'<path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4Z"/><path d="M20 4h-6a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h7Z"/></svg>',
  de:P+'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/></svg>',
  users:P+'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.5"/><path d="M15 20a5 5 0 0 1 6.5-4.8"/></svg>',
  user:P+'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
  cog:P+'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/></svg>',
  qr:P+'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3M21 21h-3v-3"/></svg>',
  task:P+'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
  exam:P+'<path d="M9 3h6l1 3h3v15H5V6h3Z"/><path d="m9 13 2 2 4-4"/></svg>',
  grade:P+'<path d="M4 5h16v14H4Z"/><path d="M4 10h16M9 10v9M14 10v9"/></svg>',
  key:P+'<circle cx="8" cy="14" r="4"/><path d="M11 11 20 2M16 6l2 2M13 9l2 2"/></svg>',
  code:P+'<path d="M4 4h16v6H4ZM4 14h16v6H4Z"/><path d="M8 7h.01M8 17h.01"/></svg>',
  bank:P+'<path d="M3 21h18M5 21V8l7-5 7 5v13"/><path d="M9 21v-6h6v6"/></svg>',
  folder:P+'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/></svg>',
  map:P+'<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/></svg>',
  plus:P+'<path d="M12 5v14M5 12h14"/></svg>',
  search:P+'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
  go:P+'<path d="M3 12h18M13 6l6 6-6 6"/></svg>',
  back:P+'<path d="m15 5-7 7 7 7"/></svg>',
  down:P+'<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/></svg>',
  up:P+'<path d="M12 3v12M7 8l5-5 5 5M4 21h16"/></svg>',
  chart:P+'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  edit:P+'<path d="M4 20h4l10-10-4-4L4 16Z"/></svg>',
  del:P+'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
  chev:P+'<path d="m6 9 6 6 6-6"/></svg>',
  news:P+'<path d="M4 5h16v11H8l-4 4Z"/></svg>',
  out:P+'<path d="M15 4h4v16h-4M10 17l5-5-5-5M15 12H3"/></svg>',
  xls:P+'<path d="M4 4h16v16H4Z"/><path d="M8 12h8M12 8v8"/></svg>',
  eye:P+'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>',
  chat:P+'<path d="M4 5h16v11H8l-4 4Z"/><path d="M8 9h8M8 12h5"/></svg>',
  save:P+'<path d="M5 3h11l3 3v15H5Z"/><path d="M8 3v5h7V3M8 21v-7h8v7"/></svg>'
};

/* ============ trạng thái ============ */
const S={dg:[],fs:null,auth:null,user:null,admin:false,sv:null,gv:null,courses:[],hp:{},lop:[],ds:{},pwLop:{},acc:{},ma:null,loaded:false,open:{},q:"",pre:{}};
/* quyền: quản trị (Google) thấy tất cả; giảng viên chỉ lớp S.gv.lop và học phần S.gv.hp */
const staff=()=>S.admin||!!S.gv;
const gvLop=ma=>S.admin||(!!S.gv&&(S.gv.lop||[]).includes(ma));
const gvHp=hp=>S.admin||(!!S.gv&&(S.gv.hp||[]).includes(hp));
const LIB={xlsx:["https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js","https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js"]};
function lib(name){if(window.XLSX)return Promise.resolve(window.XLSX);return new Promise((ok,no)=>{let i=0;const next=()=>{if(i>=LIB[name].length)return no(new Error("Không tải được thư viện đọc Excel"));const s=document.createElement("script");s.src=LIB[name][i++];s.onload=()=>ok(window.XLSX);s.onerror=next;document.head.appendChild(s)};next()})}
const FV=()=>firebase.firestore.FieldValue;

/* ============ dữ liệu ============ */
async function loadCourses(){try{S.courses=await (await fetch(COURSES_URL,{cache:"no-store"})).json()}catch(e){S.courses=[];toast("Chưa tải được danh mục học phần. Hãy tải lại trang.")}}
async function loadHp(){
  try{
    const hp=S.fs.collection("pnl_hp");
    const data=await (S.admin?hp:hp.where("pub","==",true)).get();
    for(const d of data.docs){
      const h=S.hp[d.id]={...d.data(),id:d.id},c=S.courses.find(c=>c.id===d.id);
      if(c){if(h.name)c.name=h.name;if(h.c)c.c=h.c}
      else S.courses.push({id:d.id,name:h.name||d.id,c:h.c||"#1d5677",src:h.src||"",st:h.status||h.st||"",fb:true});
    }
  }catch(e){if(S.admin)toast("Chưa tải đủ học phần bổ sung. Hãy tải lại trang.")}
}
/* 11/12/2026: HỌC KỲ — danh sách học kỳ do quản trị tự thêm, lưu pnl_meta/hocKy {ds:[tên], hienTai}. Lớp thuộc học kỳ qua trường nhom/namHoc (như trước). */
const HK={ds:[],hienTai:"",chon:null};
const hkMacDinh=()=>{const y=new Date();const yh=(y.getMonth()>=7?y.getFullYear():y.getFullYear()-1);return "HK"+(y.getMonth()>=7||y.getMonth()<1?"1":"2")+" "+yh+"–"+(yh+1)};
const hkSort=a=>a.slice().sort((x,y)=>{const k=t=>{const m=String(t).match(/(\d{4})\D+(\d{4})/),h=String(t).match(/HK\s*(\d)/i);return (m?+m[1]:0)*10+(h?+h[1]:0)};return k(y)-k(x)||String(y).localeCompare(String(x),"vi")});
async function loadHk(){try{const d=(await S.fs.doc("pnl_meta/hocKy").get()).data()||{};HK.ds=Array.isArray(d.ds)?d.ds:[];HK.hienTai=d.hienTai||""}catch(e){}
  const tuLop=[...new Set(S.lop.map(grpOf))].filter(g=>g&&g!=="Khác");HK.ds=hkSort([...new Set([...HK.ds,...tuLop])]);if(!HK.hienTai)HK.hienTai=HK.ds[0]||hkMacDinh();if(HK.chon===null)HK.chon=S.admin?HK.hienTai:""}
async function luuHk(){await S.fs.doc("pnl_meta/hocKy").set({ds:HK.ds,hienTai:HK.hienTai,updated:FV().serverTimestamp()},{merge:true})}
async function loadLop(){await loadLop0();await loadHk()}
async function loadLop0(){if(!S.admin&&S.gv)return loadLopGv();try{const all=(await S.fs.collection("pnl_dg_lop").get()).docs.map(d=>Object.assign({id:d.id},d.data()||{}));S.lop=all.filter(l=>!l.cha);S.dg=all.filter(l=>l.cha)}catch(e){S.lop=[];S.dg=[];console.warn("pnl_dg_lop",e&&e.code)}
  S.lop.sort((a,b)=>String(a.id).localeCompare(String(b.id),"vi"))}
/* giảng viên: chỉ đọc lớp được giao và các đợt con của lớp (theo dgs) */
async function loadLopGv(){S.lop=[];S.dg=[];
  await Promise.all((S.gv.lop||[]).map(async ma=>{try{const d=await S.fs.doc("pnl_dg_lop/"+ma).get();if(d.exists){const l=Object.assign({id:ma},d.data()||{});if(!l.cha)S.lop.push(l)}}catch(e){}}));
  await Promise.all(S.lop.flatMap(l=>(l.dgs||[]).map(async id=>{try{const d=await S.fs.doc("pnl_dg_lop/"+id).get();if(d.exists)S.dg.push(Object.assign({id},d.data()||{}))}catch(e){}})));
  S.lop.sort((a,b)=>String(a.id).localeCompare(String(b.id),"vi"))}
/* ĐỢT KIỂM TRA ĐỊNH KỲ của lớp (18/11/2026): mỗi đề ra từ ngân hàng là một đợt riêng pnl_dg_lop/{lớp-HP} (cha = mã lớp, dùng danh sách SV của lớp),
   lớp cha ghi dgs:[mã đợt]. Lớp cũ có đề gắn thẳng vào lớp (đề Luật Dân sự, Kỹ năng tư vấn, đề NH cũ) vẫn là một đợt. */
const dgLaDe=l=>!!l&&!!l.hocPhan&&(l.hocPhan!=="nh"||!!l.deNh);
const dgHp=e=>(e.deNh&&e.deNh.hp)||lopHps(e)[0]||e.hocPhan||"";
const dgTen=e=>String((e.deNh&&e.deNh.hpTen)||e.hocPhanTen||lopHpTen(e)||e.id).replace(/Đánh giá định kỳ/g,"Kiểm tra định kỳ");
const dgMs=t=>{if(!t)return null;const d=t.toDate?t.toDate():new Date(t);return isNaN(d)?null:d.getTime()};
function dgMo(e){if(!e||!e.open)return false;const n=Date.now(),a=dgMs(e.openAt),b=dgMs(e.closeAt);return !(a&&n<a)&&!(b&&n>b)}
async function dgGet(id){S.dg=S.dg||[];let e=S.dg.find(x=>x.id===id);if(e)return e;try{const d=await S.fs.doc("pnl_dg_lop/"+id).get();if(d.exists){e=Object.assign({id},d.data());S.dg.push(e)}}catch(x){}return e||null}
async function lopDgs(l){const xs=[];if(dgLaDe(l))xs.push(l);for(const id of (l.dgs||[])){const e=await dgGet(id);if(e)xs.push(e)}return xs}
async function loadDs(ma){if(S.ds[ma])return S.ds[ma];try{const d=(await S.fs.doc("pnl_dg_ds/"+ma).get()).data()||{};S.ds[ma]=d.rows||[];S.pwLop[ma]=d.matKhau||""}catch(e){S.ds[ma]=[];S.pwLop[ma]=""}return S.ds[ma]}
async function loadAcc(mssvs){const need=[...new Set(mssvs.map(normId))].filter(x=>x&&!(x in S.acc));
  for(let i=0;i<need.length;i+=10){await Promise.all(need.slice(i,i+10).map(async m=>{try{const d=await S.fs.doc("pnl_tk/"+m).get();S.acc[m]=d.exists?d.data():null}catch(e){S.acc[m]=null}}))}}
/* 20/11/2026: lớp còn gắn đề trắc nghiệm cũ Luật Dân sự (hocPhan "luat-dan-su", đã ngừng phát đề từ 08/11) → SV bấm "Làm bài" bị chặn.
   Khi quản trị đăng nhập: lớp cũ CHƯA có bài làm nào → tự chuyển sang đề chính thức 12+1 (luat-dan-su-tu-luan), giữ nguyên mở/đóng, giờ, danh sách SV.
   Lớp đã có bài đề cũ → không đụng (giữ bài để xem, chấm), chỉ báo. */
async function suaLopDeCu(){const cu=[...S.lop,...(S.dg||[])].filter(l=>l.hocPhan==="luat-dan-su");if(!cu.length)return;const ok=[],giu=[];
  for(const l of cu){try{const b=await S.fs.collection("pnl_dg_bai").where("maLop","==",l.id).limit(1).get();if(!b.empty){giu.push(l.id);continue}
    const d={hocPhan:"luat-dan-su-tu-luan",hocPhanTen:"Luật Dân sự – Kiểm tra định kỳ (trắc nghiệm + tự luận)",thoiGian:+l.thoiGian||40,migratedFrom:"luat-dan-su",migratedAt:FV().serverTimestamp()};
    if(!l.cha&&!(Array.isArray(l.hps)&&l.hps.length))d.hps=["luat-dan-su"];
    await S.fs.doc("pnl_dg_lop/"+l.id).set(d,{merge:true});Object.assign(l,d);ok.push(l.id)}catch(e){console.warn("suaLopDeCu",l.id,e&&e.code)}}
  if(ok.length||giu.length){toast((ok.length?"Đã chuyển "+ok.length+" lớp từ đề trắc nghiệm cũ sang đề Luật Dân sự 12+1: "+ok.join(", ")+". ":"")+(giu.length?"Lớp còn bài đề cũ, giữ nguyên: "+giu.join(", ")+".":""),9000);render()}}
/* 30/11/2026: lệnh mở lại giờ làm Kiểm tra định kỳ do sếp giao qua Claude (data/lenh-mo-lai.json) — chạy MỘT lần khi quản trị đăng nhập, chỉ khi chưa quá hạn.
   Mở đợt mới nhất của lớp: open = true, mở từ bây giờ, đóng đúng hạn trong lệnh; ghi lenhMo để không chạy lại. */
async function moLaiTheoLenh(){let ds=[];try{ds=await (await fetch("../data/lenh-mo-lai.json?t="+Date.now(),{cache:"no-store"})).json()}catch(e){return}
  for(const g of ds){try{const den=new Date(g.den),now=new Date();if(isNaN(den)||den<=now)continue;const d=await S.fs.doc("pnl_dg_lop/"+g.lop).get();if(!d.exists){toast("Chưa có lớp "+g.lop+" nên chưa mở lại được.",8000);continue}
    const l=Object.assign({id:g.lop},d.data());const xs=(await lopDgs(l)).filter(e=>!g.dot||e.id===g.dot).sort((a,b)=>(dgMs(b.created)||0)-(dgMs(a.created)||0));const e=xs[0];if(!e){toast("Lớp "+g.lop+" chưa có đợt kiểm tra để mở.",8000);continue}
    if(e.lenhMo===g.id)continue;const a=dgMs(e.openAt);const TS=firebase.firestore.Timestamp;
    const upd={open:true,openAt:TS.fromDate(a&&a<=now.getTime()?new Date(a):now),closeAt:TS.fromDate(den),lenhMo:g.id};await S.fs.doc("pnl_dg_lop/"+e.id).set(upd,{merge:true});Object.assign(e,upd);
    toast("Đã mở lại Kiểm tra định kỳ lớp "+g.lop+" (đợt "+e.id+") đến "+den.toLocaleString("vi-VN",{hour:"2-digit",minute:"2-digit",day:"2-digit",month:"2-digit",year:"numeric"})+".",12000)}
  catch(x){console.warn("moLaiTheoLenh",x);toast("Chưa mở lại được lớp "+g.lop+": "+errMsg(x),8000)}}}
/* 01/12/2026: quy tắc điểm riêng của lớp do sếp giao qua Claude (data/quy-tac-lop.json) — tự ghi vào pnl_cc/{lớp}.quyTac khi quản trị đăng nhập, một lần mỗi lệnh. */
async function apQuyTacLenh(){let ds=[];try{ds=await (await fetch("../data/quy-tac-lop.json?t="+Date.now(),{cache:"no-store"})).json()}catch(e){return}
  for(const g of ds){try{const ref=S.fs.doc("pnl_cc/"+g.lop);const cc=(await ref.get()).data()||{};if(cc.quyTacLenh===g.id)continue;
    await ref.set({quyTac:g.quyTac,quyTacLenh:g.id,updated:FV().serverTimestamp()},{merge:true});if(window.DD&&DD.cc&&DD.cc[g.lop])Object.assign(DD.cc[g.lop],{quyTac:g.quyTac,quyTacLenh:g.id});
    toast("Đã áp quy tắc điểm riêng cho lớp "+g.lop+". Mở Bảng điểm của lớp để điểm tính lại.",10000)}catch(x){console.warn("apQuyTacLenh",x);toast("Chưa áp được quy tắc lớp "+g.lop+": "+errMsg(x),8000)}}}
/* 24/11/2026: nhập điểm danh từ danh sách giấy (data/diem-danh-giay.json, Claude chép từ ảnh sếp gửi) — tự chạy MỘT lần khi quản trị đăng nhập.
   Mỗi buổi: tạo pnl_dd (đã đóng) nếu lớp chưa có buổi cùng ngày; mọi SV trong danh sách lớp trên web có mặt, trừ SV có dấu X (vắng, −0,5/buổi).
   Đánh dấu đã nhập ở pnl_cc/{lớp}.giay[id] để không chạy lại. */
async function nhapDiemDanhGiay(){let ds=[];try{ds=await (await fetch("../data/diem-danh-giay.json?t="+Date.now(),{cache:"no-store"})).json()}catch(e){return}
  for(const g of ds){try{const ma=g.lop;const cc=(await S.fs.doc("pnl_cc/"+ma).get()).data()||{};if(cc.giay&&cc.giay[g.id])continue;
    const l=(await S.fs.doc("pnl_dg_lop/"+ma).get());if(!l.exists){toast("Chưa có lớp "+ma+" trên web nên chưa nhập được điểm danh giấy.",8000);continue}
    const rows=(((await S.fs.doc("pnl_dg_ds/"+ma).get()).data()||{}).rows||[]).map(r=>normId(r.mssv));if(!rows.length){toast("Lớp "+ma+" chưa có danh sách sinh viên — chưa nhập điểm danh giấy.",8000);continue}
    if(!g.buoi){/* dạng tổng hợp (file Excel): số tích phát biểu, số buổi vắng thêm, cộng điểm Kiểm tra định kỳ */
      const ids=[...Object.keys(g.tich||{}),...Object.keys(g.vangThem||{}),...Object.keys(g.vangPhep||{}),...Object.keys(g.congDK||{})].map(normId);const thieu=[...new Set(ids.filter(m=>!rows.includes(m)))];
      const loc=o=>Object.fromEntries(Object.entries(o||{}).map(([k,v])=>[normId(k),v]).filter(([k])=>rows.includes(k)));
      const tich=loc(g.tich),vt=loc(g.vangThem),dk=loc(g.congDK);
      const upd={giay:Object.assign({},cc.giay||{},{[g.id]:new Date().toISOString()}),updated:FV().serverTimestamp()};
      if(Object.keys(tich).length)upd.tichDot=(cc.tichDot||[]).filter(x=>x.id!==g.id).concat([{id:g.id,ten:g.tichTen||"Phát biểu",ngay:g.ngay||todayISO(),tep:g.nguon||"",luc:new Date().toISOString(),ds:tich}]);
      if(g.vangThem)upd.vangThem=Object.assign({},cc.vangThem||{},vt);
      if(g.vangPhep)upd.vangPhep=Object.assign({},cc.vangPhep||{},loc(g.vangPhep));/* vắng có phép −0,25/buổi (25/11/2026) */
      if(g.vangChiTiet)upd.vangChiTiet=Object.assign({},cc.vangChiTiet||{},loc(g.vangChiTiet));
      if(g.congDK)upd.congDK=Object.assign({},cc.congDK||{},dk);
      await S.fs.doc("pnl_cc/"+ma).set(upd,{merge:true});
      toast("Đã nhập lớp "+ma+": "+Object.values(tich).reduce((a,b)=>a+b,0)+" tích phát biểu, "+Object.values(vt).reduce((a,b)=>a+b,0)+" buổi vắng"+(g.vangPhep?", "+Object.values(loc(g.vangPhep)).reduce((a,b)=>a+b,0)+" buổi vắng có phép":"")+", "+(g.congDK?Object.keys(dk).length+" bạn Top 5.":"").trim()+(thieu.length?" Không có trong lớp trên web: "+thieu.join(", ")+".":""),10000);continue}
    const cu=(await S.fs.collection("pnl_dd").where("maLop","==",ma).get()).docs.map(d=>Object.assign({id:d.id},d.data()));const ops=[],thieu=new Set();let nV=0;
    for(const b of g.buoi){const vang=new Set(b.vang.map(normId));vang.forEach(m=>{if(!rows.includes(m))thieu.add(m)});nV+=b.vang.length;
      const co=cu.find(x=>x.ngay===b.ngay&&x.trangThai!=="huy");const id=co?co.id:ma+"-"+b.ngay.replace(/-/g,"");const ts=firebase.firestore.Timestamp.fromDate(new Date(b.ngay+"T07:00:00+07:00"));
      if(!co)ops.push(x=>x.set(S.fs.doc("pnl_dd/"+id),{maLop:ma,ten:b.ten,ngay:b.ngay,maBuoi:String(100000+Math.floor(Math.random()*900000)),trangThai:"closed",moLuc:ts,dongLuc:ts,created:ts,nguon:"giay"}));
      const maBuoi=co?co.maBuoi:null;
      rows.forEach(m=>{const ref=S.fs.doc("pnl_dd_sv/"+id+"__"+m);if(vang.has(m))ops.push(x=>x.delete(ref));else ops.push(x=>x.set(ref,{buoi:id,maLop:ma,mssv:m,maBuoi:maBuoi||"giay",luc:ts,thuCong:true}))})}
    ops.push(x=>x.set(S.fs.doc("pnl_cc/"+ma),{giay:Object.assign({},cc.giay||{},{[g.id]:new Date().toISOString()}),updated:FV().serverTimestamp()},{merge:true}));
    for(let i=0;i<ops.length;i+=400){const b=S.fs.batch();ops.slice(i,i+400).forEach(f=>f(b));await b.commit()}
    toast("Đã nhập điểm danh giấy lớp "+ma+": "+g.buoi.length+" buổi, "+nV+" lượt vắng (−0,5/lượt)."+(thieu.size?" Mã SV có dấu X nhưng không có trong lớp trên web: "+[...thieu].join(", ")+".":""),10000)}
  catch(e){console.warn("nhapDiemDanhGiay",e);toast("Chưa nhập được điểm danh giấy lớp "+g.lop+": "+errMsg(e),8000)}}}
/* Báo bản mới (24/11/2026): trang quản trị mở lâu không tự nạp mã mới → 5 phút kiểm tra một lần, có bản mới thì hiện nút Tải lại. */
const VER_NOW=(document.querySelector('script[src^="app.js?v="]')||{src:""}).src.split("v=")[1]||"";
setInterval(async()=>{try{const t=await (await fetch("index.html?t="+Date.now(),{cache:"no-store"})).text();const v=(t.match(/app\.js\?v=([\w.-]+)/)||[])[1];
  if(v&&VER_NOW&&v!==VER_NOW&&!document.getElementById("ver-bar")){const b=document.createElement("div");b.id="ver-bar";b.setAttribute("role","status");b.style.cssText="position:fixed;right:18px;top:14px;z-index:70;background:#fff;border:2px solid var(--navy);border-radius:12px;padding:10px 14px;box-shadow:0 10px 30px rgba(16,35,64,.2);font-size:13.5px;display:flex;gap:12px;align-items:center";
    b.innerHTML='<span>Web vừa có <b>bản mới</b>.</span><button type="button" class="btn sm pri">Tải lại</button>';b.querySelector("button").onclick=()=>location.reload();document.body.appendChild(b)}}catch(e){}},300000);
const courseOf=id=>S.courses.find(c=>c.id===id)||(id?{id,name:S.lop.find(l=>l.hocPhan===id)?.hocPhanTen||id,c:"#1d5677"}:null);
/* Học phần của lớp (18/11/2026): l.hps = các học phần gán cho lớp (sinh viên vào học không cần mã).
   l.hocPhan là LOẠI ĐỀ kiểm tra định kỳ ("nh" = đề rút từ ngân hàng; mã cũ của trang danh-gia), không còn dùng làm học phần. */
const DG_HP={"luat-dan-su-tu-luan":"luat-dan-su","luat-dan-su":"luat-dan-su"};
const lopHps=l=>PNLHocPhan.byClass(l,S.courses);
const lopHpTen=l=>lopHps(l).map(id=>(S.courses.find(c=>c.id===id)||{}).name||id).join(", ")||l.hocPhanTen||"";
const courseHref=c=>c?HOME+"#"+encodeURIComponent(c.id):HOME;
const hpRoute=(id,k="")=>HOME+"#"+(k==="chuong"?"qt:"+encodeURIComponent(id)+":chuong":k==="baigiang"?"bg:"+encodeURIComponent(id):k==="mindmap"?"tl-"+encodeURIComponent(id):k?"on:"+encodeURIComponent(id)+":"+k:encodeURIComponent(id));
const hpStatus=c=>{const h=S.hp[c.id]||{};return h.pub===false?"an":h.status==="mo"||h.status==="sap"?h.status:c.src?"mo":"sap"};
const hpStatusText=c=>({mo:"Đã ban hành",sap:"Sắp có",an:"Ẩn"})[hpStatus(c)];
function hpStatusSelect(c){return S.admin&&hpStatus(c)!=="an"?`<label style="display:block;margin:8px 0;font-size:12px">Trạng thái ban hành <select aria-label="Trạng thái ${esc(c.name)}" data-hp-status="${esc(c.id)}"><option value="sap"${hpStatus(c)==="sap"?" selected":""}>Sắp có</option><option value="mo"${hpStatus(c)==="mo"?" selected":""}>Đã ban hành</option></select></label>`:""}
function hpBindStatus(){ $$("[data-hp-status]").forEach(sel=>sel.onchange=async()=>{const id=sel.dataset.hpStatus,c=courseOf(id),status=sel.value;if(!S.admin||!c||!["sap","mo"].includes(status))return;const old=hpStatus(c);sel.disabled=true;try{const ref=S.fs.doc("pnl_hp/"+id);await S.fs.runTransaction(async tx=>{const doc=await tx.get(ref);if(doc.exists&&doc.data().pub===false)throw new Error("Học phần đang ẩn. Hãy mở thiết lập học phần.");const data={status,updated:new Date().toISOString()};if(!doc.exists)Object.assign(data,{kind:"bo-sung",name:c.name,c:c.c||"#1d5677",pub:true,chapters:[],created:data.updated});tx.set(ref,data,{merge:true})});S.hp[id]=Object.assign({},S.hp[id]||{id,pub:true},{status});render()}catch(e){sel.value=old;alert("Chưa lưu được trạng thái: "+(e.message||e))}finally{sel.disabled=false}})}
const grpOf=l=>l.nhom||l.namHoc||"Khác";
const lopName=l=>l.id+(l.ten?" — "+l.ten:"");
/* nhúng quản trị Kiểm tra định kỳ ngay trong khung (iframe cùng nguồn, tự giãn chiều cao) */
const dgEmbed=(ma,view)=>`<iframe class="dgf" id="dgf" title="Kiểm tra định kỳ" src="${DG}index.html?embed=1#quan-tri${ma?"/"+encodeURIComponent(ma)+(view?"/"+view:""):""}"></iframe>`;
/* Chọn tất cả / Bỏ chọn cho mọi nhóm ô đánh dấu: nút [data-chkall="bộ chọn"] / [data-chknone="bộ chọn"] trong cùng hộp thoại, ô nhập hoặc mục (bỏ qua ô bị khóa, ô đang ẩn do lọc) */
document.addEventListener("click",e=>{const a=e.target.closest("[data-chkall],[data-chknone]");if(!a)return;e.preventDefault();const on=a.hasAttribute("data-chkall");const sel=on?a.dataset.chkall:a.dataset.chknone;
  const box=a.closest("dialog,.fld,section,form,.scard")||document;$$(sel,box).filter(x=>!x.disabled&&x.offsetParent!==null).forEach(x=>{if(x.checked!==on){x.checked=on;x.dispatchEvent(new Event("change",{bubbles:true}))}})});
window.addEventListener("message",e=>{const d=e.data;if(!d||!d.pnlEmbed)return;const f=$("#dgf");if(f&&d.h)f.style.height=Math.max(520,d.h+24)+"px"});

/* ============ khung trang ============ */
const RAIL=[["#home","home","Trang chủ quản trị","home"],["#lop","lop","Lớp","lop"],["#hocphan","hp","Học phần","hocphan"],["#mo","exam","Mở, đóng, gia hạn bài kiểm tra","mo"],["#nganhang","bank","Ngân hàng câu hỏi","nganhang"],["#hethong","cog","Đồng bộ & quy tắc dữ liệu","hethong"],["#sinhvien","users","Sinh viên và tài khoản","sinhvien"],["#thongke","grade","Thống kê sử dụng","thongke"],["#gopy","chat","Góp ý, báo lỗi","gopy"]];
/* thanh trái theo vai: giảng viên không có Đồng bộ quy tắc, Sinh viên toàn hệ, Góp ý, Giảng viên & phân quyền */
const GV_AN=["hethong","sinhvien","gopy","giangvien","thongke"];
const railOf=()=>S.admin?RAIL.concat([["#giangvien","key","Giảng viên & phân quyền","giangvien"]]):RAIL.filter(r=>!GV_AN.includes(r[3])).concat([["#taikhoan","user","Tài khoản của tôi","taikhoan"]]);
function rail(items,wide,cur){return `<nav class="rail${wide?" wide":""}" aria-label="Điều hướng">
  ${wide?`<div class="brand"><div class="logo"><img src="../assets/logo.png" alt=""></div><div><b>PHÚC NGUYÊN</b><span>LIBRARY</span></div></div>`:`<a class="logo" href="${HOME}" aria-label="Về trang chủ Phúc Nguyên Library"><img src="../assets/logo.png" alt=""></a>`}
  ${items.map(([h,ic,t,k,soon])=>`<a href="${h}" class="${k&&k===cur?"on":""}" aria-label="${esc(t)}"${soon?' title="Sắp có"':""}>${I[ic]}${wide?`<span>${esc(t)}</span>`:`<span class="tip">${esc(t)}</span>`}</a>`).join("")}
  <span class="sp"></span>
  <a href="${HOME}" aria-label="Về trang chủ thư viện">${I.home}${wide?"<span>Thư viện</span>":'<span class="tip">Về trang chủ thư viện</span>'}</a>
</nav>`}
function who(name,role,ab){return `<div class="who"><div class="av" style="background:${avc(name)}">${esc(ab||initials(name))}</div><div><b>${esc(name)}</b><span>${esc(role)}</span></div><button type="button" class="out" data-out>${I.out}Đăng xuất</button></div>`}
function shell(cur,body,crumb){return `${rail(railOf(),false,cur)}<main><header class="top"><div class="crumb">${crumb||`<span class="pn">PHÚC NGUYÊN LIBRARY</span><span class="sep">/</span><span class="sub">Không gian quản trị</span>`}</div>${S.admin||!S.gv?who(ADMIN_NAME,"Quản trị viên · Google","LH"):who(S.gv.ten||S.gv.id,"Giảng viên · "+S.gv.id)}</header>${body}</main>`}
function bindOut(){const b=$("[data-out]");if(b)b.onclick=logout}
function keepFocus(sel){const i=$(sel);if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}}

/* ============ đăng nhập ============ */
function viewLogin(msg){$("#app").innerHTML=`<div class="login"><div class="box">
  <section class="side"><div class="logo"><img src="../assets/logo.png" alt=""></div><h1>PHÚC NGUYÊN LIBRARY</h1><p><b>Lớp học</b> — một nơi cho việc học, kiểm tra định kỳ, điểm danh và kết quả của các lớp do giảng viên quản lý.</p>
    <ul><li><b>Sinh viên</b>: đăng nhập bằng <b>mã sinh viên</b> và <b>mật khẩu chung của lớp</b> do giảng viên cấp; sau đó tự đổi mật khẩu riêng.</li><li><b>Giảng viên</b>: ID và mật khẩu do quản trị cấp; chỉ thấy lớp, học phần được giao.</li><li><b>Quản trị</b>: đăng nhập Google.</li><li>Chưa có tài khoản thì <b>không có quyền đăng nhập</b>: báo giảng viên của lớp.</li></ul></section>
  <section class="form"><h2>Đăng nhập</h2>
    <form id="f-sv" autocomplete="on"><div class="fld"><label for="sv-id">ID (sinh viên: mã sinh viên; giảng viên: ID được cấp)</label><input id="sv-id" name="username" autocomplete="username" placeholder="VD: 2405CCLT001" required></div>
      <div class="fld"><label for="sv-pw">Mật khẩu</label><input id="sv-pw" name="password" type="password" autocomplete="current-password" placeholder="Mật khẩu được cấp hoặc mật khẩu đã đổi" required></div>
      <p class="err" id="sv-err">${esc(msg||"")}</p><button type="submit" class="btn pri" style="justify-content:center;padding:12px">Đăng nhập</button></form>
    <div class="or">hoặc</div>
    <button type="button" class="gbtn" id="b-google"><svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.6 30.2 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.8 6C12.3 13.2 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-2.8-.4-4H24v8.1h12.7c-.3 2.1-1.7 5.3-4.8 7.4l7.4 5.7c4.4-4.1 7.2-10.1 7.2-17.2z"/><path fill="#FBBC05" d="M10.4 28.8A14.6 14.6 0 0 1 9.5 24c0-1.7.3-3.3.8-4.8l-7.8-6A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2 1.4-4.7 2.4-8.5 2.4-6.3 0-11.7-3.7-13.6-9.1l-7.8 6C6.5 42.6 14.6 48 24 48z"/></svg>Giảng viên, quản trị: đăng nhập Google</button>
    <p class="err" id="g-err"></p></section></div></div>`;
  $("#f-sv").onsubmit=async e=>{e.preventDefault();const raw=$("#sv-id").value.trim(),id=normId(raw),pw=$("#sv-pw").value;const err=$("#sv-err");err.textContent="";
    const btn=$("#f-sv button");btn.disabled=true;btn.textContent="Đang kiểm tra…";const sau=new URLSearchParams(location.search).get("sau");
    S.busy=true;try{
      /* 27/11/2026: một ô ID cho cả sinh viên và giảng viên. ID có chữ số kiểu mã SV → thử sinh viên trước, không được thì thử giảng viên */
      let gv=false;if(laSvId(raw)){try{await svLogin(id,pw)}catch(x){if(!normGv(raw))throw x;try{await gvLogin(raw,pw);gv=true}catch(y){throw x}}}else{await gvLogin(raw,pw);gv=true}
      if(gv){S.busy=false;if(sau){location.href=HOME+"#"+sau;return}location.hash="#home";S.loaded=false;await Promise.all([loadHp(),loadLop()]);S.loaded=true;render();return}
      if(sau){location.href=HOME+"#"+sau;return}const cho=sessionStorage.getItem("pnl-dd-cho");sessionStorage.removeItem("pnl-dd-cho");if(cho){const c=JSON.parse(cho);location.hash="#dd/"+encodeURIComponent(c.buoiId)+"/"+c.code}
      else if(new URLSearchParams(location.search).get("ve")==="dg"){location.href=DG;return}else{location.href=HOME;return}S.busy=false;render()}
    catch(x){err.textContent=x.message||String(x)}finally{S.busy=false;btn.disabled=false;btn.textContent="Đăng nhập"}};
  /* đăng nhập chuyển từ ô trên trang chủ (mã SV + mật khẩu lớp): dùng một lần rồi xóa */
  try{const dn=sessionStorage.getItem("pnl-dn");if(dn){sessionStorage.removeItem("pnl-dn");const d=JSON.parse(dn);$("#sv-id").value=d.id||"";$("#sv-pw").value=d.pw||"";
    const f=$("#f-sv");if(f.requestSubmit)f.requestSubmit();else f.dispatchEvent(new Event("submit",{cancelable:true}))}}catch(e){}
  $("#b-google").onclick=async()=>{const p=new firebase.auth.GoogleAuthProvider();p.setCustomParameters({prompt:"select_account",login_hint:FB_ADMIN_EMAILS[0]});$("#g-err").textContent="";
    try{const r=await S.auth.signInWithPopup(p);if(!fbIsAdmin(r.user)){const em=r.user.email;await S.auth.signOut();$("#g-err").textContent="Tài khoản "+em+" chưa được cấp quyền giảng viên/quản trị.";}}
    catch(x){$("#g-err").textContent="Không đăng nhập được: "+(x.message||x)}}}
/* Đăng nhập sinh viên: ghi pnl_phien/{uid} với băm mật khẩu; quy tắc Firestore chỉ cho ghi khi băm khớp pnl_tk/{mssv}.pw */
async function svLogin(id,pw){if(!/^[0-9A-Z]{4,16}$/.test(id))throw new Error("Không có quyền đăng nhập: ID không đúng dạng mã sinh viên (4–16 chữ, số không dấu).");
  let u=S.auth.currentUser;if(!u||!u.isAnonymous){if(u)await S.auth.signOut();u=(await S.auth.signInAnonymously()).user}
  const h=await pwHash(id,pw);
  try{await S.fs.doc("pnl_phien/"+u.uid).set({mssv:id,h,at:FV().serverTimestamp()})}
  catch(x){if(x.code==="permission-denied")throw new Error("Không có quyền đăng nhập: mã sinh viên chưa được cấp tài khoản (chưa có trong lớp nào) hoặc mật khẩu chưa đúng. Mật khẩu lần đầu là mật khẩu chung của lớp do giảng viên cấp.");throw x}
  let a={};try{a=(await S.fs.doc("pnl_tk/"+id).get()).data()||{}}catch(e){}
  S.sv={mssv:id,hoTen:a.hoTen||id,lop:a.lop||[],hpBoSung:PNLHocPhan.extra(a),lopNienChe:a.lopNienChe||"",pwDefault:a.pwDefault!==false,uid:u.uid,at:Date.now()};store.set(SV_KEY,S.sv);window.PNK&&PNK.log("dang-nhap");await grantHomeSession()}
async function svCheckSession(){/* phiên lưu trên máy còn hợp lệ? (cùng uid ẩn danh, còn phiên trên máy chủ) */
  if(!S.sv)return false;const u=S.auth.currentUser;if(!u||u.uid!==S.sv.uid){S.sv=null;store.del(SV_KEY);if(store.get(HOME_KEY)?.sv)store.del(HOME_KEY);return false}
  try{const d=await S.fs.doc("pnl_phien/"+u.uid).get();if(!d.exists||d.data().mssv!==S.sv.mssv)throw 0;const a=(await S.fs.doc("pnl_tk/"+S.sv.mssv).get()).data()||{};Object.assign(S.sv,{hoTen:a.hoTen||S.sv.hoTen,lop:a.lop||[],hpBoSung:PNLHocPhan.extra(a),pwDefault:a.pwDefault!==false});store.set(SV_KEY,S.sv);await grantHomeSession();return true}
  catch(e){S.sv=null;store.del(SV_KEY);if(store.get(HOME_KEY)?.sv)store.del(HOME_KEY);return false}}
async function grantHomeSession(){
  const me=S.sv;if(!me)return;
  const classes=await svLops(me);
  if(S.sv!==me)return;
  const assigned=PNLHocPhan.sources(me,classes,S.courses);
  const courses=[...assigned.keys()];
  store.set(HOME_KEY,{code:"SV-"+me.mssv,label:me.hoTen,han:"2099-12-31",courses,courseClasses:Object.fromEntries(assigned),sv:true,checkedAt:Date.now()});
}
/* Đăng nhập giảng viên */
async function gvLogin(raw,pw){const id=normGv(raw);if(id.length<3)throw new Error("Không có quyền đăng nhập: ID chưa đúng.");
  let u=S.auth.currentUser;if(!u||!u.isAnonymous){if(u)await S.auth.signOut();u=(await S.auth.signInAnonymously()).user}
  const h=await gvHash(id,pw);
  try{await S.fs.doc("pnl_phien_gv/"+u.uid).set({gv:id,h,at:FV().serverTimestamp()})}
  catch(x){if(x.code==="permission-denied")throw new Error("Không có quyền đăng nhập: ID chưa được cấp tài khoản, tài khoản đã bị khóa hoặc mật khẩu chưa đúng.");throw x}
  const a=(await S.fs.doc("pnl_gv/"+id).get()).data()||{};
  S.sv=null;store.del(SV_KEY);S.gv={id,ten:a.ten||id,lop:a.lop||[],hp:a.hp||[],pwDefault:a.pwDefault!==false,uid:u.uid,at:Date.now()};store.set(GV_KEY,S.gv);await grantHomeGv()}
async function gvCheckSession(){if(!S.gv)return false;const u=S.auth.currentUser;if(!u||u.uid!==S.gv.uid){S.gv=null;store.del(GV_KEY);return false}
  try{const d=await S.fs.doc("pnl_phien_gv/"+u.uid).get();if(!d.exists||d.data().gv!==S.gv.id)throw 0;const a=(await S.fs.doc("pnl_gv/"+S.gv.id).get()).data()||{};if(a.khoa)throw 0;
    Object.assign(S.gv,{ten:a.ten||S.gv.id,lop:a.lop||[],hp:a.hp||[],pwDefault:a.pwDefault!==false});store.set(GV_KEY,S.gv);grantHomeGv().catch(()=>{});return true}
  catch(e){S.gv=null;store.del(GV_KEY);const h=store.get(HOME_KEY);if(h&&h.gv)store.del(HOME_KEY);return false}}
/* học phần giảng viên vào được ở thư viện: học phần được giao + học phần gắn với lớp được giao */
async function grantHomeGv(){if(!S.gv)return;const hps=[...(S.gv.hp||[])];for(const ma of S.gv.lop||[]){let l=S.lop.find(x=>x.id===ma);if(!l){try{const d=await S.fs.doc("pnl_dg_lop/"+ma).get();if(d.exists)l=Object.assign({id:ma},d.data())}catch(e){}}if(l)lopHps(l).forEach(h=>{if(!hps.includes(h))hps.push(h)})}
  store.set(HOME_KEY,{code:"GV-"+S.gv.id,label:S.gv.ten,han:"2099-12-31",courses:hps,gv:true,gvHp:(S.gv.hp||[]).slice()})}
async function logout(){if(typeof TIN_NGHE!=="undefined"&&TIN_NGHE){TIN_NGHE();TIN_NGHE=null;TIN_NGHE_KEY=""}if(S.admin){await S.auth.signOut()}else if(S.gv){try{await S.fs.doc("pnl_phien_gv/"+S.gv.uid).delete()}catch(e){}}else if(S.sv){try{window.PNK&&await PNK.log("dang-xuat");await S.fs.doc("pnl_phien/"+S.sv.uid).delete()}catch(e){}}
  S.sv=null;S.gv=null;S.lop=[];S.dg=[];S.ds={};S.acc={};S.loaded=false;store.del(SV_KEY);store.del(GV_KEY);const h=store.get(HOME_KEY);if(h&&(h.sv||h.gv))store.del(HOME_KEY);location.hash="";render()}

/* ============ QUẢN TRỊ: trang chủ ============ */
function viewHome(){const nOpen=S.lop.filter(l=>!l.luuTru).length,nSv=S.lop.reduce((a,l)=>a+(l.siSo||0),0),nHp=S.courses.length,nMo=S.lop.filter(dgMo).length+(S.dg||[]).filter(dgMo).length;
  const tile=(h,ic,t,o)=>`<a href="${h}" class="tile${o&&o.soon?" soon":""}">${o&&o.badge?`<span class="badge ${o.badge[1]||""}">${o.badge[0]}</span>`:""}<span class="ic">${I[ic]}</span>${t}</a>`;
  const soon={soon:true,badge:["SẮP CÓ","gray"]};
  const body=`<div class="page">
    <div class="kpi"><div><b>${nOpen}</b><span>lớp đang quản lý</span></div><div><b>${nSv}</b><span>sinh viên trong các lớp</span></div><div><b>${nMo}</b><span>lớp đang mở kiểm tra định kỳ</span></div><div><b>${nHp}</b><span>học phần trong thư viện</span></div></div>
    <section><h2 class="sec">Quản lý học tập</h2><div class="grid4">
      ${tile("#lop","lop","Quản lý lớp")}
      ${tile("#lop","qr","Điểm danh QR")}
      ${tile("#lop","task","Bài tập")}
      ${tile("#mo","exam","Mở, đóng, gia hạn bài kiểm tra")}
      ${tile("#lop","grade","Bảng điểm (trong từng lớp)")}
      ${S.admin?tile("#giangvien","key","Giảng viên &amp; phân quyền"):tile("#taikhoan","key","Tài khoản của tôi")}
      ${S.admin?tile("#sinhvien","user","Sinh viên &amp; tài khoản"):""}
    </div></section>
    <section><h2 class="sec">Nội dung &amp; công cụ</h2><div class="grid4">
      ${tile("#hocphan","hp","Học phần ("+nHp+")")}
      ${tile("#nganhang","bank","Ngân hàng câu hỏi")}${S.admin?tile("#hethong","cog","Đồng bộ & quy tắc dữ liệu",typeof RS!=="undefined"&&RS.ok===false?{badge:["cần cập nhật","bad"]}:null):""}
      
      ${S.admin?tile("#thongke","grade","Thống kê sử dụng"):""}
      ${S.admin?tile("#gopy","chat","Góp ý, báo lỗi"):""}
      ${S.admin?tile(HOME+"#qt-sl","save","Sao lưu dữ liệu"):""}
    </div></section>
    <section><h2 class="sec">Truy cập nhanh</h2><div class="grid4">
      <a href="#lop" class="quick"><span class="ic" style="background:#e6f4ea;color:#1b7a3d">${I.qr}</span><div><b>Mở điểm danh hôm nay</b><span>Chọn lớp → tab Điểm danh → Mở buổi</span></div></a>
      ${S.admin?`<button type="button" class="quick" data-import><span class="ic" style="background:#fdf1dc;color:#9a6200">${I.xls}</span><div><b>Nhập danh sách lớp</b><span>Từ Excel, tự tạo tài khoản SV</span></div></button>`:""}
      ${S.admin?`<a href="#sinhvien" class="quick"><span class="ic" style="background:#eaf1f6;color:#1d5677">${I.search}</span><div><b>Tìm kiếm</b><span>Lớp, sinh viên, học phần</span></div></a>
      <a href="#sv" class="quick hl"><span class="ic" style="background:#1d5677;color:#fff">${I.go}</span><div><b>Xem như sinh viên</b><span>Kiểm tra giao diện SV thấy gì</span></div></a>`:`<a href="#lop" class="quick"><span class="ic" style="background:#eaf1f6;color:#1d5677">${I.lop}</span><div><b>Lớp được giao</b><span>${S.lop.length} lớp · ${(S.gv.hp||[]).length} học phần</span></div></a>`}
    </div></section></div>`;
  $("#app").innerHTML=shell("home",body);bindOut();const im=$("[data-import]");if(im)im.onclick=()=>dlgLop(null,true)}

/* ============ QUẢN TRỊ: danh sách lớp ============ */
function viewLop(){const q=strip(S.q);const arch=location.hash.includes("/luu-tru");if(HK.chon===null)HK.chon=HK.hienTai||"";
  const hkOk=l=>arch||!HK.chon||grpOf(l)===HK.chon;
  const list=S.lop.filter(l=>!!l.luuTru===arch).filter(hkOk).filter(l=>!q||strip(lopName(l)+" "+lopHpTen(l)+" "+grpOf(l)).includes(q));
  const groups={};list.forEach(l=>{(groups[grpOf(l)]=groups[grpOf(l)]||[]).push(l)});
  const gkeys=Object.keys(groups).sort((a,b)=>b.localeCompare(a,"vi"));
  const card=l=>`<div class="card" data-lop="${esc(l.id)}" tabindex="0" role="link"><button type="button" class="dots" data-menu="${esc(l.id)}" aria-label="Thao tác với lớp">···</button><b class="nm" title="${esc(lopName(l))}">${esc(lopName(l))}</b>
    <span class="meta"><span>Sĩ số: <strong>${l.siSo||0}</strong></span><span>Buổi: <strong>${l.buoi||0}</strong></span><span>Điểm: <strong>${l.diemKhoa?"đã khóa":(l.siSo?"đang mở":"—")}</strong></span></span>
    <span class="meta" style="margin-top:8px"><span>${esc(lopHpTen(l))}</span>${l.open?'<span class="pill">KTĐK đang mở</span>':""}${l.thu?'<span class="pill gray">lớp thử</span>':""}</span></div>`;
  const body=`<div class="page">
    <div class="bar"><div><h1 class="t">${arch?"Lớp lưu trữ":"Danh sách lớp"}</h1><span class="t-sub">${S.lop.filter(l=>!l.luuTru).length} lớp đang mở · ${S.lop.filter(l=>l.luuTru).length} lớp lưu trữ</span></div>
      <div class="tools">${S.admin?`<button type="button" class="btn pri" data-add>${I.plus}Thêm lớp</button><button type="button" class="btn" data-import>${I.xls}Nhập danh sách từ Excel</button>`:""}<a class="btn" href="${arch?"#lop":"#lop/luu-tru"}">${arch?"Lớp đang mở":"Lưu trữ ("+S.lop.filter(l=>l.luuTru).length+")"}</a></div></div>
    ${arch?"":`<div class="tools" style="align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:8px"><b style="font-size:13px;margin-right:4px">Học kỳ</b>${HK.ds.map(h=>`<button type="button" class="btn sm${HK.chon===h?" pri":""}" data-hk="${esc(h)}">${esc(h)}${h===HK.hienTai?" · hiện tại":""} <span style="opacity:.7">(${S.lop.filter(l=>!l.luuTru&&grpOf(l)===h).length})</span></button>`).join("")}<button type="button" class="btn sm${!HK.chon?" pri":""}" data-hk="">Tất cả</button>${S.admin?`<button type="button" class="btn sm" data-hk-ql>${I.cog}Quản lý học kỳ</button>`:""}</div>`}
    <div class="tools"><label class="search"><span class="sr">Tìm lớp</span><input type="search" id="q" value="${esc(S.q)}" placeholder="Tìm theo tên lớp, mã lớp, học phần…"></label></div>
    ${!S.lop.length?`<div class="empty">${S.admin?"Chưa có lớp nào. Bấm <b>Thêm lớp</b> hoặc <b>Nhập danh sách từ Excel</b> để bắt đầu.":"Quản trị chưa giao lớp nào cho tài khoản này."}</div>`:!list.length?`<div class="empty">Không có lớp nào khớp.</div>`:
      gkeys.map(g=>`<section><button type="button" class="grp${S.open[g]===false?" closed":""}" data-grp="${esc(g)}">${I.chev}${esc(g)} <span class="n">(${groups[g].length} lớp)</span></button><div class="grid4"${S.open[g]===false?" hidden":""}>${groups[g].map(card).join("")}</div></section>`).join("")}
    <p class="note">Lớp xếp theo <b>học kỳ</b>: chọn học kỳ ở thanh trên; <b>Quản lý học kỳ</b> để thêm, đổi tên, đặt học kỳ hiện tại. Lớp mới tạo thuộc học kỳ đang chọn; chuyển học kỳ hoặc đổi tên lớp ở dấu ··· của thẻ lớp. Bấm vào thẻ lớp để xem danh sách sinh viên; dấu ··· để sửa, đổi mật khẩu chung, lưu trữ, xóa.</p></div>`;
  $("#app").innerHTML=shell("lop",body);bindOut();
  $("#q").oninput=e=>{S.q=e.target.value;viewLop();keepFocus("#q")};
  if(S.admin){$("[data-add]").onclick=()=>dlgLop(null);$("[data-import]").onclick=()=>dlgLop(null,true)}
  $$("[data-hk]").forEach(b=>b.onclick=()=>{HK.chon=b.dataset.hk;viewLop()});const ql=$("[data-hk-ql]");if(ql)ql.onclick=dlgHocKy;
  $$("[data-grp]").forEach(b=>b.onclick=()=>{const g=b.dataset.grp;S.open[g]=S.open[g]===false;viewLop()});
  $$("[data-lop]").forEach(c=>{const go=()=>location.hash="#lop/"+encodeURIComponent(c.dataset.lop);c.onclick=e=>{if(e.target.closest("[data-menu]"))return;go()};c.onkeydown=e=>{if(e.key==="Enter")go()}});
  $$("[data-menu]").forEach(b=>b.onclick=e=>{e.stopPropagation();const l=S.lop.find(x=>x.id===b.dataset.menu);openMenu(b,[["Xem danh sách sinh viên",()=>location.hash="#lop/"+encodeURIComponent(l.id)],["Đổi tên lớp",()=>dlgDoiTen(l)],["Sửa thông tin, học kỳ, mật khẩu chung",()=>dlgLop(l)],["Kiểm tra định kỳ của lớp",()=>location.hash="#lop/"+encodeURIComponent(l.id)+"/bt"],
    [l.diemKhoa?"Mở lại điểm":"Khóa điểm",()=>saveLop(l.id,{diemKhoa:!l.diemKhoa})],[l.luuTru?"Đưa về lớp đang mở":"Chuyển vào lưu trữ",()=>saveLop(l.id,{luuTru:!l.luuTru})]].concat(S.admin?[["Xóa lớp…",()=>delLop(l),"danger"]]:[]))})}
function dlgDoiTen(l){const dlg=$("#dlg");dlg.className="";dlg.innerHTML=`<div class="dh"><h3>Đổi tên lớp ${esc(l.id)}</h3><button type="button" class="x" data-x aria-label="Đóng">×</button></div>
  <form id="f-dt"><div class="fld"><label for="dt-ten">Tên lớp</label><input id="dt-ten" value="${esc(l.ten||"")}" maxlength="80" placeholder="VD: Luật Dân sự — K25 chiều thứ Ba"><span class="hint">Tên hiển thị ở danh sách lớp, đầu trang lớp và trang sinh viên. <b>Mã lớp ${esc(l.id)}</b> giữ nguyên vì gắn với tài khoản sinh viên, điểm danh, bài làm và điểm.</span></div>
  <p class="err" id="dt-err"></p><div class="df"><button type="button" class="btn" data-x>Hủy</button><button type="submit" class="btn pri">${I.save}Lưu</button></div></form>`;
  dlg.showModal();$$("[data-x]",dlg).forEach(x=>x.onclick=()=>dlg.close());const inp=$("#dt-ten",dlg);inp.focus();inp.select();
  $("#f-dt",dlg).onsubmit=async e=>{e.preventDefault();const ten=inp.value.trim();try{await S.fs.doc("pnl_dg_lop/"+l.id).set({ten},{merge:true});l.ten=ten;dlg.close();toast("Đã đổi tên lớp "+l.id+(ten?" thành “"+ten+"”.":"."));render()}catch(x){$("#dt-err",dlg).textContent="Chưa lưu được: "+errMsg(x)}}}
function dlgHocKy(){const dlg=$("#dlg");const ve=()=>{dlg.className="";dlg.innerHTML=`<div class="dh"><h3>Quản lý học kỳ</h3><button type="button" class="x" data-x aria-label="Đóng">×</button></div>
  <div class="tbl" style="margin-bottom:12px"><table><thead><tr><th>Học kỳ</th><th style="text-align:center">Số lớp</th><th class="acts">Thao tác</th></tr></thead><tbody>${HK.ds.map((h,i)=>{const n=S.lop.filter(l=>grpOf(l)===h).length;return `<tr><td><b>${esc(h)}</b>${h===HK.hienTai?' <span class="pill">hiện tại</span>':""}</td><td style="text-align:center">${n}</td><td class="acts" style="white-space:nowrap">${h===HK.hienTai?"":`<button type="button" class="btn sm" data-ht="${i}">Đặt hiện tại</button> `}<button type="button" class="btn sm" data-dt="${i}">Đổi tên</button> ${n?"":`<button type="button" class="ico del" data-xh="${i}" aria-label="Xóa học kỳ">${I.del}</button>`}</td></tr>`}).join("")||'<tr><td colspan="3" class="empty" style="border:0">Chưa có học kỳ nào.</td></tr>'}</tbody></table></div>
  <form id="f-hk" class="row2" style="align-items:end"><div class="fld"><label for="hk-ten">Thêm học kỳ</label><input id="hk-ten" placeholder="VD: HK2 2026–2027" maxlength="40" required></div><div class="fld"><label style="font-weight:500"><input type="checkbox" id="hk-ht" style="width:auto"> Đặt làm học kỳ hiện tại</label><button type="submit" class="btn pri">${I.plus}Thêm</button></div></form>
  <p class="note">Học kỳ hiện tại được chọn sẵn khi mở Danh sách lớp. Đổi tên học kỳ thì mọi lớp của học kỳ đó đổi theo; chỉ xóa được học kỳ chưa có lớp.</p><p class="err" id="hk-err"></p><div class="df"><button type="button" class="btn pri" data-x>Xong</button></div>`;
  $$("[data-x]",dlg).forEach(x=>x.onclick=()=>{dlg.close();viewLop()});const err=t=>{$("#hk-err",dlg).textContent=t};
  const luu=async(msg)=>{try{HK.ds=hkSort([...new Set(HK.ds)]);await luuHk();toast(msg);ve()}catch(x){err("Chưa lưu được: "+errMsg(x))}};
  $("#f-hk",dlg).onsubmit=e=>{e.preventDefault();const t=$("#hk-ten",dlg).value.trim().replace(/\s+/g," ");if(!t)return;if(HK.ds.includes(t)){err("Đã có học kỳ này.");return}HK.ds.push(t);if($("#hk-ht",dlg).checked){HK.hienTai=t;HK.chon=t}luu("Đã thêm học kỳ "+t+".")};
  $$("[data-ht]",dlg).forEach(b=>b.onclick=()=>{HK.hienTai=HK.ds[+b.dataset.ht];HK.chon=HK.hienTai;luu("Học kỳ hiện tại: "+HK.hienTai+".")});
  $$("[data-xh]",dlg).forEach(b=>b.onclick=()=>{const h=HK.ds[+b.dataset.xh];HK.ds=HK.ds.filter(x=>x!==h);if(HK.hienTai===h)HK.hienTai=HK.ds[0]||"";if(HK.chon===h)HK.chon=HK.hienTai;luu("Đã xóa học kỳ "+h+".")});
  $$("[data-dt]",dlg).forEach(b=>b.onclick=async()=>{const cu=HK.ds[+b.dataset.dt];const moi=(prompt("Tên mới cho học kỳ “"+cu+"”:",cu)||"").trim().replace(/\s+/g," ");if(!moi||moi===cu)return;if(HK.ds.includes(moi)){err("Đã có học kỳ “"+moi+"”.");return}
    try{const ls=S.lop.filter(l=>grpOf(l)===cu);for(let i=0;i<ls.length;i+=400){const bt=S.fs.batch();ls.slice(i,i+400).forEach(l=>bt.set(S.fs.doc("pnl_dg_lop/"+l.id),{nhom:moi,namHoc:moi},{merge:true}));await bt.commit()}ls.forEach(l=>{l.nhom=moi;l.namHoc=moi});
      HK.ds=HK.ds.map(x=>x===cu?moi:x);if(HK.hienTai===cu)HK.hienTai=moi;if(HK.chon===cu)HK.chon=moi;luu("Đã đổi “"+cu+"” thành “"+moi+"” ("+ls.length+" lớp).")}catch(x){err("Chưa đổi được: "+errMsg(x))}})};
  ve();dlg.showModal()}
function openMenu(anchor,items){closeMenu();const m=document.createElement("div");m.className="menu";m.innerHTML=items.map(([t,,cls],i)=>`<button type="button" data-i="${i}" class="${cls||""}">${esc(t)}</button>`).join("");document.body.appendChild(m);
  const r=anchor.getBoundingClientRect();m.style.top=(r.bottom+window.scrollY+4)+"px";m.style.left=Math.min(r.left+window.scrollX,window.innerWidth-230)+"px";
  m.querySelectorAll("button").forEach(b=>b.onclick=()=>{closeMenu();items[+b.dataset.i][1]()});setTimeout(()=>document.addEventListener("click",closeMenu,{once:true}),0)}
function closeMenu(){$$(".menu").forEach(m=>m.remove())}
async function saveLop(ma,part){try{await S.fs.doc("pnl_dg_lop/"+ma).set(part,{merge:true});Object.assign(S.lop.find(l=>l.id===ma)||{},part);toast("Đã lưu.");render()}catch(x){toast("Chưa lưu được: "+errMsg(x))}}
async function delLop(l){const ok=await confirmDlg("Xóa lớp "+lopName(l)+"?","Xóa toàn bộ danh sách sinh viên, các đợt kiểm tra định kỳ (đề, bài làm, điểm) của lớp này. Tài khoản sinh viên chỉ bị gỡ khỏi lớp. Không khôi phục được.","Xóa lớp");if(!ok)return;
  try{const db=S.fs;const refs=[];for(const c of ["pnl_dg_sv","pnl_dg_bai","pnl_dg_cham"]){(await db.collection(c).where("maLop","==",l.id).get()).docs.forEach(d=>refs.push(d.ref))}
    const rows=await loadDs(l.id);await loadAcc(rows.map(r=>r.mssv));
    for(const r of rows){const a=S.acc[normId(r.mssv)];if(a&&Array.isArray(a.lop)&&a.lop.includes(l.id)){const lop=a.lop.filter(x=>x!==l.id);a.lop=lop;refs.push({_set:db.doc("pnl_tk/"+normId(r.mssv)),data:{lop}})}}
    refs.push(db.doc("pnl_dg_ds/"+l.id),db.doc("pnl_dg_lop/"+l.id));
    (await db.collection("pnl_kq").where("maLop","==",l.id).get()).docs.forEach(d=>refs.push(d.ref));
    for(const id of (l.dgs||[])){(await db.collection("pnl_kq").where("dot","==",id).get()).docs.forEach(d=>refs.push(d.ref))}
    for(const id of (l.dgs||[])){for(const c of ["pnl_dg_bai","pnl_dg_cham"]){(await db.collection(c).where("maLop","==",id).get()).docs.forEach(d=>refs.push(d.ref))}refs.push(db.doc("pnl_dg_de/"+id),db.doc("pnl_dg_dap/"+id),db.doc("pnl_dg_lop/"+id))}
    for(let i=0;i<refs.length;i+=400){const b=db.batch();refs.slice(i,i+400).forEach(r=>r._set?b.set(r._set,r.data,{merge:true}):b.delete(r));await b.commit()}
    S.lop=S.lop.filter(x=>x.id!==l.id);S.dg=(S.dg||[]).filter(x=>x.cha!==l.id);delete S.ds[l.id];toast("Đã xóa lớp "+l.id);location.hash="#lop";render()}catch(x){toast("Chưa xóa được: "+errMsg(x))}}

/* hộp thoại thêm / sửa lớp (kèm nhập Excel). Mật khẩu chung của lớp lưu ở pnl_dg_ds (chỉ quản trị đọc) */
/* Cùng danh mục học phần cho tài khoản và lớp. Giữ các mã đã gắn kể cả khi danh mục thay đổi. */
function hpChoices(saved) {
  const all = new Map(S.courses.map(c=>[c.id,c]));
  for (const id of saved) if (!all.has(id)) all.set(id,{id,name:id+" (ngoài danh mục)"});
  return [...all.values()];
}
function hpFilter(box,search,summary) {
  const inputs=$$('input[type=checkbox]',box);
  const count=()=>{
    const q=strip(search.value.trim());
    let n=0, checked=0;
    for (const input of inputs) {
      const label=input.closest("label");
      const show=!q||strip(label.textContent+" "+input.value).includes(q);
      label.hidden=!show;
      if(show)n++;
      if(input.checked)checked++;
    }
    summary.textContent=(q?n+" kết quả · ":"")+checked+"/"+inputs.length+" đã chọn";
  };
  search.oninput=count;box.onchange=count;count();
}
function hpAccountButton(id,a) {
  if(!S.admin||!a)return "";
  const n=PNLHocPhan.extra(a).length;
  return `<button type="button" class="btn sm hp-account" data-hp-account="${esc(normId(id))}">Học phần${n?" (+"+n+")":""}</button>`;
}
document.addEventListener("click",async e=>{
  const b=e.target.closest("[data-hp-account]");
  if(!b||!S.admin||b.disabled)return;
  b.disabled=true;
  try {await dlgHpAccount(b.dataset.hpAccount)} catch(x){toast("Chưa mở được tài khoản. "+errMsg(x))}
  finally {b.disabled=false}
});
async function dlgHpAccount(id) {
  if(!S.admin||!id||id.includes("/"))return;
  const ref=S.fs.doc("pnl_tk/"+id);
  const a=(await ref.get({source:"server"})).data();
  if(!a||!S.admin){toast("Chưa có tài khoản "+id);return}
  S.acc[id]=a;
  const before=PNLHocPhan.extra(a);
  const from=PNLHocPhan.sources({},S.lop.filter(l=>a.lop?.includes(l.id)),S.courses);
  const choices=hpChoices([...before,...from.keys()]);
  const dlg=$("#dlg");dlg.className="wide";
  dlg.innerHTML=`<div class="dh"><h3>Học phần của sinh viên</h3><button type="button" class="x" data-x aria-label="Đóng">×</button></div>
  <form id="hp-personal"><div><b>${esc(a.hoTen)} · ${esc(id)}</b>
  <p class="note">Tích để cấp riêng học liệu. Bỏ tích chỉ gỡ quyền cấp riêng. Quyền từ lớp, điểm và bài kiểm tra vẫn giữ nguyên.</p></div>
  <div class="fld"><label for="hp-search">Học phần cấp riêng <span class="hint" id="hp-count"></span></label>
  <input type="search" id="hp-search" placeholder="Tìm tên hoặc mã học phần…"></div>
  <div class="hpchk hp-picker" id="hp-direct">${choices.map(c=>{
    const inherited=from.get(c.id)||[], pub=c.id==="phap-luat-dai-cuong";
    const note=pub?"Mở công khai":inherited.length?"Theo lớp "+inherited.join(", "):"";
    return `<label><input type="checkbox" value="${esc(c.id)}" ${before.includes(c.id)?"checked":""} ${pub?"disabled":""}><span>${esc(c.name)}${note?`<small>${esc(note)}</small>`:""}</span></label>`;
  }).join("")}</div>
  <div id="hp-diff" class="note" aria-live="polite"></div><div class="err" role="alert" id="hp-err"></div>
  <div class="df"><button type="button" class="btn" data-x>Hủy</button><button type="submit" class="btn pri" disabled>Lưu học phần</button></div></form>`;
  const form=$("#hp-personal"),box=$("#hp-direct"),save=$("button[type=submit]",form);
  hpFilter(box,$("#hp-search"),$("#hp-count"));
  const selected=()=>$$("input:checked",box).map(x=>x.value);
  box.addEventListener("change",()=>{
    const next=selected(),add=next.filter(x=>!before.includes(x)),del=before.filter(x=>!next.includes(x));
    const names=xs=>xs.map(x=>courseOf(x).name).join(", ");
    $("#hp-diff").textContent=[add.length?"Cấp thêm "+names(add):"",del.length?"Gỡ cấp riêng "+names(del):""].filter(Boolean).join(" · ");
    save.disabled=!add.length&&!del.length;
  });
  $$("[data-x]",dlg).forEach(b=>b.onclick=()=>dlg.close());
  form.onsubmit=async e=>{
    e.preventDefault();if(!S.admin||save.disabled)return;
    const next=selected();save.disabled=true;
    const controls=$$("input, button",form).filter(x=>!x.disabled);
    controls.forEach(x=>x.disabled=true);dlg.oncancel=e=>e.preventDefault();
    try{
      await S.fs.runTransaction(async tx=>{
        const live=(await tx.get(ref)).data();
        if(!live||!S.admin||JSON.stringify(PNLHocPhan.extra(live))!==JSON.stringify(before))
          throw Error("Tài khoản đã thay đổi. Đóng bảng và mở lại để đối chiếu.");
        tx.update(ref,{hpBoSung:next,hpCapLuc:FV().serverTimestamp(),hpCapBoi:S.auth.currentUser.uid});
      });
      a.hpBoSung=next;dlg.close();toast("Đã lưu "+next.length+" học phần cấp riêng cho "+id+".");render();
    }catch(x){$("#hp-err").textContent=x.message||errMsg(x);save.disabled=false}
    finally{dlg.oncancel=null;controls.forEach(x=>x.disabled=false)}
  };
  dlg.showModal();
}
function setupSemester(years,current) {
  const select=$("#l-term"),custom=$("#l-nam");
  const known=[...new Set([current,...years,HK.hienTai].filter(Boolean))];
  const start=Number(hkMacDinh().match(/\d{4}/)[0]);
  const starts=new Set([start-1,start,start+1]);
  for(const h of known){const y=h.match(/\d{4}/);if(y)starts.add(+y[0])}
  const norm=h=>h.toLowerCase().replace(/[–—]/g,"-").replace(/\s/g,"");
  for(const y of starts)for(const term of ["HK1","HK2","HK hè"]){
    const name=term+" "+y+"–"+(y+1);
    if(!known.some(h=>norm(h)===norm(name)))known.push(name);
  }
  for(const h of hkSort(known))select.add(new Option(h,h));
  select.add(new Option("+ Nhập học kỳ khác…",""));
  function choose(h) {
    select.value=known.includes(h)?h:"";custom.value=h;
    custom.hidden=!!select.value;custom.required=!custom.hidden;
  }
  choose(current);
  select.onchange=()=>{choose(select.value);if(!select.value)custom.focus()};
  return choose;
}

async function dlgLop(l,withImport,preset){const dlg=$("#dlg");const isNew=!l;if(l)await loadDs(l.id);const years=[...new Set([...HK.ds,...S.lop.map(grpOf)])];const y=new Date();const yh=(y.getMonth()>=7?y.getFullYear():y.getFullYear()-1);const defYear="HK"+(y.getMonth()>=7||y.getMonth()<1?"1":"2")+" "+yh+"–"+(yh+1);
  const curPw=l?(S.pwLop[l.id]||""):"";preset=preset||{};
  const initial=new Set(l?lopHps(l):[preset.hocPhan]);
  // Giữ học phần chính ở vị trí đầu khi chỉ chuyển học kỳ.
  const position=id=>initial.has(id)?[...initial].indexOf(id):initial.size;
  dlg.className="wide";dlg.innerHTML=`<div class="dh"><h3>${isNew?(withImport?"Thêm lớp và nhập danh sách sinh viên":"Thêm lớp"):"Sửa thông tin lớp"}</h3><button type="button" class="x" data-x aria-label="Đóng">×</button></div>
  <form id="f-lop"><div class="row2">
    <div class="fld"><label for="l-ma">Mã lớp *</label><input id="l-ma" value="${esc(l?l.id:"")}" ${l?"readonly":""} placeholder="VD: CCCT.01" required><span class="hint">${l?"Mã lớp cố định (gắn với tài khoản, điểm danh, điểm). Đổi tên hiển thị ở ô Tên lớp.":"Chữ không dấu, số, dấu . _ -; tạo xong thì mã cố định, tên lớp đổi được."}</span></div>
    <div class="fld"><label for="l-ten">Tên lớp</label><input id="l-ten" value="${esc(l?l.ten||"":"")}" placeholder="VD: Công chứng Liên thông"></div></div>
    <div class="fld"><label for="l-term">Học kỳ *</label><select id="l-term"></select>
      <input id="l-nam" aria-label="Học kỳ khác" placeholder="Nhập tên học kỳ" maxlength="80" hidden></div>
    <div class="fld"><label for="l-search">Học phần của lớp * <span class="hint" id="l-count"></span></label>
      <input type="search" id="l-search" placeholder="Tìm tên hoặc mã học phần…">
      ${S.admin?'<div><button type="button" class="lnk" data-chkall="#l-hp input">Chọn tất cả đang hiện</button> · <button type="button" class="lnk" data-chknone="#l-hp input">Bỏ chọn đang hiện</button></div>':'<span class="hint">Học phần gắn với lớp do quản trị đặt.</span>'}
      <div class="hpchk hp-picker" id="l-hp">${hpChoices(l?lopHps(l):[]).sort((a,b)=>position(a.id)-position(b.id)).map(c=>`<label><input type="checkbox" value="${esc(c.id)}"${initial.has(c.id)?" checked":""}${S.admin?"":" disabled"}> ${esc(c.name)}</label>`).join("")}</div></div>
    <div class="row2"><div class="fld"><label for="l-pw">Mật khẩu chung của lớp ${isNew?"*":""}</label><input id="l-pw" value="${esc(curPw)}" ${isNew?"required":""} minlength="4" maxlength="32" autocomplete="off" placeholder="VD: ccct2026"><span class="hint">${isNew?"Sinh viên đăng nhập lần đầu bằng ID = mã SV và mật khẩu này.":"Đổi ở đây thì sinh viên <b>chưa tự đổi mật khẩu</b> sẽ dùng mật khẩu mới; ai đã đổi riêng không bị ảnh hưởng."}</span>${isNew?"":`<label style="font-weight:500;font-size:12.5px;margin-top:4px"><input type="checkbox" id="l-pwall" style="width:auto"> Đặt lại cả tài khoản sinh viên đã tự đổi mật khẩu riêng</label><span class="hint">Chỉ đồng bộ khi đổi mật khẩu chung hoặc chọn đặt lại.</span>`}</div>
    <div class="fld"><label for="l-tg">Thời gian làm bài KTĐK (phút)</label><input id="l-tg" type="number" min="5" max="180" value="${esc(l&&l.thoiGian||40)}"></div></div>
    <div class="fld"><label for="l-nc">Ghi chú</label><input id="l-nc" value="${esc(l?l.ghiChu||"":"")}" placeholder="VD: lớp liên thông, học tối"></div>
    ${withImport?`<div class="fld"><label>Danh sách sinh viên (Excel/CSV: cột Mã SV, Họ tên, Ngày sinh, Lớp)</label><div class="drop" id="drop">Kéo thả file vào đây hoặc <label style="color:var(--navy);font-weight:600;cursor:pointer">chọn file<input type="file" id="l-file" accept=".xlsx,.xls,.csv,.txt" class="sr"></label><br><span class="hint">Nhận file bảng điểm / danh sách lớp tải từ APAG. Ghép theo mã SV, giữ tài khoản cũ và tạo tài khoản còn thiếu.</span></div><div id="prev"></div></div>`:""}
    <p class="err" id="l-err"></p><div class="df"><button type="button" class="btn" data-x>Hủy</button><button type="submit" class="btn pri">${isNew?"Tạo lớp":"Lưu"}</button></div></form>`;
  dlg.showModal();$$("[data-x]",dlg).forEach(b=>b.onclick=()=>dlg.close());
  const setTerm=setupSemester(years,l?grpOf(l):(HK.chon||HK.hienTai||defYear));
  hpFilter($("#l-hp"),$("#l-search"),$("#l-count"));
  let rows=[];
  if(withImport){let seq=0;const onFile=async f=>{if(!f)return;const ticket=++seq,submit=$("#f-lop button[type=submit]");submit.disabled=true;rows=[];$("#prev").textContent="Đang đối soát…";
    try{const next=await readRoster(f),html=await rosterPreview(next,null);if(seq!==ticket||!submit.isConnected)return;
      rows=next;$("#prev").innerHTML=html;submit.disabled=false;$("#l-err").textContent="";const inf=rows.info||{};
      if(inf.tenLopTc&&!$("#l-ten").value)$("#l-ten").value=inf.tenLopTc;if(inf.hocKy)setTerm(inf.hocKy);
      if(inf.tenMon&&!$$("#l-hp input:checked").length){const c=S.courses.find(c=>strip(c.name)===strip(inf.tenMon))||S.courses.find(c=>strip(inf.tenMon).includes(strip(c.name))||strip(c.name).includes(strip(inf.tenMon)));if(c){const cb=$$("#l-hp input").find(x=>x.value===c.id);if(cb){cb.checked=true;cb.dispatchEvent(new Event("change",{bubbles:true}))}}}
      if(!$("#l-ma").value&&inf.tenLopTc){$("#l-ma").value=normMa(inf.tenLopTc.replace(/[^A-Za-z0-9]+/g,".").slice(0,20))}}
    catch(x){if(seq===ticket&&submit.isConnected){$("#prev").textContent="";$("#l-err").textContent=x.message||String(x)}}};
    $("#l-file").onchange=e=>onFile(e.target.files[0]);const dz=$("#drop");dz.ondragover=e=>{e.preventDefault();dz.classList.add("on")};dz.ondragleave=()=>dz.classList.remove("on");dz.ondrop=e=>{e.preventDefault();dz.classList.remove("on");onFile(e.dataTransfer.files[0])}}
  $("#f-lop").onsubmit=async e=>{e.preventDefault();const err=$("#l-err");err.textContent="";const ma=normMa($("#l-ma").value);if(ma.length<2){err.textContent="Mã lớp cần ít nhất 2 ký tự.";return}
    if(!$("#l-nam").value.trim()){err.textContent="Hãy chọn hoặc nhập học kỳ.";return}const hps=$$("#l-hp input:checked").map(x=>x.value);if(!hps.length){err.textContent="Chọn ít nhất một học phần.";return}const hp=courseOf(hps[0]);const pw=$("#l-pw").value.trim();if(isNew&&pw.length<4){err.textContent="Mật khẩu chung từ 4 ký tự.";return}
    const data={ten:$("#l-ten").value.trim(),hps,namHoc:$("#l-nam").value.trim(),nhom:$("#l-nam").value.trim(),thoiGian:+$("#l-tg").value||40,ghiChu:$("#l-nc").value.trim()};if(!S.admin){if(isNew){err.textContent="Chỉ quản trị tạo lớp mới.";return}delete data.hps}
    const btn=$("button[type=submit]",dlg);btn.disabled=true;
    try{const ref=S.fs.doc("pnl_dg_lop/"+ma);if(isNew){if((await ref.get()).exists)throw new Error("Mã lớp này đã có.");data.created=FV().serverTimestamp();data.siSo=0;data.open=false;data.hocPhan="nh";data.hocPhanTen=hp.name}
      await ref.set(data,{merge:true});if(S.admin&&data.nhom&&!HK.ds.includes(data.nhom)){HK.ds=hkSort([...HK.ds,data.nhom]);await luuHk().catch(()=>{})}if(S.admin&&HK.chon)HK.chon=data.nhom;const cur=S.lop.find(x=>x.id===ma);if(cur)Object.assign(cur,data);else S.lop.push(Object.assign({id:ma},data));
      let kq=null;if(pw){if(pw!==curPw){await S.fs.doc("pnl_dg_ds/"+ma).set({matKhau:pw},{merge:true});S.pwLop[ma]=pw}
        /* Chuyển kỳ hoặc sửa học phần không được đặt lại mật khẩu. */
        if(!isNew&&(pw!==curPw||$("#l-pwall")?.checked))kq=await dongBoMatKhau(ma,pw,!!($("#l-pwall")||{}).checked)}
      if(withImport&&rows.length)await saveRoster(ma,rows,true);
      dlg.close();toast(isNew?"Đã tạo lớp "+ma+(rows.length?" với "+rows.length+" sinh viên.":"."):"Đã lưu."+(kq?" "+kqText(kq):""),6000);location.hash="#lop/"+encodeURIComponent(ma);render()}
    catch(x){err.textContent="Chưa lưu được: "+errMsg(x)}finally{btn.disabled=false}}}
/* ĐỒNG BỘ MẬT KHẨU CHUNG của lớp cho mọi sinh viên trong danh sách:
   - chưa có tài khoản → tạo (mật khẩu chung, pwDefault);
   - đã có tài khoản (kể cả tạo từ lớp khác, thiếu mật khẩu) → đặt mật khẩu chung của lớp này, gắn lớp;
   - sinh viên đã tự đổi mật khẩu riêng → giữ, trừ khi chọn "đặt lại cả tài khoản đã tự đổi". */
async function dongBoMatKhau(ma,pw,caRieng){const rows=await loadDs(ma);await loadAcc(rows.map(r=>r.mssv));const db=S.fs;const kq={tao:0,dat:0,giu:0};const ops=[];
  for(const r of rows){const k=normId(r.mssv);const a=S.acc[k];const h=await pwHash(k,pw);
    if(!a){const acc={mssv:k,hoTen:r.hoTen,lop:[ma],lopPw:ma,pw:h,pwDefault:true,created:FV().serverTimestamp()};if(r.lopNienChe)acc.lopNienChe=r.lopNienChe;S.acc[k]=acc;kq.tao++;ops.push(b=>b.set(db.doc("pnl_tk/"+k),acc));continue}
    const lop=Array.isArray(a.lop)?a.lop.slice():[];if(!lop.includes(ma))lop.push(ma);const part={lop,hoTen:a.hoTen||r.hoTen};
    if(a.pwDefault===false&&a.pw&&!caRieng){kq.giu++}else{Object.assign(part,{pw:h,pwDefault:true,lopPw:ma});kq.dat++}
    Object.assign(a,part);ops.push(b=>b.set(db.doc("pnl_tk/"+k),Object.assign({mssv:k},part),{merge:true}))}
  for(let i=0;i<ops.length;i+=400){const b=db.batch();ops.slice(i,i+400).forEach(f=>f(b));await b.commit()}return kq}
const kqText=kq=>`Mật khẩu chung đã đồng bộ: tạo mới ${kq.tao}, cập nhật ${kq.dat} tài khoản${kq.giu?`; ${kq.giu} sinh viên đã tự đổi mật khẩu riêng nên giữ nguyên`:""}.`;

/* đọc danh sách từ Excel/CSV (nhận file Export excel của APAG hoặc Excel/CSV thường) */
async function readRoster(file){let grid=[];if(/\.(csv|txt)$/i.test(file.name)){const t=await file.text();grid=t.split(/\r?\n/).map(r=>r.split(/[;,\t]/).map(c=>c.replace(/^"|"$/g,"").trim()))}
  else{const X=await lib("xlsx");const wb=X.read(await file.arrayBuffer(),{type:"array",cellDates:true});const ws=wb.Sheets[wb.SheetNames[0]];grid=X.utils.sheet_to_json(ws,{header:1,raw:false,defval:""}).map(r=>r.map(c=>String(c==null?"":c).trim()))}
  const nz=s=>strip(s).replace(/[^a-z0-9]/g,"");let hi=-1,cM=-1,cT=-1,cH=-1,cN=-1,cD=-1,cL=-1;const info={};
  for(let i=0;i<Math.min(grid.length,25);i++){grid[i].forEach(c=>{const s=String(c||"").replace(/\s+/g," ").trim();let m;
      if((m=s.match(/^Tên môn\s*:\s*(.+)$/i)))info.tenMon=m[1].trim();else if((m=s.match(/^Tên lớp tc\s*:\s*(.+)$/i)))info.tenLopTc=m[1].trim();else if((m=s.match(/^Học kỳ\s*\/\s*Năm học\s*:\s*(.+)$/i)))info.hocKy=m[1].trim()});
    if(hi<0){const r=grid[i].map(nz);const m=r.findIndex(x=>/^(mssv|masv|masinhvien|msv|masosinhvien|id|ma)$/.test(x));
      if(m>=0){hi=i;cM=m;r.forEach((x,j)=>{if(/^(hovaten|hoten|hotensinhvien|hovatensinhvien)$/.test(x))cT=j;else if(/^(ho|hodem|holot|hovatendem)$/.test(x))cH=j;else if(x==="ten")cN=j;else if(/ngaysinh|namsinh/.test(x))cD=j;else if(/^(lop|lopnienche|lophc|lophanhchinh|lopsinhhoat|lopsh)$/.test(x))cL=j})}}}
  const OKMS=s=>/^[0-9A-Z]{4,16}$/.test(s)&&/\d/.test(s);const rows=[],seen=new Set();
  grid.slice(hi+1).forEach(r=>{let mssv,ten,ns="",lop="";
    if(hi>=0){mssv=r[cM];ten=cT>=0?r[cT]:[cH>=0?r[cH]:"",cN>=0?r[cN]:""].join(" ");ns=cD>=0?r[cD]:"";lop=cL>=0?r[cL]:""}
    else{const c=r.map(x=>String(x||"").trim());const k=c.findIndex(x=>OKMS(normId(x)));if(k<0)return;mssv=c[k];ten=c.find((x,j)=>j!==k&&x&&!/\d/.test(x))||"";ns=c.find((x,j)=>j!==k&&/^\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}$/.test(x))||""}
    mssv=normId(mssv);ten=String(ten||"").replace(/\s+/g," ").trim();if(!OKMS(mssv)||!ten)return;
    if(seen.has(mssv)){if(strip(rows.find(x=>x.mssv===mssv).hoTen)!==strip(ten))throw Error("Trùng mã "+mssv+" với hai họ tên khác nhau trong tệp.");return}seen.add(mssv);
    const row={mssv,hoTen:ten};if(ns)row.ngaySinh=String(ns).trim();if(lop)row.lopNienChe=String(lop).trim();rows.push(row)});
  if(!rows.length)throw new Error("Không đọc được sinh viên nào. Hãy để dòng tiêu đề có cột 'Mã SV' (hoặc MSSV) và 'Họ và tên'.");rows.info=info;return rows}
function previewRows(rows){return `<p class="note" style="margin:8px 0">Đọc được <b>${rows.length}</b> sinh viên:</p><div class="prev"><table><thead><tr><th>STT</th><th>Mã SV</th><th>Họ tên</th><th>Ngày sinh</th><th>Lớp</th></tr></thead><tbody>${rows.slice(0,200).map((r,i)=>`<tr><td>${i+1}</td><td>${esc(r.mssv)}</td><td>${esc(r.hoTen)}</td><td>${esc(r.ngaySinh||"")}</td><td>${esc(r.lopNienChe||"")}</td></tr>`).join("")}</tbody></table></div>`}
/* ghi danh sách lớp: pnl_dg_ds (bản đầy đủ), pnl_dg_sv/{ma__mssv} (cho KTĐK), pnl_tk/{mssv} (tài khoản, mật khẩu chung của lớp), siSo */
// Đối soát bằng mã SV. Mọi tài khoản được đọc lại trong giao dịch trước khi ghi.
function checkNames(rows,accounts) {
  const bad=rows.filter(r=>{
    const n=accounts.get(r.mssv)?.hoTen;
    return n && strip(n).trim().replace(/\s+/g," ")!==strip(r.hoTen).trim().replace(/\s+/g," ");
  });
  if(bad.length)throw Error("Mã sinh viên khác họ tên trong tài khoản. Kiểm tra lại "+bad.map(r=>r.mssv).join(", ")+".");
}
async function rosterPreview(rows,ma){
  if(!S.admin)return previewRows(rows);
  const accounts=new Map();
  for(let i=0;i<rows.length;i+=15)await Promise.all(rows.slice(i,i+15).map(async r=>{
    const d=await S.fs.doc("pnl_tk/"+r.mssv).get({source:"server"});
    accounts.set(r.mssv,d.data());
  }));
  checkNames(rows,accounts);
  const existing=rows.filter(r=>accounts.get(r.mssv));
  const same=existing.filter(r=>ma&&accounts.get(r.mssv).lop?.includes(ma));
  return `<p class="note"><b>Đối soát tài khoản</b> · ${existing.length-same.length} ghép vào lớp · ${same.length} đã thuộc lớp · ${rows.length-existing.length} chưa có tài khoản. Giữ mật khẩu và học phần cấp riêng của tài khoản cũ.</p>`+previewRows(rows);
}
async function adminRoster(ma,rows,merge){
  const db=S.fs,ds=db.doc("pnl_dg_ds/"+ma),klass=db.doc("pnl_dg_lop/"+ma);
  const previous=S.ds[ma]||[];
  const result=await db.runTransaction(async tx=>{
    const data=(await tx.get(ds)).data()||{},old=data.rows||[];
    if(JSON.stringify(old.map(r=>normId(r.mssv)).sort())!==JSON.stringify(previous.map(r=>normId(r.mssv)).sort()))
      throw Error("Danh sách lớp đã thay đổi. Tải lại trước khi nhập.");
    const map=new Map((merge?old:[]).map(r=>[normId(r.mssv),r]));
    for(const r of rows)map.set(r.mssv,{...map.get(r.mssv),...r});
    const removed=old.map(r=>normId(r.mssv)).filter(k=>!map.has(k));
    const acc=new Map(),keys=[...rows.map(r=>r.mssv),...removed];
    for(let i=0;i<keys.length;i+=20)await Promise.all(keys.slice(i,i+20).map(async k=>{
      acc.set(k,(await tx.get(db.doc("pnl_tk/"+k))).data());
    }));
    if(rows.info)checkNames(rows,acc);
    for(const r of rows){
      const k=r.mssv,a=acc.get(k),ref=db.doc("pnl_tk/"+k);
      tx.set(db.doc("pnl_dg_sv/"+ma+"__"+k),{maLop:ma,mssv:k,hoTen:r.hoTen},{merge:true});
      if(!a&&!data.matKhau)continue;
      const patch=a?{lop:[...new Set([...(a.lop||[]),ma])]}:
        {mssv:k,lop:[ma],lopPw:ma,pw:await pwHash(k,data.matKhau),pwDefault:true,created:FV().serverTimestamp()};
      if(!a?.hoTen||!rows.info)patch.hoTen=r.hoTen;
      if(!a?.lopNienChe&&r.lopNienChe)patch.lopNienChe=r.lopNienChe;
      if(!a||!a.lop?.includes(ma)||Object.keys(patch).length>1)tx.set(ref,patch,{merge:true});
      acc.set(k,{...a,...patch});
    }
    for(const k of removed){
      tx.delete(db.doc("pnl_dg_sv/"+ma+"__"+k));
      const a=acc.get(k);
      if(a?.lop?.includes(ma)){
        a.lop=a.lop.filter(x=>x!==ma);
        tx.update(db.doc("pnl_tk/"+k),{lop:a.lop});
      }
    }
    const all=[...map.values()];
    tx.set(ds,{rows:all,updated:FV().serverTimestamp()},{merge:true});
    tx.update(klass,{siSo:all.length});
    return {all,acc,pw:data.matKhau||""};
  });
  S.ds[ma]=result.all;S.pwLop[ma]=result.pw;
  for(const [k,a] of result.acc)S.acc[k]=a||null;
  const l=S.lop.find(x=>x.id===ma);if(l)l.siSo=result.all.length;
}
async function saveRoster(ma,rows,merge){
  if(S.admin)return adminRoster(ma,rows,merge);
  const db=S.fs;const old=merge?await loadDs(ma):(await loadDs(ma),[]);const pw=S.pwLop[ma]||"";const map=new Map((merge?old:[]).map(r=>[normId(r.mssv),r]));
  rows.forEach(r=>{const k=normId(r.mssv);map.set(k,Object.assign({},map.get(k)||{},r,{mssv:k}))});const all=[...map.values()];
  await loadAcc(all.map(r=>r.mssv));const ops=[];
  for(const r of all){const k=normId(r.mssv);ops.push(b=>b.set(db.doc("pnl_dg_sv/"+ma+"__"+k),{maLop:ma,mssv:k,hoTen:r.hoTen},{merge:true}));
    const a=S.acc[k];if(!a){if(!pw)continue;const acc={mssv:k,hoTen:r.hoTen,lop:[ma],lopPw:ma,pw:await pwHash(k,pw),pwDefault:true,created:FV().serverTimestamp()};if(r.lopNienChe)acc.lopNienChe=r.lopNienChe;S.acc[k]=acc;ops.push(b=>b.set(db.doc("pnl_tk/"+k),acc))}
    else{const lop=Array.isArray(a.lop)?a.lop.slice():[];const part={hoTen:r.hoTen};if(!lop.includes(ma)){lop.push(ma);part.lop=lop}if(r.lopNienChe&&!a.lopNienChe)part.lopNienChe=r.lopNienChe;Object.assign(a,part);ops.push(b=>b.set(db.doc("pnl_tk/"+k),part,{merge:true}))}}
  if(!merge){const keep=new Set(all.map(r=>normId(r.mssv)));(S.ds[ma]||[]).forEach(r=>{const k=normId(r.mssv);if(!keep.has(k))ops.push(b=>b.delete(db.doc("pnl_dg_sv/"+ma+"__"+k)))})}
  ops.push(b=>b.set(db.doc("pnl_dg_ds/"+ma),{rows:all,updated:FV().serverTimestamp()},{merge:true}));ops.push(b=>b.set(db.doc("pnl_dg_lop/"+ma),{siSo:all.length},{merge:true}));
  for(let i=0;i<ops.length;i+=400){const b=db.batch();ops.slice(i,i+400).forEach(f=>f(b));await b.commit()}
  S.ds[ma]=all;const l=S.lop.find(x=>x.id===ma);if(l)l.siSo=all.length}

/* ============ QUẢN TRỊ: chi tiết lớp ============ */
async function viewLopDetail(ma,tab,dgId){const l=S.lop.find(x=>x.id===ma);if(!l){$("#app").innerHTML=shell("lop",`<div class="page"><div class="empty">Không tìm thấy lớp <b>${esc(ma)}</b>. <a href="#lop">Về danh sách lớp</a></div></div>`);bindOut();return}
  tab=tab||"sv";const hp=courseOf(lopHps(l)[0]);const crumb=`<a class="back" href="#lop">${I.back}Quay lại</a><span class="sep">/</span><span class="sub">${tab==="sv"?"Danh sách sinh viên":"Lớp"}: ${esc(lopName(l))}</span>`;
  $("#app").innerHTML=shell("lop",`<div class="page"><div class="empty">Đang tải danh sách lớp…</div></div>`,crumb);bindOut();
  const rows=await loadDs(ma);await loadAcc(rows.map(r=>r.mssv));const pw=S.pwLop[ma]||"";
  const q=strip(S.q);const list=rows.filter(r=>!q||strip(r.mssv+" "+r.hoTen+" "+(r.lopNienChe||"")).includes(q));
  const sub=[["sv","user","Danh sách sinh viên"],["dd","qr","Điểm danh &amp; chuyên cần"],["btap","task","Bài tập"],["de","de","Giao đề kiểm tra định kỳ"],["bt","exam","Mở, đóng, gia hạn &amp; bài làm"],["bd","grade","Bảng điểm"],["tk","chart","Thống kê"],["hp","hp","Học phần &amp; tài liệu của lớp"],["bt2","news","Bảng tin"],["ls","hist","Lịch sử hoạt động"]];
  const subnav=`<aside class="subnav">${sub.map(([k,ic,t,soon])=>`<a href="#lop/${encodeURIComponent(ma)}/${k}" class="${tab===k?"on":""}">${I[ic]}${t}${soon?'<span class="soon">sắp có</span>':""}</a>`).join("")}</aside>`;
  const head=`<div class="bar"><div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap"><h1 class="t">${esc(l.ten||l.id)}</h1><span class="pill gray">${esc(grpOf(l))}</span><span class="pill ${l.diemKhoa?"gray":""}">${l.diemKhoa?"Điểm đã khóa":"Điểm đang mở"}</span>${(l.dgs||[]).some(id=>dgMo((S.dg||[]).find(x=>x.id===id)))||dgMo(l)?'<span class="pill live">KTĐK đang mở</span>':""}</div>
    <div class="tools"><button type="button" class="btn sm" data-export>${I.down}Xuất danh sách</button><a class="btn sm" href="#lop/${encodeURIComponent(ma)}/bd">${I.chart}Bảng điểm</a><button type="button" class="btn sm" data-import>${I.up}Nhập Excel</button><button type="button" class="btn sm pri" data-add>${I.plus}Thêm</button></div></div>`;
  let content="";
  if(tab==="sv"){const nAcc=rows.filter(r=>S.acc[normId(r.mssv)]).length;content=`${head}
    <div class="tools" style="align-items:center"><span class="t-sub">Học phần: <b style="color:var(--ink)">${esc(lopHpTen(l))}</b> · Mã lớp: <b style="color:var(--ink)">${esc(l.id)}</b> · Mật khẩu chung: ${pw?`<b style="color:var(--ink)" data-pw>••••••</b> <button type="button" class="btn sm" data-showpw style="padding:3px 8px">${I.eye}Hiện</button>`:'<span class="pill bad">chưa đặt</span>'} <button type="button" class="btn sm" data-editlop style="padding:3px 8px">${I.edit}Sửa lớp</button></span>
      <label class="search" style="flex:1 1 260px"><span class="sr">Tìm sinh viên</span><input type="search" id="q" value="${esc(S.q)}" placeholder="Tìm theo mã SV, tên, lớp niên chế…"></label></div>
    ${!pw?`<div class="empty" style="text-align:left;border-color:var(--warn);background:var(--warn-soft);color:var(--warn)">Lớp chưa có <b>mật khẩu chung</b> nên chưa tạo được tài khoản cho sinh viên. Bấm <b>Sửa lớp</b> để đặt; tài khoản sẽ được tạo cho ${rows.length} sinh viên đang có.</div>`:`<div class="tools" style="align-items:center"><span class="t-sub">${nAcc<rows.length?`<b style="color:var(--warn)">${rows.length-nAcc} sinh viên chưa có tài khoản.</b> `:`Tài khoản: ${nAcc}/${rows.length}. `}</span><button type="button" class="btn sm${nAcc<rows.length?" pri":""}" data-mkacc>${I.key}Đồng bộ mật khẩu chung cho cả lớp</button></div>`}
    ${!rows.length?`<div class="empty">Lớp chưa có sinh viên. Bấm <b>Nhập Excel</b> (file danh sách / bảng điểm APAG) hoặc <b>Thêm</b> từng người.</div>`:`<div class="tbl"><table><thead><tr><th>STT</th><th>Họ và tên <span style="font-weight:500;text-transform:none;letter-spacing:0">· Sĩ số ${rows.length}</span></th><th>Ngày sinh</th><th>Có mặt</th><th>Kiểm tra định kỳ</th><th>Tài khoản</th><th class="acts">Hành động</th></tr></thead><tbody>
      ${list.map((r,i)=>{const a=S.acc[normId(r.mssv)];return `<tr><td>${i+1}</td><td><div class="sv"><div class="av" style="background:${avc(r.hoTen)}">${esc(initials(r.hoTen))}</div><div><b>${esc(r.hoTen)}</b><span>ID: ${esc(r.mssv)}${r.lopNienChe?" · "+esc(r.lopNienChe):""}</span></div></div></td><td>${esc(r.ngaySinh||"—")}</td><td><span class="pill gray">—</span></td><td><a href="#lop/${encodeURIComponent(ma)}/bd" class="pill gray" title="Xem bảng điểm">xem điểm</a></td>
        <td>${!a?'<span class="pill bad">chưa có</span>':a.pwDefault===false?'<span class="pill">đã đổi MK riêng</span>':'<span class="pill warn">MK chung của lớp</span>'}${hpAccountButton(r.mssv,a)}</td>
        <td class="acts"><button type="button" class="ico" data-edit="${esc(r.mssv)}" aria-label="Sửa" title="Sửa">${I.edit}</button> <button type="button" class="ico key" data-reset="${esc(r.mssv)}" aria-label="Đặt lại mật khẩu về mật khẩu chung" title="Đặt lại về mật khẩu chung của lớp">${I.key}</button> <button type="button" class="ico del" data-del="${esc(r.mssv)}" aria-label="Xóa khỏi lớp" title="Xóa khỏi lớp">${I.del}</button></td></tr>`}).join("")}</tbody></table></div>`}
    <p class="note">Sinh viên đăng nhập <a href="./">Lớp học</a> bằng <b>ID = mã sinh viên</b> và mật khẩu chung của lớp, sau đó tự đổi mật khẩu riêng; <b>Đặt lại</b> đưa về mật khẩu chung. Cột <b>Có mặt</b> sẽ có số liệu khi mở Điểm danh.</p>`}
  else if(tab==="de"){content=await tabDeThi(l,head,ma)}
  else if(tab==="bt"||tab==="bd"||tab==="tk"){const dgs=await lopDgs(l);const cur=dgs.find(e=>e.id===dgId)||dgs[0]||null;
    const chips=dgs.length>1||(dgs.length&&tab!=="bt")?`<div class="tools" style="align-items:center"><span class="t-sub">Đợt kiểm tra:</span>${dgs.map(e=>`<a class="btn sm${cur&&e.id===cur.id?" pri":""}" href="#lop/${encodeURIComponent(ma)}/${tab}/${encodeURIComponent(e.id)}">${esc(dgTen(e))} · ${esc(e.id)}${dgMo(e)?" ●":""}</a>`).join("")}</div>`:"";
    content=`${head}${chips}<p class="note">${tab==="bt"?(cur?`Bấm một nút ở dòng của đợt để mở, gia hạn hoặc đóng — lưu ngay. · <a href="#lop/${encodeURIComponent(ma)}/de">Giao thêm đề từ ngân hàng</a>`:`Lớp chưa có đợt kiểm tra định kỳ nào. <a href="#lop/${encodeURIComponent(ma)}/de">Giao đề từ ngân hàng</a> — mỗi đề giao là một đợt riêng của lớp.`)
      :tab==="bd"?`Danh sách và điểm theo mẫu APAG, xuất Excel${cur?" — điểm kiểm tra định kỳ lấy từ đợt <b>"+esc(cur.id)+"</b>":""}; điểm kiểm tra thường xuyên tính từ điểm danh của lớp.`:"Phổ điểm và thống kê câu hỏi của đợt kiểm tra."}</p>${tab==="bt"?(dgs.length?moTable(dgs.map(e=>({e,l}))):"")+(cur?`<h2 class="sec" style="margin-top:18px">Bài làm của đợt ${esc(cur.id)}</h2>`+dgEmbed(cur.id,""):""):dgEmbed(cur?cur.id:ma,tab==="tk"?"thong-ke":"")}`}
  else if(tab==="hp"){const cs=lopHps(l).map(courseOf).filter(Boolean);content=`${head}<section><h2 class="sec">Học phần của lớp <button type="button" class="btn sm" data-editlop style="margin-left:8px">${I.edit}Gán học phần</button></h2>${cs.length?`<div class="grid4">${cs.map(hp=>`<article class="hp"><div class="cover" style="background:${esc(hp.c||"#1d5677")}">${esc(hp.name)}</div><div class="body"><div class="tags">${["Tóm tắt","Mind map","Câu hỏi","Tình huống","Thi thử","Văn bản"].map(t=>`<span class="tag">${t}</span>`).join("")}</div><div class="act"><a href="#hocphan/${encodeURIComponent(hp.id)}">Quản trị học phần</a><a href="${courseHref(hp)}" class="pri" target="_blank" rel="noopener">Mở nội dung</a></div></div></article>`).join("")}</div><p class="note">Sinh viên của lớp đăng nhập là vào học được các học phần này, không cần mã lớp ôn tập.</p>`:`<div class="empty">Lớp chưa gắn học phần — bấm <b>Gán học phần</b>.</div>`}</section>
    <section><h2 class="sec">Tài liệu riêng của lớp</h2><div class="empty">Tài liệu gắn theo lớp (đề cương, lịch học, bài đọc) — sắp có. Hiện tài liệu, giáo trình quản lý trong từng học phần trên <a href="${HOME}">trang thư viện</a>.</div></section>`}
  else if(tab==="ls"){content=await tabLichSu(l,rows,head,ma)}else if(tab==="dd"){content=await tabDiemDanh(l,rows,head,ma)}else if(tab==="bt2"){content=await tabBangTin(l,rows,head,ma)}else if(tab==="btap"){content=await tabBaiTap(l,rows,head,ma)}
  else{content=`${head}<div class="empty">Mục này sắp có.</div>`}
  $("#app").innerHTML=shell("lop",`<div class="page"><div class="split">${subnav}<section class="panel">${content}</section></div></div>`,crumb);bindOut();
  if(tab==="bt")bindMo(()=>viewLopDetail(ma,tab,dgId));if(tab==="ls")bindLichSu(ma);if(tab==="dd")bindDiemDanh(l,rows,ma);if(tab==="de")bindDeThi(l,ma);if(tab==="bt2")bindBangTin(l,ma);if(tab==="btap")bindBaiTap(l,rows,ma);
  const qi=$("#q");if(qi&&tab==="sv")qi.oninput=e=>{S.q=e.target.value;viewLopDetail(ma,tab).then(()=>keepFocus("#q"))};
  $("[data-add]").onclick=()=>dlgSv(l,null);$("[data-import]").onclick=()=>dlgImport(l);$("[data-export]").onclick=()=>exportCsv(l,rows);
  const el=$("[data-editlop]");if(el)el.onclick=()=>dlgLop(l);const sp=$("[data-showpw]");if(sp)sp.onclick=()=>{const b=$("[data-pw]");const on=b.textContent!=="••••••";b.textContent=on?"••••••":pw;sp.innerHTML=I.eye+(on?"Hiện":"Ẩn")};
  $$("[data-mkacc]").forEach(mk=>mk.onclick=async()=>{mk.disabled=true;try{const kq=await dongBoMatKhau(ma,pw,false);toast(kqText(kq),6000);render()}catch(x){toast("Chưa đồng bộ được: "+errMsg(x));mk.disabled=false}});
  $$("[data-edit]").forEach(b=>b.onclick=()=>dlgSv(l,rows.find(r=>r.mssv===b.dataset.edit)));
  $$("[data-reset]").forEach(b=>b.onclick=async()=>{const r=rows.find(x=>x.mssv===b.dataset.reset);if(!pw){toast("Lớp chưa có mật khẩu chung — bấm Sửa lớp để đặt.");return}
    if(!await confirmDlg("Đặt lại mật khẩu cho "+r.hoTen+"?","Mật khẩu đăng nhập của ID "+r.mssv+" sẽ về mật khẩu chung của lớp "+l.id+".","Đặt lại"))return;
    try{const k=normId(r.mssv);const part={mssv:k,hoTen:r.hoTen,pw:await pwHash(k,pw),pwDefault:true,lopPw:ma,lop:FV().arrayUnion(ma)};await S.fs.doc("pnl_tk/"+k).set(part,{merge:true});S.acc[k]=Object.assign(S.acc[k]||{},{pw:part.pw,pwDefault:true,lopPw:ma,lop:[...new Set([...(S.acc[k]?.lop||[]),ma])]});toast("Đã đặt lại mật khẩu cho "+r.hoTen+" về mật khẩu chung của lớp.");render()}catch(x){toast("Chưa làm được: "+errMsg(x))}});
  $$("[data-del]").forEach(b=>b.onclick=async()=>{const r=rows.find(x=>x.mssv===b.dataset.del);if(!await confirmDlg("Xóa "+r.hoTen+" khỏi lớp "+l.id+"?","Tài khoản vẫn giữ nếu sinh viên còn ở lớp khác.","Xóa khỏi lớp"))return;
    try{const k=normId(r.mssv);const all=rows.filter(x=>x.mssv!==r.mssv);const db=S.fs;const b2=db.batch();b2.delete(db.doc("pnl_dg_sv/"+ma+"__"+k));b2.set(db.doc("pnl_dg_ds/"+ma),{rows:all,updated:FV().serverTimestamp()},{merge:true});b2.set(db.doc("pnl_dg_lop/"+ma),{siSo:all.length},{merge:true});
      const a=S.acc[k];if(a){const lop=(a.lop||[]).filter(x=>x!==ma);a.lop=lop;b2.set(db.doc("pnl_tk/"+k),{lop},{merge:true})}await b2.commit();S.ds[ma]=all;l.siSo=all.length;toast("Đã xóa "+r.hoTen+" khỏi lớp.");render()}catch(x){toast("Chưa xóa được: "+errMsg(x))}})}
function dlgSv(l,r){const dlg=$("#dlg");dlg.className="";dlg.innerHTML=`<div class="dh"><h3>${r?"Sửa sinh viên":"Thêm sinh viên vào lớp "+esc(l.id)}</h3><button type="button" class="x" data-x aria-label="Đóng">×</button></div>
  <form id="f-sv2"><div class="row2"><div class="fld"><label for="s-ma">Mã sinh viên (ID) *</label><input id="s-ma" value="${esc(r?r.mssv:"")}" ${r?"readonly":""} required placeholder="VD: 2405CCLT001"></div><div class="fld"><label for="s-ten">Họ và tên *</label><input id="s-ten" value="${esc(r?r.hoTen:"")}" required></div></div>
  <div class="row2"><div class="fld"><label for="s-ns">Ngày sinh</label><input id="s-ns" value="${esc(r?r.ngaySinh||"":"")}" placeholder="dd/mm/yyyy"></div><div class="fld"><label for="s-lop">Lớp niên chế</label><input id="s-lop" value="${esc(r?r.lopNienChe||"":"")}" placeholder="VD: K24 CC Liên thông"></div></div>
  <p class="err" id="s-err"></p><div class="df"><button type="button" class="btn" data-x>Hủy</button><button type="submit" class="btn pri">${r?"Lưu":"Thêm"}</button></div></form>`;
  dlg.showModal();$$("[data-x]",dlg).forEach(b=>b.onclick=()=>dlg.close());
  $("#f-sv2").onsubmit=async e=>{e.preventDefault();const mssv=normId($("#s-ma").value),hoTen=$("#s-ten").value.trim();const err=$("#s-err");if(!/^[0-9A-Z]{4,16}$/.test(mssv)){err.textContent="Mã sinh viên gồm 4–16 chữ/số không dấu.";return}
    const row={mssv,hoTen};const ns=$("#s-ns").value.trim(),lnc=$("#s-lop").value.trim();if(ns)row.ngaySinh=ns;if(lnc)row.lopNienChe=lnc;
    const btn=$("button[type=submit]",dlg);btn.disabled=true;try{await saveRoster(l.id,[row],true);dlg.close();toast(r?"Đã lưu.":"Đã thêm "+hoTen+".");render()}catch(x){err.textContent="Chưa lưu được: "+errMsg(x)}finally{btn.disabled=false}}}
function dlgImport(l){const dlg=$("#dlg");dlg.className="wide";dlg.innerHTML=`<div class="dh"><h3>Nhập danh sách sinh viên · ${esc(l.id)}</h3><button type="button" class="x" data-x aria-label="Đóng">×</button></div>
  <form id="f-imp"><div class="fld"><div class="drop" id="drop">Kéo thả file Excel/CSV vào đây hoặc <label style="color:var(--navy);font-weight:600;cursor:pointer">chọn file<input type="file" id="i-file" accept=".xlsx,.xls,.csv,.txt" class="sr"></label><br><span class="hint">Nhận file danh sách lớp hoặc bảng điểm tải từ APAG (cột Mã SV, Họ tên, Ngày sinh, Lớp).</span></div><div id="prev"></div></div>
  <div class="fld"><label><input type="radio" name="mode" value="merge" checked> Bổ sung vào danh sách hiện có (${(S.ds[l.id]||[]).length} SV)</label><label><input type="radio" name="mode" value="replace"> Thay toàn bộ danh sách bằng file này</label></div>
  <p class="err" id="i-err"></p><div class="df"><button type="button" class="btn" data-x>Hủy</button><button type="submit" class="btn pri" disabled>Nhập</button></div></form>`;
  dlg.showModal();$$("[data-x]",dlg).forEach(b=>b.onclick=()=>dlg.close());let rows=[];
  let seq=0;
  const onFile=async f=>{if(!f)return;const ticket=++seq,submit=$("#f-imp button[type=submit]");submit.disabled=true;rows=[];$("#prev").textContent="Đang đối soát…";
    try{const next=await readRoster(f),html=await rosterPreview(next,l.id);if(ticket!==seq||!submit.isConnected)return;
      rows=next;$("#prev").innerHTML=html;$("#i-err").textContent="";submit.disabled=false
    }catch(x){if(ticket===seq&&submit.isConnected){$("#prev").textContent="";$("#i-err").textContent=x.message||String(x)}}};
  $("#i-file").onchange=e=>onFile(e.target.files[0]);const dz=$("#drop");dz.ondragover=e=>{e.preventDefault();dz.classList.add("on")};dz.ondragleave=()=>dz.classList.remove("on");dz.ondrop=e=>{e.preventDefault();dz.classList.remove("on");onFile(e.dataTransfer.files[0])};
  $("#f-imp").onsubmit=async e=>{e.preventDefault();const merge=$("input[name=mode]:checked",dlg).value==="merge";if(!rows.length)return;
    if(!merge){const keep=new Set(rows.map(r=>r.mssv)),removed=(S.ds[l.id]||[]).filter(r=>!keep.has(normId(r.mssv)));
      if(removed.length&&!confirm("Thay danh sách sẽ gỡ "+removed.length+" sinh viên khỏi lớp "+l.id+": "+removed.map(x=>x.mssv).join(", ")+". Tiếp tục?"))return}
    const btn=$("button[type=submit]",dlg);btn.disabled=true;btn.textContent="Đang ghi…";
    try{await saveRoster(l.id,rows,merge);dlg.close();toast("Đã nhập "+rows.length+" sinh viên vào lớp "+l.id+".");render()}catch(x){$("#i-err").textContent="Chưa nhập được: "+errMsg(x);btn.disabled=false;btn.textContent="Nhập"}}}
function exportCsv(l,rows){const lines=[["STT","Mã SV","Họ và tên","Ngày sinh","Lớp niên chế","Mã lớp","Học phần"]].concat(rows.map((r,i)=>[i+1,r.mssv,r.hoTen,r.ngaySinh||"",r.lopNienChe||"",l.id,lopHpTen(l)]));
  const csv="﻿"+lines.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(";")).join("\r\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));a.download="danh-sach-"+l.id+".csv";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
function confirmDlg(title,text,okLabel){return new Promise(res=>{const dlg=$("#dlg");dlg.className="";dlg.innerHTML=`<div class="dh"><h3>${esc(title)}</h3><button type="button" class="x" data-x aria-label="Đóng">×</button></div><form method="dialog"><p style="margin:0;color:var(--muted)">${esc(text)}</p><div class="df"><button type="button" class="btn" data-x>Hủy</button><button type="button" class="btn pri" data-ok style="background:var(--red);border-color:var(--red)">${esc(okLabel||"Đồng ý")}</button></div></form>`;
  const done=v=>{dlg.close();res(v)};$$("[data-x]",dlg).forEach(b=>b.onclick=()=>done(false));$("[data-ok]",dlg).onclick=()=>done(true);dlg.oncancel=()=>res(false);dlg.showModal()})}

/* ============ QUẢN TRỊ: học phần (quản trị theo học phần) ============ */
async function viewHocPhan(id){if(id)return viewHocPhanDetail(id);const q=strip(S.q);const byHp={};S.lop.forEach(l=>{if(l.luuTru)return;lopHps(l).forEach(h=>(byHp[h]=byHp[h]||[]).push(l))});
  const mine=S.courses.filter(c=>gvHp(c.id));
  const pub=mine.filter(c=>hpStatus(c)==="mo"),draft=mine.filter(c=>hpStatus(c)!=="mo");const f=a=>a.filter(c=>!q||strip(c.name).includes(q));
  const card=c=>{const ls=byHp[c.id]||[];const sv=ls.reduce((a,l)=>a+(l.siSo||0),0);const h=S.hp[c.id]||{};const ch=(h.chapters||[]).length;
    return `<article class="hp"><span class="rib${hpStatus(c)==="mo"?"":" draft"}">${esc(hpStatusText(c))}</span><div class="cover" style="background:${esc(c.c||"#1d5677")}">${esc(c.name)}</div><div class="body">
      <div class="meta"><span><strong>${sv}</strong> SV · ${ls.length} lớp</span><span>${ch?ch+" chương":(c.src?"web ôn tập":"chưa có đề")}</span></div>
      <div class="tags">${c.src?["Thi thử","Tóm tắt","Mind map","Tài liệu"].map(t=>`<span class="tag">${t}</span>`).join(""):'<span class="tag off">Thi thử</span><span class="tag off">Tóm tắt</span>'}</div>
       ${hpStatusSelect(c)}<div class="act"><a href="${hpRoute(c.id,"chuong")}" class="pri" target="_top">Biên soạn</a><a href="${courseHref(c)}" target="_top">Học phần</a><a href="#hocphan/${encodeURIComponent(c.id)}">Lớp &amp; kiểm tra</a></div></div></article>`};
  const body=`<div class="page"><div class="bar"><div><h1 class="t">Học phần</h1><span class="t-sub">Mỗi học phần = web ôn tập + tài liệu + ngân hàng câu hỏi; lớp, kiểm tra định kỳ quản trị theo học phần${S.admin?"":" — chỉ học phần được giao"}</span></div>
    <div class="tools">${S.admin?`<a class="btn pri" href="${HOME}#home">${I.plus}Thêm học phần</a>`:""}<label class="search" style="flex:0 1 280px"><span class="sr">Tìm học phần</span><input type="search" id="q" value="${esc(S.q)}" placeholder="Tìm học phần…"></label></div></div>
    <section><h2 class="grp" style="cursor:default">${I.chev}Đã ban hành <span class="n">(${pub.length} học phần)</span></h2><div class="grid4">${f(pub).map(card).join("")||'<div class="empty">Không có học phần khớp.</div>'}</div></section>
    <section><h2 class="grp" style="cursor:default">${I.chev}Sắp có / Ẩn <span class="n">(${draft.length} học phần)</span></h2><div class="grid4">${f(draft).map(card).join("")||'<div class="empty">Không có.</div>'}</div></section>
    <p class="note">${S.admin?"Thêm, sửa nội dung học phần và chương thực hiện trên trang thư viện (đăng nhập Google) — nút <b>Thêm học phần</b> đưa về đó.":"Sửa nội dung học phần được giao: bấm <b>Mở nội dung</b> (tài liệu, thư mục, tóm tắt & mind map chương) hoặc vào <b>Ngân hàng câu hỏi</b> (câu hỏi, tình huống, đề kiểm tra, xuất bản lên web ôn tập)."}</p></div>`;
  $("#app").innerHTML=shell("hocphan",body);bindOut();hpBindStatus();$("#q").oninput=e=>{S.q=e.target.value;viewHocPhan().then(()=>keepFocus("#q"))}}
async function viewHocPhanDetail(id){const c=courseOf(id);if(!c||!gvHp(id)){location.hash="#hocphan";return}
  const ls=S.lop.filter(l=>lopHps(l).includes(id));const act=ls.filter(l=>!l.luuTru),arch=ls.filter(l=>l.luuTru);const t=todayISO();const h=S.hp[id]||{};
  const crumb=`<a class="back" href="#hocphan">${I.back}Học phần</a><span class="sep">/</span><span class="sub">${esc(c.name)}</span>`;
  const body=`<div class="page">
    <div class="bar"><div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap"><span class="av" style="width:44px;height:44px;border-radius:12px;background:${esc(c.c||"#1d5677")}"></span><div><h1 class="t">${esc(c.name)}</h1><span class="t-sub">${esc(hpStatusText(c))} · ${(h.chapters||[]).length?(h.chapters||[]).length+" chương":"chương theo đề cương trên web"}</span></div></div>
      <div class="tools">${S.admin?`<button type="button" class="btn" data-addlop>${I.plus}Thêm lớp</button>`:""}<a class="btn pri" href="${hpRoute(c.id,"chuong")}" target="_top">${I.edit}Biên soạn</a></div></div>
    <div class="kpi"><div><b>${act.length}</b><span>lớp đang học</span></div><div><b>${act.reduce((a,l)=>a+(l.siSo||0),0)}</b><span>sinh viên</span></div><div><b>${act.filter(l=>l.open).length}</b><span>lớp đang mở KTĐK</span></div><div><b>${(h.chapters||[]).length||"—"}</b><span>chương</span></div></div>
    <section><h2 class="sec">Lớp của học phần</h2>${act.length?`<div class="grid4">${act.map(l=>`<a class="card" href="#lop/${encodeURIComponent(l.id)}"><b class="nm">${esc(lopName(l))}</b><span class="meta"><span>Sĩ số: <strong>${l.siSo||0}</strong></span><span>${esc(grpOf(l))}</span><span>${l.open?'<span class="pill">KTĐK mở</span>':(l.diemKhoa?'<span class="pill gray">đã khóa điểm</span>':"")}</span></span></a>`).join("")}</div>`:`<div class="empty">Chưa có lớp nào dùng học phần này. Bấm <b>Thêm lớp</b>.</div>`}${arch.length?`<p class="note" style="margin-top:8px">Lưu trữ: ${arch.map(l=>esc(l.id)).join(", ")}</p>`:""}</section>
    <section><h2 class="sec">Kiểm tra định kỳ</h2><div class="scard" style="padding:0"><div class="tbl"><table><thead><tr><th>Lớp</th><th>Trạng thái</th><th>Thời gian</th><th class="acts"></th></tr></thead><tbody>${act.length?act.map(l=>`<tr><td><b>${esc(lopName(l))}</b></td><td>${dgMo(l)?'<span class="pill live">đang mở</span>':l.open&&dgMs(l.closeAt)&&dgMs(l.closeAt)<Date.now()?'<span class="pill gray">hết giờ</span>':'<span class="pill gray">đóng</span>'}</td><td>${l.thoiGian||40} phút${l.closeAt?" · đến "+fmtD(l.closeAt):""}</td><td class="acts"><a class="btn sm" href="#lop/${encodeURIComponent(l.id)}/bt">Quản trị đợt</a></td></tr>`).join(""):'<tr><td colspan="4" class="empty" style="border:0">Chưa có lớp.</td></tr>'}</tbody></table></div></div></section>
    <section><h2 class="sec">Nội dung &amp; học liệu</h2>${hpStatusSelect(c)}<div class="grid4">${[["Bài giảng","de","baigiang"],["Biên soạn tóm tắt & mind map","map","chuong"],["Câu hỏi lý thuyết","de","luyentap"],["Câu hỏi tình huống","task","tinhhuong"],["Thi thử","exam","thithu"],["Văn bản, án lệ","bank","vanban"],["Tài liệu, giáo trình","folder",""],["Ngân hàng câu hỏi","bank","nh"]].map(([t2,ic,k])=>{const nh=k==="nh";return `<a class="quick" href="${nh?"#nganhang/"+encodeURIComponent(id):hpRoute(id,k)}" ${nh?"":'target="_top"'}><span class="ic" style="background:var(--soft);color:var(--navy)">${I[ic]}</span><div><b>${t2}</b><span>${nh?"nhập, duyệt, xuất bản câu hỏi":"mở trên web học phần"}</span></div></a>`}).join("")}</div></section></div>`;
  $("#app").innerHTML=shell("hocphan",body,crumb);bindOut();hpBindStatus();const al=$("[data-addlop]");if(al)al.onclick=()=>dlgLop(null,false,{hocPhan:id})}

/* ============ QUẢN TRỊ: kiểm tra định kỳ (nhúng) ============ */
/* 30/11/2026: bỏ mục "Kiểm tra định kỳ" (trùng các mục khác). Thay bằng một bảng duy nhất: mọi đợt kiểm tra của mọi lớp,
   mỗi dòng có nút bấm là lưu ngay — Mở đến 23:59 hôm nay · Thêm 2 giờ · 23:59 ngày mai · Chọn giờ… · Đóng ngay. */
const moFmt=t=>{const d=dgMs(t);if(!d)return "—";const x=new Date(d);return x.toLocaleTimeString("vi-VN",{hour:"2-digit",minute:"2-digit"})+" "+x.toLocaleDateString("vi-VN")};
const moH2359=n=>{const x=new Date();x.setDate(x.getDate()+n);x.setHours(23,59,0,0);return x};
function moSt(e){const n=Date.now(),a=dgMs(e.openAt),b=dgMs(e.closeAt);if(!e.open)return ['<span class="pill gray">đang đóng</span>',0];if(a&&n<a)return ['<span class="pill warn">chưa đến giờ mở</span>',0];if(b&&n>b)return ['<span class="pill gray">hết giờ</span>',0];return ['<span class="pill live">đang mở</span>',1]}
function moTable(xs){return `<div class="scard" style="padding:0"><div class="tbl"><table><thead><tr><th>Lớp</th><th>Bài kiểm tra</th><th>Trạng thái</th><th>Hạn đóng</th><th class="acts" style="text-align:left">Bấm là lưu ngay</th></tr></thead><tbody>${xs.map(({e,l})=>{const [st,mo]=moSt(e);const id=esc(e.id);
  return `<tr><td><b>${esc(l.id)}</b>${l.ten&&l.ten!==l.id?`<br><span style="font-size:12px;color:var(--muted)">${esc(l.ten)}</span>`:""}</td><td>${esc(dgTen(e))}<br><span style="font-size:12px;color:var(--muted)">đợt ${id} · ${+e.thoiGian||40} phút</span></td><td>${st}</td><td style="white-space:nowrap">${moFmt(e.closeAt)}</td>
    <td class="acts" style="text-align:left;white-space:normal"><div style="display:flex;flex-wrap:wrap;gap:6px"><button type="button" class="btn sm pri" data-mo="${id}" data-h="0">${mo?"Gia hạn":"Mở"} đến 23:59 hôm nay</button><button type="button" class="btn sm" data-mo="${id}" data-h="2h">Thêm 2 giờ</button><button type="button" class="btn sm" data-mo="${id}" data-h="1">23:59 ngày mai</button><button type="button" class="btn sm" data-mo="${id}" data-h="chon">Chọn giờ…</button>${e.open?`<button type="button" class="btn sm" data-dong="${id}" style="color:var(--bad,#b42318)">Đóng ngay</button>`:""}</div></td></tr>`}).join("")||'<tr><td colspan="5" class="empty" style="border:0">Chưa có bài kiểm tra nào.</td></tr>'}</tbody></table></div></div>`}
function moChonGio(id,d0){const p=n=>String(n).padStart(2,"0");const v=d0.getFullYear()+"-"+p(d0.getMonth()+1)+"-"+p(d0.getDate())+"T"+p(d0.getHours())+":"+p(d0.getMinutes());
  return new Promise(res=>{const dlg=$("#dlg");dlg.className="";dlg.innerHTML=`<div class="dh"><h3>Mở đợt ${esc(id)} đến</h3><button type="button" class="x" data-x aria-label="Đóng">×</button></div><form method="dialog"><div class="fld"><label for="mo-t">Ngày giờ đóng</label><input id="mo-t" type="datetime-local" value="${v}"></div><div class="df"><button type="button" class="btn" data-x>Hủy</button><button type="button" class="btn pri" data-ok>Mở đến giờ này</button></div></form>`;
    dlg.showModal();const done=x=>{dlg.close();res(x)};$$("[data-x]",dlg).forEach(b=>b.onclick=()=>done(null));$("[data-ok]",dlg).onclick=()=>{const d=new Date($("#mo-t",dlg).value);done(isNaN(d)?null:d)}})}
async function moLuu(id,data){const e=S.dg&&S.dg.find(x=>x.id===id)||S.lop.find(x=>x.id===id);await S.fs.doc("pnl_dg_lop/"+id).set(data,{merge:true});if(e)Object.assign(e,data)}
function bindMo(re){const TS=firebase.firestore.Timestamp;
  $$("[data-mo]").forEach(b=>b.onclick=async()=>{const id=b.dataset.mo,h=b.dataset.h,now=new Date();const e=(S.dg||[]).find(x=>x.id===id)||S.lop.find(x=>x.id===id)||{};
    let B;if(h==="2h"){const cu=dgMs(e.closeAt);B=new Date(Math.max(now.getTime(),cu||0)+2*36e5)}else if(h==="chon"){B=await moChonGio(id,dgMs(e.closeAt)>now.getTime()?new Date(dgMs(e.closeAt)):moH2359(0));if(!B)return}else B=moH2359(+h);
    if(!(B>now)){toast("Hạn đóng phải sau bây giờ.");return}const a=dgMs(e.openAt);b.disabled=true;
    try{await moLuu(id,{open:true,openAt:TS.fromDate(a&&a<=now.getTime()?new Date(a):now),closeAt:TS.fromDate(B)});toast("Đã mở đợt "+id+" đến "+moFmt(TS.fromDate(B))+".",6000);re()}catch(x){b.disabled=false;toast("Chưa lưu được: "+errMsg(x),8000)}});
  $$("[data-dong]").forEach(b=>b.onclick=async()=>{const id=b.dataset.dong;if(!await confirmDlg("Đóng bài kiểm tra "+id+"?","Sinh viên chưa nộp sẽ không vào làm được nữa (bài đang làm dở vẫn nộp được khi hết giờ).","Đóng ngay"))return;b.disabled=true;
    try{await moLuu(id,{open:false});toast("Đã đóng đợt "+id+".");re()}catch(x){b.disabled=false;toast("Chưa lưu được: "+errMsg(x),8000)}})}
async function viewMo(){$("#app").innerHTML=shell("mo",`<div class="page"><div class="empty">Đang tải các bài kiểm tra…</div></div>`);bindOut();
  const xs=[];for(const l of S.lop.filter(l=>!l.luuTru)){for(const e of await lopDgs(l))xs.push({e,l})}
  xs.sort((a,b)=>moSt(b.e)[1]-moSt(a.e)[1]||(dgMs(b.e.created)||0)-(dgMs(a.e.created)||0));
  $("#app").innerHTML=shell("mo",`<div class="page" style="max-width:none"><div class="bar"><div><h1 class="t">Mở, đóng, gia hạn bài kiểm tra</h1><span class="t-sub">Mọi bài kiểm tra định kỳ của các lớp. Bấm một nút ở dòng của lớp là lưu ngay; xem bài làm, điểm: vào Lớp › tên lớp.</span></div></div>
    <label class="search" style="max-width:360px;margin-bottom:12px"><span class="sr">Tìm lớp</span><input type="search" id="mo-q" placeholder="Tìm mã lớp, ví dụ 2505LHOA"></label>${moTable(xs)}</div>`);bindOut();bindMo(viewMo);
  const q=$("#mo-q");q.oninput=()=>{const v=strip(q.value);$$("tbody tr").forEach(tr=>tr.hidden=!!v&&!strip(tr.textContent).includes(v))}}

/* ============ QUẢN TRỊ: góp ý, báo lỗi ============ */
async function viewGopY(){$("#app").innerHTML=shell("gopy",`<div class="page"><div class="empty">Đang tải góp ý…</div></div>`);bindOut();
  let docs=[];try{docs=(await S.fs.collection("pnl_gopy").get()).docs.map(d=>({uid:d.id,items:(d.data()||{}).items||[]}))}catch(x){toast("Chưa tải được: "+errMsg(x))}
  const items=[];docs.forEach(d=>d.items.forEach((it,i)=>items.push(Object.assign({uid:d.uid,i},it))));items.sort((a,b)=>String(b.ts||b.time).localeCompare(String(a.ts||a.time)));
  const q=strip(S.q);const list=items.filter(it=>!q||strip((it.course||"")+" "+(it.text||"")).includes(q));
  const body=`<div class="page"><div class="bar"><div><h1 class="t">Góp ý, báo lỗi</h1><span class="t-sub">${items.length} góp ý từ ${docs.length} người · báo lỗi từng câu còn gửi về email giảng viên</span></div><label class="search" style="flex:0 1 320px"><span class="sr">Tìm</span><input type="search" id="q" value="${esc(S.q)}" placeholder="Tìm trong góp ý…"></label></div>
    ${list.length?list.map(it=>`<div class="scard" style="display:flex;gap:14px;align-items:flex-start"><div style="flex:1"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:6px"><span class="pill gray">${esc(fmtISO(it.time)||fmtD(it.ts))}</span>${it.course?`<span class="pill">${esc(courseOf(it.course)?.name||it.course)}</span>`:""}</div><div style="white-space:pre-wrap">${esc(it.text)}</div></div><button type="button" class="ico del" data-del="${esc(it.uid)}" data-i="${it.i}" aria-label="Xóa góp ý" title="Xóa">${I.del}</button></div>`).join(""):`<div class="empty">${items.length?"Không có góp ý khớp.":"Chưa có góp ý nào."}</div>`}</div>`;
  $("#app").innerHTML=shell("gopy",body);bindOut();$("#q").oninput=e=>{S.q=e.target.value;viewGopY().then(()=>keepFocus("#q"))};
  $$("[data-del]").forEach(b=>b.onclick=async()=>{if(!await confirmDlg("Xóa góp ý này?","Không khôi phục được.","Xóa"))return;const d=docs.find(x=>x.uid===b.dataset.del);const its=d.items.filter((_,i)=>i!==+b.dataset.i);
    try{if(its.length)await S.fs.doc("pnl_gopy/"+d.uid).set({items:its});else await S.fs.doc("pnl_gopy/"+d.uid).delete();toast("Đã xóa.");render()}catch(x){toast("Chưa xóa được: "+errMsg(x))}})}

/* ============ QUẢN TRỊ: thống kê sử dụng thư viện ============ */
let statsDays=30,statsRun=0;
async function viewUsageStats(){
  if(!S.admin)return;const run=++statsRun,active=()=>run===statsRun&&S.admin&&location.hash==="#thongke";
  const courses=S.courses.slice(),classes=S.lop.filter(l=>!l.luuTru&&!l.thu);
  const enroll=classes.reduce((a,l)=>a+(Number(l.siSo)||0),0);
  const perHp=new Map();for(const l of classes)for(const hp of new Set(lopHps(l)))perHp.set(hp,(perHp.get(hp)||0)+(Number(l.siSo)||0));
  const fmt=n=>n==null?"—":n.toLocaleString("vi-VN");
  const desc=statsDays===0?"Từ khi bắt đầu ghi nhận":statsDays+" ngày gần nhất";
  const layout=(accounts,site,period,totalRows,err,loading)=>`<div class="page"><div class="bar"><div><h1 class="t">Thống kê sử dụng</h1><span class="t-sub">Quy mô người học và mức sử dụng để dự kiến nâng cấp PNL</span></div><div style="display:flex;align-items:center;gap:8px"><select id="stat-days" aria-label="Khoảng thời gian"><option value="7"${statsDays===7?" selected":""}>7 ngày</option><option value="30"${statsDays===30?" selected":""}>30 ngày</option><option value="0"${statsDays===0?" selected":""}>Từ khi bắt đầu</option></select><button class="btn sm" id="stat-refresh">Làm mới</button></div></div>
    <div class="stat-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:12px;margin-bottom:16px">${[[fmt(accounts),"Tài khoản sinh viên đã tạo"],[fmt(enroll),"Lượt ghi danh ở lớp đang hoạt động"],[fmt(site),"Lượt truy cập tổng từ khi ghi nhận"],[fmt(period),"Lượt truy cập · "+desc]].map(([n,t])=>`<div class="scard" style="padding:16px"><div style="font-size:27px;font-weight:750;color:#1d5677">${n}</div><div class="note">${esc(t)}</div></div>`).join("")}</div>
    <section class="scard"><h2 class="sec">Mức sử dụng theo học phần</h2><p class="note">${esc(desc)} · ${loading?"Đang tải số liệu…":"Sắp xếp theo lượt sử dụng giảm dần."}</p><div class="tbl"><table><thead><tr><th>Học phần</th><th style="text-align:right">Lượt ghi danh</th><th style="text-align:right">Lượt sử dụng</th><th style="min-width:90px">Mức sử dụng</th></tr></thead><tbody>${totalRows.map(row=>`<tr><td>${esc(row.name)}</td><td style="text-align:right">${fmt(row.enroll)}</td><td style="text-align:right;font-weight:600">${fmt(row.n)}</td><td><div style="height:7px;background:#edf1f5;border-radius:4px;overflow:hidden"><div style="height:100%;background:#1d5677;width:${row.n==null?0:Math.round(100*row.n/Math.max(1,...totalRows.map(x=>x.n||0)))}%"></div></div></td></tr>`).join("")||'<tr><td colspan="4">Chưa có học phần.</td></tr>'}</tbody></table></div></section>
    ${err?'<p class="err">'+esc(err)+'</p>':""}<section class="scard" style="margin-top:12px"><h2 class="sec">Cách tính và phạm vi</h2><p class="note">Bắt đầu ghi từ 13/12/2026, không hồi tố lượt truy cập trước đó. Một lượt = một trình duyệt/tài khoản Firebase ẩn danh có hoạt động trong một khung 30 phút, tính tối đa một lần cho toàn thư viện và một lần riêng cho từng học phần. Chỉ ghi khi truy cập hợp lệ qua trang thư viện hoặc cổng sinh viên; không tính thao tác quản trị/giảng viên. Một sinh viên có thể dùng nhiều thiết bị. Tổng lượt truy cập không phải tổng số lượt xem trang hay số người duy nhất. Lượt ghi danh có thể trùng sinh viên học nhiều lớp. Không dùng số liệu này để đánh giá cá nhân.</p><p class="note">Dữ liệu thống kê chỉ chứa mã định danh Firebase, khung thời gian và học phần. Không lưu nội dung học tập hay địa chỉ IP trong bộ đếm. Chỉ quản trị xem; số liệu được tổng hợp khi mở trang, không tải nhật ký chi tiết.</p></section></div>`;
  const rows=courses.map(c=>({id:c.id,name:c.name,enroll:perHp.get(c.id)||0,n:null}));
  function paint(a,b,c,err,loading){if(!active())return;$("#app").innerHTML=shell("thongke",layout(a,b,c,rows,err,loading));bindOut();$("#stat-days").onchange=e=>{statsDays=+e.target.value;viewUsageStats()};$("#stat-refresh").onclick=()=>viewUsageStats()}
  paint(null,null,null,"",true);
  try{
    if(!window.PNLTraffic)throw Error("Chưa tải được bộ thống kê.");
    const token=await S.auth.currentUser.getIdToken(),count=(hp,days)=>PNLTraffic.count(FB_CFG.projectId,token,hp,days);
    const safe=p=>p.catch(()=>null);
    const [accounts,site,period]=await Promise.all([safe(count(null,0)),safe(count("_site",0)),statsDays===0?Promise.resolve(null):safe(count("_site",statsDays))]);
    if(!active())return;
    for(let i=0;i<rows.length;i+=6){await Promise.all(rows.slice(i,i+6).map(async row=>{row.n=await safe(count(row.id,statsDays))}));if(!active())return}
    rows.sort((a,b)=>(b.n??-1)-(a.n??-1)||a.name.localeCompare(b.name,"vi"));
    const chosen=statsDays===0?site:period,failed=accounts==null||site==null||chosen==null||rows.some(x=>x.n==null);
    paint(accounts,site,chosen,failed?"Một phần số liệu chưa đọc được. Kiểm tra quy tắc Firestore và bấm Làm mới. Dấu — không có nghĩa là 0.":"",false)
  }catch(e){paint(null,null,null,e.message||"Chưa tải được thống kê.",false)}
}

/* ============ QUẢN TRỊ: sinh viên & tài khoản (tìm toàn hệ) ============ */
async function viewSinhVien(){
  if(!S.admin)return;
  const user=S.auth.currentUser;
  if(!user)return;
  $("#app").innerHTML=shell("sinhvien",`<div class="page" id="sv-directory">
    <div class="bar"><div><h1 class="t">Sinh viên &amp; tài khoản</h1>
    <span class="t-sub" id="sv-total">Tài khoản đã cấp, kể cả sinh viên lớp cũ</span></div>
    <button class="btn sm" id="sv-refresh">Làm mới</button></div>
    <div class="bar" style="flex-wrap:wrap;gap:10px">
      <label class="search" style="flex:1 1 260px;min-width:0"><span class="sr">Tìm sinh viên</span><input type="search" id="q" placeholder="Mã SV, họ tên, lớp, học phần…"></label>
      <select class="btn" id="sv-filter" aria-label="Lọc theo lớp" style="max-width:100%">
        <option value="all">Tất cả sinh viên</option><option value="open">Có lớp đang mở</option>
        <option value="old">Chỉ có lớp lưu trữ</option><option value="none">Chưa có lớp trong hệ thống</option>
      </select>
    </div>
    <div class="bar" style="flex-wrap:wrap;gap:8px">
      <span id="sv-range" role="status"></span><div><button class="btn sm" id="sv-prev">Trang trước</button>
      <button class="btn sm" id="sv-next">Trang sau</button></div>
    </div>
    <div class="scard" style="padding:0"><div class="tbl" style="overflow-x:auto"><table>
      <thead><tr><th>Họ và tên</th><th>Lớp</th><th>Học phần</th><th>Tài khoản</th></tr></thead>
      <tbody id="sv-list"></tbody></table></div></div></div>`);
  bindOut();
  const root=$("#sv-directory"),input=$("#q"),filter=$("#sv-filter"),prev=$("#sv-prev"),next=$("#sv-next"),
    range=$("#sv-range"),list=$("#sv-list"),total=$("#sv-total");
  const active=()=>root.isConnected&&S.admin&&S.auth.currentUser===user&&location.hash==="#sinhvien";
  const size=50,rows=[],classes=new Map(S.lop.map(l=>[l.id,l]));
  let page=0,done=false,busy=false,timer;
  input.value=S.q||"";
  function project(doc){
    const a=doc.data(),id=doc.id,name=a.hoTen||id,group=a.lopNienChe||"";
    const links=[...new Set(Array.isArray(a.lop)?a.lop:[])];
    const ls=links.map(k=>classes.get(k)).filter(Boolean);
    const status=ls.some(l=>!l.luuTru)?"open":ls.length?"old":"none";
    const hp=[...PNLHocPhan.sources(a,ls,S.courses).keys()].map(k=>courseOf(k).name).join(", ");
    const key=strip([id,name,group,...links,...ls.map(lopName),hp].join(" "));
    return {id,name,group,ls,status,hp,key,pwDefault:a.pwDefault,button:hpAccountButton(id,a)};
  }
  function row(r){
    const links=r.ls.map(l=>`<a href="#lop/${encodeURIComponent(l.id)}">${esc(lopName(l))}</a>${l.luuTru?' <span class="pill gray">Lưu trữ</span>':""}`);
    return `<tr><td><div class="sv"><div class="av" style="background:${avc(r.name)}">${esc(initials(r.name))}</div><div><b>${esc(r.name)}</b><span>ID: ${esc(r.id)}${r.group?" · "+esc(r.group):""}</span></div></div></td>
    <td>${links.join("<br>")||"Chưa có lớp trong hệ thống"}</td><td>${esc(r.hp)||"—"}</td>
    <td>${r.pwDefault===false?'<span class="pill">Đã đổi mật khẩu</span>':'<span class="pill warn">Mật khẩu mặc định</span>'} ${r.button}</td></tr>`;
  }
  const filtered=()=>filter.value!=="all"||!!input.value.trim();
  function paint(){
    const q=strip(input.value.trim());
    const matches=rows.filter(r=>(filter.value==="all"||r.status===filter.value)&&r.key.includes(q));
    if(done)total.textContent=rows.length+" tài khoản đã cấp, gồm cả sinh viên lớp cũ";
    page=Math.min(page,Math.max(0,Math.ceil(matches.length/size)-1));
    const start=page*size,items=matches.slice(start,start+size);
    range.textContent=items.length?(start+1)+"–"+(start+items.length)+(done?" / "+matches.length:""):"Không có kết quả.";
    list.innerHTML=items.map(row).join("");
    prev.disabled=!page;next.disabled=done&&start+size>=matches.length;
  }
  // Only a global search or filter needs to scan beyond the requested page.
  async function draw(){
    if(!active()||busy)return;
    busy=true;prev.disabled=next.disabled=true;
    try{
      while(!done&&(filtered()||rows.length<=(page+1)*size)){
        range.textContent="Đang tải danh sách…";
        let query=S.fs.collection("pnl_tk").orderBy(firebase.firestore.FieldPath.documentId());
        if(rows.length)query=query.startAfter(rows[rows.length-1].id);
        const limit=filtered()?200:(page+1)*size+1-rows.length;
        const batch=await query.limit(limit).get({source:"server"});
        if(!active())return;
        rows.push(...batch.docs.map(project));done=batch.docs.length<limit;
      }
      paint();
    }catch(e){
      if(active()){list.innerHTML="";range.textContent="Chưa tải đủ tài khoản. Bấm Làm mới để thử lại."}
    }finally{busy=false}
  }
  $("#sv-refresh").onclick=()=>viewSinhVien();
  input.oninput=()=>{S.q=input.value;page=0;clearTimeout(timer);timer=setTimeout(draw,250)};
  filter.onchange=()=>{page=0;draw()};
  prev.onclick=()=>{page--;draw()};next.onclick=()=>{page++;draw()};
  if(window.PNLTraffic)user.getIdToken().then(token=>PNLTraffic.count(FB_CFG.projectId,token,null,0))
    .then(n=>{if(active()&&!done&&Number.isFinite(n))total.textContent=n+" tài khoản đã cấp, gồm cả sinh viên lớp cũ"}).catch(()=>{});
  await draw();
}

/* ============ SINH VIÊN ============ */
/* Khung quản trị của sinh viên (18/11/2026): Trang chủ (về màn hình chính thư viện) · Bảng điều khiển · Học tập · Kiểm tra định kỳ · Bài tập · Điểm danh · Tài khoản */
const SV_RAIL=cur=>[[HOME,"home","Trang chủ thư viện"],["#sv","grade","Bảng điều khiển","home"],["#sv/hoctap","hp","Học tập","hoctap"],["#sv/kiemtra","exam","Kiểm tra định kỳ","kiemtra"],["#sv/baitap","task","Bài tập & bảng tin","baitap"],["#sv/diemdanh","qr","Điểm danh","diemdanh"],["#sv/diem","grade","Điểm các học phần","diem"],["#sv/lichsu","hist","Lịch sử hoạt động","lichsu"],["#sv/taikhoan","user","Tài khoản","taikhoan"]];
async function svLops(me){const lops=[];for(const ma of me.lop||[]){let l=S.lop.find(x=>x.id===ma);if(!l){try{const d=await S.fs.doc("pnl_dg_lop/"+ma).get();if(d.exists){l=Object.assign({id:ma},d.data());if(!l.cha)S.lop.push(l)}}catch(e){}}if(l&&!l.cha)lops.push(l)}return lops}
const svMe=()=>S.sv||{mssv:"XEM-THU",hoTen:ADMIN_NAME,lop:S.lop.filter(l=>!l.luuTru).slice(0,2).map(l=>l.id),pwDefault:false};
const svHead=(me,text)=>`<header class="top"><div class="crumb">${text}</div><div style="display:flex;align-items:center;gap:10px"><a class="btn sm" href="${HOME}">${I.home}Trang chủ</a>${S.sv?who(me.hoTen,me.mssv+" · Sinh viên"):`<div class="who"><span class="pill warn">Đang xem như sinh viên</span><a class="out" href="#home">Về quản trị</a></div>`}</div></header>`;
/* mọi đợt kiểm tra định kỳ của các lớp sinh viên học, kèm trạng thái bài làm của chính sinh viên */
async function svDgs(me,lops){const out=[];for(const l of lops){for(const e of await lopDgs(l)){let bai=null,khac=false;
    if(S.sv){try{const d=await S.fs.doc("pnl_dg_bai/"+e.id+"__"+me.mssv).get();bai=d.exists?d.data():null}catch(x){khac=x&&x.code==="permission-denied"}}
    const mo=dgMo(e),sap=!!e.open&&!mo&&dgMs(e.openAt)>Date.now();
    const act=bai&&bai.status==="da-nop"?"xong":khac?"khac":bai&&bai.status==="dang-lam"?(mo?"tiep":"dong"):mo?"lam":sap?"sap":"dong";
    out.push({e,l,bai,act,hp:dgHp(e)})}}return out}
const SV_ACT={xong:["đã nộp bài","pill"],khac:["đã làm trên máy khác","pill gray"],tiep:["đang làm dở","pill live"],lam:["đang mở","pill live"],sap:["sắp mở","pill warn"],dong:["chưa mở / đã đóng","pill gray"]};
function svDgRow(x){const e=x.e,t=SV_ACT[x.act];const go=x.act==="lam"||x.act==="tiep";
  return `<div class="row" style="align-items:center;gap:12px"><div><b>${esc(dgTen(e))}</b> <span class="${t[1]}">${t[0]}</span><br><span style="font-size:12px;color:var(--muted)">Lớp ${esc(x.l.id)} · đợt ${esc(e.id)} · ${+e.thoiGian||40} phút${dgMs(e.openAt)?" · mở "+fmtD(e.openAt):""}${dgMs(e.closeAt)?" · đóng "+fmtD(e.closeAt):""}</span></div>${go?`<a class="btn sm pri" href="${DG}?ma=${encodeURIComponent(e.id)}">${x.act==="tiep"?"Tiếp tục làm bài":"Làm bài"}</a>`:x.act==="xong"?`<a class="btn sm" href="${DG}?ma=${encodeURIComponent(e.id)}">Xem</a>`:""}</div>`}
async function viewSvHome(){const me=svMe();const lops=await svLops(me);const first=(me.hoTen||"").trim().split(/\s+/).pop();
  const [dgs,dd]=await Promise.all([svDgs(me,lops),S.sv?svDdData(me,lops):Promise.resolve({buoi:[],co:[]})]);const ddMo=dd.buoi.filter(ddOpen);
  const can=dgs.filter(x=>x.act==="lam"||x.act==="tiep"),sap=dgs.filter(x=>x.act==="sap");
  const hpCards=[...PNLHocPhan.sources(me,lops,S.courses)].map(([h,classes])=>{
    const c=courseOf(h);
    const desc=classes.map(id=>{const l=lops.find(x=>x.id===id);return "Lớp "+lopName(l)+" · "+grpOf(l)+" · "+dgs.filter(x=>x.l===l&&x.hp===h).length+" đợt kiểm tra"});
    if(PNLHocPhan.extra(me).includes(h))desc.push("Cấp riêng học liệu");
    return `<div class="row" style="align-items:center"><div><b>${esc(c.name)}</b><br><span style="font-size:12px;color:var(--muted)">${desc.map(esc).join("<br>")}</span></div><a class="btn sm" href="${courseHref(c)}">Vào học</a></div>`;
  });
  const body=`<main>${svHead(me,`<span class="sub">Chào ${esc(first)}${ddMo.length?", có "+ddMo.length+" buổi học đang điểm danh":can.length?", có "+can.length+" bài kiểm tra cần làm":", hôm nay chưa có việc gấp"}</span>`)}
  <div class="page" style="max-width:1180px">
    ${S.sv&&S.sv.pwDefault?`<div class="scard" style="border-color:var(--warn);background:var(--warn-soft);display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap"><span>Bạn đang dùng <b>mật khẩu chung của lớp</b>. Hãy đổi mật khẩu riêng để bảo vệ tài khoản.</span><a class="btn sm pri" href="#sv/taikhoan">Đổi mật khẩu</a></div>`:""}
    ${svDdBox(dd.buoi,dd.co,dd.err)}
    ${can.map(x=>`<div class="scard" style="display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;border-color:var(--navy);background:#f3f8fb"><div style="display:flex;align-items:center;gap:14px"><span class="pill live">${x.act==="tiep"?"ĐANG LÀM":"ĐANG MỞ"}</span><div><b style="display:block;font-size:15px">Kiểm tra định kỳ — ${esc(dgTen(x.e))}</b><span style="font-size:13px;color:var(--muted)">Lớp ${esc(x.l.id)} · đợt ${esc(x.e.id)}${dgMs(x.e.closeAt)?" · đóng "+fmtD(x.e.closeAt):""} · ${+x.e.thoiGian||40} phút</span></div></div><a class="btn pri" href="${DG}?ma=${encodeURIComponent(x.e.id)}">${x.act==="tiep"?"Tiếp tục làm bài":"Vào làm bài"}</a></div>`).join("")}
    <section><h2 class="sec">Các mục của bạn</h2><div class="grid4">
      <a href="#sv/hoctap" class="stile"><span class="ic">${I.hp}</span><b>Học tập</b><span>${hpCards.length} học phần · ôn tập, tóm tắt, mind map, tài liệu</span></a>
      <a href="#sv/kiemtra" class="stile"><span class="ic">${I.exam}</span><b>Kiểm tra định kỳ</b><span>${can.length?can.length+" bài cần làm":"Chưa có bài đang mở"} · ${dgs.length} đợt của các lớp</span></a>
      <a href="#sv/baitap" class="stile"><span class="ic">${I.task}</span><b>Bài tập &amp; bảng tin</b><span>Bài được giao, hạn nộp, thông báo của lớp</span></a>
      <a href="#sv/diem" class="stile"><span class="ic">${I.grade}</span><b>Điểm các học phần</b><span>Kiểm tra thường xuyên (chuyên cần) và kiểm tra định kỳ của bạn</span></a>
      <a href="#sv/diemdanh" class="stile"><span class="ic">${I.qr}</span><b>Điểm danh</b><span>Có mặt ${dd.co.length}/${dd.buoi.filter(b=>b.trangThai!=="huy").length} buổi · quét QR hoặc nhập mã buổi</span></a>
    </div></section>
    <div class="grid2"><section class="scard"><h2 class="sec">Lớp và học phần đang học</h2>${hpCards.join("")||(lops.length?'<p class="note">Lớp của bạn chưa được gán học phần.</p>':'<p class="note">Bạn chưa được xếp vào lớp nào. Hãy báo giảng viên.</p>')}</section>
    <section class="scard"><h2 class="sec">Bài kiểm tra cần làm</h2>${can.concat(sap).map(svDgRow).join("")||'<div class="row"><span>Chưa có bài kiểm tra nào đang mở.</span><a class="btn sm" href="#sv/kiemtra">Xem tất cả</a></div>'}</section></div></div></main>`;
  $("#app").innerHTML=rail(SV_RAIL(),true,"home")+body;bindOut();bindSvDd(me,lops,()=>viewSvHome());grantHomeSession().catch(()=>{});if(typeof svPbTile==="function")svPbTile(me,lops).catch(()=>{});if(typeof svTinKhung==="function")svTinKhung(me,lops).catch(()=>{})}
// Bộ lọc chỉ dành cho màn hình trong học phần. Không thu hẹp phiên ở grantHomeSession.
const svParams=new URLSearchParams(location.search);
const svScope=svParams.has("hp")&&svParams.get("nhung")==="1"
  ? {hp:svParams.get("hp"),ma:svParams.get("lop")} : null;
function svScopeOK(){
  if(!svScope)return true;
  const {hp,ma}=svScope;
  const l=S.lop.find(x=>x.id===ma);
  return !!(hp&&ma&&S.sv?.lop?.includes(ma)&&l&&!l.cha&&lopHps(l).includes(hp))
}
async function svPageClasses(me){
  const classes=await svLops(me);
  return !svScope?classes:classes.filter(l=>l.id===svScope.ma&&lopHps(l).includes(svScope.hp))
}
function svMatches(hp){
  if(!svScope)return true;
  if(hp)return (hp==="luat-dan-su-tu-luan"?"luat-dan-su":hp)===svScope.hp;
  const l=S.lop.find(x=>x.id===svScope.ma);
  return !!l&&lopHps(l).length===1&&lopHps(l)[0]===svScope.hp
}
async function viewSvKiemTra(){const me=svMe();const lops=await svPageClasses(me);const dgs=(await svDgs(me,lops)).filter(x=>svMatches(x.hp));const by={};dgs.forEach(x=>(by[x.hp]=by[x.hp]||[]).push(x));
  const body=`<main>${svHead(me,`<a class="back" href="#sv">${I.back}Bảng điều khiển</a><span class="sep">/</span><span class="sub">Kiểm tra định kỳ</span>`)}
  <div class="page" style="max-width:1000px"><h1 class="t">Kiểm tra định kỳ</h1>
    ${Object.keys(by).length?Object.entries(by).map(([h,xs])=>{const c=courseOf(h)||{name:dgTen(xs[0].e)};return `<section class="scard"><h2 class="sec" style="margin-top:0">${esc(c.name)}</h2>${xs.map(svDgRow).join("")}</section>`}).join("")
      :`<div class="empty">${lops.length?"Các lớp của bạn chưa có đợt kiểm tra định kỳ nào.":"Bạn chưa được xếp vào lớp nào."}</div>`}
    <p class="note">Mỗi bài làm một lần bằng tài khoản này. Đợt chỉ làm được khi giảng viên mở và trong khung giờ; điểm kiểm tra định kỳ từ 9 trở lên và nộp sớm (30 bạn đầu) được cộng vào điểm kiểm tra thường xuyên.</p></div></main>`;
  $("#app").innerHTML=rail(SV_RAIL(),true,"kiemtra")+body;bindOut()}
/* Dọn điểm mồ côi (30/11/2026): điểm đã công bố (pnl_kq) của đợt đã xóa hoặc của lớp gốc không còn là đề kiểm tra
   → gỡ khi quản trị đăng nhập, để sinh viên chỉ thấy điểm của đợt đang có. Không đụng bài làm (pnl_dg_bai). */
async function donKqMoCoi(){if(!S.admin)return 0;const db=S.fs;const by={};
  (await db.collection("pnl_kq").get()).docs.forEach(d=>{const x=d.data();if(x.an)return;const t=String(x.dot||d.id.split("__")[0]);(by[t]=by[t]||[]).push(d)});
  /* dòng chưa có điểm: xóa; dòng ĐÃ CÓ điểm (dấu vết duy nhất của điểm đợt cũ): giữ lại, chỉ ẩn với sinh viên (an:true) để còn khôi phục */
  const del=[];for(const [dot,ds] of Object.entries(by)){const s=await db.doc("pnl_dg_lop/"+dot).get();if(!s.exists||!dgLaDe(s.data()))del.push(...ds)}
  for(let i=0;i<del.length;i+=400){const b=db.batch();del.slice(i,i+400).forEach(d=>d.data().ktdk!=null?b.set(d.ref,{an:true},{merge:true}):b.delete(d.ref));await b.commit()}
  if(del.length)console.info("Đã gỡ "+del.length+" dòng điểm của đợt không còn tồn tại");return del.length}
/* 30/11/2026: thống nhất thuật ngữ "Kiểm tra định kỳ" — đổi tên lưu cũ "Đánh giá định kỳ" trong pnl_dg_lop */
async function doiTenKtdk(){if(!S.admin)return;const cu=[...S.lop,...(S.dg||[])].filter(l=>/Đánh giá định kỳ/.test(l.hocPhanTen||""));
  for(const l of cu){const t=l.hocPhanTen.replace(/Đánh giá định kỳ/g,"Kiểm tra định kỳ");try{await S.fs.doc("pnl_dg_lop/"+l.id).set({hocPhanTen:t},{merge:true});l.hocPhanTen=t}catch(e){}}}
/* Điểm các học phần (24/11/2026): đọc pnl_kq — quy tắc máy chủ chỉ trả điểm của chính sinh viên đang đăng nhập.
   Điểm được ghi khi giảng viên mở Bảng điểm của lớp; đã làm tròn (dưới 0,5 bỏ, từ 0,5 lấy 0,5). */
async function viewSvDiem(){const me=svMe();let xs=[],err="";
  if(S.sv){try{xs=(await S.fs.collection("pnl_kq").where("mssv","==",me.mssv).get()).docs.map(d=>d.data()).filter(x=>!x.an)}catch(x){err=x&&x.code==="permission-denied"?"Máy chủ dữ liệu chưa mở quyền xem điểm (giảng viên cần cập nhật quy tắc) hoặc phiên đăng nhập đã hết hạn — đăng xuất rồi đăng nhập lại.":errMsg(x)}}
  if(svScope)xs=xs.filter(x=>x.maLop===svScope.ma&&svMatches(x.hp));
  const f=v=>v==null?"—":String(v).replace(".",",");const by={};xs.forEach(x=>(by[x.hp||x.hpTen||"khac"]=by[x.hp||x.hpTen||"khac"]||[]).push(x));
  const sec=Object.entries(by).map(([h,rs])=>{const c=courseOf(h)||{name:rs[0].hpTen||h};rs.sort((a,b)=>String(a.dot).localeCompare(String(b.dot)));
    return `<section class="scard"><h2 class="sec" style="margin-top:0">${esc(c.name||rs[0].hpTen||h)}</h2><div class="tbl"><table><thead><tr><th>Lớp</th><th>Đợt kiểm tra</th><th style="text-align:center">Có mặt</th><th style="text-align:center">Dấu tích</th><th style="text-align:center">Kiểm tra thường xuyên</th><th style="text-align:center">Kiểm tra định kỳ</th><th style="text-align:center">Bài làm</th></tr></thead><tbody>
      ${rs.map(x=>`<tr><td><b>${esc(x.maLop)}</b>${x.tenLop&&x.tenLop!==x.maLop?"<br><span style=\"font-size:12px;color:var(--muted)\">"+esc(x.tenLop)+"</span>":""}</td><td>${esc(x.dot)}</td><td style="text-align:center">${x.tongBuoi?x.coMat+"/"+x.tongBuoi:"—"}</td><td style="text-align:center">${x.tich?x.tich+" ("+(x.tich>0?"+":"")+f(x.tich*0.5)+")":"—"}</td><td style="text-align:center"><b>${f(x.kttx)}</b></td><td style="text-align:center"><b>${x.ktdk!=null?f(x.ktdk):x.cho?'<span class="pill warn">chờ chấm</span>':x.bai==="dang"?'<span class="pill gray">đang làm</span>':'<span class="pill gray">chưa làm</span>'}</b></td><td style="text-align:center">${x.xem?`<button type="button" class="btn sm" data-xem="${esc(x.dot)}">Xem lại bài</button>`:x.ktdk!=null?'<span style="font-size:12px;color:var(--muted)">xem được khi bài kiểm tra đóng</span>':"—"}</td></tr>`).join("")}</tbody></table></div></section>`}).join("");
  const body=`<main>${svHead(me,`<a class="back" href="#sv">${I.back}Bảng điều khiển</a><span class="sep">/</span><span class="sub">Điểm các học phần</span>`)}
  <div class="page" style="max-width:1000px"><h1 class="t">${svScope?"Điểm học phần":"Điểm các học phần"}</h1>
    ${err?`<div class="empty" style="text-align:left;border-color:var(--warn);background:var(--warn-soft);color:var(--warn)">${esc(err)}</div>`:""}
    ${!S.sv?'<div class="empty">Đang xem như sinh viên: trang này chỉ hiện điểm khi sinh viên đăng nhập bằng tài khoản của mình.</div>':sec||(err?"":'<div class="empty">Chưa có điểm được công bố. Điểm hiện ở đây sau khi giảng viên chấm và mở bảng điểm của lớp.</div>')}
    <p class="note">Chỉ bạn xem được điểm của mình. <b>Kiểm tra thường xuyên</b> = điểm điểm danh (đủ buổi = 7, vắng −0,5/buổi) + mỗi lần phát biểu / dấu tích trên ảnh/file điểm danh +0,5 (gọi mà không có mặt hoặc không trả lời: −0,5/lần) + thưởng kiểm tra định kỳ (từ 9: +0,5; từ 9,5: +1) + nộp sớm (30 bạn đầu) +0,5 + hoàn thành bài giảng e-learning (mỗi bài +0,25, tối đa +1, giảng viên có thể đặt khác), tối đa 10. Điểm làm tròn: phần lẻ dưới 0,5 bỏ, từ 0,5 lấy 0,5 (VD 8,45 → 8,0; 8,69 → 8,5). Thắc mắc về điểm, báo giảng viên.</p></div></main>`;
  $("#app").innerHTML=rail(SV_RAIL(),true,"diem")+body;bindOut();if(S.sv&&window.PNK)PNK.log("xem-diem",{nd:xs.length+" đợt có điểm"},{once:"diem",ms:36e5});
  $$("[data-xem]").forEach(b=>b.onclick=()=>{const x=xs.find(y=>y.dot===b.dataset.xem);if(!x||!x.xem)return;window.PNK&&PNK.log("xem-lai",{dot:x.dot,hp:x.hp},{once:x.dot,ms:6e5});const dlg=$("#dlg");dlg.className="wide";dlg.style.maxWidth="min(1000px,96vw)";
    /* nội dung do trang quản trị sinh ra (đã thoát ký tự), quy tắc máy chủ chỉ cho quản trị ghi */
    dlg.innerHTML=`<div class="dh"><h3>Xem lại bài · ${esc((courseOf(x.hp)||{}).name||x.hpTen||x.hp||"")} · ${esc(x.dot)}</h3><button type="button" class="x" data-x aria-label="Đóng">×</button></div><div class="rv">${x.xem}</div><div class="df"><button type="button" class="btn" id="rv-in">In / lưu PDF</button><button type="button" class="btn pri" data-x>Đóng</button></div>`;
    dlg.showModal();$$("[data-x]",dlg).forEach(y=>y.onclick=()=>{dlg.style.maxWidth="";dlg.close()});$("#rv-in",dlg).onclick=()=>window.print()})}
async function viewSvHocTap(){const me=svMe();const lops=await svLops(me);
  const TASKS=[["Tóm tắt lý thuyết","map"],["Mind map","map"],["Câu hỏi lý thuyết","de"],["Câu hỏi tình huống","task"],["Thi thử","exam"],["Văn bản, án lệ","bank"]];
  const body=`<main>${svHead(me,`<a class="back" href="#sv">${I.back}Bảng điều khiển</a><span class="sep">/</span><span class="sub">Học tập</span>`)}
  <div class="page"><h1 class="t">Học tập</h1>${(()=>{const hp=PNLHocPhan.sources(me,lops,S.courses);const ids=[...hp.keys()];
    return ids.length?`<div class="grid4">${ids.map(id=>{const c=courseOf(id)||{id,name:id,c:"#1d5677"};return `<article class="hp"><div class="cover" style="background:${esc(c.c||"#1d5677")}">${esc(c.name)}</div><div class="body"><div class="meta"><span>${hp.get(id).length?"Lớp "+esc(hp.get(id).join(", ")):"Cấp riêng học liệu"}</span></div><div class="tags">${TASKS.map(t=>`<span class="tag">${t[0]}</span>`).join("")}</div><div class="act"><a href="${courseHref(c)}" class="pri" data-vao>Vào học</a></div></div></article>`}).join("")}</div>`
    :lops.length?'<div class="empty">Lớp của bạn chưa được gán học phần nào. Báo giảng viên.</div>':'<div class="empty">Bạn chưa được xếp vào lớp nào.</div>'})()}
  <p class="note">Vào học mở web ôn tập của học phần trên trang thư viện; các học phần cấp riêng chỉ mở học liệu.</p></div></main>`;
  $("#app").innerHTML=rail(SV_RAIL(),true,"hoctap")+body;bindOut();await grantHomeSession()}
async function viewSvTaiKhoan(){const me=svMe();const lops=await svLops(me);
  const body=`<main>${svHead(me,`<a class="back" href="#sv">${I.back}Bảng điều khiển</a><span class="sep">/</span><span class="sub">Tài khoản</span>`)}
  <div class="page" style="max-width:900px"><h1 class="t">Tài khoản</h1>
    <div class="grid2"><section class="scard"><h2 class="sec">Thông tin</h2><div class="row"><span>Họ và tên</span><b>${esc(me.hoTen)}</b></div><div class="row"><span>ID (mã sinh viên)</span><b>${esc(me.mssv)}</b></div>${me.lopNienChe?`<div class="row"><span>Lớp niên chế</span><b>${esc(me.lopNienChe)}</b></div>`:""}<div class="row"><span>Lớp học phần</span><b style="text-align:right">${lops.map(l=>esc(l.id)).join("<br>")||"—"}</b></div><div class="row"><span>Mật khẩu</span>${me.pwDefault?'<span class="pill warn">đang dùng mật khẩu chung của lớp</span>':'<span class="pill">đã đổi riêng</span>'}</div></section>
    <section class="scard"><h2 class="sec">Đổi mật khẩu</h2>${S.sv?`<form id="f-pw" style="display:flex;flex-direction:column;gap:12px"><div class="fld"><label for="p-old">Mật khẩu hiện tại</label><input id="p-old" type="password" autocomplete="current-password" required></div><div class="fld"><label for="p-new">Mật khẩu mới (từ 6 ký tự)</label><input id="p-new" type="password" autocomplete="new-password" minlength="6" required></div><div class="fld"><label for="p-new2">Nhập lại mật khẩu mới</label><input id="p-new2" type="password" autocomplete="new-password" minlength="6" required></div><p class="err" id="p-err"></p><button type="submit" class="btn pri" style="justify-content:center">Đổi mật khẩu</button></form><p class="note" style="margin-top:10px">Quên mật khẩu riêng: báo giảng viên bấm <b>Đặt lại</b>, mật khẩu sẽ về mật khẩu chung của lớp.</p>`:'<p class="note">Đang xem thử với tư cách quản trị — không đổi được mật khẩu ở đây.</p>'}</section></div></div></main>`;
  $("#app").innerHTML=rail(SV_RAIL(),true,"taikhoan")+body;bindOut();const f=$("#f-pw");if(!f)return;
  f.onsubmit=async e=>{e.preventDefault();const err=$("#p-err");err.textContent="";const o=$("#p-old").value,n=$("#p-new").value,n2=$("#p-new2").value;if(n!==n2){err.textContent="Hai lần nhập mật khẩu mới chưa giống nhau.";return}if(n===o){err.textContent="Mật khẩu mới phải khác mật khẩu hiện tại.";return}
    const btn=$("button",f);btn.disabled=true;try{const k=S.sv.mssv;const hOld=await pwHash(k,o),hNew=await pwHash(k,n);
      /* xác nhận mật khẩu hiện tại bằng cách ghi lại phiên với băm cũ (quy tắc đối chiếu), rồi đổi băm trong tài khoản và phiên */
      try{await S.fs.doc("pnl_phien/"+S.sv.uid).set({mssv:k,h:hOld,at:FV().serverTimestamp()})}catch(x){if(x.code==="permission-denied")throw new Error("Mật khẩu hiện tại chưa đúng.");throw x}
      await S.fs.doc("pnl_tk/"+k).update({pw:hNew,pwDefault:false,doiLuc:FV().serverTimestamp()});window.PNK&&PNK.log("doi-mk");await S.fs.doc("pnl_phien/"+S.sv.uid).set({mssv:k,h:hNew,at:FV().serverTimestamp()});
      S.sv.pwDefault=false;store.set(SV_KEY,S.sv);toast("Đã đổi mật khẩu. Lần sau đăng nhập bằng mật khẩu mới.");f.reset();render()}
    catch(x){err.textContent=x.message||errMsg(x)}finally{btn.disabled=false}}}

/* ============ điều hướng ============ */
function render(){closeMenu();const h=decodeURIComponent((location.hash||"").slice(1));const p=h.split("/");
  if(svScope&&(!svScopeOK()||p[0]!=="sv"||!["diem","diemdanh","kiemtra","baitap"].includes(p[1]))){
    $("#app").innerHTML='<main class="page"><p class="empty">Phiên đăng nhập hoặc lớp học không còn phù hợp. <a target="_top" href="../index.html">Quay lại thư viện</a></p></main>';
    return
  }
  if(!S.admin&&new URLSearchParams(location.search).get("out")==="1"){(S.sv||S.gv?logout():Promise.resolve()).catch(()=>{}).then(()=>{store.del(SV_KEY);store.del(GV_KEY);const h=store.get(HOME_KEY);if(h&&(h.sv||h.gv))store.del(HOME_KEY);location.href=HOME});return}
  if(staff()){if(!S.loaded)return;if(p[0]==="dd")return viewQrCheckin(p[1],p[2]);
    if(!S.admin&&(GV_AN.includes(p[0])||p[0]==="sv")){if(p[0]!=="home")location.hash="#home";return viewHome()}
    if(p[0]==="sv")return svRoute(p);if(p[0]==="giangvien")return viewGiangVien();if(p[0]==="taikhoan")return viewGvTaiKhoan();
    if(p[0]==="lop"&&p[1]&&p[1]!=="luu-tru"&&!gvLop(p[1]))return viewLop();
    if((p[0]==="hocphan"||p[0]==="nganhang")&&p[1]&&!gvHp(p[1])){location.hash="#"+p[0];return}
    if(p[0]==="lop"&&p[1]&&p[1]!=="luu-tru")return viewLopDetail(p[1],p[2],p[3]);if(p[0]==="lop")return viewLop();
    if(p[0]==="hocphan")return viewHocPhan(p[1]);if(p[0]==="nganhang"&&p[1]&&p[2]==="de")return viewDeNh(p[1],p[3]);if(p[0]==="nganhang")return viewNganHang(p[1]);if(p[0]==="hethong")return viewHeThong();if(p[0]==="dg"||p[0]==="mo")return viewMo();if(p[0]==="thongke"&&S.admin)return viewUsageStats();if(p[0]==="sinhvien")return viewSinhVien();if(p[0]==="gopy")return viewGopY();return viewHome()}
  if(S.sv){if(window.PNLTraffic)void PNLTraffic.record("_site");try{sessionStorage.removeItem("pnl-dn")}catch(e){}if(new URLSearchParams(location.search).get("ve")==="dg"){location.href=DG;return}if(p[0]==="dd")return viewQrCheckin(p[1],p[2]);return svRoute(p)}
  if(p[0]==="dd")return viewQrCheckin(p[1],p[2]);
  viewLogin()}
function svRoute(p){if(p[1]!=="phatbieu"&&typeof SVPB_NGHE!=="undefined"&&SVPB_NGHE){SVPB_NGHE();SVPB_NGHE=null}return p[1]==="phatbieu"?viewSvPhatBieu():p[1]==="lichsu"?viewSvLichSu():p[1]==="diem"?viewSvDiem():p[1]==="kiemtra"?viewSvKiemTra():p[1]==="hoctap"?viewSvHocTap():p[1]==="taikhoan"?viewSvTaiKhoan():p[1]==="diemdanh"?viewSvDiemDanh():p[1]==="baitap"?viewSvBaiTap():viewSvHome()}
window.addEventListener("hashchange",()=>{const h=location.hash;const keep=h.includes("#lop/")||h.startsWith("#hocphan")||h.startsWith("#gopy")||h.startsWith("#sinhvien");if(!keep||h==="#sinhvien")S.q="";render()});

/* ============ khởi động ============ */
(async function init(){$("#app").innerHTML=`<div class="login"><div class="box" style="grid-template-columns:1fr;max-width:420px"><div class="form" style="text-align:center"><p class="note">Đang kết nối…</p></div></div></div>`;
  try{firebase.initializeApp(FB_CFG);S.fs=firebase.firestore();S.auth=firebase.auth()}catch(e){$("#app").innerHTML=`<div class="login"><div class="box" style="grid-template-columns:1fr;max-width:480px"><div class="form"><h2>Không kết nối được máy chủ dữ liệu</h2><p class="note">${esc(e.message||e)}</p><a class="btn" href="${HOME}">Về trang chủ</a></div></div></div>`;return}
  S.sv=store.get(SV_KEY,null);S.gv=S.sv?null:store.get(GV_KEY,null);await loadCourses();
  let first=true;
  S.auth.onAuthStateChanged(async u=>{S.user=u;const adm=fbIsAdmin(u);
    if(adm&&!S.admin){S.admin=true;S.loaded=false;render();await Promise.all([loadHp(),loadLop()]);S.loaded=true;if(!location.hash||location.hash==="#")location.hash="#home";render();if(typeof rsCheck==="function")rsCheck().then(ok=>{if(ok!==false&&typeof nhAutoSync==="function")nhAutoSync();if(ok!==false&&typeof dtCongNhan==="function")dtCongNhan().catch(()=>{}).then(()=>S.suaP).then(()=>{if(typeof datLaiDe==="function")return datLaiDe()}).catch(e=>console.warn("datLaiDe",e)).then(()=>typeof gopNopCu==="function"&&gopNopCu()).catch(e=>console.warn("gopNopCu",e)).then(donKqMoCoi).catch(e=>console.warn("donKqMoCoi",e)).then(doiTenKtdk).catch(e=>console.warn("doiTenKtdk",e))});S.suaP=suaLopDeCu().catch(e=>console.warn("suaLopDeCu",e));nhapDiemDanhGiay().catch(e=>console.warn("diem danh giay",e));moLaiTheoLenh().catch(e=>console.warn("moLaiTheoLenh",e));apQuyTacLenh().catch(e=>console.warn("apQuyTacLenh",e));return}
    if(!adm&&S.admin){S.admin=false;S.loaded=false;if(typeof rsBar==="function")rsBar()}
    S.admin=adm;
    if(first){first=false;if(!adm&&!u){try{await S.auth.signInAnonymously()}catch(e){}return}}
    if(S.busy)return;
    if(!adm&&S.sv&&await svCheckSession()&&store.get(HOME_KEY)?.courses?.some(id=>!S.courses.some(c=>c.id===id)))await loadHp();
    if(!adm&&S.gv&&!S.loaded){if(await gvCheckSession()){render();await Promise.all([loadHp(),loadLop()]);S.loaded=true;if(!location.hash||location.hash==="#")location.hash="#home"}}
    render()})})();
