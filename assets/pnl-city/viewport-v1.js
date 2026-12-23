// Keep scene coordinates in percentages, including after a viewport change.
const PNLView=(()=>{
 function mount(sc,world,selector){
  PNLFigure.crowd(world);PNLWalk.track(world);
  const map=selector==='.city-character',home=selector==='.home-v2-actor';
  const bar=document.createElement('div');
  bar.className='pnl-camera';bar.setAttribute('role','group');bar.setAttribute('aria-label','Khung nhìn');
  sc.after(bar);
  let zoom=1,focus=null;
  const aspect=map?1.14:world.classList.contains('art26')?1672/941:1.5;
  const art=world.querySelector('img');
  if(art)sc.style.setProperty('--backdrop','url("'+art.src+'")');
  sc.classList.add('pnl-stage');
  function center(){
   const el=world.querySelector(selector);if(!el)return;
   const [x,y]=focus||[parseFloat(el.style.left)||50,parseFloat(el.style.top)||50];
   const panel=focus&&sc.clientWidth>800&&!map?Math.min(360,sc.clientWidth*.32):0;
   const left=sc.parentElement.querySelector('.inventory-left');
   sc.scrollLeft=world.clientWidth*x/100-(sc.clientWidth+(left?panel:-panel))/2;
   sc.scrollTop=world.clientHeight*y/100-sc.clientHeight*(focus?.46:map?.56:.64)
  }
  sc.centerPlayer=center;
  function resize(){
   const w=sc.clientWidth,h=sc.clientHeight;
   if(!w||!h)return;
   const portrait=w<h;
   const width=Math.min(w,h*aspect*(map?1.29:1.15));
   const height=Math.min(h,width/aspect*(portrait?(map?1.48:1.32):1.18));
   const factor=focus?Math.max(zoom,Math.min(2.4,h/height)):zoom;
   world.style.width=Math.round(width*factor)+'px';
   world.style.height=Math.round(height*factor)+'px';
   world.style.margin=Math.max(0,(h-height*factor)*(focus&&portrait?.12:.5))+'px auto 0';
   center();
   minus.disabled=zoom<=1;plus.disabled=zoom>=3;
  }
  sc.focusScene=(x,y)=>{focus=[x,y];zoom=map?1.85:1.52;resize()};
  sc.overview=()=>{focus=null;zoom=1;resize()};
  function button(name,symbol,fn){
   const b=document.createElement('button');b.type='button';b.title=name;b.setAttribute('aria-label',name);
   b.textContent=symbol;b.onclick=fn;bar.append(b);return b
  }
  const minus=button('Thu nhỏ','−',()=>{zoom=Math.max(1,zoom-.25);if(zoom===1)focus=null;resize()});
  button('Xem toàn cảnh','◎',sc.overview);
  const plus=button('Phóng to','+',()=>{zoom=Math.min(3,zoom+.25);resize()});
  if(map){
   const link=document.createElement('a');link.href='index.html';link.textContent='← PNL';link.className='pnl-return';
   document.querySelector('.city-map-actions').prepend(link);
  }
  if(!home)bar.style.right='10px';
  const ro=new ResizeObserver(()=>{if(!sc.isConnected){ro.disconnect();return}resize()});ro.observe(sc);resize()
 }
 return {mount}
})();
