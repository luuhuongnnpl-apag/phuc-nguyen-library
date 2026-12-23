// Hồ sơ 03 · quest_ccv_oanh_mua_ban_oto_02. Dữ liệu và tra cứu đều giả lập.
// Phí trong bài theo Điều 4 TT 257/2016/TT-BTC, giá dịch vụ chỉ là ví dụ.
const case03=(()=>{
 const names=['Lễ tân Linh','Đoàn Gia Hứa','Kế toán Hằng','Lưu trữ Vy','CCV Oanh','Anh Minh','Vợ anh Minh','Chị Lan'];
 const portrait=i=>i===5?7:i===7?2:i;
 const stages=['B1. Tiếp nhận yêu cầu','B2. Thụ lý yêu cầu','B3. Thực hiện công chứng','B4. Hoàn tất thủ tục'];
 const docs=['Bản chính đăng ký ô tô','Căn cước chị Lan','Bản chính giấy kiểm định còn hiệu lực','Giấy tờ hôn nhân và căn cứ xác định quyền bán xe','Phiếu yêu cầu đã điền'];
 const files=['Bản lưu hợp đồng đã công chứng','Bản chính đăng ký xe của khách','Bản sao đăng ký và giấy kiểm định xe','Bản sao căn cước và giấy kết hôn','Phiếu yêu cầu, ảnh ký và tài liệu nghiệp vụ'];
 const vehicle='Ô tô 5 chỗ · Biển 30A-000.00<br>Số khung <b>PNL26CAR000001234</b><br>Số máy <b>PNL-6208</b>';
 const fields=[
  ['seller','Bên bán',['Anh Minh','Vợ chồng anh Minh'],2],
  ['buyer','Bên mua',['Chị Lan','Vợ anh Minh'],1],
  ['vin','Số khung',['PNL26CAR000001243','PNL26CAR000001234'],2],
  ['engine','Số máy',['PNL-6208','PNL-6280'],1],
  ['plate','Biển kiểm soát',['30A-000.08','30A-000.00'],2],
  ['price','Giá bán',['300 triệu đồng','600 triệu đồng'],2],
  ['delivery','Bàn giao',['Giao xe và giấy tờ theo thỏa thuận khi nhận đủ tiền','Giao xe ngay khi lập phiếu yêu cầu'],1],
  ['registration','Trách nhiệm sau khi bán',['Bên mua giữ nguyên đăng ký của anh Minh','Bên bán làm thủ tục thu hồi, bên mua nộp lệ phí trước bạ và sang tên'],2]
 ];
 const traps=[
  ['Bản sao đăng ký có đủ để ký ngay?',['Cho ký tạm, hẹn đối chiếu sau.','Chưa ký. Yêu cầu bản chính giấy tờ xe để đối chiếu.'],1,20,-30,'Hồ sơ này chỉ có bản photo, chưa có dữ liệu thay thế để đối chiếu. Em cần kiểm tra bản chính trước khi cho ký.'],
  ['Ai có quyền bán chiếc xe?',['Xác minh hôn nhân và nguồn gốc xe. Nếu là tài sản chung, yêu cầu vợ anh Minh cùng ký hoặc có ủy quyền hợp lệ.','Chỉ cần anh Minh ký vì đăng ký xe ghi tên anh.'],0,20,-25,'Tên trên đăng ký chưa đủ để kết luận xe là tài sản riêng. Với xe là tài sản chung, cần sự đồng thuận của cả hai vợ chồng.'],
  ['Em trả lời đề nghị ghi giá thế nào?',['Ghi 300 triệu đồng theo đề nghị của anh Minh.','Từ chối ghi thấp giá. Ghi đúng 600 triệu đồng như hai bên đã thỏa thuận.'],1,15,-20,'Ghi giá thấp hơn thực tế gây rủi ro về thuế và tranh chấp số tiền thanh toán. Hãy đối chiếu với lời khai ban đầu.']
 ];
 const exact=(a,b)=>Array.isArray(a)&&a.length===b.length&&b.every(i=>a.includes(i));
 const checked=r=>r.searched&&exact(r.docs,[0,2,3]);
 const draftOK=r=>fields.every(([k,,,index])=>r.form[k]===index);
 const archived=r=>exact(r.archive,[0,2,3,4]);
 const marks=r=>r.marks??[];
 const points=r=>marks(r).reduce((a,b)=>a+b,0);
 const signed=n=>n>0?'+'+n:String(n);
 function valid(r,entry){
  const m=marks(r),n=r.n,a=r.ask;
  if(!Number.isSafeInteger(entry.revision)||entry.revision<1||!Number.isInteger(n)||n<1||n>27||
   !Array.isArray(m)||m.length>3||!Number.isInteger(a)||a<0||a>3||a>m.length||m.length>a+1||
   !m.every((v,i)=>traps[i].slice(3,5).includes(v)&&(i<a||v<0))||
   !r.form||typeof r.form!=='object'||Array.isArray(r.form)||r.bonus!==0||
   !Number.isInteger(r.sign)||r.sign<0||r.sign>3||!Number.isInteger(r.errors)||r.errors<0||
   ![r.docs,r.archive??[]].every(v=>Array.isArray(v)&&v.length<=5&&v.every(i=>Number.isInteger(i)&&i>=0&&i<5))||
   !!entry.award!==(n===27||!!r.practiceOnly))return false;
  return (n>=8||!m.length)&&(n>=10||m.length<=2)&&(!m.length||checked(r))&&
   (n<=8||a>=2)&&(n<=10||a===3)&&(n<=11||r.verified)&&(n<=14||draftOK(r))&&
   (n<=17||r.sign===3)&&(n<=19||r.atDesk&&r.quoted)&&(n<=21||r.paid)&&
   (n<=22||r.delivered)&&(n<=23||archived(r))&&(n<=24||r.filed)
 }
 function canAdvance(){
  return !({8:!checked(q)||q.ask!==2,10:q.ask!==3,11:!q.verified,14:!draftOK(q),17:q.sign!==3,
   19:!q.quoted||!q.atDesk,21:!q.paid,22:!q.delivered,23:!archived(q),24:!q.filed,
   26:!q.filed||PNLDaily.carScore(q.marks)===null})[q.n]
 }
 function choose(i,index){
  if(busy||failed||q.ask!==i||q.n!==(i===2?10:8)||!checked(q))return;
  const [,,right,gain,loss,hint]=traps[i],ok=index===right;
  q.marks??=[];
  if(q.marks.length===i)q.marks.push(ok?gain:loss);
  if(!ok){fail('Cô Oanh · '+hint+' Chọn lại để tiếp tục.');score();return}
  q.ask++;
  persist();render()
 }
 function score(){
  $('score').textContent=(q.practiceOnly?'Luyện tập · ':'')+signed(points(q))+' EXP'+(q.n<27?' tạm tính':'')
 }
 function askTrap(i){
  const [title,answers]=traps[i];
  return '<h3>'+title+'</h3>'+answers.map((v,j)=>btn(v,'case03.choose('+i+','+j+')','')).join('')+
   '<small>Điểm tính theo lần chọn đầu. Em có thể sửa câu trả lời.</small>'
 }
 function check(){
  if(!exact(q.docs,[0,2,3]))return fail('Cô Oanh · Đối chiếu từng giấy tờ với những gì hai khách đã nộp. Chỉ đánh dấu phần còn thiếu.');
  q.searched=true;persist();render()
 }
 function action(){
  switch(q.n){
   case 11:q.verified=true;break;
   case 14:{
    const bad=fields.find(([k,,,index])=>q.form[k]!==index);
    if(bad)return fail('Cô Oanh · Kiểm tra lại mục “'+bad[1]+'” với hồ sơ và thỏa thuận của các bên.');
    break
   }
   case 17:
    if(q.sign>=3)return;
    q.sign++;persist();render();arrange(false);return;
   case 19:
    if(q.form.fee!==2||q.form.service!==1)return fail('Tính riêng phí trên giá trị xe và giá dịch vụ theo bảng niêm yết mô phỏng.');
    q.quoted=true;break;
   default:return
  }
  next()
 }
 const taskLabel=()=>({19:q.atDesk?'':'Gặp Hằng',20:'Chuyển khoản',21:'Nhận biên lai',22:'Trả kết quả',23:'Bàn giao cho Vy',24:'Ký sổ lưu trữ'})[q.n];
 function useDesk(){
  if(failed||busy)return;
  switch(q.n){
   case 19:q.atDesk=true;persist();render();arrange(false);return;
   case 20:break;
   case 21:q.paid=true;break;
   case 22:if(!q.paid)return;q.delivered=true;break;
   case 23:if(!archived(q))return fail('Vy · Kiểm lại bản lưu, các bản sao và tài liệu kèm theo. Trả bản chính giấy tờ xe cho khách.');break;
   case 24:q.filed=true;break;
   default:return
  }
  next()
 }
 // The same checkboxes support keyboard, touch and desktop drag-and-drop.
 function wireDocs(){
  const target=$('missingDocs');
  if(!target)return;
  const labels=[...$('body').querySelectorAll('label')];
  for(const [i,label] of labels.entries()){
   label.draggable=true;
   label.ondragstart=e=>e.dataTransfer.setData('text/plain',String(i))
  }
  target.ondragover=e=>e.preventDefault();
  target.ondrop=e=>{
   e.preventDefault();
   const index=e.dataTransfer.getData('text/plain');
   if(!/^[0-4]$/.test(index))return;
   const input=labels[Number(index)].querySelector('input');
   if(!input.checked)input.click()
  };
  function count(){target.textContent='Cần bổ sung · '+labels.filter(l=>l.querySelector('input').checked).length+' mục'}
  for(const label of labels)label.onchange=count;
  count()
 }
 const checks=(list,values=[])=>list.map((t,i)=>'<label><input type="checkbox" value="'+i+'" '+(values.includes(i)?'checked':'')+'>'+t+'</label>').join('');
 const paper=(title,html)=>'<div class="paper"><b>'+title+'</b><p>'+html+'</p></div>';
 const pick=([k,title,items])=>'<div class="field">'+title+field(k,['Chọn '+title.toLowerCase(),...items])+'</div>';
 const deskHint=()=>'<p>Chạm <b>“'+taskLabel()+'”</b> trong phòng hành chính.</p>';
 const feedback=()=>['Giấy tờ xe','Tài sản chung','Giá bán'].map((label,i)=>label+'  '+signed(q.marks[i])+' EXP').join('\n');
 function journal(){
  const n=q.n;
  $('log').textContent=n===27?[
   'HỒ SƠ 03  ·  HOÀN THÀNH 26 BƯỚC',stages.join('\n'),
   'Giấy tờ đã kiểm tra trong ca này',
   '1. Nhân thân · Căn cước của vợ chồng anh Minh và chị Lan.\n2. Xe · Bản chính đăng ký và giấy kiểm định còn hiệu lực.\n3. Hôn nhân · Giấy kết hôn và xác nhận xe là tài sản chung.\n4. Hồ sơ khác · Phiếu yêu cầu và dự thảo. Kiểm tra ủy quyền nếu có người đại diện.',
   feedback(),(q.practiceOnly?'Điểm luyện tập · ':'Đã ghi nhận · ')+signed(points(q))+' EXP'
  ].join('\n\n'):[
   'HỒ SƠ 03  ·  MUA BÁN Ô TÔ','CCV Oanh  ·  Bước '+n+'/26',
   n>=5?'Anh Minh bán ô tô 5 chỗ cho chị Lan với giá 600 triệu đồng.':'',
   n>=7?'Đã nhận phiếu yêu cầu, hai căn cước và bản photo đăng ký xe.':'',
   q.searched?'Tra cứu mô phỏng chưa thấy cảnh báo ngăn chặn.':'',
   n>=11?'Đã xuất trình bản chính đăng ký, kiểm định, giấy kết hôn và căn cước của vợ anh Minh. Hai vợ chồng cùng bán xe.':'',
   n>=11?vehicle.replaceAll('<br>','\n').replace(/<\/?b>/g,''):'',
   n>=13?'Nhận đủ tiền thì giao xe và giấy tờ theo thỏa thuận. Bên bán làm thủ tục thu hồi. Chị Lan chịu lệ phí trước bạ và làm thủ tục sang tên.':'',
   n>=17?'Chữ ký · '+q.sign+'/3':'',q.paid?'Hằng đã thu đủ hai khoản.':'',q.filed?'Vy đã nhận hồ sơ lưu.':''
  ].filter(Boolean).join('\n\n');
  box.showModal()
 }
 function page(show){
  const n=q.n;
  score();
  $('stage').textContent=n===27?'ĐÃ HOÀN THÀNH':stages[n<=7?0:n<=12?1:n<=18?2:3];
  switch(n){
   case 1:show('Gặp cô Oanh',say(1,'Thưa cô, em đã kiểm tra xong danh mục hồ sơ sáng nay. Cô có giao dịch nào cần em hỗ trợ tiếp nhận và rà soát không ạ?'),'Đến bàn cô Oanh');break;
   case 2:show('Mua bán xe ô tô',say(4,'Em tiếp anh Minh và chị Lan ở bàn trung tâm nhé. Kiểm tra kỹ hồ sơ xe và tình trạng hôn nhân, báo cô thụ lý rồi mới soạn dự thảo.')+
    '<p>4 giai đoạn · 26 bước · Tối đa 55 EXP</p><small>Hồ sơ giả định. Ba quyết định được tính điểm ở lần chọn đầu.</small>','Nhận nhiệm vụ');break;
   case 3:show('Mời khách vào bàn',say(0,'Mời anh Minh và chị Lan vào bàn trung tâm. Cô Oanh và anh Hứa sẽ hỗ trợ anh chị ạ.'),'Tiếp khách');break;
   case 4:show('Phiếu yêu cầu công chứng',say(1,'Em chào anh Minh, chị Lan. Mời anh chị điền phiếu yêu cầu. Hôm nay anh chị cần văn phòng hỗ trợ giao dịch gì ạ?'),'Trao phiếu cho khách');break;
   case 5:show('Ghi nhận yêu cầu',say(5,'Anh bán chiếc ô tô 5 chỗ cho chị Lan. Hai bên chốt giá 600 triệu đồng rồi.')+say(7,'Em mua xe đi làm. Đây là phiếu đã điền, giúp tụi em làm xong trong sáng nay nhé.'),'Tiếp nhận phiếu');break;
   case 6:show('Hướng dẫn nộp giấy tờ',requestDocuments('Anh chị vui lòng cho em xem các giấy tờ sau ạ.','Giấy tờ về tình trạng hôn nhân của bên bán.','Bản chính đăng ký xe và giấy kiểm định còn hiệu lực.'),'Nhận giấy tờ');break;
   case 7:show('Tài liệu khách mang đến',say(5,'Anh có căn cước. Đăng ký xe bạn anh giữ nên chỉ có bản photo. Anh chưa mang đăng kiểm. Xe đứng tên mình anh, chắc khỏi cần giấy kết hôn nhỉ?')+say(7,'Em có căn cước đây ạ.'),'Mở bảng kiểm');break;
   case 8:
    if(!q.searched)show('Hồ sơ còn thiếu gì?',paper('Đã nhận','Phiếu yêu cầu, căn cước anh Minh và chị Lan, bản photo đăng ký xe.')+'<p>Tích chọn giấy tờ còn thiếu hoặc kéo từng mục vào ô bên dưới.</p>'+checks(docs,q.docs)+'<div id="missingDocs" role="status" style="border:2px dashed #388071;border-radius:10px;padding:12px;text-align:center;background:#ebf0e6"></div>','Đối chiếu và tra cứu ngăn chặn','case03.check()');
    else if(q.ask<2)show('Rà soát hồ sơ',paper('Kết quả tra cứu mô phỏng','Chưa thấy cảnh báo ngăn chặn đối với xe.')+askTrap(q.ask));
    else show('Thông báo thiếu hồ sơ',say(1,'Em còn thiếu bản chính đăng ký và giấy kiểm định xe. Anh cho em xác minh tình trạng hôn nhân và nguồn gốc xe để biết ai cần tham gia ký nhé.'),'Nghe anh Minh trả lời');
    break;
   case 9:show('Đề nghị của bên bán',say(5,'Em cứ cho ký tạm đi, chiều anh mang bản gốc lên kẹp vào. Ghi khoảng 300 triệu thôi cho chị Lan đỡ tốn thuế với phí nhé.'),'Trao đổi với khách');break;
   case 10:
    if(q.ask===2)show('Giá ghi trong hợp đồng',askTrap(2));
    else show('Giải thích cho khách',say(1,'Em chưa thể mời ký khi chưa đối chiếu giấy tờ xe. Nếu là tài sản chung, vợ anh cần cùng ký hoặc có ủy quyền hợp lệ. Mình ghi đúng giá thực tế 600 triệu đồng để tránh rủi ro cho cả hai bên ạ.'),'Yêu cầu bổ sung');
    break;
   case 11:show('Đối chiếu bản chính',say(5,'Vợ anh mang đủ bản chính đến rồi. Hai bên thống nhất ghi đúng 600 triệu đồng.')+say(6,'Xe là tài sản chung của vợ chồng tôi. Tôi đồng ý bán và sẽ cùng ký.')+paper('Hồ sơ bổ sung','Đăng ký xe, giấy kiểm định còn hiệu lực, giấy kết hôn và căn cước của vợ anh Minh.<br>'+vehicle),'Xác nhận đã đối chiếu','case03.action()');break;
   case 12:show('Trình cô Oanh thụ lý',say(1,'Thưa cô, em đã đối chiếu đủ bản chính. Vợ chồng anh Minh cùng bán xe, chị Lan mua với giá 600 triệu đồng. Tra cứu chưa thấy cảnh báo ngăn chặn. Em trình cô xem xét thụ lý ạ.'),'Trình hồ sơ');break;
   case 13:show('Cô Oanh duyệt thụ lý',say(4,'Cô đồng ý thụ lý. Em soạn hợp đồng đúng thông tin trên đăng ký và giá đã thỏa thuận. Ghi rõ việc giao xe, thu hồi đăng ký, biển số và trách nhiệm sang tên nhé.')+say(7,'Em sẽ nộp lệ phí trước bạ và sang tên. Khi nhận đủ tiền, bên bán giao xe và giấy tờ theo thỏa thuận.'),'Mở dự thảo');break;
   case 14:show('Soạn hợp đồng',paper('Đăng ký xe mô phỏng',vehicle)+'<small>Mở “Hồ sơ 03” để xem lại thỏa thuận. Chọn thông tin cho từng mục.</small>'+fields.map(pick).join(''),'Kiểm tra dự thảo','case03.action()');break;
   case 15:show('Trình dự thảo',paper('Hợp đồng mua bán ô tô','Vợ chồng anh Minh bán cho chị Lan · 600 triệu đồng.<br>'+vehicle)+say(1,'Em đã đối chiếu số khung, số máy, biển số và kiểm tra điều khoản bàn giao. Em trình cô dự thảo kèm bộ hồ sơ gốc ạ.'),'Chuyển dự thảo và bản chính');break;
   case 16:show('Giải thích trước khi ký',say(4,'Anh chị đọc lại hợp đồng nhé. Bên bán giao xe như đã thỏa thuận và làm thủ tục thu hồi đăng ký, biển số. Bên mua nộp lệ phí trước bạ và sang tên. Anh chị đã hiểu quyền, nghĩa vụ và hậu quả của việc ký kết chưa? Nếu đồng ý, mời từng người ký từng trang trước mặt tôi.'),'Ghi nhận ý kiến các bên');break;
   case 17:{
    const i=q.sign;
    show('Ký từng trang · '+i+'/3',i<3?say(5+i,['Tôi đã hiểu và đồng ý bán xe.','Tôi đồng ý với các điều khoản và cùng ký bán.','Em đã đọc kỹ và đồng ý mua theo hợp đồng.'][i])+'<p>Cô Oanh trực tiếp chứng kiến việc ký và ghi nhận ảnh ký trong hồ sơ mô phỏng.</p>':paper('Đủ ba chữ ký','Anh Minh, vợ anh Minh và chị Lan đã ký từng trang trước mặt cô Oanh.'),i<3?'Mời '+names[5+i].toLowerCase()+' ký':'Trình cô Oanh ký lời chứng',i<3?'case03.action()':'next()');break
   }
   case 18:show('Ký lời chứng và đóng dấu',say(4,'Cô đã đối chiếu bản chính và ký lời chứng. Văn bản đã được đóng dấu. Em hướng dẫn anh chị sang kế toán nộp phí và tiền dịch vụ nhé.'),'Dẫn khách sang hành chính');break;
   case 19:
    if(!q.atDesk)show('Đến bàn kế toán',say(1,'Mời anh chị cùng em đến bàn chị Hằng để đối chiếu các khoản thu.')+deskHint());
    else show('Tách hai khoản thu',paper('Bảng tính của bài tập','Giá trị xe 600 triệu đồng · Phí công chứng 0,1%.<br>Soạn thảo và in ấn 100.000 đồng (giá dịch vụ giả định).')+pick(['fee','Phí công chứng',['300.000 đồng','600.000 đồng','700.000 đồng']])+pick(['service','Giá dịch vụ',['100.000 đồng','600.000 đồng']]),'Báo phí cho khách','case03.action()');
    break;
   case 20:show('Thanh toán',say(1,'Phí công chứng là 600.000 đồng, tiền soạn thảo và in ấn là 100.000 đồng. Tổng cộng 700.000 đồng ạ.')+say(7,'Để em chuyển khoản luôn. Chị gửi biên lai giúp em nhé.')+'<small>Thanh toán mô phỏng.</small>'+deskHint());break;
   case 21:show('Kế toán xác nhận',say(2,'Chị đã nhận đủ hai khoản theo phiếu thu. Em nhận biên lai rồi trả hợp đồng cho khách nhé.')+deskHint());break;
   case 22:show('Trả hợp đồng và biên lai',say(1,'Em gửi anh chị các bản chính hợp đồng đã công chứng, giấy tờ gốc và biên lai. Anh chị kiểm tra lại, giữ kỹ hồ sơ và làm thủ tục sang tên đúng hạn nhé.')+deskHint());break;
   case 23:show('Chuyển hồ sơ cho Vy',say(1,'Chị Vy ơi, em bàn giao hồ sơ mua bán ô tô để lưu ạ.')+'<p>Chọn tài liệu văn phòng giữ lại.</p>'+checks(files,q.archive)+deskHint());break;
   case 24:show('Ký xác nhận bàn giao',say(3,'Chị đã kiểm đủ hồ sơ xe và vào sổ lưu trữ. Em ký xác nhận bàn giao rồi về báo cáo cô Oanh nhé.')+deskHint());break;
   case 25:show('Báo cáo cô Oanh',say(1,'Thưa cô, khách đã nhận hợp đồng và biên lai. Chị Vy đã vào sổ, em đã ký xác nhận nộp lưu. Hồ sơ mua bán ô tô đã hoàn tất cả bốn giai đoạn ạ.'),'Gửi báo cáo');break;
   case 26:show('Nhận đánh giá',say(4,'Em đã hoàn tất quy trình. Hãy nhớ đối chiếu giấy tờ xe, xác định đủ người có quyền bán và ghi đúng giá hai bên thỏa thuận.')+paper('Kết quả lần chọn đầu',feedback().replaceAll('\n','<br>')),'Hoàn thành và xem tổng kết');break;
   case 27:show('Hoàn tất hồ sơ 03','<div id="seal">'+signed(points(q))+' EXP</div>'+paper('26 bước · 4 giai đoạn',stages.join('<br>'))+'<p>'+(q.practiceOnly?'Điểm luyện tập không cộng vào nhân vật.':'Điểm đã ghi nhận một lần. Luyện lại không cộng thêm.')+'</p>','Xem lại bảng kiểm','journal()')
  }
 }
 return {wireDocs,names,portrait,valid,canAdvance,choose,check,action,taskLabel,useDesk,journal,page}
})();
