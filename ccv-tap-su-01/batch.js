// Shared state machine for the four phases of the internship dossiers.
function createBatch(item){
 const id=item.number,d=dossiers[id],tuan=item.station==='tuan';
 const guide=tuan?'anh Tuấn':'cô Oanh';
 const names=['Lễ tân Linh','Đoàn Gia Hứa','Kế toán Hằng','Lưu trữ Vy',tuan?'CCV Tuấn':'CCV Oanh'];
 const models={...d.cast,1:['Đoàn Gia Hứa',PNLProfile.read().artIndex,PNLWardrobe.current(playerId).id,PNLWardrobe.read(playerId).hairVariant,1]};
 if(tuan)models[4]=['CCV Tuấn',5,'lam-vest-kem',0,1.01];
 for(const [i,row] of Object.entries(models))names[i]=row[0];
 const photos={};
 document.body.classList.add('dossier');
 document.body.style.setProperty('--ink',d.color);
 function say(i,text){
  const src=photos[i]||(!models[i]?i+'.webp':'');
  return '<article><div class="row">'+(src?'<img alt="" src="'+src+'">':'')+'<b>'+names[i]+'</b></div>'+text+'</article>'
 }
 function guests(n){
  if(d.lateGuest&&n<11)return [5,7];
  if(id==='07')return n<=12?[5,7]:n<=18?[5,6,8]:[5,8];
  return Object.keys(d.cast).map(Number)
 }
 // Tint only each guest's torso on a copy. The shared wardrobe and player keep their own colors.
 function guestOutfit(img,tone){
  if(!tone)return img;
  const copy=canvas(224,400),ctx=copy.getContext('2d');
  ctx.drawImage(img,0,0);
  const pixels=ctx.getImageData(0,155,224,140),a=pixels.data;
  for(let j=0;j<a.length;j+=4){
   const r=a[j],g=a[j+1],b=a[j+2];
   if(a[j+3]<20)continue;
   if(tone==='blue'){
    if(g>r+8&&b>r+5){a[j+1]=g*.86;a[j+2]=b*1.12}
   }else if(b>115&&Math.max(r,g,b)-Math.min(r,g,b)<40){
    const v=(r+g+b)/3;
    if(tone==='grey'){a[j]=v*.72;a[j+1]=v*.75;a[j+2]=v*.79}
    else if(tone==='cream'){a[j]=v*1.04;a[j+1]=v*.97;a[j+2]=v*.83}
   }
  }
  ctx.putImageData(pixels,0,155);
  return copy
 }
 async function dress(rigs,views){
  await Promise.all(Object.entries(models).map(async([i,[,face,outfit,hair]])=>{
   const args=[playerId,face,PNLWardrobe.byId(outfit),hair];
   const [src,turns]=await Promise.all([PNLWardrobe.compose(...args),PNLWardrobe.directions(...args)]);
   const front=new Image();front.src=src;await front.decode();
   const tone=d.tones?.[i];
   rigs[i]=PNLFigure.prepare(guestOutfit(front,tone));
   views[i]={};
   for(const [dir,img] of Object.entries(turns))views[i][dir]=PNLFigure.prepare(guestOutfit(img,tone));
   const c=canvas(100,100);c.getContext('2d').drawImage(rigs[i].src,24,0,176,176,0,0,100,100);
   photos[i]=c.toDataURL()
  }))
 }
 const papers=['Bản lưu văn bản công chứng',d.archive[0],'Bản chính căn cước của khách',d.archive[1],'Ảnh ghi nhận việc ký, điểm chỉ'];
 const archiveRequired=[0,1,3,4];
 const money=n=>n.toLocaleString('vi-VN')+' đ';
 const service=d.services.reduce((sum,[,cost])=>sum+cost,0);
 const total=d.fee+service+(d.interpreter||0);
 const feeRows=[['Phí công chứng',d.fee],['Giá dịch vụ theo yêu cầu',service],...(d.interpreter?[['Phiên dịch bên ngoài',d.interpreter]]:[])];
 const correct=i=>1+(i+Number(id))%2;
 const isSet=(a,want)=>a?.length===want.length&&want.every(i=>a.includes(i));
 const fieldsOK=(r,rows,key)=>rows.every((_,i)=>r.form[key+i]===correct(i));
 const allThrough=(r,n)=>d.choices.every(([step],i)=>step>n||r.ask>i);
 // A refusal or a report returns the file to verification, without discarding progress.
 const gift=id==='09',partition=id==='10',words=d.lines;
 const correctOption=i=>d.answerOrder?.[i]??correct(i);
 const signedOff=r=>r.notice?.a===15&&r.notice?.b===15&&r.notice.clear===true&&!r.notice.report;
 function validSpecial(r){
  if(gift){
   if(r.consent!==undefined&&(r.n<11||!['paused','confirmed'].includes(r.consent)))return false;
   if(r.fixed!==undefined&&(r.n<15||r.fixed!==true))return false
  }
  if(partition){
   const t=r.notice;
   if(r.n<15)return t===undefined&&r.shares===undefined;
   if(!t||t.a!==15||![12,15].includes(t.b)||typeof t.clear!=='boolean'||typeof t.report!=='boolean')return false;
   if(t.clear&&(t.report||t.b!==15||r.ask!==3))return false;
   if(t.b===15&&r.ask!==3)return false;
   if(r.shares!==undefined&&(r.shares!==true||r.n<16||!signedOff(r)))return false
  }
  return true
 }
 function inspect(action){
  if(busy||failed)return;
  if(gift&&q.n===11){
   if(action==='pause')q.consent='paused';
   else if(action==='confirm')q.consent='confirmed';
   else return
  }else if(gift&&q.n===15){
   if(action!=='fix')return fail('Chị An đã kết hôn nhưng cha mẹ xác nhận chỉ tặng riêng cho chị. Hãy sửa dòng bên nhận.');
   q.fixed=true
  }else if(partition&&q.n===15){
   const t=q.notice;
   if(action==='report'){t.report=true;t.clear=false}
   else if(action==='verify'&&t.report){t.report=false;t.reviewed=true}
   else if(action==='wait'&&!t.report&&q.ask===3){t.b=15}
   else if(action==='clear'&&!t.report&&t.b===15&&q.ask===3)t.clear=true;
   else return
  }else if(partition&&q.n===16){
   if(!signedOff(q))return;
   if(action!=='shares')return fail('Đối chiếu ý chí cả ba người. Cùng sử dụng theo phần không tạo thành ba thửa riêng.');
   q.shares=true
  }else return;
  persist();render();paint()
 }
 const actionBtn=(label,action,style='choice')=>btn(label,"batch.inspect('"+action+"')",style);
 function specialPage(step){
  const n=q.n;
  if(gift&&n===11){
   if(q.consent==='paused')return step('Tạm dừng trình ký',say(4,'Nếu bà Thu chưa đồng ý, không trình ký. Em hãy hỏi lại trực tiếp và chỉ tiếp tục khi bà tự nguyện xác nhận.')+actionBtn('Hỏi lại bà Thu và ghi nhận câu trả lời','confirm'),null);
   return step('Bà Thu đến bàn',say(6,words[11])+(q.consent==='confirmed'?card('Đã xác nhận cả hai vợ chồng cùng tặng riêng cho chị An.'):
    actionBtn('Ghi nhận ý kiến tự nguyện của bà Thu','confirm')+actionBtn('Thử tình huống bà Thu chưa đồng ý','pause')),q.consent==='confirmed'?'Trình kết quả tra cứu':null)
  }
  if(gift&&n===15){
   return step('Soát lại bên nhận',q.fixed?card(d.deed)+say(7,'Đúng rồi, chỉ mình em nhận thửa đất này.'):
    card('Bản in thử · Thửa 72, diện tích 90 m²\nBên tặng cho · Ông Sơn và bà Thu\nBên nhận · Chị An và chồng')+say(7,words[15])+
    actionBtn('Giữ cả hai vợ chồng ở bên nhận','keep')+actionBtn('Sửa bên nhận thành chị An, ghi rõ tặng riêng','fix'),q.fixed?'Trình bản đã sửa cho cô Oanh':null)
  }
  if(partition&&n===10)return step('Mời bổ sung hồ sơ',say(1,words[10]),'Mời chị Yến đến bàn');
  if(partition&&n===13)return step('Tiếp nhận và niêm yết',say(4,words[13])+card(words[12]),'Soạn văn bản niêm yết');
  if(partition&&n===14)return step('Văn bản niêm yết',say(1,words[14])+form(d.fields,'draft')+card('Quan hệ với ông Phúc\nBà Hạnh là vợ, anh Khôi và chị Yến là con. Đất ở xã B. Nơi thường trú cuối cùng tại xã A.'),'Gửi đề nghị đến hai xã');
  if(partition&&n===15){
   const t=q.notice;
   let body=card('Xã A · Nơi thường trú cuối cùng\n15/15 ngày · Đã nhận xác nhận')+card('Xã B · Nơi có đất\n'+t.b+'/15 ngày · '+(t.b===15?'Đã nhận xác nhận':'Chưa có xác nhận'));
   if(t.report)return step('Xác minh người thừa kế',body+say(4,'Có phản ánh ông Phúc còn một người con. Dừng trình ký và đối chiếu lại quan hệ gia đình, giấy tờ hộ tịch cùng nội dung phản ánh.')+actionBtn('Kiểm tra lại hồ sơ hộ tịch và phản ánh','verify'),null);
   if(t.reviewed)body+=card('Kết quả mô phỏng · Người được nhắc đến chính là chị Yến. Đã đối chiếu, phản ánh được làm rõ, không phát hiện người thừa kế mới.');
   if(q.ask===3){
    if(t.b===12)body+=actionBtn('Chờ kết quả · Mô phỏng 3 ngày tiếp theo','wait');
    else if(!t.clear)body+=say(4,'Đã có xác nhận của cả hai xã. Em kiểm tra lại sổ tiếp nhận khiếu nại, tố cáo trước khi trình.')+actionBtn('Kiểm tra sổ và xác nhận không có khiếu nại, tố cáo','clear');
    else body+=card('Đã đối chiếu đủ hai xác nhận. Không có khiếu nại, tố cáo liên quan.');
    body+=actionBtn('Thử tình huống có phản ánh về người thừa kế','report')
   }else body+=say(1,words[15]);
   return step('Kết quả niêm yết',body,signedOff(q)?'Trình anh Tuấn kiểm tra':null)
  }
  if(partition&&n===16)return step('Phân chia theo thỏa thuận',say(4,words[16])+(q.shares?card(d.deed):
   actionBtn('Mỗi người hưởng ⅓ quyền sử dụng thửa 18, không tách thửa','shares')+actionBtn('Chia thành ba thửa đất riêng ngay tại VPCC','split')),q.shares?'Xác nhận bản cuối':null)
 }
 function done(r,n){
  if(gift&&n===11&&r.consent!=='confirmed')return false;
  if(gift&&n===15&&!r.fixed)return false;
  if(partition&&n===15&&!signedOff(r))return false;
  if(partition&&n===16&&!r.shares)return false;
  if(!allThrough(r,n))return false;
  switch(n){
   case 8:return isSet(r.docs,d.needed);
   case 11:return id!=='04'||r.appendix;
   case 14:return fieldsOK(r,d.fields,'draft');
   case 17:return r.sign===d.signs.length;
   case 19:return r.atDesk&&fieldsOK(r,feeRows,'fee');
   case 20:return r.paid;
   case 21:return r.receipt;
   case 22:return r.delivered;
   case 23:return isSet(r.archive,archiveRequired)&&r.filed;
   case 24:return r.logged;
   default:return true
  }
 }
 function canAdvance(r){return done(r,r.n)}
 function valid(r,entry){
  if(!r||!Number.isInteger(r.n)||r.n<1||r.n>27||!Number.isInteger(r.ask)||r.ask<0||
    !Number.isInteger(r.sign)||r.sign<0||r.sign>d.signs.length||r.n<17&&r.sign||
    !r.form||typeof r.form!=='object'||Array.isArray(r.form)||r.bonus!==0||!Number.isSafeInteger(r.errors)||r.errors<0)return false;
  for(const [key,size] of [['docs',d.checks.length],['archive',papers.length]]){
   const a=key==='docs'?r.docs:r.archive??[];
   if(!Array.isArray(a)||new Set(a).size!==a.length||!a.every(i=>Number.isInteger(i)&&i>=0&&i<size))return false
  }
  for(const [flag,step] of Object.entries({appendix:11,atDesk:19,paid:20,receipt:21,delivered:22,filed:23,logged:24})){
   if(r[flag]!==undefined&&(r[flag]!==true||r.n<step))return false
  }
  if(Object.entries(r.form).some(([key,v])=>!Number.isInteger(v)||v<0||v>2||
    !(/^(draft[0-4]|fee[0-2])$/.test(key))||r.n<(key.startsWith('draft')?14:19)))return false;
  if(!validSpecial(r))return false;
  const m=r.marks??[];
  if(!Array.isArray(m)||r.ask>m.length||m.length>r.ask+1||
    !m.every((v,i)=>item.scores[i]?.includes(v)&&r.n>=d.choices[i][0]))return false;
  if(r.n===27&&!entry.award||r.practiceOnly&&!entry.award||entry.award&&r.n<27&&!r.practiceOnly)return false;
  for(let i=1;i<r.n;i++)if(!done(r,i))return false;
  return true
 }
 function transition(entry,r){
  const old=entry.state||fresh();
  const reset=r.n===1&&entry.award&&r.practiceOnly;
  if(!reset&&(r.n!==old.n&&r.n!==old.n+1||old.marks?.some((v,i)=>v!==r.marks?.[i])||
   r.ask<old.ask||r.ask>old.ask+1||r.sign<old.sign||r.sign>old.sign+1))return false;
  if(r.n===27&&old.n!==26)return false;
  if(!reset&&words&&r.n===old.n+1&&[11,15,16].includes(old.n)&&!done(old,old.n))return false;
  return valid(r,r.n===27?{award:true}:entry)
 }
 const exp=()=> (q.marks||[]).reduce((a,v)=>a+v,0);
 const line=rows=>rows.map(([i,t])=>say(i,t)).join('');
 const card=text=>'<div class="paper">'+text+'</div>';
 const buttons=(a,key)=>a.map((t,i)=>'<label><input type="checkbox" data-key="'+key+'" value="'+i+'" '+(q[key]?.includes(i)?'checked':'')+'>'+t+'</label>').join('');
 function form(rows,key){
  return rows.map(([label,good,bad],i)=>{
   const opts=correct(i)===1?[good,bad]:[bad,good];
   return '<div class="field">'+label+'</div><select aria-label="'+label+'" data-field="'+key+i+'">'+['Chọn phương án',...opts].map((text,j)=>'<option '+(q.form[key+i]===j?'selected':'')+'>'+text+'</option>').join('')+'</select>'
  }).join('')
 }
 function mount(){
  for(const el of $('body').querySelectorAll('[data-field]'))el.onchange=()=>{q.form[el.dataset.field]=el.selectedIndex;persist()};
  for(const el of $('body').querySelectorAll('[data-key]'))el.onchange=()=>{
   q[el.dataset.key]=[...$('body').querySelectorAll('input:checked')].map(e=>+e.value);persist()
  }
 }
 function choose(i,option){
  if(busy||failed||q.ask!==i||d.choices[i]?.[0]!==q.n)return;
  const ok=option===correctOption(i);
  q.marks??=[];
  if(q.marks[i]===undefined)q.marks[i]=item.scores[i][ok?0:1];
  if(!ok)return fail(names[4]+' · '+d.choices[i][4]);
  q.ask++;persist();render();paint()
 }
 function act(){
  if(busy||failed)return;
  if(q.n===8&&!isSet(q.docs,d.needed))return fail('Đối chiếu lại giấy tờ đã nhận và các vấn đề thực sự cần xác minh.');
  if(q.n===14&&partition&&fieldsOK(q,d.fields,'draft'))q.notice={a:15,b:12,clear:false,report:false};
  if(q.n===14&&!fieldsOK(q,d.fields,'draft')){
   const index=d.fields.findIndex((_,i)=>q.form['draft'+i]!==correct(i));
   return fail('Xem lại mục “'+d.fields[index][0]+'” trong dự thảo và đối chiếu nhật ký hồ sơ.')
  }
  if(q.n===17&&q.sign<d.signs.length){q.sign++;persist();render();paint();return}
  if(q.n===19&&!fieldsOK(q,feeRows,'fee'))return fail('Đối chiếu từng khoản với phiếu báo giá. Không thu gộp.');
  next()
 }
 function appendix(){
  if(q.n!==11||id!=='04')return;
  const rows=Array.from({length:100},(_,i)=>{
   const k=String(i+1).padStart(3,'0');
   return k+' · '+(i%2?'Xe ga trắng':'Xe số đỏ')+' · K-'+k+' · M-'+k
  });
  $('log').textContent='PHỤ LỤC · 100 XE MÁY\nSố thứ tự · Loại và màu · Khung · Máy\nĐơn giá từng xe 30.000.000 đ\nMã giả lập · Đã khớp chứng từ xuất xưởng\n\n'+rows.join('\n')+'\n\nTổng 3.000.000.000 đ';
  $('log').insertAdjacentHTML('beforeend',btn('Xác nhận đối chiếu đủ 100 xe','batch.confirmList()'));
  box.showModal();box.scrollTop=0
 }
 function confirmList(){if(q.n===11&&id==='04'){q.appendix=true;box.close();persist();render()}}
 const deskNames={19:'Kế toán · Báo phí',20:'Nộp phí',21:'Nhận biên lai',22:'Trả kết quả',23:'Lưu trữ · Bàn giao',24:'Xác nhận lưu'};
 function taskLabel(){return q.n===19&&q.atDesk||!allThrough(q,q.n)?'':deskNames[q.n]}
 function useDesk(){
  if(!taskLabel()||busy||failed)return;
  if(q.n===19){q.atDesk=true;persist();render();arrange(false);return}
  if(q.n===23&&!isSet(q.archive,archiveRequired))return fail('Vy · Kiểm tra đủ chứng cứ, bản lưu và các bản chính cần trả khách.');
  q[['paid','receipt','delivered','filed','logged'][q.n-20]]=true;next()
 }
 function journal(){
  const n=q.n;
  $('log').textContent=['HỒ SƠ '+id+' · '+item.subject,n===27?'ĐÃ HOÀN THÀNH 26 BƯỚC · '+exp()+' EXP':names[4]+' · Bước '+n+'/26',
   n>=5?'B1 · Tiếp nhận\n'+d.request.map(row=>row[1]).join(' '):'',
   n>=7?d.received.map(row=>row[1]).join(' '):'',
   n>=9&&d.lookup?d.lookup:'',
   n>=11?'B2 · Thụ lý\n'+d.supplement.map(row=>row[1]).join(' '):'',
   n>=11&&words?d.personal:'',
   n>=12&&words?d.report:'',
   n>=9&&words?words[9]:'',
   n>=16&&partition?d.docs.join(' '):'',
   n>=13?'B3 · Thực hiện\n'+d.approve:'',
   partition&&q.notice?'Niêm yết · Xã A 15/15 ngày, xã B '+q.notice.b+'/15 ngày. '+(signedOff(q)?'Đủ điều kiện trình.':q.notice.report?'Chờ xác minh phản ánh.':'Chờ kiểm tra.'): '',
   (gift&&q.fixed||partition&&q.shares)?d.deed:'',
   n>=15?d.fields.map(row=>row[0]+' · '+row[1]).join('\n'):'',
   n>=17?'Đã ký hoặc điểm chỉ · '+q.sign+'/'+d.signs.length:'',
   n>=19?'B4 · Hoàn tất\n'+feeRows.map(([t,v])=>t+' · '+money(v)).join('\n'):'',
   n>=21?'Đã thanh toán '+money(total):'',n>=23?d.result:'',n>=25?'Vy đã xác nhận lưu hồ sơ.':'',
   ...d.choices.slice(0,q.ask).map(([step,,answer],i)=>'Bước '+step+' · '+q.marks[i]+' EXP\n'+answer),
   n===27?d.recap:'',n===27&&q.practiceOnly?'Luyện lại · Không cộng thêm điểm.':'',
   'Tình huống giả định · '+(words?'25':'23')+'/12/2026\n'+d.law].filter(Boolean).join('\n\n');
  box.showModal();box.scrollTop=0
 }
 function page(show){
  const n=q.n;
  $('stage').textContent=n<=7?'B1 · Tiếp nhận':n<=12?'B2 · Thụ lý':n<=18?'B3 · Thực hiện':n<=26?'B4 · Hoàn tất':'Đã hoàn thành';
  $('score').textContent=(q.practiceOnly?'Luyện tập · ':'')+exp()+' EXP';
  function step(title,body,label='Tiếp tục'){
   const i=q.ask,choice=d.choices[i];
   if(choice?.[0]===n){
    const [,prompt,a,b]=choice;
    body+='<h3>'+prompt+'</h3>'+[1,2].map(j=>btn(correctOption(i)===j?a:b,'batch.choose('+i+','+j+')','choice')).join('');
    label=null
   }else if(words&&[8,10].includes(n)&&d.choices.some(c=>c[0]===n))body+=say(1,words[n]);
   else if(n!==22&&d.choices.some(c=>c[0]===n))body+=card(d.choices.filter(c=>c[0]===n).map(c=>c[2]).join(' '));
   show(title,body,label,'batch.act()')
  }
  function counter(title,body){
   const task=taskLabel();
   step(title,body+(task?'<p class="hint">Chạm “'+task+'” trong phòng hành chính.</p>':''),null)
  }
  const contact=item.parties;
  if(gift&&[11,15].includes(n)||partition&&[10,13,14,15,16].includes(n))return specialPage(step);
  switch(n){
   case 1:return step(item.subject,(words?say(1,words[1]):say(4,'Em đến bàn '+guide+' nhận hồ sơ nhé.'))+card(contact)+'<small>Tình huống giả định · Tháng 12/2026</small>','Trao đổi với '+guide);
   case 2:return step('Nhận nhiệm vụ',say(4,d.brief)+card(d.topic+' · '+d.choices.length+' tình huống tính EXP<br>Điểm tính theo lựa chọn đầu tiên. Có thể sửa sai để tiếp tục.'),'Tiếp nhận hồ sơ');
   case 3:return step('Đón khách',say(0,d.welcome),'Mời khách ngồi');
   case 4:return show('Mở đầu cuộc gặp',btn(words?.[4]||'Xin chào. Em gửi phiếu yêu cầu, xin phép hỏi hôm nay văn phòng có thể hỗ trợ việc gì ạ?')+btn('Mời ký trước, em sẽ điền thông tin sau.',"fail('Cần làm rõ yêu cầu và nội dung trước khi ký.')",'choice'));
   case 5:return step('Yêu cầu của khách',line(d.request),'Ghi nhận vào phiếu');
   case 6:return step('Đề nghị xuất trình',requestDocuments(words?.[6]||'Xin cho em đối chiếu các nhóm giấy tờ sau.',...(partition?['Trích lục khai tử và giấy tờ chứng minh quan hệ thừa kế.',d.docs[1],'Phiếu yêu cầu và tài liệu xác minh liên quan.']:d.docs)),'Nhận giấy tờ');
   case 7:return step('Hồ sơ trên bàn',line(d.received)+(gift?card('Ảnh giấy chứng nhận · Thửa 72, diện tích 90 m² đất ở, không có nhà. Người đứng tên là ông Sơn.'):partition?card('Gia đình ông Phúc · Vợ là bà Hạnh. Hai con được nhắc đến là Khôi và Yến. Cần kiểm tra thêm các quan hệ khác.'):''),'Kiểm tra hồ sơ');
   case 8:return step('Rà soát hồ sơ','<p>Chọn đủ vấn đề cần kiểm tra hoặc bổ sung.</p>'+buttons(d.checks,'docs'),'Xác nhận bảng kiểm');
   case 9:return step(d.lookup?'Kết quả xác minh':'Khách hỏi thêm',d.lookup?card(d.lookup):say(...d.inquiry),'Trao đổi với khách');
   case 10:return step('Giải thích cho khách',d.lookup?say(...d.inquiry):'','Ghi nhận trao đổi');
   case 11:return step(id==='07'?'Đề nghị hỗ trợ':'Khách bổ sung',line(d.supplement)+(id==='04'?btn('Mở phụ lục · 100 xe','batch.appendix()','choice')+(q.appendix?card('Đã đối chiếu đủ 100 dòng'):''):''),id==='04'&&!q.appendix?null:'Lập báo cáo');
   case 12:return step('Báo cáo '+guide,allThrough(q,n)?say(1,d.report):'','Trình hồ sơ');
   case 13:return step('Chỉ dẫn của '+guide,say(4,d.approve),'Đến máy tính');
   case 14:return step(id==='06'?'Lời chứng đầu thứ hai':'Soạn dự thảo',(gift?say(1,words[14]):'')+'<small>Mở Hồ sơ '+id+' phía trên để đối chiếu.</small>'+form(d.fields,'draft'),'Kiểm tra dự thảo');
   case 15:return step('Trình dự thảo',card(d.fields.map(([k,v])=>'<b>'+k+'</b><br>'+v).join('<br>')),'Trình '+guide+' kiểm tra');
   case 16:return step('Đọc và giải thích',say(4,d.explain)+say(id==='07'?8:d.signs[0][0],id==='07'?'Tôi đã dịch toàn văn. Bác Páo trực tiếp xác nhận đúng ý chí và tự nguyện điểm chỉ.':'Tôi đã đọc, hiểu và tự nguyện đồng ý.'),'Ghi nhận sự đồng ý');
   case 17:return step('Ký trước mặt công chứng viên',(words?say(5,words[17]):'')+'<p>Từng người xác nhận trước mặt '+names[4]+'. Mô phỏng lưu ảnh khi ký, điểm chỉ.</p>'+d.signs.slice(0,q.sign).map(([,t])=>card('✓ '+t)).join(''),d.signs[q.sign]?.[1]||'Trình công chứng viên');
   case 18:return step('Ký lời chứng',say(4,words?.[18]||'Đã đối chiếu bản chính. '+(id==='06'?'Cả ba bản đã được chứng nhận tiếp. ':'')+'Tôi đã ký lời chứng, văn phòng đã đóng dấu. Em dẫn khách đến kế toán nhé.')+'<div id="seal">Đã công chứng</div>','Dẫn khách sang kế toán');
   case 19:{
    if(!q.atDesk)return counter('Đến bàn kế toán',say(1,'Mời khách cùng em đến gặp chị Hằng để đối chiếu từng khoản thu.'));
    const quote=id==='08'?'Dạ văn bản đã hoàn tất đóng dấu. Phí công chứng văn bản từ chối nhận di sản là '+money(d.fee)+'. Giá dịch vụ theo yêu cầu là '+money(service)+'. Nếu phát sinh công chứng ngoài trụ sở hay xác minh, văn phòng sẽ báo trước và tính riêng. Em mời anh thanh toán tại quầy kế toán.':'Em xin báo riêng phí công chứng, giá dịch vụ đã chọn và chi phí khác nếu có.';
    return step('Phiếu báo giá',say(1,words?.[19]||quote)+card('<b>'+d.basis+'</b> · '+money(d.fee)+'<br>'+d.services.map(([k,v])=>k+' · '+money(v)).join('<br>')+(d.interpreter?'<br>Phiên dịch · '+money(d.interpreter):''))+
     '<small>Giá dịch vụ mô phỏng theo niêm yết và thỏa thuận trong giới hạn địa phương. Báo trước các chi phí khác nếu phát sinh.</small>'+
     form(feeRows.map(([k,v],i)=>[k,money(v),money(i?total:v+service)]),'fee'),'Báo giá cho khách')
   }
   case 20:return counter('Thanh toán',say(words?7:d.signs[0][0],words?.[20]||'Tôi đã kiểm tra các khoản và đồng ý thanh toán.')+card('Tổng cộng · '+money(total)));
   case 21:return counter('Xác nhận thu',say(2,words?.[21]||'Đã nhận đủ '+money(total)+'. Mời khách nhận biên lai và chứng từ.')+card(feeRows.map(([k,v])=>k+' · '+money(v)).join('<br>')));
   case 22:return counter('Trả kết quả',allThrough(q,n)?say(1,d.result):'');
   case 23:return counter('Bàn giao cho Vy',(words?say(1,words[23]):'')+say(3,'Chọn đủ tài liệu lưu rồi chạm Bàn giao tại bàn chị.')+buttons(papers,'archive'));
   case 24:return counter('Đối chiếu bản lưu',say(3,words?.[24]||'Đã kiểm đếm và ghi sổ hồ sơ '+id+'. '+d.archive[1]+' đã được ghi nhận.'));
   case 25:return step('Báo cáo hoàn thành',say(1,words?.[25]||'Khách đã thanh toán và nhận kết quả. Chị Vy đã đối chiếu, ghi sổ và nhận đủ hồ sơ.'),'Báo cáo '+guide);
   case 26:return step('Nhận xét của '+guide,say(4,d.recap),'Hoàn thành hồ sơ');
   case 27:return show('Hoàn tất hồ sơ '+id,card('26 bước · '+exp()+' EXP<br>'+q.errors+' lượt cần sửa')+d.recap+'<p>Điểm chỉ ghi một lần. Luyện lại không cộng thêm.</p>','Xem tổng kết','journal()')
  }
 }
 return {inspect,item,names,models,guests,dress,say,valid,transition,canAdvance,page,mount,choose,act,appendix,confirmList,taskLabel,useDesk,journal}
}
