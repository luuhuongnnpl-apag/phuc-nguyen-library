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
 const sy=y=>y*83.333/100, n=(x,y)=>[x,sy(y)];
 const nodes={center:n(69.25,51.8),entrance:n(67.7,57.4),parkWest:n(50.4,57.1),junction:n(44.1,56.4),notary:n(33.1,54.4),west:n(19,56.2),cafe:n(8,54.6),south1:n(43.4,69.7),south2:n(41,84),south3:n(42,97),service:[42,92.5],post:[18,92.5],shop:[57,92.5],cinema:[84,92.5]};
 const edges=[['center','entrance'],['entrance','parkWest'],['parkWest','junction'],['junction','notary'],['notary','west'],['west','cafe'],['junction','south1'],['south1','south2'],['south2','south3'],['south3','service'],['service','post'],['service','shop'],['shop','cinema']];
 const links=Object.fromEntries(Object.keys(nodes).map(k=>[k,[]]));edges.forEach(([a,b])=>{links[a].push(b);links[b].push(a)});
 const titles={center:'Giữa công viên',entrance:'Lối vào công viên',parkWest:'Vỉa hè công viên',junction:'Ngã tư trung tâm',notary:'VPCC Phúc Nguyên',west:'Vỉa hè phía tây',cafe:'Quán cà phê',south1:'Đường phía nam',south2:'Vỉa hè phía nam',south3:'Cổng khu dịch vụ',service:'Phố dịch vụ',post:'Bưu điện',shop:'Cửa hàng',cinema:'Rạp chiếu phim'};
 const destinations=['notary','cafe','post','shop','cinema'];
 let profile=null,selected=0,at='center',moving=false,frame=0;
  function load(){
  try {const raw=JSON.parse(localStorage.getItem(KEY)||'null');
   if(raw&&Number.isInteger(raw.artIndex)&&raw.artIndex>=0&&raw.artIndex<looks.length&&typeof raw.nickname==='string')profile={characterId:typeof raw.characterId==='string' && raw.characterId.startsWith('city-')?raw.characterId:newId(),artIndex:raw.artIndex,nickname:raw.nickname.trim().slice(0,40)||looks[raw.artIndex],roleId:ROLE,careerStage:'initial',scenarioAge:23,scenarioEducation:'law-degree'};
  } catch{}
 }
 function write(){try{localStorage.setItem(KEY,JSON.stringify(profile));return true}catch{return false}}
 function asset(i){return ASSET+'chibi-'+i+'.webp'}

 function centerView(node=at){const sc=document.querySelector('.city-map-scroll'),world=document.querySelector('.city-map-world');if(!sc||!world)return;sc.scrollLeft=Math.max(0,world.clientWidth*nodes[node][0]/100-sc.clientWidth/2);sc.scrollTop=Math.max(0,world.clientHeight*nodes[node][1]/100-sc.clientHeight*.58)}
 function pos(node,duration=0){const [x,y]=nodes[node];const actor=document.querySelector('.city-character'),shadow=document.querySelector('.city-character-shadow'),tag=document.querySelector('.city-player-tag');if(!actor||!shadow||!tag)return;
 for(const el of [actor,shadow,tag]){el.style.transitionDuration=duration+'ms';el.style.left=x+'%'}
 actor.style.top=y+'%';shadow.style.top=y+'%';tag.style.top=(y-6.1)+'%';
 actor.classList.toggle('city-walking',moving);document.querySelectorAll('.city-move-point').forEach(b=>{b.setAttribute('aria-current',String(b.dataset.node===node));b.disabled=moving});
 }
 function status(s){let e=document.querySelector('#cityStatus');if(e)e.textContent=s}
 function refresh(){const box=document.querySelector('#cityWallet');if(!box)return;try{const d=PNLDaily.touch(profile.characterId);box.textContent=(d.c.hired?'Nhân viên văn phòng':'Ứng viên')+' · '+d.total+' EXP tích lũy · '+d.balance+' EXP khả dụng · '+d.completed+'/5 việc hôm nay'}catch(e){box.textContent=e.message}
 const enter=document.querySelector('#cityEnterPlace');if(enter){enter.hidden=moving||!destinations.includes(at);enter.disabled=moving;enter.textContent='Vào '+titles[at]}
 document.querySelectorAll('[data-dest]').forEach(b=>{b.disabled=moving;b.setAttribute('aria-current',String(at===b.dataset.dest));if(b.closest('.city-travel-list'))b.textContent=(at===b.dataset.dest&&!moving?'Vào ':'Đi ')+titles[b.dataset.dest]});
 }
  function create(){
  frame++;moving=false;selected=profile?.artIndex??0;setNav('city');
  app.innerHTML='<section class="city-area"><div class="city-head"><div><h2>Chọn nhân vật</h2><p>Bắt đầu hành trình thực hành tại công viên trung tâm.</p></div></div><div class="city-create"><div class="city-create-layout"><div class="city-preview"><img class="city-preview-bg" src="'+ASSET+'city-map-v1.webp" alt=""><img class="city-preview-actor" src="'+asset(selected)+'" alt="Nhân vật đã chọn"><span class="city-preview-name"></span></div><section class="city-form"><div><h2>Nhân vật của bạn</h2><p>Vai trò ban đầu: Nhân viên văn phòng công chứng. Chọn ngoại hình cho hồ sơ nhân vật giả định.</p></div><label class="city-nick">Tên nhân vật (không bắt buộc)<input id="cityNick" maxlength="40" autocomplete="off" placeholder="Nhập biệt danh"></label><div class="city-avatar-grid" role="group" aria-label="Ngoại hình">'+looks.map((name,i)=>'<button type="button" class="city-avatar-choice" data-art="'+i+'" aria-pressed="false"><img src="'+asset(i)+'" alt=""><span>'+name+'</span></button>').join('')+'</div><button type="button" class="go city-enter" id="cityEnter">Vào thành phố</button><p>Hồ sơ mô phỏng: 23 tuổi, tốt nghiệp đại học luật. Đến VPCC Phúc Nguyên để thực hiện bài tuyển dụng NVVP-01.</p></section></div></div></section>';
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
  const sequence=route(at,target);if(!sequence.length)return;const ticket=++frame;moving=true;status('Đang đi bộ đến '+titles[target]+'…');refresh();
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
  if(at==='notary'){if(!write()){status('Không lưu được nhân vật.');return}PNLDaily.position(profile.characterId,'notary');location.href='hanh-trinh-nghe-luat-3d.html?entry=city';return}
  const dialog=document.querySelector('#cityPlaceDialog'),body=document.querySelector('#cityPlaceBody');let d;
  try{d=PNLDaily.touch(profile.characterId)}catch(e){status(e.message);return}
  document.querySelector('#cityPlaceTitle').textContent=titles[at];
  let html='';
  if(at==='cafe'&&d.today.tasks.coffee==='assigned')html+='<section class="city-service-action"><b>Đơn của văn phòng</b><p>Trưởng VPCC nhờ mua 01 ly cà phê theo phiếu. Văn phòng chi trả, không trừ EXP cá nhân.</p><label><input type="radio" name="cafeOrder" value="one"> 01 ly cà phê theo phiếu</label><label><input type="radio" name="cafeOrder" value="two"> 02 ly không theo phiếu</label><button id="performErrand">Nhận đơn của văn phòng</button></section>';
  if(at==='post'){html+=d.today.tasks.mail==='assigned'?'<section class="city-service-action"><b>Gửi thư bảo đảm</b><p>Phong bì niêm kín H-002, địa chỉ đã ghi trên phiếu gửi. Kiểm tra loại dịch vụ, không mở phong bì.</p><label><input type="radio" name="postOrder" value="registered"> Gửi bảo đảm, nhận biên nhận</label><label><input type="radio" name="postOrder" value="ordinary"> Gửi thư thường, không lấy biên nhận</label><button id="performErrand">Gửi thư</button></section>':'<p>Quầy bưu điện. Nếu có nhiệm vụ gửi thư từ nhân viên lưu trữ, hãy mang phong bì tới đây.</p>'}
  const l=PNLDaily.leisure[at];if(l){const copy={cafe:'Thưởng thức một ly cà phê sau giờ làm. Giới hạn 1 ly mỗi ngày.',shop:'Chọn một vật dụng lưu niệm ảo. Giới hạn một lượt mỗi ngày.',cinema:'Đổi một vé xem phim giả lập. Giới hạn một lượt mỗi ngày.'}[at];html+='<section class="city-service-action"><b>'+l.name+'</b><p>'+copy+'</p><p><strong>'+l.cost+' EXP</strong> · Bạn có <span id="leisureBalance">'+d.balance+'</span> EXP khả dụng</p><button id="purchaseLeisure" '+(d.today.spent[at]||d.balance<l.cost?'disabled':'')+'>'+(d.today.spent[at]?'Đã sử dụng hôm nay':d.balance<l.cost?'Chưa đủ EXP':'Đổi trải nghiệm')+'</button></section>'}
  body.innerHTML=html+'<p id="placeFeedback" role="status"></p>';const place=at,expectedDay=d.day;
  const feedback=s=>{document.querySelector('#placeFeedback').textContent=s};let errand=document.querySelector('#performErrand');
  if(errand)errand.onclick=()=>{try{const value=document.querySelector('input[name="'+(place==='cafe'?'cafeOrder':'postOrder')+'"]:checked')?.value;if(value!==(place==='cafe'?'one':'registered')){feedback('Chưa đúng yêu cầu. Kiểm tra lại phiếu giao việc.');return}PNLDaily.advance(profile.characterId,place==='cafe'?'coffee':'mail','assigned',place==='cafe'?'picked':'sent',expectedDay);errand.disabled=true;refresh();feedback(place==='cafe'?'Đã nhận 01 ly. Quay về Trưởng VPCC để bàn giao.':'Đã nhận biên nhận. Quay về nhân viên lưu trữ để bàn giao.')}catch(e){feedback(e.message)}};
  const buy=document.querySelector('#purchaseLeisure');if(buy)buy.onclick=()=>{try{const r=PNLDaily.buy(profile.characterId,place,expectedDay);buy.disabled=true;buy.textContent='Đã sử dụng hôm nay';document.querySelector('#leisureBalance').textContent=r.balance;refresh();feedback('Đã đổi thành công. Còn '+r.balance+' EXP khả dụng; EXP nghề nghiệp không thay đổi.')}catch(e){feedback(e.message)}};
  if(!dialog.open)dialog.showModal();
 }
 function show(message){
  frame++;moving=false;setNav('city');if(!profile){create();return}
  if(!nodes[at])at='center';
  const activeLabel=p=>'<button type="button" class="city-landmark city-destination" data-dest="'+p.id+'" style="left:'+p.x+'%;top:'+sy(p.y)+'%" aria-label="Đi bộ đến '+p.name+'">'+p.name+'</button>';
  const label=p=>['notary','cafe'].includes(p.id)?activeLabel(p):'<span class="city-landmark '+(p.id==='park'?'park':'')+'" style="left:'+p.x+'%;top:'+sy(p.y)+'%">'+p.name+'</span>';
  const services=[['post',18,'Bưu điện','Gửi thư'],['shop',57,'Cửa hàng','Mua sắm'],['cinema',84,'Rạp chiếu phim','Giải trí']].map(([id,x,name,desc])=>'<button type="button" class="city-service-building '+id+'" data-dest="'+id+'" style="left:'+x+'%" aria-label="Đi bộ đến '+name+'"><span>'+name+'</span><small>'+desc+'</small></button>').join('');
  app.innerHTML='<section class="city-area"><div class="city-head"><div><h2>Thành phố thực hành nghề luật</h2><p>Đi bộ theo các điểm trên đường, dùng phím mũi tên hoặc chọn địa điểm.</p></div></div><section class="city-map-card"><div class="city-map-top"><div class="city-profile"><img class="city-profile-thumb" src="'+asset(profile.artIndex)+'" alt=""><div><b id="cityNickname"></b><small id="cityWallet"></small></div></div><div class="city-map-actions"><button type="button" id="cityCenter">Về công viên</button><button type="button" id="cityChange">Đổi nhân vật</button></div></div><div class="city-route-tools"><div class="city-dpad" aria-label="Đi bộ"><button data-dir="left" aria-label="Đi trái">←</button><button data-dir="up" aria-label="Đi lên">↑</button><button data-dir="down" aria-label="Đi xuống">↓</button><button data-dir="right" aria-label="Đi phải">→</button></div><div class="city-travel-list">'+destinations.map(id=>'<button data-dest="'+id+'">Đi '+titles[id]+'</button>').join('')+'</div></div><div class="city-map-scroll" tabindex="0" aria-label="Bản đồ thành phố"><div class="city-map-world city-expanded"><img class="city-map-bg" src="'+ASSET+'city-map-v1.webp" alt="Thành phố 2.5D">'+places.map(label).join('')+'<div class="city-service-district"><strong>Phố dịch vụ</strong>'+services+'<div class="city-service-road"></div></div>'+Object.entries(nodes).map(([k,[x,y]])=>'<button class="city-move-point" type="button" data-node="'+k+'" style="left:'+x+'%;top:'+y+'%" aria-label="Đi bộ tới '+titles[k]+'">·</button>').join('')+'<div class="city-character-shadow"></div><img class="city-character" src="'+asset(profile.artIndex)+'" alt="Nhân vật của bạn"><span class="city-player-tag">Bạn</span></div></div><div class="city-map-foot"><span id="cityStatus" role="status"></span><button type="button" id="cityEnterPlace" hidden>Vào địa điểm</button></div></section><section class="city-wait"><h3>Địa điểm chờ mở rộng</h3><div class="city-wait-list">'+places.filter(p=>!['park','notary','cafe'].includes(p.id)).map(p=>'<span>'+p.name+'</span>').join('')+'</div></section><dialog id="cityPlaceDialog" class="city-place-dialog"><div class="city-place-head"><h2 id="cityPlaceTitle"></h2><button id="cityClosePlace" aria-label="Đóng">×</button></div><div id="cityPlaceBody"></div></dialog></section>';
  document.querySelector('#cityNickname').textContent=profile.nickname;status(message||'Bạn đang ở '+titles[at]+'.');
  document.querySelector('#cityChange').onclick=create;document.querySelector('#cityCenter').onclick=()=>move('center');
  document.querySelector('#cityEnterPlace').onclick=openPlace;document.querySelector('#cityClosePlace').onclick=()=>document.querySelector('#cityPlaceDialog').close();
  document.querySelectorAll('[data-dest]').forEach(b=>b.onclick=()=>{if(!moving&&at===b.dataset.dest)openPlace();else move(b.dataset.dest)});
  document.querySelectorAll('.city-move-point').forEach(b=>b.onclick=()=>move(b.dataset.node));
  const dirs={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]};document.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>direction(...dirs[b.dataset.dir]));
  const world=document.querySelector('.city-map-world');world.onclick=e=>{if(e.target.closest('button')||moving)return;const rect=world.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width*100,y=(e.clientY-rect.top)/rect.height*100;let close=Object.keys(nodes).map(id=>[id,Math.hypot(nodes[id][0]-x,nodes[id][1]-y)]).sort((a,b)=>a[1]-b[1])[0];if(close&&close[1]<6)move(close[0]);else status('Chọn một điểm đường màu xanh để đi bộ.')};
  world.parentElement.onkeydown=e=>{const map={ArrowLeft:dirs.left,ArrowRight:dirs.right,ArrowUp:dirs.up,ArrowDown:dirs.down,a:dirs.left,d:dirs.right,w:dirs.up,s:dirs.down};if(map[e.key]&&!document.querySelector('#cityPlaceDialog').open){e.preventDefault();direction(...map[e.key])}};
  pos(at);refresh();scrollTo(0,0);requestAnimationFrame(()=>centerView())
 }
 load();if(profile){at=PNLDaily.readPosition(profile.characterId)}
 return {home:()=>show(),creator:create,walkOffice:()=>{if(!document.querySelector('.city-map-world'))show();if(profile)move('notary')}};
})();
function cityHome(){PNCity.home()}
cityHome();
