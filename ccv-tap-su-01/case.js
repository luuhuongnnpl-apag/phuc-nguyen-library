const $=id=>document.getElementById(id), fresh=()=>({n:1,bonus:0,errors:0,sign:0,ask:0,docs:[],form:{}});let q=fresh(),busy=false;
const office='../hanh-trinh-nghe-luat-3d.html?entry=city&v=vpcc26';
const playerId=PNLProfile.read()?.characterId;
const player=playerId&&PNLDaily.touch(playerId);
if(player?.career.rankId!=='INTERN'){
 document.querySelector('main').inert=true;
 location.replace(office);
 throw Error('Cần đăng ký tập sự trước.');
}
const params=new URLSearchParams(location.search);
const requested=params.get('case'),second=requested==='02',car=requested==='03';
const item=PNLPractice.internCases.find(x=>x.number===requested);
const caseKey=item?.id,guide=item?.station==='tuan'?'tuan':'oanh';
const batch=item?.scores?createBatch(item):null;
const selected=PNLDaily.activeInternCase(player.ledger);
const selectionVersion=player.ledger.internSelection?.version??0;
if(!item||selected!==caseKey&&(selected||player.ledger[caseKey]?.state?.n!==27)){
 document.querySelector('main').inert=true;
 location.replace(office+'&meet='+guide);
 throw Error('Chọn hồ sơ tại bàn công chứng viên.')
}
const caseNumber=requested;
const entry=player.ledger[caseKey];
document.title='Hồ sơ '+caseNumber+' · VPCC Phúc Nguyên';
document.querySelector('header button').textContent='Hồ sơ '+caseNumber;
function meetOanh(){pending.then(()=>PNLSync.go(office+'&meet='+guide))}
let revision=entry?.revision??0, replay=!!entry?.award, failed=false, pending=Promise.resolve();
if(entry&&!entry.state){
 document.querySelector('main').inert=true;
 $('save').textContent='Không đọc được hồ sơ. Đã giữ bản gốc.';
 throw Error('Hồ sơ chưa có trạng thái hợp lệ.')
}
if(entry?.state){
 const r=entry.state;
 if((batch&&!batch.valid(r,entry))||(car&&!case03.valid(r,entry))||(second&&!case02.valid(r,entry))||!Number.isInteger(r.n)||r.n<1||r.n>27||!Array.isArray(r.docs)||!r.form||
    ![0,-20,20].includes(r.bonus)||![r.ask,r.errors,r.sign].every(Number.isSafeInteger)){
  document.querySelector('main').inert=true;
  $('save').textContent='Hồ sơ lỗi. Dữ liệu gốc vẫn được giữ.';
  throw Error('Hồ sơ không hợp lệ')
 }
 q=r;
}
function leaveCase(){pending.then(()=>PNLSync.go(office))}
function persist(){
 const snapshot=JSON.parse(JSON.stringify(q));
 $('save').textContent='Đang lưu…';
 pending=pending.then(()=>{
  if(failed)return;
  const write=()=>{revision=(batch?PNLDaily.saveBatch:car?PNLDaily.saveCar:second?PNLDaily.saveCase02:PNLDaily.saveCase01)(playerId,revision,snapshot,selectionVersion);$('save').textContent=PNLSync.local?'Đã lưu trên máy':'Hồ sơ '+caseNumber};
  return navigator.locks?navigator.locks.request('pnl.'+caseKey+'.'+playerId,write):write()
 }).catch(e=>{
  failed=true;document.querySelector('main').inert=true;
  $('save').textContent='Chưa lưu được';
  $('log').textContent=e.message+' Tải lại để kiểm tra tiến độ đã lưu.';
  box.showModal();
 });
}
document.addEventListener('change',e=>{
 if(batch)return;
 if(e.target.type!=='checkbox')return;
 q[q.n===8?'docs':'archive']=[...document.querySelectorAll('input')].flatMap((x,i)=>x.checked?[i]:[]);
 persist()
});
const names=batch?batch.names:car?case03.names:second?case02.names:['Lễ tân Linh','Đoàn Gia Hứa','Kế toán Hằng','Lưu trữ Vy','CCV Oanh','Ông Hùng','Bà Lan','Anh Khoa'];
const portrait=i=>car?case03.portrait(i):second?case02.portrait(i):i;
const say=(i,t)=>batch?batch.say(i,t):'<article><div class="row"><img src="'+portrait(i)+'.webp"><b>'+names[i]+'</b></div>'+t+'</article>';
function requestDocuments(greeting,civilStatus,property,other=''){
 const groups=[
  ['Giấy tờ tùy thân của các bên',''],
  ['Giấy tờ nhân thân của các bên',civilStatus],
  ['Giấy tờ về tài sản được giao dịch',property],
  ['Các giấy tờ khác (nếu có)',other]
 ];
 return say(1,greeting+'<ul class="documents">'+groups.map(([label,detail])=>
  '<li><strong>'+label+'</strong>'+(detail?'<div>'+detail+'</div>':'')+'</li>').join('')+'</ul>')
}
const btn=(label,fn='next()',cl='go')=>'<button class="'+cl+'" onclick="'+fn+'">'+label+'</button>';
function journal(){if(batch)return batch.journal();if(car)return case03.journal();if(second)return case02.journal();let n=q.n;$('log').textContent='HỒ SƠ 01  ·  CHUYỂN NHƯỢNG QSDĐ\n\n'+[n>2?'Người hướng dẫn · CCV Oanh':'Đến bàn CCV Oanh nhận việc.',n>5?'100 m² tại phường Nghĩa Đô. Ông Nguyễn Văn Hùng chuyển nhượng cho anh Lê Minh Khoa.':'',n>7?'Đã nhận hai căn cước và bản photo giấy chứng nhận.':'',n>=10?'Đã đối chiếu bản chính, thông tin kết hôn và căn cước bà Trần Thị Lan. Hai vợ chồng cùng chuyển nhượng.':'',q.ask&1?'Giá thực tế 3 tỷ đồng.':'',q.ask&2?'Chuyển khoản sau khi ký.':'',q.ask&4?'Bên bán chịu thuế TNCN, bên mua chịu phí công chứng.':'',n>13?'Đã soạn dự thảo. Số người đã ký · '+q.sign+'/3':'',n>20?'Kế toán đã nhận 2.200.000 đồng.':'',n>24?'Vy đã xác nhận lưu hồ sơ.':'',n>26?'Oanh đã xác nhận hoàn thành.':''].filter(Boolean).join('\n\n');box.showModal()}
function resetAsk(){$('log').innerHTML='Xóa tiến độ riêng của Hồ sơ '+caseNumber+' (giữ nguyên thưởng đã nhận) và chơi lại từ đầu?'+btn('Bắt đầu lại','restart()');box.showModal()}
function restart(){if(!replay&&q.n!==27)return;replay=true;q=fresh();q.practiceOnly=true;busy=false;box.close();persist();render();arrange(true)}
function next(){if(busy||failed||q.n>=27||batch&&!batch.canAdvance(q)||car&&!case03.canAdvance()||second&&!case02.canAdvance())return;q.n++;persist();render();arrange(false);if((car||batch)&&q.n===27)pending.then(()=>{if(!failed&&q.n===27)journal()})}
function fail(t){q.errors++;persist();$('note').textContent=t;$('note').scrollIntoView({block:'nearest'})}
function checkDocs(){q.docs=[...document.querySelectorAll(':checked')].map(e=>+e.value);if(!q.docs.includes(2))return fail('Oanh · Hứa kiểm tra lại tình trạng hôn nhân của bên bán nhé.');if(!q.docs.includes(0))return fail('Bản photo chưa đủ để đối chiếu trong hồ sơ này.');if(q.docs.length!==2)return fail('Anh Khoa đã xác nhận chưa kết hôn. Chỉ yêu cầu tài liệu phù hợp với thông tin đã có.');next()}
function ask(i){q.ask|=i;persist();render();if(second&&q.ask===15)arrange(false)}
function price(ok){if(!q.decided){q.bonus=ok?20:-20;q.decided=true;persist()}if(!ok){render();return fail('Oanh · Ghi sai giá có thể dẫn đến rủi ro về thuế và tranh chấp khi chứng minh số tiền thực trả. Hứa hãy trao đổi lại.')}next()}
function field(k,a){return '<select aria-label="'+a[0]+'" onchange="q.form.'+k+'=this.selectedIndex;persist()">'+a.map((t,i)=>'<option '+(q.form[k]===i?'selected':'')+'>'+t+'</option>').join('')+'</select>'}
function selectedPrice(){return String(q.form.price??'').replace(/[., ]/g,'')}
function priceOptions(){
 const options=[1,2,3].map(v=>{
  const amount=String(v*1000000000);
  return '<label><input type="radio" name="transferPrice" value="'+amount+'" '+(selectedPrice()===amount?'checked':'')+' onchange="q.form.price=this.value;persist()"> '+v+'.000.000.000 đồng</label>'
 });
 return '<fieldset><legend>Giá chuyển nhượng · Chọn một mức</legend>'+options.join('')+'</fieldset>'
}
function draft(){let f=q.form;if(f.a!==2)return fail('Kiểm tra đủ người chuyển nhượng theo hồ sơ đã bổ sung.');if(f.b!==1)return fail('Kiểm tra lại bên nhận chuyển nhượng.');if(!document.querySelector('input[name=transferPrice]:checked'))return fail('Hãy tích chọn một mức giá chuyển nhượng.');if(selectedPrice()!=='3000000000')return fail('Giá chưa khớp với số tiền thực tế hai bên xác nhận.');if(f.pay!==2||f.tax!==1)return fail('Mở Hồ sơ 01 để đối chiếu phương thức thanh toán và thỏa thuận thuế, phí.');next()}
function signOne(){if(q.sign<3)q.sign++;persist();render()}
function render(){
document.querySelector('footer button:last-child').hidden=q.n!==27&&!replay;
let n=q.n, h='',s='';function page(t,b,l,fn){h=t;s=b+(l?btn(l,fn):'')}
$('area').textContent=n>=(car||batch?19:18)&&n<=24?'Phòng hành chính':'Phòng nghiệp vụ';
$('score').textContent=(q.bonus+(n===27?150:0))+' EXP  ·  '+(n===27?50:0)+' uy tín';
$('stage').textContent=n<4?'01   NHẬN VIỆC':n<11?'02   TIẾP KHÁCH':n<18?'03   SOẠN VÀ KÝ':n<27?'04   BÀN GIAO':'ĐÃ HOÀN THÀNH';
$('step').textContent='Bước '+Math.min(n,26)+'/26';$('bar').value=n-1;
if(batch)batch.page(page);else if(car)case03.page(page);else if(second)case02.page(page);else switch(n){
case 1:page('Giao dịch đất đai đầu tay','<p>Chuyển nhượng quyền sử dụng đất</p>'+say(4,'Hứa ơi, cô có một hồ sơ cần em hỗ trợ. Em đến bàn cô nhé!')+'<small>Chạm dấu ! trên bàn Oanh hoặc dùng nút bên dưới.</small>','Đến gặp cô Oanh');break;
case 2:page('Chuyển nhượng QSDĐ',say(4,'Em tiếp khách, rà soát giấy tờ và báo cáo cô trước khi soạn dự thảo nhé.')+'<p>Thưởng hoàn thành · 150 EXP và 50 uy tín</p>','Nhận nhiệm vụ');break;
case 3:page('Chào đón khách',say(0,'Cháu chào ông Hùng, em chào anh Khoa. Chào mừng ông và anh đến Văn phòng công chứng Phúc Nguyên ạ!'),'Bắt đầu tiếp khách');break;
case 4:page('Mở đầu cuộc gặp','<p>Chọn lời chào của Hứa.</p>'+btn('Cháu chào ông và anh. Hai người muốn văn phòng hỗ trợ việc gì ạ?')+btn('Mời hai người ký ngay để tiết kiệm thời gian.',"fail('Hãy làm rõ yêu cầu trước khi đề nghị ký.')",' '));break;
case 5:page('Yêu cầu của khách',say(5,'Tôi muốn bán thửa đất 100 m² ở phường Nghĩa Đô cho cậu Khoa. Nhờ văn phòng công chứng giúp.')+say(7,'Tôi là Lê Minh Khoa, bên nhận chuyển nhượng. Tôi chưa kết hôn.'),'Ghi nhận yêu cầu');break;
case 6:page('Đề nghị xuất trình',requestDocuments('Xin ông và anh cho cháu xem các giấy tờ sau ạ.','Giấy tờ về tình trạng hôn nhân.','Bản chính Giấy chứng nhận quyền sử dụng đất.'),'Yêu cầu cung cấp hồ sơ');break;
case 7:page('Giấy tờ trên bàn',say(5,'Sổ chỉ đứng tên tôi. Tôi mua đất sau khi cưới, bằng tiền chung của hai vợ chồng.')+'<article>✓ Căn cước Nguyễn Văn Hùng<br>✓ Căn cước Lê Minh Khoa<br>▤ Giấy chứng nhận QSDĐ · bản photo</article>','Rà soát hồ sơ');break;
case 8:page('Cần bổ sung gì?','Trong tình huống này, văn phòng chưa tra cứu được dữ liệu điện tử.'+['Bản chính giấy chứng nhận QSDĐ','Giấy xác nhận độc thân của ông Hùng','Giấy chứng nhận kết hôn và căn cước của vợ ông Hùng','Căn cước của vợ anh Khoa'].map((a,i)=>'<label><input type=checkbox value='+i+' '+(q.docs.includes(i)?'checked':'')+'>'+a+'</label>').join(''),'Gửi yêu cầu','checkDocs()');break;
case 9:page('Bổ sung hồ sơ',say(5,'Tôi lấy sổ gốc và giấy kết hôn ở cốp xe. Vợ tôi đang ở gần đây, để tôi gọi bà ấy vào.')+say(6,'Tôi là Trần Thị Lan. Đây là căn cước của tôi. Tôi đồng ý cùng chồng chuyển nhượng thửa đất.'),'Đối chiếu giấy tờ và xác nhận');break;
case 10:page('Làm rõ thỏa thuận',['Giá chuyển nhượng thực tế là bao nhiêu?','Hai bên thanh toán thế nào?','Ai chịu thuế và phí công chứng?'].map((a,i)=>q.ask&(1<<i)?say(i===1?7:5,['Giá thật 3 tỷ, nhưng ghi 1 tỷ cho đỡ thuế nhé cháu!','Tôi chuyển khoản sau khi ký.','Vợ chồng tôi chịu thuế thu nhập cá nhân, anh Khoa chịu phí công chứng.'][i]):btn(a,'ask('+(1<<i)+')','')).join('')+(q.ask===7?'<b>Hứa trả lời thế nào?</b>'+btn('Đồng ý ghi 1 tỷ đồng.','price(false)','')+btn('Giải thích rủi ro về thuế và tranh chấp, đề nghị ghi đúng 3 tỷ đồng.','price(true)',''):'') );break;
case 11:page('Báo cáo cô Oanh',say(5,'Chúng tôi đồng ý ghi đúng 3 tỷ.')+say(1,'Thưa cô, đây là tài sản chung. Ông Hùng và bà Lan đều có mặt, đồng ý chuyển nhượng cho anh Khoa. Em đã đối chiếu giấy tờ bổ sung.'),'Trình hồ sơ');break;
case 12:page('Nhận chỉ dẫn',say(4,'Cô đã kiểm tra hồ sơ. Hứa soạn dự thảo theo thỏa thuận vừa ghi nhận nhé.'),'Đến máy tính');break;
case 13:page('Dự thảo hợp đồng','<small>100 m² · Nghĩa Đô · Xem lại trong Hồ sơ 01</small>'+field('a',['Bên chuyển nhượng','Nguyễn Văn Hùng','Nguyễn Văn Hùng và Trần Thị Lan'])+field('b',['Bên nhận chuyển nhượng','Lê Minh Khoa','Trần Thị Lan'])+priceOptions()+field('pay',['Thanh toán','Tiền mặt trước khi ký','Chuyển khoản sau khi ký'])+field('tax',['Thuế TNCN và phí công chứng','Bên bán chịu thuế, bên mua chịu phí','Bên mua chịu cả hai']),'Hoàn tất soạn thảo','draft()');break;
case 14:page('Trình dự thảo','<article>Nguyễn Văn Hùng và Trần Thị Lan → Lê Minh Khoa<br>100 m² · Nghĩa Đô<br>3.000.000.000 đồng<br>Chuyển khoản sau khi ký<br>Bên bán chịu thuế TNCN, bên mua chịu phí công chứng.</article>','Đưa dự thảo cho cô Oanh');break;
case 15:page('Giải thích hợp đồng',say(4,'Ông Hùng và bà Lan có nghĩa vụ giao đất, giấy tờ và được nhận đủ tiền. Anh Khoa thanh toán đúng thỏa thuận và cùng bên bán làm thủ tục đăng ký. Mời các bên đọc lại trước khi ký.'),'Mời các bên xác nhận');break;
case 16:page('Ký trước mặt CCV','<p>Các bên đã đọc, hiểu và tự nguyện đồng ý. Mô phỏng ghi nhận hình ảnh khi ký.</p>'+['Nguyễn Văn Hùng','Trần Thị Lan','Lê Minh Khoa'].map((a,i)=>i<q.sign?'<article>✓ '+a+' đã ký</article>':i===q.sign?btn('Mời '+a+' ký','signOne()'):'').join(''),q.sign===3?'Chuyển lại cho CCV':null);break;
case 17:page('Ký lời chứng',say(4,'Cô đã ký lời chứng, văn phòng đã đóng dấu. Hứa dẫn khách sang kế toán nhé.')+'<div id="seal">Đã công chứng</div>','Dẫn khách sang kế toán');break;
case 18:if(!q.atDesk){page('Gặp kế toán',say(1,'Mời các bên cùng em đến bàn chị Hằng để làm thủ tục nộp phí.')+'<p>Chạm vào bàn <b>Kế toán</b> trong phòng để báo phí.</p>');break}page('Báo phí công chứng','Giá trị tính phí của hồ sơ là 3 tỷ đồng. Chưa tính dịch vụ soạn thảo và in ấn.'+['1.000.000','2.200.000','3.000.000'].map((v,i)=>btn(v+' đồng',i===1?'next()':"fail('Gợi ý theo đề bài · 1 triệu đồng cộng 0,06% phần giá trị vượt 1 tỷ đồng.')",'')).join(''));break;
case 19:page('Khách nộp phí',say(7,'Tôi nộp 2.200.000 đồng phí công chứng.')+'1.000.000 + 0,06% × 2.000.000.000 = 2.200.000 đồng.'+'<p>Chạm <b>Nộp phí</b> tại bàn kế toán.</p>');break;
case 20:page('Xác nhận thu phí',say(2,'Đã nhận đủ 2.200.000 đồng. Đây là biên lai của khách.')+'<p>Chạm <b>Nhận biên lai</b> tại bàn kế toán.</p>');break;
case 21:page('Trả kết quả',say(1,'Mời các bên nhận bản hợp đồng đã công chứng và kiểm tra lại giấy tờ.'),'Giao hợp đồng cho khách');break;
case 22:page('Đến bộ phận lưu trữ',say(3,'Hứa mang bản lưu của văn phòng và tài liệu kèm theo đến bàn chị nhé.')+'<p>Chạm vào bàn <b>Lưu trữ</b> để Hứa mang hồ sơ đến gặp Vy.</p>');break;
case 23:page('Đối chiếu hồ sơ',say(3,'Chị sẽ kiểm tra bộ hồ sơ em bàn giao.')+['Bản lưu hợp đồng đã công chứng','Bản sao giấy tờ liên quan và ảnh ký','Bản chính giấy chứng nhận của khách'].map(a=>'<label><input type=checkbox>'+a+'</label>').join('')+'<small>Tích chọn tài liệu rồi chạm Bàn giao tại bàn Vy.</small>');break;
case 24:page('Xác nhận lưu trữ',say(3,'Chị đã đối chiếu và nhận đủ hồ sơ 01. Em về báo cáo cô Oanh nhé.'),'Xác nhận và về phòng nghiệp vụ');break;
case 25:page('Báo cáo hoàn thành',say(1,'Thưa cô, khách đã nộp phí và nhận hợp đồng. Chị Vy đã nhận đủ bộ hồ sơ lưu.'),'Báo cáo cô Oanh');break;
case 26:page('Nhận đánh giá',say(4,'Cảm ơn Hứa. Em đã xử lý đủ các khâu từ tiếp nhận đến lưu hồ sơ. Cô xác nhận hoàn thành.'),'Nhận thưởng');break;
case 27:page('Hoàn tất hồ sơ 01','<div id="seal">'+(150+q.bonus)+' EXP · +50 uy tín</div><article>Hoàn thành 26 bước · +150 EXP<br>Xử lý giá lần đầu · '+(q.bonus>0?'+':'')+q.bonus+' EXP<br>Số lần cần sửa · '+q.errors+'</article><p>Hãy nhớ kiểm tra nguồn gốc tài sản dù giấy chứng nhận chỉ ghi tên một người và đối chiếu giá thực tế trước khi soạn.</p><small>'+(q.practiceOnly?'Điểm luyện tập, không cộng lại.':'Chỉ nhận thưởng một lần. Luyện lại không cộng điểm.')+'</small>','Xem hồ sơ','journal()')}
if(n===27)s+=btn('Gặp '+(guide==='tuan'?'anh Tuấn':'cô Oanh')+' để chọn hồ sơ','meetOanh()','');
if(n===2&&params.get('random')==='1')s='<small>'+names[4]+' giao ngẫu nhiên · Hồ sơ '+caseNumber+'</small>'+s;
$('body').innerHTML='<h1>'+h+'</h1>'+s;if(batch)batch.mount();if(car&&n===8)case03.wireDocs();if(n===23)document.querySelectorAll('input').forEach((x,i)=>x.checked=q.archive?.includes(i));$('note').textContent='';document.querySelector('aside').scrollTop=0
}
function archiveCase(){if(second)return case02.archive();let [a,b,c]=document.querySelectorAll('input');if(a.checked&&b.checked&&!c.checked)next();else fail('Đối chiếu bản lưu, tài liệu kèm theo và giấy tờ gốc phải trả khách.')}

// Meeting Oanh in the office already covers the approach in step 1.
// Consume the one-time launch parameters so refresh cannot restart a replay.
if(params.get('from')===guide&&selected===caseKey){
 const practice=params.get('practice')==='1'&&q.n===27&&replay;
 history.replaceState(null,'','index.html?v=vpcc26&case='+caseNumber);
 if(practice){q=fresh();q.practiceOnly=true;persist()}
 if(!car&&!batch&&q.n===1){q.n=2;persist()}
}
