// Hồ sơ giả định tại Hà Nội, tháng 12/2026. Không kết nối dữ liệu ngân hàng hay đất đai.
// BLDS 2015 Điều 321 khoản 5, Luật Đất đai 2024 Điều 45, Luật Công chứng
// 2024 Điều 42, 43, 50, 70-71. Biểu phí theo Điều 4 TT 257/2016/TT-BTC.
// Các bên chọn tất toán trước, đây không phải phương án duy nhất.
const case02=(()=>{
 const names=['Lễ tân Linh','Đoàn Gia Hứa','Kế toán Hằng','Lưu trữ Vy','CCV Oanh','Chị Hà','Chị Mai','Anh Vinh'];
 const portrait=i=>i===5?6:i===6?2:i;
 const docs=['Bản chính Giấy chứng nhận để đối chiếu','Giấy xác nhận độc thân của anh Vinh','Hồ sơ thế chấp và phương án xử lý với ngân hàng','Giấy tờ hôn nhân, định danh và cách tham gia của vợ anh Vinh','Căn cước chị Hà đã xuất trình'];
 const files=['Bản lưu hợp đồng có lời chứng','Bản chính Giấy chứng nhận của khách','Bản sao Giấy chứng nhận, giấy tờ nhân thân và hôn nhân','Tài liệu thế chấp, tất toán và xóa đăng ký','Ảnh ký và các tài liệu nghiệp vụ kèm theo'];
 const queries=[
  [5,'Ngân hàng nào nhận thế chấp? Dư nợ hiện tại bao nhiêu?', 'Tôi còn nợ 1,2 tỷ đồng tại Ngân hàng An Phúc. Tôi sẽ dùng tiền riêng để tất toán. Ngân hàng hẹn trả sổ và giấy tờ xóa thế chấp.'],
  [7,'Hai bên chốt giá, cách trả tiền và thời điểm nhận sổ thế nào?', 'Giá 4 tỷ đồng. Sau khi công chứng, chúng tôi chuyển đủ tiền qua ngân hàng. Chị Hà giao đất và bản chính Giấy chứng nhận ngay khi nhận đủ tiền.'],
  [5,'Ai chịu thuế thu nhập cá nhân, phí công chứng và tiền dịch vụ?', 'Tôi chịu thuế thu nhập cá nhân. Bên mua chịu phí công chứng và tiền dịch vụ soạn thảo, in ấn.'],
  [7,'Vợ anh sẽ tham gia giao dịch bằng cách nào?', 'Vợ tôi là Mai. Chúng tôi cùng nhận chuyển nhượng. Chưa có ủy quyền, tôi sẽ hẹn vợ đến cùng ký và mang giấy tờ kết hôn, căn cước.']
 ];
 const fields=[
  ['seller','Bên chuyển nhượng',['Ngân hàng An Phúc','Chị Hà'],2,'Ngân hàng là bên nhận thế chấp. Hãy xem tên người sử dụng đất.'],
  ['buyers','Bên nhận chuyển nhượng',['Anh Vinh và chị Mai','Chỉ anh Vinh'],1,'Đối chiếu lời xác nhận của cả hai người mua.'],
  ['security','Xử lý thế chấp',['Hẹn rút sổ sau khi ký','Đã tất toán và xóa đăng ký, có tài liệu đối chiếu'],2,'Chọn phương án đúng với xác nhận của ngân hàng và kết quả đăng ký.'],
  ['pay','Giá và cách thanh toán',['Chuyển 1,2 tỷ đồng cho ngân hàng','Trả 4 tỷ đồng tiền mặt trước khi ký','Chuyển khoản 4 tỷ đồng sau công chứng'],3,'Dư nợ khác với giá chuyển nhượng. Xem lại thỏa thuận thanh toán.'],
  ['handover','Giao đất và bản chính Giấy chứng nhận',['Ngay khi chị Hà nhận đủ tiền','Ngay khi ký, trước khi trả tiền'],1,'Kiểm tra mốc bàn giao hai bên đã thống nhất.'],
  ['tax','Thuế TNCN, phí và dịch vụ',['Bên mua chịu tất cả','Chị Hà chịu thuế, bên mua chịu phí và dịch vụ'],2,'Đối chiếu lại người chịu từng khoản.']
 ];
 const paper=(title,body)=>'<div class="paper"><b>'+title+'</b><p>'+body+'</p></div>';
 const checkboxes=(labels,values=[])=>labels.map((label,i)=>'<label><input type="checkbox" value="'+i+'" '+(values.includes(i)?'checked':'')+'>'+label+'</label>').join('');
 const exact=(a,b)=>Array.isArray(a)&&a.length===b.length&&b.every(i=>a.includes(i));
 const readyDocs=r=>r.searched&&exact(r.docs,[0,2,3]);
 const completeDraft=r=>fields.every(([k,,,i])=>r.form[k]===i);
 function valid(r,entry){
  if(!Number.isSafeInteger(entry.revision)||entry.revision<1||!r.form||typeof r.form!=='object'||Array.isArray(r.form)||
    ![r.docs,r.archive??[]].every(a=>Array.isArray(a)&&a.length<=5&&a.every(i=>Number.isInteger(i)&&i>=0&&i<5))||
    r.sign<0||r.sign>3||r.ask<0||r.ask>15||r.errors<0||r.bonus!==0||!!entry.award!==(r.n===27||!!r.practiceOnly))return false;
  return (r.n<=8||readyDocs(r))&&(r.n<=10||r.refused&&r.ask===15&&r.verified)&&
   (r.n<=13||completeDraft(r))&&(r.n<=16||r.sign===3)&&(r.n<=18||r.atDesk&&r.quoted)&&
   (r.n<=20||r.paid)&&(r.n<=23||r.filed&&exact(r.archive,[0,2,3,4]))
 }
 function canAdvance(){
  switch(q.n){
   case 8:return readyDocs(q);
   case 10:return q.refused&&q.ask===15&&q.verified;
   case 13:return completeDraft(q);
   case 16:return q.sign===3;
   case 18:return q.atDesk&&q.quoted;
   case 20:q.paid=true;break;
   case 23:return q.filed;
  }
  return true
 }
 function update(k){q[k]=true;persist();render()}
 function inspect(){
  if(!q.searched)return fail('Hãy tra cứu tình trạng thửa đất trước khi gửi yêu cầu.');
  if(q.docs.includes(1))return fail('Anh Vinh cho biết đã kết hôn. Hãy kiểm tra giấy tờ phù hợp với lời khai.');
  if(q.docs.includes(4))return fail('Chị Hà đã đưa căn cước. Chỉ chọn những gì còn thiếu.');
  if(!q.docs.includes(0))return fail('Ca này chưa có dữ liệu điện tử thay thế. Bản photo chưa đủ để đối chiếu.');
  if(!q.docs.includes(2))return fail('Ai đang giữ Giấy chứng nhận? Cần làm rõ quyền của bên nhận thế chấp.');
  if(!q.docs.includes(3))return fail('Anh Vinh nói “hai vợ chồng”. Cần làm rõ ai sẽ tham gia và với tư cách nào.');
  next()
 }
 function draftCheck(){
  const missing=fields.find(([k,,,i])=>q.form[k]!==i);
  if(missing)return fail(missing[1]+' · '+missing[4]);
  next()
 }
 function archive(){
  if(q.archive?.includes(1))return fail('Phải trả bản chính Giấy chứng nhận cho khách sau khi đối chiếu.');
  if(!exact(q.archive,[0,2,3,4]))return fail('Kiểm tra bản lưu, bản sao, chứng từ xử lý thế chấp và ảnh ký.');
  q.filed=true;next()
 }
 function quote(){if(q.n!==18||!q.atDesk)return;q.quoted=true;next()}
 const searchResult='Có đăng ký thế chấp tại Ngân hàng An Phúc. Chưa ghi nhận thông báo ngăn chặn khác. Cần kiểm tra tiếp hồ sơ bảo đảm.';
 const release='Chị Hà đã tất toán bằng tiền riêng. Có xác nhận của ngân hàng, kết quả xóa đăng ký thế chấp và bản chính Giấy chứng nhận. Tra cứu lại không thấy ngăn chặn.';
 function journal(){
  const n=q.n;
  $('log').textContent=['HỒ SƠ 02 · ĐẤT ĐANG THẾ CHẤP','Tình huống giả định · Hà Nội, tháng 12/2026',n>2&&'CCV hướng dẫn · Oanh',
   n>=5&&'Chị Hà chuyển nhượng 80 m² đất tại Cầu Giấy cho vợ chồng anh Vinh.',
   n>=7&&'Hồ sơ ban đầu gồm căn cước hai khách, giấy xác nhận tình trạng hôn nhân của Hà và bản photo Giấy chứng nhận.',
   q.searched&&'Tra cứu ban đầu · '+searchResult,
   ...queries.map(([i,,answer],j)=>(q.ask&(1<<j))?names[i]+' · '+answer:''),
   q.verified&&release,q.verified&&'Chị Mai đã xuất trình giấy tờ và xác nhận cùng nhận chuyển nhượng.',
   n>13&&'Đã soạn dự thảo. Đã ký '+q.sign+'/3.',q.paid&&'Đã thu 2.700.000 đồng phí và 200.000 đồng dịch vụ.',
   q.filed&&'Vy đã nhận đủ bộ hồ sơ lưu.',n===27&&'CCV Oanh đã xác nhận hoàn tất.'
  ].filter(Boolean).join('\n\n');box.showModal()
 }
 function interview(){
  if(!q.refused)return say(1,'Em trả lời anh chị thế nào về đề nghị ký trước và ghi tên cả hai vợ chồng?')+
   btn('Cho ký tạm, hẹn bổ sung sổ sau.',"fail('Chưa làm rõ thế chấp, chưa đối chiếu được bản chính và chưa đủ người tham gia.')",'')+
   btn('Hoãn ký, làm rõ việc giải chấp và tư cách của từng người mua.',"case02.update('refused')",'')+
   btn('Chỉ cần rút sổ, anh Vinh ký thay cả hai.',"fail('Lời đề nghị của anh Vinh chưa chứng minh quyền đại diện cho vợ.')",'');
  if(q.ask===15)return paper('Buổi hẹn bổ sung','Chị Hà nộp xác nhận tất toán bằng tiền riêng, kết quả xóa đăng ký thế chấp và bản chính Giấy chứng nhận.')+say(6,'Tôi là Mai, vợ anh Vinh. Đây là căn cước và giấy chứng nhận kết hôn. Tôi cùng chồng nhận chuyển nhượng và sẽ trực tiếp ký.')+
   btn('Đối chiếu giấy tờ và tra cứu lại','case02.verify()');
  return '<p>Chưa thể ký tạm. Em cần hỏi gì thêm?</p>'+queries.map(([i,t,a],j)=>q.ask&(1<<j)?say(i,a):btn(t,'ask('+(1<<j)+')','')).join('')
 }
 function verify(){if(q.n!==10||!q.refused||q.ask!==15)return;q.verified=true;next()}
 function page(show){
  const n=q.n;
  $('score').textContent=q.practiceOnly?'Luyện lại':n===27?'+150 EXP · +50 uy tín':'Tập sự · 02';
  switch(n){
  case 1:show('Đất đang thế chấp',say(1,'Dạ thưa cô, em đã sắp xếp xong hồ sơ buổi sáng. Hôm nay cô có cần em hỗ trợ tiếp nhận hay rà soát giao dịch nào không ạ?')+'<small>Chạm dấu ! trên bàn cô Oanh để nhận việc.</small>','Đến gặp cô Oanh');break;
  case 2:show('Nhận hồ sơ 02',say(4,'Có hồ sơ đề nghị công chứng hợp đồng chuyển nhượng quyền sử dụng đất đang thế chấp. Hứa tiếp khách, kiểm tra hồ sơ và soạn dự thảo giúp cô. Có vướng mắc gì thì báo cô ngay.')+'<small>26 bước · 150 EXP và 50 uy tín khi hoàn thành lần đầu</small>','Nhận nhiệm vụ');break;
  case 3:show('Bàn tiếp khách',say(0,'Em mời chị Hà và anh Vinh vào bàn giữa. Công chứng viên Oanh và anh Hứa, người tập sự, sẽ hỗ trợ anh chị ạ.'),'Tiếp khách');break;
  case 4:show('Mở đầu cuộc gặp',btn('Anh chị đã thống nhất rồi thì ký luôn nhé?', "fail('Cần nghe yêu cầu và kiểm tra hồ sơ trước khi đề nghị ký.')",'')+btn('Dạ chào chị Hà, chào anh Vinh. Văn phòng có thể hỗ trợ gì cho giao dịch của anh chị hôm nay ạ?','next()',''));break;
  case 5:show('Nghe yêu cầu',say(5,'Em ơi, tôi muốn sang tên mảnh đất 80 m² ở Cầu Giấy cho anh Vinh.')+say(7,'Vâng, hai vợ chồng tôi chốt mua rồi, làm nhanh giúp tụi em.'),'Ghi nhận yêu cầu chuyển nhượng');break;
  case 6:show('Đề nghị xuất trình',say(1,'Anh chị vui lòng cho em xem giấy tờ tùy thân, bản chính Giấy chứng nhận quyền sử dụng đất, giấy tờ về tình trạng hôn nhân và hồ sơ tín dụng liên quan ạ.'),'Nhận giấy tờ');break;
  case 7:show('Giấy tờ trên bàn',say(5,'Căn cước với giấy độc thân tôi có đây. Sổ đỏ thì đang cắm ngân hàng nên chỉ có bản photo.')+say(7,'Tôi mang căn cước mình thôi, vợ tôi bận.'),'Rà soát hồ sơ');break;
  case 8:show('Còn thiếu gì?',(q.searched?paper('Kết quả tra cứu mô phỏng',searchResult):btn('Tra cứu thế chấp và ngăn chặn',"case02.update('searched')",''))+'<p>Chọn các mục cần bổ sung. Ca này chưa có bản chính điện tử thay thế.</p>'+checkboxes(docs,q.docs),'Gửi yêu cầu bổ sung','case02.inspect()');break;
  case 9:show('Đề nghị ký tạm',say(5,'Thôi cứ cho ký tạm trước đi, mai tôi rút sổ ra kẹp vào.')+say(7,'Vợ tôi không ra được đâu, cứ ghi tên cả hai vợ chồng vào cho tiện.'),'Trao đổi với khách');break;
  case 10:show(!q.refused?'Xử lý đề nghị':q.ask===15?'Đối chiếu bổ sung':'Làm rõ thỏa thuận',interview());break;
  case 11:show('Báo cáo cô Oanh',paper('Tra cứu lại · Mô phỏng','Đã xóa đăng ký thế chấp. Không ghi nhận thông báo ngăn chặn.')+say(1,'Thưa cô, chị Hà đã tất toán và xóa đăng ký thế chấp. Em đã đối chiếu bản chính, xác nhận của ngân hàng và giấy tờ của hai vợ chồng. Chị Mai đã đến cùng anh Vinh ạ.'),'Trình hồ sơ đối chiếu');break;
  case 12:show('Nhận chỉ dẫn',say(4,'Cô đã kiểm tra nguồn gốc đất, điều kiện chuyển nhượng và các bên tham gia. Hứa ghi rõ việc giải chấp, thanh toán qua ngân hàng, bàn giao giấy tờ và trách nhiệm thuế, phí nhé.'),'Mở máy tính');break;
  case 13:show('Soạn dự thảo','<small>80 m² · Cầu Giấy · Mở Hồ sơ 02 để xem lời khách</small>'+fields.map(([k,t,options])=>'<span class="field">'+t+field(k,['Chọn phương án',...options]).replace('aria-label="Chọn phương án"','aria-label="'+t+'"')+'</span>').join(''),'Hoàn tất soạn thảo','case02.draftCheck()');break;
  case 14:show('Trình dự thảo',paper('Chuyển nhượng 80 m² tại Cầu Giấy','Chị Hà → Anh Vinh và chị Mai<br>Đã tất toán và xóa đăng ký thế chấp.<br>Chuyển khoản 4 tỷ đồng sau công chứng. Giao đất và bản chính Giấy chứng nhận ngay khi nhận đủ tiền.<br>Chị Hà chịu thuế TNCN. Bên mua chịu phí công chứng và tiền dịch vụ.')+say(1,'Dạ em trình cô dự thảo kèm hồ sơ để cô kiểm tra trước khi cho các bên ký ạ.'),'Đưa dự thảo cho cô Oanh');break;
  case 15:show('Giải thích hợp đồng',say(4,'Khoản vay đã được tất toán và thế chấp đã được xóa đăng ký. Bên mua chuyển đủ 4 tỷ đồng sau công chứng. Khi nhận đủ tiền, chị Hà giao đất và giấy tờ. Hai bên phối hợp đăng ký biến động và thực hiện nghĩa vụ tài chính.')+say(4,'Mời anh chị đọc lại. Nếu còn điều gì chưa rõ về quyền, nghĩa vụ và hậu quả pháp lý, hãy hỏi trước khi ký.'),'Mời từng người xác nhận');break;
  case 16:{
   const ids=[5,7,6],i=ids[q.sign];
   show('Ký trước mặt CCV','<p>Mô phỏng chụp ảnh khi ký và lưu vào hồ sơ.</p>'+ids.slice(0,q.sign).map(id=>'<article>✓ '+names[id]+' đã ký</article>').join('')+(i?say(i,['Tôi đã đọc và hiểu rồi. Cứ theo thế mà làm.','Tôi đồng ý. Tôi ký vào đây ạ.','Tôi đã đọc, hiểu và tự nguyện cùng chồng nhận chuyển nhượng.'][q.sign]):''),i?'Mời '+['chị Hà','anh Vinh','chị Mai'][q.sign]+' ký':'Chuyển lại cho CCV',i?'signOne()':'next()');break}
  case 17:show('Ký lời chứng',say(4,'Cô đã kiểm tra giấy tờ và chữ ký, ký lời chứng và từng trang. Văn phòng đã đóng dấu. Hứa dẫn khách sang kế toán rồi bàn giao kết quả nhé.')+'<div id="seal">Đã công chứng</div>','Dẫn khách sang hành chính');break;
  case 18:if(!q.atDesk){show('Đến quầy kế toán',say(1,'Em mời anh chị cùng em đến bàn chị Hằng để thanh toán ạ.')+'<p>Chạm <b>Kế toán</b> trong phòng để báo phí.</p>');break}
   show('Báo phí cho khách',paper('Phiếu tính thử · 4 tỷ đồng','Phí công chứng bằng 2,2 triệu đồng cộng 0,05% phần vượt 3 tỷ đồng. Giá dịch vụ soạn thảo và in ấn giả định là 200.000 đồng.')+
   btn('Phí 2.200.000 đ và dịch vụ 200.000 đ',"fail('Còn thiếu phần phí tính trên giá trị vượt 3 tỷ đồng.')",'')+
   btn('Phí 2.700.000 đ và dịch vụ 200.000 đ','case02.quote()','')+
   btn('Phí công chứng 2.900.000 đ, miễn dịch vụ',"fail('Tổng tiền đúng nhưng cần tách phí công chứng và giá dịch vụ.')",''));break;
  case 19:show('Chuyển khoản',say(1,'Phí công chứng là 2.700.000 đồng. Giá dịch vụ soạn thảo và in ấn là 200.000 đồng. Tổng cộng 2.900.000 đồng ạ.')+say(7,'Để tôi chuyển khoản luôn cho gọn. Xong gửi biên lai cho tôi nhé.')+'Chạm <b>Nộp phí</b> tại bàn kế toán.');break;
  case 20:show('Xác nhận thu',say(2,'Chị đã nhận đủ 2.900.000 đồng. Đây là biên lai thu phí và chứng từ dịch vụ. Em bàn giao văn bản cho khách nhé.')+'Chạm <b>Nhận biên lai</b> tại bàn chị Hằng.');break;
  case 21:show('Trả kết quả',say(1,'Em gửi anh chị hợp đồng đã công chứng, biên lai và chứng từ dịch vụ. Mời anh chị kiểm tra lại. Em xin trả bản chính giấy tờ đã đối chiếu cho người xuất trình ạ.'),'Giao kết quả và tiễn khách');break;
  case 22:show('Bàn giao lưu trữ',say(1,'Chị Vy ơi, em mang bản lưu hợp đồng, bản sao Giấy chứng nhận và hồ sơ liên quan đến thế chấp, giải chấp sang ạ.')+'Chạm <b>Lưu trữ</b> để đến gặp chị Vy.');break;
  case 23:show('Đối chiếu bản lưu',say(3,'Hứa chọn đúng tài liệu cần lưu để chị kiểm đếm và vào sổ nhé.')+checkboxes(files,q.archive)+'<small>Chạm Bàn giao tại bàn Vy sau khi chọn.</small>');break;
  case 24:show('Ký giao nhận',say(3,'Chị đã kiểm đếm đủ danh mục và vào sổ lưu trữ. Hứa ký xác nhận bàn giao nhé.'),'Ký xác nhận và về phòng nghiệp vụ');break;
  case 25:show('Báo cáo hoàn thành',say(1,'Dạ thưa cô, các bên đã ký công chứng, thanh toán và nhận kết quả. Em đã ký bàn giao đầy đủ hồ sơ lưu trữ ạ.'),'Báo cáo cô Oanh');break;
  case 26:show('Đánh giá của cô Oanh',say(4,'Hứa đã không để khách ký tạm. Em làm rõ việc giải chấp và bảo đảm cả hai người mua cùng tham gia. Cô xác nhận hoàn thành hồ sơ này.'),q.practiceOnly?'Kết thúc luyện tập':'Nhận thưởng');break;
  case 27:show('Hoàn tất hồ sơ 02','<div id="seal">'+(q.practiceOnly?'Đã luyện lại':'+150 EXP · +50 uy tín')+'</div>'+paper('26 bước · '+q.errors+' lần cần sửa','Các bên chọn giải chấp trước. Nếu thế chấp vẫn còn, cần xem xét sự đồng ý của bên nhận thế chấp và các điều kiện liên quan. Không suy đoán quyền ký thay chỉ từ quan hệ vợ chồng.')+'<small>Đã đủ điều kiện nhận ca tiếp theo khi có. Luyện lại không cộng điểm.</small>'+btn('Xem nhật ký','journal()')+btn('Xem lại Hồ sơ 01','switchCase(1)',''),'Về VPCC','leaveCase()');break
  }
 }
 return {names,portrait,page,valid,canAdvance,update,inspect,verify,draftCheck,archive,quote,journal}
})();
