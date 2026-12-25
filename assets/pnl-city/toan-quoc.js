'use strict';
function mountToanQuoc({app,profile,exit,alive,onSpecial,lawyers}){
 const A='assets/pnl-city/',id=profile.characterId;
 const people=[
  {...lawyers[2],id:'ha',name:'Luật sư Hà',x:11,role:'Luật sư hướng dẫn · giao và rà soát việc tập sự',line:'Chào Hứa. Chị là luật sư hướng dẫn của em. Em có thể hỏi chị về phạm vi việc được giao và cách báo cáo kết quả.',topics:[['Phạm vi công việc','Em hỗ trợ nghiên cứu hồ sơ, sắp xếp thông tin và chuẩn bị dự thảo. Chị sẽ kiểm tra trước khi nội dung được gửi khách.'],['Thông tin còn thiếu','Ghi rõ điều chưa biết hoặc còn mâu thuẫn rồi báo chị; em chưa cần tự kết luận vụ việc.']]},
  {id:'huong',name:'Luật sư Hương',x:27,role:'Luật sư · tư vấn và rà soát dự thảo',line:'Tôi phụ trách lịch tư vấn trực tiếp và rà soát dự thảo trong hồ sơ được phân công.',topics:[['Chuẩn bị buổi tư vấn','Xác nhận thời gian, yêu cầu của khách và danh sách tài liệu đã nhận. Nếu còn thiếu, ghi thành câu hỏi để luật sư phụ trách làm rõ.'],['Rà soát dự thảo','Đối chiếu tên, ngày tháng và dữ kiện trong dự thảo với tài liệu nguồn; đánh dấu chỗ chưa khớp để tôi kiểm tra.']]},
  {...lawyers[1],id:'chung',name:'Luật sư Chung',x:42.3,role:'Luật sư · nghiên cứu hồ sơ và căn cứ',line:'Tôi phụ trách nghiên cứu hồ sơ. Khi hỗ trợ, hãy ghi rõ tài liệu nào cung cấp từng dữ kiện.',topics:[['Lập bảng sự kiện','Sắp xếp sự kiện theo thời gian, ghi nguồn của từng mốc và đánh dấu nội dung còn cần xác minh.'],['Tra cứu căn cứ','Ghi tên văn bản, điều khoản và câu hỏi pháp lý cần kiểm tra; gửi kết quả để tôi rà soát.']]},
  {...lawyers[0],id:'thuong',name:'Luật sư Thương',x:58.6,role:'Luật sư · chuẩn bị tài liệu và theo dõi hồ sơ',line:'Tôi phụ trách chuẩn bị tài liệu và theo dõi tiến độ các hồ sơ được giao.',topics:[['Danh sách tài liệu','Lập danh sách tài liệu đã nhận, còn thiếu và người cần liên hệ; mang tôi kiểm tra trước khi gửi khách.'],['Theo dõi tiến độ','Cập nhật việc đã làm, việc đang chờ và thời hạn; báo luật sư phụ trách nếu có nguy cơ trễ.']]},
  {...lawyers[3],id:'son',name:'Luật sư Sơn',x:73.6,role:'Luật sư · làm việc cùng khách hàng',line:'Tôi phụ trách một số buổi làm việc với khách hàng. Em có thể đi cùng khi được phân công.',topics:[['Ghi nhận buổi làm việc','Ghi câu hỏi, câu trả lời và tài liệu khách hẹn bổ sung. Nếu khách nêu yêu cầu mới, chuyển lại cho tôi xác nhận.'],['Khi chưa rõ yêu cầu','Hỏi lại để ghi nhận chính xác; không hứa trước kết quả và không tự đưa ý kiến cuối cùng cho khách.']]}
 ].map(p=>({...p,y:49,portraitY:36}));
 const personal={id:'personal',name:'Bàn Đoàn Gia Hứa',x:89,y:49,look:profile.artIndex,line:'Đây là bàn làm việc của Đoàn Gia Hứa. Bạn có thể xem công việc, gặp luật sư hoặc đến máy photocopy.'};
 const director={id:'director',name:'Giám đốc Vũ Hùng',portraitY:34,x:29.5,y:49,role:'Giám đốc Công ty luật Toàn Quốc',line:'Chào Hứa. Anh điều hành công ty và phân công luật sư phụ trách từng hồ sơ. Em trao đổi với luật sư hướng dẫn trước khi xử lý việc chuyên môn.'};
 const calls=[11,27.5,45].map((x,i)=>({x,y:42,portraitY:28,id:['call1','cashier','call3'][i],name:['Thảo','Quỳnh','Phương'][i],role:['Tiếp nhận cuộc gọi','Điều phối lịch hẹn · hỗ trợ thanh toán','Xác nhận lịch tư vấn'][i],line:['Tôi đang ghi nhận yêu cầu ban đầu để chuyển luật sư phụ trách.','Tôi là Quỳnh, phụ trách điều phối lịch hẹn và hỗ trợ thanh toán. Tôi không tư vấn pháp lý.','Tôi đang xác nhận lịch tư vấn với khách.'][i]}));
 const zones={legal:['Khu nghiệp vụ luật sư','admin','work'],consult:['Khu tư vấn','calls','guest']};
 // Reference scales are measured against each illustration's chairs and seated staff.
 const rooms={
  lobby:{name:'Hành lang · Lễ tân',art:'art26-hall',scale:32,staff:[{id:'reception',name:'Lễ tân Mai',x:49,y:50,look:0,line:'Chào bạn đến Công ty luật Toàn Quốc. Bạn muốn gặp ai hoặc đến khu vực nào?'}],doors:[['admin','Giám đốc',14,17],['work','Luật sư',33,17],['calls','Tư vấn 1',67,17],['guest','Tư vấn 2',86,17]]},
  admin:{name:'Phòng Giám đốc',zone:'legal',scale:32,staff:[director],doors:[['work','Phòng luật sư',83,58]]},
  work:{name:'Phòng luật sư',zone:'legal',scale:32,staff:[...people,personal],doors:[['admin','Giám đốc',12,8],['photo','Máy photocopy',88,8]]},
  calls:{name:'Phòng tư vấn 1 · Tổng đài và bàn tư vấn',zone:'consult',scale:32,staff:calls,doors:[['desk1','Bàn 01',70,38],['desk2','Bàn 02',89,38],['guest','Phòng tư vấn 2',84,9]]},
  guest:{name:'Phòng tư vấn 2 · Tiếp khách',zone:'consult',scale:32,staff:[],doors:[['calls','Phòng tư vấn 1',15,12],['table','Bàn tiếp khách',65,38]]}
 };
 app.innerHTML=`<div id="pnlIndoor"><section id="tq"><div class="tq-top"><button id="indoorLeave">← Thành phố</button><div><strong>Công ty luật Toàn Quốc</strong><small id="tqRoom"></small></div><span id="tqMoney"></span></div>
 <div class="tq-main"><div class="tq-stage" tabindex="0" aria-label="Bấm vào sàn để đi, chọn người để trò chuyện"><div class="tq-world"><img class="tq-bg" alt=""><div class="tq-objects"></div><div id="indoorActor" class="tq-player"><span></span><canvas width="320" height="520"></canvas></div></div></div>
 <aside class="tq-talk" aria-label="Hội thoại" hidden><div class="tq-head"><span class="tq-face" aria-hidden="true"></span><strong></strong><button aria-label="Đóng hội thoại">×</button></div><div id="indoorAction" class="tq-content"></div></aside></div>
 <div class="tq-nav"><button id="tqBack">Hành lang</button><div class="tq-shortcuts"></div><button id="tqMinus" aria-label="Thu nhỏ">−</button><button id="tqPlus" aria-label="Phóng to">+</button></div></section></div>`;
 const $=q=>app.querySelector(q),stage=$('.tq-stage'),world=$('.tq-world'),actor=$('.tq-player'),g=actor.querySelector('canvas').getContext('2d'),panel=$('.tq-talk'),body=$('.tq-content');
 actor.querySelector('span').textContent=profile.nickname;
 const ctrl=new AbortController(),keys=new Set(),reduce=matchMedia('(prefers-reduced-motion:reduce)');
 let current='lobby',x=50,y=86,zoom=1,target=null,focus=null,frame=0,last=0,dist=0,dir='front',poses={},disposed=false;
 function refresh(){const d=PNLDaily.touch(id);$('#tqMoney').textContent=PNLDaily.money(d.cash)+' · '+d.total+' EXP'}
 function button(label,fn,root=body){const e=document.createElement('button');e.type='button';e.textContent=label;e.onclick=fn;root.append(e);return e}
 function line(text){const e=document.createElement('p');e.textContent=text;body.append(e);return e}
 function camera(){
  const w=stage.clientWidth,h=stage.clientHeight;
  const k=focus?1.46:zoom;
  const size=w*k,height=Math.min(h,w*.72)*k;
  world.style.height=Math.round(height)+'px';
  world.style.width=Math.round(size)+'px';
  world.style.marginTop=Math.max(0,(h-height)/2)+'px';
  const fx=focus?(focus.x+x)/2:x,fy=focus?(focus.y+y-12)/2:y-rooms[current].scale/2;
  stage.scrollLeft=size*fx/100-w/2;stage.scrollTop=height*fy/100-h/2
 }
 function draw(stride){
  actor.style.left=x+'%';actor.style.top=y+'%';actor.style.height=PNLFigure.roomPercent(y,rooms[current].scale)+'%';
  const rig=poses[dir]||poses.front;if(!rig)return;
  g.resetTransform();g.clearRect(0,0,320,520);const k=400/rig.height;g.setTransform(k,0,0,k,160-112*k,460-rig.foot*k);
  PNLFigure.paint(g,rig,poses.back,dir,stride)
 }
 const W=PNLWardrobe;
 W.directions(id,profile.artIndex).then(v=>{for(const [d,img] of Object.entries(v||{}))poses[d]=PNLFigure.prepare(img);draw()}).catch(()=>{});
 const face=new Image();face.onload=()=>{poses.front=PNLFigure.prepare(face);draw()};
 W.compose(id,profile.artIndex).then(url=>face.src=url).catch(()=>face.src=W.sprite(id,profile.artIndex));
 function dismiss(){PNLCinematic.stop();panel.hidden=true;focus=null;zoom=1;body.replaceChildren();camera()}
 function talk(p){
  dismiss();keys.clear();target=null;panel.hidden=false;focus=p;panel.scrollTop=0;
  const avatar=$('.tq-face');
  avatar.hidden=p.look==null&&!p.portraitY;
  avatar.classList.toggle('tq-crop',!!p.portraitY);
  if(p.portraitY){
   avatar.style.backgroundImage='url('+A+'tq-rooms.webp?scale=mai01)';
   const left=current==='work'?100:0,top=current==='calls'?100:0;
   avatar.style.backgroundPosition=((left+p.x-5.1)/189.8*100)+'% '+((top+p.portraitY-9)/182*100)+'%';
  }else if(p.look!=null){avatar.style.backgroundImage='url('+A+'chibi-'+p.look+'.webp)';avatar.style.backgroundPosition='center top'}
  $('.tq-head strong').textContent=p.name;
  camera();if(p.role)line(p.role).className='tq-role';if(p.line)line(p.line);
  if(p.topics){
   const msg=line('');msg.setAttribute('role','status');msg.setAttribute('aria-live','polite');
   p.topics.forEach(([topic,reply],i)=>{button(topic,()=>{msg.textContent=reply;panel.scrollTop=0}).dataset.lawyerTopic=i});
  }
  if(p.id==='reception')line('Hai cửa bên trái là phòng Giám đốc và phòng luật sư. Hai cửa bên phải là tổng đài và phòng tiếp khách.');
  if(p.id==='director')button('Về hành lang',()=>enter('lobby'));
  if(p.id==='personal'){button('Gặp luật sư',team);button('Đến máy photocopy',()=>visit('photo',88))}
  if(p.id==='cashier')button('Tra cứu công việc',board);
  if(['photo','cashier'].includes(p.id)&&!PNLPractice.mountLawStation(body,id,'lawfirm',p.id,refresh,profile))line('Hiện chưa có nhiệm vụ cần xử lý tại đây.');
  if(p.id==='team')for(const v of people)button(v.name,()=>current==='work'?meet(v):talk({...v,x:50,y:56}));
  if(p.id==='ha'||p.id==='cashier'){
   const job=button(p.id==='ha'?(PNLDaily.touch(id).lawHired?'Nhận và bàn giao công việc':'Tuyển dụng và việc làm'):'Tra cứu công việc',board);
   job.dataset.jobs='npc'
  }
 }
 function team(){talk({id:'team',name:'Luật sư trong phòng',x,y:56})}
 function board(){
  talk({name:'Tuyển dụng và việc làm',look:5,x,y:y-14});body.replaceChildren();
  onSpecial(body,'lawfirm',refresh);panel.scrollTop=0
 }
 function enter(key){
  const previous=current;dismiss();current=key;keys.clear();target=null;
  const from=key==='lobby'&&rooms.lobby.doors.find(d=>d[0]===previous);
  x=from?from[2]:key==='lobby'?60:key==='admin'?54:key==='calls'?66:50;y=from?72:90;
  $('.tq-top strong').hidden=key!=='lobby';zoom=1;dir='front';
  const room=rooms[key],objects=$('.tq-objects'),links=$('.tq-shortcuts');
  objects.replaceChildren();links.replaceChildren();$('#tqRoom').textContent=(room.zone?zones[room.zone][0]+' / ':'')+room.name;
  $('#tqBack').hidden=key==='lobby';$('.tq-bg').src=A+(room.art||'tq-rooms')+'.webp?scale=mai01';world.dataset.room=key;
  {
   const sign=document.createElement('div');
   sign.className='tq-sign';
   sign.setAttribute('role','img');
   sign.setAttribute('aria-label','Logo Toàn Quốc');
   sign.innerHTML='<span class="tq-emblem"></span>'+(key==='lobby'?'<span class="tq-lettering"></span>':'');
   objects.append(sign);
  }
  for(const p of room.staff){
   if(p.id==='personal')continue;
   const b=button('',()=>meet(p),objects);b.className='tq-person';b.dataset.person=p.id;if(p.topics)b.dataset.lawyer=p.id;b.style.left=p.x+'%';b.style.top=p.y+'%';
   if(key==='lobby'){const im=new Image();im.src=A+'chibi-'+p.look+'.webp';im.alt='';b.style.height=PNLFigure.roomPercent(p.y,room.scale)*.56+'%';b.append(im);PNLFigure.crowd(b.parentElement)}
   const tag=document.createElement('span');tag.textContent=p.name;b.append(tag)
  }
  for(const [dest,label,u,v] of room.doors){
   if(!rooms[dest])continue;
   const door=button(label,()=>visit(dest,u),objects);door.className='tq-door';door.style.left=u+'%';door.style.top=v+'%';
   door.dataset.destination=dest;door.setAttribute('aria-label',rooms[dest].name);door.title=rooms[dest].name
  }
  draw();camera();refresh();stage.focus({preventScroll:true})
 }
 function meet(p){walk(p.x+(p.x>50?-8:8),current==='lobby'?76:91,()=>{dir='back';draw();talk(p)})}
 function visit(dest,u){
  walk(Math.max(9,Math.min(91,u)),current==='lobby'?68:85,()=>{
   if(dest==='photo')talk({id:dest,name:'Máy photocopy',x:u,y:52});
   else if(rooms[dest])enter(dest);
   else talk({name:dest==='table'?'Bàn tiếp khách':dest==='desk1'?'Bàn tư vấn 01':'Bàn tư vấn 02',x:u,y:53,line:'Bàn đang trống. Chưa có lịch hẹn.'})
  })
 }
 function limit(){return current==='lobby'?68:current==='guest'?76:current==='admin'?82:current==='work'?81:75}
 function nearbyObject(){
  if(current==='work'&&x>=82){
   if(y<87)talk({id:'photo',name:'Máy photocopy',x:88,y:52});
   else talk(personal);
   return
  }
  const service=rooms[current].doors.find(([dest,,u])=>!rooms[dest]&&Math.abs(x-u)<9&&y<90);
  if(service)talk({name:service[1],x:service[2],y:53,line:'Bàn đang trống. Chưa có lịch hẹn.'})
 }
 function walk(u,v,done=nearbyObject){dismiss();keys.clear();target={u,v,done};start()}
 function start(){if(!frame){last=performance.now();frame=requestAnimationFrame(tick)}}
 function tick(now){
  frame=0;if(disposed||!alive())return;
  const delta=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
  let dx=0,dy=0;
  if(target){dx=(target.u-x)*1.777;dy=target.v-y}
  else for(const key of keys){dx+=arrows[key][0];dy+=arrows[key][1]}
  const n=Math.hypot(dx,dy),ux=n?dx/n:0,uy=n?dy/n:0;
  const step=target?Math.min(n,reduce.matches?n:delta*48):delta*34;
  const a=x,b=y;
  x=Math.max(6,Math.min(94,x+ux*step/1.777));y=Math.max(limit(),Math.min(93,y+uy*step));
  const covered=Math.hypot((x-a)*1.777,y-b);
  if(n)dir=PNLFigure.direction(ux,uy);
  if(target&&n<=step+.01){const fn=target.done;target=null;dist=0;draw();camera();fn?.();return}
  dist+=covered/6;
  draw(covered?{step:Math.floor(dist),t:dist%1,ux,uy,length:.25}:null);camera();
  if(keys.size||target)frame=requestAnimationFrame(tick);else{dist=0;draw()}
 }
 world.onclick=e=>{if(e.target.closest('button'))return;const r=world.getBoundingClientRect();walk(Math.min(94,Math.max(6,(e.clientX-r.left)/r.width*100)),Math.min(93,Math.max(limit(),(e.clientY-r.top)/r.height*100)))};
 const arrows={arrowup:[0,-1],arrowdown:[0,1],arrowleft:[-1,0],arrowright:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]};
 function listen(type,fn){window.addEventListener(type,fn,{signal:ctrl.signal})}
 listen('keydown',e=>{if(e.key==='Escape'){dismiss();return}const k=e.key.toLowerCase();if(!panel.hidden||!Object.hasOwn(arrows,k)||e.ctrlKey||e.metaKey||e.altKey)return;e.preventDefault();target=null;keys.add(k);start()});
 listen('keyup',e=>{if(keys.delete(e.key.toLowerCase())&&!keys.size&&!target)nearbyObject()});listen('blur',()=>keys.clear());
 $('.tq-head button').onclick=dismiss;
 $('#indoorLeave').onclick=exit;$('#tqBack').onclick=()=>enter('lobby');
 $('#tqMinus').onclick=()=>{zoom=Math.max(1,zoom-.25);camera()};$('#tqPlus').onclick=()=>{zoom=Math.min(2,zoom+.25);camera()};
 const ro=new ResizeObserver(camera);ro.observe(stage);enter('lobby');
 return {refresh,dispose(){disposed=true;ctrl.abort();cancelAnimationFrame(frame);ro.disconnect();PNLCinematic.stop()}}
}
