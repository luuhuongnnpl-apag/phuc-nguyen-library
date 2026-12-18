'use strict';
/* Lightweight cinematic dialogue: original portraits, synchronized scripted lines,
   optional local speech synthesis. No API, generated legal advice, or remote voice service. */
const PNLCinematic=(()=>{
 const A='assets/pnl-city/';
 const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
 let activeVoice=null;
 function stop(){if(activeVoice){try{speechSynthesis.cancel()}catch{}activeVoice=null}}
 function mount(root,{profile,npcIndex=2,npc='Nhân viên',scene='venue-office-v5.webp',line='',after=null}={}){
  if(!root||!profile)return {say(){},exchange(){}};
  root.querySelector('.pnl-cine')?.remove();stop();
  const card=el('section','pnl-cine');card.setAttribute('aria-label','Cảnh hội thoại');
  const shot=el('div','pnl-cine-shot');shot.style.backgroundImage='url('+A+scene+')';shot.dataset.speaker='npc';
  const player=el('div','pnl-cine-person pnl-cine-player'),npcBox=el('div','pnl-cine-person pnl-cine-npc');
  let playerImg=el('img'),npcImg=el('img');playerImg.alt='';npcImg.alt='';playerImg.src=A+'chibi-'+Math.max(0,Math.min(5,profile.artIndex|0))+'.webp';player.append(playerImg);npcBox.append(npcImg);
  if(typeof PNLWardrobe!=='undefined')PNLWardrobe.renderSprite(playerImg,profile.characterId,profile.artIndex);
  const isPortrait=npcIndex===1||npcIndex===2,portrait=(mood)=>A+'portrait-'+(npcIndex===1?'minh':'linh')+'-'+mood+'-v6.webp';
  npcBox.classList.toggle('pnl-cine-portrait',isPortrait);
  const npcFallback=A+'chibi-'+Math.max(0,Math.min(5,npcIndex|0))+'.webp';
  npcImg.onerror=()=>{npcImg.onerror=null;npcImg.src=npcFallback;npcBox.classList.remove('pnl-cine-portrait')};
  npcImg.src=isPortrait?portrait('neutral'):npcFallback;
  shot.append(player,npcBox);
  const quote=el('div','pnl-cine-dialog'),speaker=el('b','pnl-cine-speaker',npc),words=el('p','pnl-cine-line',line);quote.append(speaker,words);
  const toolbar=el('div','pnl-cine-controls'),listen=el('button','', '🔊 Nghe thoại'),collapse=el('button','', 'Ẩn cảnh'),voiceStatus=el('span','pnl-cine-status','');listen.type=collapse.type='button';voiceStatus.setAttribute('role','status');
  toolbar.append(listen,collapse,voiceStatus);card.append(shot,quote,toolbar);
  if(after&&after.parentElement===root)after.after(card);else root.prepend(card);
  let current={speaker:'npc',line,mood:'speaking'},timer=null;
  function say(who,text,mood='speaking'){
    clearTimeout(timer);stop();listen.textContent='🔊 Nghe thoại';current={speaker:who,line:String(text||''),mood};speaker.textContent=who==='npc'?npc:profile.nickname;words.textContent=current.line;
    shot.dataset.speaker=who;shot.dataset.mood=mood;shot.classList.remove('pnl-cine-beat');void shot.offsetWidth;shot.classList.add('pnl-cine-beat');
    if(isPortrait){npcImg.src=who==='npc'?portrait(mood==='serious'?'serious':'speaking'):portrait('neutral');}
    if(who==='npc'&&mood!=='serious')timer=setTimeout(()=>{if(card.isConnected&&current.speaker==='npc'&&isPortrait)npcImg.src=portrait('neutral')},1800);
    voiceStatus.textContent='';
  }
  function exchange(choice,reply,mood='speaking'){
    say('player',choice,'speaking');timer=setTimeout(()=>{if(card.isConnected)say('npc',reply,mood)},matchMedia('(prefers-reduced-motion: reduce)').matches?0:700);
  }
  listen.onclick=()=>{
    if(!('speechSynthesis' in window&&'SpeechSynthesisUtterance' in window)){voiceStatus.textContent='Thiết bị chưa hỗ trợ giọng đọc.';return}
    if(activeVoice){stop();voiceStatus.textContent='';listen.textContent='🔊 Nghe thoại';return}
    const voices=speechSynthesis.getVoices();const vi=voices.find(v=>/^vi(?:-|_)/i.test(v.lang)||v.lang==='vi');
    if(!vi){voiceStatus.textContent='Chưa có giọng tiếng Việt trên thiết bị. Vẫn đọc được phụ đề.';return}
    const u=new SpeechSynthesisUtterance(current.line);u.lang='vi-VN';u.voice=vi;u.rate=.95;activeVoice=u;listen.textContent='Dừng thoại';
    u.onend=u.onerror=()=>{if(activeVoice===u){activeVoice=null;listen.textContent='🔊 Nghe thoại'}};
    speechSynthesis.speak(u);if(current.speaker==='npc'&&isPortrait){clearTimeout(timer);npcImg.src=portrait(current.mood==='serious'?'serious':'speaking');}
  };
  collapse.onclick=()=>{const hidden=shot.hidden;shot.hidden=!hidden;collapse.textContent=hidden?'Ẩn cảnh':'Hiện cảnh';collapse.setAttribute('aria-expanded',String(hidden));if(!hidden)stop()};
  collapse.setAttribute('aria-expanded','true');say('npc',line);
  return {say,exchange,card};
 }
 return {mount,stop};
})();
