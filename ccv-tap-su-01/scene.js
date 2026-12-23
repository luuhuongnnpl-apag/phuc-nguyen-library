const mobileActors=second||car||!!batch;
const endMeeting=car||batch?18:17,lastGuestStep=car||batch?22:21;
const cv=$('view'),g=cv.getContext('2d'),imgs={},actors={},rigs={};let cam=836,zoom=1,mark,ready=false,roomA=false,frameId;
function lock(b){busy=b;desk.disabled=b;document.querySelector('aside').inert=b;document.querySelectorAll('aside button').forEach(el=>el.disabled=b);if(b)$('area').textContent='Đang di chuyển…';else $('area').textContent=roomA?'Phòng hành chính':'Phòng nghiệp vụ'}
// Fixed room coordinates. Chairs keep their position even when unoccupied.
const seats={4:[708,695,2],1:[964,695,2],5:[665,905,3],6:[836,905,3],7:[1007,905,3]};
function finish(x,y,w,h,...colors){
 const grad=g.createLinearGradient(x,y,x+w,y+h);
 colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c));return grad
}
function shadow(x,y,w,h){
 g.save();g.translate(x,y);g.scale(w,h);
 const shade=g.createRadialGradient(0,0,0,0,0,1);
 shade.addColorStop(0,'#53280d72');shade.addColorStop(1,'#53280d00');
 g.fillStyle=shade;g.fillRect(-1,-1,2,2);g.restore()
}
function post(x,y,h,w=8){
 rect(x-w/2,y,w,h,3,finish(x-w/2,y,w,0,'#492619','#a56233','#522815'));
 rect(x-w/2,y+h-7,w,5,1,'#ce9045')
}
function chairBase(x,y,near){
 shadow(x,y+55,85,23);
 for(const side of [-1,1]){post(x+side*41,y,40);post(x+side*49,y+15,52)}
 if(!near){
  rect(x-53,y-96,106,118,24,'#41251b');
  rect(x-49,y-92,98,104,21,finish(x,y-92,0,98,'#806859','#372820','#50392b'));
  rect(x-41,y-85,82,43,14,finish(x,y-85,0,46,'#8f7865','#453329'))
 }
 rect(x-57,y-18,114,51,17,'#5a321b');
 rect(x-56,y-24,112,50,16,finish(x,y-24,0,50,'#1a544a','#377365','#104237'));
 rect(x-52,y-24,104,41,14,finish(x,y-24,0,41,'#598c77','#246254'))
}
function chairRail(x,y){
 // Open curved wooden back, with visible space between the rail and seat.
 for(const side of [-1,1])post(x+side*49,y-40,50);
 g.save();g.lineCap='round';
 for(const [dy,w,color] of [[0,15,'#482212'],[-1,11,'#90532c'],[-5,3,'#db9d59']]){
  g.beginPath();g.moveTo(x-50,y-40+dy);g.quadraticCurveTo(x,y-25+dy,x+50,y-40+dy);
  g.lineWidth=w;g.strokeStyle=color;g.stroke()
 }
 g.restore()
}
function table(){
 shadow(836,776,372,88);
 for(const x of [580,1092])post(x,693,106,22);
 rect(568,683,536,88,14,finish(568,683,536,0,'#482713','#ad6433','#653619'));
 rect(579,699,514,63,9,finish(579,699,514,0,'#10362c','#236052','#113a32'));
 rect(568,760,536,4,2,'#db973e');
 rect(547,624,578,111,26,finish(547,702,0,33,'#9a5024','#502713','#bf7334','#60351e'));
 rect(547,608,578,112,25,finish(547,608,0,112,'#f6cd93','#c38348','#eda959','#ffe3a6'));
 rect(555,612,562,101,21,finish(555,612,562,0,'#e1a667','#f7cd8d','#d99752'));
 for(let j=0;j<17;j++)rect(572+(j*83)%325,619+j*5,65+j*6,1,1,'#96572320');
 rect(586,622,161,75,6,'#87471d');rect(588,620,156,73,5,'#ba733b');
 rect(599,624,132,65,2,'#fff7e0');
 for(let l=0;l<5;l++)rect(612,635+l*10,l?96:58,3,1,'#b9af98');
 rect(741,634,5,49,2,'#193938');rect(741,665,5,4,1,'#ffca60');
 rect(769,636,35,20,8,'#77471c');rect(769,632,35,20,8,'#fff8d6');rect(774,635,25,13,7,'#65341c');
 rect(900,628,132,68,8,'#54351e66');rect(907,619,118,65,6,finish(907,619,0,65,'#677477','#293437'));
 rect(901,682,130,10,4,'#152323');rect(957,649,16,7,3,'#e1d5ba')
}

