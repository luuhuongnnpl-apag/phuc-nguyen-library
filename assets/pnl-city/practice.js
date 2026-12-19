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
function agency(t){return t==='lawyer'?'Đoàn luật sư nơi công ty đặt trụ sở':'Sở Tư pháp nơi VPCC đặt trụ sở'}
function route(d,t){
 const p=d.ledger.practice||{},r=p[t]||{},jobs=[];
 const law=t==='lawyer',has=law?p.hired:d.c.hired;
 if(has)jobs.push(law?'desk':'file',...(law?['calendar']:[]));else if(law)jobs.push('hire');
 if(d.certificates.some(c=>c.trackId===t)){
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
function mount(root,id,t,refresh=()=>{},profile=null){
 const D=PNLDaily,law=t==='lawyer';
 function show(note=''){
 const d=D.touch(id),p=d.ledger.practice||{},r=p[t]||{},jobs=route(d,t);
 root.innerHTML='<section class="city-service-action" style="line-height:1.5;overflow-wrap:anywhere"><b>'+names[t]+' · ' +d.cash+' PN · 10 phút/bước</b><p role="status"></p><details open><summary>Vị trí và nhiệm vụ</summary><p>Nhân viên văn phòng · '+(law?p.hired?'Đã nhận việc':'Ứng tuyển tại đây':d.c.hired?'Đã nhận việc':'Gặp Trưởng văn phòng để ứng tuyển')+'</p><p>Người tập sự hành nghề '+(law?'luật sư · LS Minh hướng dẫn. Kiểm tra xung đột, lập dòng thời gian, đối chiếu chứng cứ, dự thảo ý kiến nội bộ. Không tự ký tư vấn hoặc bảo vệ khách tại tòa.':'công chứng · CCV An hướng dẫn. Kiểm tra giấy tờ, phạm vi đại diện, ý chí và dự thảo giao dịch. Trình công chứng viên quyết định, không ký lời chứng.')+'</p></details><p>'+ (r.report?'Đã nộp báo cáo mô phỏng. Chưa cấp quyền hành nghề.':r.register?'Đã đăng ký tại '+agency(t):r.accept?'Đã nhận tập sự · chờ đăng ký':d.certificates.some(c=>c.trackId===t)?'Đủ chứng nhận để xin tập sự':'Học viện Tư pháp → hoàn thành 3 lớp và bài kiểm tra nghề '+(law?'luật sư':'công chứng'))+'</p><div class="workChoices"></div><details><summary>Nhật ký và thu nhập</summary><p></p></details><small>Quy trình rút gọn trong game. Có thể giữ cả hai việc, mỗi ca tính giờ riêng. PN là thưởng mô phỏng.</small></section>';
 root.querySelector('[role=status]').textContent=note;
 root.querySelector('details:last-of-type p').textContent=Object.entries(d.ledger.days).flatMap(([day,x])=>Object.entries(x.shifts||{}).map(([k,v])=>day+' · '+cases[k][0]+' +'+v+' PN · '+cases[k].slice(1).map(row=>row[1]).join(' → '))).join(' / ')||'Chưa có ca hoàn tất.';
 const box=root.querySelector('.workChoices');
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
return {fields,colors,clothing,mount,step,route,content,reward}
})();
