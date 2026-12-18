'use strict';
// Daily work / leisure ledger, separate from all existing career and legacy records.
const PNLDaily=(()=>{
 const tasks=[
  {id:'photo',name:'Photocopy hồ sơ',giver:'Công chứng viên',station:'notary',stages:['new','assigned','received','copied','done']},
  {id:'coffee',name:'Mua cà phê cho văn phòng',giver:'Trưởng VPCC',station:'files',stages:['new','assigned','picked','done']},
  {id:'mail',name:'Gửi thư bảo đảm',giver:'Lưu trữ',station:'archive',stages:['new','assigned','sent','done']},
  {id:'deliver',name:'Chuyển phiếu giao nhận',giver:'Kế toán',station:'sign',stages:['new','assigned','done']},
  {id:'escort',name:'Hướng dẫn khách thanh toán',giver:'Lễ tân',station:'reception',stages:['new','assigned','done']}
 ];
 const leisure={cafe:{name:'Cà phê cá nhân',cost:20,legacy:20},shop:{name:'Mua sắm',cost:25,legacy:25},cinema:{name:'Xem phim',cost:30,legacy:30},supermarket:{name:'Giỏ nguyên liệu',cost:30},pharmacy:{name:'Bộ vật dụng sơ cứu',cost:15}};
 const cafeMenu=[{id:'black',name:'Cà phê đen',cost:15},{id:'milk',name:'Cà phê sữa',cost:20},{id:'latte',name:'Latte',cost:25},{id:'tea',name:'Trà đào',cost:25},{id:'smoothie',name:'Sinh tố',cost:30}];
 // Store items and cinema sessions. These are simulated PN-priced goods, never real payments.
 const venueCatalog={
  supermarket:[{id:'rice',name:'Gạo',price:12,station:'dry',icon:'🍚'},{id:'bread',name:'Bánh mì',price:6,station:'dry',icon:'🥖'},{id:'eggs',name:'Trứng',price:9,station:'cold',icon:'🥚'},{id:'milk',name:'Sữa',price:8,station:'cold',icon:'🥛'},{id:'veg',name:'Rau xanh',price:9,station:'produce',icon:'🥬'},{id:'fruit',name:'Trái cây',price:10,station:'produce',icon:'🍎'}],
  shop:[{id:'denim-jacket',name:'Bộ áo khoác denim',price:65,station:'fashion',icon:'👕',outfit:true},{id:'sport-coral',name:'Bộ thể thao cam',price:55,station:'fashion',icon:'👕',outfit:true},{id:'smart-green',name:'Bộ xanh ngọc thanh lịch',price:75,station:'fashion',icon:'👕',outfit:true},{id:'tote',name:'Túi vải',price:20,station:'accessory',icon:'👜'},{id:'notebook',name:'Sổ tay',price:12,station:'accessory',icon:'📒'},{id:'plant',name:'Chậu cây nhỏ',price:25,station:'decor',icon:'🪴'},{id:'gift',name:'Hộp lưu niệm',price:25,station:'decor',icon:'🎁'}],
  cinema:[{id:'ticket',name:'Vé xem phim hôm nay',price:30,station:'ticket',icon:'🎟️',daily:true},{id:'popcorn',name:'Bỏng ngô',price:10,station:'snack',icon:'🍿'},{id:'combo',name:'Bỏng ngô + nước',price:15,station:'snack',icon:'🥤'}]
 };
 const films=[
  {title:'Bình minh ở Phúc Nguyên',story:['Thành phố thức giấc bên dòng sông, một ngày mới bắt đầu.','Một người bạn mới ghé quán cà phê, cùng chia sẻ dự định trong ngày.','Khi mặt trời khuất, cả hai tìm được sự bình yên ở mái nhà nhỏ.'],frames:['city-plan-v4.webp','venue-cafe-v4.webp','home-v2.webp']},
  {title:'Giỏ quà nhỏ',story:['Một người bạn đến siêu thị chuẩn bị bữa tối bất ngờ.','Trên đường về, cô tìm một món quà ở trung tâm mua sắm.','Cả nhóm mở cửa, cùng chia sẻ bữa tối và những câu chuyện nhỏ.'],frames:['venue-market-v4.webp','venue-shop-v4.webp','home-v2.webp']},
  {title:'Một tách cà phê',story:['Quán nhỏ mở cửa, mùi cà phê lan khắp góc phố.','Hai người lạ tìm thấy một câu chuyện chung trong thành phố.','Họ rời quán với lời hẹn gặp lại vào một ngày đẹp trời.'],frames:['venue-cafe-v4.webp','city-plan-v4.webp','venue-cafe-v4.webp']},
  {title:'Chiếc vé cuối tuần',story:['Một nhóm bạn rủ nhau khám phá phố thương mại.','Họ ghé mua đồ rồi đến rạp chiếu phim, chờ buổi chiếu bắt đầu.','Một ngày cuối tuần bình dị trở thành kỷ niệm đẹp.'],frames:['venue-shop-v4.webp','venue-cinema-v4.webp','city-plan-v4.webp']},
  {title:'Mảnh vườn trong nhà',story:['Nhân vật chọn một chậu cây nhỏ ở cửa hàng.','Trên đường về, những hàng cây khiến cô nhớ đến công viên.','Chậu cây mới làm căn hộ trở nên ấm áp hơn.'],frames:['venue-shop-v4.webp','city-plan-v4.webp','home-v2.webp']},
  {title:'Ngày thành phố đổi mùa',story:['Bầu trời trong xanh trên những mái ngói đỏ.','Những người bạn cùng đi mua thực phẩm cho một buổi gặp mặt.','Ánh đèn rạp chiếu phim là điểm hẹn cuối ngày.'],frames:['city-plan-v4.webp','venue-market-v4.webp','venue-cinema-v4.webp']},
  {title:'Lời hẹn trên phố',story:['Hai người bạn hẹn gặp sau giờ làm.','Họ cùng dạo quanh khu mua sắm, kể chuyện một ngày đã qua.','Buổi tối kết thúc với tách trà trong quán nhỏ.'],frames:['city-plan-v4.webp','venue-shop-v4.webp','venue-cafe-v4.webp']}
 ];
 const filmFor=day=>{const i=((Math.floor(new Date(day+'T00:00:00Z').getTime()/86400000)%films.length)+films.length)%films.length;return {...films[i],id:day+'-'+i}};
 const venueItem=(place,id)=>venueCatalog[place]?.find(x=>x.id===id);
 const orderAmount=o=>Object.entries(o.items).reduce((n,[k,v])=>n+venueItem(o.place,k).price*v,0);
 const orderQty=(d,place,item)=>(d.venueOrders||[]).filter(o=>o.place===place).reduce((n,o)=>n+(o.items[item]||0),0);
 function validVenue(d,day){const os=d.venueOrders;if(os!==undefined&&(!Array.isArray(os)||os.length>80||!os.every(o=>o&&typeof o.id==='string'&&/^order-[a-z0-9-]{5,80}$/i.test(o.id)&&venueCatalog[o.place]&&o.items&&typeof o.items==='object'&&!Array.isArray(o.items)&&Object.keys(o.items).length>0&&Object.entries(o.items).every(([k,v])=>venueItem(o.place,k)&&Number.isInteger(v)&&v>=1&&v<=9))||new Set(os.map(o=>o.id)).size!==os.length||orderQty(d,'cinema','ticket')>1))return false;
  return d.filmWatched===undefined||d.filmWatched===filmFor(day).id&&(orderQty(d,'cinema','ticket')>0||Boolean(d.cashSpent?.cinema||d.spent?.cinema));
 }
 const ticketOwned=s=>orderQty(s.today,'cinema','ticket')>0||Boolean(s.today.cashSpent?.cinema||s.today.spent?.cinema);
 function venueCheckout(id,place,items,orderId,day){const s=load(id);ensureDay(s,day);if(readPosition(id)!==place||!venueCatalog[place])throw Error('Hãy đến quầy thanh toán tại địa điểm này.');
  if(typeof orderId!=='string'||!/^order-[a-z0-9-]{5,80}$/i.test(orderId)||!items||typeof items!=='object'||Array.isArray(items)||!Object.keys(items).length||!Object.entries(items).every(([k,v])=>venueItem(place,k)&&Number.isInteger(v)&&v>=1&&v<=9))throw Error('Giỏ hàng không hợp lệ.');
  if(s.today.venueOrders?.some(o=>o.id===orderId))return s; if((s.today.venueOrders||[]).length>=80)throw Error('Đã đạt giới hạn giao dịch của ngày.');
  if(place==='cinema'&&items.ticket&&(items.ticket!==1||ticketOwned(s)))throw Error('Bạn đã có vé phim hôm nay.');
  if(place==='shop'&&Object.entries(items).some(([k,v])=>venueItem(place,k).outfit&&(v!==1||s.venueInventory[k])))throw Error('Bộ trang phục đã được sở hữu.');
  const order={id:orderId,place,items:{...items}},amount=orderAmount(order);if(s.cash<amount)throw Error('Không đủ PN để thanh toán.');
  assertAllowed(s,'personal',place==='cinema'?3:10);tick(s,s.life.clock+(place==='cinema'?3:10));s.today.venueOrders??=[];s.today.venueOrders.push(order);return save(s)
 }
 function markFilm(id,day,filmId){const s=load(id);ensureDay(s,day);if(readPosition(id)!=='cinema'||!ticketOwned(s)||filmId!==filmFor(day).id)throw Error('Bạn cần có vé xem suất phim hôm nay.');if(s.today.filmWatched)return s;assertAllowed(s,'personal',35);tick(s,s.life.clock+35);s.today.filmWatched=filmId;return save(s)}
 const lifeDefs={cook:{minutes:35,reward:0},bath:{minutes:15,reward:0},tv:{minutes:30,reward:0},read:{minutes:20,reward:2},overtime:{minutes:45,reward:5},gym:{minutes:25,reward:0},sleep:{minutes:0,reward:0}};
 const DAY_START=390,DAY_END=1380;
// Giờ thật Việt Nam: mở trải nghiệm đến hết 20/12/2026, tự bật lại lịch cố định từ 21/12.
 const testMode=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).filter(p=>['year','month','day'].includes(p.type)).reduce((a,p)=>(a[p.type]=p.value,a),{}); 
 const testing=()=>{const p=testMode();return p.year+'-'+p.month+'-'+p.day<='2026-12-20'};
 const skillStart=1050,skillEnd=1320,skillMinutes=30,skillReward=5;
 // Training activities are simulated practical skills, not statutory qualifications.
 const skillCourses=[
  {id:'client',name:'Giao tiếp với khách hàng',intro:'Thực hành lắng nghe, làm rõ yêu cầu và chuyển đúng người phụ trách.',questions:[
   {prompt:'Khách vừa đến VPCC nói: “Tôi muốn làm giấy tờ cho con”. Bạn chưa biết loại yêu cầu. Cần làm gì trước?',options:['Đưa ngay khách đến quầy thanh toán.','Hỏi khách muốn thực hiện việc gì, loại giấy tờ liên quan rồi chuyển đúng người phụ trách.','Tự hứa có thể hoàn thành thủ tục ngay.'],correct:1,feedback:'Làm rõ nhu cầu và thông tin ban đầu trước khi chuyển người phụ trách; tránh hứa kết quả khi chưa được kiểm tra.'},
   {prompt:'Khách đang sốt ruột vì chờ lâu. Công chứng viên chưa xử lý xong hồ sơ. Bạn phản hồi thế nào?',options:['Lắng nghe, xác nhận sẽ kiểm tra tiến độ với người phụ trách và thông báo lại cho khách.','Khẳng định hồ sơ chắc chắn được duyệt trong 5 phút.','Bảo khách tự vào phòng công chứng viên hỏi.'],correct:0,feedback:'Tôn trọng khách, kiểm tra thông tin thực tế và phản hồi đúng phạm vi được giao.'}]},
  {id:'files',name:'Sắp xếp và bàn giao hồ sơ',intro:'Thực hành đối chiếu phiếu giao việc, quản lý phiên bản tài liệu và ghi nhận bàn giao.',questions:[
   {prompt:'Phiếu photo yêu cầu 02 bản của tài liệu A gồm 4 trang. Máy vừa in ra một tập chỉ có 3 trang. Bạn xử lý thế nào?',options:['Giao đủ số tập, không cần kiểm tra trang.','Tự bổ sung một trang tài liệu khác.','Đối chiếu với tài liệu A, in lại trang thiếu đúng tài liệu, kiểm tra đủ trang và số bản trước khi bàn giao.'],correct:2,feedback:'Đối chiếu đúng yêu cầu, đủ trang và đủ số bản; không tự thay đổi nội dung tài liệu.'},
   {prompt:'Bạn nhận hai phong bì có mã hồ sơ khác nhau để chuyển tới hai người phụ trách. Cách làm nào tốt nhất?',options:['Đối chiếu mã trên phiếu, chuyển đúng người nhận và ghi nhận bàn giao theo hướng dẫn.','Chuyển cả hai cho người gặp đầu tiên.','Mở phong bì để xem nội dung rồi tự chọn người nhận.'],correct:0,feedback:'Giữ nguyên phong bì, đối chiếu mã và người nhận theo phiếu, ghi nhận hoàn thành.'}]},
  {id:'time',name:'Quản lý thời gian và tiến độ',intro:'Thực hành xếp việc theo hạn, phối hợp với người giao và xử lý chậm tiến độ.',questions:[
   {prompt:'Bạn có hai nhiệm vụ. A phải bàn giao sau 10 phút, B sau 30 phút; mỗi nhiệm vụ mất khoảng 5 phút. Nên ưu tiên việc nào?',options:['B trước vì thời hạn dài hơn.','A trước, rồi thực hiện B; báo người giao nếu có nguy cơ trễ.','Đợi cả hai người nhắc mới làm.'],correct:1,feedback:'Ưu tiên hạn sớm, chủ động theo dõi tiến độ và báo khi có nguy cơ chậm.'},
   {prompt:'Máy photo bị kẹt giấy, chỉ còn 5 phút đến hạn bàn giao. Bạn nên làm gì?',options:['Đánh dấu hoàn thành dù chưa làm xong.','Giấu việc trễ hạn và bỏ đi.','Báo ngay người giao việc, đề xuất máy thay thế hoặc thời điểm bàn giao phù hợp, cập nhật tiến độ thật.'],correct:2,feedback:'Phản hồi sớm, trung thực và chủ động tìm phương án thay thế.'}]}];
 const skillById=id=>skillCourses.find(c=>c.id===id);
 // Career training: a deliberately accelerated simulation, not a real admissions or licensing criterion.
 const academyClasses=[{id:'law',name:'Kiến thức pháp luật'},{id:'practice',name:'Kỹ năng hành nghề'},{id:'ethics',name:'Đạo đức nghề nghiệp'}];
 const academyTracks=[
 {id:'lawyer',name:'Luật sư',source:'Luật Luật sư 65/2006/QH11, sửa đổi 20/2012/QH13 (Luật 30/2026/QH16 có hiệu lực 01/03/2027)',url:'https://vanban.chinhphu.vn/default.aspx?docid=29875&pageid=27160',role:'cung cấp dịch vụ pháp lý cho khách hàng',case:'khách hàng yêu cầu tư vấn tranh chấp hợp đồng',record:'hợp đồng, trao đổi và giấy tờ liên quan',output:'bản ý kiến tư vấn có căn cứ',boundary:'không tự ra phán quyết thay Tòa án',risk:'khách yêu cầu chắc chắn thắng kiện',response:'giải thích rủi ro pháp lý, không hứa kết quả',secret:'thông tin vụ việc của khách hàng'},
 {id:'notary',name:'Công chứng viên',source:'VBHN 50/VBHN-VPQH ngày 17/03/2026, Luật Công chứng, Điều 2, 10–11',url:'https://vanban.chinhphu.vn/?docid=217246&pageid=27160',role:'chứng nhận tính xác thực và hợp pháp của giao dịch',case:'người dân yêu cầu công chứng hợp đồng',record:'dự thảo giao dịch, giấy tờ tùy thân và tài liệu liên quan',output:'hồ sơ công chứng đã được kiểm tra để xử lý đúng thẩm quyền',boundary:'không chứng nhận khi chưa kiểm tra hồ sơ và điều kiện',risk:'khách đề nghị bỏ qua dấu hiệu giấy tờ bất thường',response:'kiểm tra, làm rõ hồ sơ trước khi quyết định xử lý',secret:'thông tin giao dịch và hồ sơ công chứng'},
 {id:'auction',name:'Đấu giá viên',source:'VBHN 104/VBHN-VPQH ngày 22/04/2026, Luật Đấu giá tài sản, Điều 6, 19',url:'https://vanban.chinhphu.vn/?docid=217920&pageid=27160',role:'điều hành phiên đấu giá theo quy định',case:'tổ chức một phiên đấu giá tài sản',record:'hồ sơ tài sản, quy chế và danh sách người tham gia',output:'biên bản diễn biến và kết quả phiên đấu giá',boundary:'không tùy tiện ưu tiên người tham gia',risk:'người dự đấu giá đề nghị được ưu tiên',response:'từ chối ưu tiên, bảo đảm khách quan và minh bạch',secret:'thông tin người tham gia không thuộc phạm vi phải công khai'},
 {id:'bailiff',name:'Thừa phát lại',source:'Nghị định 08/2020/NĐ-CP về tổ chức và hoạt động Thừa phát lại (đã được sửa đổi, bổ sung)',url:'https://vanban.chinhphu.vn/?docid=198823&pageid=27160',role:'lập vi bằng ghi nhận sự kiện, hành vi theo phạm vi pháp luật',case:'khách muốn ghi nhận một sự kiện thực tế',record:'yêu cầu lập vi bằng, thông tin và tài liệu về sự kiện',output:'vi bằng ghi nhận khách quan sự kiện được trực tiếp chứng kiến trong phạm vi cho phép',boundary:'không dùng vi bằng thay văn bản công chứng hay chứng thực',risk:'khách yêu cầu ghi nhận sự kiện không trực tiếp chứng kiến',response:'không xác nhận sự kiện không quan sát được và giải thích giới hạn',secret:'thông tin cá nhân trong hồ sơ yêu cầu'},
 {id:'administrator',name:'Quản tài viên',source:'Luật Phục hồi, phá sản 142/2025/QH15, Điều 9, 12',url:'https://app.brief.vn/vb/laws/142_2025_qh15/dieu/12',role:'thực hiện công việc quản lý, thanh lý tài sản trong thủ tục phục hồi, phá sản theo quy định',case:'kiểm kê tài sản doanh nghiệp trong thủ tục phá sản',record:'quyết định liên quan, sổ sách, chứng từ và danh sách tài sản',output:'bảng kiểm kê và báo cáo tài sản có đối chiếu',boundary:'không tự tuyên bố doanh nghiệp phá sản thay Tòa án',risk:'người liên quan đề nghị bỏ một tài sản ra khỏi danh sách',response:'từ chối làm sai lệch danh sách, đối chiếu và báo cáo theo quy trình',secret:'dữ liệu tài sản và hồ sơ doanh nghiệp không được phép tiết lộ'}];
 const trackById=id=>academyTracks.find(t=>t.id===id),classById=id=>academyClasses.find(c=>c.id===id);
 const question=(prompt,correct,wrong1,wrong2,offset=0)=>{const options=[correct,wrong1,wrong2];const shift=offset%3;return {prompt,options:options.slice(shift).concat(options.slice(0,shift)),correct:(3-shift)%3,feedback:correct}};
 function academyLesson(trackId,classId){const t=trackById(trackId),c=classById(classId);if(!t||!c)return null;const x=academyTracks.indexOf(t);
  const q=(n,p,a,b,d)=>question(p,a,b,d,x+n);
  const content={
   law:{notes:['Vai trò: '+t.role+'.','Giới hạn: '+t.boundary+'.','Khi giải quyết vụ việc, tra cứu văn bản đang có hiệu lực, xác định thẩm quyền và đối chiếu đầy đủ dữ kiện. Không lấy tài liệu trò chơi thay văn bản pháp luật.'],questions:[
    q(0,'Hoạt động nào là đặc trưng của '+t.name+'?',t.role,'Tự ban hành bản án','Tự cấp mọi giấy phép'),
    q(1,'Giới hạn cần ghi nhớ của nghề này là gì?',t.boundary,'Có thể làm thay bất kỳ cơ quan nào','Có thể bỏ qua mọi điều kiện pháp luật'),
    q(2,'Trước tình huống '+t.case+', căn cứ nào cần ưu tiên?','Văn bản có hiệu lực áp dụng cho tình huống và dữ kiện đã xác minh','Tin truyền miệng','Một bài đăng không rõ nguồn'),
    q(3,'Nếu văn bản đã sửa đổi, cần làm gì?','Kiểm tra nội dung sửa đổi, hiệu lực và quy định chuyển tiếp','Chỉ sử dụng bản cũ','Chọn quy định thuận lợi nhất mà không kiểm tra'),
    q(4,'Khi chưa xác định đủ thẩm quyền xử lý, nên làm gì?','Kiểm tra quy định liên quan trước khi thực hiện','Tự quyết định ngay','Bỏ qua thẩm quyền')]},
   practice:{notes:['Tình huống: '+t.case+'.','Hồ sơ cần rà soát: '+t.record+'.','Đầu ra thực hành: '+t.output+'.','Trình tự: làm rõ yêu cầu → kiểm tra tài liệu → tra cứu căn cứ → xử lý và lưu kết quả.'],questions:[
    q(0,'Trong tình huống '+t.case+', bước đầu tiên là gì?','Làm rõ yêu cầu, phạm vi công việc và xác minh hồ sơ','Hứa hoàn thành ngay','Tạo kết quả trước khi nhận hồ sơ'),
    q(1,'Tài liệu ưu tiên kiểm tra trong ca này?',t.record,'Giấy quảng cáo không liên quan','Tài liệu ngẫu nhiên'),
    q(2,'Sản phẩm phù hợp của ca thực hành?',t.output,'Một kết luận không có căn cứ','Một giấy tờ trống đã ký'),
    q(3,'Nếu dữ kiện mâu thuẫn với '+t.record+', cần làm gì?','Đối chiếu, hỏi làm rõ và ghi nhận điểm chưa xác minh','Tự sửa dữ kiện','Bỏ phần mâu thuẫn'),
    q(4,'Khi bàn giao kết quả, nên làm gì?','Kiểm tra lại căn cứ, nội dung, tình trạng hồ sơ và người nhận','Chỉ chuyển miệng, không ghi nhận','Giao cho người bất kỳ')]},
   ethics:{notes:['Tình huống đạo đức: '+t.risk+'.','Cách xử lý: '+t.response+'.','Bảo vệ '+t.secret+' theo quy định; làm việc trung thực, độc lập, không che giấu sai sót.'],questions:[
    q(0,'Nếu '+t.risk+', cách xử lý phù hợp là gì?',t.response,'Đồng ý để làm hài lòng khách','Giấu yêu cầu rồi thực hiện'),
    q(1,'Cần bảo vệ loại thông tin nào trong tình huống nghề nghiệp?',t.secret,'Chỉ tên đường phố','Không cần bảo vệ thông tin nào'),
    q(2,'Được yêu cầu sửa nội dung hồ sơ trái với sự thật, nên làm gì?','Từ chối và ghi nhận, báo người có trách nhiệm theo quy trình','Sửa theo yêu cầu','Xóa bản gốc'),
    q(3,'Nếu có lợi ích cá nhân ảnh hưởng đến tính khách quan, nên làm gì?','Nhận diện, khai báo và xử lý xung đột theo quy định','Che giấu lợi ích','Ưu tiên lợi ích cá nhân'),
    q(4,'Khi phát hiện sai sót của chính mình, nên làm gì?','Thông báo, đối chiếu và khắc phục theo đúng quy trình','Che giấu và tiếp tục','Đổ lỗi cho khách')]}};return {...c,...content[classId],track:t};
 }
 const academyTrackRecord=()=>({enrolled:null,completed:{}});
 const academyCert=(t,r)=>r&&academyClasses.every(c=>r.completed[c.id])?{id:'PNL-ACA-'+t.id+'-'+Object.values(r.completed).sort().at(-1),trackId:t.id,title:'Giấy chứng nhận tốt nghiệp (mô phỏng) – '+t.name,issuedOn:Object.values(r.completed).sort().at(-1)}:null;
 const academyState=s=>s.ledger.academy||{};
 function academyBlocked(s,trackId,classId){const l=s.life,r=academyState(s)[trackId],session=l.plan.academy;
  if(!trackById(trackId)||!classById(classId))return 'Lớp chưa mở.';
  if(!r?.enrolled)return 'Cần đạt kiểm tra điều kiện đầu vào.';
  if(r.completed[classId])return 'Đã hoàn thành lớp này.';
  if(l.done.sleep||l.clock>=DAY_END)return 'Đã hết ngày.';
  if(l.plan.skill)return 'Hôm nay đã học một lớp kỹ năng.';
  if(session&&(session.track!==trackId||session.classId!==classId||session.passed))return 'Mỗi ngày chỉ được học một lớp.';
  if(session)return !testing()&&(l.clock<skillStart||l.clock>skillEnd)?'Ngoài giờ học 17:30–22:00. Hãy quay lại trong khung giờ học.':'';
  if(testing())return l.clock+skillMinutes<=DAY_END?'':'Không đủ thời gian của ngày chơi. Hãy sang ngày mới.';
  if(l.clock<skillStart||l.clock+skillMinutes>skillEnd)return 'Chỉ bắt đầu lớp 17:30–21:30, kết thúc trước hoặc đúng 22:00.';
  return '';
 }
 function academyEnroll(id,trackId,checked,day){const s=load(id);ensureDay(s,day);if(readPosition(id)!=='academy')throw Error('Hãy đến Học viện Tư pháp.');if(!trackById(trackId)||!Array.isArray(checked)||checked.length!==3||!checked.every(v=>v===true))throw Error('Nhân vật chưa đạt đủ ba điều kiện mô phỏng.');if(s.life.done.sleep||s.life.clock>=DAY_END)throw Error('Đã hết ngày.');s.ledger.academy??={};const r=s.ledger.academy[trackId]??=academyTrackRecord();if(r.enrolled)return s;r.enrolled=day;return save(s)}
 function academyStart(id,trackId,classId,day){const s=load(id);ensureDay(s,day);if(readPosition(id)!=='academy')throw Error('Hãy đến Học viện Tư pháp.');const msg=academyBlocked(s,trackId,classId);if(msg)throw Error(msg);if(s.life.plan.academy)return s;const started=s.life.clock;tick(s,started+skillMinutes);s.life.plan.academy={track:trackId,classId,started,passed:false,...(testing()?{preview:true}:{})};return save(s)}
 function academyPass(id,trackId,classId,answers,day){const s=load(id);ensureDay(s,day);if(readPosition(id)!=='academy')throw Error('Hãy đến Học viện Tư pháp.');const msg=academyBlocked(s,trackId,classId);if(msg)throw Error(msg);const session=s.life.plan.academy,lesson=academyLesson(trackId,classId);if(!session||session.track!==trackId||session.classId!==classId)throw Error('Hãy tham gia lớp trước.');if(!Array.isArray(answers)||answers.length!==5||!answers.every((a,i)=>a===lesson.questions[i].correct))throw Error('Cần đạt 5/5 câu hỏi để hoàn thành lớp.');session.passed=true;s.ledger.academy[trackId].completed[classId]=day;return save(s)}
 function validAcademy(ledger){const data=ledger.academy;if(data===undefined)return !Object.values(ledger.days).some(d=>d.life?.plan?.academy);if(!data||typeof data!=='object'||Array.isArray(data))return false;
 const validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Object.hasOwn(ledger.days,d);
 if(!Object.entries(data).every(([id,r])=>trackById(id)&&r&&validDate(r.enrolled)&&r.completed&&typeof r.completed==='object'&&!Array.isArray(r.completed)&&Object.entries(r.completed).every(([k,v])=>classById(k)&&validDate(v)&&v>=r.enrolled&&ledger.days[v].life?.plan?.academy?.track===id&&ledger.days[v].life.plan.academy.classId===k&&ledger.days[v].life.plan.academy.passed===true)))return false;
 return Object.entries(ledger.days).every(([day,d])=>{const a=d.life?.plan?.academy;if(a===undefined)return true;return a&&trackById(a.track)&&classById(a.classId)&&data[a.track]?.enrolled<=day&&Number.isInteger(a.started)&&(a.preview===true?a.started>=360&&a.started+skillMinutes<=DAY_END:a.started>=skillStart&&a.started+skillMinutes<=skillEnd)&&a.started+skillMinutes<=d.life.clock&&typeof a.passed==='boolean'&&!d.life.plan.skill&&(!a.passed||data[a.track].completed[a.classId]===day)});
 }
 const meals={breakfast:{name:'Ăn sáng',start:360,end:480},lunch:{name:'Ăn trưa',start:720,end:810},dinner:{name:'Ăn tối',start:1050,end:1170}};
 const slots=[{id:'breakfast',name:'Ăn sáng',time:390},{id:'workAM',name:'Đi làm / đi học buổi sáng',time:480},{id:'lunch',name:'Ăn trưa, nghỉ trưa',time:720},{id:'workPM',name:'Đi làm / đi học buổi chiều',time:810},{id:'home',name:'Tan làm / tan học · mở lớp kỹ năng',time:1050},{id:'dinner',name:'Ăn tối',time:1110},{id:'evening',name:'Đọc sách / giải trí / tăng ca',time:1170},{id:'bed',name:'Chuẩn bị đi ngủ',time:1350},{id:'sleep',name:'Giờ ngủ',time:1380}];
 const slotIds=slots.map(x=>x.id),clockText=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
 const blankPlan=()=>({meals:{},armed:false,onTimeSleep:false,reminders:Object.fromEntries(slotIds.map(k=>[k,true])),fired:{}});
 const blankLife=()=>({clock:DAY_START,done:{},plan:{...blankPlan(),fired:{breakfast:true}}});
 const weekday=day=>{const d=new Date(day+'T12:00:00Z').getUTCDay();return d>=1&&d<=5};
 const hasOvertime=day=>[1,3,5].includes(new Date(day+'T12:00:00Z').getUTCDay());
 const mealCount=l=>Object.keys(l.plan?.meals||{}).length;
 const planBonus=l=>!l?.plan?0:(mealCount(l)===3?3:0)+(l.plan.onTimeSleep?2:0)+(mealCount(l)===3&&l.plan.onTimeSleep&&l.done.bath&&l.done.read?5:0);
 const lifeRewards=l=>Object.entries(l?.done||{}).reduce((a,[k,v])=>a+(v?lifeDefs[k].reward:0),0)+planBonus(l);
 function validPlan(p,l){return p===undefined||p&&(p.skill===undefined||p.skill&&skillById(p.skill.id)&&Number.isInteger(p.skill.completedAt)&&p.skill.completedAt>=skillStart+skillMinutes&&p.skill.completedAt<=skillEnd&&p.skill.completedAt<=l.clock)&&typeof p.armed==='boolean'&&typeof p.onTimeSleep==='boolean'&&(!p.onTimeSleep||l.done.sleep===true)&&(!p.armed||(p.previewArm===true||l.clock>=1350)&&l.clock<1380&&!l.done.sleep)&&p.meals&&typeof p.meals==='object'&&!Array.isArray(p.meals)&&Object.entries(p.meals).every(([k,v])=>Object.hasOwn(meals,k)&&Number.isInteger(v)&&(p.previewMeals?.[k]===true?v>=360&&v+15<=DAY_END:v>=meals[k].start&&v+15<=meals[k].end)&&v+15<=l.clock)&&['reminders','fired'].every(f=>p[f]&&typeof p[f]==='object'&&!Array.isArray(p[f])&&Object.entries(p[f]).every(([k,v])=>slotIds.includes(k)&&v===true))}
 function validLife(l){return l===undefined||l&&Number.isInteger(l.clock)&&l.clock>=360&&l.clock<=DAY_END&&l.done&&typeof l.done==='object'&&!Array.isArray(l.done)&&Object.entries(l.done).every(([k,v])=>Object.hasOwn(lifeDefs,k)&&v===true)&&(!l.done.sleep||l.clock===DAY_END)&&validPlan(l.plan,l)}
 function initLife(d){if(!d.life){d.life=blankLife();return true}if(!d.life.plan){if(d.life.clock===1080&&!Object.keys(d.life.done).length)d.life.clock=DAY_START;d.life.plan=blankPlan();return true}return false}
 function phase(s){const l=s.life||s.today.life,m=l.clock;if(l.done.sleep)return 'Đã ngủ';if(m>=DAY_END)return 'Hết ngày · về nhà nghỉ';if(m>=1350)return 'Chuẩn bị ngủ';if(!weekday(s.day))return 'Ngày nghỉ cuối tuần';if(m<480)return 'Buổi sáng';if(m<720)return 'Giờ hành chính · sáng';if(m<810)return 'Nghỉ trưa';if(m<1050)return 'Giờ hành chính · chiều';if(m<1170)return 'Sau giờ làm';return 'Buổi tối'}
 function blocked(s,kind,n=0){const l=s.today.life||s.life,m=l.clock,end=m+n;if(l.done.sleep||m>=DAY_END)return 'Đã hết ngày chơi. Chỉ có thể về nhà nghỉ ngơi.';if(end>DAY_END)return 'Không đủ thời gian trước 23:00.';if(testing()&&kind!=='skill')return '';
  const work=weekday(s.day);
  const inAM=m>=480&&m<720,inPM=m>=810&&m<1050;
  if(kind==='work'||kind==='study'){if(!work)return 'Hôm nay là ngày nghỉ cuối tuần.';if(!((inAM&&end<=720)||(inPM&&end<=1050)))return 'Chỉ làm việc / học tập trong giờ hành chính: 08:00–12:00, 13:30–17:30.'}
  if(kind==='skill'&&(m<skillStart||end>skillEnd))return 'Lớp kỹ năng mở từ 17:30 đến 22:00, cần đủ 30 phút.';
  if(kind==='personal'&&s.c.hired&&work&&((m<720&&end>480)||(m<1050&&end>810)))return 'Đây là giờ hành chính. Hãy thực hiện vào giờ nghỉ hoặc sau giờ làm.';
  if(kind==='overtime'&&(!s.hasOvertime||m<1170||end>1350))return 'Tăng ca chỉ khi được giao, từ 19:30 đến 22:30.';
  return ''
 }
 function tick(s,to){const l=s.today.life;const old=l.clock;l.clock=Math.min(DAY_END,to);for(const slot of slots)if(l.plan.reminders[slot.id]&&slot.time>old&&slot.time<=l.clock)l.plan.fired[slot.id]=true;
  if(l.clock===DAY_END&&l.plan.armed){l.plan.armed=false;l.plan.onTimeSleep=true;l.done.sleep=true}
 }
 function ensureDay(s,expectedDay){if(s.day!==expectedDay)throw Error('Đã sang ngày mới. Hãy mở lại hoạt động.')}
 function assertAllowed(s,kind,n){const msg=blocked(s,kind,n);if(msg)throw Error(msg)}
 const fastBonus=5,levelStep=100,minutes=id=>['coffee','mail'].includes(id)?8:5;
 const levelOf=(total,hired=true)=>hired?1+Math.floor(total/levelStep):0;
 const salaryAt=level=>level>0?5000+(level-1)*500:0;
 const money=n=>Number(n).toLocaleString('vi-VN')+' PN';
 const bonusFor=(d,id)=>{const t=d.timing?.[id];return d.tasks[id]==='done'&&t?.finished>=t?.accepted&&t.finished-t.accepted<=minutes(id)*60000?fastBonus:0};
 const date=(now=new Date())=>{const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);return ['year','month','day'].map(k=>p.find(x=>x.type===k).value).join('-')};
 const key=id=>'pnl.nvvp.daily.v1.'+id;
 const oldKey=id=>'pnl.nvvp.v1.'+id;
 const record=()=>({tasks:Object.fromEntries(tasks.map(t=>[t.id,'new'])),spent:{},cashSpent:{},timing:{}});
 function parse(raw){if(!raw)return null;return JSON.parse(raw)}
 function career(id){const a=parse(localStorage.getItem(oldKey(id)));if(!a)return {hired:false,bonus:false,done:false,stage:'new'};if(a.version!==1||typeof a.hired!=='boolean'||typeof a.bonus!=='boolean'||typeof a.done!=='boolean'||!tasks[0].stages.includes(a.stage)||a.done!==(a.stage==='done')||(a.hired?(!Number.isInteger(a.score)||a.score<3||a.score>5||a.bonus!==(a.score===5)):(a.score!==null||a.bonus||a.done||a.stage!=='new')))throw Error('Hồ sơ tuyển dụng không hợp lệ. Dữ liệu vẫn được giữ nguyên.');return a}
 function validate(o){if(!o||o.version!==1||!o.days||typeof o.days!=='object'||Array.isArray(o.days)||!validAcademy(o))return false;
 return Object.entries(o.days).every(([day,d])=>/^\d{4}-\d{2}-\d{2}$/.test(day)&&d&&d.tasks&&d.spent&&validVenue(d,day)&&validLife(d.life)&&tasks.every(t=>t.stages.includes(d.tasks[t.id]))&&Object.keys(d.tasks).length===tasks.length&&Object.keys(d.spent).every(k=>k in leisure&&d.spent[k]===leisure[k].legacy)&&(!d.cashSpent||typeof d.cashSpent==='object'&&!Array.isArray(d.cashSpent)&&Object.keys(d.cashSpent).every(k=>k in leisure&&([leisure[k].cost,leisure[k].cost*1000].includes(d.cashSpent[k])||k==='cafe'&&cafeMenu.some(m=>m.cost===d.cashSpent[k]))&&!d.spent[k]))&&(!d.timing||typeof d.timing==='object'&&!Array.isArray(d.timing)&&Object.entries(d.timing).every(([k,t])=>tasks.some(x=>x.id===k)&&t&&Number.isSafeInteger(t.accepted)&&t.accepted>0&&d.tasks[k]!=='new'&&(t.finished===undefined||Number.isSafeInteger(t.finished)&&t.finished>=t.accepted&&d.tasks[k]==='done'))))}
 function summarize(ledger,c,day){
  let jobs=0,bonus=0,spent=0,items=0,groceries=1,kits=0,lifeBonus=0;const venueInventory={};const skills=new Set();for(const d of Object.values(ledger.days)){if(d.life?.plan?.skill)skills.add(d.life.plan.skill.id);jobs+=tasks.filter(t=>d.tasks[t.id]==='done').length;bonus+=tasks.reduce((a,t)=>a+bonusFor(d,t.id),0);spent+=Object.entries(d.cashSpent||{}).reduce((a,[k,v])=>a+(v===leisure[k].cost*1000?v/1000:v),0);items+=Number(Boolean(d.spent.shop||d.cashSpent?.shop));groceries+=Number(Boolean(d.cashSpent?.supermarket))-Number(Boolean(d.life?.done.cook));kits+=Number(Boolean(d.cashSpent?.pharmacy));lifeBonus+=lifeRewards(d.life);for(const o of d.venueOrders||[]){spent+=orderAmount(o);for(const [k,v] of Object.entries(o.items)){if(k==='ticket'||k==='popcorn'||k==='combo')continue;venueInventory[k]=(venueInventory[k]||0)+v;if(o.place==='shop'&&!venueItem('shop',k).outfit)items+=v}}}
  groceries+=Math.min(venueInventory.rice||0,venueInventory.eggs||0,venueInventory.veg||0);
  const academyExp=Object.values(ledger.academy||{}).reduce((a,r)=>a+Object.keys(r.completed).length*5+(Object.keys(r.completed).length===3?10:0),0);
  const base=Number(c.bonus)*10+Number(c.done),total=base+jobs*5+skills.size*skillReward+academyExp,level=levelOf(total,c.hired),today=ledger.days[day],completed=tasks.filter(t=>today.tasks[t.id]==='done').length;
  let changed=false,salary=0,todaySalary=0;
  if(c.hired){
   if(!ledger.payroll){ledger.payroll={startLevel:level,months:{},levels:{}};changed=true}
   const p=ledger.payroll,month=day.slice(0,7);
   if(!p.months[month]){p.months[month]={day,level,amount:salaryAt(level)};changed=true}
   for(let l=p.startLevel+1;l<=level;l++){if(!p.levels[l]){p.levels[l]={day,level:l,amount:salaryAt(l)};changed=true}}
   for(const r of [...Object.values(p.months),...Object.values(p.levels)]){salary+=r.amount;if(r.day===day)todaySalary+=r.amount}
  }
  const life=today.life||blankLife(),todayLifeBonus=lifeRewards(life),todayBonus=tasks.reduce((a,t)=>a+bonusFor(today,t.id),0);
  return {today,completed,total,venueInventory,academyExp,academyRecords:ledger.academy||{},certificates:academyTracks.map(t=>academyCert(t,ledger.academy?.[t.id])).filter(Boolean),skillIds:[...skills],skillExp:skills.size*skillReward,level,monthlySalary:salaryAt(level),nextLevelExp:level*levelStep,cash:salary+bonus+lifeBonus-spent,salary,bonus:bonus+lifeBonus,spent,base,items,groceries,kits,life,lifeBonus,todayLifeBonus,todayBonus:todayBonus+todayLifeBonus,todaySalary,todayIncome:todaySalary+todayBonus+todayLifeBonus,payrollChanged:changed,hasOvertime:c.hired&&hasOvertime(day)}
 }
 function validPayroll(p){if(p===undefined)return true;if(!p||!Number.isSafeInteger(p.startLevel)||p.startLevel<1||!p.months||!p.levels||Array.isArray(p.months)||Array.isArray(p.levels))return false;const ok=r=>r&&/^\d{4}-\d{2}-\d{2}$/.test(r.day)&&Number.isSafeInteger(r.level)&&r.level>=1&&r.amount===salaryAt(r.level);return Object.entries(p.months).every(([k,r])=>ok(r)&&r.day.slice(0,7)===k)&&Object.entries(p.levels).every(([k,r])=>ok(r)&&String(r.level)===k&&r.level>p.startLevel)}
 function load(id,now=date()){
  const c=career(id),raw=localStorage.getItem(key(id));let ledger=raw?parse(raw):{version:1,days:{}};
  if(!validate(ledger)||!validPayroll(ledger.payroll))throw Error('Không đọc được nhật ký ngày. Dữ liệu cũ không bị ghi đè.');
  const latest=Object.keys(ledger.days).sort().at(-1);const day=latest&&latest>now?latest:now;
  if(!ledger.days[day]){ledger.days[day]=record();
    // Preserve an unfinished original photocopy once on the first day of the new module.
    if(!raw&&c.hired&&!c.done&&tasks[0].stages.includes(c.stage))ledger.days[day].tasks.photo=c.stage;
  }
  const migrated=initLife(ledger.days[day]);const summary=summarize(ledger,c,day);return {id,c,ledger,day,raw,migrated,...summary,certificates:summary.certificates.map(cert=>({...cert,id:cert.id+"-"+id}))}
 }
 function save(s){summarize(s.ledger,s.c,s.day);if(localStorage.getItem(key(s.id))!==s.raw)throw Error('Tiến độ vừa thay đổi ở cửa sổ khác. Vui lòng thử lại.');if(!validate(s.ledger)||!validPayroll(s.ledger.payroll))throw Error('Nhật ký không hợp lệ.');localStorage.setItem(key(s.id),JSON.stringify(s.ledger));return load(s.id)}
 function touch(id){const s=load(id);if(!s.raw||!parse(s.raw).days[s.day]||s.payrollChanged||s.migrated)return save(s);return s}
 function advance(id,taskId,expected,next,expectedDay,now=Date.now()){const s=load(id),t=tasks.find(x=>x.id===taskId);if(!s.c.hired)throw Error('Hãy hoàn thành tuyển dụng trước.');if(s.day!==expectedDay)throw Error('Đã sang ngày mới. Hãy mở lại nhiệm vụ.');if(!t||s.today.tasks[taskId]!==expected||t.stages.indexOf(next)!==t.stages.indexOf(expected)+1)throw Error('Trạng thái đã thay đổi hoặc không đúng trình tự.');const duration=next==='assigned'?3:next==='done'?5:taskId==='photo'&&next==='copied'?10:5;assertAllowed(s,'work',duration);tick(s,s.today.life.clock+duration);s.today.tasks[taskId]=next;s.today.timing??={};if(expected==='new'&&next==='assigned')s.today.timing[taskId]={accepted:now};if(next==='done'&&s.today.timing[taskId]){const t=s.today.timing[taskId];if(now>=t.accepted)t.finished=now}return save(s)}
 function buy(id,place,expectedDay){const s=load(id),p=leisure[place];if(!p)throw Error('Địa điểm chưa mở.');if(s.day!==expectedDay)throw Error('Đã sang ngày mới, hãy mở lại cửa hàng.');if(s.today.spent[place]||s.today.cashSpent?.[place])throw Error('Bạn đã trải nghiệm dịch vụ này hôm nay.');if(s.cash<p.cost)throw Error('Chưa đủ tiền trong ví.');const duration=place==='cinema'?40:10;assertAllowed(s,'personal',duration);tick(s,s.today.life.clock+duration);s.today.cashSpent??={};s.today.cashSpent[place]=p.cost;return save(s)}
 function buyCafe(id,drink,day){const s=load(id),m=cafeMenu.find(x=>x.id===drink);ensureDay(s,day);if(readPosition(id)!=='cafe'||!m)throw Error('Hãy chọn đồ uống tại quán cà phê.');if(s.today.spent.cafe||s.today.cashSpent?.cafe)throw Error('Đã mua đồ uống hôm nay.');if(s.cash<m.cost)throw Error('Không đủ PN.');assertAllowed(s,'personal',10);tick(s,s.life.clock+10);s.today.cashSpent??={};s.today.cashSpent.cafe=m.cost;return save(s)}
 function activityBlocked(s,action){if(!Object.hasOwn(lifeDefs,action))return 'Hoạt động không hợp lệ.';if(s.life.done[action])return 'Hoạt động đã hoàn thành hôm nay.';if(action==='sleep')return s.life.clock===DAY_END||testing()?'':'Chưa đến 23:00 giờ mô phỏng.';if(action==='cook'&&s.groceries<1)return 'Hết nguyên liệu. Hãy mua giỏ thực phẩm tại siêu thị.';return blocked(s,action==='overtime'?'overtime':'personal',lifeDefs[action].minutes)}
 function lifeAction(id,action,expectedDay){const s=load(id);ensureDay(s,expectedDay);const l=s.today.life;if(action==='wait')return waitUntil(id,DAY_END,expectedDay);const error=activityBlocked(s,action);if(error)throw Error(error);if(action==='sleep'){if(l.clock<DAY_END)tick(s,DAY_END);l.done.sleep=true;l.plan.armed=false;return save(s)}tick(s,l.clock+lifeDefs[action].minutes);l.done[action]=true;return save(s)}
 // Sang ngày mô phỏng kế tiếp sau khi đã ngủ: không chờ ngày thực, lịch mô phỏng có thể đi trước lịch thực.
