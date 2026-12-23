// Walkable rectangles are measured at the feet, in percentages of the illustration.
// The requested point is retained. Crossings are only used to route around obstacles.
const PNLWalk=(()=>{
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 function floor(rects,ratio=1.78){
  const distance=(a,b)=>Math.hypot((a[0]-b[0])*ratio,a[1]-b[1]);
  function nearest(p){
   let best,d=Infinity;
   for(const [l,t,r,b] of rects){
    const q=[clamp(p[0],l,r),clamp(p[1],t,b)],v=distance(q,p);
    if(v<d){best=q;d=v}
   }
   return best
  }
  function clear(a,b){
   // Clip the segment to each floor rectangle, then check coverage of [0,1].
   const spans=[];
   for(const rect of rects){
    let lo=0,hi=1;
    for(let i=0;i<2;i++){
     const d=b[i]-a[i];
     if(!d){if(a[i]<rect[i]||a[i]>rect[i+2])hi=-1;continue}
     const x=(rect[i]-a[i])/d,y=(rect[i+2]-a[i])/d;
     lo=Math.max(lo,Math.min(x,y));hi=Math.min(hi,Math.max(x,y))
    }
    if(lo<=hi)spans.push([lo,hi])
   }
   let covered=0;
   for(const [l,r] of spans.sort((a,b)=>a[0]-b[0])){
    if(l>covered+1e-6)return false;
    covered=Math.max(covered,r);if(covered>=1-1e-6)return true
   }
   return false
  }
  function path(start,end){
   const a=nearest(start),b=nearest(end);
   if(clear(a,b))return [b];
   // Dijkstra through overlapping floor areas, then cut unnecessary corners.
   const nodes=[a,b],sets=rects.map(()=>[]),links=[[],[]];
   rects.forEach(([l,t,r,u],i)=>{
    [a,b].forEach(([x,y],k)=>{if(x>=l&&x<=r&&y>=t&&y<=u)sets[i].push(k)});
    for(let j=0;j<i;j++){
     const [x,y,w,h]=rects[j],left=Math.max(l,x),top=Math.max(t,y),right=Math.min(r,w),bottom=Math.min(u,h);
     if(left>right||top>bottom)continue;
     sets[i].push(nodes.length);sets[j].push(nodes.length);
     nodes.push([(left+right)/2,(top+bottom)/2]);links.push([])
    }
   });
   for(const group of sets)for(const i of group)links[i].push(...group);
   const costs=nodes.map(()=>Infinity),seen=new Set(),prev=[];costs[0]=0;
   while(true){
    let i=-1;
    costs.forEach((v,j)=>{if(!seen.has(j)&&v<(i<0?Infinity:costs[i]))i=j});
    if(i<0)return [];
    if(i===1)break;
    seen.add(i);
    for(const j of links[i]){
     const cost=costs[i]+distance(nodes[i],nodes[j]);
     if(cost<costs[j]){costs[j]=cost;prev[j]=i}
    }
   }
   const raw=[];for(let j=1;j;j=prev[j])raw.unshift(nodes[j]);
   const out=[];let p=a;
   while(raw.length){
    let k=raw.length-1;while(k&&!clear(p,raw[k]))k--;
    p=raw[k];out.push(p);raw.splice(0,k+1)
   }
   return out
  }
  return {path,nearest,clear,distance}
 }
 function read(el){
  const r=el.parentElement.getBoundingClientRect(),s=getComputedStyle(el);
  return [100*parseFloat(s.left)/r.width,100*parseFloat(s.top)/r.height]
 }
 // Chromium may adjust a touch click towards a nearby interactive label.
 // Keep the finger's original position for taps that land on open floor.
 const touches=new WeakMap();
 function track(world){
  world.addEventListener('pointerdown',e=>{
   if(e.pointerType==='touch')touches.set(world,{x:e.clientX,y:e.clientY,time:e.timeStamp});
   else touches.delete(world)
  },{passive:true})
 }
 function point(e,world){
  const r=world.getBoundingClientRect();
  const tap=touches.get(world);
  const use=tap&&e.timeStamp-tap.time<800&&Math.hypot(tap.x-e.clientX,tap.y-e.clientY)<18;
  return [((use?tap.x:e.clientX)-r.left)*100/r.width,((use?tap.y:e.clientY)-r.top)*100/r.height]
 }
 function arrows(e,actor,go){
  if(e.target.closest('button,input,select,textarea,a'))return;
  const key=e.key.toLowerCase();
  const v={arrowleft:[-3,0],arrowright:[3,0],arrowup:[0,-4],arrowdown:[0,4],a:[-3,0],d:[3,0],w:[0,-4],s:[0,4]}[key];
  if(!v)return;e.preventDefault();
  const [x,y]=read(actor);go([x+v[0],y+v[1]])
 }
 function tag(name,fn){
  const b=document.createElement('button');b.type='button';b.className='pnl-name';b.textContent=name;b.setAttribute('aria-label','Trò chuyện với '+name);b.onclick=fn;return b
 }
 return {floor,read,point,arrows,tag,track}
})();
