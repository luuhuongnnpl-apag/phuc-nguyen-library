'use strict';
// City module only: no mutation of practice scenarios, progress, or PNL access.
const PNCity = (() => {
 const KEY='pnl.city.profile.v1';
 const ASSET='assets/pnl-city/';
 const looks=['An','Minh','Linh','Nam','Hương','Khánh'];
 const ROLE='NVVP'; // Fixed initial career track: office employee. Recruitment approval is not simulated by avatar creation.
 const newId=()=>'city-'+(globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10));
 const cityPlaces=[
  {id:'academy',name:'Học viện Tư pháp',x:29,y:17},
  {id:'justice',name:'Sở Tư pháp H',x:60.5,y:17},
  {id:'people',name:'UBND tỉnh H',x:84,y:17},
  {id:'notary',name:'VPCC Phúc Nguyên',x:32,y:42},
  {id:'park',name:'Công viên trung tâm',x:70.5,y:40.5},
  {id:'homes',name:'Khu dân cư',x:18,y:70},
  {id:'gas',name:'Trạm xăng',x:51.5,y:70.5},
  {id:'school',name:'Trường học',x:84,y:70},
  {id:'cafe',name:'Quán cà phê',x:8,y:47}
 ];
 // Coordinates correspond to the clean 1585×992 backplate. The optional
 // park entrance waypoint is on the paved promenade, not in the fountain or buildings.
 const nodes={center:[69.25,51.8],entrance:[67.7,57.4]};
 const links={center:['entrance'],entrance:['center']};
 let profile=null,selected=0,at='center',moving=false,frame=0;
 function load(){
  try {const raw=JSON.parse(localStorage.getItem(KEY)||'null');
   if(raw&&Number.isInteger(raw.artIndex)&&raw.artIndex>=0&&raw.artIndex<looks.length&&typeof raw.nickname==='string')profile={characterId:typeof raw.characterId==='string' && raw.characterId.startsWith('city-')?raw.characterId:newId(),artIndex:raw.artIndex,nickname:raw.nickname.trim().slice(0,40)||looks[raw.artIndex],roleId:ROLE,careerStage:'initial',scenarioAge:23,scenarioEducation:'law-degree'};
  } catch{}
 }
 function write(){try{localStorage.setItem(KEY,JSON.stringify(profile));return true}catch{return false}}
 function asset(i){return ASSET+'chibi-'+i+'.webp'}
 function centerView(){const sc=document.querySelector('.city-map-scroll'),world=document.querySelector('.city-map-world');if(!sc||!world)return;sc.scrollLeft=world.clientWidth*nodes[at][0]/100-sc.clientWidth/2}
 function pos(node){
  const [x,y]=nodes[node]; const actor=document.querySelector('.city-character'),shadow=document.querySelector('.city-character-shadow'),tag=document.querySelector('.city-player-tag');if(!actor||!shadow||!tag)return;
  for(const el of [actor,shadow,tag])el.style.left=x+'%';
  actor.style.top=y+'%';shadow.style.top=y+'%';tag.style.top=(y-8.1)+'%';
  document.querySelectorAll('.city-move-point').forEach(b=>{b.setAttribute('aria-current',String(b.dataset.node===node));b.disabled=moving});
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
  document.querySelector('#cityEnter').onclick=()=>{profile={characterId:profile?.characterId??newId(),artIndex:selected,nickname:inp.value.trim().slice(0,40)||looks[selected],roleId:ROLE,careerStage:'initial',scenarioAge:23,scenarioEducation:'law-degree'};at='center';const persisted=write();show(!persisted?'Không lưu được nhân vật trên trình duyệt. Bạn vẫn có thể thử bản đồ.':'Bạn đã đến công viên trung tâm.');};
  update();scrollTo(0,0)
 }
 function move(target){
  if(!links[target]||moving||target===at)return;
  const sequence=links[at].includes(target)?[target]:['center',target],ticket=++frame;
  moving=true;document.querySelectorAll('.city-move-point').forEach(b=>b.disabled=true);
  function step(){
   if(ticket!==frame||!document.querySelector('.city-character')){moving=false;return}
   if(!sequence.length){moving=false;pos(at);document.querySelector('#cityStatus').textContent='Bạn đang ở công viên trung tâm.';return}
   at=sequence.shift();pos(at);setTimeout(step,580)
  }
  step()
 }
 function show(message='Bạn đang ở công viên trung tâm.'){
  frame++;moving=false;setNav('city');if(!profile){create();return}
  // All non-park destinations remain visual placeholders until their interiors are approved.
  app.innerHTML='<section class="city-area"><div class="city-head"><div><h2>Thành phố thực hành nghề luật</h2><p>Điểm xuất phát: Công viên trung tâm · Lộ trình nhân viên văn phòng</p></div></div><section class="city-map-card"><div class="city-map-top"><div class="city-profile"><img class="city-profile-thumb" src="'+asset(profile.artIndex)+'" alt=""><div><b id="cityNickname"></b><small>Lộ trình NVVP · Công viên</small></div></div><div class="city-map-actions"><button type="button" id="cityCenter">Về công viên</button><button type="button" id="cityChange">Đổi nhân vật</button></div></div><div class="city-map-scroll" tabindex="0" aria-label="Bản đồ thành phố; cuộn ngang để xem các khu vực"><div class="city-map-world"><img class="city-map-bg" src="'+ASSET+'city-map-v1.webp" alt="Thành phố 2.5D với công viên trung tâm, các công trình, nhà dân và đường phố">'+cityPlaces.map(p=>p.id==='notary'?'<button type="button" class="city-landmark city-notary-entry" id="cityNotary" style="left:'+p.x+'%;top:'+p.y+'%;pointer-events:auto;cursor:pointer;background:#16644e;color:white;border:2px solid #bce6ba;z-index:14;padding:7px 10px;border-radius:8px;box-shadow:0 0 0 4px #d6f5cb55" aria-label="Vào Văn phòng công chứng Phúc Nguyên">'+p.name+' · Vào</button><button type="button" id="cityNotaryBuilding" aria-label="Vào tòa nhà Văn phòng công chứng Phúc Nguyên" title="Vào VPCC Phúc Nguyên" style="position:absolute;left:22%;top:34%;width:19%;height:20%;z-index:12;border:0;background:transparent;cursor:pointer"></button>':'<span class="city-landmark '+(p.id==='park'?'park':'')+'" style="left:'+p.x+'%;top:'+p.y+'%">'+p.name+'</span>').join('')+Object.entries(nodes).map(([k,[x,y]])=>'<button class="city-move-point" type="button" data-node="'+k+'" style="left:'+x+'%;top:'+y+'%" aria-label="Đi đến '+({center:'giữa công viên',entrance:'lối vào công viên'}[k])+'">·</button>').join('')+'<div class="city-character-shadow"></div><img class="city-character" src="'+asset(profile.artIndex)+'" alt="Nhân vật của bạn"><span class="city-player-tag">Bạn</span></div></div><div class="city-map-foot"><span id="cityStatus" role="status"></span><span class="city-map-scrolling-hint">Vuốt ngang để xem toàn thành phố</span></div></section><section class="city-wait"><h3>Địa điểm chờ mở rộng</h3><div class="city-wait-list">'+cityPlaces.filter(p=>p.id!=='park'&&p.id!=='notary').map(p=>'<span>'+p.name+'</span>').join('')+'</div></section></section>';
  document.querySelector('#cityNickname').textContent=profile.nickname;
  document.querySelector('#cityStatus').textContent=message+' Chọn tòa nhà VPCC Phúc Nguyên để vào văn phòng.';
  const enterOffice=()=>{if(!write()){document.querySelector('#cityStatus').textContent='Không lưu được nhân vật. Hãy cho phép lưu dữ liệu trên trình duyệt trước khi vào.';return}location.href='hanh-trinh-nghe-luat-3d.html?entry=city'};document.querySelector('#cityNotary').onclick=enterOffice;document.querySelector('#cityNotaryBuilding').onclick=enterOffice;
  document.querySelector('#cityChange').onclick=create;
  document.querySelector('#cityCenter').onclick=()=>{if(at!=='center'&&!moving)move('center');centerView()};
  document.querySelectorAll('.city-move-point').forEach(b=>b.onclick=()=>move(b.dataset.node));
  pos(at);scrollTo(0,0);requestAnimationFrame(centerView)
 }
 load();
 return {home:show,creator:create};
})();
function cityHome(){PNCity.home()}
cityHome();
