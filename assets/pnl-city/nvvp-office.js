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
try{let raw=PNLSync.storage.getItem(key);state=raw?JSON.parse(raw):blank();if(!valid(state))throw new Error('Invalid state')}catch{showEmpty('Không đọc được tiến độ nhân viên trên thiết bị. Dữ liệu cũ được giữ nguyên; vui lòng liên hệ quản trị.');return}
let ha=null,guests=[];
let daily=null,modalDay='',escortReady=false,scheduleRefresh=null;const exp=()=>daily?.total??(Number(state.bonus)*RULES.bonusExp+Number(state.done));
function refreshDaily(){try{daily=PNLDaily.touch(profile.characterId);return true}catch(e){notify(e.message);return false}}
function advance(id,expected,next){try{daily=PNLDaily.advance(profile.characterId,id,expected,next,modalDay||daily?.day);render();return true}catch(e){notify(e.message);return false}}
function completed(id){const t=PNLDaily.tasks.find(x=>x.id===id),next=PNLDaily.activeTask(daily.today);open('Hoàn thành nhiệm vụ','<p class="correct">'+t.name+' · +5 EXP.</p><p>'+(next?'Nhiệm vụ tiếp theo: <b>'+next.name+'</b>.':'Đã hoàn thành hết lượt nhiệm vụ. Bạn có thể bắt đầu một lượt mới.')+'</p><p>'+daily.completed+' nhiệm vụ hoàn thành · '+daily.total+' EXP · Ví: '+PNLDaily.money(daily.cash)+'</p><button id="finish" class="gold-btn">'+(next?'Nhận nhiệm vụ tiếp theo':'Bắt đầu lượt mới')+'</button>');bind('finish',()=>{close();if(!refreshDaily())return;const task=PNLDaily.activeTask(daily.today)||PNLDaily.restartMission(profile.characterId,daily.day);if(task)taskGo(task.id)})}

function persist(next){try{if(!valid(next))throw Error('invalid');const old=PNLSync.storage.getItem(key);if(old){let existing=JSON.parse(old);if(!valid(existing)||JSON.stringify(existing)!==JSON.stringify(state)){notify('Tiến độ đã thay đổi ở tab khác. Hãy tải lại trang.');return false}}PNLSync.storage.setItem(key,JSON.stringify(next));state=next;render();return true}catch{notify('Không lưu được tiến độ. Vui lòng bật bộ nhớ trình duyệt và thử lại.');return false}}
function notify(msg){$('message').textContent=msg;const error=$('modalFeedback');if(error)error.textContent=msg;const n=$('sceneNotice');if(n){clearTimeout(noticeTimer);n.textContent=msg;n.hidden=!msg;if(msg)noticeTimer=setTimeout(()=>{n.hidden=true},6000)}}
function close(){PNLCinematic.stop();modalOpen=false;$('overlay').hidden=true;$('modalContent').replaceChildren();scene?.keys.clear();scene?.endDialogue();if(scene)$('areaName').textContent=ROOMS[room];dialogueStation=null;$('game').classList.remove('in-conversation')}
function open(title,body){scene?.stop();$('overlay').classList.toggle('scene-dialogue',!!(dialogueStation&&scene));modalDay=daily?.day||'';modalOpen=true;$('overlay').hidden=false;$('modalContent').innerHTML='<header style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px"><h2 id="modalTitle"></h2><button id="closeModal" class="close-btn" aria-label="Đóng">×</button></header>'+body+'<p id="modalFeedback" class="nv-status" role="status"></p>';$('modalTitle').textContent=title;$('closeModal').onclick=close;if(dialogueStation&&scene){scene.beginDialogue(dialogueStation);
 if(Number.isInteger(dialogueStation.artIndex)){
  const portrait=document.createElement('canvas');
  portrait.className='speaker-art';portrait.setAttribute('aria-hidden','true');
  $('modalTitle').before(portrait);renderAvatar(portrait,{artIndex:dialogueStation.artIndex},0,true);
 }
 $('overlay').scrollTop=0;
 $('overlay').classList.add('scene-dialogue');$('game').classList.add('in-conversation')}else{$('overlay').classList.remove('scene-dialogue');$('game').classList.remove('in-conversation')}const accepts={acceptOrder:'photo',acceptCoffee:'coffee',acceptMail:'mail',acceptDelivery:'deliver',acceptEscort:'escort'};for(const [id,task] of Object.entries(accepts)){const b=$(id);if(b){const p=document.createElement('p');p.className='nv-panel-note';p.textContent='Hoàn thành đúng được 5 EXP. Bàn giao trong '+PNLDaily.minutes(task)+' phút thực tế được thêm 5 PN.';const note=b.previousElementSibling;
 if(note?.classList.contains('nv-panel-note')){p.textContent=note.textContent+' · '+p.textContent;note.remove()}
 b.after(p)}}}
function bind(id,fn){$(id).onclick=fn}

