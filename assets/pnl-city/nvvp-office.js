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
function completed(id){const t=PNLDaily.tasks.find(x=>x.id===id),next=PNLDaily.activeTask(daily.today);open('Hoàn thành nhiệm vụ','<p class="correct">'+t.name+' · +5 EXP.</p><p>'+(next?'Nhiệm vụ tiếp theo: <b>'+next.name+'</b>.':'Đã hoàn thành hết lượt nhiệm vụ. Bạn có thể bắt đầu một lượt mới.')+'</p><p>'+daily.completed+' nhiệm vụ hoàn thành · '+daily.total+' EXP · Ví: '+PNLDaily.money(daily.cash)+'</p><button id="finish" class="gold-btn">'+(next?'Nhận nhiệm vụ tiếp theo':'Bắt đầu lượt mới')+'</button>');bind('finish',()=>{close();if(!refreshDaily())return;const task=PNLDaily.activeTask(daily.today)||PNLDaily.restartMission(profile.characterId,daily.day);if(task)taskGo(task.id)})}

function persist(next){try{if(!valid(next))throw Error('invalid');const old=localStorage.getItem(key);if(old){let existing=JSON.parse(old);if(!valid(existing)||JSON.stringify(existing)!==JSON.stringify(state)){notify('Tiến độ đã thay đổi ở tab khác. Hãy tải lại trang.');return false}}localStorage.setItem(key,JSON.stringify(next));state=next;render();return true}catch{notify('Không lưu được tiến độ. Vui lòng bật bộ nhớ trình duyệt và thử lại.');return false}}
function notify(msg){$('message').textContent=msg;const error=$('modalFeedback');if(error)error.textContent=msg;const n=$('sceneNotice');if(n){clearTimeout(noticeTimer);n.textContent=msg;n.hidden=!msg;if(msg)noticeTimer=setTimeout(()=>{n.hidden=true},6000)}}
function close(){PNLCinematic.stop();modalOpen=false;$('overlay').hidden=true;$('modalContent').replaceChildren();scene?.keys.clear();scene?.endDialogue();if(scene)$('areaName').textContent=ROOMS[room];dialogueStation=null;$('game').classList.remove('in-conversation')}
function open(title,body){scene?.stop();modalDay=daily?.day||'';modalOpen=true;$('overlay').hidden=false;$('modalContent').innerHTML='<header style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px"><h2 id="modalTitle"></h2><button id="closeModal" class="close-btn" aria-label="Đóng">×</button></header>'+body+'<p id="modalFeedback" class="nv-status" role="status"></p>';$('modalTitle').textContent=title;$('closeModal').onclick=close;if(dialogueStation&&scene){scene.beginDialogue(dialogueStation);$('overlay').classList.add('scene-dialogue');$('game').classList.add('in-conversation')}else{$('overlay').classList.remove('scene-dialogue');$('game').classList.remove('in-conversation')}const accepts={acceptOrder:'photo',acceptCoffee:'coffee',acceptMail:'mail',acceptDelivery:'deliver',acceptEscort:'escort'};for(const [id,task] of Object.entries(accepts)){const b=$(id);if(b){const p=document.createElement('p');p.className='nv-panel-note';p.textContent='5 EXP; thưởng 5 PN nếu bàn giao đúng trong '+PNLDaily.minutes(task)+' phút thực tế sau khi nhận. Quá hạn vẫn nhận EXP khi làm đúng.';b.before(p)}}}
function bind(id,fn){$(id).onclick=fn}

