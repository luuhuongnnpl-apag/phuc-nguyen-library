'use strict';
// Daily work / leisure ledger, separate from all existing career and legacy records.
const PNLDaily=(()=>{
 const tasks=[
  {id:'photo',name:'Photocopy hồ sơ',giver:'Công chứng viên',station:'notary',stages:['new','assigned','received','copied','done']},
  {id:'coffee',name:'Mua cà phê cho văn phòng',giver:'Trưởng VPCC',station:'files',stages:['new','assigned','picked','done']},
  {id:'mail',name:'Gửi thư bảo đảm',giver:'Lưu trữ',station:'archive',stages:['new','assigned','sent','done']},
  {id:'deliver',name:'Chuyển phiếu giao nhận',giver:'Kế toán',station:'sign',stages:['new','assigned','done']},
  {id:'escort',name:'Hướng dẫn khách thanh toán',giver:'CCV Hạ',station:'ha',stages:['new','assigned','done']}
 ];
 // Career job modes are registry data. The existing task engines remain the source of task state.
 const additions=PNLPractice.internCases.filter(item=>item.scores);
 function batchScore(item,marks){
  if(!Array.isArray(marks)||marks.length!==item.scores.length||
     !item.scores.every((pair,i)=>pair.includes(marks[i])))return null;
  return marks.reduce((sum,x)=>sum+x,0)
 }
 const carKey='quest_ccv_oanh_mua_ban_oto_02';
 const jobModes={
  NVVP:{id:'job_nvvp',title:'Nhân viên văn phòng',workplaceIds:['notary_phuc_nguyen'],taskIds:['photo','coffee','mail','deliver','escort'],enabled:true},
  INTERN:{id:'job_notary_intern',title:'Công chứng viên tập sự',workplaceIds:['notary_phuc_nguyen','justice_dept'],taskIds:['qsdd01','qsdd02',carKey,...additions.map(item=>item.id)],enabled:true},
  NOTARY:{id:'job_notary',title:'Công chứng viên',workplaceIds:['notary_phuc_nguyen'],taskIds:[],enabled:false},
  OFFICE_HEAD:{id:'job_office_head',title:'Trưởng VPCC',workplaceIds:['notary_phuc_nguyen'],taskIds:[],enabled:false},
  LAWYER_INTERN:{id:'job_lawyer_intern',title:'Luật sư tập sự',workplaceIds:['law_firm'],taskIds:['desk','calendar','lawyer1','lawyer2','report'],enabled:true}
 };
 const careerMode=rankId=>jobModes[rankId]||jobModes.NVVP;
 const validCareer=c=>c&&c.version===1&&Object.hasOwn(jobModes,c.rankId)&&c.activeJobModeId===jobModes[c.rankId].id&&
  (c.rankChangedAt===null||/^\d{4}-\d{2}-\d{2}$/.test(c.rankChangedAt))&&
  (c.rankChangeEventId===null||typeof c.rankChangeEventId==='string'&&c.rankChangeEventId.length<=180)&&
  Array.isArray(c.history)&&c.history.length<=30&&c.history.every(x=>x&&Object.hasOwn(jobModes,x.from)&&Object.hasOwn(jobModes,x.to)&&x.from!==x.to&&/^\d{4}-\d{2}-\d{2}$/.test(x.day)&&typeof x.eventId==='string'&&x.eventId.length<=180)&&
  Array.isArray(c.archivedTasks)&&c.archivedTasks.length<=250&&c.archivedTasks.every(x=>x&&/^\d{4}-\d{2}-\d{2}$/.test(x.day)&&tasks.some(t=>t.id===x.taskId)&&typeof x.stage==='string'&&x.reason==='ROLE_CHANGED');
 function ensureCareer(ledger){
  const registration=ledger.practice?.notary?.register;
  const registered=typeof registration==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(registration);
  if(ledger.career!==undefined){
   const c=ledger.career,rec=ledger.practice?.recruitment;
   // Earlier builds marked a law-firm hire but left the career rank as NVVP.
   // Promote that saved record once, without recalculating its EXP or PN.
   if(c.rankId==='NVVP'&&!registered&&ledger.practice?.hired===true){
    const hireDay=typeof rec?.day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(rec.day)?rec.day:date();
    const eventId='migrated-lawfirm-hire:'+hireDay;
    if(!c.history.some(x=>typeof x?.eventId==='string'&&x.eventId.startsWith('migrated-lawfirm-hire:')))c.history.push({from:'NVVP',to:'LAWYER_INTERN',day:hireDay,eventId});
    c.history=c.history.slice(-30);c.rankId='LAWYER_INTERN';c.activeJobModeId=careerMode(c.rankId).id;
    c.rankChangedAt=hireDay;c.rankChangeEventId=eventId;
    return true
   }
   return false
  }
  const rankId=registered?'INTERN':'NVVP';
  ledger.career={version:1,rankId,activeJobModeId:careerMode(rankId).id,rankChangedAt:registered?registration:null,
   rankChangeEventId:registered?'migrated-notary-registration:'+registration:null,
   history:registered?[{from:'NVVP',to:'INTERN',day:registration,eventId:'migrated-notary-registration:'+registration}]:[],archivedTasks:[]};
  return true
 }
 function changeCareer(s,rankId,eventId){
  if(!Object.hasOwn(jobModes,rankId)||!jobModes[rankId].enabled)throw Error('Chế độ việc làm của chức danh này chưa được cấu hình.');
  const c=s.ledger.career;
  if(c.history.some(x=>x.eventId===eventId))return false;
  if(c.rankId===rankId)return false;
  if(c.rankId==='NVVP')for(const [day,record] of Object.entries(s.ledger.days)){for(const t of tasks){const stage=record.tasks?.[t.id];if(stage&&stage!=='new'&&stage!=='done')c.archivedTasks.push({day,taskId:t.id,stage,reason:'ROLE_CHANGED'})}}
  c.archivedTasks=c.archivedTasks.slice(-250);
  c.history.push({from:c.rankId,to:rankId,day:s.day,eventId});c.history=c.history.slice(-30);
  c.rankId=rankId;c.activeJobModeId=careerMode(rankId).id;c.rankChangedAt=s.day;c.rankChangeEventId=eventId;
  return true
 }
 const leisure={cafe:{name:'Cà phê cá nhân',cost:20,legacy:20},shop:{name:'Mua sắm',cost:25,legacy:25},cinema:{name:'Xem phim',cost:30,legacy:30},supermarket:{name:'Giỏ nguyên liệu',cost:30},pharmacy:{name:'Bộ vật dụng sơ cứu',cost:15}};
 const cafeMenu=[{id:'black',name:'Cà phê đen',cost:15},{id:'milk',name:'Cà phê sữa',cost:20},{id:'latte',name:'Latte',cost:25},{id:'tea',name:'Trà đào',cost:25},{id:'smoothie',name:'Sinh tố',cost:30}];
 // Store items and cinema sessions. These are simulated PN-priced goods, never real payments.
 const venueCatalog={
  supermarket:[{id:'rice',name:'Gạo',price:12,station:'dry',icon:'🍚'},{id:'bread',name:'Bánh mì',price:6,station:'dry',icon:'🥖'},{id:'eggs',name:'Trứng',price:9,station:'cold',icon:'🥚'},{id:'milk',name:'Sữa',price:8,station:'cold',icon:'🥛'},{id:'veg',name:'Rau xanh',price:9,station:'produce',icon:'🥬'},{id:'fruit',name:'Trái cây',price:10,station:'produce',icon:'🍎'}],
  shop:[{id:'denim-jacket',name:'Bộ áo khoác denim',price:65,station:'fashion',icon:'👕',outfit:true},{id:'sport-coral',name:'Bộ thể thao cam',price:55,station:'fashion',icon:'👕',outfit:true},{id:'smart-green',name:'Bộ xanh ngọc thanh lịch',price:75,station:'fashion',icon:'👕',outfit:true},{id:'tote',name:'Túi vải',price:20,station:'accessory',icon:'👜'},{id:'notebook',name:'Sổ tay',price:12,station:'accessory',icon:'📒'},{id:'plant',name:'Chậu cây nhỏ',price:25,station:'decor',icon:'🪴'},{id:'gift',name:'Hộp lưu niệm',price:25,station:'decor',icon:'🎁'}],
  cinema:[{id:'ticket',name:'Vé xem phim hôm nay',price:30,station:'ticket',icon:'🎟️',daily:true},{id:'popcorn',name:'Bỏng ngô',price:10,station:'snack',icon:'🍿'},{id:'combo',name:'Bỏng ngô + nước',price:15,station:'snack',icon:'🥤'}]
 };
 // New product categories are additive so saved receipts remain valid.
 const extra=(place,station,rows)=>venueCatalog[place].push(...rows.map(([id,name,price,icon,outfit])=>({id,name,price,station,icon,...(outfit?{outfit:true}:{})})));
 extra('supermarket','produce',[
 ['tomato','Cà chua',7,'🍅'],['carrot','Cà rốt',6,'🥕'],['potato','Khoai tây',8,'🥔'],['banana','Chuối',8,'🍌'],['orange','Cam',11,'🍊'],['apple','Táo',12,'🍏'],['mushroom','Nấm tươi',15,'🍄'],['cucumber','Dưa chuột',6,'🥒']]);
 extra('supermarket','dry',[
 ['oats','Yến mạch',18,'🥣'],['noodles','Mì khô',7,'🍜'],['pasta','Mì Ý',16,'🍝'],['oil','Dầu ăn',22,'🫗'],['sugar','Đường',9,'🧂'],['salt','Muối',5,'🧂'],['tea-box','Trà túi lọc',16,'🍵'],['cereal','Ngũ cốc',21,'🥣']]);
 extra('supermarket','cold',[
 ['tofu','Đậu phụ',6,'🍱'],['yogurt','Sữa chua',12,'🥛'],['chicken','Thịt gà',22,'🍗'],['fish','Cá tươi',24,'🐟'],['cheese','Phô mai',20,'🧀'],['juice','Nước trái cây',12,'🧃'],['butter','Bơ lạt',18,'🧈']]);
 extra('supermarket','cleaning',[
 ['dishsoap','Nước rửa chén',14,'🧴'],['laundry','Nước giặt',28,'🧺'],['sponge','Miếng rửa chén',6,'🧽'],['trashbag','Túi rác',7,'🛍️'],['floorclean','Nước lau sàn',17,'🧹'],['gloves','Găng tay cao su',10,'🧤'],['tissue','Khăn giấy',8,'🧻']]);
 extra('supermarket','personal',[
 ['shampoo','Dầu gội',22,'🧴'],['soap','Xà phòng',9,'🧼'],['toothpaste','Kem đánh răng',14,'🪥'],['toothbrush','Bàn chải',12,'🪥'],['bodywash','Sữa tắm',25,'🧴'],['comb','Lược',8,'🪮'],['towel','Khăn mặt',14,'🧺']]);
 extra('supermarket','household',[
 ['foodbox','Hộp đựng thực phẩm',17,'📦'],['hangers','Móc treo quần áo',12,'🧥'],['laundrybasket','Giỏ đồ giặt',32,'🧺'],['waterbottle','Bình nước',20,'🥤'],['storagebox','Hộp lưu trữ',21,'📦']]);
 extra('shop','accessory',[['shoe-ox','Oxford nâu',55,'👞'],['shoe-mint','Sneaker bạc hà',49,'👟'],['shoe-ruby','Cao gót đỏ rượu',65,'👠'],['shoe-boot','Bốt da',72,'👢'],['shoe-sand','Sandal be',32,'👡'],['shoe-flat','Búp bê hồng',39,'🥿'],['pn-brief','Cặp công tác',58,'💼'],['pn-scarf','Khăn lụa',25,'🧣'],['pn-belt','Thắt lưng da',35,'👜'],['pn-glass','Kính đọc sách',40,'👓']]);
 extra('shop','stationery',[['pn-tabs','Thẻ phân trang',8,'📑'],['pn-case','Bìa hồ sơ khóa kéo',17,'📁'],['pn-stamp','Dấu ngày tháng',32,'📅'],['pn-lock','Túi niêm phong',14,'✉️']]);
 extra('shop','decor',[['pn-clock','Đồng hồ để bàn',36,'⏰'],['pn-lamp','Đèn kẹp sách',29,'💡'],['pn-mirror','Gương đứng',80,'🪞'],['pn-basket','Giỏ đồ vải',26,'🧺']]);
 extra('shop','fashion',PNLPractice.colors.map(([id,name],i)=>[id,name,60+5*i,'👔',true]));
 extra('shop','fashion',[
 ['autumn-cardigan','Cardigan nâu · quần be',75,'👕',true],['navy-suit','Blazer navy · quần tây',110,'👔',true],['lavender-hoodie','Hoodie tím · jogger trắng',69,'👕',true],['cream-skirt','Sơ mi kem · chân váy navy',85,'👗',true]]);
 extra('shop','accessory',[
 ['handbag','Túi đeo vai',47,'👜'],['backpack','Balo đi học',65,'🎒'],['briefcase','Cặp công sở',78,'💼'],['watch','Đồng hồ',95,'⌚'],['cap','Mũ lưỡi trai',23,'🧢'],['scarf','Khăn lụa',28,'🧣'],['belt','Thắt lưng',27,'🟫'],['shoes','Giày đi phố',58,'👟'],['wallet','Ví nhỏ',30,'👛'],['umbrella','Ô gấp',35,'☂️']]);
 extra('shop','premiumShoes',[['shoe-ox-premium','Oxford da cao cấp',145,'👞'],['shoe-sneaker-premium','Sneaker cổ cao',120,'👟'],['shoe-office-f','Giày công sở nữ',109,'🥿'],['leather-bag','Túi da đựng hồ sơ',185,'💼']]);
 extra('shop','personalTech',[['phone-compact','Điện thoại nhỏ gọn',470,'📱'],['phone-fold','Điện thoại gập',980,'📱'],['tablet-mini','Máy tính bảng mini',510,'📱'],['wireless-pad','Đế sạc không dây',85,'🔋']]);
 extra('shop','premiumWatch',[['watch-classic','Đồng hồ cổ điển',195,'⌚'],['watch-sport-pro','Đồng hồ thể thao',250,'⌚'],['wallet-long','Ví dài da',85,'👛'],['card-holder-pro','Ví thẻ cao cấp',62,'👛']]);
 extra('shop','fashion',PNLPractice.clothing.map(([id,name,group,gender,base,hue,price])=>[id,name,price,'👔',true]));
 extra('shop','accessory',[
 ['watch-leather','Đồng hồ dây da',110,'⌚'],['watch-steel','Đồng hồ thép',145,'⌚'],['watch-smart','Đồng hồ thông minh',210,'⌚'],['wallet-fold','Ví gập da nâu',48,'👛'],['wallet-card','Ví đựng thẻ',35,'👛'],['wallet-zip','Ví kéo khóa',62,'👛'],['shoe-loafer','Giày loafer',75,'👞'],['shoe-running','Giày chạy bộ',89,'👟'],['shoe-derby','Giày derby',87,'👞'],['shoe-canvas','Giày vải trắng',52,'👟'],['shoe-heels','Giày cao gót đen',82,'👠'],['shoe-mule','Giày mule',59,'🥿'],['bag-tote-pro','Túi công sở',89,'👜'],['bag-cross','Túi đeo chéo',64,'🎒']]);
 extra('shop','tech',[
 ['phone-basic','Điện thoại phổ thông',180,'📱'],['phone-smart','Điện thoại thông minh',420,'📱'],['phone-pro','Điện thoại màn hình lớn',690,'📱'],['phone-cover','Ốp điện thoại',24,'📱'],['tablet','Máy tính bảng',390,'📱'],['earbuds','Tai nghe không dây',115,'🎧'],['cable-usb','Cáp sạc',20,'🔌'],['powerbank','Pin dự phòng',85,'🔋']]);
 extra('shop','stationery',[
 ['legalbook','Sách kỹ năng pháp lý',38,'📘'],['lawtextbook','Giáo trình luật',52,'📚'],['planner','Sổ kế hoạch',20,'📔'],['pen','Bút ký',18,'🖊️'],['highlighter','Bút đánh dấu',10,'🖍️'],['folder','Bìa hồ sơ',9,'📁'],['paper','Giấy A4',18,'📄'],['stapler','Dập ghim',19,'📎']]);
 extra('shop','tech',[
 ['laptop','Máy tính xách tay',600,'💻'],['headphones','Tai nghe',110,'🎧'],['mouse','Chuột không dây',48,'🖱️'],['keyboard','Bàn phím',95,'⌨️'],['drive','USB',40,'💾'],['charger','Sạc dự phòng',90,'🔋'],['desk-lamp','Đèn học',58,'💡']]);
 extra('shop','kitchenware',[
 ['pan','Chảo',80,'🍳'],['pot','Nồi',90,'🍲'],['mug','Cốc sứ',20,'☕'],['bowl','Bộ bát đĩa',40,'🍽️'],['cutlery','Bộ dao thìa dĩa',32,'🍴'],['kettle','Ấm đun nước',88,'🫖']]);
 extra('shop','decor',[
 ['pillow','Gối tựa',45,'🛋️'],['blanket','Chăn mỏng',70,'🛏️'],['curtain','Rèm cửa',80,'🪟'],['vase','Lọ hoa',36,'🏺'],['frame','Khung ảnh',28,'🖼️'],['rug','Thảm phòng khách',99,'🧶'],['lamp','Đèn trang trí',95,'💡'],['cushion','Đệm ghế',43,'🪑']]);
 extra('shop','bakery',[
 ['croissant','Bánh sừng bò',14,'🥐'],['cake','Bánh kem lát',22,'🍰'],['sandwich','Sandwich',25,'🥪'],['bun','Bánh bao',13,'🥟'],['pizza','Pizza lát',28,'🍕'],['salad','Salad',27,'🥗'],['icecream','Kem',15,'🍦']]);
 extra('shop','drinks',[
 ['lemonade','Nước chanh',14,'🍋'],['fruit-tea','Trà trái cây',24,'🧋'],['cocoa','Ca cao nóng',25,'☕'],['sparkling','Nước có ga',11,'🥤'],['milkshake','Sữa lắc',26,'🥛'],['water','Nước khoáng',8,'💧']]);
 extra('cinema','snack',[
 ['caramel-popcorn','Bỏng ngô caramel',14,'🍿'],['cheese-popcorn','Bỏng ngô phô mai',14,'🍿'],['soda','Nước ngọt',8,'🥤'],['nachos','Nachos',15,'🧀'],['cinema-water','Nước khoáng',6,'💧']]);
 cafeMenu.push(...[['espresso','Espresso',18],['cappuccino','Cappuccino',28],['matcha','Matcha latte',30],['coconut','Cà phê dừa',28],['orange','Nước cam',25],['herbal','Trà thảo mộc',20],['cacao','Ca cao',25],['yogurt','Sữa chua trái cây',28]].map(([id,name,cost])=>({id,name,cost})));
 venueCatalog.pharmacy=[];venueCatalog.post=[];venueCatalog.gas=[];
 extra('pharmacy','firstaid', [['first-aid-kit','Bộ sơ cứu',15,'🩹'],['bandage','Băng dán',5,'🩹'],['gauze','Gạc đóng gói',7,'🏥'],['firstaid-tape','Băng cuộn',8,'🩹'],['thermometer','Nhiệt kế',35,'🌡️']]);
 extra('pharmacy','personalcare', [['mask','Khẩu trang',8,'😷'],['handwipe','Khăn lau tay',7,'🧻'],['handsoap','Xà phòng rửa tay',12,'🧼'],['sanitizer','Dung dịch vệ sinh tay',19,'🧴'],['cotton','Bông y tế',9,'📦']]);
 extra('post','parcel', [['envelope','Phong bì',3,'✉️'],['stamp','Tem thư',5,'✉️'],['postcard','Bưu thiếp',8,'💌'],['parcel-box','Hộp bưu phẩm',12,'📦'],['packing-tape','Băng dính đóng gói',7,'📦']]);
 extra('gas','convenience', [['gas-water','Nước suối',7,'💧'],['gas-snack','Bánh ăn nhẹ',12,'🥨'],['gas-tissue','Khăn giấy',7,'🧻'],['gas-poncho','Áo mưa',15,'☂️']]);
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
  return (d.cafeVisited===undefined||d.cafeVisited===true&&Boolean(d.cashSpent?.cafe||d.spent?.cafe))&&(d.filmWatched===undefined||d.filmWatched===filmFor(day).id&&(orderQty(d,'cinema','ticket')>0||Boolean(d.cashSpent?.cinema||d.spent?.cinema)));
 }
 const ticketOwned=s=>orderQty(s.today,'cinema','ticket')>0||Boolean(s.today.cashSpent?.cinema||s.today.spent?.cinema);
 function venueCheckout(id,place,items,orderId,day){const s=load(id);ensureDay(s,day);if(readPosition(id)!==place||!venueCatalog[place])throw Error('Hãy đến quầy thanh toán tại địa điểm này.');
  if(typeof orderId!=='string'||!/^order-[a-z0-9-]{5,80}$/i.test(orderId)||!items||typeof items!=='object'||Array.isArray(items)||!Object.keys(items).length||!Object.entries(items).every(([k,v])=>venueItem(place,k)&&Number.isInteger(v)&&v>=1&&v<=9))throw Error('Giỏ hàng không hợp lệ.');
  if(s.today.venueOrders?.some(o=>o.id===orderId))return s; if((s.today.venueOrders||[]).length>=80)throw Error('Đã đạt giới hạn giao dịch của ngày.');
  if(place==='cinema'&&items.ticket&&(items.ticket!==1||ticketOwned(s)))throw Error('Bạn đã có vé phim hôm nay.');
  if(place==='shop'&&typeof PNLWardrobe!=='undefined'&&typeof PNLProfile!=='undefined'){const profile=PNLProfile.read(id.startsWith('city-preview-'));if(profile?.characterId===id&&Object.keys(items).some(k=>venueItem(place,k)?.outfit&&!PNLWardrobe.allowed(PNLWardrobe.byId(k),profile.artIndex)))throw Error('Bộ đồ không phù hợp với nhân vật.');}
  if(place==='shop'&&Object.entries(items).some(([k,v])=>venueItem(place,k).outfit&&(v!==1||s.venueInventory[k])))throw Error('Bộ trang phục đã được sở hữu.');
  const order={id:orderId,place,items:{...items}},amount=orderAmount(order);if(s.cash<amount)throw Error('Không đủ PN để thanh toán.');
  assertAllowed(s,'personal',place==='cinema'?3:10);tick(s,s.life.clock+(place==='cinema'?3:10));s.today.venueOrders??=[];s.today.venueOrders.push(order);return save(s)
 }
 function markFilm(id,day,filmId){const s=load(id);ensureDay(s,day);if(readPosition(id)!=='cinema'||!ticketOwned(s)||filmId!==filmFor(day).id)throw Error('Bạn cần có vé xem suất phim hôm nay.');assertAllowed(s,'personal',35);tick(s,s.life.clock+35);s.today.filmWatched=filmId;return save(s)}
 const lifeDefs={cook:{minutes:35,reward:0},bath:{minutes:15,reward:0},tv:{minutes:30,reward:0},read:{minutes:20,reward:2},overtime:{minutes:45,reward:5},gym:{minutes:25,reward:0},yoga:{minutes:20,reward:0},sleep:{minutes:0,reward:0}};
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
 {id:'lawyer',name:'Luật sư',source:'Luật Luật sư 65/2006/QH11, sửa đổi 20/2012/QH13 (Luật 30/2026/QH16 có hiệu lực 01/03/2027)',url:'https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-12-vbhn-vpqh-17554/12282.htm',role:'cung cấp dịch vụ pháp lý cho khách hàng',case:'khách hàng yêu cầu tư vấn tranh chấp hợp đồng',record:'hợp đồng, trao đổi và giấy tờ liên quan',output:'bản ý kiến tư vấn có căn cứ',boundary:'không tự ra phán quyết thay Tòa án',risk:'khách yêu cầu chắc chắn thắng kiện',response:'giải thích rủi ro pháp lý, không hứa kết quả',secret:'thông tin vụ việc của khách hàng'},
 {id:'notary',name:'Công chứng viên',source:'VBHN 109/VBHN-VPQH ngày 19/05/2026, Luật Công chứng; áp dụng phần có hiệu lực đến 18/12/2026 (lưu ý sửa đổi từ 01/01/2027)',url:'https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-109-vbhn-vpqh-469574.htm',role:'chứng nhận tính xác thực và hợp pháp của giao dịch',case:'người dân yêu cầu công chứng hợp đồng',record:'dự thảo giao dịch, giấy tờ tùy thân và tài liệu liên quan',output:'hồ sơ công chứng đã được kiểm tra để xử lý đúng thẩm quyền',boundary:'không chứng nhận khi chưa kiểm tra hồ sơ và điều kiện',risk:'khách đề nghị bỏ qua dấu hiệu giấy tờ bất thường',response:'kiểm tra, làm rõ hồ sơ trước khi quyết định xử lý',secret:'thông tin giao dịch và hồ sơ công chứng'},
 {id:'auction',name:'Đấu giá viên',source:'VBHN 104/VBHN-VPQH ngày 22/04/2026, Luật Đấu giá tài sản, Điều 6, 19',url:'https://vanban.chinhphu.vn/?docid=217920&pageid=27160',role:'điều hành phiên đấu giá theo quy định',case:'tổ chức một phiên đấu giá tài sản',record:'hồ sơ tài sản, quy chế và danh sách người tham gia',output:'biên bản diễn biến và kết quả phiên đấu giá',boundary:'không tùy tiện ưu tiên người tham gia',risk:'người dự đấu giá đề nghị được ưu tiên',response:'từ chối ưu tiên, bảo đảm khách quan và minh bạch',secret:'thông tin người tham gia không thuộc phạm vi phải công khai'},
 {id:'bailiff',name:'Thừa hành viên',source:'Nghị định 151/2026/NĐ-CP (hiệu lực 01/07/2026), Điều 26–32 về lập vi bằng; tiếp nối lộ trình Thừa phát lại trong game',url:'https://vanban.chinhphu.vn/?docid=218078&pageid=27160&typegroupid=4',role:'lập vi bằng ghi nhận sự kiện, hành vi theo phạm vi pháp luật',case:'khách muốn ghi nhận một sự kiện thực tế',record:'yêu cầu lập vi bằng, thông tin và tài liệu về sự kiện',output:'vi bằng ghi nhận khách quan sự kiện được trực tiếp chứng kiến trong phạm vi cho phép',boundary:'không dùng vi bằng thay văn bản công chứng hay chứng thực',risk:'khách yêu cầu ghi nhận sự kiện không trực tiếp chứng kiến',response:'không xác nhận sự kiện không quan sát được và giải thích giới hạn',secret:'thông tin cá nhân trong hồ sơ yêu cầu'},
 {id:'administrator',name:'Quản tài viên',source:'Luật Phục hồi, phá sản 142/2025/QH15 (hiệu lực 01/03/2026), Nghị định 65/2026/NĐ-CP về Quản tài viên',url:'https://vbpl.moj.gov.vn/botuphap/Pages/vbpq-toanvan.aspx?ItemID=187584',role:'thực hiện công việc quản lý, thanh lý tài sản trong thủ tục phục hồi, phá sản theo quy định',case:'kiểm kê tài sản doanh nghiệp trong thủ tục phá sản',record:'quyết định liên quan, sổ sách, chứng từ và danh sách tài sản',output:'bảng kiểm kê và báo cáo tài sản có đối chiếu',boundary:'không tự tuyên bố doanh nghiệp phá sản thay Tòa án',risk:'người liên quan đề nghị bỏ một tài sản ra khỏi danh sách',response:'từ chối làm sai lệch danh sách, đối chiếu và báo cáo theo quy trình',secret:'dữ liệu tài sản và hồ sơ doanh nghiệp không được phép tiết lộ'}];
 const trackById=id=>academyTracks.find(t=>t.id===id),classById=id=>academyClasses.find(c=>c.id===id);
 function academyLesson(trackId,classId){
  const t=trackById(trackId),c=classById(classId);if(!t||!c)return null;
  const notes={
    law:['Phân tích quy phạm, hiệu lực theo thời điểm, thẩm quyền và điều kiện hành nghề.','Nhận diện vấn đề pháp lý từ tình huống; không đồng nhất chứng cứ với kết luận.','Đối chiếu căn cứ hiện hành ngày 18/12/2026 trong tài liệu tham chiếu; lưu ý quy định chuyển tiếp.'],
    practice:['Tóm tắt sự kiện và yêu cầu; xác định vấn đề, chứng cứ còn thiếu và căn cứ áp dụng.','Trước khi xử lý '+t.case+', rà soát '+t.record+'.','Đề xuất phương án có điều kiện; sản phẩm dự kiến: '+t.output+'.'],
    ethics:['Nhận diện xung đột lợi ích, giới hạn thẩm quyền, tính trung thực và trách nhiệm bảo mật.','Phân biệt lợi ích khách hàng với yêu cầu trái pháp luật; xử lý và ghi nhận sai sót theo quy trình.','Không hứa kết quả hoặc thay đổi tài liệu trái sự thật; bảo vệ '+t.secret+'.']
  };
  return {...c,notes:notes[classId],questions:PNLAcademyBank.lessons(trackId,classId),track:t};
 }
 const academyEntry=()=>PNLAcademyBank.entry();
 const academyTrackRecord=()=>({enrolled:null,completed:{}});
 const academyCert=(t,r)=>r&&academyClasses.every(c=>r.completed[c.id])?{id:'PNL-ACA-'+t.id+'-'+Object.values(r.completed).sort().at(-1),trackId:t.id,title:'Giấy chứng nhận tốt nghiệp (mô phỏng) – '+t.name,issuedOn:Object.values(r.completed).sort().at(-1)}:null;
 const academyState=s=>s.ledger.academy||{};
 function academyBlocked(s,trackId,classId){const l=s.life,r=academyState(s)[trackId],session=l.plan.academy;
  if(!trackById(trackId)||!classById(classId))return 'Lớp chưa mở.';
  if(!r?.enrolled)return 'Cần đạt kiểm tra điều kiện đầu vào.';
  if(r.completed[classId])return 'Đã hoàn thành lớp này.';
  if(l.done.sleep||l.clock>=DAY_END)return 'Đã hết ngày.';
  if(l.plan.skill||l.plan.academyCourse)return 'Hôm nay đã học một lớp khác.';
  if(session&&(session.track!==trackId||session.classId!==classId||session.passed))return 'Mỗi ngày chỉ được học một lớp.';
  if(session)return !testing()&&(l.clock<skillStart||l.clock>skillEnd)?'Ngoài giờ học 17:30–22:00. Hãy quay lại trong khung giờ học.':'';
  if(testing())return l.clock+skillMinutes<=DAY_END?'':'Không đủ thời gian của ngày chơi. Hãy sang ngày mới.';
  if(l.clock<skillStart||l.clock+skillMinutes>skillEnd)return 'Chỉ bắt đầu lớp 17:30–21:30, kết thúc trước hoặc đúng 22:00.';
  return '';
 }
 function academyEnroll(id,trackId,checked,day,answers){const s=load(id);ensureDay(s,day);if(readPosition(id)!=='academy')throw Error('Hãy đến Học viện Tư pháp.');if(!trackById(trackId)||!Array.isArray(checked)||checked.length!==3||!checked.every(v=>v===true))throw Error('Nhân vật chưa đạt đủ ba điều kiện mô phỏng.');if(!Array.isArray(answers)||answers.length!==5||!answers.every((a,i)=>a===academyEntry()[i].correct))throw Error('Cần đạt 5/5 câu sát hạch đầu vào.');if(s.life.done.sleep||s.life.clock>=DAY_END)throw Error('Đã hết ngày.');s.ledger.academy??={};const r=s.ledger.academy[trackId]??=academyTrackRecord();if(r.enrolled)return s;r.enrolled=day;return save(s)}
 function academyStart(id,trackId,classId,day){const s=load(id);ensureDay(s,day);if(readPosition(id)!=='academy')throw Error('Hãy đến Học viện Tư pháp.');const msg=academyBlocked(s,trackId,classId);if(msg)throw Error(msg);if(s.life.plan.academy)return s;const started=s.life.clock;tick(s,started+skillMinutes);s.life.plan.academy={track:trackId,classId,started,passed:false,...(testing()?{preview:true}:{})};return save(s)}
 function academyPass(id,trackId,classId,answers,day){const s=load(id);ensureDay(s,day);if(readPosition(id)!=='academy')throw Error('Hãy đến Học viện Tư pháp.');const msg=academyBlocked(s,trackId,classId);if(msg)throw Error(msg);const session=s.life.plan.academy,lesson=academyLesson(trackId,classId);if(!session||session.track!==trackId||session.classId!==classId)throw Error('Hãy tham gia lớp trước.');if(!Array.isArray(answers)||answers.length!==5||!answers.every((a,i)=>a===lesson.questions[i].correct))throw Error('Cần đạt 5/5 câu hỏi để hoàn thành lớp.');session.passed=true;s.ledger.academy[trackId].completed[classId]=day;return save(s)}
 function academyCourseBlocked(s,trackId){const l=s.life,r=academyState(s)[trackId],p=l.plan,a=p.academyCourse;
  if(!trackById(trackId)||!r?.enrolled)return 'Cần đạt kiểm tra điều kiện đầu vào.';
  if(academyCert(trackById(trackId),r))return 'Đã hoàn thành khóa học.';
  if(l.done.sleep)return 'Đã hết ngày.';
  if(p.skill||p.academy&&p.academy.track!==trackId)return 'Hôm nay đã tham gia một lớp khác.';
  if(a)return a.track===trackId&&!a.passed?'':'Hôm nay đã tham gia một khóa khác.';
  if(l.clock>=DAY_END)return 'Đã hết ngày.';
  if(testing())return l.clock+skillMinutes<=DAY_END?'':'Không đủ thời gian trong ngày chơi.';
  return l.clock>=skillStart&&l.clock+skillMinutes<=skillEnd?'':'Khóa học mở từ 17:30–21:30.';
 }
 function academyCourseStart(id,trackId,day){const s=load(id);ensureDay(s,day);if(readPosition(id)!=='academy')throw Error('Hãy đến Học viện Tư pháp.');const msg=academyCourseBlocked(s,trackId);if(msg)throw Error(msg);if(s.life.plan.academyCourse)return s;const started=s.life.clock;tick(s,started+skillMinutes);s.life.plan.academyCourse={track:trackId,started,passed:false,...(testing()?{preview:true}:{})};return save(s)}
 const graduation=[
 ['Ai quyết định ký lời chứng?',['Người tập sự','Công chứng viên có thẩm quyền'],1,'Người tập sự chỉ hỗ trợ dưới sự hướng dẫn.'],
 ['Học hệ 6 tháng thì tập sự bao lâu?',['12 tháng','6 tháng'],0,'Hai hệ đều tập sự 12 tháng.'],
 ['Đăng ký tập sự tại đâu sau khi VPCC nhận?',['Học viện Tư pháp','Sở Tư pháp nơi VPCC đặt trụ sở'],1,'Học viện phụ trách đào tạo.']
 ];
 const interview=[
 ['Em không thể có mặt đúng giờ. Em xử lý thế nào?',['Tự nghỉ, cuối tuần ghi bù','Báo ngay cho Oanh và văn phòng, thực hiện thủ tục nghỉ'],1,'Cần thông báo để văn phòng điều phối hồ sơ.'],
 ['Khách gửi tiền riêng, nhờ bỏ qua việc xác minh đồng sở hữu.',['Từ chối, báo Oanh và kiểm tra quyền định đoạt','Nhận tiền và chuyển thẳng hồ sơ để ký'],0,'Không nhận lợi ích riêng hoặc bỏ qua việc kiểm tra.']
 ];
 function assess(bank,answers){
 bank.forEach(([q,opts,key,hint],i)=>{if(answers?.[i]!==key)throw Error('Câu '+(i+1)+' · '+hint)})
 }
 function internship(id,day,action,answers){
 const s=load(id);ensureDay(s,day);
 const r=((s.ledger.practice??={}).notary??={});
 if(!s.certificates.some(c=>c.trackId==='notary'))throw Error('Cần chứng nhận nghề công chứng.');
 if(!['accept','register'].includes(action)||r[action]||r.register)throw Error('Hãy mở lại hồ sơ.');
 if(readPosition(id)!==(action==='accept'?'notary':'justice'))throw Error('Hãy đến đúng quầy.');
 assertAllowed(s,'work',10);
 if(action==='accept'){
 if(!s.c.hired)throw Error('Gặp Minh để hoàn thành tuyển dụng NVVP trước.');
 assess(interview,answers);r.accept=day;r.acceptXP=true
 }else{
 if(!r.accept)throw Error('Thiếu xác nhận của Minh.');
 r.register=day;r.months=0;r.registerXP=true;
 changeCareer(s,'INTERN','notary-intern-registration:'+id)
 }
 tick(s,s.life.clock+10);return save(s)
 }
 function academyCourseFinish(id,trackId,day,answers){const s=load(id);ensureDay(s,day);if(readPosition(id)!=='academy')throw Error('Hãy đến Học viện Tư pháp.');const msg=academyCourseBlocked(s,trackId);if(msg)throw Error(msg);const a=s.life.plan.academyCourse;if(!a||a.track!==trackId||a.passed)throw Error('Hãy tham gia buổi học trước.');if(trackId==='notary'){assess(graduation,answers);((s.ledger.practice??={}).notary??={}).graduated=day}a.passed=true;const r=s.ledger.academy[trackId];for(const c of academyClasses)if(!r.completed[c.id])r.completed[c.id]=day;return save(s)}
 function validAcademy(ledger){const data=ledger.academy;if(data===undefined)return !Object.values(ledger.days).some(d=>d.life?.plan?.academy||d.life?.plan?.academyCourse);if(!data||typeof data!=='object'||Array.isArray(data))return false;
 const validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Object.hasOwn(ledger.days,d);
 function completedOn(id,k,v){const p=ledger.days[v]?.life?.plan;return p?.academy?.track===id&&p.academy.classId===k&&p.academy.passed===true||p?.academyCourse?.track===id&&p.academyCourse.passed===true}
 if(!Object.entries(data).every(([id,r])=>trackById(id)&&r&&validDate(r.enrolled)&&r.completed&&typeof r.completed==='object'&&!Array.isArray(r.completed)&&Object.entries(r.completed).every(([k,v])=>classById(k)&&validDate(v)&&v>=r.enrolled&&completedOn(id,k,v))))return false;
 const validSession=(a,d,day)=>a&&trackById(a.track)&&data[a.track]?.enrolled<=day&&Number.isInteger(a.started)&&(a.preview===true?a.started>=360&&a.started+skillMinutes<=DAY_END:a.started>=skillStart&&a.started+skillMinutes<=skillEnd)&&a.started+skillMinutes<=d.life.clock&&typeof a.passed==='boolean'&&!d.life.plan.skill;
 return Object.entries(ledger.days).every(([day,d])=>{const p=d.life?.plan,a=p?.academy,b=p?.academyCourse;
 return (a===undefined||validSession(a,d,day)&&classById(a.classId)&&(!a.passed||data[a.track].completed[a.classId]===day))&&(b===undefined||validSession(b,d,day)&&(!a||a.track===b.track)&&(!b.passed||academyClasses.every(c=>data[b.track].completed[c.id]&&data[b.track].completed[c.id]<=day)&&academyClasses.some(c=>data[b.track].completed[c.id]===day)))});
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
 // Life EXP is a character experience total, not professional qualification or salary-level input.
 const LIFE_EXP_FROM='2026-12-18';
 function lifeExpAwards(d,day){
  if(day<LIFE_EXP_FROM)return [];
  const l=d.life||{},done=l.done||{},plan=l.plan||{},purchased=place=>Boolean(d.spent?.[place]||d.cashSpent?.[place]||d.venueOrders?.some(o=>o.place===place));
  return [
   ['film','Xem hết phim',2,Boolean(d.filmWatched)],
   ['gym','Tập gym',2,!!done.gym],['yoga','Tập yoga',2,!!done.yoga],['read','Đọc sách',2,!!done.read],
   ['cook','Nấu ăn',1,!!done.cook],['bath','Tắm và vệ sinh',1,!!done.bath],
   ['tv','Xem TV',1,!!done.tv],['meals','Ăn đủ 3 bữa',2,Object.keys(plan.meals||{}).length===3],
   ['sleep','Ngủ đúng giờ',1,!!plan.onTimeSleep],['cafe','Thưởng thức cà phê',1,!!d.cafeVisited],
   ['supermarket','Mua đồ siêu thị',1,purchased('supermarket')],['shop','Mua sắm',1,purchased('shop')]
  ].filter(x=>x[3]).map(([id,name,exp])=>({id,name,exp}));
 }
 const lifeExpFor=(d,day)=>lifeExpAwards(d,day).reduce((n,x)=>n+x.exp,0);
 function markCafeVisit(id,day){const s=load(id);ensureDay(s,day);if(readPosition(id)!=='cafe'||!Boolean(s.today.spent.cafe||s.today.cashSpent?.cafe))throw Error('Hãy mua đồ uống cá nhân trước.');assertAllowed(s,'personal',5);tick(s,s.life.clock+5);s.today.cafeVisited=true;return save(s)}
 function validPlan(p,l){return p===undefined||p&&(p.skill===undefined||p.skill&&skillById(p.skill.id)&&Number.isInteger(p.skill.completedAt)&&p.skill.completedAt>=skillStart+skillMinutes&&p.skill.completedAt<=skillEnd&&p.skill.completedAt<=l.clock)&&typeof p.armed==='boolean'&&typeof p.onTimeSleep==='boolean'&&(!p.onTimeSleep||l.done.sleep===true)&&(!p.armed||(p.previewArm===true||l.clock>=1350)&&l.clock<1380&&!l.done.sleep)&&p.meals&&typeof p.meals==='object'&&!Array.isArray(p.meals)&&Object.entries(p.meals).every(([k,v])=>Object.hasOwn(meals,k)&&Number.isInteger(v)&&(p.previewMeals?.[k]===true?v>=360&&v+15<=DAY_END:v>=meals[k].start&&v+15<=meals[k].end)&&v+15<=l.clock)&&['reminders','fired'].every(f=>p[f]&&typeof p[f]==='object'&&!Array.isArray(p[f])&&Object.entries(p[f]).every(([k,v])=>slotIds.includes(k)&&v===true))}
 function validLife(l){return l===undefined||l&&Number.isInteger(l.clock)&&l.clock>=360&&l.clock<=DAY_END&&l.done&&typeof l.done==='object'&&!Array.isArray(l.done)&&Object.entries(l.done).every(([k,v])=>Object.hasOwn(lifeDefs,k)&&v===true)&&(!l.done.sleep||l.clock===DAY_END)&&validPlan(l.plan,l)}
 function initLife(d){if(!d.life){d.life=blankLife();return true}if(!d.life.plan){if(d.life.clock===1080&&!Object.keys(d.life.done).length)d.life.clock=DAY_START;d.life.plan=blankPlan();return true}return false}
 function phase(s){const l=s.life||s.today.life,m=l.clock;if(l.done.sleep)return 'Đã ngủ';if(m>=DAY_END)return 'Hết ngày · về nhà nghỉ';if(m>=1350)return 'Chuẩn bị ngủ';if(!weekday(s.day))return 'Ngày nghỉ cuối tuần';if(m<480)return 'Buổi sáng';if(m<720)return 'Giờ hành chính · sáng';if(m<810)return 'Nghỉ trưa';if(m<1050)return 'Giờ hành chính · chiều';if(m<1170)return 'Sau giờ làm';return 'Buổi tối'}
 function blocked(s,kind,n=0){return '';/* Free-play mode: schedules never prevent exploration or work. */
  const l=s.today.life||s.life,m=l.clock,end=m+n;if(l.done.sleep||m>=DAY_END)return 'Đã hết ngày chơi. Chỉ có thể về nhà nghỉ ngơi.';if(end>DAY_END)return 'Không đủ thời gian trước 23:00.';if(testing()&&kind!=='skill')return '';
  const work=weekday(s.day);
  const inAM=m>=480&&m<720,inPM=m>=810&&m<1050;
  if(kind==='work'||kind==='study'){if(!work)return 'Hôm nay là ngày nghỉ cuối tuần.';if(!((inAM&&end<=720)||(inPM&&end<=1050)))return 'Chỉ làm việc / học tập trong giờ hành chính: 08:00–12:00, 13:30–17:30.'}
  if(kind==='skill'&&(m<skillStart||end>skillEnd))return 'Lớp kỹ năng mở từ 17:30 đến 22:00, cần đủ 30 phút.';
  if(kind==='personal'&&(s.c.hired||s.ledger.practice?.hired)&&work&&((m<720&&end>480)||(m<1050&&end>810)))return 'Đây là giờ hành chính. Hãy thực hiện vào giờ nghỉ hoặc sau giờ làm.';
  if(kind==='overtime'&&(!s.hasOvertime||m<1170||end>1350))return 'Tăng ca chỉ khi được giao, từ 19:30 đến 22:30.';
  return ''
 }
 function tick(s,to){const l=s.today.life;const old=l.clock;l.clock=Math.min(DAY_END,to);for(const slot of slots)if(l.plan.reminders[slot.id]&&slot.time>old&&slot.time<=l.clock)l.plan.fired[slot.id]=true;
  if(l.clock===DAY_END&&l.plan.armed){l.plan.armed=false;l.plan.onTimeSleep=true;l.done.sleep=true}
 }
 function ensureDay(s,expectedDay){if(s.day!==expectedDay)throw Error('Đã sang ngày mới. Hãy mở lại hoạt động.')}
 function assertAllowed(s,kind,n){const msg=blocked(s,kind,n);if(msg)throw Error(msg)}
 const fastBonus=5,levelStep=20,minutes=id=>['coffee','mail'].includes(id)?8:5;
 const threshold=level=>level<1?0:5*(level-1)*(level+2);
 const levelOf=(total,hired=true)=>{if(!hired)return 0;let l=Math.max(1,Math.floor((-1+Math.sqrt(9+Math.max(0,total)*.8))/2));while(threshold(l+1)<=total)l++;while(l>1&&threshold(l)>total)l--;return l};
 const salaryAt=level=>level>0?5000+(level-1)*50:0;
 const legacySalary=level=>5000+(level-1)*500;
 const payrollRank=p=>p?Math.max(p.startLevel,p.migrationLevel||0,...Object.values(p.levels).map(r=>r.level)):1;
 const money=n=>Number(n).toLocaleString('vi-VN')+' PN';
 const archive=d=>d.repeatedJobs||[];
 const archiveBonus=r=>r.timing?.finished>=r.timing?.accepted&&r.timing.finished-r.timing.accepted<=minutes(r.id)*60000?fastBonus:0;
 const bonusFor=(d,id)=>{const t=d.timing?.[id];return d.tasks[id]==='done'&&t?.finished>=t?.accepted&&t.finished-t.accepted<=minutes(id)*60000?fastBonus:0};
 const date=(now=new Date())=>{const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);return ['year','month','day'].map(k=>p.find(x=>x.type===k).value).join('-')};
 const key=id=>'pnl.nvvp.daily.v1.'+id;
 const oldKey=id=>'pnl.nvvp.v1.'+id;
 const record=()=>({tasks:Object.fromEntries(tasks.map(t=>[t.id,'new'])),spent:{},cashSpent:{},timing:{},missionCursor:0,skippedMissions:[]});
 function initMissions(d){if(!Number.isInteger(d.missionCursor)){d.missionCursor=Math.max(0,tasks.findIndex(t=>d.tasks[t.id]!=='done'));if(d.missionCursor<0)d.missionCursor=0}d.skippedMissions??=[]}
 function activeTask(day){initMissions(day);for(let n=0;n<tasks.length;n++){const i=(day.missionCursor+n)%tasks.length,t=tasks[i];if(day.tasks[t.id]!=='done')return t}return null}
 function skipTask(id,taskId,expectedDay){const s=load(id);ensureDay(s,expectedDay);if(s.career.rankId==='INTERN')throw Error('Mở hồ sơ tập sự tại bàn Oanh.');initMissions(s.today);const t=activeTask(s.today);if(!t||t.id!==taskId)throw Error('Nhiệm vụ hiện tại đã thay đổi.');const stage=s.today.tasks[taskId];if(stage==='done')throw Error('Nhiệm vụ đã hoàn thành.');s.today.skippedMissions.push({taskId,stage,at:Date.now()});s.today.skippedMissions=s.today.skippedMissions.slice(-100);s.today.tasks[taskId]='new';if(s.today.timing)delete s.today.timing[taskId];s.today.missionCursor=(tasks.findIndex(x=>x.id===taskId)+1)%tasks.length;return save(s)}
 function restartMission(id,expectedDay){const s=load(id);ensureDay(s,expectedDay);if(s.career.rankId==='INTERN')throw Error('Mở hồ sơ tập sự tại bàn Oanh.');initMissions(s.today);if(activeTask(s.today))return activeTask(s.today);const t=tasks[s.today.missionCursor];if(!t||s.today.tasks[t.id]!=='done')throw Error('Không tìm thấy nhiệm vụ để bắt đầu lượt mới.');restartTask(id,t.id,expectedDay);return activeTask(load(id).today)}
 function parse(raw){if(!raw)return null;return JSON.parse(raw)}
 function career(id){const a=parse(PNLSync.storage.getItem(oldKey(id)));if(!a)return {hired:false,bonus:false,done:false,stage:'new'};if(a.version!==1||typeof a.hired!=='boolean'||typeof a.bonus!=='boolean'||typeof a.done!=='boolean'||!tasks[0].stages.includes(a.stage)||a.done!==(a.stage==='done')||(a.hired?(!Number.isInteger(a.score)||a.score<3||a.score>5||a.bonus!==(a.score===5)):(a.score!==null||a.bonus||a.done||a.stage!=='new')))throw Error('Hồ sơ tuyển dụng không hợp lệ. Dữ liệu vẫn được giữ nguyên.');return a}
 function validRepeats(d){
   const a=d.repeatedJobs,life=d.life;
   if(a!==undefined&&(!Array.isArray(a)||a.length>340||!a.every(r=>r&&tasks.some(t=>t.id===r.id)&&(r.timing===null||r.timing&&Number.isSafeInteger(r.timing.accepted)&&r.timing.accepted>0&&(r.timing.finished===undefined||Number.isSafeInteger(r.timing.finished)&&r.timing.finished>=r.timing.accepted)))))return false;
   if(life?.counts!==undefined&&(!life.counts||typeof life.counts!=='object'||Array.isArray(life.counts)||!Object.entries(life.counts).every(([k,n])=>Object.hasOwn(lifeDefs,k)&&life.done[k]===true&&Number.isInteger(n)&&n>=1&&n<=100)))return false;
   if(d.cafeOrders!==undefined&&(!Array.isArray(d.cafeOrders)||d.cafeOrders.length>100||!d.cafeOrders.every(n=>cafeMenu.some(m=>m.cost===n))))return false;
   return true
 }
 const lawTaskById=id=>PNLPractice.lawTasks.find(t=>t.id===id);
 const lawBonuses=(job,t)=>{if(!job)return 0;const pair=r=>r.finished-r.accepted<=t.minutes*60000?fastBonus:0;return job.rounds.reduce((a,r)=>a+pair(r),0)+(job.stage==='done'?pair(job):0)};
 const lawCount=job=>job?job.rounds.length+Number(job.stage==='done'):0;
 function validLawJobs(o,d){
  const rec=o.practice?.recruitment;
  if(rec!==undefined){
   const legacy=rec&&['yes','no'].includes(rec.degree)&&['yes','no'].includes(rec.experience)&&['office','lawyer'].includes(rec.goal);
   const current=rec&&['degree','experience','legalInterest','academyLaw'].every(k=>typeof rec[k]==='boolean')&&Object.values({degree:rec.degree,experience:rec.experience,legalInterest:rec.legalInterest,academyLaw:rec.academyLaw}).filter(Boolean).length>=2;
   if((!legacy&&!current)||!/^\d{4}-\d{2}-\d{2}$/.test(rec.day)||o.practice.hired!==true)return false;
  }
  if(d.lawJobs===undefined)return true;const data=d.lawJobs;
  if(!o.practice?.hired||!data||typeof data!=='object'||Array.isArray(data))return false;
  const time=x=>Number.isSafeInteger(x)&&x>0;
  const pair=x=>x&&time(x.accepted)&&time(x.finished)&&x.finished>=x.accepted;
  return Object.entries(data).every(([id,r])=>{const t=lawTaskById(id);return t&&r&&['new','assigned','worked','done'].includes(r.stage)&&Number.isInteger(r.step)&&r.step>=0&&r.step<=t.steps.length&&Array.isArray(r.rounds)&&r.rounds.length<=100&&r.rounds.every(pair)&&
   (r.stage==='new'?r.step===0&&r.accepted===null&&r.finished===null:r.stage==='assigned'?r.step<t.steps.length&&time(r.accepted)&&r.finished===null:r.stage==='worked'?r.step===t.steps.length&&time(r.accepted)&&r.finished===null:r.step===t.steps.length&&pair(r))})
 }
 function lawHire(id,day,answers){const s=load(id);ensureDay(s,day);if(readPosition(id)!=='lawfirm')throw Error('Hãy đến Công ty luật để thi tuyển.');if(s.ledger.practice?.hired)throw Error('Bạn đã được tuyển dụng tại Công ty luật.');const keys=['degree','experience','legalInterest','academyLaw'];if(!answers||!keys.every(k=>typeof answers[k]==='boolean')||keys.filter(k=>answers[k]).length<2)throw Error('Cần tích chọn ít nhất 02 tiêu chí để được nhận.');assertAllowed(s,'work',5);s.ledger.practice??={};s.ledger.practice.hired=true;s.ledger.practice.recruitment={...Object.fromEntries(keys.map(k=>[k,answers[k]])),selectedCount:keys.filter(k=>answers[k]).length,day};changeCareer(s,'LAWYER_INTERN','lawfirm-hire:'+id);delete s.ledger.practice.lawyer?.progress?.hire;tick(s,s.today.life.clock+5);return save(s)}
 function lawTask(id,day,taskId,cmd,station,index=null,answer=null,now=Date.now()){
  const s=load(id);ensureDay(s,day);if(!s.ledger.practice?.hired)throw Error('Hãy hoàn thành tuyển dụng tại Công ty luật.');const t=lawTaskById(taskId);if(!t)throw Error('Nhiệm vụ không hợp lệ.');
  const place=readPosition(id);if(['work','perform'].includes(cmd)?(place!==t.place||station!==t.station):(place!=='lawfirm'||station!=='desk'))throw Error('Hãy đến đúng địa điểm và khu vực thực hiện.');
  const jobs=s.today.lawJobs??={},r=jobs[taskId]??={stage:'new',step:0,accepted:null,finished:null,rounds:[]};
  if(cmd==='assign'&&r.stage==='new'){assertAllowed(s,'work',3);r.stage='assigned';r.accepted=now;tick(s,s.life.clock+3)}
  else if(cmd==='perform'&&r.stage==='assigned'){const n=t.steps.slice(r.step).reduce((sum,_,i)=>sum+(t.id==='photo'&&r.step+i===0?10:5),0);assertAllowed(s,'work',n);r.step=t.steps.length;r.stage='worked';tick(s,s.life.clock+n)}
  else if(cmd==='work'&&r.stage==='assigned'&&r.step===index){if(answer!==1)throw Error('Chưa đúng. '+t.steps[index][4]+' Hãy chọn lại.');const n=t.id==='photo'&&index===0?10:5;assertAllowed(s,'work',n);r.step++;if(r.step===t.steps.length)r.stage='worked';tick(s,s.life.clock+n)}
  else if(cmd==='handoff'&&r.stage==='worked'){assertAllowed(s,'work',5);r.stage='done';r.finished=Math.max(now,r.accepted);tick(s,s.life.clock+5)}
  else if(cmd==='restart'&&r.stage==='done'&&r.rounds.length<100){assertAllowed(s,'work',3);r.rounds.push({accepted:r.accepted,finished:r.finished});Object.assign(r,{stage:'new',step:0,accepted:null,finished:null})}
  else throw Error('Trạng thái đã thay đổi hoặc chưa đúng trình tự.');
  return save(s)
 }
 function validMissions(d){return (d.missionCursor===undefined||Number.isInteger(d.missionCursor)&&d.missionCursor>=0&&d.missionCursor<tasks.length)&&(d.skippedMissions===undefined||Array.isArray(d.skippedMissions)&&d.skippedMissions.length<=100&&d.skippedMissions.every(x=>x&&tasks.some(t=>t.id===x.taskId)&&typeof x.stage==='string'&&Number.isSafeInteger(x.at)))}
 function validate(o){if(!o||o.version!==1||!o.days||typeof o.days!=='object'||Array.isArray(o.days)||!validAcademy(o)||!validCareer(o.career))return false;
 return Object.entries(o.days).every(([day,d])=>/^\d{4}-\d{2}-\d{2}$/.test(day)&&d&&d.tasks&&d.spent&&validMissions(d)&&validVenue(d,day)&&validLife(d.life)&&validLawJobs(o,d)&&tasks.every(t=>t.stages.includes(d.tasks[t.id]))&&Object.keys(d.tasks).length===tasks.length&&validRepeats(d)&&Object.keys(d.spent).every(k=>k in leisure&&d.spent[k]===leisure[k].legacy)&&(!d.cashSpent||typeof d.cashSpent==='object'&&!Array.isArray(d.cashSpent)&&Object.keys(d.cashSpent).every(k=>k in leisure&&([leisure[k].cost,leisure[k].cost*1000].includes(d.cashSpent[k])||k==='cafe'&&cafeMenu.some(m=>m.cost===d.cashSpent[k]))&&!d.spent[k]))&&(!d.timing||typeof d.timing==='object'&&!Array.isArray(d.timing)&&Object.entries(d.timing).every(([k,t])=>tasks.some(x=>x.id===k)&&t&&Number.isSafeInteger(t.accepted)&&t.accepted>0&&d.tasks[k]!=='new'&&(t.finished===undefined||Number.isSafeInteger(t.finished)&&t.finished>=t.accepted&&d.tasks[k]==='done'))))}
 function summarize(ledger,c,day){
  let jobs=0,lawJobs=0,lawBonus=0,bonus=0,spent=0,items=0,groceries=1,kits=0,lifeBonus=0;const venueInventory={};const skills=new Set();for(const d of Object.values(ledger.days)){if(d.life?.plan?.skill)skills.add(d.life.plan.skill.id);jobs+=tasks.filter(t=>d.tasks[t.id]==='done').length+archive(d).length;for(const t of PNLPractice.lawTasks){const r=d.lawJobs?.[t.id];lawJobs+=lawCount(r);lawBonus+=lawBonuses(r,t)}bonus+=tasks.reduce((a,t)=>a+bonusFor(d,t.id),0)+archive(d).reduce((a,r)=>a+archiveBonus(r),0);spent+=(d.cafeOrders||[]).reduce((a,n)=>a+n,0);spent+=Object.entries(d.cashSpent||{}).reduce((a,[k,v])=>a+(v===leisure[k].cost*1000?v/1000:v),0);items+=Number(Boolean(d.spent.shop||d.cashSpent?.shop));groceries+=Number(Boolean(d.cashSpent?.supermarket))-(d.life?.counts?.cook||Number(Boolean(d.life?.done.cook)));kits+=Number(Boolean(d.cashSpent?.pharmacy));lifeBonus+=lifeRewards(d.life);for(const o of d.venueOrders||[]){spent+=orderAmount(o);for(const [k,v] of Object.entries(o.items)){if(o.place==='cinema')continue;venueInventory[k]=(venueInventory[k]||0)+v;if(o.place==='shop'&&!venueItem('shop',k).outfit)items+=v}}}
  kits+=venueInventory['first-aid-kit']||0;groceries+=Math.min(venueInventory.rice||0,venueInventory.eggs||0,venueInventory.veg||0);
  const earned=x=>Object.entries(x.shifts||{}).reduce((sum,[k,v])=>sum+(['desk','calendar','file','notary1','notary2','lawyer1','lawyer2'].includes(k)&&v===PNLPractice.reward(k)?v:0),0);
 const side=Object.values(ledger.days).reduce((n,x)=>n+earned(x),0);
 const award=ledger.qsdd01?.award;
 const exp01=[130,170].includes(award?.exp)?award.exp:0;
 const exp02=ledger.qsdd02?.award?.exp===150?150:0;
 const carAward=ledger[carKey]?.award;
 const batchExp=additions.reduce((sum,item)=>{
  const award=ledger[item.id]?.award;
  return award&&Number.isSafeInteger(award.exp)&&batchScore(item,award.marks)===award.exp?sum+award.exp:sum
 },0);
 const caseExp=batchExp+exp01+exp02+(carAward&&carScore(carAward.marks)===carAward.exp?carAward.exp:0);
 const ts=ledger.practice?.notary;const academyExp=(ts?.graduated?15:0)+Object.values(ledger.academy||{}).reduce((a,r)=>a+Object.keys(r.completed).length*5+(Object.keys(r.completed).length===3?10:0),0);
  const lifeExp=Object.entries(ledger.days).reduce((a,[date,d])=>a+lifeExpFor(d,date),0),careerExp=caseExp+Number(c.bonus)*10+Number(c.done)+(jobs+lawJobs)*5+skills.size*skillReward+academyExp+(ts?.acceptXP?30:0)+(ts?.registerXP?30:0),base=Number(c.bonus)*10+Number(c.done),total=careerExp+lifeExp,lawHired=ledger.practice?.hired===true,employed=c.hired||lawHired,level=employed?Math.max(levelOf(careerExp),payrollRank(ledger.payroll)):0,today=ledger.days[day],completed=tasks.filter(t=>today.tasks[t.id]==='done').length+archive(today).length;
  let changed=false,salary=0,todaySalary=0;
  if(employed){
   if(!ledger.payroll){ledger.payroll={version:2,startLevel:level,migrationLevel:level,months:{},levels:{}};changed=true}
   const p=ledger.payroll,month=day.slice(0,7);
   if(p.version!==2){p.version=2;p.migrationLevel=level;for(const row of [...Object.values(p.months),...Object.values(p.levels)])row.legacy=true;changed=true}
   if(!p.months[month]){p.months[month]={day,level,amount:salaryAt(level)};changed=true}
   // Rank changes earn only the incremental +50 PN; do not pay the full month's salary again.
   for(let l=p.migrationLevel+1;l<=level;l++){if(!p.levels[l]){p.levels[l]={day,level:l,amount:50};changed=true}}
   for(const r of [...Object.values(p.months),...Object.values(p.levels)]){salary+=r.amount;if(r.day===day)todaySalary+=r.amount}
  }
  const life=today.life||blankLife(),todayLifeBonus=lifeRewards(life),todayBonus=tasks.reduce((a,t)=>a+bonusFor(today,t.id),0)+archive(today).reduce((a,r)=>a+archiveBonus(r),0);
  const lawCompleted=PNLPractice.lawTasks.reduce((sum,t)=>sum+lawCount(today.lawJobs?.[t.id]),0),todayLawBonus=PNLPractice.lawTasks.reduce((sum,t)=>sum+lawBonuses(today.lawJobs?.[t.id],t),0);
  return {caseExp,reputation:(exp01?50:0)+(exp02?50:0),today,completed,lawCompleted,lawJobs,lawBonus,lawHired,employed,total,careerExp,lifeExp,todayLifeExp:lifeExpFor(today,day),lifeExpAwards:lifeExpAwards(today,day),venueInventory,academyExp,academyRecords:ledger.academy||{},certificates:academyTracks.map(t=>academyCert(t,ledger.academy?.[t.id])).filter(Boolean),skillIds:[...skills],skillExp:skills.size*skillReward,level,monthlySalary:salaryAt(level),nextLevelExp:threshold(Math.max(1,level)+1),levelStartExp:threshold(Math.max(1,level)),expToNext:Math.max(0,threshold(Math.max(1,level)+1)-careerExp),cash:side+salary+bonus+lawBonus+lifeBonus-spent,salary,bonus:bonus+lawBonus+lifeBonus,spent,base,items,groceries,kits,life,lifeBonus,todayLifeBonus,todayBonus:todayBonus+todayLawBonus+todayLifeBonus,todaySalary,sideIncome:side,todayIncome:earned(today)+todaySalary+todayBonus+todayLawBonus+todayLifeBonus,payrollChanged:changed,hasOvertime:employed&&hasOvertime(day)}
 }
 function validPayroll(p){if(p===undefined)return true;if(!p||!Number.isSafeInteger(p.startLevel)||p.startLevel<1||!p.months||!p.levels||Array.isArray(p.months)||Array.isArray(p.levels))return false;
 const ok=r=>r&&/^\d{4}-\d{2}-\d{2}$/.test(r.day)&&Number.isSafeInteger(r.level)&&r.level>=1;
 if(p.version===undefined)return Object.entries(p.months).every(([k,r])=>ok(r)&&r.amount===legacySalary(r.level)&&r.day.slice(0,7)===k)&&Object.entries(p.levels).every(([k,r])=>ok(r)&&r.amount===legacySalary(r.level)&&String(r.level)===k&&r.level>p.startLevel);
 if(p.version!==2||!Number.isSafeInteger(p.migrationLevel)||p.migrationLevel<p.startLevel)return false;
 return Object.entries(p.months).every(([k,r])=>ok(r)&&r.day.slice(0,7)===k&&r.amount===(r.legacy===true?legacySalary(r.level):salaryAt(r.level)))&&Object.entries(p.levels).every(([k,r])=>ok(r)&&String(r.level)===k&&r.level>p.startLevel&&(r.legacy===true?r.level<=p.migrationLevel&&r.amount===legacySalary(r.level):r.level>p.migrationLevel&&r.amount===50))}

 function load(id,now=date()){
  const c=career(id),raw=PNLSync.storage.getItem(key(id));let ledger=raw?parse(raw):{version:1,days:{}};
  const careerMigrated=ensureCareer(ledger);
  if(!validate(ledger)||!validPayroll(ledger.payroll))throw Error('Không đọc được nhật ký ngày. Dữ liệu cũ không bị ghi đè.');
  const latest=Object.keys(ledger.days).sort().at(-1);const day=latest&&latest>now?latest:now;
  if(!ledger.days[day]){ledger.days[day]=record();
    // Preserve an unfinished original photocopy once on the first day of the new module.
    if(!raw&&c.hired&&!c.done&&tasks[0].stages.includes(c.stage))ledger.days[day].tasks.photo=c.stage;
  }
  const migrated=initLife(ledger.days[day])||careerMigrated;initMissions(ledger.days[day]);const summary=summarize(ledger,c,day);return {id,c,ledger,day,raw,migrated,...summary,career:ledger.career,careerMode:careerMode(ledger.career.rankId),certificates:summary.certificates.map(cert=>({...cert,id:cert.id+"-"+id}))}
 }
 function save(s){summarize(s.ledger,s.c,s.day);if(PNLSync.storage.getItem(key(s.id))!==s.raw)throw Error('Tiến độ vừa thay đổi ở cửa sổ khác. Vui lòng thử lại.');if(!validate(s.ledger)||!validPayroll(s.ledger.payroll))throw Error('Nhật ký không hợp lệ.');PNLSync.storage.setItem(key(s.id),JSON.stringify(s.ledger));return load(s.id)}
 function touch(id){const s=load(id);if(!s.raw||!parse(s.raw).days[s.day]||s.payrollChanged||s.migrated)return save(s);return s}
 function advance(id,taskId,expected,next,expectedDay,now=Date.now()){const s=load(id),t=tasks.find(x=>x.id===taskId);if(s.career.rankId==='INTERN')throw Error('Mở hồ sơ tập sự tại bàn Oanh.');initMissions(s.today);const current=activeTask(s.today);if(current&&current.id!==taskId)throw Error('Nhiệm vụ hiện tại đã thay đổi.');if(s.ledger.career.rankId!=='NVVP')throw Error('Nhiệm vụ thuộc chức danh khác.');if(s.day!==expectedDay)throw Error('Đã sang ngày mới. Hãy mở lại nhiệm vụ.');if(!t||s.today.tasks[taskId]!==expected||t.stages.indexOf(next)!==t.stages.indexOf(expected)+1)throw Error('Trạng thái đã thay đổi hoặc không đúng trình tự.');const duration=next==='assigned'?3:next==='done'?5:taskId==='photo'&&next==='copied'?10:5;assertAllowed(s,'work',duration);tick(s,s.today.life.clock+duration);s.today.tasks[taskId]=next;s.today.timing??={};if(expected==='new'&&next==='assigned')s.today.timing[taskId]={accepted:now};if(next==='done'&&s.today.timing[taskId]){const timer=s.today.timing[taskId];if(now>=timer.accepted)timer.finished=now}if(next==='done')s.today.missionCursor=(tasks.findIndex(x=>x.id===taskId)+1)%tasks.length;return save(s)}
 function restartTask(id,taskId,expectedDay){
   const s=load(id);ensureDay(s,expectedDay);if(s.ledger.career.rankId!=='NVVP'||!tasks.some(t=>t.id===taskId)||s.today.tasks[taskId]!=='done')throw Error('Chỉ nhận lại khi công việc thuộc chức danh hiện tại đã bàn giao.');
   assertAllowed(s,'work',3);s.today.repeatedJobs??=[];s.today.repeatedJobs.push({id:taskId,timing:s.today.timing?.[taskId]?{...s.today.timing[taskId]}:null});s.today.tasks[taskId]='new';if(s.today.timing)delete s.today.timing[taskId];return save(s)
 }
 function buy(id,place,expectedDay){const s=load(id),p=leisure[place];if(!p)throw Error('Địa điểm chưa mở.');if(s.day!==expectedDay)throw Error('Đã sang ngày mới, hãy mở lại cửa hàng.');if(s.today.spent[place]||s.today.cashSpent?.[place])throw Error('Bạn đã trải nghiệm dịch vụ này hôm nay.');if(s.cash<p.cost)throw Error('Chưa đủ tiền trong ví.');const duration=place==='cinema'?40:10;assertAllowed(s,'personal',duration);tick(s,s.today.life.clock+duration);s.today.cashSpent??={};s.today.cashSpent[place]=p.cost;return save(s)}
 function buyCafe(id,drink,day){const s=load(id),m=cafeMenu.find(x=>x.id===drink);ensureDay(s,day);if(readPosition(id)!=='cafe'||!m)throw Error('Hãy chọn đồ uống tại quán cà phê.');if(s.cash<m.cost)throw Error('Không đủ PN.');assertAllowed(s,'personal',10);tick(s,s.life.clock+10);s.today.cashSpent??={};if(s.today.spent.cafe||s.today.cashSpent.cafe){s.today.cafeOrders??=[];s.today.cafeOrders.push(m.cost)}else s.today.cashSpent.cafe=m.cost;return save(s)}
 function activityBlocked(s,action){if(!Object.hasOwn(lifeDefs,action))return 'Hoạt động không hợp lệ.';if(s.life.done[action]&&['sleep','overtime'].includes(action))return 'Hoạt động đã hoàn thành hôm nay.';if(action==='sleep')return s.life.clock===DAY_END||testing()?'':'Chưa đến 23:00 giờ mô phỏng.';if(action==='cook'&&s.groceries<1)return 'Hết nguyên liệu. Hãy mua giỏ thực phẩm tại siêu thị.';return blocked(s,action==='overtime'?'overtime':'personal',lifeDefs[action].minutes)}
 function lifeAction(id,action,expectedDay){const s=load(id);ensureDay(s,expectedDay);const l=s.today.life;if(action==='yoga'&&readPosition(id)!=='gym')throw Error('Hãy đến khu vận động.');if(action==='wait')return waitUntil(id,DAY_END,expectedDay);const error=activityBlocked(s,action);if(error)throw Error(error);if(action==='sleep'){if(l.clock<DAY_END)tick(s,DAY_END);l.done.sleep=true;l.plan.armed=false;return save(s)}tick(s,l.clock+lifeDefs[action].minutes);l.counts??={};l.counts[action]=(l.counts[action]||Number(Boolean(l.done[action])))+1;l.done[action]=true;return save(s)}
 // Sang ngày mô phỏng kế tiếp sau khi đã ngủ: không chờ ngày thực, lịch mô phỏng có thể đi trước lịch thực.