function render(){
 if(!refreshDaily())return;
 const intern=daily.career.rankId==='INTERN',mode=daily.careerMode;
 $('hudName').textContent=profile.nickname;document.querySelector('.level-tag').textContent=String(daily.level||1);$('hudRole').textContent=mode.title;$('hudXP').textContent=(state.hired?'Lv '+daily.level+' · ':'')+exp()+' EXP · Đời sống '+daily.lifeExp+' · Ví '+PNLDaily.money(daily.cash);$('xpBar').style.width=Math.max(0,Math.min(100,100*(daily.careerExp-daily.levelStartExp)/(daily.nextLevelExp-daily.levelStartExp)))+'%';
 $('questType').textContent=(intern?'CCV tập sự':'NVVP · '+daily.day)+' · '+PNLDaily.clockText(daily.life.clock);
 const currentCase=intern&&PNLPractice.internCase(daily);
 const mission=intern?null:PNLDaily.activeTask(daily.today);
 $('questTitle').textContent=intern?currentCase.title:mission?mission.name:'Tất cả nhiệm vụ đã hoàn thành';
 $('objective').textContent=intern?(currentCase.id?'Gặp CCV '+station(currentCase.station).npc+' để tiếp tục hồ sơ đang làm.':'Gặp công chứng viên tại phòng nghiệp vụ để xem nhiệm vụ.'):mission?'Một nhiệm vụ tại một thời điểm. Hoàn thành để nhận điểm và mở nhiệm vụ tiếp theo; bỏ qua thì không có điểm.':'Bạn đã xong lượt việc này. Bắt đầu lượt mới bất cứ lúc nào.';
 $('questReward').textContent=intern?(daily.caseExp||PNLPractice.internCases.some(item=>daily.ledger[item.id]?.award)?daily.caseExp+' EXP · '+daily.reputation+' uy tín đã nhận':'Điểm được ghi nhận khi hoàn tất'):mission?'+5 EXP khi hoàn thành · Bỏ qua: 0 điểm':daily.completed+' việc hoàn thành · '+daily.total+' EXP';
 if(intern){$('questSteps').replaceChildren()}
 else if(mission){const li=document.createElement('li'),b=document.createElement('button'),st=daily.today.tasks[mission.id];b.className='nv-task-btn';b.textContent=st==='new'?'Gặp '+station(mission.station).npc+' · '+station(mission.station).label:'↻ '+mission.name+' · Tiếp tục';b.title=mission.giver;b.onclick=()=>taskGo(mission.id);li.append(b);$('questSteps').replaceChildren(li)}else $('questSteps').replaceChildren();
 $('travelBtn').textContent=intern?'Bảng phân công':'Xem nhiệm vụ hiện tại';$('travelBtn').onclick=intern?openCareerJobMode:board;$('message').textContent='';scheduleRefresh?.();
}
function openCareerJobMode(){
 if(ha?.active){ha.arrive();return}
 if(!refreshDaily())return;
 if(daily.career.rankId==='INTERN'){
  open('Bảng phân công','<div id="internChoices"><p>Chọn công chứng viên để đến bàn làm việc.</p></div>');
  PNLPractice.directory($('internChoices'),daily,goStation);
  return
 }
 const mode=daily.careerMode;
 
 open('Việc làm · '+mode.title,'<p>Hồ sơ và nhiệm vụ thuộc chức danh hiện tại. Các bước nghiệp vụ được CCV Oanh hướng dẫn.</p><div id="careerJobWorkspace"></div>');
 PNLPractice.mount($('careerJobWorkspace'),profile.characterId,'notary',()=>{refreshDaily();render()},profile);
}
function taskGo(id){if(!refreshDaily())return;const current=PNLDaily.activeTask(daily.today);if(current&&current.id!==id){notify('Nhiệm vụ hiện tại là: '+current.name+'. Hoàn thành hoặc bỏ qua để nhận việc mới.');return}const st=daily.today.tasks[id];if(st==='done'){goStation(PNLDaily.tasks.find(t=>t.id===id).station);return}const msg=PNLDaily.blocked(daily,'work',1);if(msg){notify(msg);return}
 if(id==='photo'&&st==='received'){goPhoto();return}
 if((id==='coffee'&&st==='assigned')||(id==='mail'&&st==='assigned')){open('Công việc ngoài văn phòng','<p>Đi bộ ra cửa văn phòng, sau đó di chuyển trên bản đồ đến '+(id==='coffee'?'quán cà phê':'bưu điện')+'.</p><button class="gold-btn" id="leaveNow">Ra thành phố</button>');bind('leaveNow',leaveOffice);return}
 if(id==='deliver'&&st==='assigned'){goStation('archive');return}
 goStation(PNLDaily.tasks.find(t=>t.id===id).station);
}
function deadlineText(t){const stage=daily.today.tasks[t.id],timer=daily.today.timing?.[t.id];if(stage==='done')return ' · Đã bàn giao · có thể nhận việc mới';if(stage==='new')return ' · Hạn '+PNLDaily.minutes(t.id)+' phút thực tế từ lúc nhận';if(!timer)return ' · Việc cũ, không tính thưởng';const left=Math.ceil((timer.accepted+PNLDaily.minutes(t.id)*60000-Date.now())/60000);return left>0?' · Còn khoảng '+left+' phút':' · Quá hạn thưởng, vẫn được EXP'}
function board(){if(!refreshDaily())return;if(daily.career.rankId==='INTERN')return openCareerJobMode();const t=PNLDaily.activeTask(daily.today),st=t&&daily.today.tasks[t.id];open(t?'Nhiệm vụ hiện tại':'Đã xong lượt nhiệm vụ','<p>'+(t?t.name+' · '+t.giver+' · '+(st==='new'?'Chưa bắt đầu':'Đang thực hiện'):daily.completed+' việc đã hoàn thành trong ngày.')+'</p><p>Hoàn thành nhiệm vụ được +5 EXP. Bỏ qua nhiệm vụ đang làm sẽ không được điểm.</p>'+(t?'<button class="gold-btn" id="currentMission">'+(st==='new'?'Gặp người phụ trách':'Tiếp tục nhiệm vụ')+'</button> <button class="gold-btn" id="skipMission">Bỏ qua · nhận nhiệm vụ mới</button>':'<button class="gold-btn" id="newRound">Bắt đầu lượt mới</button>')+'<p>Level '+daily.level+' · '+daily.careerExp+' EXP · Ví '+PNLDaily.money(daily.cash)+'</p>');if(t){bind('currentMission',()=>taskGo(t.id));bind('skipMission',()=>{try{daily=PNLDaily.skipTask(profile.characterId,t.id,daily.day);render();board()}catch(e){notify(e.message)}})}else bind('newRound',()=>{try{const next=PNLDaily.restartMission(profile.characterId,daily.day);refreshDaily();render();close();taskGo(next.id)}catch(e){notify(e.message)}})}
function leaveOffice(){close();const exit=()=>{PNLDaily.position(profile.characterId,'notary');PNLSync.go('phong-thuc-hanh.html?from=office&v=city17')};exit()}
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
 if(daily.today.tasks.photo==='new'){open('Công chứng viên · Oanh','<p>Em photo giúp chị 02 bản của giấy tờ định danh khách H-001, hai mặt đều rõ. Sau đó mang bản gốc và hai bản sao về bàn chị.</p><p class="nv-panel-note">Mã nhiệm vụ NVVP-N01-001</p><button id="acceptOrder" class="gold-btn">Nhận nhiệm vụ</button>');bind('acceptOrder',()=>{if(advance('photo','new','assigned'))notary()});return}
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
function escortOrder(){
 const st=daily.today.tasks.escort;
 if(st==='new'){open('Công chứng viên · Hạ','<p>Khách H-003 đã hoàn tất thủ tục, đang chờ ở sảnh. Em dẫn khách đến quầy kế toán để thanh toán, không tự thu tiền.</p><button id="acceptEscort" class="gold-btn">Nhận việc</button>');bind('acceptEscort',()=>{if(advance('escort','new','assigned'))escortOrder()});return}
 if(st==='assigned'){open('Công chứng viên · Hạ','<p>Mời khách H-003 đi theo em tới quầy kế toán. Chờ khách đến đúng nơi rồi bàn giao.</p><button id="startEscort" class="gold-btn">Dẫn khách đi</button>');bind('startEscort',escort);return}
 repeatOrder('escort','Công chứng viên · Hạ',escortOrder)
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
function bag(){if(!refreshDaily())return;if(daily.career.rankId==='INTERN')return openCareerJobMode();const t=daily.today.tasks,items=[];if(t.photo==='received'||t.photo==='copied')items.push('01 bản gốc D001');if(t.photo==='copied')items.push('02 bản sao D001 (đủ hai mặt)');if(t.coffee==='picked')items.push('01 ly cà phê của văn phòng');if(t.mail==='assigned')items.push('Phong bì H-002 niêm kín');if(t.mail==='sent')items.push('Biên nhận gửi bảo đảm H-002');if(t.deliver==='assigned')items.push('Phiếu giao nhận P-003');open('Hồ sơ và vật dụng đang giữ','<ul>'+((items.length?items:['Chưa giữ tài liệu hoặc vật dụng']).map(x=>'<li>'+x+'</li>').join(''))+'</ul><p>EXP tích lũy: '+daily.total+' · Ví: '+PNLDaily.money(daily.cash)+'</p>')}
function welcome(){
 const name=profile.nickname.trim();
 return (name?'Xin chào '+name+'!':'Xin chào!')+' Chào mừng bạn đến Văn phòng công chứng Phúc Nguyên.'
}
function speak(s){
 if(ha?.active&&s.room!==room)return;
 if(ha?.active&&s.id!=='reception'){
  if(ha.target===s.id)ha.arrive();
  else notify('Hồ sơ '+ha.number+' · '+direction(ha.target));
  return
 }
 dialogueStation=s;$('areaName').textContent=s.label;
 // Reception is greeting-only, including during an active office assignment.
 if(s.id==='reception'){
  if(scene)scene.player.angle=Math.atan2(s.x-scene.player.x,s.z-scene.player.z);
  open('Lễ tân · Linh','<p id="linhGreeting"></p>');
  $('linhGreeting').textContent=welcome();
  return
 }
 if(!refreshDaily())return;
 if(daily.career.rankId==='INTERN'){
  if(scene)scene.player.angle=Math.atan2(s.x-scene.player.x,s.z-scene.player.z);
  const isCCV=['notary','ha','tuan'].includes(s.id);
  open((isCCV?'CCV ':s.label+' · ')+s.npc,'<div id="internChoices"></div>');
  const host=$('internChoices');
  if(isCCV){
   PNLPractice.casePicker(host,daily,s.id,ha.start);
  }else{
   const current=PNLPractice.internCase(daily);
   const hints={
    files:'Mỗi công chứng viên phụ trách một nhóm việc. Em chọn người hướng dẫn để gặp trực tiếp nhé.',
    sign:'Chị nhận thanh toán và giao biên lai sau khi công chứng viên ký lời chứng.',
    archive:'Chị kiểm đếm bản lưu và tài liệu kèm theo sau khi khách nhận kết quả.'
   };
   const line=document.createElement('p');
   line.textContent=hints[s.id]||'Em chọn công chứng viên để nhận việc nhé.';
   host.append(line);
   const step=current.step;
   const payment=current.number>='03'?19:18;
   if(current.id&&current.station!=='ha'&&((s.id==='sign'&&step>=payment&&step<=payment+3)||(s.id==='archive'&&step>=payment+4&&step<=24))){
    const resume=document.createElement('button');
    resume.className='gold-btn';resume.textContent='Tiếp tục Hồ sơ '+current.number+' · Bước '+step+'/'+current.totalSteps;
    resume.onclick=()=>PNLSync.go('ccv-tap-su-01/index.html?v=vpcc26&case='+current.number);
    host.append(resume)
   }
   PNLPractice.directory(host,daily,goStation)
  }
  return
 }
 if(s.id==='internDesk'){practiceBtn.click();return}
 if(s.id==='ha'&&daily.career.rankId==='NVVP'&&PNLDaily.activeTask(daily.today)?.id==='escort')return escortOrder();
 if(s.id==='ha'||s.id==='tuan'){
   const ha=s.id==='ha';
   open('Công chứng viên · '+s.npc,ha?'<p>Tôi là Hạ. Bàn tập sự của Đoàn Gia Hứa ở cuối dãy bên phải. Em có thể đến đó để xem hồ sơ và nhiệm vụ tập sự.</p><button class="gold-btn" id="guide">Đến bàn tập sự</button>':'<p>Tôi là Tuấn. Máy photocopy ở bên phải lối vào phòng nghiệp vụ. Sau khi sao chụp, em mang bản gốc và bản sao về bàn chị Oanh.</p><button class="gold-btn" id="guide">Đến máy photocopy</button>');
   bind('guide',ha?()=>goStation('internDesk'):goPhoto);return
 }
 const current=PNLDaily.activeTask(daily.today),stationTask={notary:'photo',files:'coffee',sign:'deliver',archive:'mail'}[s.id];if(current&&stationTask!==current.id&&!(s.id==='archive'&&current.id==='deliver')){notify('Nhiệm vụ hiện tại là: '+current.name+'. Hoàn thành hoặc bỏ qua để nhận việc mới.');return}if(s.id==='files')coffeeTask();else if(s.id==='notary')notary();else if(s.id==='sign')accounting();else if(s.id==='archive')archiveTask()}
function travel(x,z,cb){close();if(!scene){cb();return}notify('Đang di chuyển…');if(!scene.go(x,z,()=>{notify('');cb()})){notify('Không tìm được đường. Hãy chọn lại vị trí.')}} 
function enterRoom(next){
 if(!scene||next===room)return;
 if(!details.hidden)toggle.click();close();scene.stop();scene.customer=null;scene.onArrival=null;escortReady=false;
 ha?.leave();room=next;scene.pan=0;scene.zoom=1;scene.overview=true;$('viewBtn').textContent='Gần';buildOffice();scene.world=null;scene.camReady=false;
 Object.assign(scene.player,{x:0,z:4.6,angle:Math.PI});
 $('areaName').textContent=ROOMS[room];notify('');
 document.querySelectorAll('[data-room]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.room===room)));
 updateGuests();scene.updateLabels();ha?.draw()
}
function goStation(id){
 const s=station(id);if(!s)return;
 enterRoom(s.room);
 if(ha?.active){ha.leave();travel(...approach(id),()=>speak(s));return}
 if(scene?.workRole===STATIONS.indexOf(s)){close();scene.go(s.x,s.z,openCareerJobMode);return}
 // Approach beside the speaker so the player's head stays clear of the portrait.
 const offset=s.id==='internDesk'?0:(s.x>0?-1:1)*112/officePlan[s.room].step;
 travel(s.tx+offset,s.tz,()=>speak(s))
}
function goPhoto(){if(!refreshDaily())return;if(daily.career.rankId==='INTERN'){
 if(ha?.target!=='photo')return notify(ha?.active?direction(ha.target):'Máy photocopy · Nhận việc tại bàn CCV Hạ.');
 ha.leave();travel(...approach('photo'),()=>{scene.usedCopier=true;ha.arrive()});return
}enterRoom("work");travel(7.1,2.55,()=>{dialogueStation={x:8.0,z:1.15,id:'photo'};$('areaName').textContent='Máy photocopy';if(!refreshDaily())return;const msg=PNLDaily.blocked(daily,'work',1);if(msg){open('Ngoài giờ hành chính','<p>'+msg+'</p>');return}photocopy()})}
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
function drawPerson(ctx,art,back,x,y,size,dir,stride,clip){
 const rig=PNLFigure.prepare(art);
 if(!rig)return;
 const k=size/rig.height;
 ctx.save();
 if(clip){ctx.beginPath();ctx.rect(x-110,0,220,y-99);ctx.clip()}
 else{ctx.fillStyle='#34281732';ctx.beginPath();ctx.ellipse(x,y,40,10,0,0,Math.PI*2);ctx.fill()}
 ctx.translate(x-112*k,y-rig.foot*k);ctx.scale(k,k);
 PNLFigure.paint(ctx,rig,PNLFigure.prepare(back),dir,stride);
 ctx.restore()
}
// Accumulate each walk in floor coordinates. Zoom and time spent standing
// still must never move a foot or carry a stride across a doorway.
function drawWalker(ctx,actor,views,front,x,y,height,walking,clip=false){
 const dx=x-(actor.footX??x),dy=y-(actor.footY??y),travel=Math.hypot(dx,dy);
 const moving=walking&&!clip&&actor.floor===room&&travel>0;
 actor.phase=moving?(actor.phase||0)+travel/(height*.25):0;
 actor.footX=x;actor.footY=y;actor.floor=room;
 const ux=moving?dx/travel:Math.sin(actor.angle),uy=moving?dy/travel:Math.cos(actor.angle);
 const dir=clip?'front':PNLFigure.direction(ux,uy);
 const stride=moving?PNLFigure.phase(actor.phase,Infinity,ux,uy,.25):null;
 drawPerson(ctx,views?.[dir]||front,views?.back,x,y,height,dir,stride,clip)
}
// Same wardrobe and turn sheets as the trainee and the Tuấn/Oanh dossiers.
// Bind a complete set at once so turning never changes a visitor's outfit.
const guestModels={
 Linh:[0,'cream-skirt',0],Lan:[4,'pn-peach',0],Hoa:[0,'cream-skirt',1],
 Hoàng:[3,'hoc-so-mi',0],Hương:[2,'smart-green',1],
 An:[3,'autumn-cardigan',1],Bình:[5,'navy-suit',0]
};
const guestImages=new Map();
function guestModel(name){
 if(guestImages.has(name))return guestImages.get(name);
 const [face,outfit,hair]=guestModels[name];
 const args=[profile.characterId,face,PNLWardrobe.byId(outfit),hair];
 const model={loading:true};
 guestImages.set(name,model);
 const timeout=setTimeout(()=>{model.loading=false;guestImages.delete(name)},3000);
 Promise.all([PNLWardrobe.compose(...args),PNLWardrobe.directions(...args)])
 .then(async([url,turns])=>{
  const front=new Image();front.src=url;await front.decode();
  if(!turns||!model.loading)return;
  const views={front,...turns};
  if(Object.values(views).every(img=>PNLFigure.prepare(img)))model.views=views
 }).catch(()=>guestImages.delete(name)).finally(()=>{clearTimeout(timeout);model.loading=false});
 return model
}
// Walkable, connected office. Coordinates remain in the same units used by
// case handlers and the route planner. Only the camera and artwork change.
const roomsArt={},doors={
 lobby:[['work',-5,-1.95,350,315],['admin',5,-1.95,1320,315],['street',0,5.06,836,866]],
 work:[['lobby',7.93,-1.4,1595,336]],
 admin:[['lobby',-7.9,-.9,78,345]]
};
const officePlan={
 lobby:{step:96,base:598,edge:396},work:{step:91.6,base:632,edge:448},admin:{step:83.7,base:615,edge:423}
};
function officeArt(key){
 if(!roomsArt[key]){const img=new Image();img.src='assets/pnl-city/office-'+key+'.webp';roomsArt[key]=img}
 return roomsArt[key]
}
const mini=(x,a,b)=>Math.min(b,Math.max(a,x));
// Keep guidance and physical interactions on the same room graph.
const machine={id:'photo',room:'work',x:8,z:1.15};
const point=id=>id==='photo'?machine:station(id);
function approach(id){
 const s=point(id);
 if(id==='photo')return [7.1,2.55];
 if(id==='internDesk')return [5.85,-.1];
 return [s.tx+(s.x>0?-1:1)*112/officePlan[s.room].step,s.tz]
}
function near(id){
 if(!scene||room!==point(id).room||scene.path.length||scene.keys.size||modalOpen)return false;
 const p=scene.player,[x,z]=approach(id);
 return Math.hypot(p.x-x,p.z-z)<.85||(id!=='photo'&&Math.hypot(p.x-point(id).tx,p.z-point(id).tz)<1.06)
}
function direction(id){
 const s=point(id);
 if(s.room!==room)return 'Đi tới '+ROOMS[room==='lobby'?s.room:'lobby'];
 return 'Đến '+(id==='photo'?'máy photocopy':id==='internDesk'?'bàn tập sự':'bàn '+s.npc)
}
function walkTo(id){
 const dest=point(id).room;
 if(room!==dest)return walkDoor(doors[room].find(d=>d[0]===(room==='lobby'?dest:'lobby')));
 if(id==='photo')goPhoto();else goStation(id)
}
function updateGuests(){
 const n=ha?.n,num=ha?.number;
 let names=[],at=ha?.target;
 if(n===1||n===2){
  const cast={'13':['Lan','Hoa'],'14':['Hoàng'],'15':['Lan'],'16':['Hương'],'17':['An','Bình']}[num];
  if(cast){cast.forEach(guestModel);if(num!=='16')guestModel('Linh')}
 }
 if(num==='13'&&n>=3&&n<=15){
  names=n<8?['Lan']:['Lan','Hoa'];
  if(n>=9&&n<=12)at='internDesk'
 }
 if(num==='14'&&n>=3&&n<=17)names=['Hoàng'];
 if(num==='15'&&n>=3&&n<=17){names=['Lan'];if(n===7||n===8)at='internDesk'}
 if(num==='16'&&n>=3&&n<=9)names=['Hương'];
 if(num==='17'&&n>=3&&n<=22)names=['An','Bình'];
 if(names.length&&point(at).room!==room){
  if(at==='sign'&&room!=='admin')at='follow';
  else names=[]
 }
 if(n===3&&at==='internDesk'&&names.length)names.push('Linh');
 const previous=guests;
 guests=names.map((name,i)=>{
  const old=previous.find(g=>g.name===name&&g.room===room);
  if(old?.at===at)return old;
  const tag=old?.tag||document.createElement('span');
  tag.className='ha-guest';tag.textContent=name;if(!old)$('worldLabels').append(tag);
  const lane=at==='archive'?1:-1;
  const lead=names.includes('Linh')?(name==='Linh'?0:i+1):i;
  const x=old?.x??lane*(lead-(names.length-1)/2)*1.45,z=old?.z??4.88;
  const dest=at==='follow'?[scene.player.x,scene.player.z]:[point(at).x,1.48];
  const tx=name==='Linh'?7:mini(dest[0]+lane*(1.36+i*1.39),-6.8,7.76),tz=dest[1]+(at==='follow'?.38:0);
  const path=scene.findPath(x,z,...scene.nearest(tx,tz));
  // Let the person in front step off first without changing walking speed.
  const order=old&&tx<x?names.length-1-i:lead;
  return {...old,room,at,name,tag,x,z,path,delay:order*.09,model:guestModel(name),walking:!!path.length,angle:old?.angle??Math.PI,
    look:{artIndex:name==='Linh'?0:['An','Hoàng'].includes(name)?7:name==='Bình'?5:name==='Hoa'?0:6}}
 });
 for(const g of previous)if(!guests.some(a=>a.tag===g.tag))g.tag.remove()
}
function facing(from,to){
 return Math.atan2((to.x-from.x)*scene.plan.step,(to.z-from.z)*56)
}
function tickGuests(dt){
 const waiting=guests.some(g=>g.walking);
 for(const [i,g] of guests.entries()){
  if(g.model.loading)continue;
  if(g.delay>0){g.delay-=dt;continue}
  const p=scene.player;
  // Trail the person ahead, even when the player reverses mid-walk.
  // Keep a small gap and use the same obstacle-aware paths as the player.
  if(g.at==='follow'){
   const lead=guests[i-1]||p,gap=Math.hypot(lead.x-g.x,lead.z-g.z);
   const end=g.path.at(-1);
   if(gap<1.48)g.path.length=0;
   else if(end?Math.hypot(lead.x-end[0],lead.z-end[1])>.46:gap>1.94){
    g.path=scene.findPath(g.x,g.z,lead.x,lead.z)
   }
  }
  const t=g.path[0];g.walking=!!t;
  if(!t){
   const target=g.at==='follow'||g.at==='internDesk'?p:point(g.at);
   g.angle=facing(g,target);continue
  }
  const dx=t[0]-g.x,dz=t[1]-g.z,length=Math.hypot(dx,dz),k=Math.min(1,dt*5.3/(length||1));
  g.x+=dx*k;g.z+=dz*k;g.angle=Math.atan2(dx,dz);
  if(k===1){g.x=t[0];g.z=t[1];g.path.shift()}
 }
 if(waiting&&!guests.some(g=>g.walking)&&ha.focused){
  if(ha.target==='internDesk')scene.player.angle=facing(scene.player,guests[0]);
  ha.draw()
 }
}
function focusHa(id){
 scene.haFocus=id?point(id):null;
 $('game').classList.toggle('ha-interaction',!!id);
 updateGuests();
 if(id){
  const target=id==='internDesk'&&guests.length?guests[0]:point(id);
  scene.player.angle=facing(scene.player,target)
 }
}
function crossDoor(dest){
 if(dest==='street'){leaveOffice();return}
 const before=room;enterRoom(dest);scene.player.angle=0;
 if(dest==='lobby')Object.assign(scene.player,{x:before==='work'?-5:5,z:.4,angle:0});
 scene.keys.clear();scene.camReady=false;
 scene.canvas.animate?.([{opacity:.3},{opacity:1}],{duration:240})
}
function walkDoor(d){
 ha?.leave();
 if(d[0]==='street'){leaveOffice();return}
 if(modalOpen)return;
 scene.keys.clear();
 scene.go(d[1],d[2],()=>crossDoor(d[0]))
}
class Suite extends OfficeScene{
 constructor(canvas,labels){
  super(canvas,labels);
  this.gates=[];
  Object.assign(this.player,{x:0,z:3.6,angle:Math.PI});
  for(const [key,group] of Object.entries(doors))for(const d of group){
   const b=document.createElement('button');
   b.type='button';b.className='office-door';b.textContent=d[0]==='street'?'↓ Ra thành phố':ROOMS[d[0]];
   b.onclick=()=>{b.blur();walkDoor(d)};labels.append(b);this.gates.push({key,d,b})
  }
  this.canvas.addEventListener('pointerdown',e=>{
   if(this.dialogueFocus||modalOpen||e.button!==0)return;
   ha?.leave();
   const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left-this.ox)/this.units,y=(e.clientY-r.top-this.oy)/this.units;
   const d=doors[room].find(v=>Math.abs(v[3]-x)<(room==='lobby'?104:80)&&Math.abs(v[4]-y)<(v[0]==='street'?48:136));
   if(d){e.stopImmediatePropagation();walkDoor(d);return}
   if(room==='work'&&x>1540&&y>530&&y<755){e.stopImmediatePropagation();goPhoto()}
  },true);
  this.zoom=1;this.overview=true;
 }
 get plan(){return officePlan[room]}
 // The illustrated rooms use a fixed oblique projection with a tracking camera.
 project([x,h,z]){
  const k=this.units||1;
  return {x:(this.ox||0)+(836+this.plan.step*x)*k,y:(this.oy||0)+(this.plan.base+56*z-h*98)*k,z:-z}
 }
 floorPoint(x,y){return [((x-this.ox)/this.units-836)/this.plan.step,((y-this.oy)/this.units-this.plan.base)/56]}
 hitNPC(x,y){
  for(const s of STATIONS)if(s.room===room){
   const p=this.project([s.x,0,s.z]);
   if(Math.abs(x-p.x)<(room==='lobby'?230:134)*this.units&&y>p.y-168*this.units&&y<p.y+113*this.units)return s
  }
  return null
 }
 walkable(x,z){
  if(Math.abs(x)>8.06||z>5.18||z< -3.4)return false;
  if(room==='lobby')return Math.abs(x)<7.3&& (z>=-.42||(Math.abs(x)>3.55&&Math.abs(x)<6.45&&z>=-2.22));
  if(room==='admin')return z>=-.62||(x< -6.87&&z>=-1.13);
  if(x>7.38&&z>=-.3&&z<2.6)return false;
  return z>=-.34||(x>7.05&&z>=-1.55)||(x>3.53&&x<4.22)||(x>3.5&&z< -2.37)
 }
 toggleView(){this.overview=!this.overview;this.zoom=this.overview?1:1.38;$('viewBtn').textContent=this.overview?'Gần':'Toàn cảnh'}
 setZoom(delta){this.zoom=mini(this.zoom+delta,1,2);this.overview=this.zoom===1;$('viewBtn').textContent=this.overview?'Gần':'Toàn cảnh'}
 rotate(delta){this.pan=mini((this.pan||0)+Math.sign(delta)*300,-800,800)}
 beginDialogue(s){this.dialogueFocus=s;this.stop()}
 endDialogue(){this.dialogueFocus=null}
 resize(){super.resize();this.right=[1,0,0];this.up=[0,0,-1];this.updateCamera(1)}
 updateCamera(dt){
  const p=this.player,t=this.dialogueFocus||this.haFocus;
  const k=t?Math.max(this.width/1672,this.height/941):Math.min(this.width/1672,this.height/941),z=t?1.66:this.zoom;
  const top=this.plan.edge-150,bottom=this.plan.base+56*p.z+32;
  const unit=t?Math.min(k*z,this.height/(bottom-top+(this.haFocus?115:0)),this.haFocus?this.width/630:Infinity,this.width/(Math.abs(p.x-t.x)*this.plan.step+210)):k*z;
  const group=this.haFocus&&guests.length&&guests[0].at===t.id;
  const center=group?(Math.max(p.x,t.x,...guests.map(g=>g.x))+Math.min(p.x,t.x,...guests.map(g=>g.x)))/2:0;
  const focusX=836+this.plan.step*(t?(group?center:(p.x+t.x)/2):p.x*(unit*1672<this.width*1.42?.14:1))+(t?0:this.pan||0);
  const focusY=t?(top+bottom)/2:this.plan.base+56*p.z-120;
  const aimX=unit*1672<this.width?(this.width-unit*1672)/2:mini(this.width/2-unit*focusX,this.width-unit*1672,0);
  const aimY=t?this.height/2-unit*focusY:unit*941<this.height?(this.height-unit*941)/2:mini(this.height*.57-unit*focusY,this.height-unit*941,0);
  const mix=this.camReady&&!t?1-Math.exp(-dt*12):1;
  this.units=(this.units||unit)*(1-mix)+unit*mix;
  this.ox=(this.ox||0)*(1-mix)+aimX*mix;this.oy=(this.oy||0)*(1-mix)+aimY*mix;
  this.scale=100*this.units;this.camReady=true
 }
 updateLabels(){
  super.updateLabels();
  const feet=this.plan.base+56*this.player.z;
  const placed=room==='work'&&this.player.z<-2.3&&this.player.x>4.4?this.plan.edge+102:feet;
  const tag=this.project([this.player.x,(feet-placed+PNLFigure.heightAt(placed)+10)/98,this.player.z]);
  this.playerLabel.style.transform='translate('+tag.x+'px,'+tag.y+'px) translate(-50%,-100%)';

  for(const {el,s} of this.labels){
   if(s.room!==room||el.hidden)continue;
   const pt=this.project([s.x,0,s.z]);
   const y=this.oy+(this.plan.edge+92-PNLFigure.heightAt(this.plan.edge+102))*this.units;
   el.style.transform='translate('+pt.x+'px,'+y+'px) translate(-50%,-100%)';

  }
  for(const g of guests){
   g.tag.hidden=g.model.loading;
   const h=PNLFigure.heightAt(this.plan.base+56*g.z);
   const pos=this.project([g.x,(h+5)/98,g.z]);
   g.tag.style.transform='translate('+pos.x+'px,'+pos.y+'px) translate(-50%,-100%)'
  }
  for(const {key,d,b} of this.gates||[]){
   b.hidden=key!==room||!!this.dialogueFocus;
   if(b.hidden)continue;
   const x=mini(this.ox+this.units*d[3],b.offsetWidth/2+6,this.width-b.offsetWidth/2-6);
   // When a return door is outside the camera, keep its pinned label above the staff.
   const pinned=room!=='lobby'&&Math.abs(x-(this.ox+this.units*d[3]))>1;
   const topOfStaff=this.oy+(this.plan.edge+92-PNLFigure.heightAt(this.plan.edge+102))*this.units;
   const y=mini(pinned?topOfStaff-66:this.oy+this.units*d[4],this.width<720?165:100,this.height-36);
   b.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%)'
  }
 }
 frame(now){
  requestAnimationFrame(this.frame);
  if(document.hidden||now-this.last<25||this.width<5)return;
  const dt=Math.min(.085,(now-(this.last||now))/1000);this.last=now;
  const wasWalking=this.walking;
  this.tick(dt);this.tickCustomer(dt);
  if(ha?.active){
   if(this.keys.size||this.path.length)ha.leave();
   if(guests.length)tickGuests(dt);
   if(wasWalking&&!this.walking&&!ha.focused&&near(ha.target))ha.arrive()
  }
  const besideCopier=room==='work'&&Math.hypot(this.player.x-7.1,this.player.z-2.55)<.75;
  if(!besideCopier)this.usedCopier=false;
  if(!ha?.active&&wasWalking&&!this.walking&&besideCopier&&!modalOpen&&!this.usedCopier&&!this.customer){
   this.usedCopier=true;goPhoto()
  }
  if(this.walking)this.pan=0;
  if(this.keys.size&&!modalOpen){
   const pass=doors[room].find(d=>Math.hypot(this.player.x-d[1],this.player.z-d[2])<.42);
   if(pass){this.stop();crossDoor(pass[0]);return}
  }
  this.updateCamera(dt);
  const c=this.ctx,im=officeArt(room),k=this.units;
  c.setTransform(this.dpr,0,0,this.dpr,0,0);c.fillStyle='#143936';c.fillRect(0,0,this.width,this.height);
  if(!im.naturalWidth){c.fillStyle='white';c.font='16px system-ui';c.fillText(ROOMS[room],32,this.height/2);return}
  if(k*941<this.height-1||k*1672<this.width-1){
   if(this.backdropRoom!==room){
    const bg=document.createElement('canvas');bg.width=64;bg.height=36;
    const ctx=bg.getContext('2d');ctx.filter='blur(3px)';ctx.drawImage(im,-5,-5,74,46);
    this.backdrop=bg;this.backdropRoom=room
   }
   c.save();c.globalAlpha=.48;c.drawImage(this.backdrop,0,0,this.width,this.height);c.restore()
  }
  c.save();c.translate(this.ox,this.oy);c.scale(k,k);c.drawImage(im,0,0,1672,941);
  const p=this.player;
  const behind=room==='work'&&p.z<-2.3&&p.x>4.4;
  const draw=(image,x,y,h,clip=false)=>{
   if(!image?.width)return;
   c.save();
   if(clip){c.beginPath();c.rect(x-100,0,200,this.plan.edge+3);c.clip()}
   else{c.fillStyle='#34281732';c.beginPath();c.ellipse(x,y,42,10,0,0,Math.PI*2);c.fill()}
   const rig=PNLFigure.prepare(image);
   if(rig){const k=h/rig.height;c.drawImage(rig.src,x-112*k,y-rig.foot*k,224*k,400*k)}
   c.restore()
  };
  for(const s of STATIONS)if(s.room===room&&s.id!=='internDesk'){
   draw(ART_IMAGES[s.artIndex],836+this.plan.step*s.x,this.plan.edge+102,PNLFigure.heightAt(this.plan.edge+102),true)
  }
  if(this.goal){c.strokeStyle='#146f63';c.lineWidth=3;c.beginPath();c.ellipse(836+this.plan.step*this.goal[0],this.plan.base+56*this.goal[1],18,8,0,0,Math.PI*2);c.stroke()}
  const actors=[p,...guests];if(this.customer)actors.push(this.customer);
  for(const a of actors.sort((a,b)=>a.z-b.z)){
   const mine=a===p,x=836+this.plan.step*a.x;
   if(a.model?.loading)continue;
   const y=mine&&behind?this.plan.edge+102:this.plan.base+56*a.z;
   const height=PNLFigure.heightAt(y);
   const front=mine?this.look.customImage||ART_IMAGES[this.look.artIndex]:ART_IMAGES[a.look.artIndex];
   if(a===this.customer)draw(front,x,y,height);
   else drawWalker(c,a,mine?this.views:a.model.views,front,x,y,height,mine?this.walking:a.walking,mine&&behind)
  }
  c.restore();this.updateLabels()
 }
}