function arrange(snap){
 if(!ready)return;
 cancelAnimationFrame(frameId);let n=q.n,admin=n>endMeeting&&n<=24,meeting=n>=3&&n<=endMeeting;
 let target=admin?{2:[836,545,1],3:[1246,545,1],1:[n>=23?1120:570,731]}:{4:meeting?seats[4]:[300,548,1],1:meeting?seats[1]:[n===1?1340:365,690]};
 if(n===3)target[0]=[477,760];
 if(mobileActors&&admin)target[1]=n>=23?[1075,744]:[603,725];
 if(mobileActors&&admin&&n===endMeeting+1&&!q.atDesk)target[1]=[472,759];
 if(batch){
  if(admin&&n<=lastGuestStep||meeting){
   for(const i of batch.guests(n)){
    const seat=i===8?7:i;
    target[i]=meeting?seats[seat]:({5:[713,879,4],6:[1065,879,4],7:[891,843,4]})[seat];
    if(admin&&batch.guests(n).length===1)target[i]=[893,850,4]
   }
  }
 }else if(admin&&n<=lastGuestStep){target[5]=[713,879,4];target[6]=[1080,879,4];target[7]=[893,832,4]}else if(meeting){target[5]=seats[5];target[7]=seats[7];if(n>=(mobileActors?11:9)||second&&n===10&&q.ask===15)target[6]=seats[6]}
 if(admin!==roomA){for(let i in actors)delete actors[i];roomA=admin;cv.animate([{opacity:.3},{opacity:1}],350)}
 let start=performance.now(),duration=0;const cx=meeting?836:admin?(n===22&&!car&&!batch?935:n>=23?1220:836):n===1?836:420,cz=meeting?1.38:n===1||n===22&&!car&&!batch?1:1.17,oldC=cam,oldZ=zoom;
 for(let i in actors)if(!target[i])delete actors[i];
 for(let [i,[x,y,seat]] of Object.entries(target)){
  let old=actors[i]||{x:mobileActors&&admin&&seat===4?x:seat===1?x: i==6||i==7||i==8?1650: -70-Number(i)*34,y:mobileActors&&admin&&seat===4?1120:seat===1?y:y-10};
  const route=[];
  let px=old.x,py=old.y,d=0;
  function via(nx,ny){
   const len=Math.hypot(nx-px,ny-py);
   if(!len)return;
   route.push({px,py,dx:(nx-px)/len,dy:(ny-py)/len,start:d,end:d+len});
   px=nx;py=ny;d+=len
  }
  if(!snap&&(x!==old.x||y!==old.y)){
   if(mobileActors&&+i===1&&old.free&&!admin){via(old.x,598);via(x,598)}
   else if(mobileActors&&+i===1&&old.free&&admin&&n<=22){via(old.x,700);via(x,700)}
   else
   if(mobileActors&&admin&&seat===4){
    via(x,913)
   }else if(seat===3){
    const aisle=+i===5?x-85:x+85;
    via(aisle,927);via(aisle,896)
   }else if(!admin&&+i===1&&n===2&&old.x>1126){
    via(1170,615);via(500,615)
   }else if(seat===2){
    via(470,610);via(x,610)
   }
   via(x,y)
  }
  const ms=Math.min(2250,d*1.85);
  const settle=d>0&&(seat===2||seat===3)?360:0;
  const delay=batch&&d>0&&seat===3&&+i===6?390:d>0&&seat===2&&+i===4?490:mobileActors&&d>0&&seat===4?390:0;
  actors[i]={route,settle,delay,x,y,tx:x,ty:y,seat,ms,d};
  duration=Math.max(duration,ms+settle+delay)
 }
 lock(duration>0);
 function frame(t){
  let elapsed=Math.max(0,t-start),k=snap||!duration?1:Math.min(1,elapsed/Math.min(850,duration));
  cam=oldC+(cx-oldC)*k;zoom=oldZ+(cz-oldZ)*k;
  for(const a of Object.values(actors)){
   const time=Math.max(0,elapsed-a.delay),u=a.ms?Math.min(1,time/a.ms):1;
   a.sit=a.settle?Math.max(0,Math.min(1,(time-a.ms)/a.settle)):1;
   const dist=u*a.d,leg=a.route.find(l=>l.end>dist);
   if(!leg){a.x=a.tx;a.y=a.ty;a.stride=null;continue}
   a.x=leg.px+(dist-leg.start)*leg.dx;a.y=leg.py+(dist-leg.start)*leg.dy;
   a.facing=Math.abs(leg.dx)<.25?(leg.dy>0?'front':'back'):leg.dx<0?'left':'right';
   const count=Math.ceil(a.d/55);
   a.stride=PNLFigure.phase(u*count,count,leg.dx,leg.dy,.21)
  }
  paint();if(elapsed<duration)frameId=requestAnimationFrame(frame);else lock(false)}
 frame(start)
}
function rect(x,y,w,h,r,col){g.fillStyle=col;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
    function cell(sheet,cols,col,row){
      const w=Math.floor(sheet.width/cols),h=Math.floor(sheet.height/2);
      const c=canvas(w,h),g=c.getContext('2d');
      g.drawImage(sheet,col*w,row*h,w,h,0,0,w,h);
      const pixels=g.getImageData(0,0,w,h).data;
      let a=w,b=h,r=0,d=0;
      for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(pixels[(j*w+i)*4+3]>125){
        a=Math.min(a,i);b=Math.min(b,j);r=Math.max(r,i);d=Math.max(d,j)
      }
      const cut=canvas(r-a+1,d-b+1);cut.getContext('2d').drawImage(c,-a,-b);return cut
    }
const views={},desk=$('desk');
let units=1,originX=0,originY=0;
function buildViews(){
 for(const [i,look,model,hair] of [[0,0,1,0],[1,1,4,0],[4,4,6,0],...(car?[[5,3,7,1],[6,0,0,1],[7,2,2,1]]:second?[[5,0,0,1],[6,2,2,1],[7,3,7,1]]:[[5,5,6,0],[6,0,0,1],[7,3,7,1]])]){
  views[i]={};
  for(const dir of ['back','left','right']){
   const back=dir==='back',body=cell(imgs[back?'turn-rear':'turn-side'],5,model%5,Math.floor(model/5)),head=cell(imgs['turn-hair'+hair],6,look,+back);
   const c=canvas(224,400),ctx=c.getContext('2d');
   PNLFigure.drawTurn(ctx,body,head,dir,look,hair);
   views[i][dir]=PNLFigure.prepare(c)
  }
 }
}
const taskLabel=()=>batch?batch.taskLabel():car?case03.taskLabel():({18:q.atDesk?'':'Kế toán · Báo phí',19:'Nộp phí',20:'Nhận biên lai',21:'Trả hợp đồng',22:'Lưu trữ · Gặp Vy',23:'Bàn giao',24:'Xác nhận lưu trữ'})[q.n];
function useDesk(){
 if(busy||!taskLabel())return;
 if(batch)return batch.useDesk();
 if(car)return case03.useDesk();
 if(q.n===18){q.atDesk=true;persist();render();arrange(false)}
 else if(q.n===23)archiveCase();
 else next()
}
desk.onclick=useDesk;
function tag(t,x,y,gold=false){
 const size=Math.min(22,Math.max(11,12/units));
 g.save();g.font='600 '+size+'px "Be Vietnam Pro",sans-serif';g.textAlign='center';g.textBaseline='middle';
 g.lineJoin='round';g.strokeStyle='#112c2b';g.lineWidth=size*.29;g.strokeText(t,x,y);g.fillStyle=gold?'#ffe08d':'#fff';g.fillText(t,x,y);g.restore()
}
function actor(i){
 const a=actors[i];if(!a)return;
 let {x,y,stride,seat}=a;
 const h=PNLFigure.heightAt(y)*(batch?.models[i]?.[4]||1);
 const sit=seat===2||seat===3?a.sit*a.sit*(3-2*a.sit):0;

 const lower=seat===3?(.42*h-70)*sit:seat===2?(.43*h-88)*sit:0;
 let dir='front';
 if(stride)dir=a.facing;
 else if(seat===3||seat===4||i===1&&!seat)dir='back';
 else if(i===0)dir='right';
 const rig=views[i]?.[dir]||rigs[i];
 g.save();g.translate(x,y+lower);
 if(!stride&&seat===1){g.beginPath();g.rect(-120,-300,240,199);g.clip()}
 if(!stride&&(seat===2||seat===3)){

  g.beginPath();g.roundRect(-65,-330,130,330-h*.42*sit,18);g.clip()
 }
 if(!seat||stride||seat===4){g.fillStyle='#41240d42';g.beginPath();g.ellipse(0,0,39,8,0,0,Math.PI*2);g.fill()}
 g.save();g.scale(h/rig.height,h/rig.height);g.translate(-112,-rig.foot);PNLFigure.paint(g,rig,views[i]?.back,dir,stride);g.restore();
 g.restore();if(stride)return;
 const labelY=y-h-13+lower;
 tag(names[i],x,labelY,i===1);
 if(i===4&&q.n===1){rect(x-15,labelY-51,30,34,14,'#ffbf48');g.font='700 24px "Be Vietnam Pro"';g.textAlign='center';g.fillStyle='#4d3315';g.fillText('!',x,labelY-25)}
}
function paint(){
 if(!ready)return;let w=cv.clientWidth,H=cv.clientHeight;if(!w||!H)return;let dpi=Math.min(2,devicePixelRatio);if(cv.width!==Math.round(w*dpi)||cv.height!==Math.round(H*dpi)){cv.width=Math.round(w*dpi);cv.height=Math.round(H*dpi)}
 let z=Math.max(w/1672,H/941)*zoom;if(H>w*1.13)z=Math.max(w/1672,H/941)*Math.min(1.12,zoom);
 
 const minWidth=q.n===22&&!car&&!batch?900:q.n===1?1110:q.n===3?875:700;
 z=Math.min(z,w/minWidth,H/(roomA?660:610));units=z;
 let x=Math.min(0,Math.max(w-1672*z,w/2-cam*z)),y=Math.min(0,Math.max(H-941*z,H/2-(roomA?560:q.n>=3&&q.n<=endMeeting?670:525)*z));
 if(H>941*z)y=(H-941*z)/2;
 if(w>1672*z)x=(w-1672*z)/2;
 g.setTransform(dpi,0,0,dpi,0,0);g.fillStyle='#143735';g.fillRect(0,0,w,H);
 if(q.n===1&&w/z<1200){x=Math.min(0,w/2-638*z);if(!mobileActors||!actors[1].free)actors[1].x=448}
 g.setTransform(dpi*z,0,0,dpi*z,dpi*x,dpi*y);g.drawImage(imgs[roomA?'admin':'work'],0,0,1672,941);
 if(q.n===1&&w/z>=1200&&(!mobileActors||!actors[1].free))actors[1].x=1340;originX=x;originY=y;mark=[300*z+x,278*z+y];
 const title=taskLabel();desk.hidden=!title;
 if(title){desk.textContent=w<600?title.split(' · ').pop():title;desk.style.left=Math.max(82,Math.min(w-82,x+z*(q.n>lastGuestStep?1246:836)))+'px';desk.style.top=(y+z*(mobileActors?489:457))+'px'}
 if(roomA){actor(2);actor(3);actor(1)}
 else{
 for(const i of [4,1])chairBase(seats[i][0],645,false);
 actor(4);actor(1);
 table();
 if(q.n===1&&w/z>1200)tag('Bàn tập sự',1373,343);
 if(q.n>=3&&q.n<=endMeeting){
 if(q.n===(car||batch?14:13))tag('Đang soạn thảo',962,695,true);if(q.n===17&&(batch?batch.canAdvance(q):!car||q.sign===3))tag('Đã ký',680,693,true)
 }
 actor(0);
 for(const i of [5,6,7]){
  const x=seats[i][0];
  chairBase(x,835,true);
  if(!actors[i]?.stride)actor(i);
  if(i===7&&!actors[8]?.stride)actor(8);
  chairRail(x,850)
 }
 for(const i of [5,6,7,8])if(actors[i]?.stride)actor(i)
 }
 if(roomA){actor(8);actor(7);actor(5);actor(6)}
}
// The client interview is seated. Outside it, steer on the floor and
// interrupt a walk with another tap. Keep the three guests behind the aisle.
function walk(x,y){
 const a=actors[1];
 if(!a||busy||!mobileActors||a.seat||!ready)return;
 if(roomA){
  if(y<625||y>915||x<90||x>1575)return;
  if(q.n<=lastGuestStep&&x>600&&x<1190&&y>742)y=742
 }else{
  if(y<589||y>915||x<85||x>1587)return;
  if(x>=485&&x<=1187&&y>600)return
 }
 cancelAnimationFrame(frameId);
 const points=[];
 if(!roomA&&Math.min(a.x,x)<1187&&Math.max(a.x,x)>485){
  points.push([a.x,598],[x,598])
 }else if(roomA&&q.n<=lastGuestStep&&Math.max(a.x,x)>600&&Math.min(a.x,x)<1190&&Math.max(a.y,y)>742){
  points.push([a.x,700],[x,700])
 }
 points.push([x,y]);
 const start=performance.now();
 a.free=true;
 let last=start,dist=0;
 function tick(t){
  let d=Math.min(40,t-last)*.44;last=t;
  while(d>0&&points.length){
   const [tx,ty]=points[0],dx=tx-a.x,dy=ty-a.y,len=Math.hypot(dx,dy);
   if(len<=d){points.shift();a.x=tx;a.y=ty;dist+=len;d-=len;continue}
   a.x+=dx*d/len;a.y+=dy*d/len;dist+=d;d=0;
   a.facing=Math.abs(dx)<.25*len?(dy>0?'front':'back'):dx<0?'left':'right';
   a.stride=PNLFigure.phase(dist/55,999,dx/len,dy/len,.21)
  }
  if(points.length)frameId=requestAnimationFrame(tick);else a.stride=null;
  paint()
 }
 frameId=requestAnimationFrame(tick)
}
cv.onclick=e=>{
 if(roomA&&taskLabel()&&Math.abs(e.offsetX-parseFloat(desk.style.left))<155*units&&Math.abs(e.offsetY-parseFloat(desk.style.top))<100*units){useDesk();return}
 if(!busy&&q.n===1&&mark&&Math.abs(e.offsetX-mark[0])<Math.max(24,80*units)&&Math.abs(e.offsetY-mark[1])<Math.max(24,92*units))return next();
 walk((e.offsetX-originX)/units,(e.offsetY-originY)/units)
};
new ResizeObserver(paint).observe(cv);
if(typeof render==='function'&&!document.querySelector('main').inert){
render();lock(true);
Promise.all([0,1,2,3,4,5,6,7,'work','admin','turn-side','turn-rear','turn-hair0','turn-hair1'].map(async i=>{let im=imgs[i]=new Image;im.src=portrait(i)+'.webp';await im.decode();if(typeof i==='number')rigs[i]=PNLFigure.prepare(im)})).then(async()=>{await document.fonts.ready;buildViews();if(batch){await batch.dress(rigs,views);render()}ready=true;arrange(true)}).catch(()=>{lock(false);$('note').textContent='Ảnh chưa tải được. Hãy tải lại trang.'})

}
