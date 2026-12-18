'use strict';
/* Side activities and original illustrated home: uses the same per-character PN ledger. */
const PNLLife=(()=>{
 const A='assets/pnl-city/';
 // Select lighter scene textures for phones/tablets or explicit data-saver mode.
 const lite=()=>matchMedia('(max-width: 800px), (pointer: coarse)').matches||navigator.connection?.saveData===true;
 const lightImages={'city-map-v1.webp':'city-map-mobile.webp','district-v1.webp':'district-mobile.webp','home-v2.webp':'home-mobile.webp'};
 const art=name=>A+(lite()&&lightImages[name]||name);
 const $=(root,sel)=>root.querySelector(sel);
 const e=(root,sel,fn)=>{const b=$(root,sel);if(b)b.onclick=fn};
 const names={cook:'Nấu ăn',bath:'Tắm rửa',tv:'Xem TV',read:'Đọc sách',overtime:'Tăng ca',gym:'Vận động',sleep:'Nghỉ đêm (23:00)'};
 const done=(d,k)=>Boolean(d.life.done[k]);
 const sold=(d,k)=>Boolean(d.today.spent[k]||d.today.cashSpent?.[k]);
 const money=PNLDaily.money;
 function seq(root,steps,order,finish){
  let step=0;root.innerHTML='<div class="life-game"><div class="life-steps" aria-label="Tiến độ"></div><p id="miniPrompt">Chọn thao tác theo trình tự hợp lý.</p><div class="life-options">'+steps.map(([id,label])=>'<button type="button" data-mini="'+id+'">'+label+'</button>').join('')+'</div><p id="miniFeedback" class="life-feedback" role="status"></p></div>';
  function update(){const bar=$(root,'.life-steps');bar.replaceChildren(...order.map((_,i)=>{const p=document.createElement('span');p.className=i<step?'ok':'';p.textContent=i<step?'✓':String(i+1);return p}));$(root,'#miniPrompt').textContent='Bước '+Math.min(step+1,order.length)+'/'+order.length}
  root.querySelectorAll('[data-mini]').forEach(b=>b.onclick=()=>{if(b.dataset.mini!==order[step]){$(root,'#miniFeedback').textContent='Chưa đúng thứ tự. Hãy thử thao tác khác.';return}b.disabled=true;step++;$(root,'#miniFeedback').textContent='Đúng thao tác.';update();if(step===order.length){try{finish()}catch(err){$(root,'#miniFeedback').textContent=err.message}}});update();
 }
 function reading(root,finish){
  root.innerHTML='<article class="life-book"><small>Trang sách hôm nay</small><h3>Một ngày có kế hoạch</h3><p>Mai ghi lại những việc cần làm vào đầu ngày. Khi gặp một việc mới, cô xem việc nào cần hoàn thành trước, dành thời gian tập trung rồi kiểm tra lại kết quả. Cuối ngày, Mai ghi một dòng về điều đã học được để hôm sau làm tốt hơn.</p><p><b>Mai làm gì cuối ngày để tiếp tục tiến bộ?</b></p><div class="life-options"><button data-answer="1">Ghi lại điều đã học được</button><button data-answer="2">Bỏ qua việc kiểm tra kết quả</button><button data-answer="3">Chỉ làm những việc dễ nhất</button></div><p class="life-feedback" role="status"></p></article>';
  root.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{if(b.dataset.answer!=='1'){$(root,'.life-feedback').textContent='Đọc lại đoạn cuối của câu chuyện nhé.';return}try{finish()}catch(err){$(root,'.life-feedback').textContent=err.message}});
 }
 function film(root,finish){
  const scenes=[['city-map-v1.webp','Phố nhỏ thức giấc','Một ngày mới bắt đầu tại Công viên Phúc Nguyên.'],['district-v1.webp','Những người bạn','Sau giờ làm, cả nhóm gặp nhau tại phố thương mại.'],['home-v2.webp','Về nhà','Khi ánh đèn lên, mỗi người lại trở về mái nhà ấm áp.']];
  let scene=0,playing=false,timer=null,ended=false;
  root.innerHTML='<div class="life-film"><div class="life-film-screen"><img id="filmFrame" alt="Cảnh phim minh họa"><div class="life-film-shade"><strong id="filmTitle"></strong><p id="filmCaption"></p></div></div><div class="life-film-controls"><button id="filmPlay" type="button">Bật phim</button><span id="filmCounter"></span><button id="filmNext" type="button" disabled>Cảnh tiếp theo</button></div><p class="life-feedback" role="status"></p></div>';
  const show=()=>{if(!root.isConnected){clearTimeout(timer);return}const f=scenes[scene];$(root,'#filmFrame').src=art(f[0]);$(root,'#filmTitle').textContent=f[1];$(root,'#filmCaption').textContent=f[2];$(root,'#filmCounter').textContent='Cảnh '+(scene+1)+'/'+scenes.length};
  const step=()=>{clearTimeout(timer);if(!root.isConnected||!playing||ended||root.closest('dialog')&&!root.closest('dialog').open){playing=false;return}if(scene<scenes.length-1){scene++;show();timer=setTimeout(step,4000)}else{ended=true;playing=false;$(root,'#filmPlay').textContent='Đã xem xong';$(root,'#filmPlay').disabled=true;$(root,'#filmNext').disabled=true;try{finish()}catch(err){$(root,'.life-feedback').textContent=err.message}}};
  e(root,'#filmPlay',()=>{if(ended)return;playing=!playing;$(root,'#filmPlay').textContent=playing?'Tạm dừng':'Tiếp tục';$(root,'#filmNext').disabled=!playing;if(playing)timer=setTimeout(step,4000);else clearTimeout(timer)});
  e(root,'#filmNext',()=>{if(playing)step()});show();
 }
 function success(root,msg){root.innerHTML='<div class="life-success"><b>✓ '+msg+'</b></div>'}
 function service(root,place,profile,refresh){
  let d=PNLDaily.touch(profile.characterId),day=d.day;
  const reload=()=>{d=PNLDaily.touch(profile.characterId);refresh()};
  function finishActivity(k){const next=PNLDaily.lifeAction(profile.characterId,k,day);reload();success(root,k==='read'?'Đã đọc sách · +2 PN':'Đã hoàn thành hoạt động vận động.');return next}
  if(place==='library'){root.innerHTML='<section class="life-venue"><b>Thư viện thành phố</b><p>'+(done(d,'read')?'Hôm nay đã đọc sách. Có thể đọc lại nhưng không được thưởng thêm.':'Đọc một trang và trả lời câu hỏi · +2 PN mỗi ngày (dùng chung với đọc tại nhà).')+'</p><div id="venueGame"></div></section>';reading($(root,'#venueGame'),()=>{if(done(d,'read'))success($(root,'#venueGame'),'Đã đọc lại.');else finishActivity('read')});return}
  if(place==='gym'){root.innerHTML='<section class="life-venue"><b>Khu vận động</b><p>Hoàn thành chuỗi thao tác mô phỏng vận động trong game. Không tính EXP nghề nghiệp.</p><div id="venueGame"></div></section>';if(done(d,'gym'))success($(root,'#venueGame'),'Đã vận động hôm nay.');else seq($(root,'#venueGame'),[['cool','Kết thúc'],['warm','Chuẩn bị'],['move','Vận động']],['warm','move','cool'],()=>finishActivity('gym'));return}
  const p=PNLDaily.leisure[place];if(!p)return;
  root.innerHTML='<section class="life-venue"><div class="life-pay"><span>'+p.name+'</span><b>'+money(p.cost)+'</b></div><p>Ví hiện có: <b id="venueCash">'+money(d.cash)+'</b></p><div id="venueGame"></div><p class="life-feedback" id="venueFeedback" role="status"></p></section>';
  const game=$(root,'#venueGame'),fb=$(root,'#venueFeedback');
  function pay(){const next=PNLDaily.buy(profile.characterId,place,day);reload();$(root,'#venueCash').textContent=money(next.cash);if(place==='cinema'){fb.textContent='Đã mua vé. Mời vào phòng chiếu.';film(game,()=>{fb.textContent='✓ Đã xem phim ngắn Phố nhỏ thức giấc.'})}else{success(game,place==='supermarket'?'Đã có 1 giỏ nguyên liệu để nấu ăn.':place==='pharmacy'?'Đã mua bộ vật dụng sơ cứu ảo.':'Đã mua vật lưu niệm, hãy xem tại kệ đồ ở nhà.');fb.textContent='Thanh toán thành công. EXP không đổi.'}}
  if(sold(d,place)){if(place==='cinema')film(game,()=>{fb.textContent='✓ Đã xem phim.'});else success(game,'Đã mua hôm nay.');return}
  if(d.cash<p.cost){fb.textContent='Ví không đủ PN.';return}
  if(place==='supermarket'||place==='pharmacy'){
   const items=place==='supermarket'?[['rice','Gạo'],['egg','Trứng'],['veg','Rau'],['souvenir','Đồ lưu niệm'],['ticket','Vé phim']]:[['bandage','Băng dán'],['gauze','Gạc đóng gói'],['coffee','Cà phê'],['book','Sách']];
   const required=place==='supermarket'?['rice','egg','veg']:['bandage','gauze'];
   game.innerHTML='<p>'+ (place==='supermarket'?'Chọn đúng giỏ đồ theo danh sách bếp: gạo, trứng, rau.':'Chọn đồ theo phiếu mua vật dụng: băng dán và gạc đóng gói. Không tư vấn thuốc.')+'</p><div class="life-basket">'+items.map(([id,label])=>'<label><input type="checkbox" value="'+id+'"> '+label+'</label>').join('')+'</div><button id="venueBuy">Thanh toán '+money(p.cost)+'</button>';
   e(game,'#venueBuy',()=>{const chosen=[...game.querySelectorAll('input:checked')].map(b=>b.value);if(chosen.length!==required.length||!required.every(x=>chosen.includes(x))){fb.textContent='Giỏ hàng chưa đúng danh sách, kiểm tra lại.';return}try{pay()}catch(err){fb.textContent=err.message}});return
  }
  if(place==='shop'){game.innerHTML='<p>Chọn một món trang trí cho nhà.</p><div class="life-basket"><label><input type="radio" name="souvenir" value="gift"> Hộp lưu niệm</label><label><input type="radio" name="souvenir" value="book"> Sổ trang trí</label><label><input type="radio" name="souvenir" value="plant"> Chậu cây nhỏ</label></div><button id="venueBuy">Thanh toán '+money(p.cost)+'</button>';e(game,'#venueBuy',()=>{if(!game.querySelector('input:checked')){fb.textContent='Chọn một món trước khi thanh toán.';return}try{pay()}catch(err){fb.textContent=err.message}});return}
  game.innerHTML='<p>Phim ngắn: Phố nhỏ thức giấc · ba cảnh minh họa có lời dẫn.</p><button id="venueBuy">Mua vé '+money(p.cost)+'</button>';e(game,'#venueBuy',()=>{try{pay()}catch(err){fb.textContent=err.message}});
 }
 function mountHome({app,profile,asset,exit,alive}){
  const id=profile.characterId,key='pnl.city.home.v1.'+id;let income=PNLDaily.touch(id),scheduleRefresh=null;
  const stations={bed:{name:'Phòng ngủ',point:[35,42],label:[27,36],action:'sleep'},bath:{name:'Phòng tắm',point:[52,37],label:[51,30],action:'bath'},kitchen:{name:'Bếp',point:[69,43],label:[79,35],action:'cook'},tv:{name:'Phòng khách',point:[28,84],label:[16,66],action:'tv'},desk:{name:'Bàn làm việc',point:[74,82],label:[87,74],action:'overtime'},shelf:{name:'Kệ sách',point:[68,78],label:[70,60],action:'read'},door:{name:'Cửa ra',point:[52,71],label:[52,80]}};
  let spot='door',walking=false;try{const z=localStorage.getItem(key);if(Object.hasOwn(stations,z))spot=z}catch{}
  app.innerHTML='<section class="city-area home-v2"><div class="city-head"><div><h2 id="homeTitle"></h2><p>Nhà riêng · Khu dân cư</p></div><button class="go" id="homeExit">Ra khỏi nhà</button></div><div class="home-v2-hud"><b id="homeClock"></b><span id="homeCareer"></span><span id="homeWallet"></span><span id="homeIncome"></span></div><section class="home-v2-card"><div class="home-v2-scene" tabindex="0" aria-label="Không gian nhà 3D phối cảnh. Chọn địa điểm để đi bộ."><img class="home-v2-bg" decoding="async" src="'+art('home-v2.webp')+'" alt="Nhà 3D phối cảnh, phòng ngủ, phòng tắm, bếp, phòng khách và góc học tập">'+Object.entries(stations).map(([z,p])=>'<button class="home-v2-point" data-zone="'+z+'" style="left:'+p.label[0]+'%;top:'+p.label[1]+'%">'+p.name+'</button>').join('')+'<div class="home-v2-shadow"></div><img class="home-v2-actor" src="'+asset(profile.artIndex)+'" alt="Nhân vật"><span class="home-v2-tag"></span><div id="sleepOverlay" hidden></div></div><aside class="home-v2-side"><h3>Hoạt động hôm nay</h3><div id="lifeTasks"></div><div class="home-v2-inventory" id="homeInventory"></div><section id="homeActivity"><h3 id="homeActionTitle"></h3><p id="homeStatus" role="status"></p><div id="homeGame"></div></section></aside></section><dialog class="city-place-dialog" id="homeDialog"><div class="city-place-head"><h2 id="homeDialogTitle"></h2><button id="homeDialogClose" aria-label="Đóng">×</button></div><div id="homeDialogGame"></div></dialog></section>';
  const root=app,scene=$(root,'.home-v2-scene'),actor=$(root,'.home-v2-actor'),shadow=$(root,'.home-v2-shadow'),tag=$(root,'.home-v2-tag'),game=$(root,'#homeGame'),status=$(root,'#homeStatus'),title=$(root,'#homeActionTitle'),dialog=$(root,'#homeDialog');
  $(root,'#homeTitle').textContent='Nhà của '+profile.nickname;tag.textContent=profile.nickname;
  const reload=()=>{income=PNLDaily.touch(id);renderHUD()};
  const renderHUD=()=>{
   $(root,'#homeClock').textContent='◷ '+PNLDaily.clockText(income.life.clock)+' · Giờ mô phỏng'+(done(income,'sleep')?' · Đã ngủ':'');
   $(root,'#homeCareer').textContent=(income.level?'Lv '+income.level+' · ':'')+income.total+' EXP';
   $(root,'#homeWallet').textContent='Ví '+money(income.cash);$(root,'#homeIncome').textContent='Thu hôm nay '+money(income.todayIncome);
   $(root,'#lifeTasks').innerHTML=Object.entries(PNLDaily.meals).map(([k,v])=>'<div class="home-v2-task '+(income.life.plan.meals[k]?'complete':'')+'"><span>'+(income.life.plan.meals[k]?'✓':'○')+' '+v.name+'</span><small>'+PNLDaily.clockText(v.start)+'–'+PNLDaily.clockText(v.end)+'</small></div>').join('')+['cook','bath','tv','read','overtime','sleep'].map(k=>'<div class="home-v2-task '+(done(income,k)?'complete':'')+'"><span>'+(done(income,k)?'✓':'○')+' '+names[k]+'</span><small>'+(k==='overtime'&&!income.hasOvertime?'Không có ca':k==='read'?'+2 PN':k==='overtime'?'+5 PN':k==='sleep'?'23:00':'')+'</small></div>').join('');
   $(root,'#homeInventory').textContent='Nguyên liệu: '+income.groceries+' · Vật lưu niệm: '+income.items+' · Bộ sơ cứu: '+income.kits;
   $(root,'#sleepOverlay').hidden=!done(income,'sleep');scheduleRefresh?.();
  };
  function mark(p,duration=0){for(const el of [actor,tag,shadow]){el.style.transitionDuration=duration+'ms';el.style.left=p[0]+'%';el.style.top=(p[1]-(el===tag?14:0))+'%'}}
  function finish(k){const r=PNLDaily.lifeAction(id,k,income.day);income=r;renderHUD();dialog.close();success(game,names[k]+' hoàn thành'+(PNLDaily.lifeDefs[k].reward?' · +'+PNLDaily.lifeDefs[k].reward+' PN':''));status.textContent=k==='sleep'?'Đã nghỉ. Các nhiệm vụ mới xuất hiện ngày mai.':'Hoạt động đã ghi vào nhật ký hôm nay.'}
  function launch(k,fun){reload();const error=PNLDaily.activityBlocked(income,k);if(error){status.textContent=error;return}
   $(root,'#homeDialogTitle').textContent=names[k];fun($(root,'#homeDialogGame'),()=>finish(k));dialog.showModal()}
  function setAction(z){
   reload();const st=stations[z];title.textContent=st.name;game.replaceChildren();const descriptions={bed:'Bật chế độ ngủ từ 22:30. Khi đồng hồ đến 23:00, nhân vật tự đi ngủ và nhận 2 PN.',bath:'Vào phòng tắm, thực hiện các thao tác theo thứ tự.',kitchen:'Dùng một giỏ nguyên liệu để chuẩn bị bữa tối.',tv:'Bật TV và xem một phim ngắn minh họa.',desk:'Kiểm tra nhiệm vụ tăng ca và nhật ký thu nhập.',shelf:'Đọc sách, nhận 2 PN một lần/ngày; xem vật dụng đã mua.',door:'Ra ngoài và trở lại khu dân cư.'};
   status.textContent=descriptions[z];let b=(label,fn,disable=false)=>{const button=document.createElement('button');button.className='life-action-btn';button.textContent=label;button.disabled=disable;button.onclick=fn;game.append(button);return button};
   if(z==='door'){b('Ra thành phố',exit);return}
   if(z==='bed'){const m=income.life.clock,p=income.life.plan;const action=fn=>{try{income=fn();setAction(z)}catch(err){status.textContent=err.message}};if(done(income,'sleep')){status.textContent=p.onTimeSleep?'Đã ngủ đúng giờ · +2 PN.':'Đã nghỉ hôm nay.';return}if(m<1350)b('Chờ đến 22:30',()=>action(()=>PNLDaily.waitUntil(id,1350,income.day)));else if(m<1380){b(p.armed?'Tắt chế độ ngủ':'Bật chế độ đi ngủ',()=>action(()=>PNLDaily.armSleep(id,income.day,!p.armed)));if(p.armed)status.textContent='Đã bật chế độ ngủ. Đúng 23:00 sẽ tự ngủ và cộng 2 PN.';b('Chờ đến 23:00',()=>action(()=>PNLDaily.waitUntil(id,1380,income.day)))}else{status.textContent='Đã 23:00. Các hoạt động đã khóa. Chưa bật chế độ ngủ trước giờ nên không có thưởng đúng giờ.';b('Đi ngủ',()=>{try{finish('sleep')}catch(err){status.textContent=err.message}})}return}
   if(z==='desk'){b('Xem nhật ký thu nhập',()=>{status.textContent='Đã nhận lương '+money(income.salary)+' · Thưởng '+money(income.bonus)+' · Chi tiêu '+money(income.spent)+'.'});b(income.hasOvertime?'Làm việc tăng ca · +5 PN':'Hôm nay không có tăng ca',()=>launch('overtime',(r,f)=>seq(r,[['b','Xếp phiếu VP-02'],['c','Xếp phiếu VP-03'],['a','Xếp phiếu VP-01']],['a','b','c'],f)),!income.hasOvertime||done(income,'overtime')||done(income,'sleep'));return}
   if(z==='shelf'){b('Đọc sách · +2 PN',()=>launch('read',reading),done(income,'read')||done(income,'sleep'));b('Xem đồ đã mua',()=>{status.textContent='Kệ nhà có '+income.items+' vật lưu niệm; tủ đồ có '+income.kits+' bộ sơ cứu ảo.'});return}
   if(z==='kitchen'){const meal=PNLDaily.mealNow(income);if(meal&&!done(income,'sleep'))b(PNLDaily.meals[meal].name+' · 15 phút',()=>{try{income=PNLDaily.eat(id,meal,income.day);setAction(z);status.textContent='Đã ghi nhận '+PNLDaily.meals[meal].name.toLowerCase()+' đúng giờ · '+PNLDaily.mealCount(income.life)+'/3 bữa.'}catch(err){status.textContent=err.message}});else status.textContent='Bữa sáng 06:00–08:00 · trưa 12:00–13:30 · tối 17:30–19:30.';b('Bắt đầu nấu ăn · 35 phút',()=>launch('cook',(r,f)=>seq(r,[['serve','Bày bữa tối'],['prep','Chuẩn bị nguyên liệu'],['cook','Nấu món ăn']],['prep','cook','serve'],f)),done(income,'cook')||done(income,'sleep'));}
   if(z==='bath')b('Bắt đầu tắm',()=>launch('bath',(r,f)=>seq(r,[['dry','Lau khô và kết thúc'],['shower','Tắm'],['prepare','Chuẩn bị khăn và đồ tắm']],['prepare','shower','dry'],f)),done(income,'bath')||done(income,'sleep'));
   if(z==='tv')b('Bật TV',()=>launch('tv',film),done(income,'tv')||done(income,'sleep'));
   if(z!=='kitchen'&&done(income,st.action))status.textContent='Đã hoàn thành '+names[st.action]+' hôm nay.';
  }
  function route(from,to){const center=[52,56],door=[52,71];if(from===to)return [];let arr=[];if(['tv','desk','shelf'].includes(from))arr.push(door);else if(from!=='door')arr.push(center);if(['tv','desk','shelf'].includes(to))arr.push(door);else if(to!=='door')arr.push(center);arr.push(stations[to].point);return arr.filter((p,i)=>!i||p[0]!==arr[i-1][0]||p[1]!==arr[i-1][1])}
  function go(z,after){if(walking||!Object.hasOwn(stations,z))return;if(z===spot){setAction(z);if(after)after();return}walking=true;game.replaceChildren();status.textContent='Đang đi đến '+stations[z].name.toLowerCase()+'…';scene.querySelectorAll('[data-zone]').forEach(b=>b.disabled=true);let path=route(spot,z);const step=()=>{if(!alive()||!scene.isConnected)return;if(path.length){mark(path.shift(),360);setTimeout(step,390);return}walking=false;spot=z;try{localStorage.setItem(key,z)}catch{}scene.querySelectorAll('[data-zone]').forEach(b=>{b.disabled=false;b.setAttribute('aria-current',String(b.dataset.zone===z))});setAction(z);if(after)after()};step()}
  scene.querySelectorAll('[data-zone]').forEach(b=>b.onclick=()=>go(b.dataset.zone));
  scene.onclick=ev=>{if(ev.target.closest('button')||walking)return;const b=scene.getBoundingClientRect(),x=(ev.clientX-b.left)/b.width*100,y=(ev.clientY-b.top)/b.height*100;const nearest=Object.entries(stations).map(([id,s])=>[id,Math.hypot(x-s.point[0],y-s.point[1])]).sort((a,b)=>a[1]-b[1])[0];if(nearest[1]<22)go(nearest[0])};
  e(root,'#homeExit',()=>go('door',exit));e(root,'#homeDialogClose',()=>dialog.close());
  const clockHost=document.createElement('div');$(root,'.home-v2-hud').after(clockHost);scheduleRefresh=PNLSchedule.mount(clockHost,id,()=>spot==='kitchen'&&!walking?'homeKitchen':'home',()=>setAction(spot));
  mark(stations[spot].point);scene.querySelectorAll('[data-zone]').forEach(b=>b.setAttribute('aria-current',String(b.dataset.zone===spot)));renderHUD();setAction(spot);
 }
 return {mountHome,service,lite,art};
})();