try{scene=new Suite($('scene'),$('worldLabels'));scene.look={artIndex:profile.artIndex};if(typeof PNLWardrobe!=='undefined'){PNLWardrobe.compose(profile.characterId,profile.artIndex).then(src=>{const image=new Image();image.onload=()=>{scene.look.customImage=image;scene.look.customKey=profile.characterId;ILLUSTRATED_CACHE.clear();renderAvatar($('hudPortrait'),scene.look,0,true)};image.src=src}).catch(()=>{})}scene.onCustomer=()=>{
 if(!scene.customer||modalOpen)return;
 if(escortReady){goStation('sign');return}
 notify('Khách H-003 · Tôi đang theo bạn đến bàn kế toán.')
};
scene.onNPC=s=>goStation(s.id);scene.onBlocked=()=>notify('Vị trí bị chắn. Hãy chọn hành lang.');scene.onMove=()=>{$('areaName').textContent=scene.area()};$('viewBtn').textContent='Gần';
 $('rotateLeft').textContent='‹';$('rotateRight').textContent='›';
 $('rotateLeft').setAttribute('aria-label','Xem bên trái');$('rotateRight').setAttribute('aria-label','Xem bên phải');
 $('scene').setAttribute('aria-label','Văn phòng công chứng Phúc Nguyên. Bấm vào nền để đi, chọn cửa để đổi phòng.');
 PNLWardrobe.directions?.(profile.characterId,profile.artIndex).then(v=>scene.views=v).catch(()=>{});
 scene.playerLabel.textContent=profile.nickname;nav.hidden=true;
 style.textContent+=`
 @media(max-width:720px) and (orientation:portrait){
  body:has(#internChoices){--sheet:min(390px,54dvh)}
 }
 #overlay.scene-dialogue #modalContent #internChoices button.gold-btn{background:#15574d;color:white;border-color:#15574d;justify-content:center}
 #internChoices .internPending{padding:13px 14px 8px;margin:15px 0;background:#f4ecdf;border-radius:12px;color:#3e483c;font:14px/1.4 system-ui}
 #internChoices .internPending strong{font-size:13px;color:#79501c}
 #internChoices .internPending ul{list-style:none;padding:0;margin:6px 0 0}
 #internChoices .internPending li{padding:7px 0;border-top:1px solid #d9cbb6}
 #internChoices .internDirectory{margin-top:12px}
 #internChoices .internDirectory button{display:flex;align-items:center;gap:10px;color:#173e38;background:#fffef9;width:100%;text-align:left;padding:11px 13px;border-radius:10px;border:1px solid #d6c7ab;font:600 14px/1.4 system-ui;margin:7px 0;cursor:pointer}
 #internChoices .internDirectory button:hover{outline:2px solid #b88b43}
 #internChoices .internDirectory button:after{content:'›';margin-left:auto;color:#7c5c26;font-size:20px}
 #game .office-door{position:absolute;pointer-events:auto;left:0;top:0;border:1px solid #f3cb80;border-radius:9px;box-shadow:0 2px 8px #07171360;color:#ffdf97;background:#103a37f5;font:600 14px system-ui;min-height:42px;padding:7px 14px;cursor:pointer;z-index:140}
 #game .office-door:hover{background:#255d50}
 #game .office-door[hidden]{display:none}
 #game .npc-label{min-width:0;max-width:150px;padding:4px 9px}
 #game .npc-label:not(.near) .talk-call{display:none}
 #game #sceneNotice{pointer-events:none}
 #game [data-npc="reception"] :is(b,.talk-call){display:none}
 @media(max-width:720px){
  #game .npc-label:not([data-npc="internDesk"]) :is(b,.talk-call){display:none}
  #game .npc-label:not(.customer-label) span{display:block!important}
 }
 #game .rpg-camera button{font-size:14px}
 #game .area-title{padding:6px 16px;max-height:69px}
 #game .area-title small{display:none}
 #game .area-title>span{font-size:10px}
 #game .player-hud{max-width:235px}
 @media(max-width:950px){
 #game .quest-hud:has(#questDetails[hidden]){top:8px!important;bottom:auto!important;left:auto!important;right:6px!important;width:auto!important;max-width:120px}
 #game .quest-hud:has(#questDetails[hidden]) #questSteps{display:none}
 #game .quest-header{padding:6px;font-size:11px}
 #game .rpg-camera{left:auto!important;right:6px!important;top:56px!important;width:auto;display:flex;flex-direction:row;gap:3px}
 #game .rpg-camera button{width:27px;min-width:0;padding:1px;font-size:13px;height:30px}
 #game .rpg-camera #viewBtn{width:54px;font-size:10px}
 #game .player-hud{max-width:47vw}
 #game #hudPortrait{width:34px;height:52px}
 #game .level-tag{display:none}
 }
 @media(max-height:490px){
 #game .rpg-player{transform:scale(.72);transform-origin:0 0}
 #game .area-title{display:none}
 #game .rpg-camera{top:auto!important;bottom:4px!important}
 #game .office-door{min-height:30px;padding:4px 6px}
 }
 @media(max-width:720px){#game .office-door{font-size:12px;min-height:36px;padding:6px 8px}}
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
 if(daily.career.rankId==='INTERN'){
    ha=PNLHa.mount({id:profile.characterId,name:profile.nickname,notify,close,near,focus:focusHa,
     read:()=>PNLDaily.touch(profile.characterId),refresh:render,roomName:id=>ROOMS[point(id).room],
     direction,walk:walkTo,ready:()=>!guests.some(g=>g.walking)});
    scene.workRole=STATIONS.indexOf(station('internDesk'));
    if(new URLSearchParams(location.search).get('jobMode')==='notary-intern'){enterRoom('work');scene.setDesk(scene.workRole)}
 }
 scene.updateLabels();
 artReady.then(()=>{scene.world=null;renderAvatar($('hudPortrait'),scene.look,0,true)}).catch(()=>notify('Không tải được tạo hình. Vẫn có thể làm nhiệm vụ.'));
}catch(e){console.error(e);nav.hidden=false;notify('Không tải được cảnh 3D. Có thể dùng nút điều hướng phía dưới để thử nhiệm vụ.')}
bind('managerBtn',()=>goStation('files'));bind('notaryBtn',()=>goStation('notary'));bind('receptionBtn',()=>goStation('reception'));bind('photoBtn',goPhoto);bind('bagBtn',bag);
bind('rotateLeft',()=>scene?.rotate(-.13));bind('rotateRight',()=>scene?.rotate(.13));bind('zoomOut',()=>scene?.setZoom(-.1));bind('zoomIn',()=>scene?.setZoom(.1));bind('viewBtn',()=>scene?.toggleView());
document.addEventListener('keydown',e=>{if(e.key==='Escape'){ha?.leave();close();return}if(modalOpen||['INPUT','SELECT','BUTTON'].includes(document.activeElement?.tagName))return;let k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){scene?.keys.add(k);e.preventDefault()}if(k==='e'&&scene){let nearest=STATIONS.find(s=>scene.nearNPC(s));if(nearest)speak(nearest)}});
document.addEventListener('keyup',e=>scene?.keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>scene?.keys.clear());window.addEventListener('storage',e=>{if(e.key===key||e.key==='pnl.nvvp.daily.v1.'+profile.characterId)notify('Tiến độ đã thay đổi ở tab khác. Hãy tải lại trước khi tiếp tục.')});
const selectedHa=ha&&PNLPractice.casesFor('ha').find(x=>x.id===PNLDaily.activeInternCase(daily.ledger));
const meet=new URLSearchParams(location.search).get('meet');
if(meet)history.replaceState(null,'',location.href.replace(/([?&])meet=[^&]*(&|$)/,(_,sep,tail)=>tail?sep:''));
if(selectedHa)ha.start(selectedHa);
else if(['oanh','notary','ha','tuan'].includes(meet)&&daily.career.rankId==='INTERN')goStation(meet==='oanh'?'notary':meet);
else if(scene&&room==='lobby')notify('Linh · '+welcome());
else if(new URLSearchParams(location.search).get('jobMode')==='notary-intern'){if(daily.career.rankId==='INTERN')notify('Gặp CCV Hạ, Oanh hoặc Tuấn tại phòng nghiệp vụ.');else notify('Chưa có thủ tục hoàn tất để mở chế độ việc làm tập sự.')}
})();

