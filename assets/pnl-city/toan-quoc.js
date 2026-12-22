'use strict';
function mountToanQuoc({app,profile,exit,alive,onSpecial,lawyers}){
 const A='assets/pnl-city/',id=profile.characterId;
 const people=['Thương','Chung','Hà'].map((name,i)=>({
  ...lawyers[i],id:['thuong','chung','ha'][i],name:'Luật sư '+name,
  look:[4,1,0][i],x:[18,39.5,61.5][i],y:47.8
 }));
 people[1].topics=[...people[1].topics,...lawyers[3].topics];
 const personal={id:'personal',name:'Bàn Đoàn Gia Hứa',x:82,y:47.8,look:profile.artIndex,line:'Đây là bàn làm việc của Đoàn Gia Hứa. Bạn có thể xem công việc, gặp luật sư hoặc đến máy photocopy.'};
 const director={id:'director',name:'Giám đốc Vũ Hùng',look:5,x:50,y:45,line:'Tôi phụ trách điều hành công ty. Bạn cần trao đổi với bộ phận nào?'};
 const rooms={
  lobby:{name:'Sảnh tiếp tân',art:'office-lobby',staff:[{id:'reception',name:'Lễ tân Mai',x:50,y:42,look:0,line:'Chào bạn đến Công ty luật Toàn Quốc. Bạn có thể đăng ký tuyển dụng tại đây hoặc gặp luật sư ở phòng nghiệp vụ.'}],doors:[['work','Phòng nghiệp vụ',21,40],['admin','Ban giám đốc',79,40]]},
  work:{name:'Phòng nghiệp vụ',art:'office-work',staff:[...people,personal],doors:[['meeting','Phòng họp',9,23],['photo','Máy photocopy',92,71],['lobby','Về sảnh',50,95]]},
  admin:{name:'Ban giám đốc · Hành chính',art:'office-admin',staff:[{id:'cashier',name:'Hành chính · Quỳnh',x:26,y:45,look:2,line:'Tôi là Quỳnh, phụ trách hành chính, kế toán và lưu trữ. Bạn cần hỗ trợ thanh toán hay tra cứu hồ sơ?'},director,{id:'files',name:'Tủ hồ sơ',x:75,y:45,look:2,line:'Chọn phòng hồ sơ để tra cứu công việc.'}],doors:[['archive','Phòng hồ sơ',8,38],['lobby','Về sảnh',50,95]]},
  meeting:{name:'Phòng họp',art:'venue-admin-v5',staff:[],doors:[['work','Phòng nghiệp vụ',19,85],['team','Trao đổi nhóm',50,58],['lobby','Về sảnh',82,85]]},
  archive:{name:'Phòng hồ sơ',art:'venue-library-v6',staff:[],doors:[['admin','Hành chính',18,85],['board','Tra cứu công việc',50,57],['lobby','Về sảnh',82,85]]}
 };
 app.innerHTML=`<div id="pnlIndoor"><section id="tq"><div class="tq-top"><button id="indoorLeave">← Thành phố</button><div><strong>Công ty luật Toàn Quốc</strong><small id="tqRoom"></small></div><span id="tqMoney"></span><button id="tqJobs" data-station="desk">Bảng việc</button></div>
 <div class="tq-main"><div class="tq-stage" tabindex="0" aria-label="Bấm vào sàn để đi, chọn người để trò chuyện"><div class="tq-world"><img class="tq-bg" alt=""><div class="tq-objects"></div><div id="indoorActor" class="tq-player"><span></span><canvas width="320" height="520"></canvas></div></div></div>
 <aside class="tq-talk" aria-label="Hội thoại" hidden><div class="tq-head"><img alt=""><strong></strong><button aria-label="Đóng hội thoại">×</button></div><div id="indoorAction" class="tq-content"></div></aside></div>
 <div class="tq-nav"><button id="tqBack">Về sảnh</button><div class="tq-shortcuts"></div><button id="tqMinus" aria-label="Thu nhỏ">−</button><button id="tqPlus" aria-label="Phóng to">+</button></div></section></div>`;
 const $=q=>app.querySelector(q),stage=$('.tq-stage'),world=$('.tq-world'),actor=$('.tq-player'),g=actor.querySelector('canvas').getContext('2d'),panel=$('.tq-talk'),body=$('.tq-content');
 actor.querySelector('span').textContent=profile.nickname;
 const ctrl=new AbortController(),keys=new Set(),reduce=matchMedia('(prefers-reduced-motion:reduce)');
 let current='lobby',x=50,y=86,zoom=1,target=null,focus=null,frame=0,last=0,dist=0,dir='front',poses={},disposed=false;
 function refresh(){const d=PNLDaily.touch(id);$('#tqMoney').textContent=PNLDaily.money(d.cash)+' · '+d.total+' EXP'}
 function button(label,fn,root=body){const e=document.createElement('button');e.type='button';e.textContent=label;e.onclick=fn;root.append(e);return e}
 function line(text){const e=document.createElement('p');e.textContent=text;body.append(e);return e}
 function camera(){
  const w=stage.clientWidth,h=stage.clientHeight;
  const k=focus?Math.min(1.42,Math.max(1,w/750)):zoom;
  const size=Math.max(focus?w:Math.min(w,h*2.18),h*1672/941)*k;
  world.style.width=size+'px';
  const fx=focus?(focus.x+x)/2:x,fy=focus?(focus.y+y-12)/2:y-17;
  stage.scrollLeft=size*fx/100-w/2;stage.scrollTop=!focus&&zoom===1&&x===50&&y===84?Math.max(0,size*941/1672*.865-h):size*941/1672*fy/100-h*.5
 }
 function draw(stride){
  actor.style.left=x+'%';actor.style.top=y+'%';actor.style.height=(24+(y-62)*.08)+'%';
  const rig=poses[dir]||poses.front;if(!rig)return;
  g.setTransform(1,0,0,1,48,460-rig.foot);g.clearRect(-48,rig.foot-460,320,520);
  PNLFigure.paint(g,rig,poses.back,dir,stride)
 }
 const W=PNLWardrobe;
 W.directions(id,profile.artIndex).then(v=>{for(const [d,img] of Object.entries(v||{}))poses[d]=PNLFigure.prepare(img);draw()}).catch(()=>{});
 const face=new Image();face.onload=()=>{poses.front=PNLFigure.prepare(face);draw()};
 W.compose(id,profile.artIndex).then(url=>face.src=url).catch(()=>face.src=W.sprite(id,profile.artIndex));
 function dismiss(){PNLCinematic.stop();panel.hidden=true;focus=null;body.replaceChildren();camera()}
 function talk(p){
  dismiss();keys.clear();target=null;panel.hidden=false;focus=p;panel.scrollTop=0;
  $('.tq-head img').src=A+'chibi-'+p.look+'.webp';$('.tq-head strong').textContent=p.name;
  camera();if(p.role)line(p.role).className='tq-role';if(p.line)line(p.line);
  if(p.topics){
   const msg=line('');msg.setAttribute('role','status');msg.setAttribute('aria-live','polite');
   p.topics.forEach(([topic,reply],i)=>{button(topic,()=>{msg.textContent=reply;panel.scrollTop=0}).dataset.lawyerTopic=i});
  }
  if(p.id==='reception'){button('Gặp luật sư',()=>visit('work',21));button('Gặp giám đốc',()=>visit('admin',79))}
  if(p.id==='director'){button('Đến phòng nghiệp vụ',()=>enter('work'));button('Họp cùng luật sư',()=>enter('meeting'))}
  if(p.id==='personal'){button('Gặp luật sư',()=>talk({id:'team',name:'Luật sư trong phòng',look:1,x,y:56}));button('Đến máy photocopy',()=>visit('photo',92))}
  if(p.id==='files'||p.id==='cashier')button('Đến phòng hồ sơ',()=>enter('archive'));
  if(['photo','cashier'].includes(p.id)&&!PNLPractice.mountLawStation(body,id,'lawfirm',p.id,refresh,profile))line('Hiện chưa có nhiệm vụ cần xử lý tại đây.');
  if(p.id==='team')for(const v of people)button(v.name,()=>current==='work'?meet(v):talk({...v,x:50,y:56}));
  button(PNLDaily.touch(id).lawHired?'Nhận và bàn giao công việc':'Tuyển dụng và việc làm',board)
 }
 function board(){
  talk({name:'Tuyển dụng và việc làm',look:5,x,y:y-14});body.replaceChildren();
  onSpecial(body,'lawfirm',refresh);panel.scrollTop=0
 }
 function enter(key){
  dismiss();current=key;keys.clear();target=null;x=50;y=84;zoom=1;dir='front';
  const room=rooms[key],objects=$('.tq-objects'),links=$('.tq-shortcuts');
  objects.replaceChildren();links.replaceChildren();$('#tqRoom').textContent=room.name;
  $('#tqBack').hidden=key==='lobby';$('.tq-bg').src=A+room.art+'.webp';world.dataset.room=key;
  if(['lobby','work','admin'].includes(key)){
   const sign=document.createElement('div');
   sign.className='tq-sign';
   sign.setAttribute('role','img');
   sign.setAttribute('aria-label','TOAN QUOC LAWFIRM · Pháp luật cho cuộc sống!');
   sign.innerHTML='<span class="tq-emblem"></span><span class="tq-lettering"></span>';
   objects.append(sign);
  }
  for(const p of room.staff){
   if(p.id==='personal'||p.id==='files'){
    const desk=button(p.name,()=>p.id==='files'?visit('archive',75):meet(p),objects);
    desk.className='tq-door tq-desk';desk.dataset.desk=p.id;desk.style.left=p.x+'%';desk.style.top='55%';continue
   }
   const b=button('',()=>meet(p),objects);b.className='tq-person';b.dataset.person=p.id;if(p.topics)b.dataset.lawyer=p.id;b.style.left=p.x+'%';b.style.top=p.y+'%';
   const im=new Image();im.src=A+'chibi-'+p.look+'.webp';im.alt='';b.append(im);
   const tag=document.createElement('span');tag.textContent=p.name;b.append(tag)
  }
  for(const [dest,label,u,v] of room.doors){
   const go=()=>visit(dest,u);
   const door=button(label,go,objects);door.className='tq-door';door.style.left=u+'%';door.style.top=v+'%';
   if(dest!=='lobby')button(label,go,links).dataset.destination=dest
  }
  if(key==='work'){button('Luật sư',()=>talk({id:'team',name:'Luật sư trong phòng',look:1,x,y:56}),links);button('Bàn Hứa',()=>meet(personal),links)}
  if(key==='admin'){button('Giám đốc',()=>meet(director),links);button('Quỳnh',()=>meet(room.staff[0]),links)}
  draw();camera();refresh();stage.focus({preventScroll:true})
 }
 function meet(p){walk(p.x+(p.x>50?-6.8:6.8),p.y+21,()=>{dir='back';draw();talk(p)})}
 function visit(dest,u){
  walk(Math.max(9,Math.min(91,u)),dest==='lobby'?90:66,()=>{
   if(dest==='photo'||dest==='team')talk({id:dest,name:dest==='team'?'Trao đổi nhóm':'Máy photocopy',look:1,x:u,y:52});
   else if(dest==='board')board();else enter(dest)
  })
 }
 function walk(u,v,done){dismiss();keys.clear();target={u,v,done};start()}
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
  x=Math.max(6,Math.min(94,x+ux*step/1.777));y=Math.max(62,Math.min(93,y+uy*step));
  const covered=Math.hypot((x-a)*1.777,y-b);
  if(n)dir=PNLFigure.direction(ux,uy);
  if(target&&n<=step+.01){const fn=target.done;target=null;dist=0;draw();camera();fn?.();return}
  dist+=covered/6;
  draw(covered?{step:Math.floor(dist),t:dist%1,ux,uy,length:.25}:null);camera();
  if(keys.size||target)frame=requestAnimationFrame(tick);else{dist=0;draw()}
 }
 world.onclick=e=>{if(e.target.closest('button'))return;const r=world.getBoundingClientRect();walk(Math.min(94,Math.max(6,(e.clientX-r.left)/r.width*100)),Math.min(93,Math.max(62,(e.clientY-r.top)/r.height*100)))};
 const arrows={arrowup:[0,-1],arrowdown:[0,1],arrowleft:[-1,0],arrowright:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]};
 function listen(type,fn){window.addEventListener(type,fn,{signal:ctrl.signal})}
 listen('keydown',e=>{if(e.key==='Escape'){dismiss();return}const k=e.key.toLowerCase();if(!panel.hidden||!Object.hasOwn(arrows,k)||e.ctrlKey||e.metaKey||e.altKey)return;e.preventDefault();target=null;keys.add(k);start()});
 listen('keyup',e=>keys.delete(e.key.toLowerCase()));listen('blur',()=>keys.clear());
 $('.tq-head button').onclick=dismiss;
 $('#tqJobs').onclick=board;$('#indoorLeave').onclick=exit;$('#tqBack').onclick=()=>enter('lobby');
 $('#tqMinus').onclick=()=>{zoom=Math.max(1,zoom-.25);camera()};$('#tqPlus').onclick=()=>{zoom=Math.min(2,zoom+.25);camera()};
 const ro=new ResizeObserver(camera);ro.observe(stage);enter('lobby');
 return {refresh,dispose(){disposed=true;ctrl.abort();cancelAnimationFrame(frame);ro.disconnect();PNLCinematic.stop()}}
}
