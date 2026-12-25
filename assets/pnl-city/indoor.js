'use strict';
/* Interactive 2.5D interiors. One background per location, DOM sprites, no continuous render loop. */
const PNLIndoor=(()=>{
 const A='assets/pnl-city/',D=PNLDaily,W=PNLWardrobe;
 const layouts={
  cafe:{title:'Quán cà phê',art:'venue-cafe-v4.webp',points:{exit:[53,93,'Ra phố'],lobby:[50,78],aisle:[53,61],order:[64,59,'Quầy gọi đồ'],table:[30,73,'Bàn cà phê']},edges:[['exit','lobby'],['lobby','aisle'],['aisle','order'],['lobby','table']],npc:[72,52,'Nhân viên quán']},
  supermarket:{title:'Siêu thị · Tầng 1',art:'venue-market-v4.webp',points:{exit:[48,96,'Ra phố'],aisle:[48,82],produce:[28,73,'Quầy rau quả'],dry:[50,66,'Kệ thực phẩm khô'],cross:[61,78],cold:[76,54,'Tủ mát'],checkout:[74,83,'Thu ngân']},edges:[['exit','aisle'],['aisle','produce'],['aisle','dry'],['aisle','cross'],['cross','cold'],['cross','checkout']],npc:[79,69,'Thu ngân']},
  shop:{title:'Trung tâm mua sắm · Tầng 1',art:'venue-shop-v4.webp',points:{exit:[55,95,'Ra phố'],lobby:[53,83],left:[33,78],fashion:[21,64,'Cửa hàng thời trang'],fitting:[17,81,'Phòng thử đồ'],right:[72,80],accessory:[84,70,'Giày dép · ví · đồng hồ'],checkout:[88,83,'Quầy thanh toán']},edges:[['exit','lobby'],['lobby','left'],['left','fashion'],['fashion','fitting'],['lobby','right'],['right','accessory'],['right','checkout']],npc:[90,70,'Nhân viên bán hàng']},
  cinema:{title:'Rạp chiếu phim',art:'venue-cinema-v4.webp',points:{exit:[56,95,'Ra phố'],lobby:[48,81],counter:[37,68],ticket:[33,64,'Mua vé'],snack:[18,66,'Bỏng ngô & nước'],door:[55,54,'Vào phòng chiếu']},edges:[['exit','lobby'],['lobby','counter'],['counter','ticket'],['counter','snack'],['lobby','door']],npc:[25,51,'Nhân viên rạp']},
  hall:{title:'Phòng chiếu',art:'venue-hall-v5.webp',points:{exit:[50,96,'Ra sảnh'],aisle:[50,77],row:[50,58],seat:[61,62,'Ghế của bạn']},edges:[['exit','aisle'],['aisle','row'],['row','seat']],npc:null},
  academy:{title:'Học viện Tư pháp',art:'venue-academy-v5.webp',points:{exit:[50,95,'Ra phố'],aisle:[50,77],desk:[27,71,'Quầy đăng ký'],study:[64,67,'Ngồi vào bàn học']},edges:[['exit','aisle'],['aisle','desk'],['aisle','study']],npc:[19,63,'Cán bộ đào tạo']},
  justice:{title:'Sở Tư pháp',art:'venue-admin-v5.webp',points:{exit:[50,95,'Ra phố'],aisle:[50,78],desk:[57,53,'Quầy hồ sơ']},edges:[['exit','aisle'],['aisle','desk']],npc:[58,38,'Chuyên viên']},
  people:{title:'UBND tỉnh H',art:'venue-admin-v5.webp',points:{exit:[50,95,'Ra phố'],aisle:[50,78],desk:[57,53,'Bộ phận một cửa']},edges:[['exit','aisle'],['aisle','desk']],npc:[58,38,'Cán bộ một cửa']},
  court:{title:'Tòa án',art:'venue-court-v5.webp',points:{exit:[50,95,'Ra phố'],aisle:[50,78],desk:[52,52,'Bàn thư ký']},edges:[['exit','aisle'],['aisle','desk']],npc:[58,37,'Thư ký']},
  prosecutor:{title:'Viện kiểm sát',art:'venue-office-v5.webp',points:{exit:[50,95,'Ra phố'],aisle:[50,78],desk:[36,64,'Bàn nghiên cứu hồ sơ']},edges:[['exit','aisle'],['aisle','desk']],npc:[29,52,'Cán bộ nghiệp vụ']},
  lawfirm:{title:'Công ty luật · Tiếp tân',art:'venue-office-v5.webp',points:{exit:[50,95,'Ra phố'],aisle:[48,80],desk:[42,65,'Tuyển dụng / bảng việc làm'],photo:[40,50,'Máy photocopy'],cashier:[25,73,'Quầy kế toán']},edges:[['exit','aisle'],['aisle','desk'],['desk','photo'],['aisle','cashier']],npc:[50,65,'Luật sư phụ trách']},
  lawfirmCommunity:{title:'Công ty luật · Phòng cộng đồng',art:'venue-office-v5.webp',points:{exit:[50,95,'Ra phố'],aisle:[50,82],lounge:[50,69,'Khu sinh hoạt chung']},edges:[['exit','aisle'],['aisle','lounge']],lawyers:[
   {id:'mai',name:'Luật sư Mai',role:'Luật sư tư vấn',look:3,x:30,y:67,line:'Tôi phụ trách tư vấn và tiếp nhận yêu cầu của khách hàng.',topics:[['Hỏi về tiếp nhận khách','Trước tiên kiểm tra thông tin cần thiết, xung đột lợi ích và phạm vi yêu cầu.'],['Trao đổi với đồng nghiệp','Tôi sẽ cập nhật tiến độ trên hồ sơ chung và xin ý kiến luật sư phụ trách khi cần.']]},
   {id:'nam',name:'Luật sư Nam',role:'Luật sư tranh tụng',look:4,x:45,y:64,line:'Tôi đang chuẩn bị hồ sơ tranh chấp và rà soát chứng cứ.',topics:[['Hỏi về hồ sơ tranh chấp','Hãy lập danh mục chứng cứ, ghi rõ nguồn và điểm cần xác minh.'],['Nhờ phối hợp công việc','Tôi có thể cùng bạn rà mốc thời gian và các tài liệu còn thiếu.']]},
   {id:'vy',name:'Luật sư Vy',role:'Luật sư doanh nghiệp',look:5,x:61,y:65,line:'Tôi hỗ trợ doanh nghiệp về hợp đồng và quản trị nội bộ.',topics:[['Hỏi về rà soát hợp đồng','Đối chiếu chủ thể, thẩm quyền ký, nghĩa vụ, thời hạn và điều khoản xử lý vi phạm.'],['Trao đổi với nhóm','Mình cùng ghi nhận vấn đề, đề xuất sửa và chuyển luật sư phụ trách duyệt.']]},
   {id:'hung',name:'Luật sư Hùng',role:'Luật sư hướng dẫn',look:2,x:75,y:68,line:'Tôi hướng dẫn các luật sư tập sự phối hợp trong nhóm.',topics:[['Hỏi người hướng dẫn','Bạn hãy nêu mục tiêu, căn cứ đã kiểm tra và điểm còn vướng để tôi góp ý.'],['Xin nhận việc nhóm','Mở bảng việc làm tại phòng tiếp tân để nhận nhiệm vụ và báo tiến độ tại đây.']]}
  ]},
  lawfirmWork:{title:'Công ty luật · Phòng làm việc',art:'venue-office-v5.webp',points:{exit:[50,95,'Ra phố'],aisle:[50,81],desk:[36,62,'Bàn luật sư tập sự'],photo:[68,62,'Máy photocopy'],cashier:[82,74,'Tủ hồ sơ']},edges:[['exit','aisle'],['aisle','desk'],['aisle','photo'],['aisle','cashier']],npc:[35,48,'Luật sư hướng dẫn']},
  lawfirmMeeting:{title:'Công ty luật · Phòng họp',art:'venue-admin-v5.webp',points:{exit:[50,95,'Ra phố'],aisle:[50,81],desk:[51,62,'Bàn họp nhóm']},edges:[['exit','aisle'],['aisle','desk']],npc:[50,48,'Luật sư chủ trì']},
  lawfirmArchive:{title:'Công ty luật · Phòng hồ sơ',art:'venue-library-v6.webp',points:{exit:[50,95,'Ra phố'],aisle:[50,81],desk:[50,62,'Quầy tra cứu hồ sơ']},edges:[['exit','aisle'],['aisle','desk']],npc:[50,48,'Nhân viên lưu trữ']},
  company:{title:'Doanh nghiệp',art:'venue-office-v5.webp',points:{exit:[50,95,'Ra phố'],aisle:[50,78],desk:[42,63,'Bàn pháp chế'],client:[69,70,'Điểm hẹn khách hàng']},edges:[['exit','aisle'],['aisle','desk'],['aisle','client']],npc:[51,64,'Chuyên viên pháp chế']},
  bank:{title:'Ngân hàng',art:'venue-admin-v5.webp',points:{exit:[50,95,'Ra phố'],aisle:[50,78],desk:[57,53,'Quầy giao dịch']},edges:[['exit','aisle'],['aisle','desk']],npc:[58,38,'Giao dịch viên']}
 };
 // Floors use individually painted backgrounds and keep one venue ledger/cart across rooms.
 const floorGroups={shop:[['shop','Tầng 1 · Thời trang'],['shopStudy','Tầng 2 · Học tập & công nghệ'],['shopHome','Tầng 3 · Gia đình'],['shopFood','Tầng 4 · Ẩm thực'],['shopPremium','Tầng 5 · Phụ kiện & thiết bị cá nhân']],supermarket:[['supermarket','Tầng 1 · Thực phẩm'],['marketHome','Tầng 2 · Gia dụng & chăm sóc']],lawfirm:[['lawfirm','Phòng tiếp tân'],['lawfirmCommunity','Phòng cộng đồng'],['lawfirmWork','Phòng làm việc'],['lawfirmMeeting','Phòng họp'],['lawfirmArchive','Phòng hồ sơ']]};
 const upper=(title,art,left,right,back)=>({
  title,art,
  points:{exit:[50,96],lift:[52,91,'Thang máy'],lobby:[50,83],left:[31,80],...{[left[0]]:[23,66,left[1]]},right:[72,81],...{[right[0]]:[82,62,right[1]]},...{[back[0]]:[73,48,back[1]]},checkout:[88,83,'Thanh toán']},
  edges:[['exit','lift'],['lift','lobby'],['lobby','left'],['left',left[0]],['lobby','right'],['right',right[0]],['right',back[0]],['right','checkout']],
  npc:[89,69,'Nhân viên cửa hàng']
 });
 layouts.shopStudy=upper('Trung tâm mua sắm · Tầng 2','venue-shop-study-v6.webp',['stationery','Sách & văn phòng phẩm'],['tech','Công nghệ'],['tech2','Điện thoại & thiết bị']);
 layouts.shopHome=upper('Trung tâm mua sắm · Tầng 3','venue-shop-home-v6.webp',['kitchenware','Đồ nhà bếp'],['decor','Nội thất & trang trí'],['decor2','Đồ phòng ngủ']);
 layouts.shopFood=upper('Trung tâm mua sắm · Tầng 4','venue-shop-food-v6.webp',['bakery','Bánh & món ăn'],['drinks','Nước uống'],['table','Khu ngồi nghỉ']);
 layouts.shopPremium=upper('Trung tâm mua sắm · Tầng 5','venue-shop-study-v6.webp',['premiumShoes','Giày & đồ da'],['personalTech','Thiết bị cá nhân'],['premiumWatch','Đồng hồ & ví']);
 layouts.marketHome=upper('Siêu thị · Tầng 2','venue-market-home-v6.webp',['cleaning','Vệ sinh nhà cửa'],['personal','Chăm sóc cá nhân'],['household','Đồ gia dụng']);
 for(const place of Object.keys(floorGroups)){
  layouts[place].points.lift=place==='shop'?[65,91,'Thang máy']:[58,90,'Thang máy'];
  layouts[place].edges.push([place==='shop'?'lobby':'aisle','lift']);
 }
 const serviceRoom=(title,art,left,right,extra,npc)=>({
  title,art,points:{exit:[50,95,'Ra phố'],lobby:[50,83],left:[32,78],...{[left[0]]:[25,67,left[1]]},right:[73,82],...{[right[0]]:[79,70,right[1]]},...{[extra[0]]:[65,52,extra[1]]}},
  edges:[['exit','lobby'],['lobby','left'],['left',left[0]],['lobby','right'],['right',right[0]],['right',extra[0]]],npc
 });
 layouts.gym=serviceRoom('Trung tâm vận động','venue-gym-v6.webp',['exercise','Khu gym'],['yoga','Khu yoga'],['desk','Quầy hướng dẫn'],[81,81,'Huấn luyện viên']);
 layouts.library=serviceRoom('Thư viện thành phố','venue-library-v6.webp',['shelves','Kệ sách'],['reading','Bàn đọc sách'],['desk','Quầy thủ thư'],[83,79,'Thủ thư']);
 layouts.pharmacy=serviceRoom('Nhà thuốc','venue-pharmacy-v6.webp',['firstaid','Vật dụng sơ cứu'],['checkout','Thanh toán'],['personalcare','Chăm sóc cá nhân'],[88,81,'Nhân viên nhà thuốc']);
 layouts.post=serviceRoom('Bưu điện','venue-post-v6.webp',['waiting','Ghế chờ'],['desk','Gửi thư bảo đảm'],['parcel','Bưu phẩm'],[86,81,'Nhân viên bưu điện']);layouts.post.points.checkout=[91,91,'Thanh toán'];layouts.post.edges.push(['right','checkout']);
 layouts.school=serviceRoom('Trường học','venue-school-v6.webp',['reading','Khu tự học'],['desk','Quầy thông tin'],['classroom','Lớp học'],[84,81,'Cán bộ trường']);
 layouts.gas=serviceRoom('Trạm xăng','venue-gas-v6.webp',['pump','Khu bơm xăng'],['checkout','Thanh toán'],['convenience','Cửa hàng tiện lợi'],[85,83,'Nhân viên trạm']);

 // Each new location has a room-specific path plan, measured against its own artwork.
 function anchors(key,changes,npc){for(const [point,xy] of Object.entries(changes)){const old=layouts[key].points[point];layouts[key].points[point]=[...xy,...(old[2]?[old[2]]:[])]}if(npc)layouts[key].npc=[...npc,layouts[key].npc[2]]}
 anchors('gym',{lobby:[50,85],left:[44,68],exercise:[37,58],right:[58,76],yoga:[65,55],desk:[70,78]},[71,78]);
 anchors('library',{lobby:[50,85],left:[40,77],shelves:[39,61],right:[58,77],reading:[59,63],desk:[67,46]},[71,43]);
 anchors('pharmacy',{lobby:[51,86],left:[43,74],firstaid:[43,59],right:[58,83],checkout:[64,77],personalcare:[49,43]},[67,81]);
 anchors('post',{lobby:[50,84],left:[43,73],waiting:[33,63],right:[58,74],desk:[63,65],parcel:[50,47],checkout:[64,82]},[66,78]);
 anchors('school',{lobby:[50,85],left:[43,74],reading:[41,62],right:[59,73],desk:[67,66],classroom:[48,45]},[69,79]);
 anchors('gas',{lobby:[50,85],left:[40,72],pump:[40,53],right:[64,77],checkout:[83,79],convenience:[72,53]},[82,73]);
 // Place staff beside counters, on walkable ground (coordinates mark the feet, not heads).
 const staffGround={cafe:[72,72],supermarket:[79,87],shop:[84,87],cinema:[37,75],academy:[23,65],justice:[67,78],people:[67,78],court:[67,78],prosecutor:[43,75],lawfirm:[50,65],company:[51,64],bank:[67,78],shopStudy:[82,87],shopHome:[82,87],shopFood:[82,87],marketHome:[82,87]};
 for(const [k,[x,y]] of Object.entries(staffGround)){if(layouts[k]?.npc)layouts[k].npc=[x,y,layouts[k].npc[2]]}
 // Feet/seat positions measured against the painted floors, not the furniture or walls.
 const crowd={
 academy:[[26,56,0,'sit'],[34,56,1,'sit'],[64,56,2,'sit'],[73,56,3,'sit'],[80,56,4,'sit'],[28,68,5,'sit'],[36,68,2,'sit'],[73,68,1,'sit'],[80,68,0,'sit'],[62,38,4,'teach']],
 lawfirm:[[23,65,4,'work'],[72,65,1,'work'],[83,59,3,'work']],
 company:[[23,65,4,'work'],[77,70,1,'talk'],[83,59,3,'work']],
 prosecutor:[[70,65,0,'work'],[83,59,3,'work']],
 shop:[[18,75,0,'browse'],[44,91,3,'walk',[[44,91],[51,93],[58,92]]],[81,78,4,'browse'],[64,89,2,'talk'],[69,88,5,'talk']],
 shopStudy:[[18,75,0,'browse'],[44,91,3,'walk',[[44,91],[51,93],[58,92]]],[81,78,4,'browse'],[64,89,2,'talk'],[69,88,5,'talk']],
 shopHome:[[18,75,0,'browse'],[44,91,3,'walk',[[44,91],[51,93],[58,92]]],[81,78,4,'browse']],
 shopFood:[[18,75,0,'browse'],[44,91,3,'walk',[[44,91],[51,93],[58,92]]],[81,78,4,'browse']],
 cafe:[[31,72,0,'sit'],[37,72,1,'sit'],[56,79,3,'walk',[[56,79],[53,72],[58,82]]]],
 gym:[[43,72,1,'work'],[59,75,0,'work']],
 library:[[59,68,1,'sit'],[49,76,0,'browse']],
 };
 function people(layout,room){return crowd[room]||[...['aisle','lobby','left','right','cross'].filter(k=>layout.points[k]).slice(0,3).map((k,i)=>{const [x,y]=layout.points[k];return [x+(i%2?3:-3),y,[3,4,5][i],i===0?'walk':i===1?'talk':'browse',i===0?[[x-3,y],[x+2,y]]:null]})]}
 function scaleAt(y,room){
  // Wide interiors show more floor than the close VPCC perspective.
  const base=({center:19,academy:29,bank:29,people:28,company:28,prosecutor:30,court:28,cafe:28,library:28,gas:23})[room]??(district.includes(room)?26:redesigned(room)?26.57:
    room.startsWith('shop')||room==='supermarket'||room==='marketHome'?11.4:room==='academy'?12.6:15.6);
  return +PNLFigure.roomPercent(y,base,65).toFixed(2)
 }
 function personStyle(x,y,room){return 'left:'+x+'%;top:'+y+'%;--person-size:'+scaleAt(y,room)+'%;z-index:'+(20+Math.round(y))}
 const stationAlias={tech2:'tech',decor2:'decor'};
 for(const k of ['academy','justice','people','court','prosecutor','lawfirm','company','bank']){
   if(layouts[k].points.waiting)continue;
   layouts[k].points.waiting=[25,85,'Khu chờ'];layouts[k].edges.push(['aisle','waiting']);
 }

 const art26={
  academy:[36,67,46,64],people:[66,65,48,63],court:[37,74,27,71],
  prosecutor:[34,67,23,64],company:[35,67,24,64],bank:[66,65,48,64]
 };
 for(const [k,[x,y,sx,sy]] of Object.entries(art26)){
  layouts[k].art='art26-'+k+'.webp';
  anchors(k,{desk:[x,y],waiting:[77,84],aisle:[50,83]},[sx,sy]);
  crowd[k]=[];
 }
 anchors('academy',{study:[74,72]});
 crowd.academy=[[12,55,0,'sit'],[7,64,1,'sit'],[3.5,74,2,'sit'],[88,55,3,'sit'],[93,64,4,'sit'],[96.5,74,5,'sit'],[60,58,4,'teach']];
 anchors('company',{client:[72,62]});
 layouts.center={title:'Công viên trung tâm',art:'art26-center.webp',
  points:{exit:[50,95,'Ra phố'],aisle:[51,79],gate:[54,54,'Cổng'],fountain:[33,75,'Đài nước'],bench:[80,61,'Ghế nghỉ']},
  edges:[['exit','aisle'],['aisle','gate'],['aisle','fountain'],['aisle','bench']]};
 crowd.center=[[66,80,3,'walk',[[66,80],[75,87],[87,79],[75,87]]]];
 const district=['shop','shopStudy','shopHome','shopFood','shopPremium','supermarket','marketHome','cafe','cinema','post','pharmacy','library','gym','school','gas'];
 for(const k of district){
  layouts[k].art='life-'+k+'-v1.webp';
  crowd[k]=[];
 }
 for(const [k,left,middle,right] of [
  ['shopStudy','stationery','tech','tech2'],['shopHome','kitchenware','decor2','decor'],['shopFood','bakery','table','drinks'],['shopPremium','premiumShoes','premiumWatch','personalTech'],['marketHome','cleaning','household','personal']
 ])anchors(k,{[left]:[20,65],[middle]:[53,63],[right]:[77,65],checkout:[84,82],lift:[33,88]},[94,80]);
 anchors('shop',{fashion:[44,65],fitting:[17,66],accessory:[77,65],checkout:[84,82],lift:[33,88]},[94,80]);
 anchors('supermarket',{produce:[20,65],dry:[53,63],cold:[77,65],checkout:[84,82],lift:[33,88]},[94,80]);
 anchors('cafe',{order:[63,67],table:[21,65]},[76,66]);
 anchors('cinema',{ticket:[34,68],snack:[14,67],door:[59,62]},[24,66]);
 anchors('post',{waiting:[20,64],parcel:[45,62],desk:[69,66],checkout:[84,82]},[81,66]);
 anchors('pharmacy',{firstaid:[25,64],personalcare:[48,62],checkout:[75,68]},[86,66]);
 anchors('library',{shelves:[28,64],desk:[55,64],reading:[81,65]},[66,65]);
 anchors('gym',{exercise:[25,65],desk:[53,64],yoga:[83,64]},[64,65]);
 anchors('school',{reading:[23,69],classroom:[49,63],desk:[76,65]},[87,65]);
 anchors('gas',{pump:[21,61],convenience:[65,62],checkout:[79,78]},[90,76]);
 for(const k of district.slice(0,7))crowd[k]=[[9,78,3,'browse'],[65,83,4,'walk',[[65,83],[58,83],[70,87]]]];
 for(const k of district)layouts[k].points.exit[0]=k==='shop'?52:39;
 for(const k of ['academy','bank','people'])layouts[k].points.exit[0]=55;
 // The original 2×2 sheets render at 201%. Preserve that framing, including
 // the small overlap needed to crop on 16-pixel WebP block boundaries.
 function districtBackground(bg,scroll,tile){
  const sheet=Math.floor(tile/4),height=sheet===1?940:941;
  const right=tile%2===1,bottom=tile%4>=2;
  const x=right?832:0,y=bottom?464:0;
  const width=right?840:836,rows=bottom?height-y:(height===940?470:472);
  const left=right?-100.5:-.5,top=bottom?-100.5:-.5;
  bg.classList.add('district');
  Object.assign(bg.style,{
   width:201*width/1672+'%',height:201*rows/height+'%',
   left:(left+201*x/1672)+'%',top:(top+201*y/height)+'%'
  });
  bg.addEventListener('error',()=>{
   if(!bg.isConnected)return;
   Object.assign(bg.style,{width:'',height:'',left:left+'%',top:top+'%'});
   bg.src=A+'life27-'+sheet+'.webp';
   scroll.style.setProperty('--backdrop','url("'+bg.src+'")');
  },{once:true});
 }
 const publicRooms={
  hospital:{title:'Bệnh viện',desk:[43,64,'Đăng ký khám'],npc:[54,62,'Điều dưỡng'],waiting:[16,67,'Ghế chờ'],other:[82,64,3,'Bác sĩ Khoa','Khu khám'],
   welcome:'Chào bạn, tôi là Ngọc ở quầy tiếp nhận. Bạn cần đăng ký hay tìm khu khám?',
   topics:[['Đăng ký lượt khám','Bạn nhận số A12 trong lượt mô phỏng này. Mời bạn ngồi chờ bên trái.'],['Khu khám ở đâu?','Bác sĩ Khoa ở cạnh giường khám phía bên phải. Bạn có thể bấm vào tên bác sĩ để hỏi thêm.']],
   line:'Chào bạn, bạn đã đến khu khám. Tôi là bác sĩ Khoa.',answer:'Khi đến lượt, bạn đưa phiếu tại đây. Quầy đăng ký ở giữa sảnh, cạnh xe đẩy.'},
  police:{title:'Cơ quan công an',desk:[31,67,'Tiếp công dân'],npc:[21,65,'Cán bộ trực'],waiting:[46,64,'Máy lấy số'],other:[75,65,1,'Cán bộ Dũng','Bàn làm việc'],
   welcome:'Chào bạn, tôi là Hải, cán bộ trực. Bạn cần lấy số hay đã có hẹn làm việc?',
   topics:[['Tôi muốn lấy số','Bạn có thể dùng máy lấy số ở giữa sảnh.'],['Tôi đã có hẹn','Mời bạn đến bàn bên phải gặp cán bộ Dũng và cho biết giờ hẹn.']],
   line:'Chào bạn, tôi là Dũng. Bạn muốn trao đổi về buổi hẹn phải không?',answer:'Mời bạn ngồi ở bàn tiếp khách. Chúng ta sẽ đối chiếu giờ hẹn và nội dung làm việc trên phiếu mô phỏng.'},
  prosecutor:{other:[78,67,0,'Chuyên viên An','Tiếp công dân'],line:'Chào bạn, tôi là An. Đây là bàn tiếp công dân của Viện kiểm sát.',answer:'Bạn có thể trình bày mục đích đến làm việc ở đây. Nếu đến học nghiệp vụ, mời bạn gặp kiểm sát viên Lan ở bàn bên trái.'}
 };
 for(const key of ['hospital','police']){
  const {title,desk,npc,waiting}=publicRooms[key];
  layouts[key]={title,art:'public-'+key+'-v1.webp',npc,points:{exit:[50,95,'Ra phố'],aisle:[50,81],desk,waiting},edges:[['exit','aisle'],['aisle','desk'],['aisle','waiting']]}
 }
 delete layouts.prosecutor.points.waiting;
 layouts.prosecutor.edges=layouts.prosecutor.edges.filter(e=>!e.includes('waiting'));
 for(const [key,{other:[x,y,look]}] of Object.entries(publicRooms))crowd[key]=[[x,y,look,'work']];
 const staffNames={hospital:'Ngọc',police:'Hải',prosecutor:'Lan',academy:'Mai',court:'Thư',bank:'Nhung',people:'Trâm',company:'Đạt',cafe:'Uyên',post:'Hòa',gas:'Tâm',gym:'Quân',cinema:'Ánh',library:'Tú',pharmacy:'Chi',school:'Liên',supermarket:'Hạnh',marketHome:'Hằng',shop:'Trúc',shopStudy:'Hà',shopHome:'Nga',shopFood:'Yến',shopPremium:'Vân'};
 const visitors=['Bình','My','Sơn','Dương','Vi','Phúc','Cô Hương'];
 const floors={
  center:[[4,78,96,96],[29,57,94,96],[43,48,60,69]],
  academy:[[16,56,84,96],[4,78,96,96]],
  hall:[[45,54,55,96],[21,58,79,65],[4,87,96,96]],
  hospital:[[4,58,96,96],[32,52,69,65]],police:[[4,60,96,96],[40,54,57,68]],
  prosecutor:[[4,61,96,96],[39,54,64,70]]
 };
 const redesigned=k=>!!publicRooms[k]||k==='center'||Object.hasOwn(art26,k)||district.includes(k);
 const route=(layout,start,target)=>{if(start===target)return [];const q=[[start]],seen=new Set([start]);while(q.length){const path=q.shift(),n=path.at(-1);for(const e of layout.edges){const v=e[0]===n?e[1]:e[1]===n?e[0]:null;if(!v||seen.has(v))continue;if(v===target)return [...path.slice(1),v];seen.add(v);q.push([...path,v])}}return []};
 const safe=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 function el(tag,text=''){const node=document.createElement(tag);node.textContent=text;return node}
 const receiptId=()=> 'order-'+(globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));
 const dollar=n=>D.money(n);
 function mount({app,place,profile,exit,alive,onSpecial}){
  if(place==='lawfirm')return mountToanQuoc({app,profile,exit,alive,onSpecial,lawyers:layouts.lawfirmCommunity.lawyers});
  const id=profile.characterId;let room=place,layout=layouts[room],at='exit',moving=false,turn=0,cart={},orderId=receiptId(),chosenOutfit=null,interval=null,clockRefresh=null,pendingFloor=null,guestTimer=null,activityTimer=null,activityBusy=false,chosenBook=0;
  let day=D.touch(id).day, filmState=null, outfitGroup='work';
  if(!layout)throw Error('Không gian chưa được mở.');
  let productReset=null;

  function valid(){return alive()&&app.querySelector('#pnlIndoor')!==null}
  function haltFilm(){if(interval!==null){clearInterval(interval);interval=null}if(filmState)filmState.playing=false}
  function data(){const d=D.touch(id);if(d.day!==day){day=d.day;cart={};orderId=receiptId();haltFilm();filmState=null}return d}
  function cartTotal(){return Object.entries(cart).reduce((a,[k,v])=>a+(D.venueCatalog[place]?.find(x=>x.id===k)?.price||0)*v,0)}
  function $r(s){return app.querySelector(s)}
  function feedback(msg){const e=$r('#indoorFeedback');if(e)e.textContent=msg;const n=$r('#indoorNotice');if(n){n.textContent=msg;n.hidden=!msg;clearTimeout(feedback.timer);if(msg)feedback.timer=setTimeout(()=>{if(n.isConnected)n.hidden=true},6500)}}
  function refresh(){if(!valid())return;const d=data();$r('#indoorWallet').textContent=dollar(d.cash);$r('#indoorExp').textContent=d.total+' EXP · Đời sống '+d.lifeExp;$r('#indoorClock').textContent=D.clockText(d.life.clock);$r('#indoorCartCount').textContent=Object.values(cart).reduce((a,b)=>a+b,0)+' · '+dollar(cartTotal());clockRefresh?.()}
  let foot;
  function coords(n){return Array.isArray(n)?n:n==='floor'?foot:layout.points[n]}
  function pos(n,duration=0){const [x,y]=coords(n),size=scaleAt(y,room);if(duration)PNLFigure.move($r('#indoorActor'),x-coords(at)[0],y-coords(at)[1],duration);$r('#indoorActor')?.style.setProperty('--walk-lean',x>=coords(at)[0]?1:-1);for(const sel of ['#indoorActor','#indoorShadow','#indoorName']){const e=$r(sel);if(!e)continue;e.style.transitionDuration=duration+'ms';e.style.left=x+'%';e.style.top=(y-(sel==='#indoorName'?size:0))+'%';e.style.zIndex=sel==='#indoorName'?130:sel==='#indoorShadow'?19+Math.round(y):20+Math.round(y);if(sel==='#indoorActor')e.style.setProperty('--person-size',size+'%')}$r('#indoorActor')?.classList.toggle('indoor-walking',moving);app.querySelectorAll('[data-station]').forEach(b=>b.classList.toggle('at-player',b.dataset.station===n))}
  function seatForLesson(){if(room!=='academy')return false;at='study';pos(at);$r('#indoorActor').classList.add('indoor-seated');$r('#indoorName').style.top=(coords(at)[1]-scaleAt(coords(at)[1],room)*.83)+'%';$r('#indoorShadow').hidden=false;return true}
  function renderScene(){productReset?.();productReset=null;
   if(guestTimer){clearInterval(guestTimer);guestTimer=null}if(activityTimer){clearTimeout(activityTimer);activityTimer=null}activityBusy=false;PNLCinematic.stop();haltFilm();filmState=null;moving=false;turn++;
   const floors=floorGroups[place],floorNav=floors?'<nav class="indoor-floors" aria-label="'+(place==='lawfirm'?'Các phòng':'Các tầng')+'">'+floors.map(([k,label])=>'<button type="button" data-floor="'+k+'" aria-current="'+(room===k?'page':'false')+'" '+(room===k?'disabled':'')+'>'+safe(label)+'</button>').join('')+'</nav>':'';
   const guests=people(layout,room);
   const guestHtml=guests.map(([x,y,look,action],i)=>'<div class="indoor-person person-'+action+'" data-guest="'+i+'" style="'+personStyle(x,y,room)+'"><img src="'+A+'chibi-'+look+'.webp" alt="'+(action==='teach'?'Giảng viên':action==='sit'?'Người đang ngồi':'Khách')+'">'+(action==='talk'&&i%2===0?'<span class="npc-chatter">Chào bạn!</span>':action==='teach'?'<span class="npc-chatter">Giảng viên</span>':'')+'</div>').join('');
   const lawyerHtml=(layout.lawyers||[]).map(p=>'<button type="button" class="indoor-lawyer" data-lawyer="'+safe(p.id)+'" aria-label="Trò chuyện với '+safe(p.name)+'" style="'+personStyle(p.x,p.y,room)+'"><img src="'+A+'chibi-'+p.look+'.webp" alt=""><span>'+safe(p.name)+'</span></button>').join('');
   const npc=layout.npc?'<i class="indoor-staff-shadow" style="left:'+layout.npc[0]+'%;top:'+layout.npc[1]+'%;z-index:'+(19+Math.round(layout.npc[1]))+'"></i><img class="indoor-npc" style="'+personStyle(layout.npc[0],layout.npc[1],room)+'" src="'+A+'chibi-2.webp" alt=""><span class="indoor-npc-label" style="left:'+layout.npc[0]+'%;top:'+(layout.npc[1]-scaleAt(layout.npc[1],room))+'%">'+safe(layout.npc[2])+'</span>':'';
   const board=room==='academy'&&!redesigned(room)?'<div class="academy-board"><span>HỒ SƠ &amp; THỰC HÀNH</span><small>1. Xác định vấn đề<br>2. Kiểm tra căn cứ<br>3. Lập luận</small></div>':'';
   app.innerHTML='<section id="pnlIndoor" class="indoor-area"><header class="indoor-head"><button id="indoorLeave" type="button">← '+'Thành phố'+'</button><div><h2>'+safe(layout.title)+'</h2><small id="indoorClock"></small><small id="indoorExp" class="indoor-exp"></small></div><span class="indoor-wallet">Ví <b id="indoorWallet"></b></span><button id="indoorToggle" aria-expanded="true" type="button">Tác vụ ▾</button></header>'+floorNav+'<div class="indoor-layout"><div id="indoorNotice" class="indoor-scene-notice" role="status" hidden></div><div class="indoor-scroll" tabindex="0" aria-label="Không gian 2.5D"><div class="indoor-world" data-room="'+room+'"><img class="indoor-bg" src="'+A+layout.art+'" alt="'+safe(layout.title)+'">'+board+npc+guestHtml+lawyerHtml+'<div id="indoorShadow"></div><img id="indoorActor" class="indoor-actor" src="'+W.sprite(id,profile.artIndex)+'" alt="Nhân vật"><span id="indoorName">'+safe(profile.nickname)+'</span>'+(room==='hall'?'<div id="filmProjection" class="film-projection"><span>Chưa chiếu</span></div>':'')+'</div></div><aside class="indoor-panel" id="indoorPanel"><div class="indoor-bag" '+(['shop','supermarket','pharmacy','post','gas'].includes(place)?'':'hidden')+'><span>Giỏ hàng</span><b id="indoorCartCount"></b></div><div id="indoorAction"></div><p id="indoorFeedback" role="status" aria-live="polite"></p></aside></div></section>';
   $r('.indoor-world').classList.toggle('art26',redesigned(room));W.renderSprite?.($r('#indoorActor'),id,profile.artIndex);
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches){const state=[...app.querySelectorAll('[data-guest]')].map((e,i)=>({e,route:guests[i][4],step:0})).filter(g=>g.route?.length);if(state.length)guestTimer=setInterval(()=>{if(!valid()){clearInterval(guestTimer);guestTimer=null;return}state.forEach(g=>{if(g.e.hasAttribute("data-speaking"))return;g.step=(g.step+1)%g.route.length;const [x,y]=g.route[g.step];g.e.style.left=x+'%';g.e.style.top=y+'%';g.e.style.zIndex=20+Math.round(y);g.e.style.setProperty('--person-size',scaleAt(y,room)+'%')})},3000)}

   const leave=$r('#indoorLeave');leave.onclick=exit;
   app.querySelectorAll('[data-floor]').forEach(b=>b.onclick=()=>goFloor(b.dataset.floor));
   const world=$r('.indoor-world'),scroll=$r('.indoor-scroll');
   const tile=district.indexOf(room);
   if(tile>=0)districtBackground($r('.indoor-bg'),scroll,tile);
   const service=publicRooms[room];
   if(room==='hospital'||room==='police'){
    const bg=$r('.indoor-bg');
    bg.classList.add('service-room');
    bg.addEventListener('error',()=>{
     if(!bg.isConnected)return;
     bg.classList.replace('service-room','district');
     bg.style.left=room==='hospital'?'-.5%':'-100.5%';bg.style.top='-.5%';
     bg.src=A+'public-services.webp';
     scroll.style.setProperty('--backdrop','url("'+bg.src+'")');
    },{once:true});
    if(room==='police')$r('.indoor-npc').src=A+'chibi-3.webp'
   }
   world.querySelectorAll('[data-lawyer]').forEach(b=>b.onclick=()=>talkLawyer(b.dataset.lawyer));
   const desk=['desk','order','checkout','ticket'].find(k=>layout.points[k]);
   const staff=$r('.indoor-npc-label');
   if(staff&&desk){
    const name=staffNames[room]||'Hương',role=layout.npc[2];
    const b=PNLWalk.tag(name,()=>walk(desk));
    b.classList.add('indoor-npc-label');b.style.cssText=staff.style.cssText;b.dataset.station=desk;
    b.title=role+' · '+layout.points[desk][2];b.setAttribute('aria-label',name+' · '+b.title);
    staff.replaceWith(b);
   }
   world.querySelectorAll('[data-guest]').forEach((el,i)=>{
    const name=service?.other[3]||visitors[i]||'Khách';
    el.querySelector('.npc-chatter')?.remove();
    const b=PNLWalk.tag(name,()=>{
     if(activityBusy)return;
     const [x,y]=PNLWalk.read(el);
     el.dataset.speaking='';el.style.left=x+'%';el.style.top=y+'%';
     travel([x+(x>50?-10:10),Math.max(62,y)],()=>{
      const title=service?.other[4]||layout.title;
      const line=service?.line||('Chào bạn! Tôi là '+name+'. '+(room==='center'?'Tôi thường đi dạo quanh đài nước vào buổi chiều.':'Bạn cũng đến đây à?'));
      const answer=service?.answer||(room==='center'?'Bạn có thể nghỉ ở ghế bên phải hoặc đi dạo cạnh đài nước.':layout.npc?'Bạn có thể hỏi '+(staffNames[room]||'nhân viên')+' ở quầy để được hướng dẫn.':'Bạn có thể chạm vào sàn để đi dạo cùng tôi.');
      if(x>64)$r('#indoorPanel').classList.add('inventory-left');
      chat(name+' · '+title,line,[[room==='police'?'Tôi đến theo lịch hẹn.':room==='hospital'?'Tôi đưa phiếu ở đâu?':'Bạn chỉ giúp tôi nhé.',answer]]);
      scroll.focusScene((x+coords(at)[0])/2,y-11)
     },el)
    });
    el.append(b)
   });
   $r('#indoorToggle').onclick=()=>closeTalk();
   world.onclick=e=>{
    if(e.target.closest('button'))return;
    const p=PNLWalk.point(e,world);
    if(p[1]>93&&Math.abs(p[0]-layout.points.exit[0])<5){exit();return}
    travel(p)
   };
   scroll.onkeydown=e=>{if(e.key==='Escape')closeTalk();else PNLWalk.arrows(e,$r('#indoorActor'),p=>travel(p))};
   pos(at);refresh();closeTalk();
   if(room!=='justice')PNLView.mount($r('.indoor-scroll'),$r('.indoor-world'),'#indoorActor');
   if(room==='justice'){
    const sc=$r('.indoor-scroll'), frame=document.createElement('iframe'),toggle=$r('#indoorToggle'), panel=$r('#indoorPanel');
    const area=$r('#pnlIndoor'),style=document.createElement('style');
    style.textContent=`
     body:has(#pnlIndoor.justice){overflow:hidden}
     #pnlIndoor.justice{position:fixed;inset:0;z-index:9999;border-radius:0;margin:0;border:none;display:flex;flex-direction:column;background:#143934;height:100dvh}
     #pnlIndoor.justice .indoor-head{flex:none;min-height:48px;padding:4px 12px;background:#123b38;color:#fff;gap:8px;flex-wrap:nowrap;border:none}
     #pnlIndoor.justice .indoor-head div{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
     #pnlIndoor.justice .indoor-head :is(h2,small,.indoor-wallet,b){color:#fff!important;margin:0;background:transparent}
     #pnlIndoor.justice .indoor-head button{white-space:nowrap;background:#ffffff12;color:white;border-color:#ffffff55}
     #pnlIndoor.justice #indoorToggle{background:#ffe6b4;color:#123b38}
     #pnlIndoor.justice .indoor-layout{flex:1;min-height:0;display:block!important;height:auto;max-height:none}
     #pnlIndoor.justice iframe{width:100%;height:100%;border:none;display:block}
     #pnlIndoor.justice #indoorPanel{top:8px;bottom:auto;max-height:calc(100% - 80px);width:min(395px,96%);left:auto;right:2%}
     #pnlIndoor.justice .pnl-cine-live{position:relative;inset:auto;width:auto;max-width:none}
     @media(max-width:800px){#pnlIndoor.justice .indoor-head{padding:4px 6px}#pnlIndoor.justice .indoor-head div{display:block}#pnlIndoor.justice #indoorExp{display:none}#pnlIndoor.justice .indoor-wallet{font-size:11px;padding:0}}
     @media(max-width:430px){#pnlIndoor.justice .indoor-wallet{display:none}}
    `;
    frame.title='Sảnh Sở Tư pháp H';frame.hidden=true;
    frame.onload=()=>{
     if(!valid()||!frame.contentWindow?.setupJustice){frame.remove();return}
     area.append(style);area.classList.add('justice');frame.hidden=false;sc.style.display='none';
     function label(){toggle.hidden=false;toggle.textContent=panel.hidden?'Quầy hồ sơ':'Đóng hồ sơ';toggle.setAttribute('aria-expanded',String(!panel.hidden))}
     function closePanel(){panel.hidden=true;PNLCinematic.stop();label()}
     function openDesk(){
      if(!valid())return;
      frame.contentWindow.closeGreeting?.();showAction('desk',true);label();
      const card=area.querySelector('.pnl-cine-live');if(card)panel.prepend(card);
      panel.scrollTop=0;
     }
     toggle.onclick=()=>panel.hidden?openDesk():closePanel();
     let lookRevision=0;
     function syncAppearance(){
      if(!valid()||!frame.isConnected)return;
      const rev=++lookRevision,look=profile.artIndex;
      const render=src=>{
       if(valid()&&frame.isConnected&&rev===lookRevision)frame.contentWindow.setActor(src)
      };
      W.directions?.(id,look).then(views=>{if(valid()&&frame.isConnected&&rev===lookRevision)frame.contentWindow.setViews(views)}).catch(()=>{});
      W.compose(id,look).then(render).catch(()=>render(new URL(W.sprite(id,look),document.baseURI).href))
     }
     frame.contentWindow.addEventListener('storage',event=>{
      if(!event.key||event.key==='pnl.city.wardrobe.v1.'+id)syncAppearance()
     });
     frame.contentWindow.addEventListener('pageshow',syncAppearance);
     syncAppearance();
     label();frame.contentWindow.setupJustice(profile.nickname,closePanel,openDesk,()=>!panel.hidden,()=>{if(valid())exit()});frame.focus({preventScroll:true});
     const header=area.querySelector('.indoor-head');
     header.addEventListener('pointermove',e=>{
      if(e.pointerType!=='mouse')return;
      if(toggle.contains(e.target)||!panel.hidden)frame.contentWindow.keepCounter();
      else frame.contentWindow.leaveCounter();
     });
     toggle.addEventListener('pointerenter',()=>frame.contentWindow.keepCounter());
     panel.addEventListener('pointerenter',()=>frame.contentWindow.keepCounter());
    };
    frame.src='assets/pnl-city/justice-v6.html?v=city30';sc.before(frame);
   }


  }
  function panelOpen(){
   const p=$r('#indoorPanel');p.hidden=false;p.scrollTop=0;
   $r('#indoorToggle').hidden=false;
   $r('#indoorToggle').setAttribute('aria-expanded','true');$r('#indoorToggle').textContent='Đóng ×'
  }
  function closeTalk(keep){
   const panel=$r('#indoorPanel');
   if(!panel.hidden||productReset){productReset?.();productReset=null;PNLCinematic.stop();$r('.indoor-scroll')?.overview?.()}
   $r('#indoorToggle').hidden=room!=='justice';
   panel.classList.remove('inventory-left');
   $r('#indoorPanel').hidden=true;
   $r('#indoorToggle').setAttribute('aria-expanded','false');$r('#indoorToggle').textContent='Tác vụ';
   app.querySelectorAll('[data-speaking]').forEach(e=>{if(e!==keep)delete e.dataset.speaking})
  }
  function chat(title,line,topics){
   panelOpen();
   const root=$r('#indoorAction'),reply=el('p',line);
   reply.setAttribute('aria-live','polite');root.replaceChildren(el('h3',title),reply);
   for(const [label,text] of topics){
    const b=el('button',label);b.type='button';b.className='indoor-primary';b.onclick=()=>reply.textContent=text;root.append(b)
   }
   const end=el('button','Cảm ơn');end.onclick=closeTalk;root.append(end)
  }
  function travel(point,done,keep){
   if(!valid()||activityBusy)return;
   const actor=$r('#indoorActor'),stamp=++turn;
   const floor=PNLWalk.floor(floors[room]||[[4,redesigned(room)?58:52,96,97]]);
   const here=PNLWalk.read(actor),steps=floor.path(here,point);
   haltFilm();closeTalk(keep);feedback('');
   if($r('#fittingActor'))W.renderSprite(actor,id,profile.artIndex);
   $r('#indoorAction').replaceChildren();
   actor.classList.remove('indoor-seated');$r('#indoorShadow').hidden=false;
   at='floor';foot=here;moving=true;pos(at);void actor.offsetLeft;
   const next=()=>{
    if(stamp!==turn||!valid()||!actor.isConnected)return;
    if(!steps.length){moving=false;pos(at);if(done)done();else arriveAtObject();return}
    const target=steps.shift(),ms=Math.max(85,Math.min(1900,floor.distance(foot,target)*16));
    pos(target,ms);foot=target;setTimeout(next,ms+12)
   };
   next()
  }
  // Resolve an interaction only after the last step. Walking past a shelf
  // or cancelling a trip never opens a menu or changes the cart.
  function arriveAtObject(){
   const [x,y]=foot;
   const candidates=[];
   for(const [key,[u,v,label]] of Object.entries(layout.points)){
    if(!label||['exit','desk','lift'].includes(key))continue;
    const shelf=key==='fitting'||D.venueCatalog[place]?.some(item=>item.station===(stationAlias[key]||key));
    const dx=Math.abs(x-u),dy=Math.abs(y-v);
    const wide=shelf&&!['checkout','ticket'].includes(key);
    if(dx<=(wide?14:8)&&dy<=(wide?11:8))candidates.push([key,Math.hypot(dx,dy)])
   }
   const target=candidates.sort((a,b)=>a[1]-b[1])[0]?.[0];
   if(!target)return;
   at=target;
   if(x>64||layout.npc?.[0]>70&&x>34)$r('#indoorPanel').classList.add('inventory-left');
   showAction(target,true);panelOpen()
  }
  function walk(target){
   if(!layout.points[target])return;
   travel(layout.points[target],()=>{
    at=target;pos(at);
    const npc=layout.npc,[x,y]=coords(at);
    if(npc&&npc[0]>64)$r('#indoorPanel').classList.add('inventory-left');
    if(npc)$r('.indoor-scroll').focusScene((x+npc[0])/2,(y+npc[1])/2-11);
    showAction(at,true);
    if(npc&&!publicRooms[room]&&!$r('.pnl-cine-live')){
     const intro=el('p',(staffNames[room]||'Hương')+' · '+npc[2]+' — Chào bạn, tôi có thể giúp gì cho bạn?');
     intro.className='staff-intro';$r('#indoorAction').prepend(intro)
    }
    if(!$r('#indoorPanel').hidden)panelOpen()
   })
  }
  function goFloor(target){
   if(!valid()||moving||activityBusy||target===room||!floorGroups[place]?.some(([k])=>k===target))return;
   room=target;layout=layouts[room];at=place==='lawfirm'?'aisle':'lift';renderScene();if(target==='lawfirmCommunity')showCommunityRoster();
  }
  function showCommunityRoster(){const root=$r('#indoorAction'),panel=$r('#indoorPanel');if(!root||!panel)return;panel.hidden=false;$r('#indoorToggle').setAttribute('aria-expanded','true');$r('#indoorToggle').textContent='Tác vụ ▾';root.replaceChildren(el('h3','Phòng cộng đồng luật sư'),el('p','Chọn luật sư để trao đổi nghiệp vụ hoặc phối hợp công việc.'));for(const person of layouts.lawfirmCommunity.lawyers){const b=el('button','Trò chuyện · '+person.name);b.type='button';b.dataset.communityLawyer=person.id;b.onclick=()=>talkLawyer(person.id);root.append(b)}}
  function talkLawyer(id){const person=layout.lawyers?.find(x=>x.id===id);if(!person)return;const root=$r('#indoorAction'),panel=$r('#indoorPanel');panel.hidden=false;root.dataset.lawyerDialog=id;$r('#indoorToggle').setAttribute('aria-expanded','true');$r('#indoorToggle').textContent='Tác vụ ▾';PNLCinematic.stop();root.replaceChildren();const h=el('h3',person.name),role=el('small',person.role),line=el('p',person.line),reply=el('p','Chọn một nội dung để trao đổi.');reply.setAttribute('role','status');root.append(h,role,line);for(const [i,[label,text]] of person.topics.entries()){const b=el('button',label);b.type='button';b.className='law-action';b.dataset.lawyerTopic=String(i);b.onclick=()=>{reply.textContent=text};root.append(b)}root.append(reply)}
  function liftAction(root){
   const floors=floorGroups[place]||[];
   if(pendingFloor){const target=pendingFloor;pendingFloor=null;if(!floors.some(([k])=>k===target))return;room=target;layout=layouts[room];at='lift';renderScene();return}
   root.innerHTML='<h3>Thang máy</h3><p>Chọn tầng muốn đến. Giỏ hàng được giữ nguyên.</p><div class="indoor-floor-options">'+floors.map(([k,label])=>'<button data-lift-floor="'+k+'" '+(room===k?'disabled':'')+'>'+safe(label)+'</button>').join('')+'</div>';
   root.querySelectorAll('[data-lift-floor]').forEach(b=>b.onclick=()=>goFloor(b.dataset.liftFloor));
  }
  function showAction(st,interact=true){if(!valid())return;W.renderSprite($r('#indoorActor'),id,profile.artIndex);productReset?.();productReset=null;PNLCinematic.stop();const root=$r('#indoorAction');feedback('');const panel=$r('#indoorPanel');if(interact&&panel.hidden){panel.hidden=false;$r('#indoorToggle').setAttribute('aria-expanded','true');$r('#indoorToggle').textContent='Tác vụ ▾'}
   const service=publicRooms[room];
   if(service?.topics&&st==='desk'){chat(layout.npc[2]+' '+staffNames[room],service.welcome,service.topics);return}
   if(room==='hospital'&&st==='waiting'){
    root.replaceChildren(el('h3','Khu chờ'),el('p','Bạn có thể nghỉ tại đây. Quầy đăng ký nằm ở giữa sảnh, cạnh khu khám.'));return
   }
   if(room==='police'&&st==='waiting'){
    const take=el('button','Lấy số');take.onclick=()=>{take.textContent='Số B08 · Mời gặp Hải ở bàn bên trái';take.disabled=true};
    root.replaceChildren(el('h3','Máy lấy số'),take);return
   }
   if(st==='lift'){liftAction(root);return}if(st==='exit'&&interact){exit();return}
   if(place==='center'){
    const notes={gate:'Từ cổng công viên, chọn Thành phố để trở về bản đồ.',bench:'Dừng chân cạnh ghế nghỉ dưới tán cây.',fountain:'Bạn đang đứng cạnh đài phun nước.'};
    root.replaceChildren(el('h3',layout.points[st]?.[2]&&st!=='exit'?layout.points[st][2]:layout.title),el('p',notes[st]||'Chọn cổng, ghế nghỉ hoặc đài nước để đi tới.'));return
   }
   if(room==='hall'){hallAction(root,st);return}
   if(place==='cafe'){cafeAction(root,st);return}
   if(place==='cinema'){cinemaAction(root,st);return}
   if(place==='gym'||place==='library'||place==='school'||place==='post'||place==='gas'){serviceAction(root,st);return}
   if(place==='supermarket'||place==='shop'||place==='pharmacy'){shopAction(root,st);return}
   if(place==='lawfirm'&&room==='lawfirmCommunity'&&st==='lounge'){root.replaceChildren(el('h3','Phòng cộng đồng luật sư'),el('p','Chọn luật sư để trao đổi nghiệp vụ hoặc phối hợp công việc.'));for(const person of layout.lawyers||[]){const b=el('button','Trò chuyện · '+person.name);b.type='button';b.dataset.communityLawyer=person.id;b.onclick=()=>talkLawyer(person.id);root.append(b)}return}
   if(st==='waiting'){if(!redesigned(room))$r('#indoorActor').classList.add('indoor-seated');root.innerHTML='<h3>Khu chờ</h3><p>Bạn có thể nghỉ ngơi trước khi đến quầy tiếp nhận.</p>';return}
   if((place==='lawfirm'&&['photo','cashier'].includes(st))||(place==='company'&&st==='client')){
    root.innerHTML='<h3>'+safe(layout.points[st][2])+'</h3>';if(!PNLPractice.mountLawStation(root,id,place,st,refresh,profile))root.append(Object.assign(document.createElement('p'),{textContent:'Chưa có việc Công ty luật cần xử lý tại đây. Nhận nhiệm vụ tại bàn luật sư phụ trách.'}));return}
   if(st==='desk'||st==='study'){if(place==='academy'&&st==='study')seatForLesson();root.innerHTML='<div id="indoorSpecial"></div>';onSpecial?.($r('#indoorSpecial'),place,refresh);if(place==='lawfirm')PNLCinematic.mount(root,{profile,npc:layout.npc?.[2]||'Nhân viên',line:data().lawHired?'Chào bạn! Hãy nhận việc hoặc bàn giao tại đây.':'Chào bạn! Mời bắt đầu phỏng vấn tuyển dụng.'});return}
   root.innerHTML='<h3>'+safe(layout.title)+'</h3><p>Đi tới '+(place==='academy'?'quầy đăng ký hoặc lớp học':'quầy làm việc')+' để tương tác.</p>';
  }
  function add(k){const item=D.venueCatalog[place]?.find(x=>x.id===k);if(!item||moving||item.outfit&&!W.allowed(W.byId(k),profile.artIndex)||item.station!==(stationAlias[at]||at)&&!(at==='fitting'&&item.outfit))return;const d=data();if(item.outfit&&(d.venueInventory[k]||cart[k])){feedback('Bạn đã có hoặc đã chọn bộ đồ này.');return}if((cart[k]||0)>=9){feedback('Tối đa 9 sản phẩm mỗi loại trong một giỏ.');return}cart[k]=(cart[k]||0)+1;refresh();feedback('Đã thêm '+item.name+' vào giỏ.')}
  function checkout(root){const list=Object.entries(cart);root.innerHTML='<h3>Quầy thanh toán</h3>'+(list.length?'<div class="indoor-checkout">'+list.map(([k,n])=>{const m=D.venueCatalog[place].find(x=>x.id===k);return '<div><span>'+m.icon+' '+safe(m.name)+' × '+n+'</span><b>'+dollar(m.price*n)+'</b><button data-remove="'+k+'" aria-label="Bớt '+safe(m.name)+'">−</button></div>'}).join('')+'</div><div class="indoor-total">Tổng <b>'+dollar(cartTotal())+'</b></div><button id="indoorPay" class="indoor-primary">Thanh toán PN</button>':'<p>Giỏ hàng còn trống. Hãy đến các kệ hàng để chọn đồ.</p>');
   if(list.length)PNLCinematic.mount(root,{profile,npc:'Thu ngân',npcIndex:2,scene:layout.art,line:'Xin chào! Bạn hãy kiểm tra giỏ hàng và tổng tiền trước khi thanh toán.'});
   root.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{const k=b.dataset.remove;if(--cart[k]<=0)delete cart[k];refresh();checkout(root)});
   $r('#indoorPay')?.addEventListener('click',()=>{try{if(moving||at!=='checkout')throw Error('Hãy đến quầy thanh toán.');const before=data().todayLifeExp,total=cartTotal(),d=D.venueCheckout(id,place,cart,orderId,day);cart={};orderId=receiptId();refresh();root.innerHTML='<h3>✓ Thanh toán thành công</h3><p>Đã trả '+dollar(total)+'. Ví còn '+dollar(d.cash)+'. Sản phẩm đã lưu vào hồ sơ nhân vật. '+(d.todayLifeExp>before?' +'+(d.todayLifeExp-before)+' EXP đời sống.':'')+'</p><button id="indoorContinue">Tiếp tục mua sắm</button>';$r('#indoorContinue').onclick=()=>showAction(at,false)}catch(e){feedback(e.message)}});
  }
  function itemCard(m,d){const owned=m.outfit&&Boolean(d.venueInventory[m.id]);return '<div class="indoor-product">'+(m.outfit?'<img data-clothing-thumb="'+m.id+'" src="'+W.sprite(id,profile.artIndex)+'" alt="">':'<span class="indoor-product-icon">'+m.icon+'</span>')+'<div><b>'+safe(m.name)+'</b><small>'+dollar(m.price)+(owned?' · Đã có':'')+'</small></div><button type="button" '+(m.outfit?'data-preview':'data-inspect')+'="'+m.id+'">'+(m.outfit?'Thử đồ':'Xem hàng')+'</button></div>'}
  function outfitPreview(root,outfit,returnTo){const o=W.byId(outfit);if(!W.allowed(o,profile.artIndex))return;const owned=W.read(id).owned.includes(outfit);chosenOutfit=outfit;const product=D.venueCatalog.shop.find(m=>m.id===outfit);root.innerHTML='<h3>Thử trang phục</h3><div class="indoor-fitting"><img id="fittingActor" src="'+W.sprite(id,profile.artIndex)+'" alt="Nhân vật mặc bộ đồ"></div><b>'+safe(o.name)+'</b><p>'+(owned?'Đã sở hữu':'Giá '+dollar(product?.price||0))+'</p><button class="indoor-primary" id="fitAccept" '+(!owned&&!product?'disabled':'')+'>'+(owned?'Mặc bộ này':'Thêm bộ này vào giỏ')+'</button><button id="fitBack">Chọn bộ khác</button>';
   W.renderSprite($r('#fittingActor'),id,profile.artIndex,o);W.renderSprite($r('#indoorActor'),id,profile.artIndex,o);
   $r('#fitAccept').onclick=()=>{try{if(owned){W.wear(id,outfit,profile.artIndex);W.renderSprite($r('#indoorActor'),id,profile.artIndex);feedback('Đã thay '+o.name)}else add(outfit)}catch(e){feedback(e.message)}};$r('#fitBack').onclick=()=>{W.renderSprite($r('#indoorActor'),id,profile.artIndex);returnTo()}}
  function shopAction(root,st){const d=data();W.renderSprite($r('#indoorActor'),id,profile.artIndex);if(st==='checkout'){checkout(root);return}
   if(place==='shop'&&(st==='fashion'||st==='fitting')){
    const items=W.catalog.filter(o=>W.allowed(o,profile.artIndex)&&o.group===outfitGroup&&(st==='fitting'||D.venueCatalog.shop.some(m=>m.id===o.id)));
    root.innerHTML='<h3>'+(st==='fitting'?'Phòng thử đồ':'Thời trang')+'</h3><div class="clothing-groups">'+Object.entries(W.groups).map(([k,g])=>'<button data-clothing-group="'+k+'" aria-pressed="'+(k===outfitGroup)+'">'+safe(g.name)+'</button>').join('')+'</div><div class="indoor-outfit-grid">'+items.map(o=>'<button data-fitting="'+o.id+'"><img src="'+W.sprite(id,profile.artIndex)+'" alt=""><small>'+safe(o.name)+'</small><small>'+(W.read(id).owned.includes(o.id)?'Đã có':dollar(D.venueCatalog.shop.find(m=>m.id===o.id)?.price||0))+'</small></button>').join('')+'</div>';
    root.querySelectorAll('[data-clothing-group]').forEach(b=>b.onclick=()=>{outfitGroup=b.dataset.clothingGroup;shopAction(root,st)});
    root.querySelectorAll('[data-fitting]').forEach(b=>{W.renderSprite(b.querySelector('img'),id,profile.artIndex,W.byId(b.dataset.fitting));b.onclick=()=>outfitPreview(root,b.dataset.fitting,()=>shopAction(root,st))});return}
   if(st==='table'&&room==='shopFood'){$r('#indoorActor').classList.add('indoor-seated');root.innerHTML='<h3>Khu nghỉ chân</h3><p>Ngồi nghỉ một chút trước khi tiếp tục mua sắm.</p>';return}
   const items=D.venueCatalog[place].filter(m=>m.station===(stationAlias[st]||st)&&(!m.outfit||W.allowed(W.byId(m.id),profile.artIndex)));if(!items.length){root.innerHTML='<h3>'+safe(layout.title)+'</h3><p>Đi tới kệ hàng để xem sản phẩm, sau đó đi đến quầy thanh toán.</p>';return}
   root.innerHTML='<h3>'+safe(layout.points[st][2])+'</h3>'+items.map(m=>itemCard(m,d)).join('');root.querySelectorAll('[data-inspect]').forEach(b=>b.onclick=()=>inspectProduct(root,b.dataset.inspect,st));root.querySelectorAll('[data-preview]').forEach(b=>b.onclick=()=>outfitPreview(root,b.dataset.preview,()=>shopAction(root,st)));root.querySelectorAll('[data-clothing-thumb]').forEach(img=>W.renderSprite(img,id,profile.artIndex,W.byId(img.dataset.clothingThumb)));
  }
  function inspectProduct(root,key,st){
   const item=D.venueCatalog[place]?.find(x=>x.id===key);if(!item||moving||at!==st)return;
   const [x,y]=layout.points[st];if(productReset)productReset();productReset=PNLCinematic.focus(root,x,y-7);root.innerHTML='<h3>'+safe(item.name)+'</h3><p class="pnl-inspect-item">'+item.icon+' '+safe(item.name)+'</p><div class="indoor-total">Đơn giá <b>'+dollar(item.price)+'</b></div><p>Số đã chọn: <b id="inspectQty">'+(cart[key]||0)+'</b></p><button id="inspectAdd" class="indoor-primary">+ Thêm vào giỏ</button> <button id="inspectBack">Quay lại kệ hàng</button>';
   
   $r('#inspectAdd').onclick=()=>{add(key);$r('#inspectQty').textContent=cart[key]||0};$r('#inspectBack').onclick=()=>{productReset?.();productReset=null;shopAction(root,st)};
  }
  const books=[['Kỹ năng phân tích hồ sơ','Một hồ sơ pháp lý cần được sắp xếp theo trình tự thời gian. Tách lời trình bày của khách, tài liệu đã kiểm tra và điểm cần xác minh. Việc này giúp xác định vấn đề pháp lý và chọn nguồn luật áp dụng.'],['Tư duy phản biện','Khi đọc một tài liệu, hãy đặt câu hỏi về nguồn gốc, độ tin cậy, bối cảnh và giả thiết thay thế. Một kết luận có sức thuyết phục nếu người đọc có thể kiểm tra được căn cứ.'],['Quản trị thời gian','Làm việc theo từng mốc ưu tiên, chia nhiệm vụ lớn thành việc nhỏ, bảo lưu thời gian kiểm tra. Một nhật ký công việc tốt giúp phối hợp với đồng nghiệp và không bỏ sót yêu cầu.']];
  function activity(root,action,title,guide){
    const d=data(),done=d.life.done[action],block=D.activityBlocked(d,action);
    root.innerHTML='<h3>'+safe(title)+'</h3><p>'+safe(guide)+'</p><button id="activityStart" class="indoor-primary" '+(block?'disabled':'')+'>'+(block?safe(block):done?'Thực hiện lại · không cộng thưởng lần nữa':'Bắt đầu · +2 EXP')+'</button><p id="activityStep" role="status"></p>';
    PNLCinematic.mount(root,{profile,npc:action==='read'?'Thủ thư':'Huấn luyện viên',npcIndex:2,scene:layout.art,line:guide});
    $r('#activityStart').onclick=()=>{if(activityBusy||moving)return;const rewarded=!!data().life.done[action];activityBusy=true;$r('#activityStart').disabled=true;const actor=$r('#indoorActor'),step=$r('#activityStep');actor.dataset.action=action;step.textContent=action==='read'?'Đang đọc tài liệu…':action==='yoga'?'Đang thực hiện buổi yoga mô phỏng…':'Đang thực hiện buổi tập mô phỏng…';const stamp=turn;
     activityTimer=setTimeout(()=>{activityTimer=null;if(!valid()||turn!==stamp)return;try{D.lifeAction(id,action,day);refresh();step.textContent=rewarded?'✓ Hoàn thành lần nữa.':'✓ Hoàn thành · +2 EXP đời sống.';$r('#activityStart').disabled=Boolean(D.activityBlocked(data(),action));$r('#activityStart').textContent='Thực hiện lại · không cộng thưởng lần nữa'}catch(e){step.textContent=e.message;$r('#activityStart').disabled=false}finally{activityBusy=false;delete actor.dataset.action}},3400);
    };
  }
  function serviceAction(root,st){
   if(st==='waiting'){if(!redesigned(room))$r('#indoorActor').classList.add('indoor-seated');root.innerHTML='<h3>Ghế chờ</h3><p>Ngồi nghỉ trong sảnh, sau đó đến quầy dịch vụ.</p>';return}
   if(place==='gym'){
    if(st==='exercise'){activity(root,'gym','Tập gym','Chọn một buổi vận động mô phỏng tại phòng tập. Có thể tập lại; điểm thưởng chỉ ghi nhận lần đầu trong ngày.');return}
    if(st==='yoga'){activity(root,'yoga','Tập yoga','Thực hiện buổi thư giãn mô phỏng trong khu yoga. Đây là hoạt động trò chơi, không phải hướng dẫn tập luyện thực tế.');return}
    root.innerHTML='<h3>Trung tâm vận động</h3><p>Chạm vào khu gym hoặc yoga để bắt đầu.</p>';if(st==='desk')PNLCinematic.mount(root,{profile,npc:'Huấn luyện viên',npcIndex:2,scene:layout.art,line:'Chào bạn! Hôm nay bạn muốn tập gym hay yoga?' });return;
   }
   if(place==='library'||place==='school'){
    if(st==='shelves'||st==='classroom'){root.innerHTML='<h3>Chọn tài liệu</h3>'+books.map((b,i)=>'<button class="indoor-book" data-book="'+i+'">'+safe(b[0])+'</button>').join('');root.querySelectorAll('[data-book]').forEach(b=>b.onclick=()=>{chosenBook=Number(b.dataset.book);feedback('Đã chọn '+books[chosenBook][0]+'. Đến khu tự học để đọc.')});return}
    if(st==='reading'){activity(root,'read',books[chosenBook][0],books[chosenBook][1]);return}
    if(st==='desk'){if(place==='school'){onSpecial?.(root,place,refresh);return}root.innerHTML='<h3>Quầy thủ thư</h3>';PNLCinematic.mount(root,{profile,npc:'Thủ thư',npcIndex:2,scene:layout.art,line:'Mời bạn chọn tài liệu ở kệ và ngồi tại bàn đọc. Có thể đọc bao nhiêu lần tùy ý; thưởng một lần mỗi ngày.'});return}
    root.innerHTML='<h3>'+safe(layout.title)+'</h3><p>Chọn tài liệu hoặc đi tới bàn đọc.</p>';return;
   }
   if(place==='post'){
    if(st==='parcel'||st==='checkout'){shopAction(root,st);return}
    if(st==='desk'){const d=data(),assigned=d.today.tasks.mail==='assigned';root.innerHTML='<h3>Quầy gửi thư</h3><p>'+(assigned?'Phong bì H-002 đã niêm kín. Gửi bảo đảm theo phiếu công việc.':'Không có phong bì công việc cần gửi lúc này.')+'</p>'+(assigned?'<button data-post="registered">Gửi bảo đảm, lấy biên nhận</button>':'');const cine=PNLCinematic.mount(root,{profile,npc:'Nhân viên bưu điện',npcIndex:2,scene:layout.art,line:assigned?'Mời gửi phong bì H-002 theo dịch vụ bảo đảm.':'Chào bạn. Có thể mua bưu phẩm ở quầy bên cạnh.'});root.querySelectorAll('[data-post]').forEach(b=>b.onclick=()=>{try{D.advance(id,'mail','assigned','sent',day);refresh();serviceAction(root,st);feedback('Đã gửi thư và nhận biên nhận. Quay về VPCC để bàn giao.')}catch(e){feedback(e.message)}});PNLPractice.mountLawStation(root,id,place,st,refresh,profile);return}
    root.innerHTML='<h3>Bưu điện</h3><p>Quầy gửi thư, bưu phẩm và khu chờ.</p>';return;
   }
   if(place==='gas'){
    if(st==='convenience'||st==='checkout'){shopAction(root,st);return}
    if(st==='pump'){onSpecial?.(root,place,refresh);return}
    root.innerHTML='<h3>Trạm xăng</h3><p>Tham quan khu bơm xăng hoặc mua đồ ở cửa hàng tiện lợi.</p>';return;
   }
  }
  function cafeAction(root,st){const d=data();if(st==='table'){$r('#indoorActor').classList.add('indoor-seated');const bought=d.today.cashSpent?.cafe||d.today.spent?.cafe;root.innerHTML='<h3>Bàn cà phê</h3><p>'+(d.today.cafeVisited?'Đã thưởng thức đồ uống hôm nay · +1 EXP.':bought?'Mời bạn thưởng thức đồ uống.':'Hãy tới quầy gọi đồ trước.')+'</p>'+(bought?'<button class="indoor-primary" id="cafeEnjoy">Thưởng thức</button>':'');$r('#cafeEnjoy')?.addEventListener('click',()=>{try{if(moving||at!=='table')return;D.markCafeVisit(id,day);refresh();cafeAction(root,st);feedback(d.today.cafeVisited?'Đã thưởng thức cà phê.':'Đã thưởng thức cà phê · +1 EXP đời sống.')}catch(e){feedback(e.message)}});return}
   if(st!=='order'){root.innerHTML='<h3>Quán cà phê</h3><p>Đi tới quầy để nói chuyện với nhân viên và gọi đồ uống.</p>';return}
   const bought=d.today.cashSpent?.cafe||d.today.spent?.cafe;
   root.innerHTML='<h3>Nhân viên quán</h3><p>Chào bạn! Bạn muốn dùng đồ uống nào?</p>'+(d.today.tasks.coffee==='assigned'?'<button id="indoorOfficeCoffee">Nhận 01 ly cho văn phòng · miễn phí</button>':'')+D.cafeMenu.map(m=>'<div class="indoor-product"><span class="indoor-product-icon">☕</span><div><b>'+safe(m.name)+'</b><small>'+dollar(m.cost)+'</small></div><button data-coffee="'+m.id+'" '+(d.cash<m.cost?'disabled':'')+'>Mua</button></div>').join('');
   const drama=PNLCinematic.mount(root,{profile,npc:'Nhân viên quán',npcIndex:2,scene:layout.art,line:bought?'Mời bạn tới bàn thưởng thức đồ uống.':'Chào bạn! Bạn muốn gọi thức uống nào?' });
   $r('#indoorOfficeCoffee')?.addEventListener('click',()=>{try{D.advance(id,'coffee','assigned','picked',day);refresh();cafeAction(root,st);feedback('Đã nhận 01 ly để bàn giao VPCC.')}catch(e){feedback(e.message)}});
   root.querySelectorAll('[data-coffee]').forEach(b=>b.onclick=()=>{try{D.buyCafe(id,b.dataset.coffee,day);refresh();cafeAction(root,st);feedback('Đã thanh toán. Mời bạn đến bàn cà phê.')}catch(e){feedback(e.message)}});PNLPractice.mountLawStation(root,id,place,st,refresh,profile);
  }
  function cinemaAction(root,st){const d=data(),film=D.filmFor(day);if(st==='door'){if(!D.ticketOwned(d)){root.innerHTML='<h3>Soát vé</h3><p>Bạn cần mua vé tại quầy trước khi vào phòng chiếu.</p>';return}if(D.blocked(d,'personal',35)){root.innerHTML='<h3>Soát vé</h3><p>'+safe(D.blocked(d,'personal',35))+'</p>';return}root.innerHTML='<h3>Soát vé</h3><p>Vé hợp lệ · '+safe(film.title)+'</p><button id="enterHall" class="indoor-primary">Vào phòng chiếu</button>';$r('#enterHall').onclick=()=>{room='hall';layout=layouts.hall;at='exit';renderScene()};return}
   if(st==='ticket'||st==='snack'){const items=D.venueCatalog.cinema.filter(m=>m.station===st);root.innerHTML='<h3>'+safe(layout.points[st][2])+'</h3>'+(st==='ticket'?'<p>Suất chiếu hôm nay: <b>'+safe(film.title)+'</b></p>':'')+items.map(m=>'<div class="indoor-product"><span class="indoor-product-icon">'+m.icon+'</span><div><b>'+safe(m.name)+'</b><small>'+dollar(m.price)+'</small></div><button data-cinema="'+m.id+'" '+(m.daily&&D.ticketOwned(d)?'disabled':'')+'>'+(m.daily&&D.ticketOwned(d)?'Đã có vé':'Mua')+'</button></div>').join('');root.querySelectorAll('[data-cinema]').forEach(b=>b.onclick=()=>{try{const m=b.dataset.cinema;D.venueCheckout(id,'cinema',{[m]:1},receiptId(),day);refresh();cinemaAction(root,st);feedback('✓ Đã mua '+D.venueCatalog.cinema.find(x=>x.id===m).name)}catch(e){feedback(e.message)}});return}
   root.innerHTML='<h3>Suất chiếu hôm nay</h3><p><b>'+safe(film.title)+'</b></p><p>Đi tới quầy mua vé, chọn bỏng và nước nếu muốn, rồi đến cửa phòng chiếu.</p>';
  }
  function hallAction(root,st){
   if(st!=='seat'){root.innerHTML='<h3>Phòng chiếu</h3><p>Đi vào ghế ngồi để bắt đầu xem phim.</p>';return}
   const d=data(),film=D.filmFor(day),state={film,index:0,second:0,playing:false};filmState=state;$r('#indoorActor').classList.add('indoor-seated');
   root.innerHTML='<h3>'+safe(film.title)+'</h3><p id="filmStory">'+safe(film.story[0])+'</p><p id="filmTime">00:00 / 00:30</p><button id="filmControl" class="indoor-primary">Bắt đầu xem</button><small>'+(d.today.filmWatched?'Đã ghi nhận xem phim hôm nay.':'Xem hết phim · +2 EXP đời sống · 30 giây.')+'</small>';
   const screen=$r('#filmProjection');function frame(){if(!valid()||filmState!==state)return;const i=Math.min(2,Math.floor(state.second/10));if(!screen.querySelector('img')||i!==state.index){state.index=i;screen.innerHTML='<img src="'+A+film.frames[i]+'" alt="">';$r('#filmStory').textContent=film.story[i]}$r('#filmTime').textContent='00:'+String(state.second).padStart(2,'0')+' / 00:30'}
   frame();
   $r('#filmControl').onclick=()=>{if(state.playing){haltFilm();$r('#filmControl').textContent='Tiếp tục';return}if(state.second>=30)return;state.playing=true;$r('#filmControl').textContent='Tạm dừng';interval=setInterval(()=>{if(!valid()||filmState!==state||at!=='seat'||moving){haltFilm();return}state.second++;frame();if(state.second>=30){haltFilm();try{D.markFilm(id,day,film.id);refresh();$r('#filmControl').textContent='Xem lại';state.second=0;state.index=-1;feedback('Đã lưu hoạt động xem phim hôm nay · +2 EXP đời sống (một lần/ngày).')}catch(e){feedback(e.message)}}},1000)};
  }
  renderScene();return {refresh,seatForLesson,dispose:()=>{productReset?.();productReset=null;if(guestTimer)clearInterval(guestTimer);if(activityTimer)clearTimeout(activityTimer);PNLCinematic.stop();haltFilm();turn++}};
 }
 return {layouts,route,floorGroups,mount};
})();
