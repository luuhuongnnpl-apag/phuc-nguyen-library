'use strict';
const PNLLHospital=(()=>{
 const A='assets/pnl-city/';
 function mount({app,profile,exit,alive}){
  const id=profile.characterId;
  let room='exterior',x=50,y=84,target=null,frame=0,last=0,disposed=false,zoom=1,dialog=false;
  const ctrl=new AbortController(),keys=new Set();
  const rooms={
   exterior:{title:'Bệnh viện Phúc Nguyên',art:'hospital-exterior.svg',doors:[['lobby','Cửa chính',50,75]]},
   lobby:{title:'Sảnh tiếp đón',art:'hospital-lobby.svg',doors:[['clinic','Khu khám bệnh',24,62],['ward','Khu điều trị nội trú',77,62],['exterior','Ra thành phố',50,91]]},
   clinic:{title:'Khu khám bệnh',art:'hospital-clinic.svg',doors:[['lobby','Sảnh chính',50,91],['ward','Khu điều trị',87,70]]},
   ward:{title:'Khu điều trị nội trú',art:'hospital-ward.svg',doors:[['lobby','Sảnh chính',50,91],['clinic','Khu khám bệnh',88,68]]}
  };
  app.innerHTML='<section id="pnlHospital"><header class="hosp-head"><button id="hospExit">← Thành phố</button><div><b>BỆNH VIỆN PHÚC NGUYÊN</b><small id="hospRoom"></small></div><span id="hospClock"></span></header><div class="hosp-stage" tabindex="0"><div class="hosp-world"><img class="hosp-bg" alt=""><div class="hosp-glass"></div><div class="hosp-doors"></div><div class="hosp-people"></div><img id="hospActor" class="hosp-actor" alt="Đoàn Gia Hứa"><span id="hospActorName"></span></div></div><div class="hosp-foot"><span>Di chuyển tự do: bấm vào sàn hoặc dùng phím mũi tên / WASD.</span><div><button id="hospMinus">−</button><button id="hospPlus">+</button></div></div><aside class="hosp-dialog" hidden><div><b id="hospSpeaker"></b><button id="hospClose">×</button></div><p id="hospLine"></p><div id="hospChoices"></div></aside><div class="hosp-notice" role="status" aria-live="polite"></div></section>';
  const root=app.querySelector('#pnlHospital'),$=s=>root.querySelector(s),stage=$('.hosp-stage'),world=$('.hosp-world'),panel=$('.hosp-dialog'),actor=$('#hospActor');
  actor.src=PNLWardrobe.sprite(id,profile.artIndex);$('#hospActorName').textContent=profile.nickname;
  PNLWardrobe.renderSprite?.(actor,id,profile.artIndex);
  const people={ngoc:{name:'Ngọc · Điều dưỡng',look:2,x:40,y:56},khoa:{name:'Bác sĩ Khoa',look:3,x:80,y:56},patient:{name:'Ông Minh · Khách hàng',look:4,x:65,y:53}};
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function camera(){const w=stage.clientWidth,h=stage.clientHeight,k=zoom;world.style.width=(w*k)+'px';world.style.height=(w*k*900/1600)+'px';world.style.marginTop=Math.max(0,(h-world.offsetHeight)/2)+'px'}
  function setRoom(key){room=key;x=50;y=room==='exterior'?84:86;target=null;keys.clear();dialog=false;panel.hidden=true;render()}
  function person(p,key){const b=document.createElement('button');b.type='button';b.className='hosp-person';b.style.left=p.x+'%';b.style.top=p.y+'%';b.dataset.person=key;if(key!=='patient'){const im=new Image();im.src=A+'chibi-'+p.look+'.webp';im.alt='';b.append(im)}const label=document.createElement('span');label.textContent=p.name;b.append(label);b.onclick=()=>meet(key);$('.hosp-people').append(b)}
  function render(){
   $('#hospRoom').textContent=rooms[room].title;$('.hosp-bg').src=A+rooms[room].art;
   $('.hosp-doors').replaceChildren();$('.hosp-people').replaceChildren();
   rooms[room].doors.forEach(([dest,label,dx,dy])=>{const b=document.createElement('button');b.className='hosp-door';b.textContent=label;b.style.left=dx+'%';b.style.top=dy+'%';b.onclick=()=>walk(dx,dy,()=>setRoom(dest));$('.hosp-doors').append(b)});
   if(room==='lobby')person(people.ngoc,'ngoc');
   if(room==='clinic')person(people.khoa,'khoa');
   if(room==='ward')person(people.patient,'patient');
   actor.style.left=x+'%';actor.style.top=y+'%';$('#hospActorName').style.left=x+'%';$('#hospActorName').style.top=(y-15)+'%';
   camera();
  }
  function speak(name,line,choices=[]){panel.hidden=false;dialog=true;$('#hospSpeaker').textContent=name;$('#hospLine').textContent=line;const c=$('#hospChoices');c.replaceChildren();choices.forEach(([label,fn])=>{const b=document.createElement('button');b.textContent=label;b.onclick=fn;c.append(b)});const end=document.createElement('button');end.textContent='Cảm ơn';end.onclick=closeDialog;c.append(end);camera()}
  function closeDialog(){panel.hidden=true;dialog=false;camera()}
  function meet(key){
   const p=people[key];walk(p.x+(p.x>50?-9:9),Math.max(61,p.y+14),()=>{
    if(key==='ngoc')speak(p.name,'Chào bạn! Tôi là Ngọc, điều dưỡng phụ trách tiếp đón. Bạn cần khám bệnh hay thăm người đang điều trị?',[
     ['Tôi muốn thăm bệnh',()=>{closeDialog();$('.hosp-notice').textContent='Điều dưỡng Ngọc đang dẫn bạn đến khu điều trị nội trú.';walk(76,66,()=>{setRoom('ward');walk(68,68,()=>speak('Điều dưỡng Ngọc','Đây là giường bệnh của ông Minh. Mời bạn trao đổi với bệnh nhân.',[['Bắt đầu thăm bệnh',()=>meet('patient')]]))})}],
     ['Tôi muốn khám bệnh',()=>{closeDialog();setRoom('clinic');walk(80,70,()=>speak('Bác sĩ Khoa','Chào bạn. Tôi là bác sĩ Khoa. Quy trình khám bệnh chi tiết sẽ được bổ sung ở giai đoạn tiếp theo.')))}]
    ]);
    else if(key==='khoa')speak(p.name,'Chào bạn. Quy trình khám bệnh sẽ được thiết lập riêng ở giai đoạn tiếp theo.');
    else speak(p.name,'Chào anh/chị. Tôi đang điều trị tại đây. Anh/chị cần trao đổi nội dung gì?',[
     ['Trao đổi về yêu cầu công chứng',()=>speak(p.name,'Tôi có nhu cầu lập giấy tờ và muốn được giải thích về thủ tục. Xin hãy kiểm tra giấy tờ, khả năng nhận thức và ý chí tự nguyện của tôi trước khi thực hiện.')],
     ['Xác minh thông tin và ý chí',()=>speak(p.name,'Tôi có thể trình bày mong muốn của mình. Việc xác minh cần được thực hiện trực tiếp, khách quan và phù hợp quy định pháp luật.')],
     ['Kết thúc thăm bệnh',()=>closeDialog()]
    ]);
   });
  }
  function walk(tx,ty,done){if(disposed||dialog)return;target={x:tx,y:ty,done};start()}
  function start(){if(!frame){last=performance.now();frame=requestAnimationFrame(tick)}}
  const arrows={arrowup:[0,-1],arrowdown:[0,1],arrowleft:[-1,0],arrowright:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]};
  function tick(now){frame=0;if(disposed||!alive())return;const dt=Math.min(.05,(now-last)/1000);last=now;let dx=0,dy=0;if(target){dx=target.x-x;dy=target.y-y}else for(const k of keys){dx+=arrows[k][0];dy+=arrows[k][1]}const n=Math.hypot(dx,dy),step=target?Math.min(n,dt*38):dt*32;if(n){x=clamp(x+dx/n*step,4,96);y=clamp(y+dy/n*step,42,94)}actor.style.left=x+'%';actor.style.top=y+'%';$('#hospActorName').style.left=x+'%';$('#hospActorName').style.top=(y-15)+'%';camera();if(target&&n<=step+.02){const fn=target.done;target=null;fn?.();return}if(keys.size||target)frame=requestAnimationFrame(tick)}
  stage.onclick=e=>{if(e.target.closest('button')||dialog)return;const r=world.getBoundingClientRect();walk(clamp((e.clientX-r.left)/r.width*100,4,96),clamp((e.clientY-r.top)/r.height*100,42,94))};
  function listen(type,fn){window.addEventListener(type,fn,{signal:ctrl.signal})}
  listen('keydown',e=>{const k=e.key.toLowerCase();if(e.key==='Escape'){closeDialog();return}if(!dialog&&Object.hasOwn(arrows,k)){e.preventDefault();target=null;keys.add(k);start()}});
  listen('keyup',e=>keys.delete(e.key.toLowerCase()));listen('blur',()=>keys.clear());
  $('#hospExit').onclick=()=>{disposed=true;ctrl.abort();cancelAnimationFrame(frame);exit()};
  $('#hospClose').onclick=closeDialog;$('#hospMinus').onclick=()=>{zoom=Math.max(1,zoom-.15);camera()};$('#hospPlus').onclick=()=>{zoom=Math.min(1.5,zoom+.15);camera()};
  const ro=new ResizeObserver(camera);ro.observe(stage);
  render();
  return {dispose(){disposed=true;ctrl.abort();cancelAnimationFrame(frame);ro.disconnect()}};
 }
 return {mount};
})();