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
 const leisure={cafe:{name:'Cà phê cá nhân',cost:20},shop:{name:'Mua sắm',cost:25},cinema:{name:'Xem phim',cost:30}};
 const date=(now=new Date())=>{const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);return ['year','month','day'].map(k=>p.find(x=>x.type===k).value).join('-')};
 const key=id=>'pnl.nvvp.daily.v1.'+id;
 const oldKey=id=>'pnl.nvvp.v1.'+id;
 const record=()=>({tasks:Object.fromEntries(tasks.map(t=>[t.id,'new'])),spent:{}});
 function parse(raw){if(!raw)return null;return JSON.parse(raw)}
 function career(id){const a=parse(localStorage.getItem(oldKey(id)));if(!a)return {hired:false,bonus:false,done:false,stage:'new'};if(a.version!==1||typeof a.hired!=='boolean'||typeof a.bonus!=='boolean'||typeof a.done!=='boolean'||!tasks[0].stages.includes(a.stage)||a.done!==(a.stage==='done')||(a.hired?(!Number.isInteger(a.score)||a.score<3||a.score>5||a.bonus!==(a.score===5)):(a.score!==null||a.bonus||a.done||a.stage!=='new')))throw Error('Hồ sơ tuyển dụng không hợp lệ. Dữ liệu vẫn được giữ nguyên.');return a}
 function validate(o){if(!o||o.version!==1||!o.days||typeof o.days!=='object'||Array.isArray(o.days))return false;
 return Object.entries(o.days).every(([day,d])=>/^\d{4}-\d{2}-\d{2}$/.test(day)&&d&&d.tasks&&d.spent&&tasks.every(t=>t.stages.includes(d.tasks[t.id]))&&Object.keys(d.tasks).length===tasks.length&&Object.keys(d.spent).every(k=>k in leisure&&d.spent[k]===leisure[k].cost))}
 function load(id,now=date()){
  const c=career(id),raw=localStorage.getItem(key(id));let ledger=raw?parse(raw):{version:1,days:{}};
  if(!validate(ledger))throw Error('Không đọc được nhật ký ngày. Dữ liệu cũ không bị ghi đè.');
  const latest=Object.keys(ledger.days).sort().at(-1);const day=latest&&latest>now?latest:now;
  if(!ledger.days[day]){ledger.days[day]=record();
    // Preserve an unfinished original photocopy once on the first day of the new module.
    if(!raw&&c.hired&&!c.done&&tasks[0].stages.includes(c.stage))ledger.days[day].tasks.photo=c.stage;
  }
  let jobs=0,spent=0;for(const d of Object.values(ledger.days)){jobs+=tasks.filter(t=>d.tasks[t.id]==='done').length;spent+=Object.values(d.spent).reduce((a,b)=>a+b,0)}
  const base=Number(c.bonus)*10+Number(c.done),total=base+jobs*5;
  return {id,c,ledger,day,today:ledger.days[day],completed:tasks.filter(t=>ledger.days[day].tasks[t.id]==='done').length,total,balance:total-spent,spent,base,raw}
 }
 function save(s){if(localStorage.getItem(key(s.id))!==s.raw)throw Error('Tiến độ vừa thay đổi ở cửa sổ khác. Vui lòng thử lại.');if(!validate(s.ledger))throw Error('Nhật ký không hợp lệ.');localStorage.setItem(key(s.id),JSON.stringify(s.ledger));return load(s.id)}
 function touch(id){const s=load(id);if(s.c.hired&&(!s.raw||!parse(s.raw).days[s.day]))return save(s);return s}
 function advance(id,taskId,expected,next,expectedDay){const s=load(id),t=tasks.find(x=>x.id===taskId);if(!s.c.hired)throw Error('Hãy hoàn thành tuyển dụng trước.');if(s.day!==expectedDay)throw Error('Đã sang ngày mới. Hãy mở lại nhiệm vụ.');if(!t||s.today.tasks[taskId]!==expected||t.stages.indexOf(next)!==t.stages.indexOf(expected)+1)throw Error('Trạng thái đã thay đổi hoặc không đúng trình tự.');s.today.tasks[taskId]=next;return save(s)}
 function buy(id,place,expectedDay){const s=load(id),p=leisure[place];if(!p)throw Error('Địa điểm chưa mở.');if(s.day!==expectedDay)throw Error('Đã sang ngày mới, hãy mở lại cửa hàng.');if(s.today.spent[place])throw Error('Bạn đã trải nghiệm dịch vụ này hôm nay.');if(s.balance<p.cost)throw Error('Chưa đủ EXP khả dụng.');s.today.spent[place]=p.cost;return save(s)}
 function readPosition(id){try{return localStorage.getItem('pnl.city.position.v1.'+id)||'center'}catch{return 'center'}}
 function position(id,node){try{localStorage.setItem('pnl.city.position.v1.'+id,node)}catch{}}
 return {tasks,leisure,date,career,load,touch,advance,buy,readPosition,position};
})();