function render(){
 if(!refreshDaily())return;
 const intern=daily.career.rankId==='INTERN',mode=daily.careerMode;
 $('hudName').textContent=profile.nickname;document.querySelector('.level-tag').textContent=String(daily.level||1);$('hudRole').textContent=mode.title;$('hudXP').textContent=(state.hired?'Lv '+daily.level+' · ':'')+exp()+' EXP · Đời sống '+daily.lifeExp+' · Ví '+PNLDaily.money(daily.cash);$('xpBar').style.width=Math.max(0,Math.min(100,100*(daily.careerExp-daily.levelStartExp)/(daily.nextLevelExp-daily.levelStartExp)))+'%';
 $('questType').textContent=(intern?'CCV tập sự':'NVVP · '+daily.day)+' · '+PNLDaily.clockText(daily.life.clock);
 const mission=intern?null:PNLDaily.activeTask(daily.today);
 $('questTitle').textContent=intern?'Việc làm · '+mode.title:mission?mission.name:'Tất cả nhiệm vụ đã hoàn thành';
 $('objective').textContent=intern?'Thực hiện từng việc theo hướng dẫn. Có thể bỏ qua để nhận việc khác; việc chưa hoàn thành không có điểm.':mission?'Một nhiệm vụ tại một thời điểm. Hoàn thành để nhận điểm và mở nhiệm vụ tiếp theo; bỏ qua thì không có điểm.':'Bạn đã xong lượt việc này. Bắt đầu lượt mới bất cứ lúc nào.';
 $('questReward').textContent=intern?'Điểm được ghi nhận khi hoàn tất':mission?'+5 EXP khi hoàn thành · Bỏ qua: 0 điểm':daily.completed+' việc hoàn thành · '+daily.total+' EXP';
 if(intern){$('questSteps').replaceChildren()}
 else if(mission){const li=document.createElement('li'),b=document.createElement('button'),st=daily.today.tasks[mission.id];b.className='nv-task-btn';b.textContent=(st==='new'?'○ ':'↻ ')+mission.name+' · '+(st==='new'?'Nhận nhiệm vụ':'Tiếp tục');b.title=mission.giver;b.onclick=()=>taskGo(mission.id);li.append(b);$('questSteps').replaceChildren(li)}else $('questSteps').replaceChildren();
 $('travelBtn').textContent=intern?'Mở nhiệm vụ nghề nghiệp':'Xem nhiệm vụ hiện tại';$('travelBtn').onclick=intern?openCareerJobMode:board;$('message').textContent='';scheduleRefresh?.();
}
function openCareerJobMode(){
 if(!refreshDaily())return;
 const mode=daily.careerMode;
 
 open('Việc làm · '+mode.title,'<p>Hồ sơ và nhiệm vụ thuộc chức danh hiện tại. Các bước nghiệp vụ được CCV Oanh hướng dẫn.</p><div id="careerJobWorkspace"></div>');
 PNLPractice.mount($('careerJobWorkspace'),profile.characterId,'notary',()=>{refreshDaily();render()},profile);
}
function taskGo(id){if(!refreshDaily())return;const current=PNLDaily.activeTask(daily.today);if(current&&current.id!==id){notify('Nhiệm vụ hiện tại là: '+current.name+'. Hoàn thành hoặc bỏ qua để nhận việc mới.');return}const st=daily.today.tasks[id];if(st==='done'){goStation(PNLDaily.tasks.find(t=>t.id===id).station);return}const msg=PNLDaily.blocked(daily,'work',1);if(msg){notify(msg);return}
 if(id==='photo'&&st==='received'){goPhoto();return}
 if((id==='coffee'&&st==='assigned')||(id==='mail'&&st==='assigned')){open('Công việc ngoài văn phòng','<p>Đi bộ ra cửa văn phòng, sau đó di chuyển trên bản đồ đến '+(id==='coffee'?'quán cà phê':'bưu điện')+'.</p><button class="gold-btn" id="leaveNow">Ra thành phố</button>');bind('leaveNow',leaveOffice);return}
 if(id==='deliver'&&st==='assigned'){goStation('archive');return}
 if(id==='escort'&&st==='assigned'){goStation('reception');return}
 goStation(PNLDaily.tasks.find(t=>t.id===id).station);
}
function deadlineText(t){const stage=daily.today.tasks[t.id],timer=daily.today.timing?.[t.id];if(stage==='done')return ' · Đã bàn giao · có thể nhận việc mới';if(stage==='new')return ' · Hạn '+PNLDaily.minutes(t.id)+' phút thực tế từ lúc nhận';if(!timer)return ' · Việc cũ, không tính thưởng';const left=Math.ceil((timer.accepted+PNLDaily.minutes(t.id)*60000-Date.now())/60000);return left>0?' · Còn khoảng '+left+' phút':' · Quá hạn thưởng, vẫn được EXP'}
function board(){if(!refreshDaily())return;const t=PNLDaily.activeTask(daily.today),st=t&&daily.today.tasks[t.id];open(t?'Nhiệm vụ hiện tại':'Đã xong lượt nhiệm vụ','<p>'+(t?t.name+' · '+t.giver+' · '+(st==='new'?'Chưa bắt đầu':'Đang thực hiện'):daily.completed+' việc đã hoàn thành trong ngày.')+'</p><p>Hoàn thành nhiệm vụ được +5 EXP. Bỏ qua nhiệm vụ đang làm sẽ không được điểm.</p>'+(t?'<button class="gold-btn" id="currentMission">'+(st==='new'?'Nhận nhiệm vụ':'Tiếp tục nhiệm vụ')+'</button> <button class="gold-btn" id="skipMission">Bỏ qua · nhận nhiệm vụ mới</button>':'<button class="gold-btn" id="newRound">Bắt đầu lượt mới</button>')+'<p>Level '+daily.level+' · '+daily.careerExp+' EXP · Ví '+PNLDaily.money(daily.cash)+'</p>');if(t){bind('currentMission',()=>taskGo(t.id));bind('skipMission',()=>{try{daily=PNLDaily.skipTask(profile.characterId,t.id,daily.day);render();board()}catch(e){notify(e.message)}})}else bind('newRound',()=>{try{const next=PNLDaily.restartMission(profile.characterId,daily.day);refreshDaily();render();close();taskGo(next.id)}catch(e){notify(e.message)}})}
function leaveOffice(){close();const exit=()=>{PNLDaily.position(profile.characterId,'notary');location.href='phong-thuc-hanh.html?from=office&v=city17'};exit()}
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
 if(daily.today.tasks.photo==='new'){open('Công chứng viên · Oanh','<p>Em photo giúp chị 02 bản của giấy tờ định danh khách H-001, hai mặt đều rõ. Sau đó mang bản gốc và hai bản sao về bàn chị.</p><p class="nv-panel-note">Mã nhiệm vụ: NVVP-N01-001 · Thưởng +5 EXP khi bàn giao đúng.</p><button id="acceptOrder" class="gold-btn">Nhận nhiệm vụ</button>');bind('acceptOrder',()=>{if(advance('photo','new','assigned'))notary()});return}
 if(daily.today.tasks.photo==='assigned'){open('Nhận tài liệu từ công chứng viên','<p>Chị giao em bản gốc D001 – giấy tờ định danh khách H-001 (2 mặt). Mang đến máy photocopy.</p><button id="takeDoc" class="gold-btn">Nhận tài liệu D001</button>');bind('takeDoc',()=>{if(advance('photo','assigned','received')){close();notify('Đã nhận D001. Đi tới máy photocopy.')}});return}
 if(daily.today.tasks.photo==='received'){open('Công chứng viên · Oanh','<p>Em đã nhận bản gốc. Hãy photo đúng 02 bản, đủ hai mặt, rõ và không lẫn giấy tờ khách khác.</p><button id="goCopy" class="gold-btn">Đến máy photocopy</button>');bind('goCopy',()=>{close();goPhoto()});return}
 if(daily.today.tasks.photo==='copied'){open('Bàn giao lại công chứng viên','<p>Bàn giao bản gốc D001 và 02 bản sao đủ hai mặt đã thực hiện.</p><button id="deliver" class="gold-btn">Bàn giao tài liệu</button>');bind('deliver',()=>{if(advance('photo','copied','done'))completed('photo')});return}
 repeatOrder('photo','Công chứng viên · Oanh',notary)
}
function photocopy(){
 if(!state.hired||daily.today.tasks.photo!=='received'){open('Máy photocopy','<p>'+(!state.hired?'Em cần được tuyển dụng trước.':daily.today.tasks.photo==='copied'?'Đã photo đủ hai bản. Hãy bàn giao tài liệu.':daily.today.tasks.photo==='done'?'Nhiệm vụ đã bàn giao, không photo thêm.':'Hãy nhận đúng bản gốc từ công chứng viên trước.')+'</p>');return}
 open('Máy photocopy','<p>Yêu cầu: photo 02 bản D001, đủ hai mặt, rõ nét và giữ nguyên bản gốc.</p><button id="copy" class="gold-btn">Thực hiện photocopy</button>');
 bind('copy',()=>{if(advance('photo','received','copied')){close();notify('Đã tạo 02 bản sao. Mang cả bản gốc và bản sao về công chứng viên.')}})
}

