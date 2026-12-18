'use strict';
(() => {
const $=id=>document.getElementById(id);
let profile=null,state=null,key='',scene=null,modalOpen=false,dialogueStation=null,noticeTimer=null;
const blank=()=>({version:1,hired:false,score:null,stage:'new',bonus:false,done:false});
const stages=['new','assigned','received','copied','done'];
function showEmpty(msg){$('game').hidden=true;$('noProfile').hidden=false;if(msg)$('emptyMessage').textContent=msg}
profile=PNLProfile.read();
if(!profile||typeof profile.characterId!=='string'||!profile.characterId.startsWith('city-')||!Number.isInteger(profile.artIndex)||profile.artIndex<0||profile.artIndex>5||typeof profile.nickname!=='string'||profile.roleId!=='NVVP'){showEmpty();return}
key='pnl.nvvp.v1.'+profile.characterId;
function valid(o){return o&&o.version===1&&typeof o.hired==='boolean'&&typeof o.bonus==='boolean'&&typeof o.done==='boolean'&&stages.includes(o.stage)&&((o.hired&&Number.isInteger(o.score)&&o.score>=3&&o.score<=5&&o.bonus===(o.score===5))||(!o.hired&&o.score===null&&!o.bonus&&o.stage==='new'))&&(o.done===(o.stage==='done'))}
try{let raw=localStorage.getItem(key);state=raw?JSON.parse(raw):blank();if(!valid(state))throw new Error('Invalid state')}catch{showEmpty('Không đọc được tiến độ nhân viên trên thiết bị. Dữ liệu cũ được giữ nguyên; vui lòng liên hệ quản trị.');return}
let daily=null,modalDay='',escortReady=false,scheduleRefresh=null;const exp=()=>daily?.total??(Number(state.bonus)*RULES.bonusExp+Number(state.done));
function refreshDaily(){try{daily=PNLDaily.touch(profile.characterId);return true}catch(e){notify(e.message);return false}}
function advance(id,expected,next){try{daily=PNLDaily.advance(profile.characterId,id,expected,next,modalDay||daily?.day);render();return true}catch(e){notify(e.message);return false}}
function completed(id){const t=PNLDaily.tasks.find(x=>x.id===id),bonus=PNLDaily.bonusFor(daily.today,id);open('Hoàn thành nhiệm vụ','<p class="correct">'+t.name+' · +5 EXP.</p><p>'+(bonus?'Thưởng đúng hạn: +'+PNLDaily.money(bonus):'Không có thưởng thời hạn')+'.</p>'+((daily.level>1&&PNLDaily.levelOf(daily.careerExp-5)<daily.level)?'<p class="correct">Lên level '+daily.level+'! Đã nhận '+PNLDaily.money(daily.monthlySalary)+' lương ở level mới.</p>':'')+'<p>'+daily.completed+' nhiệm vụ hôm nay. '+daily.total+' EXP (đời sống '+daily.lifeExp+') · Ví: '+PNLDaily.money(daily.cash)+'</p><button id="finish" class="gold-btn">Tiếp tục</button> <button id="again" class="gold-btn">Nhận lượt mới</button>');bind('finish',close);bind('again',()=>{close();taskGo(id)})}

function persist(next){try{if(!valid(next))throw Error('invalid');const old=localStorage.getItem(key);if(old){let existing=JSON.parse(old);if(!valid(existing)||JSON.stringify(existing)!==JSON.stringify(state)){notify('Tiến độ đã thay đổi ở tab khác. Hãy tải lại trang.');return false}}localStorage.setItem(key,JSON.stringify(next));state=next;render();return true}catch{notify('Không lưu được tiến độ. Vui lòng bật bộ nhớ trình duyệt và thử lại.');return false}}
function notify(msg){$('message').textContent=msg;const error=$('modalFeedback');if(error)error.textContent=msg;const n=$('sceneNotice');if(n){clearTimeout(noticeTimer);n.textContent=msg;n.hidden=!msg;if(msg)noticeTimer=setTimeout(()=>{n.hidden=true},6000)}}
function close(){PNLCinematic.stop();modalOpen=false;$('overlay').hidden=true;$('modalContent').replaceChildren();scene?.keys.clear();scene?.endDialogue();dialogueStation=null;$('game').classList.remove('in-conversation')}
function open(title,body){scene?.stop();modalDay=daily?.day||'';modalOpen=true;$('overlay').hidden=false;$('modalContent').innerHTML='<header style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px"><h2 id="modalTitle"></h2><button id="closeModal" class="close-btn" aria-label="Đóng">×</button></header>'+body+'<p id="modalFeedback" class="nv-status" role="status"></p>';$('modalTitle').textContent=title;$('closeModal').onclick=close;if(dialogueStation&&scene){scene.beginDialogue(dialogueStation);$('overlay').classList.add('scene-dialogue');$('game').classList.add('in-conversation')}else{$('overlay').classList.remove('scene-dialogue');$('game').classList.remove('in-conversation')}const accepts={acceptOrder:'photo',acceptCoffee:'coffee',acceptMail:'mail',acceptDelivery:'deliver',acceptEscort:'escort'};for(const [id,task] of Object.entries(accepts)){const b=$(id);if(b){const p=document.createElement('p');p.className='nv-panel-note';p.textContent='5 EXP; thưởng 5 PN nếu bàn giao đúng trong '+PNLDaily.minutes(task)+' phút thực tế sau khi nhận. Quá hạn vẫn nhận EXP khi làm đúng.';b.before(p)}}}
function bind(id,fn){$(id).onclick=fn}

function render(){
 if(!refreshDaily())return;
 $('hudName').textContent=profile.nickname;document.querySelector('.level-tag').textContent=String(daily.level||1);$('hudRole').textContent=state.hired?'Nhân viên văn phòng':'Ứng viên nhân viên văn phòng';$('hudXP').textContent=(state.hired?'Lv '+daily.level+' · ':'')+exp()+' EXP · Đời sống '+daily.lifeExp+' · Ví '+PNLDaily.money(daily.cash);$('xpBar').style.width=Math.min(100,daily.careerExp%PNLDaily.levelStep)+'%';
 $('questType').textContent=(state.hired?'NVVP · '+daily.day:'NVVP-01 · Tuyển dụng')+' · '+PNLDaily.clockText(daily.life.clock);
 $('questTitle').textContent=state.hired?'Việc hôm nay '+daily.completed+' lượt':'Tuyển dụng nhân viên văn phòng';
 $('objective').textContent=state.hired?'Nhận việc mới hoặc nhận lại sau khi bàn giao. Mỗi lượt đúng +5 EXP, thưởng 5 PN nếu đúng hạn.':'Gặp Trưởng văn phòng để làm bài kiểm tra 5 câu. Đạt từ 3/5.';
 $('questReward').textContent=state.hired?daily.completed*5+' EXP · '+PNLDaily.money(daily.todayIncome):'5/5: +10 EXP';
 $('questSteps').replaceChildren(...(state.hired?PNLDaily.tasks.map(t=>{let li=document.createElement('li'),b=document.createElement('button'),st=daily.today.tasks[t.id];b.className='nv-task-btn';b.textContent=(st==='done'?'✓ ':st==='new'?'○ ':'↻ ')+t.name+' · '+(st==='done'?'Nhận lại':st==='new'?'Chưa nhận':'Đang làm');b.title=t.giver;b.onclick=()=>taskGo(t.id);li.append(b);return li}):['Gặp Trưởng văn phòng','Làm 5 câu tuyển dụng','Đạt từ 3/5'].map(t=>{let l=document.createElement('li');l.textContent=t;return l})));
 $('travelBtn').textContent=state.hired?('Xem nhiệm vụ trong ngày'):'Gặp Trưởng văn phòng';$('travelBtn').onclick=state.hired?board:()=>goStation('files');$('message').textContent='';scheduleRefresh?.();
}
function taskGo(id){if(!refreshDaily())return;const st=daily.today.tasks[id];if(st==='done'){goStation(PNLDaily.tasks.find(t=>t.id===id).station);return}const msg=PNLDaily.blocked(daily,'work',1);if(msg){notify(msg);return}
 if(id==='photo'&&st==='received'){goPhoto();return}
 if((id==='coffee'&&st==='assigned')||(id==='mail'&&st==='assigned')){open('Công việc ngoài văn phòng','<p>Đi bộ ra cửa văn phòng, sau đó di chuyển trên bản đồ đến '+(id==='coffee'?'quán cà phê':'bưu điện')+'.</p><button class="gold-btn" id="leaveNow">Ra thành phố</button>');bind('leaveNow',leaveOffice);return}
 if(id==='deliver'&&st==='assigned'){goStation('archive');return}
 if(id==='escort'&&st==='assigned'){goStation('reception');return}
 goStation(PNLDaily.tasks.find(t=>t.id===id).station);
}
function deadlineText(t){const stage=daily.today.tasks[t.id],timer=daily.today.timing?.[t.id];if(stage==='done')return ' · Đã bàn giao · có thể nhận việc mới';if(stage==='new')return ' · Hạn '+PNLDaily.minutes(t.id)+' phút thực tế từ lúc nhận';if(!timer)return ' · Việc cũ, không tính thưởng';const left=Math.ceil((timer.accepted+PNLDaily.minutes(t.id)*60000-Date.now())/60000);return left>0?' · Còn khoảng '+left+' phút':' · Quá hạn thưởng, vẫn được EXP'}
function board(){if(!refreshDaily())return;open('Nhiệm vụ ngày '+daily.day,'<p>'+daily.completed+' lượt · '+daily.completed*5+' EXP hôm nay. Thu nhập '+PNLDaily.money(daily.todayIncome)+'.</p>'+PNLDaily.tasks.map(t=>'<p><button class="gold-btn" data-job="'+t.id+'">'+t.name+' · '+(daily.today.tasks[t.id]==='done'?'Nhận lại':daily.today.tasks[t.id]==='new'?'Nhận việc':'Tiếp tục')+'</button> <small>'+t.giver+deadlineText(t)+'</small></p>').join('')+'<p>Level '+daily.level+' · EXP: '+daily.total+'/'+daily.nextLevelExp+' · Ví: '+PNLDaily.money(daily.cash)+' · Lương tháng: '+PNLDaily.money(daily.monthlySalary)+'</p>');document.querySelectorAll('[data-job]').forEach(b=>b.onclick=()=>taskGo(b.dataset.job))}
function leaveOffice(){close();const exit=()=>{PNLDaily.position(profile.characterId,'notary');location.href='phong-thuc-hanh.html?from=office&v=city9'};if(scene){notify('Đang đi ra cửa văn phòng…');if(!scene.go(-.15,4.93,exit))notify('Không tìm được lối ra. Hãy thử lại.')}else exit()}
function recruitment(){
 if(state.hired){coffeeTask();return}
 open('Trưởng văn phòng · Minh','<p>Điều kiện đầu vào trong mô phỏng: tốt nghiệp đại học luật, từ 23 tuổi. Nhân vật của em đáp ứng điều kiện. Bài kiểm tra có 5 câu, chọn tất cả phương án đúng trong mỗi câu; đạt 3/5 để được nhận. Đúng 5/5 thưởng thêm 10 EXP một lần.</p><button id="startRecruit" class="gold-btn">Bắt đầu bài kiểm tra</button>');
 bind('startRecruit',quiz)
}
function quiz(){
 const body=BANK.map((q,i)=>'<fieldset><legend>Câu '+(i+1)+'</legend><p><b>'+q.prompt+'</b></p><p class="basis">Chọn '+q.options.filter(o=>o[2]).length+' phương án đúng.</p>'+q.options.map(o=>'<label><input type="checkbox" name="'+q.id+'" value="'+o[0]+'"><span>'+o[0].toUpperCase()+'. '+o[1]+'</span></label>').join('')+'</fieldset>').join('');
 open('Bài kiểm tra tuyển dụng',body+'<div class="nv-modal-footer"><button id="submitQuiz" class="gold-btn">Nộp bài</button></div>');
 bind('submitQuiz',()=>{
  const ans={};for(const q of BANK){ans[q.id]=Array.from(document.querySelectorAll('input[name="'+q.id+'"]:checked'),x=>x.value);if(ans[q.id].length!==q.options.filter(o=>o[2]).length){notify('Vui lòng chọn đúng số lượng phương án được yêu cầu ở tất cả các câu.');return}}
  try{daily=PNLDaily.recruitmentTime(profile.characterId,modalDay||daily.day)}catch(e){notify(e.message);return}
  const score=grade(BANK,ans),passed=score>=RULES.passScore;
  if(passed&&!persist({...state,hired:true,score,bonus:score===RULES.bonusScore}))return;
  const review=BANK.map((q,i)=>'<fieldset><legend>Câu '+(i+1)+' · '+(isCorrect(q,ans[q.id])?'Đúng':'Sai')+'</legend>'+q.options.map(o=>'<p class="'+(o[2]?'correct':'wrong')+'">'+(o[2]?'✓ ':'– ')+o[1]+'<br><small>'+o[3]+'</small></p>').join('')+'<p class="basis">'+q.basis+'</p></fieldset>').join('');
  open(passed?'Đã trúng tuyển':'Chưa đạt yêu cầu','<h3>'+score+'/5 câu đúng</h3><p>'+(passed?'Chào mừng em đến VPCC. Lương khởi điểm 5.000 PN/tháng; đã nhận lương tháng đầu. '+(score===5?'Đã cộng 10 EXP.':''):'Cần đạt từ 3/5. Em có thể làm lại bài kiểm tra.')+'</p><button id="afterQuiz" class="gold-btn">'+(passed?'Bắt đầu ca làm việc':'Làm lại')+'</button><details><summary>Xem giải thích và căn cứ pháp luật</summary>'+review+'</details>');
  bind('afterQuiz',()=>{if(passed){close();goStation('notary')}else quiz()})
 })
}
function repeatOrder(task,title,callback){
 const t=PNLDaily.tasks.find(x=>x.id===task);
 open(title,'<p>Việc trước đã bàn giao. '+t.name+' — có một lượt công việc mới. Em có muốn nhận không?</p><button id="restartOrder" class="gold-btn">Nhận lượt mới</button>');
 bind('restartOrder',()=>{try{daily=PNLDaily.restartTask(profile.characterId,task,modalDay||daily.day);render();callback()}catch(e){notify(e.message)}});
}
function notary(){
 if(!state.hired){open('Công chứng viên · Oanh','<p>Em cần làm bài kiểm tra tuyển dụng với Trưởng văn phòng trước khi nhận nhiệm vụ.</p><button id="toManager" class="gold-btn">Gặp Trưởng văn phòng</button>');bind('toManager',()=>{close();goStation('files')});return}
 if(daily.today.tasks.photo==='new'){open('Công chứng viên · Oanh','<p>Em photo giúp chị 02 bản của giấy tờ định danh khách H-001, hai mặt đều rõ. Sau đó mang bản gốc và hai bản sao về bàn chị.</p><p class="nv-panel-note">Mã nhiệm vụ: NVVP-N01-001 · Thưởng +5 EXP khi bàn giao đúng.</p><button id="acceptOrder" class="gold-btn">Nhận nhiệm vụ</button>');bind('acceptOrder',()=>{if(advance('photo','new','assigned'))notary()});return}
 if(daily.today.tasks.photo==='assigned'){open('Nhận tài liệu từ công chứng viên','<p>Chọn giấy tờ được giao trong hồ sơ H-001.</p><label><input name="doc" type="radio" value="D001"> D001 · Bản gốc giấy tờ định danh khách H-001 (2 mặt)</label><label><input name="doc" type="radio" value="D002"> D002 · Giấy tờ định danh khách H-002 (không thuộc hồ sơ được giao)</label><button id="takeDoc" class="gold-btn">Nhận tài liệu</button>');bind('takeDoc',()=>{if(document.querySelector('input[name=doc]:checked')?.value!=='D001'){notify('Chưa đúng hồ sơ. Chỉ nhận tài liệu H-001 theo yêu cầu.');return}if(advance('photo','assigned','received')){close();notify('Đã nhận D001. Đi tới máy photocopy.')}});return}
 if(daily.today.tasks.photo==='received'){open('Công chứng viên · Oanh','<p>Em đã nhận bản gốc. Hãy photo đúng 02 bản, đủ hai mặt, rõ và không lẫn giấy tờ khách khác.</p><button id="goCopy" class="gold-btn">Đến máy photocopy</button>');bind('goCopy',()=>{close();goPhoto()});return}
 if(daily.today.tasks.photo==='copied'){open('Bàn giao lại công chứng viên','<p>Kiểm tra toàn bộ tài liệu trước khi bàn giao.</p><label><input id="returnOriginal" type="checkbox"> Bản gốc D001</label><label><input id="returnCopy1" type="checkbox"> Bản sao D001 số 1 (đủ 2 mặt)</label><label><input id="returnCopy2" type="checkbox"> Bản sao D001 số 2 (đủ 2 mặt)</label><button id="deliver" class="gold-btn">Bàn giao tài liệu</button>');bind('deliver',()=>{if(!['returnOriginal','returnCopy1','returnCopy2'].every(id=>$(id).checked)){notify('Thiếu tài liệu. Cần bàn giao bản gốc và cả hai bản sao.');return}if(advance('photo','copied','done'))completed('photo')});return}
 repeatOrder('photo','Công chứng viên · Oanh',notary)
}
function photocopy(){
 if(!state.hired||daily.today.tasks.photo!=='received'){open('Máy photocopy','<p>'+(!state.hired?'Em cần được tuyển dụng trước.':daily.today.tasks.photo==='copied'?'Đã photo đủ hai bản. Hãy bàn giao tài liệu.':daily.today.tasks.photo==='done'?'Nhiệm vụ đã bàn giao, không photo thêm.':'Hãy nhận đúng bản gốc từ công chứng viên trước.')+'</p>');return}
 open('Máy photocopy','<p>Đang giữ: bản gốc D001 · hồ sơ H-001. Chọn thiết lập máy.</p><label for="qty">Số bản sao</label><select id="qty"><option value="">Chọn số lượng</option><option value="1">01 bản</option><option value="2">02 bản</option><option value="3">03 bản</option></select><fieldset><legend>Phạm vi sao chụp</legend><label><input name="faces" value="one" type="radio"> Chỉ mặt trước</label><label><input name="faces" value="both" type="radio"> Cả hai mặt</label></fieldset><label><input id="quality" type="checkbox"> Kiểm tra bản sao đủ mặt, rõ, không cắt xén hoặc lẫn trang.</label><button id="copy" class="gold-btn">Thực hiện photocopy</button>');
 bind('copy',()=>{if($('qty').value!=='2'||document.querySelector('input[name=faces]:checked')?.value!=='both'||!$('quality').checked){notify('Chưa đúng yêu cầu. Cần 02 bản, cả hai mặt, kiểm tra độ rõ và đầy đủ.');return}if(advance('photo','received','copied')){close();notify('Đã tạo 02 bản sao. Mang cả bản gốc và bản sao về công chứng viên.')}})
}

function coffeeTask(){
 const st=daily.today.tasks.coffee;
 if(st==='new'){open('Trưởng VPCC · Minh','<p>Em sang quán cà phê mua giúp anh 01 ly cà phê theo phiếu giao việc. Văn phòng chi trả, không sử dụng tiền của em. Mang về bàn anh nhé.</p><button id="acceptCoffee" class="gold-btn">Nhận việc · +5 EXP</button>');bind('acceptCoffee',()=>{if(advance('coffee','new','assigned'))coffeeTask()});return}
 if(st==='assigned'){open('Trưởng VPCC · Minh','<p>Đến quán cà phê, nhận đúng 01 ly theo phiếu. Sau đó quay lại văn phòng.</p><button id="goCafe" class="gold-btn">Ra thành phố</button>');bind('goCafe',leaveOffice);return}
 if(st==='picked'){open('Bàn giao cà phê','<p>Em đã nhận 01 ly theo phiếu của văn phòng.</p><label><input id="confirmCoffee" type="checkbox"> Bàn giao đúng 01 ly cho Trưởng VPCC.</label><button id="giveCoffee" class="gold-btn">Bàn giao</button>');bind('giveCoffee',()=>{if(!$('confirmCoffee').checked){notify('Hãy xác nhận kiểm tra đơn trước khi bàn giao.');return}if(advance('coffee','picked','done'))completed('coffee')});return}
 repeatOrder('coffee','Trưởng VPCC · Minh',coffeeTask)
}
function archiveTask(){
 const delivery=daily.today.tasks.deliver==='assigned';
 const st=daily.today.tasks.mail;
 open('Nhân viên lưu trữ · Vy','<p>Em có công việc tại bộ phận lưu trữ.</p>'+(delivery?'<button id="recvDelivery" class="gold-btn">Bàn giao phiếu từ kế toán</button>':'')+'<button id="mailTask" class="gold-btn">'+(st==='new'?'Nhận việc gửi thư':st==='done'?'Nhận lượt gửi thư mới':'Tiếp tục gửi thư')+'</button>');
 if(delivery)bind('recvDelivery',deliveryHandoff);bind('mailTask',mailTask)
}
function mailTask(){
 const st=daily.today.tasks.mail;
 if(st==='new'){open('Lưu trữ · Vy','<p>Em mang phong bì H-002 đã niêm kín đến bưu điện, gửi bảo đảm theo phiếu gửi và mang biên nhận về cho chị. Không mở hoặc chụp nội dung thư.</p><button id="acceptMail" class="gold-btn">Nhận việc · +5 EXP</button>');bind('acceptMail',()=>{if(advance('mail','new','assigned'))mailTask()});return}
 if(st==='assigned'){open('Gửi thư tại bưu điện','<p>Đang giữ phong bì H-002 niêm kín. Đi bộ đến bưu điện trong khu phố dịch vụ.</p><button id="goPost" class="gold-btn">Ra thành phố</button>');bind('goPost',leaveOffice);return}
 if(st==='sent'){open('Bàn giao biên nhận','<p>Em đã gửi thư bảo đảm H-002 tại bưu điện. Chọn tài liệu cần bàn giao.</p><label><input name="receipt" value="yes" type="radio"> Biên nhận gửi bảo đảm của phong bì H-002</label><label><input name="receipt" value="no" type="radio"> Phiếu gửi thư khác không liên quan</label><button id="giveMail" class="gold-btn">Bàn giao</button>');bind('giveMail',()=>{if(document.querySelector('input[name=receipt]:checked')?.value!=='yes'){notify('Sai biên nhận. Kiểm tra mã phong bì H-002.');return}if(advance('mail','sent','done'))completed('mail')});return}
 repeatOrder('mail','Lưu trữ · Vy',mailTask)
}
function accounting(){
 const st=daily.today.tasks.deliver,es=daily.today.tasks.escort;
 open('Kế toán · Hằng','<p>'+ (escortReady&&es==='assigned'?'Khách đã tới quầy thanh toán. Em bàn giao khách cho chị nhé.':'Chị đang làm việc tại quầy thanh toán.')+'</p>'+(escortReady&&es==='assigned'?'<button id="handCustomer" class="gold-btn">Bàn giao khách · +5 EXP</button>':'')+'<button id="deliverTask" class="gold-btn">'+(st==='new'?'Nhận việc chuyển phiếu':st==='assigned'?'Xem phiếu đang giữ':'Nhận lượt chuyển phiếu mới')+'</button>');
 if(escortReady&&es==='assigned')bind('handCustomer',()=>{if(advance('escort','assigned','done')){escortReady=false;if(scene){scene.customer=null;scene.onArrival=null}completed('escort')}});
 bind('deliverTask',()=>{if(st==='new'){open('Kế toán · Hằng','<p>Em chuyển phiếu giao nhận nội bộ P-003 cho nhân viên lưu trữ Vy. Phiếu giả lập không chứa thông tin riêng của khách hàng.</p><button id="acceptDelivery" class="gold-btn">Nhận phiếu · +5 EXP</button>');bind('acceptDelivery',()=>{if(advance('deliver','new','assigned')){close();notify('Đã nhận P-003. Đến bộ phận lưu trữ.')}})}else if(st==='assigned'){open('Kế toán · Hằng','<p>Em đang giữ phiếu P-003. Mang đến bàn lưu trữ Vy.</p><button id="toArchive" class="gold-btn">Đến lưu trữ</button>');bind('toArchive',()=>goStation('archive'))}else repeatOrder('deliver','Kế toán · Hằng',accounting)})
}
function deliveryHandoff(){open('Bàn giao phiếu cho lưu trữ','<p>Chọn đúng phiếu do kế toán giao.</p><label><input type="radio" name="internalDoc" value="P003"> Phiếu giao nhận P-003</label><label><input type="radio" name="internalDoc" value="P004"> Phiếu P-004 không được giao</label><button id="giveDelivery" class="gold-btn">Bàn giao</button>');bind('giveDelivery',()=>{if(document.querySelector('input[name=internalDoc]:checked')?.value!=='P003'){notify('Sai phiếu. Chỉ chuyển P-003 được giao.');return}if(advance('deliver','assigned','done'))completed('deliver')})}
function reception(){
 const st=daily.today.tasks.escort;
 if(st==='new'){open('Lễ tân · Linh','<p>Khách H-003 đã hoàn tất thủ tục, đang chờ ở sảnh. Em dẫn khách đến quầy kế toán để thanh toán, không tự thu tiền.</p><button id="acceptEscort" class="gold-btn">Nhận việc · +5 EXP</button>');bind('acceptEscort',()=>{if(advance('escort','new','assigned'))reception()});return}
 if(st==='assigned'){open('Lễ tân · Linh','<p>Mời khách H-003 đi theo em tới quầy kế toán. Chờ khách đến đúng nơi rồi bàn giao.</p><button id="startEscort" class="gold-btn">Dẫn khách đi</button>');bind('startEscort',escort);return}
 repeatOrder('escort','Lễ tân · Linh',reception)
}
function escort(){
 close();if(!scene){notify('Cần tải được cảnh văn phòng để dẫn khách.');return}
 const target=STATIONS.find(s=>s.id==='sign'),from=STATIONS.find(s=>s.id==='reception'),p=scene.nearest(from.tx+.5,from.tz),end=scene.nearest(target.tx+.7,target.tz);
 if(!p||!end){notify('Không tìm được vị trí khách. Thử lại.');return}
 const path=scene.findPath(...p,...end);if(!path.length){notify('Không tìm được đường đi cho khách.');return}
 escortReady=false;let playerArrived=false,customerArrived=false;const finish=()=>{if(playerArrived&&customerArrived){escortReady=true;scene.onArrival=null;dialogueStation=target;accounting()}};
 scene.customer={name:'Khách H-003',look:{artIndex:6,customer:true},x:p[0],z:p[1],angle:Math.PI,path,state:'arriving',onFinish:null,walking:true};
 scene.onArrival=()=>{customerArrived=true;finish()};notify('Đang dẫn khách tới kế toán…');
 if(!scene.go(target.tx,target.tz,()=>{playerArrived=true;finish()})){scene.customer=null;scene.onArrival=null;notify('Đường đi bị chắn. Thử lại.')}
}
function bag(){if(!refreshDaily())return;const t=daily.today.tasks,items=[];if(t.photo==='received'||t.photo==='copied')items.push('01 bản gốc D001');if(t.photo==='copied')items.push('02 bản sao D001 (đủ hai mặt)');if(t.coffee==='picked')items.push('01 ly cà phê của văn phòng');if(t.mail==='assigned')items.push('Phong bì H-002 niêm kín');if(t.mail==='sent')items.push('Biên nhận gửi bảo đảm H-002');if(t.deliver==='assigned')items.push('Phiếu giao nhận P-003');open('Hồ sơ và vật dụng đang giữ','<ul>'+((items.length?items:['Chưa giữ tài liệu hoặc vật dụng']).map(x=>'<li>'+x+'</li>').join(''))+'</ul><p>EXP tích lũy: '+daily.total+' · Ví: '+PNLDaily.money(daily.cash)+'</p>')}
function speak(s){dialogueStation=s;$('areaName').textContent=s.label;if(!refreshDaily())return;const msg=PNLDaily.blocked(daily,'work',1);if(msg){open('Ngoài giờ hành chính','<p>'+msg+'</p><p>Mở Lịch & hẹn giờ để chờ đến giờ làm hoặc ra thành phố nghỉ ngơi.</p>');return}if(!state.hired&&s.id!=='files'&&s.id!=='notary'){open(s.label,'<p>Hãy gặp Trưởng VPCC để tuyển dụng trước khi nhận việc.</p>');return}if(s.id==='files')recruitment();else if(s.id==='notary')notary();else if(s.id==='reception')reception();else if(s.id==='sign')accounting();else if(s.id==='archive')archiveTask()}
function travel(x,z,cb){close();if(!scene){cb();return}notify('Đang di chuyển…');if(!scene.go(x,z,()=>{notify('');cb()})){notify('Không tìm được đường. Hãy chọn lại vị trí.')}} 
function goStation(id){const s=STATIONS.find(s=>s.id===id);if(s)travel(s.tx,s.tz,()=>speak(s))}
function goPhoto(){travel(3.15,3.3,()=>{dialogueStation={x:3.15,z:4.57,id:'photo'};$('areaName').textContent='Máy photocopy';if(!refreshDaily())return;const msg=PNLDaily.blocked(daily,'work',1);if(msg){open('Ngoài giờ hành chính','<p>'+msg+'</p>');return}photocopy()})}
$('game').hidden=false;PNLDaily.position(profile.characterId,'notary');render();
 const nav=document.querySelector('.nv-actions');const back=nav.querySelector('a');back.href='phong-thuc-hanh.html?from=office&v=city9';back.onclick=e=>{e.preventDefault();leaveOffice()};
 for(const [id,name,station] of [['dailyArchive','Lưu trữ','archive'],['dailyAccounting','Kế toán','sign']]){const b=document.createElement('button');b.id=id;b.textContent=name;b.onclick=()=>goStation(station);nav.append(b)}
 const practiceBtn=document.createElement('button');practiceBtn.textContent='Hồ sơ & tập sự';nav.append(practiceBtn);
 practiceBtn.onclick=()=>{open('Bàn nghiệp vụ','<div id="practicePanel"></div>');PNLPractice.mount($('practicePanel'),profile.characterId,'notary',render)};
 const clockHost=document.createElement('div');document.querySelector('.player-info').append(clockHost);scheduleRefresh=PNLSchedule.mount(clockHost,profile.characterId,()=> 'office',render);
 const quest=document.querySelector('.quest-hud'),questHead=quest.querySelector('.quest-header'),details=$('questDetails'),toggle=document.createElement('button');toggle.type='button';toggle.textContent='▾';toggle.setAttribute('aria-label','Ẩn/hiện nhiệm vụ');toggle.setAttribute('aria-expanded','true');questHead.append(toggle);toggle.onclick=()=>{details.hidden=!details.hidden;toggle.textContent=details.hidden?'▸':'▾';toggle.setAttribute('aria-expanded',String(!details.hidden))};
 const top=document.querySelector('.player-info');const bagLink=document.createElement('button');bagLink.className='pnl-hud-link';bagLink.textContent='Hồ sơ đang giữ';bagLink.onclick=bag;top.append(bagLink);

 const style=document.createElement('style');style.textContent='.nv-task-btn{font:inherit;text-align:left;background:transparent;color:#e4ebe5;border:0;padding:3px 1px;width:100%;cursor:pointer}.nv-task-btn:hover{text-decoration:underline;color:#f4d79d}.quest-hud{max-height:55vh}.quest-steps{margin:7px 0}.nv-actions{flex-wrap:wrap}';document.head.append(style);
try{scene=new OfficeScene($('scene'),$('worldLabels'));scene.look={artIndex:profile.artIndex};if(typeof PNLWardrobe!=='undefined'){PNLWardrobe.compose(profile.characterId,profile.artIndex).then(src=>{const image=new Image();image.onload=()=>{scene.look.customImage=image;scene.look.customKey=profile.characterId;ILLUSTRATED_CACHE.clear();renderAvatar($('hudPortrait'),scene.look,0,true)};image.src=src}).catch(()=>{})}scene.onNPC=s=>goStation(s.id);scene.onBlocked=()=>notify('Vị trí bị chắn. Hãy chọn hành lang.');scene.onMove=()=>{$('areaName').textContent=scene.area()};scene.toggleView();scene.playerLabel.textContent=profile.nickname;nav.hidden=true;
 const label=document.createElement('button');label.className='nv-copy';label.textContent='Máy photocopy';label.setAttribute('aria-label','Đi đến máy photocopy');label.onclick=goPhoto;$('worldLabels').append(label);
 const door=document.createElement('button');door.className='nv-copy';door.textContent='← Ra thành phố';door.onclick=leaveOffice;$('worldLabels').append(door);
 const desk=document.createElement('button');desk.className='nv-copy';desk.textContent='Hồ sơ & tập sự';desk.onclick=()=>travel(-5.05,-1.35,()=>{dialogueStation=STATIONS.find(s=>s.id==='files');practiceBtn.click()});$('worldLabels').append(desk);
 const locate=(node,xyz)=>{const p=scene.project(xyz);node.style.transform='translate('+p.x+'px,'+p.y+'px) translate(-50%,-100%)';node.hidden=!!scene.dialogueFocus||p.x<0||p.x>scene.width||p.y<35||p.y>scene.height-20};
 const prev=scene.updateLabels.bind(scene);scene.updateLabels=()=>{prev();locate(door,[-.15,1.15,4.93]);locate(desk,[-4.1,1.1,-1.1]);const p=scene.project([3.15,1.35,4.57]);label.style.transform='translate('+p.x+'px,'+p.y+'px) translate(-50%,-100%)';label.hidden=!!scene.dialogueFocus||p.x<0||p.x>scene.width||p.y<35||p.y>scene.height-55};
 artReady.then(()=>{scene.world=null;renderAvatar($('hudPortrait'),scene.look,0,true)}).catch(()=>notify('Không tải được tạo hình. Vẫn có thể làm nhiệm vụ.'));
}catch(e){console.error(e);nav.hidden=false;notify('Không tải được cảnh 3D. Có thể dùng nút điều hướng phía dưới để thử nhiệm vụ.')}
bind('managerBtn',()=>goStation('files'));bind('notaryBtn',()=>goStation('notary'));bind('receptionBtn',()=>goStation('reception'));bind('photoBtn',goPhoto);bind('bagBtn',bag);
bind('rotateLeft',()=>scene?.rotate(-.13));bind('rotateRight',()=>scene?.rotate(.13));bind('zoomOut',()=>scene?.setZoom(-.1));bind('zoomIn',()=>scene?.setZoom(.1));bind('viewBtn',()=>scene?.toggleView());
document.addEventListener('keydown',e=>{if(e.key==='Escape'){close();return}if(modalOpen||['INPUT','SELECT','BUTTON'].includes(document.activeElement?.tagName))return;let k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){scene?.keys.add(k);e.preventDefault()}if(k==='e'&&scene){let nearest=STATIONS.find(s=>scene.nearNPC(s));if(nearest)speak(nearest)}});
document.addEventListener('keyup',e=>scene?.keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>scene?.keys.clear());window.addEventListener('storage',e=>{if(e.key===key||e.key==='pnl.nvvp.daily.v1.'+profile.characterId)notify('Tiến độ đã thay đổi ở tab khác. Hãy tải lại trước khi tiếp tục.')});
})();


