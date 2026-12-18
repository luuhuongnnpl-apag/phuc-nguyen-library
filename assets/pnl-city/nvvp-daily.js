'use strict';
// Daily work / leisure ledger, separate from all existing career and legacy records.
const PNLDaily=(()=>{
 const tasks=[
  {id:'photo',name:'Photocopy hồ sơ',giver:'Công chứng viên',station:'notary',stages:['new','assigned','received','copied','done']},
  {id:'coffee',name:'Mua cà phê cho văn phòng',giver:'Trưởng VPCC',station:'files',stages:['new','assigned','picked','done']},
  {id:'mail',name:'Gửi thư bảo đảm',giver:'Lưu trữ',station:'archive',stages:['new','assigned','sent','done']},
  {id:'deliver',name:'Chuyển phiếu giao nhận',giver:'Kế toán',station:'sign',stages:['new','assigned','done']},
  {id:'escort',name:'Hướng dẫn khách thanh toán',giver:'Lễ tân',station:'reception',stages:['new','assigned','done']}
 ];
 const leisure={cafe:{name:'Cà phê cá nhân',cost:20,legacy:20},shop:{name:'Mua sắm',cost:25,legacy:25},cinema:{name:'Xem phim',cost:30,legacy:30},supermarket:{name:'Giỏ nguyên liệu',cost:30},pharmacy:{name:'Bộ vật dụng sơ cứu',cost:15}};
 const lifeDefs={cook:{minutes:35,reward:0},bath:{minutes:15,reward:0},tv:{minutes:30,reward:0},read:{minutes:20,reward:2},overtime:{minutes:45,reward:5},gym:{minutes:25,reward:0},sleep:{minutes:0,reward:0}};
 const DAY_START=390,DAY_END=1380;
 const skillStart=1050,skillEnd=1320,skillMinutes=30,skillReward=5;
 // Training activities are simulated practical skills, not statutory qualifications.
 const skillCourses=[
  {id:'client',name:'Giao tiếp với khách hàng',intro:'Thực hành lắng nghe, làm rõ yêu cầu và chuyển đúng người phụ trách.',questions:[
   {prompt:'Khách vừa đến VPCC nói: “Tôi muốn làm giấy tờ cho con”. Bạn chưa biết loại yêu cầu. Cần làm gì trước?',options:['Đưa ngay khách đến quầy thanh toán.','Hỏi khách muốn thực hiện việc gì, loại giấy tờ liên quan rồi chuyển đúng người phụ trách.','Tự hứa có thể hoàn thành thủ tục ngay.'],correct:1,feedback:'Làm rõ nhu cầu và thông tin ban đầu trước khi chuyển người phụ trách; tránh hứa kết quả khi chưa được kiểm tra.'},
   {prompt:'Khách đang sốt ruột vì chờ lâu. Công chứng viên chưa xử lý xong hồ sơ. Bạn phản hồi thế nào?',options:['Lắng nghe, xác nhận sẽ kiểm tra tiến độ với người phụ trách và thông báo lại cho khách.','Khẳng định hồ sơ chắc chắn được duyệt trong 5 phút.','Bảo khách tự vào phòng công chứng viên hỏi.'],correct:0,feedback:'Tôn trọng khách, kiểm tra thông tin thực tế và phản hồi đúng phạm vi được giao.'}]},
  {id:'files',name:'Sắp xếp và bàn giao hồ sơ',intro:'Thực hành đối chiếu phiếu giao việc, quản lý phiên bản tài liệu và ghi nhận bàn giao.',questions:[
   {prompt:'Phiếu photo yêu cầu 02 bản của tài liệu A gồm 4 trang. Máy vừa in ra một tập chỉ có 3 trang. Bạn xử lý thế nào?',options:['Giao đủ số tập, không cần kiểm tra trang.','Tự bổ sung một trang tài liệu khác.','Đối chiếu với tài liệu A, in lại trang thiếu đúng tài liệu, kiểm tra đủ trang và số bản trước khi bàn giao.'],correct:2,feedback:'Đối chiếu đúng yêu cầu, đủ trang và đủ số bản; không tự thay đổi nội dung tài liệu.'},
   {prompt:'Bạn nhận hai phong bì có mã hồ sơ khác nhau để chuyển tới hai người phụ trách. Cách làm nào tốt nhất?',options:['Đối chiếu mã trên phiếu, chuyển đúng người nhận và ghi nhận bàn giao theo hướng dẫn.','Chuyển cả hai cho người gặp đầu tiên.','Mở phong bì để xem nội dung rồi tự chọn người nhận.'],correct:0,feedback:'Giữ nguyên phong bì, đối chiếu mã và người nhận theo phiếu, ghi nhận hoàn thành.'}]},
  {id:'time',name:'Quản lý thời gian và tiến độ',intro:'Thực hành xếp việc theo hạn, phối hợp với người giao và xử lý chậm tiến độ.',questions:[
   {prompt:'Bạn có hai nhiệm vụ. A phải bàn giao sau 10 phút, B sau 30 phút; mỗi nhiệm vụ mất khoảng 5 phút. Nên ưu tiên việc nào?',options:['B trước vì thời hạn dài hơn.','A trước, rồi thực hiện B; báo người giao nếu có nguy cơ trễ.','Đợi cả hai người nhắc mới làm.'],correct:1,feedback:'Ưu tiên hạn sớm, chủ động theo dõi tiến độ và báo khi có nguy cơ chậm.'},
   {prompt:'Máy photo bị kẹt giấy, chỉ còn 5 phút đến hạn bàn giao. Bạn nên làm gì?',options:['Đánh dấu hoàn thành dù chưa làm xong.','Giấu việc trễ hạn và bỏ đi.','Báo ngay người giao việc, đề xuất máy thay thế hoặc thời điểm bàn giao phù hợp, cập nhật tiến độ thật.'],correct:2,feedback:'Phản hồi sớm, trung thực và chủ động tìm phương án thay thế.'}]}];
 const q=(prompt,options,correct,feedback)=>({prompt,options,correct,feedback});
 const tracks=[
 {name:'Công chứng viên',ids:['client','files','cc1','cc2']},
 {name:'Luật sư',ids:['client','files','ls1','ls2']},
 {name:'Thừa phát lại',ids:['client','files','tpl1','tpl2']}
 ];
 skillCourses.push(
 {id:'cc1',name:'Tiếp nhận hồ sơ ủy quyền',intro:'Ghi đúng ý khách và phân biệt bản gốc với bản chụp.',questions:[
 q('Khách nói “nhờ em tôi làm giúp việc nhà đất”. Bạn ghi gì?', ['Ủy quyền bán nhà','Hỏi rõ việc cụ thể, người thực hiện và thời hạn dự kiến','Ủy quyền toàn bộ'],1,'“Làm giúp” chưa cho biết khách muốn nộp giấy tờ hay định đoạt tài sản.'),
 q('Khách đưa ảnh giấy tờ trên điện thoại. Phiếu nhận ghi thế nào?', ['Đã xem ảnh, chưa nhận bản gốc','Đã giữ bản gốc','Đã xác minh giấy tờ'],0,'Ghi chính xác hình thức và tình trạng tài liệu đã xem.')]},
 {id:'cc2',name:'Soát dự thảo và trình công chứng viên',intro:'Đối chiếu dự thảo với phiếu yêu cầu trước khi chuyển người phụ trách.',questions:[
 q('Phiếu ghi chỉ nộp hồ sơ. Dự thảo có thêm quyền nhận tiền. Bạn làm gì?', ['In để ký ngay','Tự xóa rồi phát hành','Đánh dấu phần vượt yêu cầu và báo công chứng viên'],2,'Quyền nhận tiền chưa được xác nhận. Tách riêng điểm này để làm rõ.'),
 q('Có bản v2 đã sửa và v1 in sẵn ở bàn khách. Bàn giao thế nào?', ['Dùng bản in sẵn','Thu hồi v1, đối chiếu v2 và ghi phiên bản trình duyệt','Đưa cả hai cho khách chọn'],1,'Kiểm soát bản cũ tránh ký nhầm nội dung.')]},
 {id:'ls1',name:'Phỏng vấn khách hàng',intro:'Tách sự kiện, ý kiến và mục tiêu của khách.',questions:[
 q('Khách nói đối tác cố tình chậm trả. Cần hỏi gì trước?', ['Ngày đến hạn và tài liệu thể hiện thỏa thuận','Mức phạt bạn định tự áp dụng'],0,'Cần xác định mốc thời gian trước khi đánh giá động cơ.'),
 q('Khách muốn tiếp tục hợp tác. Ghi mục tiêu nào?', ['Chấm dứt hợp tác','Thu hồi tiền và duy trì quan hệ'],1,'Ghi cả mục tiêu kinh tế và mong muốn duy trì hợp tác.')]},
 {id:'ls2',name:'Lập hồ sơ tư vấn',intro:'Tạo dòng thời gian có nguồn cho luật sư.',questions:[
 q('Ngày giao hàng trên email và biên nhận khác nhau.', ['Giữ cả hai mốc kèm nguồn để xác minh','Chọn ngày có lợi hơn'],0,'Mỗi mốc cần truy được tài liệu gốc.'),
 q('Khách nói đã trả một phần nhưng chưa gửi sao kê.', ['Ghi đã xác minh','Ghi lời khách và đề nghị bổ sung chứng từ'],1,'Tách lời trình bày khỏi tài liệu đã kiểm tra.')]},
 {id:'tpl1',name:'Ghi nhận hiện trạng',intro:'Mô tả những gì quan sát được.',questions:[
 q('Tường có vết nứt cạnh công trường. Ghi gì?', ['Công trường gây nứt','Vị trí và kích thước quan sát được'],1,'Quan sát chưa cho biết nguyên nhân.'),
 q('Hàng xóm kể vết nứt xuất hiện hôm qua.', ['Ghi rõ nguồn lời kể','Ghi như đã trực tiếp chứng kiến'],0,'Phân biệt lời kể với quan sát trực tiếp.')]},
 {id:'tpl2',name:'Lập phụ lục ảnh',intro:'Liên kết ảnh với sự kiện được ghi nhận.',questions:[
 q('Hai phòng có vết nứt tương tự.', ['Đặt chung tên ảnh','Gắn mã phòng, vị trí và thứ tự ảnh'],1,'Mỗi ảnh cần đối chiếu được với vị trí mô tả.'),
 q('Ảnh số 04 thiếu trong thư mục bàn giao.', ['Đối chiếu bản gốc, báo thiếu trước khi chốt','Đổi số ảnh 05 thành 04'],0,'Đổi số có thể làm sai liên kết giữa ảnh và mô tả.')]}
 );
 function pathStatus(s,t){
  const count=t.ids.filter(id=>s.skillIds.includes(id)).length;
  const next=t.ids.find(id=>!s.skillIds.includes(id));
  return t.name+' · '+count+'/'+t.ids.length+' · '+(next?'Học tiếp: '+skillById(next).name:'Đã đạt phần học mô phỏng');
 }
 function locked(s,id){
  const track=tracks.find(t=>t.ids.indexOf(id)>=2);
  return track&&track.ids.slice(0,track.ids.indexOf(id)).some(k=>!s.skillIds.includes(k));
 }
 const desk=[
 ['check','Kiểm đếm hồ sơ','Phiếu H12 ghi 6 tờ. Bạn đếm được 5. Chọn cách xử lý.',['Ký nhận đủ','Đếm lại cùng người giao và ghi chênh lệch','Mượn tờ của H13'],1,'Phiếu nhận phải phản ánh số tờ thực tế.'],
 ['scan','Số hóa tài liệu','Bạn quét 4 trang, tệp có thứ tự 1, 2, 2, 4.',['Quét lại trang 3 và đối chiếu cả tệp','Đổi tên tệp','Giữ vì đủ 4 trang'],0,'Đủ số trang vẫn có thể thiếu nội dung.'],
 ['log','Cập nhật sổ hẹn','Khách H15 đổi lịch từ 9h sang 14h, người phụ trách đã đồng ý.',['Để cả hai lịch','Chỉ nhắn khách','Cập nhật lịch chung, giải phóng giờ cũ và xác nhận lại'],2,'Một lịch thống nhất giúp tránh trùng hẹn.'],
 ['store','Lưu hồ sơ','Mục lục ghi H21 ở ngăn B, bìa lại ghi H12.',['Cất ngay vào B','Đối chiếu mã với sổ và người bàn giao trước khi lưu'],1,'Tránh lưu nhầm hai hồ sơ có mã gần giống.'],
 ['leak','Đột xuất · Nhầm phong bì','Phát hiện nhãn H03 trên phong bì H08 sắp chuyển đi.',['Dừng gửi, báo phụ trách và kiểm tra lại người nhận','Gửi rồi gọi sau'],0,'Chặn nguy cơ chuyển nhầm tài liệu trước khi rời văn phòng.'],
 ['lost','Đột xuất · Khách bỏ quên giấy tờ','Sau khi khách rời đi bạn thấy giấy tờ trên ghế.',['Đăng ảnh lên nhóm chung','Giao cho khách kế tiếp','Bảo quản, lập ghi nhận và báo lễ tân xác minh chủ giấy tờ'],2,'Cần kiểm soát người tiếp nhận và bảo vệ thông tin.'],
 ['rush','Đột xuất · Trùng giờ hẹn','Hai khách cùng đến lúc 10h, chỉ một người phụ trách.',['Tự hủy lịch sau','Báo người phụ trách, xác nhận thứ tự và thông tin thời gian chờ'],1,'Phối hợp điều chỉnh lịch và thông báo cho cả hai khách.']
 ];
 function deskJobs(day){
  const n=Math.floor(Date.parse(day+'T00:00:00Z')/86400000);
  return weekday(day)?desk.slice(0,4).concat(n%4===0?[desk[4+Math.floor(n/4)%3]]:[]):[];
 }
 function submitDesk(id,key,answer,day){
  const s=load(id);ensureDay(s,day);
  const job=deskJobs(day).find(j=>j[0]===key);
  if(!s.c.hired||!job||s.today.desk?.includes(key))throw Error('Việc không khả dụng hoặc đã hoàn thành.');
  assertAllowed(s,'work',10);
  if(answer!==job[4])throw Error('Thử lại. '+job[5]);
  (s.today.desk??=[]).push(key);tick(s,s.life.clock+10);return save(s);
 }
 const skillById=id=>skillCourses.find(c=>c.id===id);
 const meals={breakfast:{name:'Ăn sáng',start:360,end:480},lunch:{name:'Ăn trưa',start:720,end:810},dinner:{name:'Ăn tối',start:1050,end:1170}};
 const slots=[{id:'breakfast',name:'Ăn sáng',time:390},{id:'workAM',name:'Đi làm / đi học buổi sáng',time:480},{id:'lunch',name:'Ăn trưa, nghỉ trưa',time:720},{id:'workPM',name:'Đi làm / đi học buổi chiều',time:810},{id:'home',name:'Tan làm / tan học · mở lớp kỹ năng',time:1050},{id:'dinner',name:'Ăn tối',time:1110},{id:'evening',name:'Đọc sách / giải trí / tăng ca',time:1170},{id:'bed',name:'Chuẩn bị đi ngủ',time:1350},{id:'sleep',name:'Giờ ngủ',time:1380}];
 const slotIds=slots.map(x=>x.id),clockText=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
 const blankPlan=()=>({meals:{},armed:false,onTimeSleep:false,reminders:Object.fromEntries(slotIds.map(k=>[k,true])),fired:{}});
 const blankLife=()=>({clock:DAY_START,done:{},plan:{...blankPlan(),fired:{breakfast:true}}});
 const weekday=day=>{const d=new Date(day+'T12:00:00Z').getUTCDay();return d>=1&&d<=5};
 const hasOvertime=day=>[1,3,5].includes(new Date(day+'T12:00:00Z').getUTCDay());
 const mealCount=l=>Object.keys(l.plan?.meals||{}).length;
 const planBonus=l=>!l?.plan?0:(mealCount(l)===3?3:0)+(l.plan.onTimeSleep?2:0)+(mealCount(l)===3&&l.plan.onTimeSleep&&l.done.bath&&l.done.read?5:0);
 const lifeRewards=l=>Object.entries(l?.done||{}).reduce((a,[k,v])=>a+(v?lifeDefs[k].reward:0),0)+planBonus(l);
 function validPlan(p,l){return p===undefined||p&&(p.skill===undefined||p.skill&&skillById(p.skill.id)&&Number.isInteger(p.skill.completedAt)&&p.skill.completedAt>=skillStart+skillMinutes&&p.skill.completedAt<=skillEnd&&p.skill.completedAt<=l.clock)&&typeof p.armed==='boolean'&&typeof p.onTimeSleep==='boolean'&&(!p.onTimeSleep||l.done.sleep===true)&&(!p.armed||l.clock>=1350&&l.clock<1380&&!l.done.sleep)&&p.meals&&typeof p.meals==='object'&&!Array.isArray(p.meals)&&Object.entries(p.meals).every(([k,v])=>Object.hasOwn(meals,k)&&Number.isInteger(v)&&v>=meals[k].start&&v+15<=meals[k].end&&v+15<=l.clock)&&['reminders','fired'].every(f=>p[f]&&typeof p[f]==='object'&&!Array.isArray(p[f])&&Object.entries(p[f]).every(([k,v])=>slotIds.includes(k)&&v===true))}
 function validLife(l){return l===undefined||l&&Number.isInteger(l.clock)&&l.clock>=360&&l.clock<=DAY_END&&l.done&&typeof l.done==='object'&&!Array.isArray(l.done)&&Object.entries(l.done).every(([k,v])=>Object.hasOwn(lifeDefs,k)&&v===true)&&(!l.done.sleep||l.clock===DAY_END)&&validPlan(l.plan,l)}
 function initLife(d){if(!d.life){d.life=blankLife();return true}if(!d.life.plan){if(d.life.clock===1080&&!Object.keys(d.life.done).length)d.life.clock=DAY_START;d.life.plan=blankPlan();return true}return false}
 function phase(s){const l=s.life||s.today.life,m=l.clock;if(l.done.sleep)return 'Đã ngủ';if(m>=DAY_END)return 'Hết ngày · về nhà nghỉ';if(m>=1350)return 'Chuẩn bị ngủ';if(!weekday(s.day))return 'Ngày nghỉ cuối tuần';if(m<480)return 'Buổi sáng';if(m<720)return 'Giờ hành chính · sáng';if(m<810)return 'Nghỉ trưa';if(m<1050)return 'Giờ hành chính · chiều';if(m<1170)return 'Sau giờ làm';return 'Buổi tối'}
 function blocked(s,kind,n=0){const l=s.today.life||s.life,m=l.clock,end=m+n;if(l.done.sleep||m>=DAY_END)return 'Đã hết ngày chơi. Chỉ có thể về nhà nghỉ ngơi.';if(end>DAY_END)return 'Không đủ thời gian trước 23:00.';
  const work=weekday(s.day);
  const inAM=m>=480&&m<720,inPM=m>=810&&m<1050;
  if(kind==='work'||kind==='study'){if(!work)return 'Hôm nay là ngày nghỉ cuối tuần.';if(!((inAM&&end<=720)||(inPM&&end<=1050)))return 'Chỉ làm việc / học tập trong giờ hành chính: 08:00–12:00, 13:30–17:30.'}
  if(kind==='skill'&&(m<skillStart||end>skillEnd))return 'Lớp kỹ năng mở từ 17:30 đến 22:00, cần đủ 30 phút.';
  if(kind==='personal'&&s.c.hired&&work&&((m<720&&end>480)||(m<1050&&end>810)))return 'Đây là giờ hành chính. Hãy thực hiện vào giờ nghỉ hoặc sau giờ làm.';
  if(kind==='overtime'&&(!s.hasOvertime||m<1170||end>1350))return 'Tăng ca chỉ khi được giao, từ 19:30 đến 22:30.';
  return ''
 }
 function tick(s,to){const l=s.today.life;const old=l.clock;l.clock=Math.min(DAY_END,to);for(const slot of slots)if(l.plan.reminders[slot.id]&&slot.time>old&&slot.time<=l.clock)l.plan.fired[slot.id]=true;
  if(l.clock===DAY_END&&l.plan.armed){l.plan.armed=false;l.plan.onTimeSleep=true;l.done.sleep=true}
 }
 function ensureDay(s,expectedDay){if(s.day!==expectedDay)throw Error('Đã sang ngày mới. Hãy mở lại hoạt động.')}
 function assertAllowed(s,kind,n){const msg=blocked(s,kind,n);if(msg)throw Error(msg)}
 const fastBonus=5,levelStep=100,minutes=id=>['coffee','mail'].includes(id)?8:5;
 const levelOf=(total,hired=true)=>hired?total<50?1:2+Math.floor((total-50)/levelStep):0;
 const salaryAt=level=>level>0?5000+(level-1)*500:0;
 const money=n=>Number(n).toLocaleString('vi-VN')+' PN';
 const bonusFor=(d,id)=>{const t=d.timing?.[id];return d.tasks[id]==='done'&&t?.finished>=t?.accepted&&t.finished-t.accepted<=minutes(id)*60000?fastBonus:0};
 const date=(now=new Date())=>{const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);return ['year','month','day'].map(k=>p.find(x=>x.type===k).value).join('-')};
 const key=id=>'pnl.nvvp.daily.v1.'+id;
 const oldKey=id=>'pnl.nvvp.v1.'+id;
 const record=()=>({tasks:Object.fromEntries(tasks.map(t=>[t.id,'new'])),spent:{},cashSpent:{},timing:{}});
 function parse(raw){if(!raw)return null;return JSON.parse(raw)}
 function career(id){const a=parse(localStorage.getItem(oldKey(id)));if(!a)return {hired:false,bonus:false,done:false,stage:'new'};if(a.version!==1||typeof a.hired!=='boolean'||typeof a.bonus!=='boolean'||typeof a.done!=='boolean'||!tasks[0].stages.includes(a.stage)||a.done!==(a.stage==='done')||(a.hired?(!Number.isInteger(a.score)||a.score<3||a.score>5||a.bonus!==(a.score===5)):(a.score!==null||a.bonus||a.done||a.stage!=='new')))throw Error('Hồ sơ tuyển dụng không hợp lệ. Dữ liệu vẫn được giữ nguyên.');return a}
 function validate(o){if(!o||o.version!==1||!o.days||typeof o.days!=='object'||Array.isArray(o.days))return false;
 return Object.entries(o.days).every(([day,d])=>/^\d{4}-\d{2}-\d{2}$/.test(day)&&d&&(d.desk===undefined||Array.isArray(d.desk)&&new Set(d.desk).size===d.desk.length&&d.desk.every(k=>deskJobs(day).some(j=>j[0]===k)))&&d.tasks&&d.spent&&validLife(d.life)&&tasks.every(t=>t.stages.includes(d.tasks[t.id]))&&Object.keys(d.tasks).length===tasks.length&&Object.keys(d.spent).every(k=>k in leisure&&d.spent[k]===leisure[k].legacy)&&(!d.cashSpent||typeof d.cashSpent==='object'&&!Array.isArray(d.cashSpent)&&Object.keys(d.cashSpent).every(k=>k in leisure&&[leisure[k].cost,leisure[k].cost*1000].includes(d.cashSpent[k])&&!d.spent[k]))&&(!d.timing||typeof d.timing==='object'&&!Array.isArray(d.timing)&&Object.entries(d.timing).every(([k,t])=>tasks.some(x=>x.id===k)&&t&&Number.isSafeInteger(t.accepted)&&t.accepted>0&&d.tasks[k]!=='new'&&(t.finished===undefined||Number.isSafeInteger(t.finished)&&t.finished>=t.accepted&&d.tasks[k]==='done'))))}
 function summarize(ledger,c,day){
  let jobs=0,bonus=0,spent=0,items=0,groceries=1,kits=0,lifeBonus=0;const skills=new Set();for(const d of Object.values(ledger.days)){if(d.life?.plan?.skill)skills.add(d.life.plan.skill.id);jobs+=(d.desk?.length||0)+tasks.filter(t=>d.tasks[t.id]==='done').length;bonus+=tasks.reduce((a,t)=>a+bonusFor(d,t.id),0);spent+=Object.entries(d.cashSpent||{}).reduce((a,[k,v])=>a+(v===leisure[k].cost*1000?v/1000:v),0);items+=Number(Boolean(d.spent.shop||d.cashSpent?.shop));groceries+=Number(Boolean(d.cashSpent?.supermarket))-Number(Boolean(d.life?.done.cook));kits+=Number(Boolean(d.cashSpent?.pharmacy));lifeBonus+=lifeRewards(d.life)}
  const base=Number(c.bonus)*10+Number(c.done),total=base+jobs*5+skills.size*skillReward,level=levelOf(total,c.hired),today=ledger.days[day],completed=tasks.filter(t=>today.tasks[t.id]==='done').length;
  let changed=false,salary=0,todaySalary=0;
  if(c.hired){
   if(!ledger.payroll){ledger.payroll={startLevel:level,months:{},levels:{}};changed=true}
   const p=ledger.payroll,month=day.slice(0,7);
   if(!p.months[month]){p.months[month]={day,level,amount:salaryAt(level)};changed=true}
   for(let l=p.startLevel+1;l<=level;l++){if(!p.levels[l]){p.levels[l]={day,level:l,amount:salaryAt(l)};changed=true}}
   for(const r of [...Object.values(p.months),...Object.values(p.levels)]){salary+=r.amount;if(r.day===day)todaySalary+=r.amount}
  }
  const life=today.life||blankLife(),todayLifeBonus=lifeRewards(life),todayBonus=tasks.reduce((a,t)=>a+bonusFor(today,t.id),0);
  return {today,completed,total,skillIds:[...skills],skillExp:skills.size*skillReward,level,monthlySalary:salaryAt(level),nextLevelExp:50+Math.max(0,level-1)*levelStep,cash:salary+bonus+lifeBonus-spent,salary,bonus:bonus+lifeBonus,spent,base,items,groceries,kits,life,lifeBonus,todayLifeBonus,todayBonus:todayBonus+todayLifeBonus,todaySalary,todayIncome:todaySalary+todayBonus+todayLifeBonus,payrollChanged:changed,hasOvertime:c.hired&&hasOvertime(day)}
 }
 function validPayroll(p){if(p===undefined)return true;if(!p||!Number.isSafeInteger(p.startLevel)||p.startLevel<1||!p.months||!p.levels||Array.isArray(p.months)||Array.isArray(p.levels))return false;const ok=r=>r&&/^\d{4}-\d{2}-\d{2}$/.test(r.day)&&Number.isSafeInteger(r.level)&&r.level>=1&&r.amount===salaryAt(r.level);return Object.entries(p.months).every(([k,r])=>ok(r)&&r.day.slice(0,7)===k)&&Object.entries(p.levels).every(([k,r])=>ok(r)&&String(r.level)===k&&r.level>p.startLevel)}
 function load(id,now=date()){
  const c=career(id),raw=localStorage.getItem(key(id));let ledger=raw?parse(raw):{version:1,days:{}};
  if(!validate(ledger)||!validPayroll(ledger.payroll))throw Error('Không đọc được nhật ký ngày. Dữ liệu cũ không bị ghi đè.');
  const latest=Object.keys(ledger.days).sort().at(-1);const day=latest&&latest>now?latest:now;
  if(!ledger.days[day]){ledger.days[day]=record();
    // Preserve an unfinished original photocopy once on the first day of the new module.
    if(!raw&&c.hired&&!c.done&&tasks[0].stages.includes(c.stage))ledger.days[day].tasks.photo=c.stage;
  }
  const migrated=initLife(ledger.days[day]);const summary=summarize(ledger,c,day);return {id,c,ledger,day,raw,migrated,...summary}
 }
 function save(s){summarize(s.ledger,s.c,s.day);if(localStorage.getItem(key(s.id))!==s.raw)throw Error('Tiến độ vừa thay đổi ở cửa sổ khác. Vui lòng thử lại.');if(!validate(s.ledger)||!validPayroll(s.ledger.payroll))throw Error('Nhật ký không hợp lệ.');localStorage.setItem(key(s.id),JSON.stringify(s.ledger));return load(s.id)}
 function touch(id){const s=load(id);if(!s.raw||!parse(s.raw).days[s.day]||s.payrollChanged||s.migrated)return save(s);return s}
 function advance(id,taskId,expected,next,expectedDay,now=Date.now()){const s=load(id),t=tasks.find(x=>x.id===taskId);if(!s.c.hired)throw Error('Hãy hoàn thành tuyển dụng trước.');if(s.day!==expectedDay)throw Error('Đã sang ngày mới. Hãy mở lại nhiệm vụ.');if(!t||s.today.tasks[taskId]!==expected||t.stages.indexOf(next)!==t.stages.indexOf(expected)+1)throw Error('Trạng thái đã thay đổi hoặc không đúng trình tự.');const duration=next==='assigned'?3:next==='done'?5:taskId==='photo'&&next==='copied'?10:5;assertAllowed(s,'work',duration);tick(s,s.today.life.clock+duration);s.today.tasks[taskId]=next;s.today.timing??={};if(expected==='new'&&next==='assigned')s.today.timing[taskId]={accepted:now};if(next==='done'&&s.today.timing[taskId]){const t=s.today.timing[taskId];if(now>=t.accepted)t.finished=now}return save(s)}
 function buy(id,place,expectedDay){const s=load(id),p=leisure[place];if(!p)throw Error('Địa điểm chưa mở.');if(s.day!==expectedDay)throw Error('Đã sang ngày mới, hãy mở lại cửa hàng.');if(s.today.spent[place]||s.today.cashSpent?.[place])throw Error('Bạn đã trải nghiệm dịch vụ này hôm nay.');if(s.cash<p.cost)throw Error('Chưa đủ tiền trong ví.');const duration=place==='cinema'?40:10;assertAllowed(s,'personal',duration);tick(s,s.today.life.clock+duration);s.today.cashSpent??={};s.today.cashSpent[place]=p.cost;return save(s)}
 function activityBlocked(s,action){if(!Object.hasOwn(lifeDefs,action))return 'Hoạt động không hợp lệ.';if(s.life.done[action])return 'Hoạt động đã hoàn thành hôm nay.';if(action==='sleep')return s.life.clock===DAY_END?'':'Chưa đến 23:00 giờ mô phỏng.';if(action==='cook'&&s.groceries<1)return 'Hết nguyên liệu. Hãy mua giỏ thực phẩm tại siêu thị.';return blocked(s,action==='overtime'?'overtime':'personal',lifeDefs[action].minutes)}
 function lifeAction(id,action,expectedDay){const s=load(id);ensureDay(s,expectedDay);const l=s.today.life;if(action==='wait')return waitUntil(id,DAY_END,expectedDay);const error=activityBlocked(s,action);if(error)throw Error(error);if(action==='sleep'){l.done.sleep=true;l.plan.armed=false;return save(s)}tick(s,l.clock+lifeDefs[action].minutes);l.done[action]=true;return save(s)}
 function waitUntil(id,to,expectedDay){const s=load(id);ensureDay(s,expectedDay);const l=s.today.life;if(l.done.sleep||l.clock>=DAY_END)throw Error('Ngày chơi đã kết thúc.');if(!Number.isInteger(to)||to<=l.clock||to>DAY_END)throw Error('Chỉ có thể chờ đến một thời điểm trong tương lai của ngày này.');tick(s,to);return save(s)}
 function travelTime(id,n,expectedDay){const s=load(id);ensureDay(s,expectedDay);const l=s.today.life;if(!Number.isInteger(n)||n<1||n>60)throw Error('Thời gian di chuyển không hợp lệ.');if(l.done.sleep||l.clock>=DAY_END)return s;tick(s,l.clock+n);return save(s)}
 function armSleep(id,expectedDay,armed=true){const s=load(id);ensureDay(s,expectedDay);const l=s.today.life;if(l.done.sleep||l.clock>=DAY_END)throw Error('Đã hết ngày.');if(armed&&(l.clock<1350||l.clock>=DAY_END))throw Error('Có thể bật chế độ ngủ từ 22:30 đến trước 23:00.');l.plan.armed=Boolean(armed);return save(s)}
 function mealNow(s){const m=s.life.clock;return Object.keys(meals).find(k=>m>=meals[k].start&&m+15<=meals[k].end&&!s.life.plan?.meals[k])||null}
 function eat(id,meal,expectedDay){const s=load(id);ensureDay(s,expectedDay);if(!Object.hasOwn(meals,meal)||mealNow(s)!==meal)throw Error('Không đúng khung giờ của bữa ăn hoặc bữa này đã được ghi nhận.');assertAllowed(s,'meal',15);s.today.life.plan.meals[meal]=s.life.clock;tick(s,s.life.clock+15);return save(s)}
 function toggleReminder(id,slot,expectedDay){const s=load(id);ensureDay(s,expectedDay);if(!slotIds.includes(slot))throw Error('Lịch không hợp lệ.');const l=s.today.life;if(l.done.sleep||l.clock>=DAY_END)throw Error('Đã hết ngày.');if(l.plan.reminders[slot]){delete l.plan.reminders[slot];delete l.plan.fired[slot]}else{l.plan.reminders[slot]=true;const t=slots.find(x=>x.id===slot).time;if(t<=l.clock)l.plan.fired[slot]=true}return save(s)}
 function skillBlocked(s){if(!s.c.hired)return 'Hãy hoàn thành tuyển dụng để học thêm kỹ năng.';if(s.life.plan.skill)return 'Bạn đã hoàn thành một lớp kỹ năng hôm nay.';return blocked(s,'skill',skillMinutes)}
 function completeSkill(id,courseId,answers,expectedDay){const s=load(id);ensureDay(s,expectedDay);if(readPosition(id)!=='academy')throw Error('Hãy đến Học viện Tư pháp để học.');const course=skillById(courseId);if(!course)throw Error('Lớp học chưa mở.');if(locked(s,courseId))throw Error("Cần hoàn thành học phần trước.");const msg=skillBlocked(s);if(msg)throw Error(msg);if(!Array.isArray(answers)||answers.length!==course.questions.length||!answers.every((a,i)=>a===course.questions[i].correct))throw Error('Cần hoàn thành đúng bài thực hành trước khi ghi nhận lớp.');tick(s,s.life.clock+skillMinutes);s.life.plan.skill={id:courseId,completedAt:s.life.clock};return save(s)}
 function recruitmentTime(id,expectedDay){const s=load(id);ensureDay(s,expectedDay);assertAllowed(s,'work',20);tick(s,s.life.clock+20);return save(s)}
 function readPosition(id){try{return localStorage.getItem('pnl.city.position.v1.'+id)||'center'}catch{return 'center'}}
 function position(id,node){try{localStorage.setItem('pnl.city.position.v1.'+id,node)}catch{}}
 return {deskJobs,submitDesk,tracks,pathStatus,locked,tasks,leisure,skillCourses,skillStart,skillEnd,skillMinutes,skillReward,skillBlocked,completeSkill,date,career,load,touch,advance,buy,readPosition,position,levelStep,levelOf,salaryAt,fastBonus,minutes,money,bonusFor,lifeDefs,lifeAction,clockText,hasOvertime,weekday,slots,meals,mealNow,mealCount,phase,blocked,activityBlocked,waitUntil,travelTime,armSleep,eat,toggleReminder,recruitmentTime,planBonus,DAY_END};
})();