function coffeeTask(){
 const st=daily.today.tasks.coffee;
 if(st==='new'){open('Trưởng VPCC · Minh','<p>Em sang quán cà phê mua giúp anh 01 ly cà phê theo phiếu giao việc. Văn phòng chi trả, không sử dụng tiền của em. Mang về bàn anh nhé.</p><button id="acceptCoffee" class="gold-btn">Nhận việc</button>');bind('acceptCoffee',()=>{if(advance('coffee','new','assigned'))coffeeTask()});return}
 if(st==='assigned'){open('Trưởng VPCC · Minh','<p>Đến quán cà phê, nhận đúng 01 ly theo phiếu. Sau đó quay lại văn phòng.</p><button id="goCafe" class="gold-btn">Ra thành phố</button>');bind('goCafe',leaveOffice);return}
 if(st==='picked'){open('Bàn giao cà phê','<p>Em đã nhận 01 ly theo phiếu của văn phòng. Giao cho Trưởng VPCC.</p><button id="giveCoffee" class="gold-btn">Bàn giao cà phê</button>');bind('giveCoffee',()=>{if(advance('coffee','picked','done'))completed('coffee')});return}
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
 if(st==='new'){open('Lưu trữ · Vy','<p>Em mang phong bì H-002 đã niêm kín đến bưu điện, gửi bảo đảm theo phiếu gửi và mang biên nhận về cho chị. Không mở hoặc chụp nội dung thư.</p><button id="acceptMail" class="gold-btn">Nhận việc</button>');bind('acceptMail',()=>{if(advance('mail','new','assigned'))mailTask()});return}
 if(st==='assigned'){open('Gửi thư tại bưu điện','<p>Đang giữ phong bì H-002 niêm kín. Đi bộ đến bưu điện trong khu phố dịch vụ.</p><button id="goPost" class="gold-btn">Ra thành phố</button>');bind('goPost',leaveOffice);return}
 if(st==='sent'){open('Bàn giao biên nhận','<p>Bàn giao biên nhận gửi bảo đảm của phong bì H-002 cho nhân viên lưu trữ.</p><button id="giveMail" class="gold-btn">Bàn giao biên nhận</button>');bind('giveMail',()=>{if(advance('mail','sent','done'))completed('mail')});return}
 repeatOrder('mail','Lưu trữ · Vy',mailTask)
}
function accounting(){
 const st=daily.today.tasks.deliver,es=daily.today.tasks.escort;
 open('Kế toán · Hằng','<p>'+ (escortReady&&es==='assigned'?'Khách đã tới quầy thanh toán. Em bàn giao khách cho chị nhé.':'Chị đang làm việc tại quầy thanh toán.')+'</p>'+(escortReady&&es==='assigned'?'<button id="handCustomer" class="gold-btn">Bàn giao khách · +5 EXP</button>':'')+'<button id="deliverTask" class="gold-btn">'+(st==='new'?'Nhận việc chuyển phiếu':st==='assigned'?'Xem phiếu đang giữ':'Nhận lượt chuyển phiếu mới')+'</button>');
 if(escortReady&&es==='assigned')bind('handCustomer',()=>{if(advance('escort','assigned','done')){escortReady=false;if(scene){scene.customer=null;scene.onArrival=null}completed('escort')}});
 bind('deliverTask',()=>{if(st==='new'){open('Kế toán · Hằng','<p>Em chuyển phiếu giao nhận nội bộ P-003 cho nhân viên lưu trữ Vy. Phiếu giả lập không chứa thông tin riêng của khách hàng.</p><button id="acceptDelivery" class="gold-btn">Nhận phiếu</button>');bind('acceptDelivery',()=>{if(advance('deliver','new','assigned')){close();notify('Đã nhận P-003. Đến bộ phận lưu trữ.')}})}else if(st==='assigned'){open('Kế toán · Hằng','<p>Em đang giữ phiếu P-003. Mang đến bàn lưu trữ Vy.</p><button id="toArchive" class="gold-btn">Đến lưu trữ</button>');bind('toArchive',()=>goStation('archive'))}else repeatOrder('deliver','Kế toán · Hằng',accounting)})
}
function deliveryHandoff(){open('Bàn giao phiếu cho lưu trữ','<p>Giao phiếu giao nhận P-003 do kế toán chuyển cho nhân viên lưu trữ Vy.</p><button id="giveDelivery" class="gold-btn">Bàn giao phiếu P-003</button>');bind('giveDelivery',()=>{if(advance('deliver','assigned','done'))completed('deliver')})}
function reception(){
 const st=daily.today.tasks.escort;
 if(st==='new'){open('Lễ tân · Linh','<p>Khách H-003 đã hoàn tất thủ tục, đang chờ ở sảnh. Em dẫn khách đến quầy kế toán để thanh toán, không tự thu tiền.</p><button id="acceptEscort" class="gold-btn">Nhận việc</button>');bind('acceptEscort',()=>{if(advance('escort','new','assigned'))reception()});return}
 if(st==='assigned'){open('Lễ tân · Linh','<p>Mời khách H-003 đi theo em tới quầy kế toán. Chờ khách đến đúng nơi rồi bàn giao.</p><button id="startEscort" class="gold-btn">Dẫn khách đi</button>');bind('startEscort',escort);return}
 repeatOrder('escort','Lễ tân · Linh',reception)
}
function escort(){
 close();if(!scene){notify('Cần tải được cảnh văn phòng để dẫn khách.');return}
 enterRoom('admin');
 const target=station('sign'),p=scene.nearest(.65,4.75),end=scene.nearest(target.tx+.75,target.tz);
 if(!p||!end){notify('Không tìm được vị trí khách. Thử lại.');return}
 const path=scene.findPath(...p,...end);if(!path.length){notify('Không tìm được đường đi cho khách.');return}
 escortReady=false;let playerArrived=false,customerArrived=false;const finish=()=>{if(playerArrived&&customerArrived){escortReady=true;scene.onArrival=null;dialogueStation=target;accounting()}};
 scene.customer={name:'Khách H-003',look:{artIndex:6,customer:true},x:p[0],z:p[1],angle:Math.PI,path,state:'arriving',onFinish:null,walking:true};
 scene.onArrival=()=>{customerArrived=true;finish()};notify('Đang dẫn khách tới kế toán…');
 if(!scene.go(target.tx,target.tz,()=>{playerArrived=true;finish()})){scene.customer=null;scene.onArrival=null;notify('Đường đi bị chắn. Thử lại.')}
}
function bag(){if(!refreshDaily())return;const t=daily.today.tasks,items=[];if(t.photo==='received'||t.photo==='copied')items.push('01 bản gốc D001');if(t.photo==='copied')items.push('02 bản sao D001 (đủ hai mặt)');if(t.coffee==='picked')items.push('01 ly cà phê của văn phòng');if(t.mail==='assigned')items.push('Phong bì H-002 niêm kín');if(t.mail==='sent')items.push('Biên nhận gửi bảo đảm H-002');if(t.deliver==='assigned')items.push('Phiếu giao nhận P-003');open('Hồ sơ và vật dụng đang giữ','<ul>'+((items.length?items:['Chưa giữ tài liệu hoặc vật dụng']).map(x=>'<li>'+x+'</li>').join(''))+'</ul><p>EXP tích lũy: '+daily.total+' · Ví: '+PNLDaily.money(daily.cash)+'</p>')}
function speak(s){dialogueStation=s;$('areaName').textContent=s.label;if(!refreshDaily())return;if(s.id==='internDesk'){practiceBtn.click();return}
 if(s.id==='ha'||s.id==='tuan'){
   const ha=s.id==='ha';
   open('Công chứng viên · '+s.npc,ha?'<p>Tôi là Hạ. Bàn tập sự của Đoàn Gia Hứa ở cuối dãy bên phải. Em có thể đến đó để xem hồ sơ và nhiệm vụ tập sự.</p><button class="gold-btn" id="guide">Đến bàn tập sự</button>':'<p>Tôi là Tuấn. Máy photocopy ở bên phải lối vào phòng nghiệp vụ. Sau khi sao chụp, em mang bản gốc và bản sao về bàn chị Oanh.</p><button class="gold-btn" id="guide">Đến máy photocopy</button>');
   bind('guide',ha?()=>goStation('internDesk'):goPhoto);return
 }
 if(daily.career.rankId==='INTERN'){openCareerJobMode();return}const current=PNLDaily.activeTask(daily.today),stationTask={notary:'photo',files:'coffee',reception:'escort',sign:'deliver',archive:'mail'}[s.id];if(current&&stationTask!==current.id&&!(s.id==='archive'&&current.id==='deliver')){notify('Nhiệm vụ hiện tại là: '+current.name+'. Hoàn thành hoặc bỏ qua để nhận việc mới.');return}if(s.id==='files')coffeeTask();else if(s.id==='notary')notary();else if(s.id==='reception')reception();else if(s.id==='sign')accounting();else if(s.id==='archive')archiveTask()}
