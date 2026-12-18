'use strict';
(() => {
const $=id=>document.getElementById(id), profileKey='pnl.city.profile.v1';
let profile=null,state=null,key='',scene=null,modalOpen=false;
const blank=()=>({version:1,hired:false,score:null,stage:'new',bonus:false,done:false});
const stages=['new','assigned','received','copied','done'];
function showEmpty(msg){$('game').hidden=true;$('noProfile').hidden=false;if(msg)$('emptyMessage').textContent=msg}
try{profile=JSON.parse(localStorage.getItem(profileKey)||'null')}catch{}
if(!profile||typeof profile.characterId!=='string'||!profile.characterId.startsWith('city-')||!Number.isInteger(profile.artIndex)||profile.artIndex<0||profile.artIndex>5||typeof profile.nickname!=='string'||profile.roleId!=='NVVP'){showEmpty();return}
key='pnl.nvvp.v1.'+profile.characterId;
function valid(o){return o&&o.version===1&&typeof o.hired==='boolean'&&typeof o.bonus==='boolean'&&typeof o.done==='boolean'&&stages.includes(o.stage)&&((o.hired&&Number.isInteger(o.score)&&o.score>=3&&o.score<=5&&o.bonus===(o.score===5))||(!o.hired&&o.score===null&&!o.bonus&&o.stage==='new'))&&(o.done===(o.stage==='done'))}
try{let raw=localStorage.getItem(key);state=raw?JSON.parse(raw):blank();if(!valid(state))throw new Error('Invalid state')}catch{showEmpty('Không đọc được tiến độ nhân viên trên thiết bị. Dữ liệu cũ được giữ nguyên; vui lòng liên hệ quản trị.');return}
const exp=()=>Number(state.bonus)*RULES.bonusExp+Number(state.done);
function persist(next){try{if(!valid(next))throw Error('invalid');const old=localStorage.getItem(key);if(old){let existing=JSON.parse(old);if(!valid(existing)||JSON.stringify(existing)!==JSON.stringify(state)){notify('Tiến độ đã thay đổi ở tab khác. Hãy tải lại trang.');return false}}localStorage.setItem(key,JSON.stringify(next));state=next;render();return true}catch{notify('Không lưu được tiến độ. Vui lòng bật bộ nhớ trình duyệt và thử lại.');return false}}
function notify(msg){$('message').textContent=msg;const error=$('modalFeedback');if(error)error.textContent=msg}
function close(){modalOpen=false;$('overlay').hidden=true;$('modalContent').replaceChildren();scene?.keys.clear()}
function open(title,body){scene?.stop();modalOpen=true;$('overlay').hidden=false;$('modalContent').innerHTML='<header style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px"><h2 id="modalTitle"></h2><button id="closeModal" class="close-btn" aria-label="Đóng">×</button></header>'+body+'<p id="modalFeedback" class="nv-status" role="status"></p>';$('modalTitle').textContent=title;$('closeModal').onclick=close}
function bind(id,fn){$(id).onclick=fn}
function render(){
 $('hudName').textContent=profile.nickname;$('hudRole').textContent=state.hired?'Nhân viên văn phòng':'Ứng viên nhân viên văn phòng';$('hudXP').textContent=exp()+' EXP tích lũy';$('xpBar').style.width=Math.min(100,exp())+'%';
 let task=state.hired?{
 new:['Nhận nhiệm vụ đầu tiên','Đến gặp công chứng viên Oanh để nhận công việc.','+1 EXP','Gặp công chứng viên',()=>goStation('notary')],
 assigned:['Nhận giấy tờ','Chọn đúng giấy tờ định danh trong hồ sơ H-001.','+1 EXP','Nhận tài liệu',()=>goStation('notary')],
 received:['Photocopy tài liệu','Di chuyển tới máy photocopy; làm đúng số lượng và hai mặt.','+1 EXP','Đến máy photocopy',goPhoto],
 copied:['Bàn giao tài liệu','Mang bản gốc và 02 bản sao về công chứng viên.','+1 EXP','Bàn giao cho công chứng viên',()=>goStation('notary')],
 done:['Đã hoàn thành ca thử','Bạn đã bàn giao đúng tài liệu. Nhiệm vụ kế tiếp sẽ được mở sau.','Đã nhận +1 EXP','Xem hồ sơ công việc',bag]
 }[state.stage]:['Tuyển dụng nhân viên văn phòng','Gặp Trưởng văn phòng để làm bài kiểm tra đầu vào. Đạt từ 3/5 câu.','5/5: +10 EXP','Gặp Trưởng văn phòng',()=>goStation('files')];
 $('questType').textContent=state.hired?'NVVP-N01-001 · Hỗ trợ hành chính':'NVVP-01 · Tuyển dụng';$('questTitle').textContent=task[0];$('objective').textContent=task[1];$('questReward').textContent=task[2];$('travelBtn').textContent=task[3];$('travelBtn').onclick=task[4];
 const steps=state.hired?['Nhận nhiệm vụ','Nhận đúng bản gốc','Photocopy đủ 02 bản, rõ hai mặt','Bàn giao bản gốc và hai bản sao']:['Gặp Trưởng văn phòng','Làm 5 câu tuyển dụng','Đạt từ 3/5 để bắt đầu ca làm'];
 $('questSteps').replaceChildren(...steps.map((t,i)=>{let li=document.createElement('li');li.textContent=(state.hired&&stages.indexOf(state.stage)>i?'✓ ':'')+t;return li}));$('message').textContent='';
}
function recruitment(){
 if(state.hired){open('Trưởng văn phòng · Minh','<p>Em đã trúng tuyển. Hãy đến bàn công chứng viên Oanh để nhận công việc.</p><button id="managerToCC" class="gold-btn">Đến công chứng viên</button>');bind('managerToCC',()=>{close();goStation('notary')});return}
 open('Trưởng văn phòng · Minh','<p>Điều kiện đầu vào trong mô phỏng: tốt nghiệp đại học luật, từ 23 tuổi. Nhân vật của em đáp ứng điều kiện. Bài kiểm tra có 5 câu, chọn tất cả phương án đúng trong mỗi câu; đạt 3/5 để được nhận. Đúng 5/5 thưởng thêm 10 EXP một lần.</p><button id="startRecruit" class="gold-btn">Bắt đầu bài kiểm tra</button>');
 bind('startRecruit',quiz)
}
function quiz(){
 const body=BANK.map((q,i)=>'<fieldset><legend>Câu '+(i+1)+'</legend><p><b>'+q.prompt+'</b></p><p class="basis">Chọn '+q.options.filter(o=>o[2]).length+' phương án đúng.</p>'+q.options.map(o=>'<label><input type="checkbox" name="'+q.id+'" value="'+o[0]+'"><span>'+o[0].toUpperCase()+'. '+o[1]+'</span></label>').join('')+'</fieldset>').join('');
 open('Bài kiểm tra tuyển dụng',body+'<div class="nv-modal-footer"><button id="submitQuiz" class="gold-btn">Nộp bài</button></div>');
 bind('submitQuiz',()=>{
  const ans={};for(const q of BANK){ans[q.id]=Array.from(document.querySelectorAll('input[name="'+q.id+'"]:checked'),x=>x.value);if(ans[q.id].length!==q.options.filter(o=>o[2]).length){notify('Vui lòng chọn đúng số lượng phương án được yêu cầu ở tất cả các câu.');return}}
  const score=grade(BANK,ans),passed=score>=RULES.passScore;
  if(passed&&!persist({...state,hired:true,score,bonus:score===RULES.bonusScore}))return;
  const review=BANK.map((q,i)=>'<fieldset><legend>Câu '+(i+1)+' · '+(isCorrect(q,ans[q.id])?'Đúng':'Sai')+'</legend>'+q.options.map(o=>'<p class="'+(o[2]?'correct':'wrong')+'">'+(o[2]?'✓ ':'– ')+o[1]+'<br><small>'+o[3]+'</small></p>').join('')+'<p class="basis">'+q.basis+'</p></fieldset>').join('');
  open(passed?'Đã trúng tuyển':'Chưa đạt yêu cầu','<h3>'+score+'/5 câu đúng</h3><p>'+(passed?'Chào mừng em đến VPCC. '+(score===5?'Đã cộng 10 EXP.':''):'Cần đạt từ 3/5. Em có thể làm lại bài kiểm tra.')+'</p><button id="afterQuiz" class="gold-btn">'+(passed?'Bắt đầu ca làm việc':'Làm lại')+'</button><details><summary>Xem giải thích và căn cứ pháp luật</summary>'+review+'</details>');
  bind('afterQuiz',()=>{if(passed){close();goStation('notary')}else quiz()})
 })
}
function notary(){
 if(!state.hired){open('Công chứng viên · Oanh','<p>Em cần làm bài kiểm tra tuyển dụng với Trưởng văn phòng trước khi nhận nhiệm vụ.</p><button id="toManager" class="gold-btn">Gặp Trưởng văn phòng</button>');bind('toManager',()=>{close();goStation('files')});return}
 if(state.stage==='new'){open('Công chứng viên · Oanh','<p>Em photo giúp anh 02 bản của giấy tờ định danh khách H-001, hai mặt đều rõ. Sau đó mang bản gốc và hai bản sao về bàn anh.</p><p class="nv-panel-note">Mã nhiệm vụ: NVVP-N01-001 · Thưởng +1 EXP khi bàn giao đúng.</p><button id="acceptOrder" class="gold-btn">Nhận nhiệm vụ</button>');bind('acceptOrder',()=>{if(persist({...state,stage:'assigned'}))notary()});return}
 if(state.stage==='assigned'){open('Nhận tài liệu từ công chứng viên','<p>Chọn giấy tờ được giao trong hồ sơ H-001.</p><label><input name="doc" type="radio" value="D001"> D001 · Bản gốc giấy tờ định danh khách H-001 (2 mặt)</label><label><input name="doc" type="radio" value="D002"> D002 · Giấy tờ định danh khách H-002 (không thuộc hồ sơ được giao)</label><button id="takeDoc" class="gold-btn">Nhận tài liệu</button>');bind('takeDoc',()=>{if(document.querySelector('input[name=doc]:checked')?.value!=='D001'){notify('Chưa đúng hồ sơ. Chỉ nhận tài liệu H-001 theo yêu cầu.');return}if(persist({...state,stage:'received'})){close();notify('Đã nhận D001. Đi tới máy photocopy.')}});return}
 if(state.stage==='received'){open('Công chứng viên · Oanh','<p>Em đã nhận bản gốc. Hãy photo đúng 02 bản, đủ hai mặt, rõ và không lẫn giấy tờ khách khác.</p><button id="goCopy" class="gold-btn">Đến máy photocopy</button>');bind('goCopy',()=>{close();goPhoto()});return}
 if(state.stage==='copied'){open('Bàn giao lại công chứng viên','<p>Kiểm tra toàn bộ tài liệu trước khi bàn giao.</p><label><input id="returnOriginal" type="checkbox"> Bản gốc D001</label><label><input id="returnCopy1" type="checkbox"> Bản sao D001 số 1 (đủ 2 mặt)</label><label><input id="returnCopy2" type="checkbox"> Bản sao D001 số 2 (đủ 2 mặt)</label><button id="deliver" class="gold-btn">Bàn giao tài liệu</button>');bind('deliver',()=>{if(!['returnOriginal','returnCopy1','returnCopy2'].every(id=>$(id).checked)){notify('Thiếu tài liệu. Cần bàn giao bản gốc và cả hai bản sao.');return}if(persist({...state,stage:'done',done:true})){open('Hoàn thành nhiệm vụ','<p class="correct">Đã nhận đủ 01 bản gốc và 02 bản sao đúng hồ sơ. +1 EXP.</p><p>EXP hiện có: '+exp()+'.</p><p>Em đã hoàn thành nhiệm vụ hỗ trợ đầu tiên. Các nhiệm vụ khác đang được xây dựng.</p><button id="finish" class="gold-btn">Tiếp tục ở văn phòng</button>');bind('finish',close)}});return}
 open('Công chứng viên · Oanh','<p>Cảm ơn em, nhiệm vụ photocopy đã hoàn thành. Không có nhiệm vụ mới trong bản chạy thử.</p>')
}
function photocopy(){
 if(!state.hired||state.stage!=='received'){open('Máy photocopy','<p>'+(!state.hired?'Em cần được tuyển dụng trước.':state.stage==='copied'?'Đã photo đủ hai bản. Hãy bàn giao tài liệu.':state.done?'Nhiệm vụ đã bàn giao, không photo thêm.':'Hãy nhận đúng bản gốc từ công chứng viên trước.')+'</p>');return}
 open('Máy photocopy','<p>Đang giữ: bản gốc D001 · hồ sơ H-001. Chọn thiết lập máy.</p><label for="qty">Số bản sao</label><select id="qty"><option value="">Chọn số lượng</option><option value="1">01 bản</option><option value="2">02 bản</option><option value="3">03 bản</option></select><fieldset><legend>Phạm vi sao chụp</legend><label><input name="faces" value="one" type="radio"> Chỉ mặt trước</label><label><input name="faces" value="both" type="radio"> Cả hai mặt</label></fieldset><label><input id="quality" type="checkbox"> Kiểm tra bản sao đủ mặt, rõ, không cắt xén hoặc lẫn trang.</label><button id="copy" class="gold-btn">Thực hiện photocopy</button>');
 bind('copy',()=>{if($('qty').value!=='2'||document.querySelector('input[name=faces]:checked')?.value!=='both'||!$('quality').checked){notify('Chưa đúng yêu cầu. Cần 02 bản, cả hai mặt, kiểm tra độ rõ và đầy đủ.');return}if(persist({...state,stage:'copied'})){close();notify('Đã tạo 02 bản sao. Mang cả bản gốc và bản sao về công chứng viên.')}})
}
function bag(){let content=state.stage==='received'?'<li>01 bản gốc D001, hồ sơ H-001</li>':state.stage==='copied'?'<li>01 bản gốc D001</li><li>02 bản sao D001 (đủ cả hai mặt)</li>':state.done?'<li>Đã bàn giao đủ tài liệu cho công chứng viên</li>':'<li>Chưa giữ tài liệu</li>';open('Hồ sơ đang giữ','<ul>'+content+'</ul><p class="nv-panel-note">Giấy tờ giả định chỉ dùng để học tập.</p><p>EXP tích lũy: '+exp()+'</p>')}
function speak(s){$('areaName').textContent=s.label;if(s.id==='files')recruitment();else if(s.id==='notary')notary();else if(s.id==='reception')open('Lễ tân · Linh','<p>Chào em. Nếu chưa được tuyển dụng, em hãy gặp Trưởng văn phòng. Các nhiệm vụ do Trưởng văn phòng và công chứng viên giao.</p>');else if(s.id==='sign')open('Kế toán · Hằng','<p>Quầy thanh toán đang làm việc tự động. Em chưa có nhiệm vụ tại đây.</p>');else if(s.id==='archive')open('Lưu trữ · Vy','<p>Hồ sơ lưu trữ được quản lý tự động. Em chưa có nhiệm vụ tại đây.</p>')}
function travel(x,z,cb){close();if(!scene){cb();return}notify('Đang di chuyển…');if(!scene.go(x,z,()=>{notify('');cb()})){notify('Không tìm được đường. Hãy chọn lại vị trí.')}} 
function goStation(id){const s=STATIONS.find(s=>s.id===id);if(s)travel(s.tx,s.tz,()=>speak(s))}
function goPhoto(){travel(3.15,3.3,()=>{$('areaName').textContent='Máy photocopy';photocopy()})}
$('game').hidden=false;render();
try{scene=new OfficeScene($('scene'),$('worldLabels'));scene.look={artIndex:profile.artIndex};scene.onNPC=s=>goStation(s.id);scene.onBlocked=()=>notify('Vị trí bị chắn. Hãy chọn hành lang.');scene.onMove=()=>{$('areaName').textContent=scene.area()};scene.toggleView();
 const label=document.createElement('button');label.className='nv-copy';label.textContent='Máy photocopy';label.setAttribute('aria-label','Đi đến máy photocopy');label.onclick=goPhoto;$('worldLabels').append(label);
 const prev=scene.updateLabels.bind(scene);scene.updateLabels=()=>{prev();const p=scene.project([3.15,1.35,4.57]);label.style.transform='translate('+p.x+'px,'+p.y+'px) translate(-50%,-100%)';label.hidden=p.x<0||p.x>scene.width||p.y<35||p.y>scene.height-55};
 artReady.then(()=>{scene.world=null;renderAvatar($('hudPortrait'),scene.look,0,true)}).catch(()=>notify('Không tải được tạo hình. Vẫn có thể làm nhiệm vụ.'));
}catch(e){console.error(e);notify('Không tải được cảnh 3D. Có thể dùng nút điều hướng phía dưới để thử nhiệm vụ.')}
bind('managerBtn',()=>goStation('files'));bind('notaryBtn',()=>goStation('notary'));bind('receptionBtn',()=>goStation('reception'));bind('photoBtn',goPhoto);bind('bagBtn',bag);
bind('rotateLeft',()=>scene?.rotate(-.13));bind('rotateRight',()=>scene?.rotate(.13));bind('zoomOut',()=>scene?.setZoom(-.1));bind('zoomIn',()=>scene?.setZoom(.1));bind('viewBtn',()=>scene?.toggleView());
document.addEventListener('keydown',e=>{if(e.key==='Escape'){close();return}if(modalOpen||['INPUT','SELECT','BUTTON'].includes(document.activeElement?.tagName))return;let k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){scene?.keys.add(k);e.preventDefault()}if(k==='e'&&scene){let nearest=STATIONS.find(s=>scene.nearNPC(s));if(nearest)speak(nearest)}});
document.addEventListener('keyup',e=>scene?.keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>scene?.keys.clear());window.addEventListener('storage',e=>{if(e.key===key)notify('Tiến độ đã thay đổi ở tab khác. Hãy tải lại trước khi tiếp tục.')});
})();
