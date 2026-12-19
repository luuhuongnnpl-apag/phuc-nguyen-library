'use strict';
// City module only: no mutation of practice scenarios, progress, or PNL access.
const PNCity = (() => {
 const PREVIEW_ACTIVE='pnl.city.preview.active',previewActive=PNLProfile.active;
 PNLProfile.enterCity();
 const ASSET='assets/pnl-city/';
 const looks=['An','Minh','Linh','Nam','Hương','Khánh'];
 const ROLE='NVVP'; // Fixed initial career track: office employee. Recruitment approval is not simulated by avatar creation.
 const newId=()=>'city-'+(globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10));

 // One continuous 2.5D city painting. Coordinates are measured on the 1536×1024 scene.
 const mapXY=(x,y)=>[x/15.36,y/10.24],nodes={},edges=[],titles={},places=[];
 const row=(id,y,xs)=>{const keys=xs.map((x,i)=>{const k=id+i;nodes[k]=mapXY(x,y);titles[k]='Đường '+id.toUpperCase();return k});keys.slice(1).forEach((k,i)=>edges.push([keys[i],k]));return keys};
 const a=row('a',284,[140,265,375,460,515,560,667,817,982,1113,1209,1253,1390]);
 const b=row('b',493,[132,260,341,400,513,603,750,939,982,1102,1223,1254,1390]);
 const c=row('c',720,[140,250,340,447,485,605,745,780,941,1008,1102,1224,1298,1400]);
 const f=row('d',936,[130,250,352,448,610,744,870,1011,1160,1300,1415]);
 // Vertical links only follow visible streets between neighboring lots.
 edges.push([a[1],b[1]],[a[4],b[4]],[a[8],b[8]],[a[11],b[11]],[b[2],c[2]],[b[5],c[5]],[b[7],c[8]],[b[10],c[11]],[c[1],f[1]],[c[3],f[3]],[c[6],f[5]],[c[9],f[7]],[c[12],f[9]]);
 function plot(id,name,lx,ly,gx,gy,road){places.push({id,name,x:lx/15.36,y:ly/10.24});nodes[id]=mapXY(gx,gy);titles[id]=name;edges.push([id,road])}
 plot('academy','Học viện Tư pháp',263,119,300,261,a[1]);
 plot('justice','Sở Tư pháp H',560,144,560,251,a[5]);
 plot('people','UBND tỉnh H',816,148,817,252,a[7]);
 plot('court','Tòa án',1113,146,1113,250,a[9]);
 plot('prosecutor','Viện kiểm sát',1390,147,1390,252,a[12]);
 plot('cafe','Quán cà phê',132,376,132,455,b[0]);
 plot('notary','VPCC Phúc Nguyên',393,355,400,456,b[3]);
 plot('center','Công viên trung tâm',750,345,750,435,b[6]);
 plot('lawfirm','Công ty luật',1102,350,1102,456,b[9]);
 plot('bank','Ngân hàng',1390,349,1390,455,b[12]);
 plot('homes','Khu dân cư',140,578,140,688,c[0]);
 plot('supermarket','Siêu thị',485,579,485,682,c[4]);
 plot('shop','Trung tâm mua sắm',779,568,780,681,c[7]);
 plot('cinema','Rạp chiếu phim',1102,573,1102,681,c[10]);
 plot('company','Doanh nghiệp',1400,570,1400,684,c[13]);
 plot('post','Bưu điện',130,802,130,906,f[0]);
 plot('pharmacy','Nhà thuốc',352,802,352,906,f[2]);
 plot('library','Thư viện',610,795,610,906,f[4]);
 plot('gym','Khu vận động',870,795,870,906,f[6]);
 plot('school','Trường học',1160,799,1160,906,f[8]);
 plot('gas','Trạm xăng',1415,799,1415,906,f[10]);
 const links=Object.fromEntries(Object.keys(nodes).map(k=>[k,[]]));edges.forEach(([a,b])=>{links[a].push(b);links[b].push(a)});
 const destinations=places.map(p=>p.id).filter(id=>id!=='center');
 const oldRoads={entrance:'b6',parkWest:'b5',junction:'b4',academyRoad:'a4',academyGate:'a1',west:'b1',south1:'c2',south2:'c3',south3:'c5',serviceEntry:'c7',serviceNorth:'c8',serviceLane:'c9',service:'c7',shopRoad:'c7',cinemaRoad:'c10',southService:'d5',postRoad:'d0',pharmacyRoad:'d2',libraryRoad:'d4',gymRoad:'d6'};
 const streetPeople=[{route:['a2','a3','a4','a3'],look:1},{route:['b5','b6','b7','b6'],look:3},{route:['c6','c7','c8','c7'],look:0},{route:['d3','d4','d5','d4'],look:4},{route:['c11','c12','c13','c12'],look:5},{route:['b9'],look:0,talk:true},{route:['b10'],look:2,talk:true},{route:['a9'],look:3},{route:['d8'],look:1},{route:['c1'],look:2}];
 let profile=null,selected=0,at='center',moving=false,frame=0,insideHome=false,districtObserver=null,scheduleRefresh=null,indoorHandle=null;
 function disconnectDistrict(){districtObserver?.disconnect();districtObserver=null}
 function loadDistrict(){const image=document.querySelector('.city-district-bg[data-src]');if(image){image.src=image.dataset.src;delete image.dataset.src}disconnectDistrict()}
 function watchDistrict(){disconnectDistrict();const image=document.querySelector('.city-district-bg[data-src]');if(!image)return;if(!('IntersectionObserver' in window)){loadDistrict();return}districtObserver=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))loadDistrict()},{root:document.querySelector('.city-map-scroll'),rootMargin:'20px'});districtObserver.observe(image)}

 function load(){
  profile=PNLProfile.read(previewActive(),newId);
  if(profile)profile.nickname=profile.nickname.trim().slice(0,40)||looks[profile.artIndex];
 }
 function write(){return PNLProfile.save(profile)}
 function tryCharacter(){
  try{sessionStorage.setItem(PREVIEW_ACTIVE,'1');load();if(!profile){profile={characterId:'city-preview-'+newId().slice(5),artIndex:0,nickname:'Nhân vật thử nghiệm',roleId:ROLE,careerStage:'initial',scenarioAge:23,scenarioEducation:'law-degree'};if(!write())throw Error('Không lưu được nhân vật thử.');const k='pnl.nvvp.v1.'+profile.characterId;localStorage.setItem(k,JSON.stringify({version:1,hired:true,bonus:false,done:false,stage:'new',score:4}));PNLDaily.position(profile.characterId,'center')}at=PNLDaily.readPosition(profile.characterId);if(at==='homeInterior')at='homes';show('Chế độ trải nghiệm độc lập: không ảnh hưởng nhân vật chính.')}catch(e){status(e.message)}
 }
 function normalCharacter(){try{sessionStorage.removeItem(PREVIEW_ACTIVE)}catch{}load();insideHome=false;at=profile?PNLDaily.readPosition(profile.characterId):'center';if(at==='homeInterior'){at='homes';insideHome=true}if(profile)insideHome?showHome():show();else create()}
 function previewDay(){try{const d=PNLDaily.touch(profile.characterId);if(!d.life.done.sleep)PNLDaily.lifeAction(profile.characterId,'sleep',d.day);const next=PNLDaily.startNextDay(profile.characterId,d.day);at='center';PNLDaily.position(profile.characterId,at);show('Ngày thử mới · '+next.day)}catch(e){status(e.message)}}
 function asset(i){return ASSET+'chibi-'+i+'.webp'}

 function centerView(node=at){const sc=document.querySelector('.city-map-scroll'),world=document.querySelector('.city-map-world');if(!sc||!world)return;if(nodes[node][1]>=45)loadDistrict();sc.scrollLeft=Math.max(0,world.clientWidth*nodes[node][0]/100-sc.clientWidth/2);sc.scrollTop=Math.max(0,world.clientHeight*nodes[node][1]/100-sc.clientHeight*.58)}
 function pos(node,duration=0){const [x,y]=nodes[node];const actor=document.querySelector('.city-character'),shadow=document.querySelector('.city-character-shadow'),tag=document.querySelector('.city-player-tag');if(!actor||!shadow||!tag)return;
 actor.style.setProperty('--walk-lean',x>=parseFloat(actor.style.left||x)?1:-1);
  for(const el of [actor,shadow,tag]){el.style.transitionDuration=duration+'ms';el.style.left=x+'%'}
 actor.style.top=y+'%';shadow.style.top=y+'%';tag.style.top=(y-4.8)+'%';
 actor.classList.toggle('city-walking',moving);document.querySelectorAll('.city-move-point').forEach(b=>{b.setAttribute('aria-current',String(b.dataset.node===node));b.disabled=moving});
 }
 function status(s,node=at){const e=document.querySelector('#cityStatus');if(!e)return;const place=places.find(p=>p.id===node),xy=nodes[node]||nodes[at]||[50,50];e.style.left=Math.max(13,Math.min(87,place?.x??xy[0]))+'%';e.style.top=Math.max(10,(place?.y??xy[1])-2.5)+'%';e.textContent=s;e.hidden=!s;clearTimeout(status.timer);if(s)status.timer=setTimeout(()=>{if(e.isConnected)e.hidden=true},6500)}
 function refresh(){const box=document.querySelector('#cityWallet');if(!box){indoorHandle?.refresh();return;}try{const d=PNLDaily.touch(profile.characterId);renderTasks(d);box.textContent=(d.employed?'Nhân viên văn phòng':'Ứng viên')+' · '+(d.employed?'Lv '+d.level+' · ':'')+d.total+' EXP (đời sống '+d.lifeExp+') · Ví '+PNLDaily.money(d.cash)+' · '+(d.completed+d.lawCompleted)+' việc hôm nay'}catch(e){box.textContent=e.message}scheduleRefresh?.();
 const enter=document.querySelector('#cityEnterPlace');if(enter){enter.hidden=moving||!destinations.includes(at);enter.disabled=moving;enter.textContent='Vào '+titles[at]}
 document.querySelectorAll('[data-dest]').forEach(b=>{b.disabled=moving;b.setAttribute('aria-current',String(at===b.dataset.dest));if(b.closest('.city-travel-list'))b.textContent=(at===b.dataset.dest&&!moving?'Vào ':'Đi ')+titles[b.dataset.dest]});
 }
 function renderTasks(d){
  const panel=document.querySelector('#cityTasks');if(!panel||panel.hidden)return;
  const m=d.life.clock,D=PNLDaily,learn=d.life.plan.academy?.passed;
  let items=[];
  if(d.life.done.sleep||m>=D.DAY_END)items.push(['Về nhà nghỉ đêm','Khu dân cư']);
  else{
   if(D.TEST_MODE||m<1050&&m>=480){if(d.lawHired){items.push(['Công ty luật · '+d.lawCompleted+' việc hoàn tất','Nhận việc / bàn giao']);for(const t of PNLPractice.lawTasks.filter(t=>['assigned','worked'].includes(d.today.lawJobs?.[t.id]?.stage)))items.push([t.name,d.today.lawJobs[t.id].stage==='worked'?'Về Công ty luật bàn giao':t.dest]);}else items.push(['Phỏng vấn tuyển dụng','Công ty luật']);items.push([d.c.hired?'Nhận và hoàn thành nhiệm vụ hôm nay':'Đến tuyển dụng','VPCC Phúc Nguyên']);if(d.c.hired){const pending=D.tasks.filter(t=>d.today.tasks[t.id]!=='done');for(const t of (pending.length?pending:D.tasks).slice(0,2))items.push([t.name+(pending.length?'':' · nhận lại'),t.giver]);}}
   if((D.TEST_MODE||m>=1050&&m<1320)&&!learn)items.push(['Học 1 lớp nghề luật','Học viện Tư pháp']);
   if(D.TEST_MODE||m<480||m>=1050){items.push(['Mua nguyên liệu nếu cần','Siêu thị'],['Ăn uống, nghỉ hoặc giải trí','Quán cà phê · Rạp chiếu phim'],['Vận động · Gym / Yoga','Trung tâm vận động'],['Đọc sách','Thư viện']);}
   if(m>=1350)items.push(['Chuẩn bị ngủ','Căn hộ']);
  }
  panel.querySelector('.city-task-content').innerHTML='<b>'+D.clockText(m)+' · '+D.phase(d)+'</b>'+items.map(([a,b])=>'<div class="city-task-line"><strong>'+a+'</strong><small>'+b+'</small></div>').join('')+(D.TEST_MODE?'<small>Đang mở trải nghiệm trước 21/12.</small>':'');
 }
  function create(){
  indoorHandle?.dispose();indoorHandle=null;disconnectDistrict();scheduleRefresh=null;frame++;moving=false;insideHome=false;selected=profile?.artIndex??0;setNav('city');
  app.innerHTML='<section class="city-area"><div class="city-head"><div><h2>Chọn nhân vật</h2><p>Bắt đầu hành trình thực hành tại công viên trung tâm.</p></div></div><div class="city-create"><div class="city-create-layout"><div class="city-preview"><img class="city-preview-bg" decoding="async" src="'+PNLLife.art('city-map-v1.webp')+'" alt=""><img class="city-preview-actor" src="'+asset(selected)+'" alt="Nhân vật đã chọn"><span class="city-preview-name"></span></div><section class="city-form"><div><h2>Nhân vật của bạn</h2><p>Vai trò ban đầu: Nhân viên văn phòng công chứng. Chọn ngoại hình cho hồ sơ nhân vật giả định.</p></div><label class="city-nick">Tên nhân vật (không bắt buộc)<input id="cityNick" maxlength="40" autocomplete="off" placeholder="Nhập biệt danh"></label><div class="city-avatar-grid" role="group" aria-label="Ngoại hình">'+looks.map((name,i)=>'<button type="button" class="city-avatar-choice" data-art="'+i+'" aria-pressed="false"><img src="'+asset(i)+'" alt=""><span>'+name+'</span></button>').join('')+'</div><button type="button" class="go city-enter" id="cityEnter">Vào thành phố</button><button type="button" id="cityTry">Dùng nhân vật thử nghiệm</button><p>Hồ sơ mô phỏng: 23 tuổi, tốt nghiệp đại học luật. Đến VPCC Phúc Nguyên để thực hiện bài tuyển dụng NVVP-01.</p></section></div></div></section>';
  const inp=document.querySelector('#cityNick');inp.value=profile?.nickname??'';
  function update(){
   document.querySelectorAll('.city-avatar-choice').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.art)===selected)));
   document.querySelector('.city-preview-actor').src=asset(selected);
   document.querySelector('.city-preview-name').textContent=inp.value.trim()||looks[selected];
  }
  document.querySelectorAll('.city-avatar-choice').forEach(b=>b.addEventListener('click',()=>{selected=Number(b.dataset.art);update()}));
  inp.addEventListener('input',update);inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();document.querySelector('#cityEnter').click()}});
  document.querySelector('#cityEnter').onclick=()=>{if(!profile&&PNLProfile.read(previewActive())){load();at=PNLDaily.readPosition(profile.characterId);show('Đã tìm thấy nhân vật đã lưu.');return}profile={...profile,characterId:profile?.characterId??newId(),artIndex:selected,nickname:inp.value.trim().slice(0,40)||looks[selected],roleId:ROLE,careerStage:'initial',scenarioAge:23,scenarioEducation:'law-degree'};at='center';PNLDaily.position(profile.characterId,at);const persisted=write();show(!persisted?'Không lưu được nhân vật trên trình duyệt. Bạn vẫn có thể thử bản đồ.':'Đã lưu nhân vật trên trình duyệt này. Lần sau bạn có thể chơi tiếp.');};
  document.querySelector('#cityTry').onclick=tryCharacter;update();scrollTo(0,0)
 }

 function route(start,target){if(start===target)return [];const q=[[start]],seen=new Set([start]);while(q.length){const a=q.shift();for(const b of links[a.at(-1)]||[]){if(seen.has(b))continue;const p=[...a,b];if(b===target)return p.slice(1);seen.add(b);q.push(p)}}return []}
 function enterDestination(target){
  if(!destinations.includes(target)||moving)return;
  if(target!=='homes'){const block=PNLWardrobe.blockFor(profile.characterId,'outside');if(block){status(block,target);return}}
  try{const d=PNLDaily.touch(profile.characterId);if(d.life.done.sleep&&target!=='homes'){status('Nhân vật đã ngủ. Hãy về nhà hoặc chờ ngày mai.',target);return}if(at!==target){const sequence=route(at,target);if(!sequence.length)return;PNLDaily.travelTime(profile.characterId,Math.min(30,Math.max(3,sequence.length*2)),d.day);at=target;PNLDaily.position(profile.characterId,at);pos(at);centerView(at)}}catch(e){status(e.message,target);return}
  openPlace();
 }
 function move(target,enter=false){if(enter&&destinations.includes(target)){enterDestination(target);return}
  if(!nodes[target]||moving)return;if(target===at){status('Bạn đang ở '+titles[at]+'.');refresh();if(enter&&destinations.includes(at))openPlace();return}
  const sequence=route(at,target);if(!sequence.length)return;
try{const d=PNLDaily.touch(profile.characterId);if(d.life.done.sleep&&target!=='homes'){status('Nhân vật đã ngủ. Hãy quay về nhà hoặc chờ ngày mai.');return}PNLDaily.travelTime(profile.characterId,Math.min(30,Math.max(3,sequence.length*2)),d.day)}catch(e){status(e.message);return}const ticket=++frame;moving=true;status('Đang đi bộ đến '+titles[target]+'…',target);refresh();
  function step(){
   if(ticket!==frame||!document.querySelector('.city-character')){if(ticket===frame)moving=false;return}
   if(!sequence.length){moving=false;pos(at);refresh();status('Đã đến '+titles[at]+'.',at);if(enter&&destinations.includes(at))openPlace();return}
   const next=sequence.shift(),dist=Math.hypot(nodes[next][0]-nodes[at][0],(nodes[next][1]-nodes[at][1])*0.75),ms=previewActive()&&PNLDaily.TEST_MODE?Math.max(120,Math.min(420,dist*22)):Math.max(180,Math.min(850,dist*42));pos(next,ms);centerView(next);
   setTimeout(()=>{if(ticket!==frame)return;at=next;PNLDaily.position(profile.characterId,at);step()},ms+25)
  }step()
 }
 function direction(dx,dy){if(moving)return;const origin=nodes[at];const near=(links[at]||[]).map(id=>{const v=[nodes[id][0]-origin[0],nodes[id][1]-origin[1]],m=Math.hypot(...v)||1;return {id,score:(v[0]*dx+v[1]*dy)/m}}).filter(x=>x.score>0.05).sort((a,b)=>b.score-a.score);if(near.length)move(near[0].id);else status('Không có đường đi theo hướng này.')}
 const workplaceInfo={
 justice:{npc:'Chuyên viên Sở Tư pháp',task:'Tra cứu tiến độ hồ sơ nghề nghiệp',intro:'Chào bạn. Đây là quầy mô phỏng quản lý hồ sơ nghề luật. Bạn có thể kiểm tra giấy chứng nhận đã tích lũy và chuẩn bị bước tiếp theo.',options:['Xem hồ sơ cá nhân','Hỏi quy trình tiếp theo'],reply:'Sau tốt nghiệp, cần tiếp tục các bước tập sự, kiểm tra và điều kiện bổ nhiệm hoặc cấp chứng chỉ phù hợp từng nghề. Bản game chưa mở chức năng nộp hồ sơ bổ nhiệm.'},
 people:{npc:'Cán bộ một cửa',task:'Tiếp nhận yêu cầu hành chính',intro:'Tôi phụ trách hướng dẫn yêu cầu tại bộ phận một cửa. Hãy chọn việc bạn muốn thực hiện.',options:['Hỏi thủ tục và giấy tờ cần chuẩn bị','Yêu cầu ký ngay hồ sơ chưa kiểm tra'],reply:'Đúng quy trình: làm rõ loại việc, tra cứu thủ tục, kiểm tra giấy tờ và chuyển đúng bộ phận.'},
 court:{npc:'Thư ký Tòa án',task:'Tìm hiểu tiếp nhận hồ sơ tố tụng',intro:'Một người dân đến hỏi về hồ sơ tranh chấp. Bạn sẽ hướng dẫn bước nào?',options:['Làm rõ yêu cầu và hướng dẫn nộp hồ sơ đúng quy trình','Hứa trước kết quả xét xử'],reply:'Cần phân biệt hướng dẫn tiếp nhận với quyết định giải quyết vụ án; không hứa kết quả.'},
 prosecutor:{npc:'Cán bộ Viện kiểm sát',task:'Tìm hiểu công tác kiểm sát',intro:'Bạn đang tham quan bộ phận nghiệp vụ. Cần chuẩn bị gì khi được giao nghiên cứu một hồ sơ giả định?',options:['Đối chiếu tài liệu và lập danh sách vấn đề cần kiểm tra','Tự đưa kết luận khi chưa đọc hồ sơ'],reply:'Nghiên cứu hồ sơ, ghi nhận căn cứ và nội dung cần kiểm tra trước khi báo cáo người phụ trách.'},
 lawfirm:{npc:'Luật sư phụ trách',task:'Tiếp nhận khách hàng',intro:'Khách đến hỏi về tranh chấp hợp đồng. Bạn là người hỗ trợ tiếp nhận.',options:['Ghi nhận nhu cầu, tài liệu và chuyển luật sư phụ trách','Tự cam kết khách chắc chắn thắng'],reply:'Cần xác định yêu cầu và tôn trọng phạm vi nhiệm vụ. Khóa Luật sư tại Học viện mở lộ trình thực hành.'},
 company:{npc:'Chuyên viên pháp chế',task:'Rà soát hợp đồng nội bộ',intro:'Phòng kinh doanh chuyển dự thảo hợp đồng để kiểm tra. Bước đầu làm gì?',options:['Xác định đối tác, yêu cầu và tài liệu liên quan','Ký ngay thay lãnh đạo'],reply:'Rà soát hồ sơ và báo cáo người có thẩm quyền trước khi phát hành.'},
 bank:{npc:'Giao dịch viên ngân hàng',task:'Hướng dẫn giao dịch mô phỏng',intro:'Quầy ngân hàng sử dụng PN ảo. Ví hiện có được hiển thị trên hồ sơ; chưa hỗ trợ gửi/rút, chuyển khoản.',options:['Kiểm tra số dư ví PN','Yêu cầu chuyển tiền thật'],reply:'Số dư PN chỉ dành cho hoạt động trong thành phố, không phải tiền thật.'},
 school:{npc:'Nhân viên trường học',task:'Tham quan trường học',intro:'Trường học là địa điểm mở rộng trong thành phố.',options:['Hỏi thông tin','Yêu cầu cấp bằng thật'],reply:'Trường học hiện là điểm tham quan. Các khóa nghề luật được triển khai tại Học viện Tư pháp.'},
 gas:{npc:'Nhân viên trạm xăng',task:'Tham quan trạm xăng',intro:'Hiện nhân vật di chuyển bằng đường bộ; chức năng phương tiện chưa được mở.',options:['Xem thông tin','Yêu cầu mua phương tiện ngay'],reply:'Có thể đi bộ đến mọi địa điểm trong thành phố.'}
 };
 function venueShell(body,place,npc){body.innerHTML='<div class="venue-scene venue-'+place+'"><img class="venue-npc" src="'+asset(2)+'" alt=""><span class="venue-npc-name">'+npc+'</span></div><div class="venue-counter" id="venueCounter"></div>';return body.querySelector('#venueCounter')}
 function workplace(body,place,d){const w=workplaceInfo[place];if(!w)return;
  body.innerHTML='<section class="workplace-lobby"><div class="workplace-npc"><img src="'+asset(1)+'" alt=""><div><b>'+w.npc+'</b><small>'+w.task+'</small></div></div>'+w.options.map((o,i)=>'<button type="button" data-workchoice="'+i+'">'+o+'</button>').join('')+'<p id="workplaceReply" role="status"></p></section>';
  const drama=PNLCinematic.mount(body,{profile,npc:w.npc,npcIndex:1,scene:place==='court'?'venue-court-v5.webp':place==='justice'||place==='people'||place==='bank'?'venue-admin-v5.webp':'venue-office-v5.webp',line:w.intro});
  body.querySelectorAll('[data-workchoice]').forEach(btn=>btn.onclick=()=>{if(place==='justice'&&btn.dataset.workchoice==='0'){certificateView(body,PNLDaily.touch(profile.characterId),()=>workplace(body,place,PNLDaily.touch(profile.characterId)));return}const output=body.querySelector('#workplaceReply');output.textContent=(btn.dataset.workchoice==='0'||place==='justice'?w.reply:'Chưa phù hợp. '+w.reply)+(place==='bank'&&btn.dataset.workchoice==='0'?' Ví hiện có '+PNLDaily.money(PNLDaily.touch(profile.characterId).cash)+'.':'');drama.exchange(btn.textContent,output.textContent,btn.dataset.workchoice==='0'||place==='justice'?'speaking':'serious')});
 }
 function cafeVenue(body,d){
  const D=PNLDaily,root=venueShell(body,'cafe','Nhân viên quán cà phê'),day=d.day;
  const used=false;
  root.innerHTML=(d.today.tasks.coffee==='assigned'?'<section class="city-service-action"><b>Đơn của văn phòng</b><p>Trưởng VPCC nhờ mua 01 ly cà phê theo phiếu. Không trừ tiền cá nhân.</p><button id="officeCoffee">Nhận đơn 01 ly</button></section>':'')+'<section class="city-service-action"><b>Chào bạn, muốn uống gì hôm nay?</b><p>Ví: <strong id="cafeCash">'+D.money(d.cash)+'</strong> · Một đồ uống cá nhân/ngày.</p><div class="cafe-menu">'+D.cafeMenu.map(m=>'<button data-drink="'+m.id+'" '+(used||d.cash<m.cost?'disabled':'')+'><span>'+m.name+'</span><b>'+D.money(m.cost)+'</b></button>').join('')+'</div><p id="cafeFeedback" role="status">'+(used?'Bạn đã mua đồ uống cá nhân hôm nay.':'')+'</p></section>';
  const feedback=root.querySelector('#cafeFeedback');
  root.querySelector('#officeCoffee')?.addEventListener('click',()=>{try{D.advance(profile.characterId,'coffee','assigned','picked',day);refresh();cafeVenue(body,D.touch(profile.characterId));body.querySelector('#cafeFeedback').textContent='Đã nhận 1 ly cho văn phòng. Quay về bàn giao.'}catch(e){feedback.textContent=e.message}});
  root.querySelectorAll('[data-drink]').forEach(b=>b.onclick=()=>{try{const next=D.buyCafe(profile.characterId,b.dataset.drink,day);refresh();cafeVenue(body,next);body.querySelector('#cafeFeedback').textContent='Thanh toán thành công. Mời bạn thưởng thức đồ uống!'}catch(e){feedback.textContent=e.message}});
 }
 function openPlace(){
  if(moving||!destinations.includes(at))return;
  if(at==='homes'){showHome();return}
  if(at!=='homes'){const wb=PNLWardrobe.blockFor(profile.characterId,'outside');if(wb){status(wb,at);return}}
if(at==='notary'){try{const d=PNLDaily.touch(profile.characterId);if(d.life.clock>=PNLDaily.DAY_END){status('VPCC đã đóng cửa. Hãy về nhà nghỉ.');return}}catch(e){status(e.message);return}if(!write()){status('Không lưu được nhân vật.');return}PNLDaily.position(profile.characterId,'notary');location.href='hanh-trinh-nghe-luat-3d.html?entry=city&v=city11';return}
  const dialog=document.querySelector('#cityPlaceDialog'),body=document.querySelector('#cityPlaceBody');let d;
  try{d=PNLDaily.touch(profile.characterId)}catch(e){status(e.message);return}
  if(d.life.clock>=PNLDaily.DAY_END){status('Đã hết ngày. Hãy về nhà nghỉ.');return}
  if(!['cafe','post','academy','justice','people','court','prosecutor','lawfirm','company','bank'].includes(at)){const msg=PNLDaily.blocked(d,'personal',1);if(msg){status(msg);return}}
  if(workplaceInfo[at]&&!['school','gas'].includes(at)){const msg=PNLDaily.blocked(d,'work',1);if(msg){status(msg);return}}
  if(PNLIndoor.layouts[at]){
   const place=at,ticket=++frame;moving=false;scheduleRefresh=null;indoorHandle?.dispose();
   try{indoorHandle=PNLIndoor.mount({app,place,profile,exit:()=>{indoorHandle?.dispose();indoorHandle=null;at=place;PNLDaily.position(profile.characterId,at);show('Đã ra khỏi '+titles[at]+'.')},alive:()=>ticket===frame,onSpecial:(root,p,updateHUD)=>{const state=PNLDaily.touch(profile.characterId);if(p==='academy')showAcademy(root,state);else if(p==='lawfirm')PNLPractice.mount(root,profile.characterId,'lawyer',updateHUD,profile);else workplace(root,p,state)}});scrollTo(0,0)}catch(e){indoorHandle=null;show(e.message)}return
  }
  document.querySelector('#cityPlaceTitle').textContent=titles[at];
  if(at==='academy'){try{showAcademy(body,d);if(!dialog.open)dialog.showModal()}catch(e){status(e.message)}return}
  if(workplaceInfo[at]){if(!['school','gas'].includes(at)){const block=PNLDaily.blocked(d,'work',1);if(block){status(block);return}}workplace(body,at,d);if(!dialog.open)dialog.showModal();return}
  if(at==='cafe'){cafeVenue(body,d);if(!dialog.open)dialog.showModal();return}
  if(['shop','cinema','supermarket','pharmacy','library','gym'].includes(at)){try{const target=['shop','cinema','supermarket'].includes(at)?venueShell(body,at,{shop:'Nhân viên bán hàng',cinema:'Nhân viên bán vé',supermarket:'Thu ngân siêu thị'}[at]):body;PNLLife.service(target,at,profile,refresh);if(!dialog.open)dialog.showModal()}catch(e){status(e.message)}return}
  body.innerHTML=d.today.tasks.mail==='assigned'?'<section class="city-service-action"><b>Gửi thư bảo đảm</b><p>Phong bì niêm kín H-002, địa chỉ đã ghi trên phiếu gửi. Kiểm tra loại dịch vụ, không mở phong bì.</p><label><input type="radio" name="postOrder" value="registered"> Gửi bảo đảm, nhận biên nhận</label><label><input type="radio" name="postOrder" value="ordinary"> Gửi thư thường, không lấy biên nhận</label><button id="performErrand">Gửi thư</button></section><p id="placeFeedback" role="status"></p>':'<p>Quầy bưu điện. Nếu có nhiệm vụ gửi thư từ nhân viên lưu trữ, hãy mang phong bì tới đây.</p>';
  const errand=body.querySelector('#performErrand');if(errand)errand.onclick=()=>{const fb=body.querySelector('#placeFeedback');try{if(body.querySelector('input[name="postOrder"]:checked')?.value!=='registered'){fb.textContent='Chưa đúng yêu cầu. Kiểm tra lại phiếu giao việc.';return}PNLDaily.advance(profile.characterId,'mail','assigned','sent',d.day);errand.disabled=true;refresh();fb.textContent='Đã nhận biên nhận. Quay về nhân viên lưu trữ để bàn giao.'}catch(e){fb.textContent=e.message}};
  if(!dialog.open)dialog.showModal();
 }
 function certificateView(body,d,back){
  const D=PNLDaily;
  body.innerHTML='<section class="city-service-action"><h3>Hồ sơ cá nhân</h3><p>Văn bằng trong trò chơi · lưu theo nhân vật trên trình duyệt này.</p><div class="pnl-life-xp"><b>'+d.total+' EXP</b><small> Nghề nghiệp '+d.careerExp+' · Đời sống '+d.lifeExp+'</small><p>Hôm nay +'+d.todayLifeExp+' EXP đời sống</p>'+(d.lifeExpAwards.map(a=>'<div>'+a.name+' <b>+'+a.exp+' EXP</b></div>').join('')||'<small>Chưa có hoạt động được ghi nhận hôm nay.</small>')+'</div><div id="certList"></div><button id="certBack">Quay lại</button></section>';
  const list=body.querySelector('#certList');
  const saved=document.createElement('p');
  saved.textContent=previewActive()?'Đang dùng nhân vật thử. Chọn Về nhân vật chính để chơi tiếp.':PNLProfile.read(false)?.characterId===profile.characterId?'Đã lưu nhân vật trên trình duyệt này. Khi cập nhật, hãy mở lại bằng cùng trình duyệt và giữ dữ liệu trang web.':'Chưa lưu được nhân vật trên trình duyệt này.';
  list.before(saved);
  if(!d.certificates.length)list.textContent='Chưa có giấy chứng nhận tốt nghiệp. Hãy hoàn thành 3 lớp của một khóa tại Học viện.';
  d.certificates.forEach(cert=>{const item=document.createElement('article');item.className='academy-cert';const title=document.createElement('b');title.textContent=cert.title;const name=document.createElement('p');name.textContent=profile.nickname+' · '+cert.issuedOn;const code=document.createElement('small');code.textContent=cert.id;const download=document.createElement('button');download.type='button';download.textContent='Lưu giấy chứng nhận';download.onclick=()=>{const blob=new Blob([cert.title+'\nNhân vật: '+profile.nickname+'\nNgày cấp mô phỏng: '+cert.issuedOn+'\nMã hồ sơ: '+cert.id+'\nĐã hoàn thành 3 lớp và đạt sát hạch.\nChỉ dùng trong PNL, không có giá trị pháp lý.'],{type:'text/plain;charset=utf-8'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=cert.id+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};item.append(title,name,code,download);list.append(item)});
  body.querySelector('#certBack').onclick=back;
 }
 function showAcademy(body,d,message=''){
  const D=PNLDaily;
  body.innerHTML='<div class="academy-banner"><div><b>Học viện Tư pháp</b><p>Chương trình trải nghiệm nghề luật</p></div><span>'+D.clockText(d.life.clock)+'</span></div><p>'+ (D.TEST_MODE?'Đang mở trải nghiệm mọi giờ đến hết 20/12/2026. Từ 21/12: 17:30–22:00.':'17:30–22:00.')+' 30 phút/lớp · 1 lớp/ngày · tình huống chuyên môn, đạt 5/5 câu. Bối cảnh pháp luật ngày 18/12/2026. Các điều kiện, lịch rút gọn và giấy chứng nhận chỉ dùng trong game.</p><div class="academy-grid">'+D.academyTracks.map(t=>{const r=d.academyRecords[t.id],n=Object.keys(r?.completed||{}).length;return '<button class="academy-track" data-track="'+t.id+'"><strong>'+t.name+'</strong><span>'+(n===3?'✓ Tốt nghiệp':r?.enrolled?n+'/3 lớp':'Kiểm tra đầu vào')+'</span><i style="--progress:'+n/3*100+'%"></i></button>'}).join('')+'</div><button id="academyCert">Hồ sơ & giấy chứng nhận ('+d.certificates.length+')</button><p id="academyFeedback" role="status"></p>';
  PNLCinematic.mount(body,{profile,npc:'Cán bộ đào tạo',line:'Chào bạn. Hãy chọn lộ trình nghề nghiệp, hoàn thành sát hạch đầu vào rồi tham gia các lớp chuyên môn.'});
  body.querySelector('#academyFeedback').textContent=message;
  body.querySelector('#academyCert').onclick=()=>certificateView(body,D.touch(profile.characterId),()=>showAcademy(body,D.touch(profile.characterId)));
  body.querySelectorAll('[data-track]').forEach(b=>b.onclick=()=>showTrack(body,D.touch(profile.characterId),b.dataset.track));
 }
 function showTrack(body,d,id,message=''){
  const D=PNLDaily,t=D.academyTracks.find(t=>t.id===id),record=d.academyRecords[id];if(!t)return;
  const back='<button type="button" id="academyBack">← Chọn khóa học</button>';
  if(!record?.enrolled){
   const qs=D.academyEntry();
   body.innerHTML=back+'<section class="city-service-action"><h3>Sát hạch đầu vào · '+t.name+'</h3><p>Hồ sơ giả định và bài kiểm tra nền tảng tư duy pháp lý. Không cung cấp dữ liệu cá nhân hoặc sức khỏe thật.</p>'+['Nhân vật là công dân Việt Nam','Nhân vật đã tốt nghiệp cử nhân luật','Nhân vật đáp ứng điều kiện sức khỏe mô phỏng'].map((v,i)=>'<label><input type="checkbox" data-entry="'+i+'"> '+v+'</label>').join('')+'<h3>Phần sát hạch · 5 câu</h3>'+qs.map((q,i)=>'<fieldset class="academy-question"><legend>Câu '+(i+1)+'</legend><p>'+q.prompt+'</p>'+q.options.map((o,j)=>'<label><input type="radio" name="entryQ'+i+'" value="'+j+'"> '+o+'</label>').join('')+'<p data-entry-feedback="'+i+'"></p></fieldset>').join('')+'<button id="academyEnroll">Nộp bài và đăng ký</button><p id="academyFeedback" role="status"></p></section>';
   body.querySelector('#academyEnroll').onclick=()=>{try{
     const checked=[...body.querySelectorAll('[data-entry]')].map(el=>el.checked),answers=qs.map((q,i)=>{const a=body.querySelector('input[name="entryQ'+i+'"]:checked');return a?Number(a.value):null});
     if(!checked.every(Boolean)||answers.includes(null)){body.querySelector('#academyFeedback').textContent='Xác nhận hồ sơ và trả lời đủ 5 câu.';return}
     qs.forEach((q,i)=>body.querySelector('[data-entry-feedback="'+i+'"]').textContent=(answers[i]===q.correct?'✓ Đúng. ':'Chưa đúng. ')+q.feedback);
     showTrack(body,D.academyEnroll(profile.characterId,id,checked,d.day,answers),id,'Đạt sát hạch đầu vào. Có thể vào lớp học.');
   }catch(e){body.querySelector('#academyFeedback').textContent=e.message}};
  }else{
   const n=Object.keys(record.completed).length,cert=D.academyCert(t,record);
   body.innerHTML=back+'<section class="academy-banner"><div><b>'+t.name+'</b><p>'+n+'/3 lớp · '+(n*5+(cert?10:0))+' EXP</p></div></section><p>Đạt mỗi lớp +5 EXP, tốt nghiệp +10 EXP. Không cộng lặp.</p>'+D.academyClasses.map(c=>{const done=record.completed[c.id],block=D.academyBlocked(d,id,c.id),session=d.life.plan.academy;return '<section class="city-service-action"><b>'+c.name+'</b><p>'+(done?'✓ Đạt ngày '+done:block||'30 phút · 5 tình huống sát hạch')+'</p><button data-class="'+c.id+'" '+(done||block?'disabled':'')+'>'+(done?'Đã hoàn thành':session?.track===id&&session?.classId===c.id?'Tiếp tục lớp':'Vào lớp')+'</button></section>'}).join('')+(cert?'<button id="academyAward">Nhận giấy chứng nhận tốt nghiệp</button>'+ (id==='lawyer'?'<p>Tiếp theo, đến bàn tuyển dụng và tập sự của Công ty luật.</p>':id==='notary'?'<p>Tiếp theo, đến VPCC và chọn Hồ sơ và tập sự.</p>':''):'')+(!D.TEST_MODE&&d.life.clock<D.skillStart&&!d.life.done.sleep?'<button id="academyWait">Chờ đến 17:30</button>':'')+'<p id="academyFeedback" role="status"></p>';
   body.querySelector('#academyAward')?.addEventListener('click',()=>certificateView(body,D.touch(profile.characterId),()=>showTrack(body,D.touch(profile.characterId),id)));
   body.querySelector('#academyWait')?.addEventListener('click',()=>{try{const n=D.waitUntil(profile.characterId,D.skillStart,d.day);refresh();showTrack(body,n,id)}catch(e){body.querySelector('#academyFeedback').textContent=e.message}});
   body.querySelectorAll('[data-class]').forEach(b=>b.onclick=()=>{try{const next=D.academyStart(profile.characterId,id,b.dataset.class,d.day);indoorHandle?.seatForLesson();refresh();showLesson(body,next,id,b.dataset.class)}catch(e){body.querySelector('#academyFeedback').textContent=e.message}});
  }
  body.querySelector('#academyBack').onclick=()=>showAcademy(body,D.touch(profile.characterId));body.querySelector('#academyFeedback').textContent=message;
 }
 function showLesson(body,d,id,cid){
  const D=PNLDaily,lesson=D.academyLesson(id,cid);
  body.innerHTML='<button id="lessonBack">← Về khóa học</button><section class="city-service-action"><h3>'+lesson.name+'</h3><p>'+lesson.track.name+' · Nội dung học</p><ul>'+lesson.notes.map(n=>'<li>'+n+'</li>').join('')+'</ul><p><a target="_blank" rel="noopener" href="'+lesson.track.url+'">'+lesson.track.source+'</a></p><button id="lessonExam">Học xong · làm 5 câu sát hạch</button></section>';
  PNLCinematic.mount(body,{profile,npc:'Giảng viên',focusPoint:[50,42],line:'Hôm nay chúng ta học '+lesson.name.toLowerCase()+'. Hãy đọc căn cứ, xác định vấn đề từ dữ kiện và lựa chọn phương án có thể bảo vệ bằng lập luận.'});
  body.querySelector('#lessonBack').onclick=()=>showTrack(body,D.touch(profile.characterId),id);
  body.querySelector('#lessonExam').onclick=()=>{
   body.innerHTML='<button id="lessonBack">← Xem lại bài học</button><h3>Sát hạch · '+lesson.name+'</h3>'+lesson.questions.map((q,i)=>'<fieldset class="academy-question"><legend>Câu '+(i+1)+'</legend><p>'+q.prompt+'</p>'+q.options.map((o,j)=>'<label><input type="radio" name="acadQ'+i+'" value="'+j+'"> '+o+'</label>').join('')+'<p data-feedback="'+i+'"></p></fieldset>').join('')+'<button id="academySubmit">Nộp bài</button><p id="academyFeedback" role="status"></p>';
   body.querySelector('#lessonBack').onclick=()=>showLesson(body,D.touch(profile.characterId),id,cid);
   body.querySelector('#academySubmit').onclick=()=>{const fb=body.querySelector('#academyFeedback');try{const answers=lesson.questions.map((q,i)=>{const a=body.querySelector('input[name="acadQ'+i+'"]:checked');return a?Number(a.value):null});if(answers.includes(null)){fb.textContent='Trả lời đủ 5 câu.';return}let score=0;lesson.questions.forEach((q,i)=>{const yes=answers[i]===q.correct;score+=Number(yes);body.querySelector('[data-feedback="'+i+'"]').textContent=(yes?'✓ Đúng. ':'Chưa đúng. ')+q.feedback});if(score!==5){fb.textContent='Đạt '+score+'/5. Đọc nhận xét và thử lại.';return}const before=D.touch(profile.characterId),next=D.academyPass(profile.characterId,id,cid,answers,d.day);refresh();showTrack(body,next,id,'✓ Hoàn thành lớp · +'+(next.academyExp-before.academyExp)+' EXP.'+(next.certificates.length>before.certificates.length?' Đã cấp giấy chứng nhận!':''))}catch(e){fb.textContent=e.message}};
  };
 }
 function show(message){
  PNLCinematic.stop();indoorHandle?.dispose();indoorHandle=null;disconnectDistrict();scheduleRefresh=null;frame++;moving=false;insideHome=false;setNav('city');if(!profile){create();return}
  if(!nodes[at]){at=oldRoads[at]||'center';PNLDaily.position(profile.characterId,at)}
  const label=p=>p.id==='center'?'<span class="city-landmark park" style="left:'+p.x+'%;top:'+p.y+'%">'+p.name+'</span>':'<button type="button" class="city-landmark city-destination" data-dest="'+p.id+'" style="left:'+p.x+'%;top:'+p.y+'%" aria-label="Đi bộ đến '+p.name+'">'+p.name+'</button>';
  app.innerHTML='<section class="city-area"><div class="city-head"><div><h2>Thành phố thực hành nghề luật</h2><p>Chạm vào tòa nhà để vào thẳng; chạm đường để đi bộ.</p></div></div><section class="city-map-card"><div class="city-map-top"><div class="city-profile"><img class="city-profile-thumb" src="'+PNLWardrobe.sprite(profile.characterId,profile.artIndex)+'" alt=""><div><b id="cityNickname"></b><small id="cityWallet"></small></div></div><div class="city-map-actions"><button type="button" id="cityTasksToggle" aria-expanded="false">Nhiệm vụ</button><button type="button" id="cityCenter">Công viên</button><button type="button" id="cityDocuments">Hồ sơ</button><button type="button" id="cityTry">'+(previewActive()?'Về nhân vật chính':'Thử nhanh')+'</button>'+(previewActive()&&PNLDaily.TEST_MODE?'<button id="cityNextDay">Ngày thử mới</button>':'')+'<button type="button" id="cityChange">Đổi nhân vật</button></div></div><div class="city-map-scroll" tabindex="0" aria-label="Bản đồ thành phố"><div class="city-map-world city-expanded city-merged city-plan-v4"><img class="city-map-bg" decoding="async" src="'+PNLLife.art('city-plan-v4.webp')+'" alt="Khuôn viên thành phố thực hành nghề luật 2.5D">'+places.map(label).join('')+streetPeople.map((g,i)=>{const [x,y]=nodes[g.route[0]];return '<div class="city-pedestrian" data-pedestrian="'+i+'" style="left:'+x+'%;top:'+y+'%"><img src="'+asset(g.look)+'" alt="Người đi đường">'+(g.talk&&i===5?'<span>Chào bạn!</span>':'')+'</div>'}).join('')+Object.entries(nodes).map(([k,[x,y]])=>'<button class="city-move-point" type="button" data-node="'+k+'" style="left:'+x+'%;top:'+y+'%" aria-label="Đi bộ tới '+titles[k]+'">·</button>').join('')+'<div class="city-character-shadow"></div><img class="city-character" src="'+PNLWardrobe.sprite(profile.characterId,profile.artIndex)+'" alt="Nhân vật của bạn"><span class="city-player-tag"></span><div id="cityStatus" class="city-scene-notice" role="status" aria-live="polite" hidden></div></div></div></section><dialog id="cityPlaceDialog" class="city-place-dialog"><div class="city-place-head"><h2 id="cityPlaceTitle"></h2><button id="cityClosePlace" aria-label="Đóng">×</button></div><div id="cityPlaceBody"></div></dialog></section>';
  const scroll=document.querySelector('.city-map-scroll'),layout=document.createElement('div'),panel=document.createElement('aside');layout.className='city-play-layout';panel.className='city-task-panel';panel.id='cityTasks';panel.hidden=true;panel.innerHTML='<div class="city-task-head"><b>Nhiệm vụ gợi ý</b><button type="button" id="cityTasksClose" aria-label="Ẩn nhiệm vụ">×</button></div><div class="city-task-content"></div>';scroll.before(layout);layout.append(scroll,panel);const toggle=document.querySelector('#cityTasksToggle');const setTasks=open=>{panel.hidden=!open;toggle.setAttribute('aria-expanded',String(open));layout.classList.toggle('task-open',open);if(open)refresh()};toggle.onclick=()=>setTasks(panel.hidden);panel.querySelector('#cityTasksClose').onclick=()=>setTasks(false);
  PNLWardrobe.renderSprite?.(document.querySelector('.city-character'),profile.characterId,profile.artIndex);PNLWardrobe.renderSprite?.(document.querySelector('.city-profile-thumb'),profile.characterId,profile.artIndex);
  const clockHost=document.createElement('div');document.querySelector('.city-profile>div').append(clockHost);scheduleRefresh=PNLSchedule.mount(clockHost,profile.characterId,()=>at==='cafe'?'cafe':'city',refresh);
  document.querySelector('#cityNickname').textContent=profile.nickname+(previewActive()?' · Thử nghiệm':'');document.querySelector('.city-player-tag').textContent=profile.nickname;status(message||'Bạn đang ở '+titles[at]+'.');
  document.querySelector('#cityTry').onclick=previewActive()?normalCharacter:tryCharacter;document.querySelector('#cityNextDay')?.addEventListener('click',previewDay);document.querySelector('#cityDocuments').onclick=()=>{const dialog=document.querySelector('#cityPlaceDialog');document.querySelector('#cityPlaceTitle').textContent='Hồ sơ nhân vật';certificateView(document.querySelector('#cityPlaceBody'),PNLDaily.touch(profile.characterId),()=>dialog.close());dialog.showModal()};document.querySelector('#cityChange').onclick=create;document.querySelector('#cityCenter').onclick=()=>move('center');
  document.querySelector('#cityClosePlace').onclick=()=>document.querySelector('#cityPlaceDialog').close();
  document.querySelectorAll('[data-dest]').forEach(b=>b.onclick=()=>enterDestination(b.dataset.dest));
  const pedestrianFrame=frame;let pedestrianStep=0;if(!matchMedia('(prefers-reduced-motion: reduce)').matches){const timer=setInterval(()=>{if(frame!==pedestrianFrame&&!document.querySelector('.city-map-world')||!document.querySelector('[data-pedestrian]')){clearInterval(timer);return}pedestrianStep++;document.querySelectorAll('[data-pedestrian]').forEach(el=>{const g=streetPeople[Number(el.dataset.pedestrian)];const [x,y]=nodes[g.route[pedestrianStep%g.route.length]];el.style.left=x+'%';el.style.top=y+'%'})},3500);const map=document.querySelector('.city-map-world');const check=new MutationObserver(()=>{if(!map.isConnected){clearInterval(timer);check.disconnect()}});check.observe(app,{childList:true})}

  document.querySelectorAll('.city-move-point').forEach(b=>b.onclick=()=>move(b.dataset.node));
  const dirs={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]};document.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>direction(...dirs[b.dataset.dir]));
  const world=document.querySelector('.city-map-world');world.onclick=e=>{if(e.target.closest('button')||moving)return;const rect=world.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width*100,y=(e.clientY-rect.top)/rect.height*100;let close=Object.keys(nodes).map(id=>[id,Math.hypot(nodes[id][0]-x,nodes[id][1]-y)]).sort((a,b)=>a[1]-b[1])[0];if(close&&close[1]<6)move(close[0]);else status('Chọn một điểm đường màu xanh để đi bộ.')};
  world.parentElement.onkeydown=e=>{const map={ArrowLeft:dirs.left,ArrowRight:dirs.right,ArrowUp:dirs.up,ArrowDown:dirs.down,a:dirs.left,d:dirs.right,w:dirs.up,s:dirs.down};if(map[e.key]&&!document.querySelector('#cityPlaceDialog').open){e.preventDefault();direction(...map[e.key])}};
  pos(at);refresh();scrollTo(0,0);watchDistrict();requestAnimationFrame(()=>centerView())
 }
 function showHome(){
  indoorHandle?.dispose();indoorHandle=null;disconnectDistrict();scheduleRefresh=null;if(!profile)return create();const ticket=++frame;moving=false;insideHome=true;at='homes';setNav('city');PNLDaily.position(profile.characterId,'homeInterior');
  function exit(){const wb=PNLWardrobe.blockFor(profile.characterId,'outside');if(wb){const n=document.querySelector('#homeStatus');if(n)n.textContent=wb;return}try{const d=PNLDaily.touch(profile.characterId);if(d.life.plan.armed)PNLDaily.armSleep(profile.characterId,d.day,false)}catch(e){const n=document.querySelector('#homeStatus');if(n)n.textContent=e.message;return}insideHome=false;at='homes';PNLDaily.position(profile.characterId,at);show('Bạn đã ra khỏi nhà, đang ở khu dân cư.')}
  try{PNLLife.mountHome({app,profile,asset,exit,alive:()=>ticket===frame&&insideHome});scrollTo(0,0)}catch(e){insideHome=false;PNLDaily.position(profile.characterId,'homes');show(e.message)}
 }
 load();if(profile){at=PNLDaily.readPosition(profile.characterId);if(at==='homeInterior'){insideHome=true;at='homes'}}
 return {home:()=>insideHome?showHome():show(),creator:create,walkOffice:()=>{if(insideHome){const wb=PNLWardrobe.blockFor(profile.characterId,'outside');if(wb){const n=document.querySelector('#homeStatus');if(n)n.textContent=wb;return}try{const d=PNLDaily.touch(profile.characterId);if(d.life.plan.armed)PNLDaily.armSleep(profile.characterId,d.day,false)}catch(e){const n=document.querySelector('#homeStatus');if(n)n.textContent=e.message;return}insideHome=false;at='homes';PNLDaily.position(profile.characterId,at)}if(!document.querySelector('.city-map-world'))show();if(profile)move('notary')}};
})();
function cityHome(){PNCity.home()}
cityHome();



