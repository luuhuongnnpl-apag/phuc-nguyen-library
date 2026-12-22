// Keep scene coordinates in percentages, including after a viewport change.
const PNLView=(()=>{
 function mount(sc,world,selector){
  PNLFigure.crowd(world);
  const map=selector==='.city-character',home=selector==='.home-v2-actor';
  const bar=document.createElement('div');
  bar.className='pnl-camera';bar.setAttribute('role','group');bar.setAttribute('aria-label','Khung nhìn');
  sc.after(bar);
  let zoom=map?1.18:1;
  function center(){
   const el=world.querySelector(selector);if(!el)return;
   const x=parseFloat(el.style.left)||50,y=parseFloat(el.style.top)||50;
   sc.scrollLeft=world.clientWidth*x/100-sc.clientWidth/2;
   sc.scrollTop=world.clientHeight*y/100-sc.clientHeight*(map?.56:.64)
  }
  sc.centerPlayer=center;
  function resize(){
   const fit=home||world.classList.contains('art26'),aspect=home?1.5:1672/941;
   const width=fit?Math.min(sc.clientWidth,sc.clientHeight*aspect):Math.max(sc.clientWidth,sc.clientHeight*1.5,map?1160:780);
   if(fit)world.style.marginTop=Math.max(0,(sc.clientHeight-width*zoom/aspect)/2)+'px';
   world.style.width=Math.round(width*zoom)+'px';
   center();
   minus.disabled=zoom<=1;plus.disabled=zoom>=2.5;
  }
  function button(name,symbol,fn){
   const b=document.createElement('button');b.type='button';b.title=name;b.setAttribute('aria-label',name);
   b.textContent=symbol;b.onclick=fn;bar.append(b);return b
  }
  const minus=button('Thu nhỏ','−',()=>{zoom=Math.max(1,zoom-.25);resize()});
  button('Đưa nhân vật vào giữa','◎',center);
  const plus=button('Phóng to','+',()=>{zoom=Math.min(2.5,zoom+.25);resize()});
  if(map){
   const link=document.createElement('a');link.href='index.html';link.textContent='← PNL';link.className='pnl-return';
   document.querySelector('.city-map-actions').prepend(link);
  }
  if(!home)bar.style.right='10px';
  const ro=new ResizeObserver(resize);ro.observe(sc);resize()
 }
 return {mount}
})();