function startNextDay(id,expectedDay){const s=load(id);ensureDay(s,expectedDay);if(!s.today.life.done.sleep)throw Error('Nhân vật chưa ngủ. Hãy nghỉ đêm trước khi sang ngày mới.');const t=new Date(s.day+'T12:00:00Z');t.setUTCDate(t.getUTCDate()+1);const next=t.toISOString().slice(0,10);if(!s.ledger.days[next]){s.ledger.days[next]=record();initLife(s.ledger.days[next])}if(localStorage.getItem(key(s.id))!==s.raw)throw Error('Tiến độ vừa thay đổi ở cửa sổ khác. Vui lòng thử lại.');if(!validate(s.ledger))throw Error('Nhật ký không hợp lệ.');localStorage.setItem(key(s.id),JSON.stringify(s.ledger));return touch(id)}
function waitUntil(id,to,expectedDay){const s=load(id);ensureDay(s,expectedDay);const l=s.today.life;if(l.done.sleep||l.clock>=DAY_END)throw Error('Ngày chơi đã kết thúc.');if(!Number.isInteger(to)||to<=l.clock||to>DAY_END)throw Error('Chỉ có thể chờ đến một thời điểm trong tương lai của ngày này.');tick(s,to);return save(s)}
 function travelTime(id,n,expectedDay){const s=load(id);ensureDay(s,expectedDay);const l=s.today.life;if(!Number.isInteger(n)||n<1||n>60)throw Error('Thời gian di chuyển không hợp lệ.');if(l.done.sleep||l.clock>=DAY_END)return s;tick(s,l.clock+n);return save(s)}
 function armSleep(id,expectedDay,armed=true){const s=load(id);ensureDay(s,expectedDay);const l=s.today.life;if(l.done.sleep||l.clock>=DAY_END)throw Error('Đã hết ngày.');if(armed&&!testing()&&(l.clock<1350||l.clock>=DAY_END))throw Error('Có thể bật chế độ ngủ từ 22:30 đến trước 23:00.');l.plan.armed=Boolean(armed);if(armed&&testing())l.plan.previewArm=true;else delete l.plan.previewArm;return save(s)}
 function mealNow(s){const m=s.life.clock;return Object.keys(meals).find(k=>(testing()?m+15<=DAY_END:m>=meals[k].start&&m+15<=meals[k].end)&&!s.life.plan?.meals[k])||null}
 function eat(id,meal,expectedDay){const s=load(id);ensureDay(s,expectedDay);if(!Object.hasOwn(meals,meal)||mealNow(s)!==meal)throw Error('Không đúng khung giờ của bữa ăn hoặc bữa này đã được ghi nhận.');assertAllowed(s,'meal',15);s.today.life.plan.meals[meal]=s.life.clock;if(testing()){s.today.life.plan.previewMeals??={};s.today.life.plan.previewMeals[meal]=true}tick(s,s.life.clock+15);return save(s)}
 function toggleReminder(id,slot,expectedDay){const s=load(id);ensureDay(s,expectedDay);if(!slotIds.includes(slot))throw Error('Lịch không hợp lệ.');const l=s.today.life;if(l.done.sleep||l.clock>=DAY_END)throw Error('Đã hết ngày.');if(l.plan.reminders[slot]){delete l.plan.reminders[slot];delete l.plan.fired[slot]}else{l.plan.reminders[slot]=true;const t=slots.find(x=>x.id===slot).time;if(t<=l.clock)l.plan.fired[slot]=true}return save(s)}
 function skillBlocked(s){if(!s.c.hired)return 'Hãy hoàn thành tuyển dụng để học thêm kỹ năng.';if(s.life.plan.skill||s.life.plan.academy)return 'Bạn đã học một lớp hôm nay.';if(testing()&&!s.life.done.sleep&&s.life.clock<skillStart)return '';return blocked(s,'skill',skillMinutes)}
 function completeSkill(id,courseId,answers,expectedDay){const s=load(id);ensureDay(s,expectedDay);if(readPosition(id)!=='academy')throw Error('Hãy đến Học viện Tư pháp để học.');const course=skillById(courseId);if(!course)throw Error('Lớp học chưa mở.');if(testing()&&s.today.life.clock<skillStart&&!s.today.life.done.sleep)tick(s,skillStart);const msg=skillBlocked(s);if(msg)throw Error(msg);if(!Array.isArray(answers)||answers.length!==course.questions.length||!answers.every((a,i)=>a===course.questions[i].correct))throw Error('Cần hoàn thành đúng bài thực hành trước khi ghi nhận lớp.');tick(s,s.life.clock+skillMinutes);s.life.plan.skill={id:courseId,completedAt:s.life.clock};return save(s)}
 function recruitmentTime(id,expectedDay){const s=load(id);ensureDay(s,expectedDay);assertAllowed(s,'work',20);tick(s,s.life.clock+20);return save(s)}
 function readPosition(id){try{return localStorage.getItem('pnl.city.position.v1.'+id)||'center'}catch{return 'center'}}
 function position(id,node){try{localStorage.setItem('pnl.city.position.v1.'+id,node)}catch{}}
 return {venueCatalog,venueCheckout,orderQty,ticketOwned,filmFor,markFilm,cafeMenu,buyCafe,academyTracks,academyClasses,academyLesson,academyBlocked,academyEnroll,academyStart,academyPass,academyCert,tasks,leisure,skillCourses,skillStart,skillEnd,skillMinutes,skillReward,skillBlocked,completeSkill,date,career,load,touch,advance,buy,readPosition,position,levelStep,levelOf,salaryAt,fastBonus,minutes,money,bonusFor,lifeDefs,lifeAction,clockText,hasOvertime,weekday,slots,meals,mealNow,mealCount,phase,blocked,activityBlocked,waitUntil,startNextDay,get TEST_MODE(){return testing()},travelTime,armSleep,eat,toggleReminder,recruitmentTime,planBonus,DAY_END};
})();

