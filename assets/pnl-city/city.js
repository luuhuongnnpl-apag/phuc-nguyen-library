'use strict';
// City module only: no mutation of practice scenarios, progress, or PNL access.
const PNCity = (() => {
 const KEY='pnl.city.profile.v1';
 const ASSET='assets/pnl-city/';
 const looks=['An','Minh','Linh','Nam','Hương','Khánh'];
 const ROLE='NVVP'; // Fixed initial career track: office employee. Recruitment approval is not simulated by avatar creation.
 const newId=()=>'city-'+(globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10));

 // Extended map uses the approved image above a small schematic service district.
 const places=[
 {id:'academy',name:'Học viện Tư pháp',x:29,y:17},{id:'justice',name:'Sở Tư pháp H',x:60.5,y:17},{id:'people',name:'UBND tỉnh H',x:84,y:17},
 {id:'notary',name:'VPCC Phúc Nguyên',x:32,y:42},{id:'park',name:'Công viên trung tâm',x:70.5,y:40.5},
 {id:'homes',name:'Khu dân cư',x:18,y:70},{id:'gas',name:'Trạm xăng',x:51.5,y:70.5},{id:'school',name:'Trường học',x:84,y:70},{id:'cafe',name:'Quán cà phê',x:8,y:47}];
 // Two full-resolution district tiles; keep the old center intact.
 const sy=y=>y*48.41/100, dy=y=>48.41+y*51.59/100, n=(x,y)=>[x,sy(y)], q=(x,y)=>[x,dy(y)];
 const nodes={center:n(69.25,51.8),entrance:n(67.7,57.4),parkWest:n(50.4,57.1),junction:n(44.1,56.4),notary:n(33.1,54.4),academyRoad:n(46,40),academyGate:n(47.5,29.5),academy:n(34,31),west:n(19,56.2),cafe:n(8,54.6),homes:n(20,85),south1:n(43.4,69.7),south2:n(41,84),south3:n(43,92),serviceEntry:q(50,14),serviceNorth:q(65.9,14),serviceLane:q(66,51.5),service:q(50,53),shopRoad:q(19,53),shop:q(19,46),supermarket:q(50,45),cinemaRoad:q(83,53),cinema:q(83,46),southService:q(50,91),postRoad:q(15,91),post:q(15,86),pharmacyRoad:q(38,91),pharmacy:q(38,86),libraryRoad:q(70,91),library:q(70,86),gymRoad:q(89,91),gym:q(89,86)};
 const edges=[['center','entrance'],['entrance','parkWest'],['parkWest','junction'],['junction','notary'],['junction','academyRoad'],['academyRoad','academyGate'],['academyGate','academy'],['notary','west'],['west','cafe'],['homes','south2'],['junction','south1'],['south1','south2'],['south2','south3'],['south3','serviceEntry'],['serviceEntry','serviceNorth'],['serviceNorth','serviceLane'],['serviceLane','service'],['serviceLane','cinemaRoad'],['cinemaRoad','cinema'],['service','supermarket'],['service','shopRoad'],['shopRoad','shop'],['service','southService'],['southService','pharmacyRoad'],['pharmacyRoad','pharmacy'],['pharmacyRoad','postRoad'],['postRoad','post'],['southService','libraryRoad'],['libraryRoad','library'],['libraryRoad','gymRoad'],['gymRoad','gym']];
 const links=Object.fromEntries(Object.keys(nodes).map(k=>[k,[]]));edges.forEach(([a,b])=>{links[a].push(b);links[b].push(a)});
 const titles={center:'Giữa công viên',entrance:'Lối vào công viên',parkWest:'Vỉa hè công viên',junction:'Ngã tư trung tâm',notary:'VPCC Phúc Nguyên',academyRoad:'Đường lên Học viện',academyGate:'Cổng Học viện',academy:'Học viện Tư pháp',west:'Vỉa hè phía tây',cafe:'Quán cà phê',homes:'Khu dân cư',south1:'Đường phía nam',south2:'Vỉa hè phía nam',south3:'Cổng phố thương mại',serviceEntry:'Cổng khu mua sắm',serviceNorth:'Đường phía bắc',serviceLane:'Lối vào trung tâm thương mại',service:'Ngã tư phố thương mại',shopRoad:'Đường trung tâm mua sắm',shop:'Trung tâm mua sắm',supermarket:'Siêu thị',cinemaRoad:'Đường rạp phim',cinema:'Rạp chiếu phim',southService:'Đường phía nam thương mại',postRoad:'Đường bưu điện',post:'Bưu điện',pharmacyRoad:'Đường nhà thuốc',pharmacy:'Nhà thuốc',libraryRoad:'Đường thư viện',library:'Thư viện',gymRoad:'Đường khu vận động',gym:'Khu vận động'};
 const destinations=['notary','academy','homes','cafe','post','shop','supermarket','cinema','pharmacy','library','gym'];
 let profile=null,selected=0,at='center',moving=false,frame=0,insideHome=false,districtObserver=null,scheduleRefresh=null;
 function disconnectDistrict(){districtObserver?.disconnect();districtObserver=null}
 function loadDistrict(){const image=document.querySelector('.city-district-bg[data-src]');if(image){image.src=image.dataset.src;delete image.dataset.src}disconnectDistrict()}
 function watchDistrict(){disconnectDistrict();const image=document.querySelector('.city-district-bg[data-src]');if(!image)return;if(!('IntersectionObserver' in window)){loadDistrict();return}districtObserver=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))loadDistrict()},{root:document.querySelector('.city-map-scroll'),rootMargin:'20px'});districtObserver.observe(image)}

  function load(){
  try {const raw=JSON.parse(localStorage.getItem(KEY)||'null');
   if(raw&&Number.isInteger(raw.artIndex)&&raw.artIndex>=0&&raw.artIndex<looks.length&&typeof raw.nickname==='string')profile={characterId:typeof raw.characterId==='string' && raw.characterId.startsWith('city-')?raw.characterId:newId(),artIndex:raw.artIndex,nickname:raw.nickname.trim().slice(0,40)||looks[raw.artIndex],roleId:ROLE,careerStage:'initial',scenarioAge:23,scenarioEducation:'law-degree'};
  } catch{}
 }
 function write(){try{localStorage.setItem(KEY,JSON.stringify(profile));return true}catch{return false}}
 function asset(i,pose){return PNLAvatar.url(i,profile&&profile.characterId?PNLWardrobe.layers(profile.characterId):null,pose||'stand',profile&&profile.characterId?PNLWardrobe.hair(profile.characterId):null)}

 function centerView(node=at){const sc=document.querySelector('.city-map-scroll'),world=document.querySelector('.city-map-world');if(!sc||!world)return;if(nodes[node][1]>=45)loadDistrict();sc.scrollLeft=Math.max(0,world.clientWidth*nodes[node][0]/100-sc.clientWidth/2);sc.scrollTop=Math.max(0,world.clientHeight*nodes[node][1]/100-sc.clientHeight*.58)}
 function pos(node,duration=0){const [x,y]=nodes[node];const actor=document.querySelector('.city-character'),shadow=document.querySelector('.city-character-shadow'),tag=document.querySelector('.city-player-tag');if(!actor||!shadow||!tag)return;
 for(const el of [actor,shadow,tag]){el.style.transitionDuration=duration+'ms';el.style.left=x+'%'}
 actor.style.top=y+'%';shadow.style.top=y+'%';tag.style.top=(y-3.5)+'%';
 actor.classList.toggle('city-walking',moving);const want=asset(profile.artIndex,moving?'walk':'stand');if(actor.getAttribute('src')!==want)actor.src=want;document.querySelectorAll('.city-move-point').forEach(b=>{b.setAttribute('aria-current',String(b.dataset.node===node));b.disabled=moving});
 }
 function status(s){let e=document.querySelector('#cityStatus');if(e)e.textContent=s}
 function refresh(){const box=document.querySelector('#cityWallet');if(!box)return;try{const d=PNLDaily.touch(profile.characterId);box.textContent=(d.c.hired?'Nhân viên văn phòng':'Ứng viên')+' · '+(d.c.hired?'Lv '+d.level+' · ':'')+d.total+' EXP · Ví '+PNLDaily.money(d.cash)+' · '+d.completed+'/5 việc hôm nay'}catch(e){box.textContent=e.message}scheduleRefresh?.();
 const enter=document.querySelector('#cityEnterPlace');if(enter){enter.hidden=moving||!destinations.includes(at);enter.disabled=moving;enter.textContent='Vào '+titles[at]}
 document.querySelectorAll('[data-dest]').forEach(b=>{b.disabled=moving;b.setAttribute('aria-current',String(at===b.dataset.dest));if(b.closest('.city-travel-list'))b.textContent=(at===b.dataset.dest&&!moving?'Vào ':'Đi ')+titles[b.dataset.dest]});
 }
  function create(){
  disconnectDistrict();scheduleRefresh=null;frame++;moving=false;insideHome=false;selected=profile?.artIndex??0;setNav('city');
  app.innerHTML='<section class="city-area"><div class="city-head"><div><h2>Chọn nhân vật</h2><p>Bắt đầu hành trình thực hành tại công viên trung tâm.</p></div></div><div class="city-create"><div class="city-create-layout"><div class="city-preview"><img class="city-preview-bg" decoding="async" src="'+PNLLife.art('city-map-v1.webp')+'" alt=""><img class="city-preview-actor" src="'+asset(selected)+'" alt="Nhân vật đã chọn"><span class="city-preview-name"></span></div><section class="city-form"><div><h2>Nhân vật của bạn</h2><p>Vai trò ban đầu: Nhân viên văn phòng công chứng. Chọn ngoại hình cho hồ sơ nhân vật giả định.</p></div><label class="city-nick">Tên nhân vật (không bắt buộc)<input id="cityNick" maxlength="40" autocomplete="off" placeholder="Nhập biệt danh"></label><div class="city-avatar-grid" role="group" aria-label="Ngoại hình">'+looks.map((name,i)=>'<button type="button" class="city-avatar-choice" data-art="'+i+'" aria-pressed="false"><img src="'+asset(i)+'" alt=""><span>'+name+'</span></button>').join('')+'</div><button type="button" class="go city-enter" id="cityEnter">Vào thành phố</button><p>Hồ sơ mô phỏng: 23 tuổi, tốt nghiệp đại học luật. Đến VPCC Phúc Nguyên để thực hiện bài tuyển dụng NVVP-01.</p></section></div></div></section>';
  const inp=document.querySelector('#cityNick');inp.value=profile?.nickname??'';
  function update(){
   document.querySelectorAll('.city-avatar-choice').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.art)===selected)));
   document.querySelector('.city-preview-actor').src=asset(selected);
   document.querySelector('.city-preview-name').textContent=inp.value.trim()||looks[selected];
  }
  document.querySelectorAll('.city-avatar-choice').forEach(b=>b.addEventListener('click',()=>{selected=Number(b.dataset.art);update()}));
  inp.addEventListener('input',update);inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();document.querySelector('#cityEnter').click()}});
  document.querySelector('#cityEnter').onclick=()=>{profile={characterId:profile?.characterId??newId(),artIndex:selected,nickname:inp.value.trim().slice(0,40)||looks[selected],roleId:ROLE,careerStage:'initial',scenarioAge:23,scenarioEducation:'law-degree'};at='center';PNLDaily.position(profile.characterId,at);const persisted=write();show(!persisted?'Không lưu được nhân vật trên trình duyệt. Bạn vẫn có thể thử bản đồ.':'Bạn đã đến công viên trung tâm.');};
  update();scrollTo(0,0)
 }

 function route(start,target){if(start===target)return [];const q=[[start]],seen=new Set([start]);while(q.length){const a=q.shift();for(const b of links[a.at(-1)]||[]){if(seen.has(b))continue;const p=[...a,b];if(b===target)return p.slice(1);seen.add(b);q.push(p)}}return []}
 function move(target){
  if(!nodes[target]||moving)return;if(target===at){status('Bạn đang ở '+titles[at]+'.');refresh();return}
  const sequence=route(at,target);if(!sequence.length)return;try{const d=PNLDaily.touch(profile.characterId);if(d.life.done.sleep&&target!=='homes'){status('Nhân vật đã ngủ. Hãy quay về nhà hoặc chờ ngày mai.');return}PNLDaily.travelTime(profile.characterId,Math.min(30,Math.max(3,sequence.length*2)),d.day)}catch(e){status(e.message);return}const ticket=++frame;moving=true;status('Đang đi bộ đến '+titles[target]+'…');refresh();
  function step(){
   if(ticket!==frame||!document.querySelector('.city-character')){if(ticket===frame)moving=false;return}
   if(!sequence.length){moving=false;pos(at);refresh();status('Đã đến '+titles[at]+'. '+(destinations.includes(at)?'Chọn nút Vào địa điểm để tương tác.':'Chọn điểm đường hoặc địa điểm tiếp theo.'));return}
   const next=sequence.shift(),dist=Math.hypot(nodes[next][0]-nodes[at][0],(nodes[next][1]-nodes[at][1])*0.75),ms=Math.max(240,Math.min(1350,dist*62));pos(next,ms);centerView(next);
   setTimeout(()=>{if(ticket!==frame)return;at=next;PNLDaily.position(profile.characterId,at);step()},ms+25)
  }step()
 }
 function direction(dx,dy){if(moving)return;const origin=nodes[at];const near=(links[at]||[]).map(id=>{const v=[nodes[id][0]-origin[0],nodes[id][1]-origin[1]],m=Math.hypot(...v)||1;return {id,score:(v[0]*dx+v[1]*dy)/m}}).filter(x=>x.score>0.05).sort((a,b)=>b.score-a.score);if(near.length)move(near[0].id);else status('Không có đường đi theo hướng này.')}
 function openPlace(){
  if(moving||!destinations.includes(at))return;
  if(at==='homes'){showHome();return}
  if(at==='notary'||at==='academy'){const wb=PNLWardrobe.blockFor(profile.characterId,at);if(wb){status(wb);return}}
if(at==='notary'){try{const d=PNLDaily.touch(profile.characterId);if(d.life.clock>=PNLDaily.DAY_END){status('VPCC đã đóng cửa. Hãy về nhà nghỉ.');return}}catch(e){status(e.message);return}if(!write()){status('Không lưu được nhân vật.');return}PNLDaily.position(profile.characterId,'notary');location.href='hanh-trinh-nghe-luat-3d.html?entry=city';return}
  const dialog=document.querySelector('#cityPlaceDialog'),body=document.querySelector('#cityPlaceBody');let d;
  try{d=PNLDaily.touch(profile.characterId)}catch(e){status(e.message);return}
  if(d.life.clock>=PNLDaily.DAY_END){status('Đã hết ngày. Hãy về nhà nghỉ.');return}
  if(!['cafe','post','academy'].includes(at)){const msg=PNLDaily.blocked(d,'personal',1);if(msg){status(msg);return}}
  document.querySelector('#cityPlaceTitle').textContent=titles[at];
  if(at==='academy'){try{showAcademy(body,d);if(!dialog.open)dialog.showModal()}catch(e){status(e.message)}return}
  if(['shop','cinema','supermarket','pharmacy','library','gym'].includes(at)){try{PNLLife.service(body,at,profile,refresh);if(!dialog.open)dialog.showModal()}catch(e){status(e.message)}return}
  let html='';
  if(at==='cafe'&&d.today.tasks.coffee==='assigned')html+='<section class="city-service-action"><b>Đơn của văn phòng</b><p>Trưởng VPCC nhờ mua 01 ly cà phê theo phiếu. Văn phòng chi trả, không trừ tiền cá nhân.</p><label><input type="radio" name="cafeOrder" value="one"> 01 ly cà phê theo phiếu</label><label><input type="radio" name="cafeOrder" value="two"> 02 ly không theo phiếu</label><button id="performErrand">Nhận đơn của văn phòng</button></section>';
  if(at==='post'){html+=d.today.tasks.mail==='assigned'?'<section class="city-service-action"><b>Gửi thư bảo đảm</b><p>Phong bì niêm kín H-002, địa chỉ đã ghi trên phiếu gửi. Kiểm tra loại dịch vụ, không mở phong bì.</p><label><input type="radio" name="postOrder" value="registered"> Gửi bảo đảm, nhận biên nhận</label><label><input type="radio" name="postOrder" value="ordinary"> Gửi thư thường, không lấy biên nhận</label><button id="performErrand">Gửi thư</button></section>':'<p>Quầy bưu điện. Nếu có nhiệm vụ gửi thư từ nhân viên lưu trữ, hãy mang phong bì tới đây.</p>'}
  const l=PNLDaily.leisure[at];if(l){const used=Boolean(d.today.spent[at]||d.today.cashSpent?.[at]);const copy={cafe:'Thưởng thức một ly cà phê sau giờ làm. Giới hạn 1 ly mỗi ngày.',shop:'Chọn một vật dụng lưu niệm ảo. Giới hạn một lượt mỗi ngày.',cinema:'Đổi một vé xem phim giả lập. Giới hạn một lượt mỗi ngày.'}[at];html+='<section class="city-service-action"><b>'+l.name+'</b><p>'+copy+'</p><p><strong>'+PNLDaily.money(l.cost)+'</strong> · Ví: <span id="leisureBalance">'+PNLDaily.money(d.cash)+'</span></p><button id="purchaseLeisure" '+(used||d.cash<l.cost?'disabled':'')+'>'+(used?'Đã sử dụng hôm nay':d.cash<l.cost?'Chưa đủ tiền':'Thanh toán bằng tiền ảo')+'</button></section>'}
  body.innerHTML=html+'<p id="placeFeedback" role="status"></p>';const place=at,expectedDay=d.day;
  const feedback=s=>{document.querySelector('#placeFeedback').textContent=s};let errand=document.querySelector('#performErrand');
  if(errand)errand.onclick=()=>{try{const value=document.querySelector('input[name="'+(place==='cafe'?'cafeOrder':'postOrder')+'"]:checked')?.value;if(value!==(place==='cafe'?'one':'registered')){feedback('Chưa đúng yêu cầu. Kiểm tra lại phiếu giao việc.');return}PNLDaily.advance(profile.characterId,place==='cafe'?'coffee':'mail','assigned',place==='cafe'?'picked':'sent',expectedDay);errand.disabled=true;refresh();feedback(place==='cafe'?'Đã nhận 01 ly. Quay về Trưởng VPCC để bàn giao.':'Đã nhận biên nhận. Quay về nhân viên lưu trữ để bàn giao.')}catch(e){feedback(e.message)}};
  const buy=document.querySelector('#purchaseLeisure');if(buy)buy.onclick=()=>{try{const r=PNLDaily.buy(profile.characterId,place,expectedDay);buy.disabled=true;buy.textContent='Đã sử dụng hôm nay';document.querySelector('#leisureBalance').textContent=PNLDaily.money(r.cash);refresh();feedback('Thanh toán thành công. Ví còn '+PNLDaily.money(r.cash)+'. EXP nghề nghiệp không đổi.'+(place==='shop'?' Vật lưu niệm đã được chuyển về kệ ở nhà.':''))}catch(e){feedback(e.message)}};
  if(!dialog.open)dialog.showModal();
 }
 function showAcademy(body,d,message=''){
  const D=PNLDaily,msg=D.skillBlocked(d),plan=d.life.plan;const done=plan.skill&&D.skillCourses.find(c=>c.id===plan.skill.id);
  body.innerHTML='<p><b>Lớp kỹ năng nghề luật buổi tối</b> · 17:30–22:00 · 30 phút/lớp</p><p>Thực hành mô phỏng, không phải chương trình đào tạo cấp chứng chỉ. Miễn phí thử nghiệm; mỗi ngày 1 lớp. Lần đầu đạt mỗi kỹ năng: +5 EXP.</p><p><strong>Đã tích lũy '+d.skillIds.length+'/'+D.skillCourses.length+' kỹ năng · '+d.skillExp+' EXP</strong></p>'+
   (done?'<p>Hôm nay đã học: '+done.name+' · '+D.clockText(plan.skill.completedAt)+'</p>':'')+
   (msg?'<p>'+msg+'</p>':'')+D.skillCourses.map(c=>'<section class="city-service-action"><b>'+c.name+'</b><p>'+c.intro+'</p><button type="button" data-course="'+c.id+'" '+(msg?'disabled':'')+'>'+(d.skillIds.includes(c.id)?'Ôn tập · không cộng thêm EXP':'Vào lớp · +5 EXP khi đạt')+'</button></section>').join('')+'<p id="academyFeedback" role="status"></p>';
  body.querySelector('#academyFeedback').textContent=message;
  body.querySelectorAll('[data-course]').forEach(b=>b.onclick=()=>showSkill(body,d,b.dataset.course));
 }
 function showSkill(body,d,id){
  const D=PNLDaily,c=D.skillCourses.find(x=>x.id===id);if(!c)return;
  body.innerHTML='<section class="city-service-action"><b>'+c.name+'</b><p>'+c.intro+'</p><p>Chọn một phương án phù hợp nhất trong mỗi tình huống.</p>'+c.questions.map((q,i)=>'<fieldset style="margin:10px 0;border:1px solid #b9cbc3;border-radius:8px;padding:10px"><legend>Câu '+(i+1)+'</legend><p>'+q.prompt+'</p>'+q.options.map((o,j)=>'<label style="display:block;margin:7px 0"><input type="radio" name="skillQ'+i+'" value="'+j+'"> '+o+'</label>').join('')+'<p data-explanation="'+i+'" role="status"></p></fieldset>').join('')+'<button type="button" id="skillSubmit">Nộp bài thực hành</button> <button type="button" id="skillBack">Về danh sách lớp</button><p id="academyFeedback" role="status"></p></section>';
  const feedback=body.querySelector('#academyFeedback');body.querySelector('#skillBack').onclick=()=>showAcademy(body,D.touch(profile.characterId));
  body.querySelector('#skillSubmit').onclick=()=>{try{
   const answers=c.questions.map((q,i)=>{const v=body.querySelector('input[name="skillQ'+i+'"]:checked');return v?Number(v.value):null});
   if(answers.includes(null)){feedback.textContent='Hãy trả lời đủ hai tình huống.';return}
   let correct=0;c.questions.forEach((q,i)=>{const yes=answers[i]===q.correct;correct+=Number(yes);body.querySelector('[data-explanation="'+i+'"]').textContent=(yes?'Đúng. ':'Chưa đúng. ')+q.feedback});
   if(correct!==c.questions.length){feedback.textContent='Chưa đạt '+correct+'/'+c.questions.length+'. Hãy đọc nhận xét và thử lại.';return}
   const before=D.touch(profile.characterId),r=D.completeSkill(profile.characterId,id,answers,d.day);refresh();
   showAcademy(body,r,'Đã hoàn thành '+c.name+' · '+(before.skillIds.includes(id)?'Ôn tập, không cộng thêm EXP.':'+5 EXP!')+' · '+D.clockText(r.life.clock));
  }catch(e){feedback.textContent=e.message}};
 }
 function show(message){
  disconnectDistrict();scheduleRefresh=null;frame++;moving=false;insideHome=false;setNav('city');if(!profile){create();return}
  if(!nodes[at])at='center';
  const activeLabel=p=>'<button type="button" class="city-landmark city-destination" data-dest="'+p.id+'" style="left:'+p.x+'%;top:'+sy(p.y)+'%" aria-label="Đi bộ đến '+p.name+'">'+p.name+'</button>';
  const label=p=>['notary','academy','cafe','homes'].includes(p.id)?activeLabel(p):'<span class="city-landmark '+(p.id==='park'?'park':'')+'" style="left:'+p.x+'%;top:'+sy(p.y)+'%">'+p.name+'</span>';
  const services=[['shop',19,35],['supermarket',50,36],['cinema',83,35],['post',15,74],['pharmacy',38,74],['library',70,74],['gym',89,79]].map(([id,x,y])=>'<button type="button" class="city-landmark city-destination district-label" data-dest="'+id+'" style="left:'+x+'%;top:'+dy(y)+'%" aria-label="Đi bộ đến '+titles[id]+'">'+titles[id]+'</button>').join('');
  app.innerHTML='<section class="city-area"><div class="city-head"><div><h2>Thành phố thực hành nghề luật</h2><p>Đi bộ theo các điểm trên đường, dùng phím mũi tên hoặc chọn địa điểm.</p></div></div><section class="city-map-card"><div class="city-map-top"><div class="city-profile"><img class="city-profile-thumb" src="'+asset(profile.artIndex)+'" alt=""><div><b id="cityNickname"></b><small id="cityWallet"></small></div></div><div class="city-map-actions"><button type="button" id="cityCenter">Về công viên</button><button type="button" id="cityChange">Đổi nhân vật</button></div></div><div class="city-route-tools"><div class="city-dpad" aria-label="Đi bộ"><button data-dir="left" aria-label="Đi trái">←</button><button data-dir="up" aria-label="Đi lên">↑</button><button data-dir="down" aria-label="Đi xuống">↓</button><button data-dir="right" aria-label="Đi phải">→</button></div><div class="city-travel-list">'+destinations.map(id=>'<button data-dest="'+id+'">Đi '+titles[id]+'</button>').join('')+'</div></div><div class="city-map-scroll" tabindex="0" aria-label="Bản đồ thành phố"><div class="city-map-world city-expanded"><img class="city-map-bg" decoding="async" src="'+PNLLife.art('city-map-v1.webp')+'" alt="Thành phố 2.5D">'+places.map(label).join('')+'<img class="city-district-bg" decoding="async" '+(PNLLife.lite()?'data-src':'src')+'="'+PNLLife.art('district-v1.webp')+'" alt="Phố thương mại, siêu thị, rạp phim, bưu điện, nhà thuốc, thư viện và khu vận động">'+services+''+Object.entries(nodes).map(([k,[x,y]])=>'<button class="city-move-point" type="button" data-node="'+k+'" style="left:'+x+'%;top:'+y+'%" aria-label="Đi bộ tới '+titles[k]+'">·</button>').join('')+'<div class="city-character-shadow"></div><img class="city-character" src="'+asset(profile.artIndex)+'" alt="Nhân vật của bạn"><span class="city-player-tag"></span></div></div><div class="city-map-foot"><span id="cityStatus" role="status"></span><button type="button" id="cityEnterPlace" hidden>Vào địa điểm</button></div></section><section class="city-wait"><h3>Địa điểm chờ mở rộng</h3><div class="city-wait-list">'+places.filter(p=>!['park','notary','academy','cafe','homes'].includes(p.id)).map(p=>'<span>'+p.name+'</span>').join('')+'</div></section><dialog id="cityPlaceDialog" class="city-place-dialog"><div class="city-place-head"><h2 id="cityPlaceTitle"></h2><button id="cityClosePlace" aria-label="Đóng">×</button></div><div id="cityPlaceBody"></div></dialog></section>';
  const clockHost=document.createElement('div');document.querySelector('.city-map-top').after(clockHost);scheduleRefresh=PNLSchedule.mount(clockHost,profile.characterId,()=>at==='cafe'?'cafe':'city',refresh);
  document.querySelector('#cityNickname').textContent=profile.nickname;document.querySelector('.city-player-tag').textContent=profile.nickname;status(message||'Bạn đang ở '+titles[at]+'.');
  document.querySelector('#cityChange').onclick=create;document.querySelector('#cityCenter').onclick=()=>move('center');
  document.querySelector('#cityEnterPlace').onclick=openPlace;document.querySelector('#cityClosePlace').onclick=()=>document.querySelector('#cityPlaceDialog').close();
  document.querySelectorAll('[data-dest]').forEach(b=>b.onclick=()=>{if(!moving&&at===b.dataset.dest)openPlace();else move(b.dataset.dest)});
  document.querySelectorAll('.city-move-point').forEach(b=>b.onclick=()=>move(b.dataset.node));
  const dirs={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]};document.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>direction(...dirs[b.dataset.dir]));
  const world=document.querySelector('.city-map-world');world.onclick=e=>{if(e.target.closest('button')||moving)return;const rect=world.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width*100,y=(e.clientY-rect.top)/rect.height*100;let close=Object.keys(nodes).map(id=>[id,Math.hypot(nodes[id][0]-x,nodes[id][1]-y)]).sort((a,b)=>a[1]-b[1])[0];if(close&&close[1]<6)move(close[0]);else status('Chọn một điểm đường màu xanh để đi bộ.')};
  world.parentElement.onkeydown=e=>{const map={ArrowLeft:dirs.left,ArrowRight:dirs.right,ArrowUp:dirs.up,ArrowDown:dirs.down,a:dirs.left,d:dirs.right,w:dirs.up,s:dirs.down};if(map[e.key]&&!document.querySelector('#cityPlaceDialog').open){e.preventDefault();direction(...map[e.key])}};
  pos(at);refresh();scrollTo(0,0);watchDistrict();requestAnimationFrame(()=>centerView())
 }
 function showHome(){
  disconnectDistrict();scheduleRefresh=null;if(!profile)return create();const ticket=++frame;moving=false;insideHome=true;at='homes';setNav('city');PNLDaily.position(profile.characterId,'homeInterior');
  function exit(){const wb=PNLWardrobe.blockFor(profile.characterId,'outside');if(wb){const n=document.querySelector('#homeStatus');if(n)n.textContent=wb;return}try{const d=PNLDaily.touch(profile.characterId);if(d.life.plan.armed)PNLDaily.armSleep(profile.characterId,d.day,false)}catch(e){const n=document.querySelector('#homeStatus');if(n)n.textContent=e.message;return}insideHome=false;at='homes';PNLDaily.position(profile.characterId,at);show('Bạn đã ra khỏi nhà, đang ở khu dân cư.')}
  try{PNLLife.mountHome({app,profile,asset,exit,alive:()=>ticket===frame&&insideHome});scrollTo(0,0)}catch(e){insideHome=false;PNLDaily.position(profile.characterId,'homes');show(e.message)}
 }
 load();if(profile){at=PNLDaily.readPosition(profile.characterId);if(at==='homeInterior'){insideHome=true;at='homes'}}
 return {home:()=>insideHome?showHome():show(),creator:create,walkOffice:()=>{if(insideHome){const wb=PNLWardrobe.blockFor(profile.characterId,'outside');if(wb){const n=document.querySelector('#homeStatus');if(n)n.textContent=wb;return}try{const d=PNLDaily.touch(profile.characterId);if(d.life.plan.armed)PNLDaily.armSleep(profile.characterId,d.day,false)}catch(e){const n=document.querySelector('#homeStatus');if(n)n.textContent=e.message;return}insideHome=false;at='homes';PNLDaily.position(profile.characterId,at)}if(!document.querySelector('.city-map-world'))show();if(profile)move('notary')}};
})();
function cityHome(){PNCity.home()}
cityHome();