function travel(x,z,cb){close();if(!scene){cb();return}notify('Đang di chuyển…');if(!scene.go(x,z,()=>{notify('');cb()})){notify('Không tìm được đường. Hãy chọn lại vị trí.')}} 
function enterRoom(next){
 if(!scene||next===room)return;
 if(!details.hidden)toggle.click();close();scene.stop();scene.customer=null;scene.onArrival=null;escortReady=false;
 room=next;buildOffice();scene.world=null;scene.camReady=false;
 Object.assign(scene.player,{x:0,z:4.6,angle:Math.PI});
 $('areaName').textContent=ROOMS[room];notify('');
 document.querySelectorAll('[data-room]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.room===room)));
 scene.updateLabels()
}
function goStation(id){
 const s=station(id);if(!s)return;
 enterRoom(s.room);
 if(scene?.workRole===STATIONS.indexOf(s)){close();scene.go(s.x,s.z,openCareerJobMode);return}
 travel(s.tx,s.tz,()=>speak(s))
}
function goPhoto(){enterRoom("work");travel(3.15,3.3,()=>{dialogueStation={x:3.15,z:4.57,id:'photo'};$('areaName').textContent='Máy photocopy';if(!refreshDaily())return;const msg=PNLDaily.blocked(daily,'work',1);if(msg){open('Ngoài giờ hành chính','<p>'+msg+'</p>');return}photocopy()})}
$('game').hidden=false;PNLDaily.position(profile.characterId,'notary');render();
 const nav=document.querySelector('.nv-actions');const back=nav.querySelector('a');back.href='phong-thuc-hanh.html?from=office&v=city15';back.onclick=e=>{e.preventDefault();leaveOffice()};
 for(const [id,name,station] of [['dailyArchive','Lưu trữ','archive'],['dailyAccounting','Kế toán','sign']]){const b=document.createElement('button');b.id=id;b.textContent=name;b.onclick=()=>goStation(station);nav.append(b)}
 const practiceBtn=document.createElement('button');practiceBtn.textContent='Hồ sơ & tập sự';nav.append(practiceBtn);
 practiceBtn.onclick=()=>{if(!refreshDaily())return;if(daily.career.rankId==='INTERN'){openCareerJobMode();return}open('Bàn nghiệp vụ','<div id="practicePanel"></div>');PNLPractice.mount($('practicePanel'),profile.characterId,'notary',render,profile)};
 const clockHost=document.createElement('div');document.querySelector('.player-info').append(clockHost);scheduleRefresh=PNLSchedule.mount(clockHost,profile.characterId,()=> 'office',render);
 const quest=document.querySelector('.quest-hud'),questHead=quest.querySelector('.quest-header'),details=$('questDetails'),toggle=document.createElement('button');toggle.type='button';toggle.textContent='▾';toggle.setAttribute('aria-label','Ẩn/hiện nhiệm vụ');toggle.setAttribute('aria-expanded','true');questHead.append(toggle);toggle.onclick=()=>{details.hidden=!details.hidden;toggle.textContent=details.hidden?'▸':'▾';toggle.setAttribute('aria-expanded',String(!details.hidden))};
 questHead.after($('questSteps'));
 toggle.click();
 questHead.style.cursor='pointer';
 questHead.addEventListener('click',e=>{if(e.target!==toggle)toggle.click()});
 const top=document.querySelector('.player-info');const bagLink=document.createElement('button');bagLink.className='pnl-hud-link';bagLink.textContent='Hồ sơ đang giữ';bagLink.onclick=bag;top.append(bagLink);

 const style=document.createElement('style');style.textContent='.nv-task-btn{font:inherit;text-align:left;background:transparent;color:#e4ebe5;border:0;padding:3px 1px;width:100%;cursor:pointer}.nv-task-btn:hover{text-decoration:underline;color:#f4d79d}.quest-hud{max-height:55vh}.quest-steps{margin:7px 0}.nv-actions{flex-wrap:wrap}';document.head.append(style);
try{scene=new OfficeScene($('scene'),$('worldLabels'));scene.look={artIndex:profile.artIndex};if(typeof PNLWardrobe!=='undefined'){PNLWardrobe.compose(profile.characterId,profile.artIndex).then(src=>{const image=new Image();image.onload=()=>{scene.look.customImage=image;scene.look.customKey=profile.characterId;ILLUSTRATED_CACHE.clear();renderAvatar($('hudPortrait'),scene.look,0,true)};image.src=src}).catch(()=>{})}scene.onNPC=s=>goStation(s.id);scene.onBlocked=()=>notify('Vị trí bị chắn. Hãy chọn hành lang.');scene.onMove=()=>{$('areaName').textContent=scene.area()};scene.toggleView();scene.playerLabel.textContent=profile.nickname;nav.hidden=true;
 const label=document.createElement('button');label.className='nv-copy';label.textContent='Máy photocopy';label.setAttribute('aria-label','Đi đến máy photocopy');label.onclick=goPhoto;$('worldLabels').append(label);
 const rooms=document.createElement('nav');rooms.id='rooms';rooms.setAttribute('aria-label','Các phòng trong văn phòng');
 for(const [id,name] of Object.entries(ROOMS)){
   const b=document.createElement('button');b.dataset.room=id;b.textContent=name;
   b.setAttribute('aria-pressed',String(id===room));b.onclick=()=>{enterRoom(id);b.blur()};rooms.append(b)
 }
 const door=document.createElement('button');door.textContent='Ra phố';door.onclick=leaveOffice;rooms.append(door);
 $('game').append(rooms);
 style.textContent+=`
 #rooms{position:absolute;bottom:max(14px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);display:flex;gap:4px;padding:5px;background:#102f33f5;border:1px solid #93b4a9;border-radius:14px;z-index:19;white-space:nowrap}
 #rooms button{font-size:13px;font-family:inherit;color:white;background:transparent;border:0;border-radius:9px;padding:10px 15px;cursor:pointer}
 #rooms button[aria-pressed=true]{background:#f4da9c;color:#143b3c;font-weight:700}
 #rooms button:hover{box-shadow:inset 0 0 0 1px #cebb92}
 #rooms button:last-child{color:#f4da9c}
 #game .quest-hud{top:15px;bottom:auto;right:15px;left:auto}
 #game .quest-hud:has(#questDetails[hidden]){width:210px}
 #game #questSteps{display:block;padding:0 10px;list-style:none;font-size:12px;line-height:1.3}
 #game #questSteps:empty{display:none}
 #game .rpg-camera{top:auto;bottom:18px}
 #game [data-npc=internDesk] .talk-call{display:none}
 #game [data-npc=internDesk]{background:#174f51;color:#fff}
 #game [data-npc=internDesk] b,#game [data-npc=internDesk] span{color:#ffebbb!important}
 @media(max-width:950px){
 #game .quest-hud,#game .quest-hud:has(#questDetails[hidden]){top:auto;bottom:75px;left:9px;right:9px;width:auto}
 #game .rpg-camera{top:138px;bottom:auto}
 #game .npc-label b{font-size:clamp(7px,1.86vw,10px);letter-spacing:0}
 #game .npc-label span{font-size:clamp(8px,2.25vw,11px)!important}
 #game .npc-label{min-width:0;padding:3px}
 #game .nv-copy{font-size:10px;padding:4px}
 }
 .in-conversation #rooms{display:none}
 @media(max-width:720px){#rooms{max-width:99%;gap:1px;padding:3px}#rooms button{padding:10px 1.6vw;font-size:clamp(10px,2.8vw,13px)}}
 `;
 $('areaName').textContent=ROOMS[room];
 const prev=scene.updateLabels.bind(scene);scene.updateLabels=()=>{
   prev();const p=scene.project([scene.width<600&&scene.overview?4.35:3.15,1.35,4.57]);
   label.style.transform='translate('+p.x+'px,'+p.y+'px) translate(-50%,-100%)';
   label.hidden=room!=='work'||!!scene.dialogueFocus||p.x<0||p.x>scene.width||p.y<35||p.y>scene.height-55
 };
 if(daily.career.rankId==='INTERN'){enterRoom('work');scene.setDesk(STATIONS.indexOf(station('internDesk')))}
 scene.updateLabels();
 artReady.then(()=>{scene.world=null;renderAvatar($('hudPortrait'),scene.look,0,true)}).catch(()=>notify('Không tải được tạo hình. Vẫn có thể làm nhiệm vụ.'));
}catch(e){console.error(e);nav.hidden=false;notify('Không tải được cảnh 3D. Có thể dùng nút điều hướng phía dưới để thử nhiệm vụ.')}
bind('managerBtn',()=>goStation('files'));bind('notaryBtn',()=>goStation('notary'));bind('receptionBtn',()=>goStation('reception'));bind('photoBtn',goPhoto);bind('bagBtn',bag);
bind('rotateLeft',()=>scene?.rotate(-.13));bind('rotateRight',()=>scene?.rotate(.13));bind('zoomOut',()=>scene?.setZoom(-.1));bind('zoomIn',()=>scene?.setZoom(.1));bind('viewBtn',()=>scene?.toggleView());
document.addEventListener('keydown',e=>{if(e.key==='Escape'){close();return}if(modalOpen||['INPUT','SELECT','BUTTON'].includes(document.activeElement?.tagName))return;let k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){scene?.keys.add(k);e.preventDefault()}if(k==='e'&&scene){let nearest=STATIONS.find(s=>scene.nearNPC(s));if(nearest)speak(nearest)}});
document.addEventListener('keyup',e=>scene?.keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>scene?.keys.clear());window.addEventListener('storage',e=>{if(e.key===key||e.key==='pnl.nvvp.daily.v1.'+profile.characterId)notify('Tiến độ đã thay đổi ở tab khác. Hãy tải lại trước khi tiếp tục.')});
if(new URLSearchParams(location.search).get('jobMode')==='notary-intern'){if(daily.career.rankId==='INTERN')openCareerJobMode();else notify('Chưa có thủ tục hoàn tất để mở chế độ việc làm tập sự.')}
})();

