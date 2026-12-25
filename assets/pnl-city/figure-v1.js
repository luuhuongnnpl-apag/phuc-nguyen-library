// One normalized figure for the map, interiors and both canvas scenes.
const PNLFigure=(()=>{
 const cache=new WeakMap(), reduce=matchMedia('(prefers-reduced-motion:reduce)');
 // Standing height at the feet, in world coordinates before camera zoom.
 // The VPCC workroom is 941 units high, with 250-unit adults at y=690.
 function heightAt(y,base=250,reference=690){
  return base*Math.min(1.13,Math.max(.84,1+(y-reference)*.00052))
 }
 function roomPercent(y,base=25000/941,reference=73.33){
  return heightAt(y*9.41,base,reference*9.41)
 }
 // The hair atlas includes strands below the jaw. Anchor the profile
 // to the collar, before applying the common change of proportions.
 function drawTurn(ctx,body,head,dir,look,hair){
  const back=dir==='back',bw=245*body.width/body.height;
  const hh=back&&[0,4].includes(look)?180:159,hw=Math.min(177,hh*head.width/head.height);
  const inset=look===0?(hair===0?14:9):look===5?5:2;
  ctx.save();
  if(dir==='left'){ctx.translate(224,0);ctx.scale(-1,1)}
  ctx.drawImage(body,(224-bw)/2,155,bw,245);
  ctx.drawImage(head,(224-hw)/2+(back?0:look===0?-3:3),back?5:8+inset,hw,hh);
  ctx.restore()
 }
 function prepare(image){
  if(!image||!image.width)return null;

  if(cache.has(image)&&cache.get(image).url===image.src)return cache.get(image);
  const img=image;
 const src=document.createElement('canvas');src.width=224;src.height=400;
 const ctx=src.getContext('2d'),scale=Math.min(224/(img.naturalWidth||img.width),400/(img.naturalHeight||img.height));
 const w=(img.naturalWidth||img.width)*scale,h=(img.naturalHeight||img.height)*scale;
 ctx.drawImage(img,(224-w)/2,400-h,w,h);
 // The shared wardrobe places the collar at row 155. Preserve the head
 // silhouette and give the jacket and legs the proportions of the lobby staff.
 if(h>=395){
  const copy=document.createElement('canvas');copy.width=224;copy.height=400;
  copy.getContext('2d').drawImage(src,0,0);
  ctx.clearRect(0,0,224,400);
  ctx.drawImage(copy,0,0,224,155,28,0,168,116);
  // Blend the width across the collar so long hair remains continuous.
  for(let row=0;row<60;row++){
   const t=row/60, width=168+52*t*t*(3-2*t);
   // Compress the collar, then restore the original shoulder and sleeve length.
   const source=r=>r<10?155+r*1.65:171.5+(r-10)*.71;
   ctx.drawImage(copy,0,source(row),224,source(row+1)-source(row),(224-width)/2,116+row,width,1);
  }
  ctx.drawImage(copy,0,207,224,193,2,176,220,224);
 }
 const pixels=ctx.getImageData(0,0,224,400).data;
 const solid=(x,y)=>pixels[4*(y*224+x)+3]>90;
 let top=400,foot=0;
 for(let y=0;y<400;y++)for(let x=0;x<224;x++)if(solid(x,y)){top=Math.min(y,top);foot=y+1;break}
 if(foot-top<150)return;
 const height=foot-top;
 let middle=0,count=0;
 for(let y=foot-32;y<foot-7;y++){
  let l=0,r=223;
  while(l<223&&!solid(l,y))l++;
  while(r>0&&!solid(r,y))r--;
  if(r-l>48){middle+=(l+r)/2;count++}
 }
 const split=count?Math.round(middle/count):112;
 let knee=foot-Math.round(height*.275);
 // A long skirt stays intact down to the visible gap above the shoes.
 if(solid(split-13,knee)&&solid(split+13,knee)&&solid(split,knee)){
  while(knee<foot-54&&solid(split,knee))knee++;
 }
 const rig={src,height,foot,split,knee,url:image.src};
 cache.set(image,rig);return rig
 }
 // Profile atlas: both shoes overlap. Isolate the complete foreground leg
 // once, then articulate two copies at different depths with the toe forward.
 function profileParts(rig,left,skirt){
  if(rig.parts?.skirt===skirt)return rig.parts;
  const sheet=document.createElement('canvas');sheet.width=224;sheet.height=400;
  const c=sheet.getContext('2d');
  if(left){c.translate(224,0);c.scale(-1,1)}
  c.drawImage(rig.src,0,0);
  const leg=document.createElement('canvas');leg.width=224;leg.height=400;
  const l=leg.getContext('2d');
  l.beginPath();l.moveTo(60,269);l.lineTo(119,269);l.lineTo(114,326);
  l.lineTo(112,360);l.bezierCurveTo(112,373,134,377,130,400);l.lineTo(60,400);
  l.closePath();l.clip();l.drawImage(sheet,0,0);
  const y=skirt?351:276;
  const upper=document.createElement('canvas');upper.width=224;upper.height=400;
  const u=upper.getContext('2d');
  u.beginPath();u.moveTo(0,0);u.lineTo(224,0);u.lineTo(224,y-8);
  u.quadraticCurveTo(112,y+11,0,y-8);u.closePath();u.clip();u.drawImage(sheet,0,0);
  return rig.parts={leg,upper,skirt}
 }
 function profileWalk(g,rig,back,dir,stride){
  const left=dir==='left',skirt=(back?.knee||0)>327;
  const {leg,upper}=profileParts(rig,left,skirt);
  const {step,t,first,last,length}=stride;
  const side=step%2?1:-1;
  const weight=(first||last) ? .55 : 1, lift=Math.sin(t*Math.PI)*weight;
  const stridePx=Math.min(64,length*rig.height*.72)*(skirt ? .48 : 1);
  const start=first?0:-.5,end=last?0:.5;
  const body=start+(end-start)*t, swing=2*(start+(end-start)*t*t*(3-2*t));
  const rise=-lift*4;
  g.save();
  if(left){g.translate(224,0);g.scale(-1,1)}
  function bone(x,y,x2,y2,a,b,c,d,top,bottom){
   const rot=Math.atan2(d-b,c-a)-Math.atan2(y2-y,x2-x);
   g.save();g.translate(a,b);g.rotate(rot);
   g.scale(1,Math.hypot(c-a,d-b)/Math.hypot(x2-x,y2-y));
   g.drawImage(leg,0,top,224,bottom-top,-x,top-y,224,bottom-top);g.restore()
  }
  for(const layer of [1,-1]){
   const free=layer===side,arc=free?lift:0;
   const near=layer<0;
   const shift=((free?swing:0)-body)*stridePx;
   const ax=(near?98:114)+shift, ay=368-(near?0:10)-arc*(skirt?7:14);
   const hx=near?104:119,hy=276+rise;
   g.save();
   if(!near)g.filter='brightness(82%)';
   if(skirt)bone(98,352,96,368,hx,346+rise,ax,ay,351,373);
   else{
    const kx=hx+(ax-hx)*.43+arc*13+1,ky=hy+(ay-hy)*.45;
    bone(104,276,99,318,hx,hy,kx,ky,270,324);
    bone(99,318,96,368,kx,ky,ax,ay,312,372)
   }
   g.translate(ax,ay);g.rotate(arc*.17);
   g.drawImage(leg,0,363,224,37,-96,-5,224,37);g.restore()
  }
  g.translate(112,276+rise);g.rotate(.012*lift*side);
  g.drawImage(upper,-112,-276);g.restore()
 }
 function paint(g,rig,back,dir,stride){
  if(!rig)return;
  const {src,foot,height}=rig;
  if(!stride||reduce.matches){g.drawImage(src,0,0);return}
  if((dir==='left'||dir==='right')&&back)return profileWalk(g,rig,back,dir,stride);
  const legs=rig;
  const {step,t,ux,uy,length,first,last}=stride;
  const sign=step%2?1:-1, arc=Math.sin(Math.PI*t)*((first||last) ? .5 : 1);
  const start=first?0:-.5, end=last?0:.5, pos=start+t*(end-start);
  const swing=2*(start+(end-start)*t*t*(3-2*t));
  const hem=legs.knee, depth=legs.foot-hem, hip=foot-depth;
  const reach=Math.min(1,depth/95), L=Math.min(length,.25)*height*reach;
  const bob=-arc*height*.014;
  const lean=sign*arc*1.8;
  const split=legs.split;
  // Fixed depth order prevents the two shoes swapping layers mid-step.
  for(const side of dir==='right'?[1,-1]:[-1,1]){
   const free=sign===side, travel=((free?swing:0)-pos)*L;
   const x=side<0?0:split,w=side<0?split:224-split;
   
   const dx=travel*ux;
   const dy=travel*uy*.32-(free?arc*height*.028:0);
   const joint=depth*.46, ankle=depth- Math.min(26,depth*.33);
   const bend=free?ux*arc*reach*8:0;
   g.save();

   const jx=lean+(dx-lean)*joint/ankle+bend;
   const jy=bob+(dy-bob)*joint/ankle;
   function segment(a,b,ax,ay,bx,by){
    g.save();g.translate(0,hip+a);
    g.transform(1,0,(bx-ax)/(b-a),1+(by-ay)/(b-a),ax,ay);
    g.drawImage(legs.src,x,hem+a-2,w,b-a+2,x,-2,w,b-a+2);
    g.restore()
   }
   segment(0,joint,lean,jy*.12+bob,jx,jy);
   segment(joint,ankle,jx,jy,dx,dy);
   g.drawImage(legs.src,x,hem+ankle-2,w,depth-ankle+2,x+dx,hip+ankle-2+dy,w,depth-ankle+2);g.restore()
  }
  g.drawImage(src,0,0,224,hip+3,lean,bob,224,hip+3)
 }
 function phase(p,count,ux,uy,length){
  const step=Math.min(count,Math.floor(p+.5)),first=step===0,last=step===count;
  return {step,first,last,ux,uy,length,t:first?p*2:last?(p-count+.5)*2:p-step+.5}
 }
 const direction=(ux,uy)=>Math.abs(uy)>.65?(uy>0?'front':'back'):(ux>0?'right':'left');
 const figures=new WeakMap();
 // Share only the current appearance (look, outfit, hair), never a scene or actor.
 let lastPose=null;
 function poseFor(key,id,index,outfit,hair){
  if(key&&lastPose?.key===key)return lastPose;
  const pose={key,views:PNLWardrobe.directions(id,index,outfit,hair)};
  lastPose=pose;
  pose.views.catch(()=>{if(lastPose===pose)lastPose=null});
  return pose
 }
 function bind(el,id,index,outfit,hair){
  if(!el.matches('.city-character,#indoorActor,.home-v2-actor'))return;
  const previous=figures.get(el);
  if(previous?.canvas){
   cancelAnimationFrame(previous.frame);
   previous.canvas.remove();el.style.visibility=''
  }
  const pose=poseFor(el.dataset.spriteKey,id,index,outfit,hair);
  const state={pose};figures.set(el,state);
  pose.views.then(views=>{
   if(views&&figures.get(el)===state)state.views=views
  }).catch(()=>{});
 }
 function move(el,dx,dy,ms){
  if(!el||!ms||reduce.matches||(!dx&&!dy))return;
  const state=figures.get(el);if(!state)return;
  const len=Math.hypot(dx*1.5,dy),ux=dx*1.5/len,uy=dy/len,dir=direction(ux,uy);
  if(!state.canvas){
   const canvas=document.createElement('canvas');canvas.width=320;canvas.height=520;
   canvas.style.cssText='position:absolute;pointer-events:none;transform:translate(-50%,-88.46154%);filter:drop-shadow(0 2px 2px #30211940)';
   state.canvas=canvas
  }
  const cv=state.canvas;
  if(state.frame!=null)cancelAnimationFrame(state.frame);
  const g=cv.getContext('2d'),start=performance.now();
  const bodyHeight=100*el.offsetHeight/el.parentElement.offsetHeight;
  const count=Math.max(1,Math.min(Math.ceil(ms/120),Math.round(len/(Math.max(1,bodyHeight)*.25))));
  if(!cv.isConnected)el.after(cv);
  function tick(now){
   const u=Math.min(1,Math.max(0,(now-start)/ms));
   if(u>=1||!el.isConnected||figures.get(el)!==state){
    cv.remove();state.frame=null;
    if(figures.get(el)===state)el.style.visibility='';
    return
   }
   const rig=prepare(state.views?.[dir]||state.front);
   if(rig){
    // Read the animated position before updating any canvas styles.
    const k=el.offsetHeight/rig.height,x=el.offsetLeft,y=el.offsetTop,z=getComputedStyle(el).zIndex;
    cv.style.width=320*k+'px';cv.style.height=520*k+'px';
    cv.style.left=x+'px';cv.style.top=y+'px';cv.style.zIndex=z;
    el.style.visibility='hidden';
    g.setTransform(1,0,0,1,48,460-rig.foot);g.clearRect(-48,rig.foot-460,320,520);
    paint(g,rig,prepare(state.views?.back),dir,phase(u*count,count,ux,uy,.25))
   }
   state.frame=requestAnimationFrame(tick)
  }
  state.frame=requestAnimationFrame(tick)
 }
 async function renderFront(url){
  const im=new Image();im.src=url;await im.decode();
  const rig=prepare(im);if(!rig)return {src:url};
  const c=document.createElement('canvas');c.width=224;c.height=400;
  const k=400/rig.height;
  c.getContext('2d').drawImage(rig.src,112-112*k,400-rig.foot*k,224*k,400*k);
  return {im,src:c.toDataURL()}
 }
 async function still(el,url){
  const state=figures.get(el);
  const pose=state?.pose||lastPose;
  // The map thumbnail can reuse the actor's image. Previews never replace it.
  if(state&&pose.url!==url){
   pose.url=url;
   const task=pose.front=renderFront(url);
   task.catch(()=>{if(pose.front===task){delete pose.url;delete pose.front}})
  }
  const result=await (pose?.url===url?pose.front:renderFront(url));
  if(state&&figures.get(el)===state)state.front=result.im;
  return result.src
 }
 const extras=new Map();
 function crowd(world){
  for(const el of world.querySelectorAll('.city-pedestrian img,.indoor-person img,.indoor-npc,.indoor-lawyer img,.tq-person img')){
   const url=el.src;
   if(!extras.has(url)){
    extras.set(url,(async()=>{
     const img=new Image();img.src=url;await img.decode();
     return prepare(img)?.src.toDataURL()||url
    })().catch(()=>url))
   }
   extras.get(url).then(result=>{if(el.isConnected&&el.src===url)el.src=result})
  }
 }
 return {drawTurn,heightAt,roomPercent,prepare,paint,bind,still,move,phase,direction,crowd}
})();