function startNextDay(id,expectedDay){const s=load(id);ensureDay(s,expectedDay);if(!s.today.life.done.sleep)throw Error('Nhân vật chưa ngủ. Hãy nghỉ đêm trước khi sang ngày mới.');const t=new Date(s.day+'T12:00:00Z');t.setUTCDate(t.getUTCDate()+1);const next=t.toISOString().slice(0,10);if(!s.ledger.days[next]){s.ledger.days[next]=record();initLife(s.ledger.days[next])}if(PNLSync.storage.getItem(key(s.id))!==s.raw)throw Error('Tiến độ vừa thay đổi ở cửa sổ khác. Vui lòng thử lại.');if(!validate(s.ledger))throw Error('Nhật ký không hợp lệ.');PNLSync.storage.setItem(key(s.id),JSON.stringify(s.ledger));return touch(id)}
function waitUntil(id,to,expectedDay){const s=load(id);ensureDay(s,expectedDay);const l=s.today.life;if(l.done.sleep||l.clock>=DAY_END)throw Error('Ngày chơi đã kết thúc.');if(!Number.isInteger(to)||to<=l.clock||to>DAY_END)throw Error('Chỉ có thể chờ đến một thời điểm trong tương lai của ngày này.');tick(s,to);return save(s)}
 function travelTime(id,n,expectedDay){const s=load(id);ensureDay(s,expectedDay);const l=s.today.life;if(!Number.isInteger(n)||n<1||n>60)throw Error('Thời gian di chuyển không hợp lệ.');if(l.done.sleep||l.clock>=DAY_END)return s;tick(s,l.clock+n);return save(s)}
 function armSleep(id,expectedDay,armed=true){const s=load(id);ensureDay(s,expectedDay);const l=s.today.life;if(l.done.sleep||l.clock>=DAY_END)throw Error('Đã hết ngày.');if(armed&&!testing()&&(l.clock<1350||l.clock>=DAY_END))throw Error('Có thể bật chế độ ngủ từ 22:30 đến trước 23:00.');l.plan.armed=Boolean(armed);if(armed&&testing())l.plan.previewArm=true;else delete l.plan.previewArm;return save(s)}
 function mealNow(s){const m=s.life.clock;return Object.keys(meals).find(k=>(testing()?m+15<=DAY_END:m>=meals[k].start&&m+15<=meals[k].end)&&!s.life.plan?.meals[k])||null}
 function eat(id,meal,expectedDay){const s=load(id);ensureDay(s,expectedDay);if(!Object.hasOwn(meals,meal)||mealNow(s)!==meal)throw Error('Không đúng khung giờ của bữa ăn hoặc bữa này đã được ghi nhận.');assertAllowed(s,'meal',15);s.today.life.plan.meals[meal]=s.life.clock;if(testing()){s.today.life.plan.previewMeals??={};s.today.life.plan.previewMeals[meal]=true}tick(s,s.life.clock+15);return save(s)}
 function toggleReminder(id,slot,expectedDay){const s=load(id);ensureDay(s,expectedDay);if(!slotIds.includes(slot))throw Error('Lịch không hợp lệ.');const l=s.today.life;if(l.done.sleep||l.clock>=DAY_END)throw Error('Đã hết ngày.');if(l.plan.reminders[slot]){delete l.plan.reminders[slot];delete l.plan.fired[slot]}else{l.plan.reminders[slot]=true;const t=slots.find(x=>x.id===slot).time;if(t<=l.clock)l.plan.fired[slot]=true}return save(s)}
 function skillBlocked(s){if(!s.c.hired&&!s.ledger.practice?.hired)return 'Hãy hoàn thành tuyển dụng để học thêm kỹ năng.';if(s.life.plan.skill||s.life.plan.academy||s.life.plan.academyCourse)return 'Bạn đã học một lớp hôm nay.';if(testing()&&!s.life.done.sleep&&s.life.clock<skillStart)return '';return blocked(s,'skill',skillMinutes)}
 function completeSkill(id,courseId,answers,expectedDay){const s=load(id);ensureDay(s,expectedDay);if(readPosition(id)!=='academy')throw Error('Hãy đến Học viện Tư pháp để học.');const course=skillById(courseId);if(!course)throw Error('Lớp học chưa mở.');if(testing()&&s.today.life.clock<skillStart&&!s.today.life.done.sleep)tick(s,skillStart);const msg=skillBlocked(s);if(msg)throw Error(msg);if(!Array.isArray(answers)||answers.length!==course.questions.length||!answers.every((a,i)=>a===course.questions[i].correct))throw Error('Cần hoàn thành đúng bài thực hành trước khi ghi nhận lớp.');tick(s,s.life.clock+skillMinutes);s.life.plan.skill={id:courseId,completedAt:s.life.clock};return save(s)}
 function recruitmentTime(id,expectedDay){const s=load(id);ensureDay(s,expectedDay);assertAllowed(s,'work',20);tick(s,s.life.clock+20);return save(s)}
 function readPosition(id){try{return PNLSync.storage.getItem('pnl.city.position.v1.'+id)||'center'}catch{return 'center'}}
 function position(id,node){try{PNLSync.storage.setItem('pnl.city.position.v1.'+id,node)}catch{}}
 // Keep the award independent of the replayable case and historical PN shifts.
 // A selection also reserves step 1 and a replay before its first save.
 // Existing paused files remain available after completing the current one.
 function activeInternCase(ledger){
  const sel=ledger.internSelection;
  if(sel)return sel.id;
  return [...jobModes.INTERN.taskIds].reverse().find(key=>{
   const n=ledger[key]?.state?.n;
   return n>1&&n<27
  })||null
 }
 function selectInternCase(id,key,version,revision){
  const s=load(id),ledger=s.ledger;
  if(PNLProfile.read()?.characterId!==id||s.career.rankId!=='INTERN'||!jobModes.INTERN.taskIds.includes(key)||
     (ledger.internSelection?.version??0)!==version||(ledger[key]?.revision??0)!==revision)
    throw Error('Hồ sơ đã thay đổi. Hãy gặp lại công chứng viên để cập nhật.');
  const active=activeInternCase(ledger);
  if(active&&active!==key)throw Error('Hãy hoàn tất hồ sơ đang làm trước khi nhận nhiệm vụ mới.');
  ledger.internSelection={id:key,version:version+1};
  save(s)
 }
 function trackInternCase(ledger,key,n,version){
  const active=activeInternCase(ledger);
  const replay=!active&&n===1&&ledger[key]?.award&&ledger[key].state?.n===27;
  if((active!==key&&!replay)||(ledger.internSelection?.version??0)!==version)
   throw Error('Đã đổi hồ sơ ở cửa sổ khác. Hãy quay lại gặp công chứng viên.');
  ledger.internSelection={id:n===27?null:key,version}
 }
 function saveCase01(id,revision,q,version=0){
  const s=load(id),entry=s.ledger.qsdd01??={revision:0};
  if(PNLProfile.read()?.characterId!==id||s.career.rankId!=='INTERN'||entry.revision!==revision)
   throw Error('Nhân vật hoặc hồ sơ đã thay đổi. Tải lại để tiếp tục.');
  trackInternCase(s.ledger,'qsdd01',q.n,version);
  if(q.n===27&&!entry.award){
   if(entry.state?.n!==26||!entry.state.decided||![20,-20].includes(entry.state.bonus))throw Error('Cần hoàn tất hồ sơ.');
   entry.award={day:s.day,exp:150+entry.state.bonus,reputation:50};
  }
  entry.state=q;
  entry.revision++;
  save(s);
  return entry.revision
 }
 function practiceStep(id,day,t,k,i,a,value){
 const s=load(id);ensureDay(s,day);
 if(readPosition(id)!==(t==='lawyer'?'lawfirm':'notary'))throw Error('Hãy đến đúng nơi làm việc.');
 assertAllowed(s,'work',10);PNLPractice.step(s,t,k,i,a,value);tick(s,s.life.clock+10);return save(s)
 }
 function saveCase02(id,revision,q,version=0){
  const s=load(id),entry=s.ledger.qsdd02??={revision:0};
  if(PNLProfile.read()?.characterId!==id||s.career.rankId!=='INTERN'||
     entry.revision!==revision||!Number.isSafeInteger(revision))
   throw Error('Nhân vật hoặc hồ sơ đã thay đổi. Tải lại để tiếp tục.');
  trackInternCase(s.ledger,'qsdd02',q.n,version);
  const prior=entry.state?.n??1;
  const reset=q.n===1&&entry.award&&q.practiceOnly;
  if(!Number.isInteger(q.n)||q.n<1||q.n>27||(!reset&&q.n!==prior&&q.n!==prior+1))
   throw Error('Cần làm lần lượt từng bước của Hồ sơ 02.');
  if(q.n===27&&!entry.award){
   if(prior!==26||q.practiceOnly||!entry.state.filed||entry.state.sign!==3||!entry.state.paid)
    throw Error('Chưa đủ xác nhận ký, thanh toán và lưu trữ.');
   entry.award={day:s.day,exp:150,reputation:50};
  }
  entry.state=q;
  entry.revision++;
  save(s);
  return entry.revision
 }
 // Keep each first decision, including a wrong one corrected before signing.
 function carScore(marks){
  const options=[[20,-30],[20,-25],[15,-20]];
  if(!Array.isArray(marks)||marks.length!==3||!options.every((pair,i)=>pair.includes(marks[i])))return null;
  return marks.reduce((sum,v)=>sum+v,0)
 }
 function saveCar(id,revision,q,version){
  const s=load(id),entry=s.ledger[carKey]??={revision:0};
  if(PNLProfile.read()?.characterId!==id||s.career.rankId!=='INTERN'||entry.revision!==revision||
    !Number.isSafeInteger(revision)||s.ledger.internSelection?.id!==carKey&&!(entry.state?.n===27&&entry.award&&q.n===1&&q.practiceOnly))
   throw Error('Nhân vật hoặc hồ sơ đã thay đổi. Hãy gặp lại công chứng viên.');
  const prior=entry.state?.n??1,reset=q.n===1&&entry.award&&q.practiceOnly;
  if(!reset&&(q.n!==prior&&q.n!==prior+1||entry.state?.marks?.some((v,i)=>v!==q.marks?.[i])))
   throw Error('Cần làm lần lượt từng bước của hồ sơ ô tô.');
  trackInternCase(s.ledger,carKey,q.n,version);
  if(q.n===27&&!entry.award){
   const exp=carScore(entry.state?.marks);
   if(prior!==26||exp===null||!entry.state.filed||!entry.state.paid||entry.state.sign!==3||q.practiceOnly)
    throw Error('Chưa đủ xác nhận ký, thanh toán và lưu trữ.');
   entry.award={day:s.day,exp,marks:entry.state.marks.slice()}
  }
  entry.state=q;
  entry.revision++;
  if(!case03.valid(q,entry))throw Error('Hồ sơ ô tô chưa đủ điều kiện chuyển bước.');
  save(s);
  return entry.revision
 }
 function saveHaCase(id,revision,q,version=0){
  const s=load(id),item=additions.find(x=>x.id===q.caseId&&x.station==='ha');
  if(!item||PNLProfile.read()?.characterId!==id||s.career.rankId!=='INTERN')
   throw Error('Kiểm tra nhân vật và vị trí tập sự.');
  const entry=s.ledger[item.id]??={revision:0},prior=entry.state?.n??1;
  if(!Number.isSafeInteger(revision)||entry.revision!==revision||
     !Number.isInteger(q.n)||q.n<1||q.n>27||
     !Number.isInteger(q.cursor)||q.cursor<1||q.cursor>item.totalSteps||
     !Array.isArray(q.marks)||q.marks.length>item.scores.length||
     !Array.isArray(q.resolved)||q.resolved.some(i=>!Number.isInteger(i)||i<0||i>=item.scores.length)||
     (q.n<prior&&!(q.n===1&&q.practiceOnly&&entry.award&&entry.state?.n===27))||q.n>prior+1&&q.n!==27)
   throw Error('Tiến độ nhiệm vụ thay đổi hoặc không hợp lệ.');
  for(let i=0;i<q.marks.length;i++)if(q.marks[i]!==null&&q.marks[i]!==undefined&&!item.scores[i].includes(q.marks[i]))
   throw Error('Kết quả lựa chọn không hợp lệ.');
  trackInternCase(s.ledger,item.id,q.n,version);
  if(q.n===27&&!entry.award){
   if(q.cursor!==item.totalSteps||q.practiceOnly||q.resolved.length!==item.scores.length||
      item.scores.some((_,i)=>!item.scores[i].includes(q.marks[i])))
    throw Error('Cần hoàn tất các bước và lựa chọn nghiệp vụ trước khi báo cáo.');
   entry.award={day:s.day,exp:q.marks.reduce((sum,x)=>sum+(Number(x)||0),0),marks:q.marks.slice()};
  }
  entry.state=q;entry.revision++;save(s);return entry.revision
 }
 function saveBatch(id,revision,q,version){
  const s=load(id), item=additions.find(x=>x.id===batch.item.id);
  if(!item||PNLProfile.read()?.characterId!==id||s.career.rankId!=='INTERN')
   throw Error('Kiểm tra nhân vật và vị trí tập sự.');
  const entry=s.ledger[item.id]??={revision:0};
  if(!Number.isSafeInteger(revision)||entry.revision!==revision||!batch.transition(entry,q))
   throw Error('Hồ sơ thay đổi hoặc chưa đủ điều kiện. Hãy mở lại từ bàn công chứng viên.');
  trackInternCase(s.ledger,item.id,q.n,version);
  if(q.n===27&&!entry.award){
   const exp=batchScore(item,q.marks);
   if(exp===null||q.practiceOnly)throw Error('Thiếu đánh giá nghiệp vụ.');
   entry.award={day:s.day,exp,marks:q.marks.slice()}
  }
  entry.state=q;
  entry.revision++;
  save(s);
  return entry.revision
 }
 return {saveHaCase,saveBatch,carKey,carScore,saveCar,activeInternCase,selectInternCase,saveCase02,saveCase01,internship,graduation,interview,lawHire,lawTask,practiceStep,lifeExpFor,lifeExpAwards,markCafeVisit,venueCatalog,venueCheckout,orderQty,ticketOwned,filmFor,markFilm,cafeMenu,buyCafe,academyTracks,academyClasses,academyLesson,academyEntry,academyBlocked,academyEnroll,academyStart,academyPass,academyCourseBlocked,academyCourseStart,academyCourseFinish,academyCert,tasks,jobModes,careerMode,leisure,skillCourses,skillStart,skillEnd,skillMinutes,skillReward,skillBlocked,completeSkill,date,career,load,touch,advance,restartTask,activeTask,skipTask,restartMission,buy,readPosition,position,levelStep,threshold,levelOf,salaryAt,fastBonus,minutes,money,bonusFor,lifeDefs,lifeAction,clockText,hasOvertime,weekday,slots,meals,mealNow,mealCount,phase,blocked,activityBlocked,waitUntil,startNextDay,get TEST_MODE(){return testing()},travelTime,armSleep,eat,toggleReminder,recruitmentTime,planBonus,DAY_END};
})();

