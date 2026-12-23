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
   const aspect=world.classList.contains('art26')?1672/941:1.5;
   const width=Math.max(sc.clientWidth,sc.clientHeight*aspect,map?1160:0);
   world.style.marginTop='0';
   world.style.width=Math.ceil(width*zoom)+'px';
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
  const ro=new ResizeObserver(()=>{if(!sc.isConnected){ro.disconnect();return}resize()});ro.observe(sc);resize()
 }
 return {mount}
})();
