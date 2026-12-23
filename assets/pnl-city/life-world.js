'use strict';
/* Side activities and illustrated home with SVG avatar poses, wardrobe and side task panel: uses the same per-character PN ledger. */
const PNLLife=(()=>{
 const A='assets/pnl-city/';
 // Select lighter scene textures for phones/tablets or explicit data-saver mode.
 const lite=()=>matchMedia('(max-width: 800px), (pointer: coarse)').matches||navigator.connection?.saveData===true;
 const lightImages={'city-map-v1.webp':'city-map-mobile.webp','district-v1.webp':'district-mobile.webp','home-v2.webp':'home-mobile.webp','city-merged-v1.webp':'city-merged-mobile.webp','city-plan-v4.webp':'city-plan-mobile-v4.webp'};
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
  function finishActivity(k){const next=PNLDaily.lifeAction(profile.characterId,k,day);reload();success(root,k==='read'?'Đã đọc sách · +2 PN · +2 EXP':'Đã hoàn thành vận động · +2 EXP');return next}
  if(place==='library'){root.innerHTML='<section class="life-venue"><b>Thư viện thành phố</b><p>'+(done(d,'read')?'Hôm nay đã đọc sách. Có thể đọc lại nhưng không được thưởng thêm.':'Đọc một trang và trả lời câu hỏi · +2 PN và +2 EXP mỗi ngày (dùng chung với đọc tại nhà).')+'</p><div id="venueGame"></div></section>';reading($(root,'#venueGame'),()=>{if(done(d,'read'))success($(root,'#venueGame'),'Đã đọc lại.');else finishActivity('read')});return}
  if(place==='gym'){root.innerHTML='<section class="life-venue"><b>Khu vận động</b><p>Hoàn thành chuỗi thao tác mô phỏng vận động trong game. Hoàn thành · +2 EXP đời sống mỗi ngày.</p><div id="venueGame"></div></section>';if(done(d,'gym'))success($(root,'#venueGame'),'Đã vận động hôm nay.');else seq($(root,'#venueGame'),[['cool','Kết thúc'],['warm','Chuẩn bị'],['move','Vận động']],['warm','move','cool'],()=>finishActivity('gym'));return}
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
 function mountHome({ app, profile, asset, exit, alive }) {
  const id = profile.characterId, key = 'pnl.city.home.v1.' + id, W = PNLWardrobe;
  let income = PNLDaily.touch(id), scheduleRefresh = null;
  const stations = {
    bed: { name: 'Phòng ngủ', point: [35, 42], label: [24, 34], action: 'sleep' },
    wardrobe: { name: 'Tủ quần áo', point: [37, 34.5], label: [36, 19] },
    bath: { name: 'Phòng tắm', point: [52, 37], label: [51, 30], action: 'bath' },
    kitchen: { name: 'Bếp', point: [69, 43], label: [79, 35], action: 'cook' },
    tv: { name: 'Phòng khách', point: [28, 84], label: [12, 77], action: 'tv' },
    desk: { name: 'Bàn làm việc', point: [74, 82], label: [87, 74], action: 'overtime' },
    shelf: { name: 'Kệ sách', point: [68, 78], label: [70, 60], action: 'read' },
    door: { name: 'Cửa ra', point: [52, 71], label: [52, 80] }
  };
  // Vị trí đặt nhân vật trên đồ vật (tọa độ % theo ảnh nhà, điểm neo ở chân/đáy hình).
  const SPOT = { sofa: [33.2, 76.5], bedEdge: [31.2, 37.5], bedLie: [23.2, 39], shower: [45.4, 29.5] };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = ms => new Promise(r => setTimeout(r, reduce ? Math.min(ms, 150) : ms));
  let spot = 'door', walking = false, busy = false, mode = null, pose = 'stand', tvOn = false, filmTimer = null, at = null;
  try { const z = PNLSync.storage.getItem(key); if (Object.hasOwn(stations, z)) spot = z } catch { }
  app.innerHTML = '<section class="city-area home-v2"><div class="city-head"><div><h2 id="homeTitle"></h2><p>Nhà riêng · Khu dân cư</p></div><button class="go" id="homeExit">Ra khỏi nhà</button></div>'
    + '<div class="home-v2-hud"><b id="homeClock"></b><span id="homeCareer"></span><span id="homeWallet"></span><span id="homeIncome"></span><span id="homeOutfit"></span></div>'
    + '<section class="home-v2-card" data-panel="open"><div class="home-v2-scene" tabindex="0" aria-label="Không gian nhà phối cảnh. Chọn địa điểm để đi bộ.">'
    + '<img class="home-v2-bg" decoding="async" src="' + art('home-v2.webp') + '" alt="Nhà phối cảnh: phòng ngủ, tủ quần áo, phòng tắm, bếp, phòng khách và góc học tập">'
    + '<div class="home-tv" data-on="false" aria-hidden="true"><img alt=""><i></i></div><div class="home-water" hidden></div><div class="home-blanket" aria-hidden="true"></div><div class="home-glass" aria-hidden="true"></div><div class="home-screen" aria-hidden="true"><i></i><i></i><i></i></div><div class="home-zzz" aria-hidden="true">z<b>z</b></div>'
    + Object.entries(stations).map(([z, p]) => '<button class="home-v2-point" data-zone="' + z + '" style="left:' + p.label[0] + '%;top:' + p.label[1] + '%">' + p.name + '</button>').join('')
    + '<div class="home-v2-shadow"></div><img class="home-v2-actor" alt="Nhân vật"><span class="home-v2-tag"></span><div id="sleepOverlay" hidden></div><p id="homeStatus" class="home-scene-notice" role="status" aria-live="polite"></p></div>'
    + '<aside class="home-v2-side" id="homePanel" data-sheet="peek" aria-label="Bảng tác vụ"><div class="home-panel-bar"><button type="button" class="home-panel-handle" aria-label="Kéo lên hoặc thu gọn bảng tác vụ"><span></span></button>'
    + '<h3 id="homeActionTitle"></h3><button type="button" class="home-panel-toggle" aria-expanded="true" aria-label="Thu gọn bảng tác vụ">⟩</button></div>'
    + '<div class="home-panel-body"><section id="homeActivity"><div id="homeGame"></div></section>'
    + '<details class="home-panel-today"><summary>Hoạt động hôm nay</summary><div id="lifeTasks"></div><div class="home-v2-inventory" id="homeInventory"></div></details></div></aside></section>'
    + '<dialog class="city-place-dialog home-wardrobe" id="homeWardrobe"><div class="city-place-head"><h2>Tủ quần áo</h2><button id="wardrobeClose" aria-label="Đóng">×</button></div><div id="wardrobeBody"></div></dialog></section>';
  const root = app, $r = s => root.querySelector(s), scene = $r('.home-v2-scene'), card = $r('.home-v2-card'), panel = $r('#homePanel'),
    actor = $r('.home-v2-actor'), shadow = $r('.home-v2-shadow'), tag = $r('.home-v2-tag'), game = $r('#homeGame'), status = $r('#homeStatus'),
    title = $r('#homeActionTitle'), tv = $r('.home-tv'), water = $r('.home-water'), wdlg = $r('#homeWardrobe');
  $r('#homeTitle').textContent = 'Nhà của ' + profile.nickname;
  tag.textContent = profile.nickname;
  const look = () => W.sprite(id,profile.artIndex);
  W.renderSprite(actor,id,profile.artIndex);
  function setPose(p) { pose = p; W.renderSprite(actor,id,profile.artIndex); actor.dataset.pose = p; scene.dataset.pose = p; shadow.hidden = /^(lie|cover|sleep|wake|shower)$/.test(p); }
  function place(p, duration = 0) {
    if(duration&&at&&pose==='walk')PNLFigure.move(actor,p[0]-at[0],p[1]-at[1],duration);
    for (const el of [actor, tag, shadow]) { el.style.transitionDuration = duration + 'ms'; el.style.left = p[0] + '%'; el.style.top = (p[1] - (el === tag ? (/^(lie|cover|sleep|wake)$/.test(pose) ? 20 : 17.5) : 0)) + '%' }
    at = p;
    if(scene.parentElement.classList.contains('home-view'))scene.parentElement.centerPlayer?.();
  }
  const reload = () => { income = PNLDaily.touch(id); renderHUD() };
  const lockZones = on => scene.querySelectorAll('[data-zone]').forEach(b => b.disabled = on);
  function renderHUD() {
    $r('#homeClock').textContent = '◷ ' + PNLDaily.clockText(income.life.clock) + ' · Giờ mô phỏng' + (PNLDaily.TEST_MODE ? ' · Chế độ thử: mở khóa giờ' : '') + (done(income, 'sleep') ? ' · Đã ngủ' : '');
    $r('#homeCareer').textContent = (income.level ? 'Lv ' + income.level + ' · ' : '') + income.total + ' EXP · đời sống '+income.lifeExp;
    $r('#homeWallet').textContent = 'Ví ' + money(income.cash);
    $r('#homeIncome').textContent = 'Thu hôm nay ' + money(income.todayIncome);
    const cur = W.current(id), st = W.read(id);
    $r('#homeOutfit').textContent = 'Đang mặc: ' + cur.name + (st.needChange ? ' · cần thay đồ' : '');
    $r('#homeOutfit').classList.toggle('warn', st.needChange);
    $r('#lifeTasks').innerHTML = Object.entries(PNLDaily.meals).map(([k, v]) => '<div class="home-v2-task ' + (income.life.plan.meals[k] ? 'complete' : '') + '"><span>' + (income.life.plan.meals[k] ? '✓' : '○') + ' ' + v.name + '</span><small>' + PNLDaily.clockText(v.start) + '–' + PNLDaily.clockText(v.end) + '</small></div>').join('')
      + ['cook', 'bath', 'tv', 'read', 'overtime', 'sleep'].map(k => '<div class="home-v2-task ' + (done(income, k) ? 'complete' : '') + '"><span>' + (done(income, k) ? '✓' : '○') + ' ' + names[k] + '</span><small>' + (k === 'overtime' && !income.hasOvertime ? 'Không có ca' : k === 'read' ? '+2 PN · +2 EXP' : k === 'overtime' ? '+5 PN' : k === 'sleep' ? '23:00 · +1 EXP đúng giờ' : ['cook','bath','tv'].includes(k)?'+1 EXP':'') + '</small></div>').join('');
    $r('#homeInventory').textContent = 'Nguyên liệu: ' + income.groceries + ' · Vật lưu niệm: ' + income.items + ' · Bộ sơ cứu: ' + income.kits;
    $r('#sleepOverlay').hidden = !done(income, 'sleep');
    scheduleRefresh?.();
    if (done(income, 'sleep') && !busy && !walking && pose !== 'sleep') run(sleepSequence);
  }
  // Chạy một chuỗi hành động: khóa khu vực, chống chạy chồng, giải phóng trạng thái khi xong hoặc lỗi.
  async function run(fn) {
    if (busy) return;
    busy = true; lockZones(true); $r('#homeExit').disabled = true;
    try { await fn() } catch (err) { status.textContent = err.message }
    finally { if (scene.isConnected) { busy = false; lockZones(false); $r('#homeExit').disabled = false; } }
  }
  const ok = () => alive() && scene.isConnected;
  function finishLife(k) {
    const already=done(income,k); income = PNLDaily.lifeAction(id, k, income.day);
    renderHUD();
    return names[k] + ' hoàn thành' + (!already&&PNLDaily.lifeDefs[k].reward ? ' · +' + PNLDaily.lifeDefs[k].reward + ' PN' : '');
  }
  const btn = (label, fn, disable = false, cls = '') => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'life-action-btn ' + cls; b.textContent = label; b.disabled = disable; b.onclick = fn; game.append(b); return b;
  };
  // ---------- Tivi ----------
  const scenes = [['city-map-v1.webp', 'Phố nhỏ thức giấc'], ['district-v1.webp', 'Những người bạn'], ['home-v2.webp', 'Về nhà']];
  function setTv(on, frame = 0) {
    tvOn = on; tv.dataset.on = String(on);
    const img = tv.querySelector('img');
    if (on) { const f = scenes[frame % scenes.length]; img.src = art(f[0]); } else { clearTimeout(filmTimer); img.removeAttribute('src'); }
  }
  async function standUp() {
    if (mode !== 'sofa') return;
    if (tvOn) { setPose('reach'); await wait(700); setTv(false); }
    setPose('stand'); await wait(250); place(stations.tv.point, 380); await wait(400); mode = null;
  }
  // ---------- Ngủ / thức ----------
  async function sleepSequence() {
    if (spot !== 'bed') { await walkTo('bed'); if (!ok()) return; }
    title.textContent = 'Phòng ngủ'; game.replaceChildren();
    status.textContent = 'Nhân vật đi ngủ…';
    place(SPOT.bedEdge, 380); await wait(420); setPose('sit'); await wait(650); if (!ok()) return;
    setPose('lie'); place(SPOT.bedLie, 0); await wait(650); if (!ok()) return;
    setPose('cover'); await wait(1450); if (!ok()) return;
    setPose('sleep'); mode = 'bed';
    W.markSleep(id, income.day);
    const g = W.current(id).group;
    status.textContent = (income.life.plan.onTimeSleep ? 'Đã ngủ đúng giờ · +2 PN. ' : 'Đã nghỉ đêm. ') + (g === 'sleep' ? '' : 'Lần sau nhớ thay đồ ngủ trước khi lên giường. ') + 'Bấm Thức dậy để sang ngày mô phỏng tiếp theo.';
    showActions('bed', true);
  }
  function nextDay() {
    run(async () => {
      income = PNLDaily.startNextDay(id, income.day);
      renderHUD();
      await wakeSequence();
    });
  }
  async function wakeSequence() {
    spot = 'bed'; mode = 'bed'; setPose('sleep'); place(SPOT.bedLie);
    title.textContent = 'Phòng ngủ'; status.textContent = 'Trời sáng rồi…';
    await wait(900); if (!ok()) return;
    setPose('wake'); await wait(1250); if (!ok()) return;
    setPose('sit'); place(SPOT.bedEdge); await wait(650); if (!ok()) return;
    setPose('stand'); place(stations.bed.point, 380); await wait(400);
    W.clearSleep(id); mode = null;
    status.textContent = 'Chào buổi sáng! Nhân vật đã thức dậy. Hãy thay trang phục phù hợp cho kế hoạch hôm nay.';
    showActions('bed', true);
  }
  // ---------- Tắm ----------
  async function bathSequence() {
    reload();
    const error = PNLDaily.activityBlocked(income, 'bath');
    if (error) { status.textContent = error; return; }
    mode = 'bath';
    place(SPOT.shower, 420); await wait(450); if (!ok()) return;
    setPose('shower'); water.hidden = false;
    status.textContent = 'Đang tắm. Thực hiện các thao tác theo thứ tự hợp lý.';
    await new Promise((resolve) => {
      seq(game, [['dry', 'Lau khô và kết thúc'], ['shower', 'Tắm'], ['prepare', 'Chuẩn bị khăn và đồ tắm']], ['prepare', 'shower', 'dry'], () => resolve(true));
      btn('Dừng tắm', () => resolve(false), false, 'ghost');
    }).then(async (completed) => {
      water.hidden = true;
      if (!ok()) return;
      if (completed) {
        const msg = finishLife('bath');
        W.afterBath(id);
        setPose('stand'); place(stations.bath.point, 380); await wait(400); mode = null;
        game.replaceChildren();
        success(game, msg);
        status.textContent = 'Tắm xong, nhân vật đang mặc áo choàng tắm. Hãy đến tủ quần áo chọn trang phục mới.';
        btn('Đến tủ quần áo', () => go('wardrobe', openWardrobe));
      } else {
        setPose('stand'); place(stations.bath.point, 380); await wait(400); mode = null;
        status.textContent = 'Đã dừng tắm, chưa ghi nhận hoạt động.'; showActions('bath', true);
      }
      renderHUD();
    });
  }
  // ---------- Tủ quần áo ----------
  let pick = null, tab = 'home', hairPick = 0;
  function openWardrobe() {
    if (done(income, 'sleep')) { status.textContent = 'Nhân vật đã ngủ.'; return; }
    const st = W.read(id), cur = W.current(id);
    pick = st.needChange || !W.allowed(cur,profile.artIndex) ? null : cur.id; tab = cur.group === 'robe' ? 'home' : cur.group; hairPick = st.hairVariant;
    renderWardrobe(); wdlg.showModal();
  }
  function renderWardrobe() {
    const body = $r('#wardrobeBody'), st = W.read(id);
    const sel = pick ? W.byId(pick) : W.current(id);
    const preview = W.sprite(id,profile.artIndex);
    const sw = o => { const L = o.layers; return '<span class="wd-sw">' + [L.jacket || L.color, L.shirt || L.print, L.pants || L.color, L.shoes].filter(Boolean).map(c => '<i style="background:' + c + '"></i>').join('') + '</span>'; };
    const tabs = Object.entries(W.groups).map(([g, v]) => '<button type="button" role="tab" data-tab="' + g + '" aria-selected="' + (tab === g) + '">' + v.name + '</button>').join('')+'<button type="button" role="tab" data-tab="hair" aria-selected="'+(tab==='hair')+'">Kiểu tóc / ngoại hình</button>';
    let list;
    if (tab === 'hair') {
      list = '<div class="wd-hair"><p>Chọn kiểu tóc để ướm lên nhân vật. Trang phục giữ nguyên.</p><div class="wd-chips">'+[[0,'Kiểu tóc gốc'],[1,'Kiểu tóc mới']].map(([k,n])=>'<button type="button" class="wd-hair-choice" data-appearance="'+k+'" aria-pressed="'+(hairPick===k)+'"><span class="wd-head-thumb" style="--hx:'+profile.artIndex+';--hy:'+k+'"></span>'+n+'</button>').join('')+'</div></div>';
    } else {
      list = '<div class="wd-grid">' + W.catalog.filter(o => o.group === tab && W.allowed(o,profile.artIndex)).map(o => {
        const own = st.owned.includes(o.id);
        return '<button type="button" class="wd-item" data-outfit="' + o.id + '" aria-pressed="' + (pick === o.id) + '"><img src="'+W.sprite(id,profile.artIndex)+'" alt=""><span>' + o.name + '</span><small>' + (st.current === o.id ? 'Đang mặc' : own ? 'Đã sở hữu' : 'Mua tại trung tâm mua sắm') + '</small></button>';
      }).join('') + '</div><p class="wd-use">' + W.groups[tab].use + '</p>';
    }
    body.innerHTML = '<div class="wd-layout"><figure class="wd-preview"><img alt="Xem trước trên nhân vật" src="' + preview + '"><figcaption>' + sw(sel) + sel.name + '</figcaption></figure><div class="wd-main"><div class="wd-tabs" role="tablist">' + tabs + '</div>' + list
      + '<p class="life-feedback" id="wdMsg" role="status">' + (st.needChange ? 'Vừa tắm xong: hãy chọn một bộ trang phục mới.' : '') + '</p><div class="wd-actions"><button type="button" id="wdApply" class="life-action-btn">' + (tab === 'hair' ? 'Làm tóc' : 'Thay bộ này') + '</button></div></div></div>';
    W.renderSprite(body.querySelector('.wd-preview img'),id,profile.artIndex,sel,tab==='hair'?hairPick:null);
    body.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; renderWardrobe(); });
    body.querySelectorAll('[data-outfit]').forEach(b => {W.renderSprite(b.querySelector('img'),id,profile.artIndex,W.byId(b.dataset.outfit));b.onclick = () => { pick = b.dataset.outfit; renderWardrobe(); };});
    body.querySelectorAll('[data-appearance]').forEach(b => b.onclick = () => { hairPick = Number(b.dataset.appearance); renderWardrobe(); });
    body.querySelector('#wdApply').onclick = () => {
      const msg = body.querySelector('#wdMsg');
      if (tab === 'hair') {
        try { W.setHairVariant(id,hairPick); } catch (e) { msg.textContent = e.message; return; }
        wdlg.close(); run(async () => { setPose('change'); await wait(900); setPose('stand'); status.textContent = 'Đã đổi kiểu tóc.'; renderHUD(); });
        return;
      }
      if (!pick) { msg.textContent = 'Chọn một bộ trang phục trước.'; return; }
      if (!W.read(id).owned.includes(pick)) { msg.textContent = 'Bộ đồ chưa sở hữu. Hãy mua tại trung tâm mua sắm trước.'; return; }
      if (pick === W.read(id).current) { msg.textContent = 'Nhân vật đang mặc bộ này.'; return; }
      const chosen = pick;
      wdlg.close();
      run(async () => {
        setPose('change'); status.textContent = 'Đang thay đồ…'; game.replaceChildren();
        await wait(1500); if (!ok()) return;
        W.wear(id, chosen,profile.artIndex);
        setPose('stand'); renderHUD();
        const g = W.byId(chosen).group;
        status.textContent = 'Đã thay: ' + W.byId(chosen).name + '. ' + (g === 'work' ? 'Đủ điều kiện đi làm tại Văn phòng công chứng.' : g === 'study' ? 'Đủ điều kiện đến Học viện Tư pháp.' : g === 'sleep' ? 'Sẵn sàng đi ngủ; không ra ngoài khi mặc đồ ngủ.' : 'Trang phục sinh hoạt ở nhà.');
        showActions('wardrobe', true);
      });
    };
  }
  // ---------- Bảng tác vụ theo khu vực ----------
  const descriptions = {
    bed: 'Bật chế độ ngủ từ 22:30. Đến 23:00 nhân vật tự lên giường, đắp chăn và nhận 2 PN.',
    wardrobe: 'Xem, xem trước và thay trang phục, đổi kiểu tóc.',
    bath: 'Vào phòng tắm, thực hiện các thao tác theo thứ tự. Tắm xong cần thay trang phục mới.',
    kitchen: 'Dùng một giỏ nguyên liệu để chuẩn bị bữa tối.',
    tv: 'Ngồi sofa, bật tivi và xem chương trình.',
    desk: 'Kiểm tra nhiệm vụ tăng ca và nhật ký thu nhập.',
    shelf: 'Đọc sách, nhận 2 PN một lần/ngày; xem vật dụng đã mua.',
    door: 'Ra ngoài và trở lại khu dân cư.'
  };
  function showActions(z, keepStatus = false) {
    reload();
    const st = stations[z];
    title.textContent = st.name;
    game.replaceChildren();
    if (!keepStatus) status.textContent = descriptions[z];
    const slept = done(income, 'sleep');
    if (z === 'door') { btn('Ra thành phố', leave); return; }
    if (z === 'wardrobe') {
      const s = W.read(id);
      if (!keepStatus && s.needChange) status.textContent = 'Nhân vật vừa tắm xong. Hãy chọn trang phục mới.';
      btn('Mở tủ quần áo', openWardrobe, slept);
      return;
    }
    if (z === 'tv') {
      if (mode !== 'sofa') { btn('Ngồi xuống sofa', () => run(async () => { place(SPOT.sofa, 420); await wait(440); setPose('sit'); mode = 'sofa'; status.textContent = 'Đã ngồi trên sofa.'; showActions('tv', true); }), slept); return; }
      btn(tvOn ? 'Tắt tivi' : 'Bật tivi', () => run(async () => { setPose('reach'); await wait(800); setTv(!tvOn); setPose('sit'); status.textContent = tvOn ? 'Tivi đã bật.' : 'Tivi đã tắt.'; showActions('tv', true); }));
      btn(done(income, 'tv') ? 'Xem lại · 30 phút' : 'Xem chương trình · 30 phút', () => run(watchTv), !tvOn || slept);
      btn('Đứng dậy', () => run(async () => { await standUp(); showActions('tv'); }), false, 'ghost');
      return;
    }
    if (z === 'bed') {
      const m = income.life.clock, p = income.life.plan;
      const action = fn => { try { income = fn(); renderHUD(); if (!done(income, 'sleep')) showActions(z) } catch (err) { status.textContent = err.message } };
      if (slept) { if (!keepStatus) status.textContent = p.onTimeSleep ? 'Đã ngủ đúng giờ · +2 PN.' : 'Đã nghỉ hôm nay.'; btn('Thức dậy · sang ngày mới', nextDay); return; }
      if (W.current(id).group !== 'sleep') { const h = document.createElement('p'); h.className = 'home-hint'; h.textContent = 'Gợi ý: thay đồ ngủ ở tủ quần áo trước khi ngủ.'; game.append(h); btn('Đến tủ quần áo', () => go('wardrobe', openWardrobe), false, 'ghost'); }
      if (PNLDaily.TEST_MODE) btn('Đi ngủ ngay · chế độ thử', () => { try { finishLife('sleep') } catch (err) { status.textContent = err.message } });
      if (m < 1350) btn('Chờ đến 22:30', () => action(() => PNLDaily.waitUntil(id, 1350, income.day)));
      else if (m < 1380) {
        btn(p.armed ? 'Tắt chế độ ngủ' : 'Bật chế độ đi ngủ', () => action(() => PNLDaily.armSleep(id, income.day, !p.armed)));
        if (p.armed) status.textContent = 'Đã bật chế độ ngủ. Đúng 23:00 nhân vật sẽ lên giường và nhận 2 PN.';
        btn('Chờ đến 23:00', () => action(() => PNLDaily.waitUntil(id, 1380, income.day)));
      } else {
        status.textContent = 'Đã 23:00. Các hoạt động đã khóa. Chưa bật chế độ ngủ trước giờ nên không có thưởng đúng giờ.';
        btn('Lên giường đi ngủ', () => { try { finishLife('sleep') } catch (err) { status.textContent = err.message } });
      }
      return;
    }
    if (z === 'desk') {
      btn('Xem nhật ký thu nhập', () => { status.textContent = 'Đã nhận lương ' + money(income.salary) + ' · Thưởng ' + money(income.bonus) + ' · Chi tiêu ' + money(income.spent) + '.' });
      btn(income.hasOvertime ? 'Làm việc tăng ca · +5 PN' : 'Hôm nay không có tăng ca', () => launch('overtime', (r, f) => seq(r, [['b', 'Xếp phiếu VP-02'], ['c', 'Xếp phiếu VP-03'], ['a', 'Xếp phiếu VP-01']], ['a', 'b', 'c'], f)), !income.hasOvertime || done(income, 'overtime') || slept);
      return;
    }
    if (z === 'shelf') {
      btn(done(income,'read')?'Đọc tiếp · không cộng thưởng lại':'Đọc sách · +2 PN', () => launch('read', reading), slept);
      btn('Xem đồ đã mua', () => { status.textContent = 'Kệ nhà có ' + income.items + ' vật lưu niệm; tủ đồ có ' + income.kits + ' bộ sơ cứu ảo.' });
      return;
    }
    if (z === 'kitchen') {
      const meal = PNLDaily.mealNow(income);
      if (meal && !slept) btn(PNLDaily.meals[meal].name + ' · 15 phút', () => {
        try { income = PNLDaily.eat(id, meal, income.day); showActions(z); status.textContent = 'Đã ghi nhận ' + PNLDaily.meals[meal].name.toLowerCase() + ' đúng giờ · ' + PNLDaily.mealCount(income.life) + '/3 bữa.' } catch (err) { status.textContent = err.message }
      });
      else if (!keepStatus) status.textContent = 'Bữa sáng 06:00–08:00 · trưa 12:00–13:30 · tối 17:30–19:30.';
      btn('Bắt đầu nấu ăn · 35 phút', () => launch('cook', (r, f) => seq(r, [['serve', 'Bày bữa tối'], ['prep', 'Chuẩn bị nguyên liệu'], ['cook', 'Nấu món ăn']], ['prep', 'cook', 'serve'], f)), slept);
      return;
    }
    if (z === 'bath') {
      btn('Bắt đầu tắm', () => run(bathSequence), slept);
      if (done(income, 'bath') && !keepStatus) status.textContent = 'Đã tắm hôm nay. Có thể tắm lại.';
    }
  }
  async function watchTv() {
    reload();
    const error = PNLDaily.activityBlocked(income, 'tv');
    if (error) { status.textContent = error; return; }
    game.replaceChildren();
    for (let i = 0; i < scenes.length; i++) {
      if (!ok() || !tvOn) return;
      setTv(true, i); status.textContent = 'Đang xem: ' + scenes[i][1] + ' (' + (i + 1) + '/' + scenes.length + ')';
      await wait(2600);
    }
    const msg = finishLife('tv');
    success(game, msg);
    status.textContent = 'Đã xem xong chương trình. Có thể tắt tivi hoặc tiếp tục ngồi.';
    const box = game.firstChild; showActions('tv', true); game.prepend(box);
  }
  // Hoạt động mini trong bảng tác vụ (thay cho cửa sổ toàn màn hình cũ).
  function launch(k, fun) {
    reload();
    const error = PNLDaily.activityBlocked(income, k);
    if (error) { status.textContent = error; return; }
    title.textContent = names[k];
    status.textContent = '';
    fun(game, () => { const msg = finishLife(k); success(game, msg); status.textContent = 'Hoạt động đã ghi vào nhật ký hôm nay.'; });
    openSheet('peek');
  }
  function leave() {
    const wb = W.blockFor(id, 'outside');
    if (wb) { status.textContent = wb; if (!W.read(id).needChange) return; btn('Đến tủ quần áo', () => go('wardrobe', openWardrobe)); return; }
    exit();
  }
  // ---------- Di chuyển trong nhà ----------
  function route(from, to) {
    const center = [52, 56], door = [52, 71];
    if (from === to) return [];
    let arr = [];
    if (['tv', 'desk', 'shelf'].includes(from)) arr.push(door); else if (from !== 'door') arr.push(center);
    if (['tv', 'desk', 'shelf'].includes(to)) arr.push(door); else if (to !== 'door') arr.push(center);
    arr.push(stations[to].point);
    return arr.filter((p, i) => !i || p[0] !== arr[i - 1][0] || p[1] !== arr[i - 1][1]);
  }
  async function walkTo(z) {
    if (mode === 'sofa') await standUp();
    if (tvOn) setTv(false);
    const path = route(spot, z);
    if (!path.length) return;
    walking = true; status.textContent = 'Đang đi đến ' + stations[z].name.toLowerCase() + '…';
    setPose('walk');
    const from = stations[spot].point;
    for (const p of path) {
      if (!ok()) return;
      actor.classList.toggle('flip', p[0] > (at || from)[0] + .5);
      place(p, 360); await wait(390);
    }
    actor.classList.remove('flip');
    walking = false; spot = z; setPose('stand');
    try { PNLSync.storage.setItem(key, z) } catch { }
    scene.querySelectorAll('[data-zone]').forEach(b => b.setAttribute('aria-current', String(b.dataset.zone === z)));
  }
  function go(z, after) {
    if (busy || walking || !Object.hasOwn(stations, z)) return;
    if (mode === 'bed' && pose === 'sleep') { status.textContent = 'Nhân vật đang ngủ.'; return; }
    if (z === spot && mode !== 'sofa') { showActions(z); openSheet('peek'); if (after) after(); return; }
    run(async () => { await walkTo(z); if (!ok()) return; showActions(z); openSheet('peek'); if (after) after(); });
  }
  scene.querySelectorAll('[data-zone]').forEach(b => b.onclick = () => go(b.dataset.zone));
  scene.onclick = ev => {
    if (ev.target.closest('button') || walking || busy) return;
    const b = scene.getBoundingClientRect(), x = (ev.clientX - b.left) / b.width * 100, y = (ev.clientY - b.top) / b.height * 100;
    const nearest = Object.entries(stations).map(([k, s]) => [k, Math.hypot(x - s.point[0], y - s.point[1])]).sort((a, c) => a[1] - c[1])[0];
    if (nearest[1] < 22) go(nearest[0]);
  };
  // ---------- Bảng tác vụ: cạnh bên (máy tính) / bottom sheet (điện thoại) ----------
  const mobile = matchMedia('(max-width: 800px)');
  function openSheet(state) { if (mobile.matches && panel.dataset.sheet !== 'full') panel.dataset.sheet = state; if (!mobile.matches && card.dataset.panel === 'closed') togglePanel(true); }
  function togglePanel(open) {
    card.dataset.panel = open ? 'open' : 'closed';
    const t = $r('.home-panel-toggle'); t.setAttribute('aria-expanded', String(open)); t.textContent = open ? '⟩' : '⟨'; t.setAttribute('aria-label', open ? 'Thu gọn bảng tác vụ' : 'Mở bảng tác vụ');
  }
  $r('.home-panel-toggle').onclick = () => togglePanel(card.dataset.panel !== 'open');
  const handle = $r('.home-panel-handle'), order = ['min', 'peek', 'full'];
  let y0 = null;
  handle.onpointerdown = e => { y0 = e.clientY; handle.setPointerCapture(e.pointerId); };
  handle.onpointerup = e => {
    if (y0 === null) return;
    const dy = e.clientY - y0, i = order.indexOf(panel.dataset.sheet);
    y0 = null;
    panel.dataset.sheet = Math.abs(dy) < 12 ? (i === 0 ? 'peek' : 'min') : dy < 0 ? order[Math.min(2, i + 1)] : order[Math.max(0, i - 1)];
  };
  $r('#homeExit').onclick = () => { if (busy) return; const wb = W.blockFor(id, 'outside'); if (wb) { status.textContent = wb; openSheet('peek'); return; } go('door', leave); };
  $r('#wardrobeClose').onclick = () => wdlg.close();
  const clockHost = document.createElement('div');
  $r('.home-v2-hud').after(clockHost);
  scheduleRefresh = PNLSchedule.mount(clockHost, id, () => spot === 'kitchen' && !walking ? 'homeKitchen' : 'home', () => { if (!busy) showActions(spot) });
  // ---------- Khởi tạo ----------
  setPose('stand'); place(stations[spot].point);
  const viewport=document.createElement('div');viewport.className='home-view';scene.before(viewport);viewport.append(scene);
  PNLView.mount(viewport,scene,'.home-v2-actor');
  scene.querySelectorAll('[data-zone]').forEach(b => b.setAttribute('aria-current', String(b.dataset.zone === spot)));
  const ws = W.read(id);
  if (done(income, 'sleep')) { spot = 'bed'; mode = 'bed'; setPose('sleep'); place(SPOT.bedLie); renderHUD(); showActions('bed'); }
  else if (ws.sleptOn && ws.sleptOn !== income.day) { renderHUD(); run(wakeSequence); }
  else { renderHUD(); showActions(spot); }
}
 return {mountHome,service,lite,art};
})();



