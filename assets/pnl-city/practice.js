'use strict';
const PNLPractice=(()=>{
// Each row records a decision, two plausible errors and the supervisor's correction.
const cases={
hire:['Phỏng vấn • Ca trực đầu tiên',
['Khách gọi về tranh chấp tiền cọc, hẹn 10 giờ. Luật sư đang họp. Cần ghi gì trước khi nhận bản quét?','Tên các bên, đầu mối, hạn gấp và mục đích liên hệ','Chỉ ghi tên người gọi và nhận toàn bộ hồ sơ','Xác nhận nhận vụ rồi chuyển hợp đồng sau','Phải có đủ tên các bên để kiểm tra xung đột trước khi tiếp cận hồ sơ sâu.'],
['Lịch 10 giờ đã có khách. Hạn trả lời thư của khách mới là trưa nay.','Báo hạn cho luật sư trực, xin khung giờ và xác nhận lại','Chuyển sang ngày mai theo lịch trống','Xếp hai khách chung một phòng chờ hồ sơ','Tách lịch, giữ kín thông tin và báo hạn khẩn.']],
desk:['LS–01 • Sổ giao nhận',
['Phiếu kê 6 phụ lục, túi có 5 bản sao và một USB chưa kiểm tra. Bạn ghi gì?','5 bản sao, 1 USB chưa xác minh, chờ đối chiếu PL06','6 phụ lục vì có cả USB','Chỉ ghi 5 bản sao, trả USB không lập dấu vết','Vật mang tin và nội dung trong đó phải ghi riêng.'],
['Khách bổ sung PL06 qua email. Thư mục đã có PL06 của vụ khác.','Lưu theo mã vụ, ngày nhận, phiên bản và cập nhật phiếu','Thay tệp cũ để đồng bộ tên','Gộp cả hai vào một thư mục theo tên khách','Mã vụ và lịch sử phiên bản giúp truy nguyên bản giao.']],
calendar:['LS–02 • Lịch làm việc',
['Thư mời ghi 9 giờ ngày 16, email sau đó đề nghị 14 giờ nhưng chưa xác nhận.','Giữ mốc 9 giờ, đánh dấu đề nghị đổi và gọi xác minh','Đổi lịch sang 14 giờ theo email mới','Xóa cả hai mốc chờ xác nhận','Đề nghị thay đổi chưa xác lập lịch mới.'],
['Hai khách trùng họ tên. Người gọi xin đường dẫn họp của vụ 18.','Kiểm tra mã vụ và gửi qua kênh đã xác minh','Đọc đường dẫn sau khi đối chiếu họ tên','Chuyển tiếp chuỗi email có cả hai lịch','Xác minh đúng người và giới hạn thông tin chuyển đi.']],
file:['CC–01 • Đối chiếu trước khi trả',
['Bìa ghi hồ sơ 018, phiếu hẹn 081, khách có tên khớp.','Tạm giữ tại quầy, đối chiếu sổ và người nhận','Sửa bìa theo phiếu hẹn','Trả theo tên, kiểm tra số sau','Không tự sửa mã khi chưa làm rõ hồ sơ.'],
['Sổ ghi nhận 2 bản chính nhưng túi chỉ còn 1.','Lập ghi nhận chênh lệch và báo người phụ trách','Ghi đã trả đủ theo sổ','Bổ sung bản sao vào vị trí còn thiếu','Bản sao không bù được thiếu hụt bản chính.']],
lawyer1:['LS–TS01 • Đòi tiền hàng',
['Hợp đồng 120 triệu, biên bản giao hàng 100 triệu, đã chuyển 60 triệu. Chưa có chứng từ đợt hai.','Ghi 40 triệu chênh lệch có tài liệu, tách 20 triệu cần xác minh','Đòi ngay 60 triệu theo tổng giá','Chốt nợ cuối cùng 40 triệu','Đối chiếu phần đã giao với phần đã trả. Chưa thể kết luận nghĩa vụ cuối cùng.'],
['Bên mua đưa ảnh tin nhắn “đã bù trừ 15”. Cần bổ sung gì?','Trao đổi đầy đủ, chủ thể, chứng từ khoản đối ứng và xác nhận','Giảm ngay số dư còn 25 triệu','Bỏ qua mọi tin nhắn vì chưa có bản giấy','Phải kiểm tra nguồn, bối cảnh và căn cứ bù trừ.'],
['Khách yêu cầu gửi thư ngay trước 16 giờ.','Trình luật sư bảng công nợ, điểm chưa rõ và dự thảo thư','Tự ký thư dưới chức danh luật sư tập sự','Gửi bản dự thảo chưa duyệt và hẹn sửa sau','Chuyển sản phẩm nội bộ cho luật sư hướng dẫn kiểm tra.']],
lawyer2:['LS–TS02 • Hồ sơ lao động',
['Người lao động nói nghỉ ngày 12, email thông báo ngày 10, quyết định ghi hiệu lực ngày 15.','Lập bảng ba mốc, hỏi ngày nhận và ngày làm cuối','Chọn ngày 10 vì email có dấu thời gian','Lấy ngày 12 làm ngày hiệu lực','Tách ngày gửi, ngày nhận, hiệu lực và diễn biến thực tế.'],
['Bảng lương có dữ liệu của 30 đồng nghiệp.','Giữ bản gốc có kiểm soát, lập bản làm việc che thông tin thừa','Đính kèm toàn bộ vào thư lấy ý kiến','Xóa các dòng khác trong bản gốc','Giữ nguồn chứng cứ và hạn chế tiết lộ dữ liệu.'],
['Khách muốn bạn một mình bảo vệ họ tại phiên tòa.','Báo luật sư hướng dẫn, chuẩn bị đề cương câu hỏi','Nhận lời vì có giấy giới thiệu','Nhận lời nếu khách đồng ý bằng email','Sự đồng ý của khách không trao tư cách luật sư.']],
notary1:['CC–TS01 • Chuyển nhượng nhà',
['Giấy chứng nhận ghi một người. Tài liệu cho thấy mua nhà trong thời kỳ hôn nhân.','Lập phiếu làm rõ nguồn tiền, chế độ tài sản và người tham gia','Xác định tài sản riêng theo tên trên giấy','Yêu cầu vợ chồng cùng ký trong mọi trường hợp','Cần làm rõ nguồn gốc và thỏa thuận tài sản trước khi đề xuất.'],
['Dự thảo ghi 82 m², giấy chứng nhận ghi 72 m², khách giải thích có cơi nới.','Đánh dấu sai khác, xin hồ sơ biến động và trình công chứng viên','Sửa ngay thành 82 theo hiện trạng','Giữ 72 và bỏ ghi chú về hiện trạng','Sai khác về đối tượng giao dịch cần được kiểm tra.'],
['Bên bán liên tục nhìn người đi cùng trước khi trả lời.','Báo công chứng viên và đề xuất trao đổi riêng','Để người đi cùng trả lời thay','Lấy chữ ký trước rồi trao đổi riêng','Cần làm rõ ý chí tự nguyện trước khi tiếp tục.']],
notary2:['CC–TS02 • Phạm vi ủy quyền',
['Văn bản cho phép quản lý và cho thuê căn hộ. Người được ủy quyền muốn bán.','Trích phạm vi, báo thiếu căn cứ định đoạt','Suy ra quyền bán từ quyền quản lý','Cho ký nếu tiền chuyển về chủ nhà','Quản lý và cho thuê không thể hiện quyền bán.'],
['Bản bổ sung là ảnh chụp mất trang cuối.','Ghi rõ phần thiếu, đề xuất đối chiếu văn bản đầy đủ và hiệu lực','Dùng trang đầu vì có số văn bản','Ghép trang cuối từ văn bản trước','Không ghép các phiên bản làm một tài liệu.'],
['Khách đề nghị bạn ký lời chứng vì công chứng viên bận.','Trình bảng đối chiếu và dự thảo cho công chứng viên','Ký thay nếu có đồng ý miệng','Đóng dấu trước để chờ ký','Người tập sự không ký lời chứng hay tự quyết định công chứng.']]
};
const fields={
 lawyer1:[0,'Khoản còn lại trên phần hàng đã xác nhận (triệu đồng)',40],
 notary1:[1,'Diện tích chênh lệch (m²)',10],
 desk:[0,'Số bản sao giấy đã kiểm đếm',5],
 lawyer2:[1,'Số đồng nghiệp có dữ liệu cần bảo vệ',30],
 calendar:[0,'Giờ hẹn còn hiệu lực theo thư mời',9],
 file:[1,'Số bản chính còn thiếu',1]};
const names={lawyer:'Công ty luật',notary:'VPCC Phúc Nguyên'};
// Office assistant work: one assignment, hands-on station steps, then signed handover.
const lawTasks=[
 {id:'mailPickup',name:'Đi lấy thư bảo đảm',place:'post',station:'desk',dest:'Bưu điện · quầy thư bảo đảm',npc:'Nhân viên bưu điện',minutes:8,brief:'Nhận thư bảo đảm LS-001 của Công ty luật theo phiếu nhận.',steps:[
  ['Bưu điện cần kiểm tra thông tin thư LS-001. Bạn xuất trình gì?','Phiếu nhận LS-001 và giấy giới thiệu mô phỏng','Chỉ đọc tên công ty','Nhận bất kỳ phong bì nào giống tên','Đúng mã thư và người nhận.'],
  ['Thư đã được trao, cần ghi lại gì?','Nhận phong bì nguyên niêm phong và biên nhận','Mở thư tại quầy','Nhận thư không lấy biên nhận','Giữ nguyên niêm phong, lấy chứng từ giao nhận.']],deliver:'Phong bì LS-001 và biên nhận'},
 {id:'clientDelivery',name:'Gửi hồ sơ cho khách hàng',place:'company',station:'client',dest:'Doanh nghiệp · điểm hẹn khách hàng',npc:'Khách hàng · bà Lan',minutes:10,brief:'Chuyển hồ sơ LS-002 đã được luật sư duyệt cho bà Lan tại điểm hẹn.',steps:[
  ['Khách hàng đến nhận hồ sơ LS-002. Bạn làm gì trước?','Đối chiếu mã hồ sơ và danh tính người nhận','Giao ngay cho người đứng gần nhất','Đưa thêm hồ sơ của khách khác','Phải đúng người và đúng hồ sơ.'],
  ['Khách đã đối chiếu đủ tài liệu. Bạn xác nhận thế nào?','Mời ký phiếu nhận, giữ lại bản giao nhận','Chỉ nhắn rằng đã giao','Yêu cầu khách ký giấy trắng','Ghi nhận giao đúng hồ sơ, đúng người.']],deliver:'Phiếu giao nhận LS-002'},
 {id:'photo',name:'Photocopy tài liệu',place:'lawfirm',station:'photo',dest:'Công ty luật · máy photocopy',npc:'Nhân viên hồ sơ',minutes:5,brief:'Hồ sơ LS-003 có 3 trang, photocopy 02 bộ đầy đủ, giữ bản gốc.',steps:[
  ['Phiếu yêu cầu 2 bộ, mỗi bộ 3 trang. Cần bao nhiêu trang sao?','2 bộ, tổng 6 trang','1 bộ, 3 trang','3 bộ, 9 trang','Đúng số bộ và số trang.'],
  ['Máy đã sao xong. Bạn mang về gì?','Bản gốc và 2 bộ sao đủ trang, rõ chữ','Chỉ mang bản sao','Bỏ bản gốc trên máy','Kiểm tra chất lượng bản sao và giữ bản gốc.']],deliver:'Bản gốc và 02 bộ sao LS-003'},
 {id:'coffee',name:'Đi mua cà phê',place:'cafe',station:'order',dest:'Quán cà phê · quầy gọi đồ',npc:'Nhân viên quán cà phê',minutes:8,brief:'Nhận 02 ly theo phiếu công ty: một cà phê đen và một cà phê sữa, đã thanh toán.',steps:[
  ['Bạn nhận đồ theo phiếu nào?','02 ly: 1 cà phê đen và 1 cà phê sữa','02 ly sinh tố','01 ly cà phê đen','Nhận đúng phiếu, không trừ PN cá nhân.']],deliver:'02 ly đúng phiếu công ty'},
 {id:'mailSend',name:'Đi gửi hồ sơ',place:'post',station:'desk',dest:'Bưu điện · quầy thư bảo đảm',npc:'Nhân viên bưu điện',minutes:8,brief:'Gửi phong bì LS-004 đã niêm kín, theo yêu cầu gửi bảo đảm đến địa chỉ trên phiếu.',steps:[
  ['Trước khi gửi phong bì LS-004 cần kiểm tra gì?','Mã, địa chỉ trên phiếu và tình trạng niêm phong','Mở hồ sơ và đọc nội dung cho người khác','Dùng địa chỉ của hồ sơ khác','Chỉ kiểm tra thông tin phục vụ việc chuyển phát.'],
  ['Chọn dịch vụ theo phiếu yêu cầu.','Gửi bảo đảm và lấy biên nhận','Gửi thư thường, không biên nhận','Để phong bì trên quầy rồi về','Cần chứng từ để bàn giao và theo dõi.']],deliver:'Biên nhận gửi bảo đảm LS-004'},
 {id:'payment',name:'Hỗ trợ khách hàng thanh toán',place:'lawfirm',station:'cashier',dest:'Công ty luật · quầy thanh toán',npc:'Nhân viên kế toán',minutes:5,brief:'Hướng dẫn khách có phiếu phí LS-005 đến quầy kế toán, không tự nhận tiền.',steps:[
  ['Khách cần thanh toán theo phiếu LS-005. Bạn hướng dẫn thế nào?','Kiểm tra mã phiếu và mời khách đến kế toán','Tự thu tiền và cất vào túi','Tự thay đổi số tiền trên phiếu','Nhân viên hỗ trợ chuyển khách đến quầy có trách nhiệm.'],
  ['Kế toán đã xác nhận thanh toán. Ghi lại gì?','Mã phiếu và xác nhận của kế toán','Tự xác nhận thanh toán dù chưa có chứng từ','Chỉ ghi tên khách','Đối chiếu chứng từ, không tự xác nhận.']],deliver:'Phiếu xác nhận của kế toán LS-005'},
 {id:'clientCollect',name:'Đi gặp khách hàng lấy tài liệu',place:'company',station:'client',dest:'Doanh nghiệp · điểm hẹn khách hàng',npc:'Khách hàng · ông Nam',minutes:10,brief:'Gặp ông Nam để nhận tài liệu LS-006 theo danh mục: hợp đồng và biên bản giao nhận.',steps:[
  ['Khách trao hai tài liệu. Bạn kiểm tra gì?','Đối chiếu danh mục, ghi rõ bản chính/bản sao','Nhận thêm tài liệu không liên quan','Chỉ ghi đã gặp khách','Ghi rõ tài liệu thực nhận và trạng thái.'],
  ['Một tài liệu là bản sao. Bạn xử lý thế nào?','Ghi nhận đúng bản sao, lập phiếu giao nhận','Ghi là bản chính cho đủ bộ','Tự xác nhận giá trị pháp lý','Ghi chính xác, trình luật sư phụ trách đánh giá.']],deliver:'Danh mục và phiếu nhận LS-006'}
];
const lawQuestions=[
 {id:'degree',label:'Đã tốt nghiệp đại học'},
 {id:'experience',label:'Đã có kinh nghiệm nghề nghiệp'},
 {id:'legalInterest',label:'Có mong muốn phát triển nghề nghiệp lĩnh vực pháp lý'},
 {id:'academyLaw',label:'Đang học tại Học viện Tư pháp · CTĐT luật sư'}
];
function lawStage(d,t){return d.today.lawJobs?.[t.id]?.stage||'new'}
function el(tag,text){const n=document.createElement(tag);if(text)n.textContent=text;return n}
function lawButton(root,label,action,attr=null){const b=el('button',label);b.type='button';b.className='law-action';if(attr)b.dataset[attr[0]]=attr[1];b.onclick=action;root.append(b);return b}
function lawRecruit(root,id,refresh,profile,onDone){
 const D=PNLDaily,answers={degree:false,experience:false,legalInterest:false,academyLaw:false};
 root.replaceChildren(el('h3','Thi tuyển vào Công ty luật'));
 root.append(el('p','Tích chọn các tiêu chí phù hợp với nhân vật. Đạt từ 02 tiêu chí trở lên sẽ được nhận.'));
 const field=el('fieldset');field.className='law-question';field.append(el('legend','Tiêu chí tuyển dụng'));
 const count=el('p','Đã chọn 0/4 · Cần ít nhất 2');count.setAttribute('role','status');
 for(const q of lawQuestions){const row=el('label'),input=el('input');input.type='checkbox';input.name='law-recruit-'+q.id;input.value=q.id;input.onchange=()=>{answers[q.id]=input.checked;const n=Object.values(answers).filter(Boolean).length;count.textContent='Đã chọn '+n+'/4 · '+(n>=2?'Đủ điều kiện thi tuyển':'Cần ít nhất 2');next.disabled=n<2};row.append(input,document.createTextNode(' '+q.label));field.append(row)}
 root.append(field,count);const msg=el('p');msg.role='status';root.append(msg);
 const cine=PNLCinematic.mount(root,{profile,npc:'Luật sư phụ trách',line:'Bạn đã tốt nghiệp đại học, có kinh nghiệm nghề nghiệp, yêu thích lĩnh vực pháp lý hoặc đang học chương trình luật sư? Hãy đánh dấu tiêu chí phù hợp; đạt từ hai tiêu chí trở lên sẽ được nhận vào vị trí Luật sư tập sự.'});
 const next=lawButton(root,'Hoàn tất thi tuyển',()=>{try{D.lawHire(id,D.touch(id).day,answers);refresh();mount(root,id,'lawyer',refresh,profile,true);const status=el('p','Thi tuyển đạt · chức danh Luật sư tập sự đã mở. EXP và PN được cộng dồn.');status.setAttribute('role','status');root.prepend(status)}catch(e){msg.textContent=e.message}},['lawRecruitNext','1']);next.disabled=true
}
function mountLaw(root,id,refresh,profile){
 const D=PNLDaily;
 function show(note=''){
  const d=D.touch(id),p=d.ledger.practice||{},r=p.lawyer||{};root.replaceChildren(el('h3','Công ty luật'));
  if(note){const status=el('p',note);status.setAttribute('role','status');root.append(status)}
  if(!d.lawHired){root.append(el('p','Bước 1 · Hoàn thành thi tuyển để mở vị trí việc làm tại Công ty luật'));lawButton(root,'Bắt đầu thi tuyển',()=>lawRecruit(root,id,refresh,profile,show),['lawRecruit','1']);return}
  root.append(el('p','Luật sư tập sự · Lv '+d.level+' · '+d.careerExp+'/'+d.nextLevelExp+' EXP · Lương '+D.money(d.monthlySalary)+'/tháng'));
  root.append(el('small','Đã được tuyển dụng · EXP và PN tích lũy trước đó được giữ nguyên.'));
  const brief=el('details');const sum=el('summary','Mô tả công việc');brief.append(sum,el('p','Tiếp nhận, chuyển giao và quản lý tài liệu; hỗ trợ khách hàng và luật sư; bảo mật hồ sơ; phối hợp kế toán. Nhân viên không tự tư vấn, ký văn bản nghiệp vụ hoặc nhận tiền khách.'));root.append(brief);
  root.append(el('h4','Nhiệm vụ · '+d.lawCompleted+' lượt đã bàn giao hôm nay'));
  for(const t of lawTasks){const st=lawStage(d,t),card=el('section');card.className='law-job';card.append(el('b',t.name),el('small',st==='new'?t.dest:st==='assigned'?'Đang thực hiện tại '+t.dest:st==='worked'?'Chờ bàn giao: '+t.deliver:'✓ Đã hoàn thành lượt này'));
   const act=(cmd)=>{try{const x=D.lawTask(id,d.day,t.id,cmd, 'desk');refresh();show(cmd==='assign'?'Đã nhận việc: '+t.brief:cmd==='handoff'?'Đã bàn giao · +5 EXP'+(x.lawBonus>d.lawBonus?' · +5 PN đúng hạn':''):'Đã mở lượt công việc mới.');}catch(e){show(e.message)}};
   if(st==='new')lawButton(card,'Nhận việc',()=>act('assign'),['lawAssign',t.id]);
   if(st==='assigned')card.append(el('p',t.brief),el('small','Chạm đúng khu vực trên bản đồ để thực hiện.'));
   if(st==='worked')lawButton(card,'Bàn giao '+t.deliver,()=>act('handoff'),['lawHandoff',t.id]);
   if(st==='done')lawButton(card,'Nhận lượt mới',()=>act('restart'),['lawRestart',t.id]);
   root.append(card)
  }
  const next=el('details');next.append(el('summary','Lộ trình nghề nghiệp'),el('p','NVVP → học Học viện Tư pháp → tập sự hành nghề luật sư → hoàn thành nhật ký thực hành mô phỏng. '+(r.report?'Đã hoàn thành giai đoạn tập sự mô phỏng.':r.register?'Đã ghi nhận đăng ký tập sự.':r.accept?'Đã nhận tập sự, chờ đăng ký.':'Chưa hoàn thành tập sự.')));lawButton(next,'Bàn nghiệp vụ và tập sự',()=>{PNLCinematic.stop();mount(root,id,'lawyer',refresh,profile,true)},['lawPractice','1']);root.append(next);
 }
 show()
}
function mountLawStation(root,id,place,station,refresh,profile,initial=false){
 const D=PNLDaily,d=D.touch(id),hits=lawTasks.filter(t=>t.place===place&&t.station===station&&lawStage(d,t)==='assigned');if(!hits.length)return false;
 const section=el('section');section.className='law-station';section.append(el('h4','Việc Công ty luật'));
 if(place==='post'||place==='cafe')root.prepend(section);else root.append(section);
 function list(note=''){section.replaceChildren(el('h4','Việc Công ty luật'));if(note){const msg=el('p',note);msg.role='status';section.append(msg)}
 const s=D.touch(id),pending=hits.filter(t=>lawStage(s,t)==='assigned');for(const t of pending)lawButton(section,t.name,()=>question(t),['lawWork',t.id]);
 if(!pending.length)section.append(el('p','Đã xử lý tại đây. Quay về Công ty luật để bàn giao.'));
 }
 function question(t){
 const d=D.touch(id),r=d.today.lawJobs?.[t.id];if(r?.stage!=='assigned'){list('Đã xử lý.');return}
 section.replaceChildren(el('h4',t.name),el('p',t.brief),el('p','Đầu ra: '+t.deliver));
 const cine=PNLCinematic.mount(section,{profile,npc:t.npc,line:t.brief});
 lawButton(section,'Thực hiện công việc',()=>{try{D.lawTask(id,d.day,t.id,'perform',station);refresh();cine.say('npc','Đã hoàn thành. Quay về Công ty luật bàn giao.');list('✓ '+t.deliver+' đã sẵn sàng bàn giao.')}catch(e){cine.say('npc',e.message);list(e.message)}},['lawPerform',t.id]);
 }

 list();return true
}

function agency(t){return t==='lawyer'?'Đoàn luật sư nơi công ty đặt trụ sở':'Sở Tư pháp nơi VPCC đặt trụ sở'}
// Staff assignments for INTERN only. An empty scenarios array is a reserved
// slot, never an actionable task. Keep legacy NVVP work and its rewards separate.
const staff={
 ha:{name:'Hạ',scope:'Cấp bản sao, chứng thực và việc văn phòng',tasks:[
  ['photo','Đi photo tài liệu',[
   {id:'quest_ccv_ha_photo_tai_lieu_2026',number:'11',subject:'Đi photo tài liệu',parties:'Khách hàng · hồ sơ CCCD và giấy chứng nhận',totalSteps:12,scores:[[15,-15],[15,-25],[10,-20]]}
  ]],
  ['archive','Gửi hồ sơ cho lưu trữ',[
   {id:'quest_ccv_ha_gui_luu_tru_2026',number:'12',subject:'Gửi hồ sơ đã thực hiện cho lưu trữ',parties:'CCV Hạ và bộ phận Lưu trữ',totalSteps:12,scores:[[15,-15],[15,-25],[10,-20]]}
  ]],
  ['copy-register','Cấp bản sao từ sổ gốc',[
   {id:'quest_ccv_ha_cap_ban_sao_so_goc_2026',number:'13',subject:'Cấp bản sao từ sổ gốc',parties:'Bà Hoa và chị Lan',totalSteps:16,scores:[[20,-30],[15,-25],[15,-25]]}
  ]],
  ['signature-cert','Chứng thực chữ ký',[
   {id:'quest_ccv_ha_chung_thuc_chu_ky_2026',number:'14',subject:'Chứng thực chữ ký',parties:'Khách hàng · giấy cam kết',totalSteps:18,scores:[[20,-30],[15,-25],[20,-35],[15,-25]]}
  ]],
  ['copy-cert','Chứng thực bản sao từ bản chính',[
   {id:'quest_ccv_ha_chung_thuc_ban_sao_2026',number:'15',subject:'Chứng thực bản sao từ bản chính',parties:'Chị Lan · bản giấy và điện tử',totalSteps:18,scores:[[15,-30],[15,-30],[15,-15],[20,-25],[15,-25]]}
  ]],
  ['escort','Đưa khách đến quầy thanh toán',[
   {id:'quest_ccv_ha_dua_khach_thanh_toan_2026',number:'16',subject:'Đưa khách đến quầy thanh toán',parties:'Khách hàng · quầy Kế toán',totalSteps:12,scores:[[15,-15],[15,-25],[10,-20]]}
  ]],
  ['contract-cert','Chứng thực hợp đồng, giao dịch',[
   {id:'quest_ccv_ha_chung_thuc_hop_dong_2026',number:'17',subject:'Chứng thực hợp đồng vay tiền',parties:'Hai bên giao dịch · hợp đồng vay tiền',totalSteps:26,scores:[[20,-30],[20,-25],[15,-25]]}
  ]]
 ]},
 notary:{name:'Oanh',scope:'Đất đai, mua bán xe và thế chấp',tasks:[
  ['land-transfer','Hợp đồng chuyển nhượng quyền sử dụng đất',[
   {id:'qsdd01',number:'01',subject:'Chuyển nhượng quyền sử dụng đất',parties:'Ông Hùng và anh Khoa'},
   {id:'qsdd02',number:'02',subject:'Chuyển nhượng đất đang thế chấp',parties:'Chị Hà và anh Vinh'}
  ]],
  ['car-sale','Hợp đồng mua bán ô tô',[
   {id:'quest_ccv_oanh_mua_ban_oto_02',number:'03',subject:'Hợp đồng mua bán xe ô tô',parties:'Anh Minh và chị Lan'}
  ]],
  ['motorbike-sale','Hợp đồng mua bán xe máy',[
   {id:'quest_ccv_oanh_mua_ban_xe_may_100_xe_2026',number:'04',subject:'Hợp đồng mua bán 100 xe máy',parties:'CTCP Honda và Công ty thương mại An Giang',scores:[[25, -35], [25, -35]]}
  ]],
  ['land-gift','Hợp đồng tặng cho quyền sử dụng đất',[
   {id:'quest_ccv_oanh_tang_cho_qsdd_09',number:'09',subject:'Tặng cho quyền sử dụng đất',parties:'Ông Sơn và chị An',scores:[[20,-25],[25,-35],[15,-20]]}
  ]],
  ['mortgage','Hợp đồng thế chấp',[
   {id:'quest_ccv_oanh_the_chap_lan_2_01',number:'05',subject:'Thế chấp quyền sử dụng đất lần hai',parties:'Ông Hùng, bà Mai và anh Phong',scores:[[15, -20], [30, -25]]}
  ]]
 ]},
 tuan:{name:'Tuấn',scope:'Ủy quyền, di chúc và thừa kế',tasks:[
  ['mandate','Hợp đồng ủy quyền',[
   {id:'quest_ccv_tuan_uy_quyen_dau_2_2026',number:'06',subject:'Ủy quyền · Ký tiếp tại Phúc Nguyên',parties:'Chị Mai · Bên được ủy quyền',scores:[[25, -35], [20, -30], [20, -25]]}
  ]],
  ['will','Di chúc',[
   {id:'quest_ccv_tuan_di_chuc_dan_toc_thieu_so_vpcc_tim_2026',number:'07',subject:'Di chúc có người phiên dịch',parties:'Bác Páo và anh Vàng',scores:[[20, -35], [25, -40], [20, -20]]}
  ]],
  ['renounce','Văn bản từ chối nhận di sản thừa kế',[
   {id:'quest_ccv_tuan_tu_choi_di_san_2026',number:'08',subject:'Văn bản từ chối nhận di sản',parties:'Anh Dũng · Thừa kế theo pháp luật',scores:[[20, -25], [20, -25], [15, -20]]}
  ]],
  ['partition','Thỏa thuận phân chia di sản thừa kế',[
   {id:'quest_ccv_tuan_phan_chia_di_san_10',number:'10',subject:'Thỏa thuận phân chia di sản',parties:'Bà Hạnh và anh Khôi',scores:[[25,-35],[20,-30],[25,-40]]}
  ]]
 ]}
};
const casesFor=station=>(staff[station]?.tasks||[]).flatMap(([type,,list])=>list.map(item=>({...item,type,station}))).sort((a,b)=>a.number.localeCompare(b.number));
const internCases=Object.keys(staff).flatMap(casesFor);
function internCase(d){
 const active=PNLDaily.activeInternCase(d.ledger);
 const item=internCases.find(c=>c.id===active);
 const done=internCases.length>0&&internCases.every(c=>d.ledger[c.id]?.award);
 const title=item?'Hồ sơ '+item.number+' · '+item.subject:done?'Đã hoàn thành các hồ sơ hiện có':'Gặp công chứng viên để nhận việc';
 return {id:active,done,title,number:item?.number,station:item?.station,totalSteps:item?.totalSteps||26,step:item?(d.ledger[active]?.state?.n===27?1:d.ledger[active]?.state?.n||1):null}
}
function directory(root,d,visit){
 const group=el('div');group.className='internDirectory';
 const current=internCase(d);
 for(const [key,person] of Object.entries(staff)){
  if(current.id&&key!==current.station)continue;
  const items=casesFor(key),button=el('button'),caption=el('span');
  const info=el('span',person.scope);
  info.style.cssText='display:block;font-size:13px;font-weight:400;margin-top:2px';
  const status=current.station===key&&current.step?'Hồ sơ '+current.number+' · Bước '+current.step+'/'+current.totalSteps:items.length?items.length+' tình huống':'Chờ kịch bản';
  caption.append(document.createTextNode('CCV '+person.name+' · '+status),info);
  button.type='button';button.dataset.visit=key;button.append(caption);
  button.onclick=()=>visit(key);
  group.append(button)
 }
 root.append(group)
}
function pendingList(root,person){
 const waiting=person.tasks.filter(([, ,entries])=>!entries.length);
 if(!waiting.length)return;
 const box=el('div');box.className='internPending';
 const heading=el('strong','Chờ kịch bản · '+waiting.length+' nhiệm vụ');
 const list=el('ul');
 for(const [key,subject] of waiting){
  const row=el('li',subject);row.dataset.pending=key;
  list.append(row)
 }
 box.append(heading,list);root.append(box)
}
function casePicker(root,d,station,onHa){
 const current=internCase(d),person=staff[station];
 root.replaceChildren();
 if(!person)return;
 const available=casesFor(station).filter(c=>!current.id||c.id===current.id);
 if(current.id&&!available.length){
  root.append(el('p','Em hãy hoàn tất hồ sơ đang làm trước khi nhận nhiệm vụ mới.'));
  return
 }
 if(!available.length){
  root.append(el('p',person.scope+' · Chưa có tình huống để nhận.'));
  pendingList(root,person);
  return
 }
 const intro=el('p',current.id?'Em tiếp tục hồ sơ đang làm nhé. Hoàn tất hồ sơ này rồi mới nhận nhiệm vụ tiếp theo.':
  current.done?'Em đã hoàn thành tất cả hồ sơ. Luyện lại sẽ không cộng thêm điểm.':
  'Em muốn tiếp nhận hồ sơ nào, hay để '+(station==='tuan'?'anh':station==='ha'?'chị':'cô')+' giao ngẫu nhiên?');
 const feedback=el('p');feedback.setAttribute('role','status');
 let choosing=false;
 function choose(item,random){
  if(choosing)return;
  choosing=true;
  try{
   const old=d.ledger[item.id],again=old?.state?.n===27;
   PNLDaily.selectInternCase(d.id,item.id,d.ledger.internSelection?.version??0,old?.revision??0);
   if(station==='ha')return onHa(item);
   PNLSync.go('ccv-tap-su-01/index.html?v=vpcc26&case='+item.number+'&from='+(station==='tuan'?'tuan':'oanh')+(random?'&random=1':'')+(again?'&practice=1':''))
  }catch(e){choosing=false;feedback.textContent=e.message}
 }
 root.append(intro);
 for(const item of available){
  const entry=d.ledger[item.id],n=entry?.state?.n;
  const button=el('button'),text=el('span');
  button.type='button';button.dataset.case=item.number;
  const status=item.id===current.id?'Tiếp tục · Bước '+current.step+'/'+current.totalSteps:n===27?'Đã xong · Luyện lại':n>1?(entry.award?'Luyện lại · ':'Tạm dừng · ')+'Bước '+n+'/'+(item.totalSteps||26):'Chưa nhận';
  const label=el('span','Hồ sơ '+item.number+'  ·  '+status);
  label.style.cssText='display:block;color:#83541a;font-size:12px;margin-bottom:3px';
  const sub=el('span',item.parties);
  sub.style.cssText='display:block;font-size:13px;font-weight:400;margin-top:3px';
  text.append(label,document.createTextNode(item.subject),sub);
  button.append(text);
  if(current.id===item.id)button.style.borderColor='#147359';
  button.onclick=()=>choose(item,false);
  root.append(button)
 }
 if(current.id){root.append(feedback);return}
 const random=el('button','Để '+(station==='tuan'?'anh Tuấn':station==='ha'?'chị Hạ':'cô Oanh')+' giao ngẫu nhiên');
 random.type='button';random.className='gold-btn';random.dataset.case='random';
 random.onclick=()=>{
  const open=available.filter(c=>!d.ledger[c.id]?.award);
  const pool=open.length?open:available;
  choose(pool[Math.floor(Math.random()*pool.length)],true)
 };
 root.append(random,feedback);
 pendingList(root,person);
}
function route(d,t){
 if(t==='notary'&&d.career.rankId==='INTERN'){
  const active=PNLDaily.activeInternCase(d.ledger);
  return active?[active]:internCases.map(c=>c.id)
 }
 const p=d.ledger.practice||{},r=p[t]||{},jobs=[];
 const law=t==='lawyer',has=law?p.hired:d.c.hired;
 if(has)jobs.push(law?'desk':'file',...(law?['calendar']:[]));else if(law)jobs.push('hire');
 if(d.certificates.some(c=>c.trackId===t)){
 if(!law&&!r.register)return jobs;
 if(!r.accept)jobs.push('accept');else if(!r.register)jobs.push('register');else if(!r.report)jobs.push(!r.first?t+'1':!r.second?t+'2':'report')
 }
 return jobs.filter(k=>['desk','calendar','file'].includes(k)||!d.today.shifts?.[k])
}
function content(t,k){
 const law=t==='lawyer';
 return cases[k]||({
 accept:['Xin nhận tập sự',['Chọn hồ sơ để đơn vị xem xét và phân công người hướng dẫn.','Đề nghị nhận tập sự và chứng nhận đúng nghề','Phiếu điểm danh chưa tốt nghiệp','Thẻ nhân viên văn phòng','Đơn vị kiểm tra chứng nhận và xác nhận tiếp nhận trong mô phỏng.']],
 register:['Đăng ký tập sự',['Đã có xác nhận tiếp nhận. Chuyển hồ sơ đăng ký tới đâu?',agency(t),agency(law?'notary':'lawyer'),'Học viện Tư pháp','Phân biệt nơi đào tạo, nơi nhận và nơi đăng ký.']],
 report:['Nộp nhật ký',['Chọn nội dung báo cáo để trình người hướng dẫn.','Mã vụ, đầu việc, kết quả, sai sót đã sửa và nhận xét','Chỉ kê số giờ có mặt','Đính kèm toàn bộ hồ sơ khách hàng vào bản công khai','Báo cáo cần phản ánh công việc và giữ bí mật.']]
 })[k]
}
function reward(k){return ['desk','calendar','file'].includes(k)?25:/[12]$/.test(k)?40:0}
function step(d,t,k,i,answer,value){
 if(t==='notary'&&d.career.rankId==='INTERN')throw Error('Gặp công chứng viên phụ trách để mở hồ sơ.');
 if(!Object.hasOwn(names,t)||!route(d,t).includes(k))throw Error('Hồ sơ đã thay đổi. Hãy mở lại bàn làm việc.');
 const p=d.ledger.practice??={},r=p[t]??={},progress=r.progress??={};
 if((progress[k]||0)!==i||!Number.isInteger(i))throw Error('Bước đã xử lý.');
 const rows=content(t,k),row=rows[i+1];
 const field=fields[k];
 if(field&&field[0]===i&&Number(value)!==field[2])throw Error('Số liệu chưa khớp. Hãy kiểm tra lại chứng từ trong đề.');
 if(!row||answer!==row[1])throw Error(row?.[4]||'Kiểm tra lại hồ sơ.');
 if(i+2<rows.length){progress[k]=i+1;return}
 delete progress[k];
 if(k==='hire')p.hired=true;
 else if(['accept','register','report'].includes(k))r[k]=d.day;
 else {
 if(k===t+'1')r.first=d.day;
 if(k===t+'2')r.second=d.day;
 (d.today.shifts??={})[k]=reward(k)
 }
}
function mount(root,id,t,refresh=()=>{},profile=null,legacy=false){
 if(t==='lawyer'&&!legacy){mountLaw(root,id,refresh,profile);return}
 const D=PNLDaily,law=t==='lawyer';
 function show(note=''){
 const d=D.touch(id),p=d.ledger.practice||{},r=p[t]||{},jobs=route(d,t);
 if(t==='notary'&&d.career.rankId==='INTERN'){
  root.replaceChildren();
  directory(root,d,key=>PNLSync.go('hanh-trinh-nghe-luat-3d.html?entry=city&v=vpcc26&meet='+key));return
 }
 root.innerHTML='<section class="city-service-action" style="line-height:1.5;overflow-wrap:anywhere"><b>'+names[t]+' · ' +d.cash+' PN · 10 phút/bước</b><p role="status"></p><details open><summary>Vị trí và nhiệm vụ</summary><p>Chức danh hiện tại · '+(law?'Luật sư tập sự':D.careerMode(d.ledger.career.rankId).title)+' · '+(law?p.hired?'Đã nhận việc':'Ứng tuyển tại đây':d.c.hired?'Đã nhận việc':'Gặp Trưởng văn phòng để ứng tuyển')+'</p><p>Người tập sự hành nghề '+(law?'luật sư · LS Minh hướng dẫn. Kiểm tra xung đột, lập dòng thời gian, đối chiếu chứng cứ, dự thảo ý kiến nội bộ. Không tự ký tư vấn hoặc bảo vệ khách tại tòa.':'công chứng · CCV Oanh hướng dẫn. Kiểm tra giấy tờ, phạm vi đại diện, ý chí và dự thảo giao dịch. Trình công chứng viên quyết định, không ký lời chứng.')+'</p></details><p>'+ (r.report?'Đã nộp báo cáo mô phỏng. Chưa cấp quyền hành nghề.':r.register?'Đã đăng ký tại '+agency(t):r.accept?'Đã nhận tập sự · chờ đăng ký':d.certificates.some(c=>c.trackId===t)?'Đủ chứng nhận để xin tập sự':'Học viện Tư pháp → hoàn thành khóa học mô phỏng nghề '+(law?'luật sư':'công chứng'))+'</p><div class="workChoices"></div><details><summary>Nhật ký và thu nhập</summary><p></p></details><small>Quy trình rút gọn trong game. Có thể giữ cả hai việc, mỗi ca tính giờ riêng. PN là thưởng mô phỏng.</small></section>';
 root.querySelector('[role=status]').textContent=note;
 root.querySelector('details:last-of-type p').textContent=Object.entries(d.ledger.days).flatMap(([day,x])=>Object.entries(x.shifts||{}).map(([k,v])=>day+' · '+cases[k][0]+' +'+v+' PN · '+cases[k].slice(1).map(row=>row[1]).join(' → '))).join(' / ')||'Chưa có ca hoàn tất.';
 const box=root.querySelector('.workChoices');
 if(!law){
 const card=document.createElement('div');box.before(card);
 internshipCard(card,id,'notary',()=>{refresh();show()})
 }
 if(law)lawButton(box,'← Về bảng Công ty luật',()=>{PNLCinematic.stop();mountLaw(root,id,refresh,profile)},['lawPractice','1'])
 function button(label,fn){const b=document.createElement('button');b.type='button';b.style.cssText='display:block;width:100%;white-space:normal;height:auto;padding:10px;margin:6px 0;border-radius:9px;border:1px solid #93bfb0;background:#154e47;color:white;text-align:left;cursor:pointer';b.textContent=label;b.onclick=fn;box.append(b)}
 for(const k of jobs){
 const rows=content(t,k),i=r.progress?.[k]||0,row=rows[i+1];
 button(rows[0]+(d.today.shifts?.[k]?' · Luyện lại':reward(k)?' · +'+reward(k)+' PN':'')+' · '+(i+1)+'/'+(rows.length-1),()=>{
 box.replaceChildren();root.querySelector('details').open=false;
 const title=document.createElement('strong');title.textContent=rows[0]+' · Bước '+(i+1);box.append(title);
 const q=document.createElement('p');q.textContent=row[0];box.append(q);
 const cine=profile?PNLCinematic.mount(root,{profile,npc:'Luật sư phụ trách',line:row[0]}):null;
 let input;
 if(fields[k]?.[0]===i){
 const label=document.createElement('label');label.textContent=fields[k][1];
 input=document.createElement('input');input.type='number';input.style.cssText='width:95%;padding:8px;font-size:16px';label.append(input);box.append(label)
 }
 const choices=row.slice(1,4);for(let j=2;j;j--){const n=Math.floor(Math.random()*(j+1));[choices[j],choices[n]]=[choices[n],choices[j]]}
 for(const a of choices)button(a,()=>{try{D.practiceStep(id,d.day,t,k,i,a,input?.value);show(row[4]+' '+(i+2<rows.length?'Mở lại hồ sơ để tiếp tục.':k==='register'?'Đã ghi nhận đăng ký mô phỏng.':reward(k)?'Đã bàn giao · +'+reward(k)+' PN.':'Đã ghi nhận.'));refresh();cine?.exchange(a,row[4]+' '+(i+2<rows.length?'Mời tiếp tục câu tiếp theo.':'Đã ghi nhận.'))}catch(e){root.querySelector('[role=status]').textContent=e.message;cine?.exchange(a,e.message)}});
 button('Quay lại',()=>show())
 })
 }
 if(!jobs.length)box.textContent='Đã hết việc khả dụng trong ca. Việc văn phòng mở lại vào ngày mới.'
 }
 show()
}
const colors=[['pn-berry','Vest mận chín','navy-suit',90],['pn-pine','Vest xanh rêu','navy-suit',-80],['pn-peach','Cardigan đào','autumn-cardigan',-24],['pn-teal','Cardigan xanh hồ','autumn-cardigan',155],['pn-sky','Hoodie xanh trời','lavender-hoodie',-55],['pn-rose','Hoodie hồng','lavender-hoodie',75],['pn-grape','Chân váy tím','cream-skirt',65],['pn-forest','Chân váy xanh lá','cream-skirt',-90]];
// [id, name, group, gender, base, hue, price]. New item IDs never replace saved receipts.
const clothing=[
 ['pn-work-m-charcoal','Vest xám than nam','work','m','lam-vest-xanh',22,115],
 ['pn-work-m-blue','Vest xanh dương nam','work','m','navy-suit',-25,118],
 ['pn-work-f-jade','Bộ công sở xanh ngọc nữ','work','f','smart-green',0,105],
 ['pn-work-f-plum','Bộ công sở mận nữ','work','f','smart-green',140,112],
 ['pn-study-m-blue','Sơ mi xanh nhạt nam','study','m','hoc-so-mi',30,67],
 ['pn-study-m-cardigan','Cardigan xanh nam','study','m','autumn-cardigan',120,72],
 ['pn-study-f-rose','Sơ mi hồng · chân váy nữ','study','f','cream-skirt',45,82],
 ['pn-study-f-green','Sơ mi kem · chân váy xanh nữ','study','f','cream-skirt',-90,85],
 ['pn-play-m-olive','Denim xanh rêu nam','casual','m','denim-jacket',-85,76],
 ['pn-play-m-navy','Bộ thể thao xanh nam','casual','m','sport-coral',195,72],
 ['pn-play-f-peach','Hoodie đào nữ','casual','f','lavender-hoodie',95,68],
 ['pn-play-f-berry','Bộ thể thao mận nữ','casual','f','sport-coral',-40,70],
 ['pn-home-m-blue','Áo thun xanh lam nam','home','m','nha-thun-xanh',95,46],
 ['pn-home-m-green','Áo thun rêu nam','home','m','nha-thun-xanh',25,46],
 ['pn-home-f-pink','Áo thun hồng nữ','home','f','nha-thun-xanh',-85,49],
 ['pn-home-f-lilac','Áo thun tím nữ','home','f','nha-thun-xanh',140,49],
 ['pn-sleep-m-navy','Pijama xanh đậm nam','sleep','m','ngu-pijama-xanh',0,55],
 ['pn-sleep-f-rose','Pijama hồng nữ','sleep','f','ngu-pijama-hong',0,58]
];
function quiz(root,bank){
 const group=document.createElement('div');root.append(group);
 const checks=bank.map(([question,choices],i)=>{
 const item=document.createElement('fieldset');item.style.cssText='min-width:0;border:0;padding:6px 0;margin:0';
 const title=document.createElement('legend');title.textContent=(i+1)+'. '+question;item.append(title);group.append(item);
 return choices.map((choice,j)=>{
 const label=document.createElement('label');label.style.cssText='display:flex;gap:8px;align-items:center;padding:8px 0;cursor:pointer';
 const input=document.createElement('input');input.type='radio';input.name='ts13-'+i;input.style.cssText='width:18px;height:18px;flex:none';label.append(input,choice);item.append(label);return input
 })
 });
 return ()=>checks.map(row=>row.findIndex(el=>el.checked))
}
function internshipCard(root,id,place,refresh){
 const D=PNLDaily,d=D.touch(id),r=d.ledger.practice?.notary||{},cert=d.certificates.find(c=>c.trackId==='notary');
 const card=document.createElement('section');root.prepend(card);
 card.style.cssText='padding:14px;border:1px solid #94bdb3;border-radius:14px;background:#f3faf7;color:#174840;line-height:1.5;margin:8px 0;overflow-wrap:anywhere;text-align:left';
 function line(v,tag='p'){const el=document.createElement(tag);el.textContent=v;card.append(el);return el}
 line('TẬP SỰ CÔNG CHỨNG  ·  '+(r.register?'Đã đăng ký':r.accept?'TS-02':cert?'TS-01':'TS-00'),'strong');
 if(!cert){line('Đến Học viện Tư pháp, hoàn thành khóa nghề công chứng.');return}
 line('✓ Chứng nhận HVTP · '+cert.issuedOn);
 if(r.accept)line('✓ TP-TSCC-01a · Minh xác nhận ngày '+r.accept+' · Oanh hướng dẫn');
 if(r.register){line('✓ Quyết định đăng ký có hiệu lực từ '+r.register+' · '+(r.months||0)+'/12 tháng');line('Trình diện tại VPCC Phúc Nguyên và gặp Oanh để bắt đầu thực hành. Người tập sự không ký lời chứng.');return}
 const accept=!r.accept;
 if(accept&&place!=='notary'){line('Đến VPCC Phúc Nguyên → Hồ sơ & tập sự để gặp Minh.');return}
 if(!accept&&place!=='justice'){line('Đến Sở Tư pháp H → Quầy hồ sơ để nộp đăng ký.');return}
 if(accept&&!d.c.hired){line('Gặp Minh để hoàn tất tuyển dụng nhân viên văn phòng.');return}
 line(accept?'Minh · Anh đã nhận chứng nhận. Em hãy trả lời hai câu phỏng vấn.':'Chuyên viên Sở Tư pháp H · Đã đối chiếu TP-TSCC-01a và bản sao chứng nhận HVTP.','b');
 const read=accept?quiz(card,D.interview):()=>[];
 const b=line((accept?'Gửi phỏng vấn':'Nộp hồ sơ đăng ký')+' · 10 phút · +30 EXP','button');b.type='button';b.style.cssText='background:#12554d;color:white;border:0;border-radius:10px;padding:12px;width:100%;height:auto;white-space:normal;cursor:pointer';
 const msg=line('Hồ sơ mô phỏng trong game.');msg.setAttribute('role','status');
 b.onclick=()=>{try{D.internship(id,d.day,accept?'accept':'register',read());if(!accept){PNLSync.go('hanh-trinh-nghe-luat-3d.html?entry=city&v=city15&jobMode=notary-intern');return}card.remove();refresh();internshipCard(root,id,place,refresh)}catch(e){msg.textContent=e.message}}
}
return {internCases,internCase,casePicker,directory,casesFor,quiz,internshipCard,fields,colors,clothing,lawTasks,lawQuestions,mountLawStation,mount,step,route,content,reward}
})();
