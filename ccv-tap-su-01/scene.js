const cv=$('view'),g=cv.getContext('2d'),imgs={},actors={},rigs={};let cam=836,zoom=1,mark,ready=false,roomA=false,frameId;
function lock(b){busy=b;desk.disabled=b;document.querySelector('aside').inert=b;document.querySelectorAll('aside button').forEach(el=>el.disabled=b);if(b)$('area').textContent='Đang di chuyển…';else $('area').textContent=roomA?'Phòng hành chính':'Phòng nghiệp vụ'}
function arrange(snap){
 if(!ready)return;
 cancelAnimationFrame(frameId);let n=q.n,admin=n>=18&&n<=24,meeting=n>=3&&n<=17;
 let target=admin?{2:[836,515,1],3:[1246,515,1],1:[n>=23?1210:618,704]}:{4:meeting?[708,695,2]:[300,536,1],1:meeting?[964,695,2]:[n===1?1340:365,690]};
 if(n===3)target[0]=[477,760];
 if(admin&&n<=21){target[5]=[743,865,4];target[6]=[1019,865,4];target[7]=[881,755,4]}else if(meeting){target[5]=[665,914,3];target[7]=[1007,914,3];if(n>=9)target[6]=[836,917,3]}
 if(admin!==roomA){for(let i in actors)delete actors[i];roomA=admin;cv.animate([{opacity:.3},{opacity:1}],350)}
 let start=performance.now(),duration=0;const cx=meeting?836:admin?(n===22?935:n>=23?1220:836):n===1?836:420,cz=meeting?1.38:n===1||n===22?1:1.17,oldC=cam,oldZ=zoom;
 for(let i in actors)if(!target[i])delete actors[i];
 for(let [i,[x,y,seat]] of Object.entries(target)){
  let old=actors[i]||{x:seat===1?x: i==6?1650: -70-Number(i)*34,y:seat===1?y:y-10};
  let d=Math.hypot(x-old.x,y-old.y),ms=snap?0:Math.min(2100,d*1.65);
  actors[i]={x:old.x,y:old.y,sx:old.x,sy:old.y,tx:x,ty:y,seat,ms,d};duration=Math.max(duration,ms)
 }
 lock(duration>0);
 function frame(t){let elapsed=Math.max(0,t-start),k=snap||!duration?1:Math.min(1,elapsed/Math.min(850,duration));cam=oldC+(cx-oldC)*k;zoom=oldZ+(cz-oldZ)*k;
 for(let a of Object.values(actors)){let u=a.ms?Math.min(1,elapsed/a.ms):1;a.x=a.sx+(a.tx-a.sx)*u;a.y=a.sy+(a.ty-a.sy)*u;let count=Math.ceil(a.d/55);a.stride=u<1?PNLFigure.phase(u*count,count,(a.tx-a.sx)/a.d,(a.ty-a.sy)/a.d,.21):null}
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
let units=1;
function buildViews(){
 for(const [i,look,model,hair] of [[0,0,1,0],[1,1,4,0],[4,4,6,0],[5,5,6,0],[6,0,0,1],[7,3,7,1]]){
  views[i]={};
  for(const dir of ['back','left','right']){
   const back=dir==='back',body=cell(imgs[back?'turn-rear':'turn-side'],5,model%5,Math.floor(model/5)),head=cell(imgs['turn-hair'+hair],6,look,+back);
   const c=canvas(224,400),ctx=c.getContext('2d');if(dir==='left'){ctx.translate(224,0);ctx.scale(-1,1)}
   const w=245*body.width/body.height,h=back&&look===0?180:159,hw=Math.min(177,h*head.width/head.height);
   ctx.drawImage(body,(224-w)/2,155,w,245);ctx.drawImage(head,(224-hw)/2+(back?0:3),5,hw,h);
   views[i][dir]=PNLFigure.prepare(c)
  }
 }
}
const taskLabel=()=>({18:q.atDesk?'':'Kế toán · Báo phí',19:'Nộp phí',20:'Nhận biên lai',21:'Trả hợp đồng',22:'Lưu trữ · Gặp Vy',23:'Bàn giao',24:'Xác nhận lưu trữ'})[q.n];
function useDesk(){
 if(busy||!taskLabel())return;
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
 const h=188+(y-500)*.048;
 let dir='front';
 if(stride)dir=a.tx<a.sx?'left':'right';
 else if(seat===3||seat===4||i===1&&!seat)dir='back';
 else if(i===0)dir='right';
 const rig=views[i]?.[dir]||rigs[i];
 g.save();g.translate(x,y);
 if(!stride&&seat===1){g.beginPath();g.rect(-120,-300,240,212);g.clip()}
 if(!stride&&seat===2)rect(-52,-128,104,120,20,'#48362c');
 if(!seat||stride||seat===4){g.fillStyle='#41240d42';g.beginPath();g.ellipse(0,0,39,8,0,0,Math.PI*2);g.fill()}
 g.save();g.scale(h/400,h/400);g.translate(-112,-400);PNLFigure.paint(g,rig,views[i]?.back,dir,stride);g.restore();
 if(!stride&&seat===3){rect(-50,-78,100,88,17,'#502f1a');rect(-46,-74,92,75,15,'#24524b');rect(-40,-68,80,3,2,'#c49b5c')}
 g.restore();if(stride)return;
 const labelY=y-h-13;
 tag(names[i],x,labelY,i===1);
 if(i===4&&q.n===1){rect(x-15,labelY-51,30,34,14,'#ffbf48');g.font='700 24px "Be Vietnam Pro"';g.textAlign='center';g.fillStyle='#4d3315';g.fillText('!',x,labelY-25)}
}
function paint(){
 if(!ready)return;let w=cv.clientWidth,H=cv.clientHeight;if(!w||!H)return;let dpi=Math.min(2,devicePixelRatio);if(cv.width!==Math.round(w*dpi)||cv.height!==Math.round(H*dpi)){cv.width=Math.round(w*dpi);cv.height=Math.round(H*dpi)}
 let z=Math.max(w/1672,H/941)*zoom;if(H>w*1.13)z=Math.max(w/1672,H/941)*Math.min(1.12,zoom);
 
 const minWidth=q.n===22?900:q.n===3?875:700;
 z=Math.min(z,w/minWidth,H/(roomA?660:610));units=z;
 let x=Math.min(0,Math.max(w-1672*z,w/2-cam*z)),y=Math.min(0,Math.max(H-941*z,H/2-(roomA?560:q.n>=3&&q.n<=17?670:525)*z));
 if(H>941*z)y=(H-941*z)/2;
 if(w>1672*z)x=(w-1672*z)/2;
 g.setTransform(dpi,0,0,dpi,0,0);g.fillStyle='#143735';g.fillRect(0,0,w,H);
 if(q.n===1&&w/z<1200){x=Math.min(0,w/2-425*z);actors[1].x=599}
 g.setTransform(dpi*z,0,0,dpi*z,dpi*x,dpi*y);g.drawImage(imgs[roomA?'admin':'work'],0,0,1672,941);
 if(q.n===1&&w/z>=1200)actors[1].x=1340;mark=[300*z+x,345*z+y];
 const title=taskLabel();desk.hidden=!title;
 if(title){desk.textContent=title;desk.style.left=Math.max(82,Math.min(w-82,x+z*(q.n>=22?1246:836)))+'px';desk.style.top=(y+z*457)+'px'}
 if(roomA){actor(2);actor(3);actor(1)}
 else{
 actor(4);actor(1);
 if(q.n===1&&w/z>1200)tag('Bàn tập sự',1373,343);
 if(q.n>=3&&q.n<=17){
 rect(558,643,558,145,26,'#573b26');rect(548,631,578,133,24,'#bb8050');rect(548,607,578,139,24,'#efc28a');rect(565,622,544,106,20,'#cd975e');
 rect(609,640,154,75,7,'#fff6de');for(let l=0;l<4;l++)rect(625,653+l*13,120,3,1,'#b9af98');
 rect(910,617,115,79,6,'#364644');rect(903,685,130,16,6,'#202f30');rect(960,650,15,8,4,'#f6e4bd');
 if(q.n===13)tag('Đang soạn thảo',962,695,true);if(q.n===17)tag('Đã ký',680,693,true)
 }
 actor(0)}
 actor(7);actor(5);actor(6)
}
cv.onclick=e=>{
 if(roomA&&taskLabel()&&Math.abs(e.offsetX-parseFloat(desk.style.left))<155*units&&Math.abs(e.offsetY-parseFloat(desk.style.top))<100*units){useDesk();return}
 if(q.n===1&&mark&&Math.abs(e.offsetX-mark[0])<90&&Math.abs(e.offsetY-mark[1])<115)next()};
new ResizeObserver(paint).observe(cv);
render();lock(true);
Promise.all([0,1,2,3,4,5,6,7,'work','admin','turn-side','turn-rear','turn-hair0','turn-hair1'].map(async i=>{let im=imgs[i]=new Image;im.src=i+'.webp';await im.decode();if(typeof i==='number')rigs[i]=PNLFigure.prepare(im)})).then(async()=>{await document.fonts.ready;buildViews();ready=true;arrange(true)}).catch(()=>{lock(false);$('note').textContent='Ảnh chưa tải được. Hãy tải lại trang.'})
