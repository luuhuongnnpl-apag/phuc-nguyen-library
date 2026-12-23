'use strict';
const PNLCinematic=(()=>{
 let active=null;
 function stop(){if(!active)return;const a=active;active=null;clearTimeout(a.timer);a.card?.remove();a.reset?.()}
 function focus(root,x,y){
  const stage=root.closest('.indoor-layout'),scroll=stage?.querySelector('.indoor-scroll'),world=scroll?.querySelector('.indoor-world');
  if(!world)return ()=>{};
  if(scroll.focusScene){scroll.focusScene(x,y-5);return ()=>scroll.overview()}
  const oldWidth=world.style.width,oldMin=world.style.minWidth,old=[scroll.scrollLeft,scroll.scrollTop];
  let cancelled=false;const px=x/100,py=y/100;
  const narrow=scroll.clientWidth<700,zoom=narrow?1.55:1.8;world.style.width=(zoom*100)+'%';world.style.minWidth=Math.max(scroll.clientWidth*zoom,740)+'px';stage.classList.add('pnl-focused');
  const move=()=>{if(cancelled||!world.isConnected)return;scroll.scrollLeft=Math.max(0,world.clientWidth*px-scroll.clientWidth*(narrow?.50:.32));scroll.scrollTop=Math.max(0,world.clientHeight*py-scroll.clientHeight*(narrow?.32:.43))};
  move();requestAnimationFrame(move);
  return ()=>{cancelled=true;stage.classList.remove('pnl-focused');world.style.width=oldWidth;world.style.minWidth=oldMin;scroll.scrollLeft=old[0];scroll.scrollTop=old[1]}
 }
 function mount(root,{profile,npc='Nhân viên',line='',focusPoint=null}={}){
  stop();if(!root||!profile)return {say(){},exchange(){}};
  const stage=root.closest('.indoor-layout'),world=stage?.querySelector('.indoor-world'),actor=world?.querySelector('#indoorActor'),staff=world?.querySelector('.indoor-npc');
  const card=document.createElement('section');card.className='pnl-cine-live';card.setAttribute('aria-label','Hội thoại');
  const speaker=document.createElement('b'),words=document.createElement('p'),close=document.createElement('button');close.type='button';close.textContent='×';close.setAttribute('aria-label','Kết thúc cận cảnh');words.setAttribute('aria-live','polite');card.append(speaker,close,words);
  let reset=null;
  if(stage&&actor){stage.append(card);const ax=parseFloat(actor.style.left)||50,ay=parseFloat(actor.style.top)||65,nx=parseFloat(staff?.style.left)||ax,ny=parseFloat(staff?.style.top)||ay;const near=Math.hypot(nx-ax,ny-ay)<25;reset=focusPoint?focus(root,...focusPoint):focus(root,near?(ax+nx)/2:ax,(near?(ay+ny)/2:ay)-6)}
  else root.prepend(card);
  const a={card,reset,timer:null};active=a;close.onclick=stop;
  function say(who,text){clearTimeout(a.timer);speaker.textContent=who==='player'?profile.nickname:npc;words.textContent=String(text||'');card.dataset.speaker=who}
  function exchange(choice,reply){say('player',choice);a.timer=setTimeout(()=>{if(active===a)say('npc',reply)},650)}
  say('npc',line);return {say,exchange,card}
 }
 return {mount,stop,focus}
})();
