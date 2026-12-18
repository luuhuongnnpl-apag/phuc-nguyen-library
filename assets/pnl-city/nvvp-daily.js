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
 const lifeDefs={cook:{minutes:35,reward:0},bath:{minutes:15,reward:0},tv:{minutes:30,reward:0},read:{minutes:20,reward:2},overtime:{minutes:45,reward:5},gym:{minutes:25,reward:0},sleep:{minutes:0,reward:0}};
 const blankLife=()=>({clock:1080,done:{}}),clockText=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
 const hasOvertime=day=>[1,3,5].includes(new Date(day+'T12:00:00Z').getUTCDay());
 function validLife(l){return l===undefined||l&&Number.isInteger(l.clock)&&l.clock>=1080&&l.clock<=1380&&l.done&&typeof l.done==='object'&&!Array.isArray(l.done)&&Object.entries(l.done).every(([k,v])=>Object.hasOwn(lifeDefs,k)&&v===true)&&(!l.done.sleep||l.clock===1380)}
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
 function validate(o){if(!o||o.version!==1||!o.days||typeof o.days!=='object'||Array.isArray(o.days))return false;
 return Object.entries(o.days).every(([day,d])=>/^\d{4}-\d{2}-\d{2}$/.test(day)&&d&&d.tasks&&d.spent&&validLife(d.life)&&tasks.every(t=>t.stages.includes(d.tasks[t.id]))&&Object.keys(d.tasks).length===tasks.length&&Object.keys(d.spent).every(k=>k in leisure&&d.spent[k]===leisure[k].legacy)&&(!d.cashSpent||typeof d.cashSpent==='object'&&!Array.isArray(d.cashSpent)&&Object.keys(d.cashSpent).every(k=>k in leisure&&[leisure[k].cost,leisure[k].cost*1000].includes(d.cashSpent[k])&&!d.spent[k]))&&(!d.timing||typeof d.timing==='object'&&!Array.isArray(d.timing)&&Object.entries(d.timing).every(([k,t])=>tasks.some(x=>x.id===k)&&t&&Number.isSafeInteger(t.accepted)&&t.accepted>0&&d.tasks[k]!=='new'&&(t.finished===undefined||Number.isSafeInteger(t.finished)&&t.finished>=t.accepted&&d.tasks[k]==='done'))))}
 function summarize(ledger,c,day){
  let jobs=0,bonus=0,spent=0,items=0,groceries=1,kits=0,lifeBonus=0;for(const d of Object.values(ledger.days)){jobs+=tasks.filter(t=>d.tasks[t.id]==='done').length;bonus+=tasks.reduce((a,t)=>a+bonusFor(d,t.id),0);spent+=Object.entries(d.cashSpent||{}).reduce((a,[k,v])=>a+(v===leisure[k].cost*1000?v/1000:v),0);items+=Number(Boolean(d.spent.shop||d.cashSpent?.shop));groceries+=Number(Boolean(d.cashSpent?.supermarket))-Number(Boolean(d.life?.done.cook));kits+=Number(Boolean(d.cashSpent?.pharmacy));lifeBonus+=Object.entries(d.life?.done||{}).reduce((a,[k,v])=>a+(v?lifeDefs[k].reward:0),0)}
  const base=Number(c.bonus)*10+Number(c.done),total=base+jobs*5,level=levelOf(total,c.hired),today=ledger.days[day],completed=tasks.filter(t=>today.tasks[t.id]==='done').length;
  let changed=false,salary=0,todaySalary=0;
  if(c.hired){
   if(!ledger.payroll){ledger.payroll={startLevel:level,months:{},levels:{}};changed=true}
   const p=ledger.payroll,month=day.slice(0,7);
   if(!p.months[month]){p.months[month]={day,level,amount:salaryAt(level)};changed=true}
   for(let l=p.startLevel+1;l<=level;l++){if(!p.levels[l]){p.levels[l]={day,level:l,amount:salaryAt(l)};changed=true}}
   for(const r of [...Object.values(p.months),...Object.values(p.levels)]){salary+=r.amount;if(r.day===day)todaySalary+=r.amount}
  }
  const life=today.life||blankLife(),todayLifeBonus=Object.entries(life.done).reduce((a,[k,v])=>a+(v?lifeDefs[k].reward:0),0),todayBonus=tasks.reduce((a,t)=>a+bonusFor(today,t.id),0);
  return {today,completed,total,level,monthlySalary:salaryAt(level),nextLevelExp:level*levelStep,cash:salary+bonus+lifeBonus-spent,salary,bonus:bonus+lifeBonus,spent,base,items,groceries,kits,life,lifeBonus,todayLifeBonus,todayBonus:todayBonus+todayLifeBonus,todaySalary,todayIncome:todaySalary+todayBonus+todayLifeBonus,payrollChanged:changed,hasOvertime:c.hired&&hasOvertime(day)}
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
  const summary=summarize(ledger,c,day);return {id,c,ledger,day,raw,...summary}
 }
 function save(s){summarize(s.ledger,s.c,s.day);if(localStorage.getItem(key(s.id))!==s.raw)throw Error('Tiến độ vừa thay đổi ở cửa sổ khác. Vui lòng thử lại.');if(!validate(s.ledger)||!validPayroll(s.ledger.payroll))throw Error('Nhật ký không hợp lệ.');localStorage.setItem(key(s.id),JSON.stringify(s.ledger));return load(s.id)}
 function touch(id){const s=load(id);if(s.c.hired&&(!s.raw||!parse(s.raw).days[s.day]||s.payrollChanged))return save(s);return s}
 function advance(id,taskId,expected,next,expectedDay,now=Date.now()){const s=load(id),t=tasks.find(x=>x.id===taskId);if(!s.c.hired)throw Error('Hãy hoàn thành tuyển dụng trước.');if(s.day!==expectedDay)throw Error('Đã sang ngày mới. Hãy mở lại nhiệm vụ.');if(!t||s.today.tasks[taskId]!==expected||t.stages.indexOf(next)!==t.stages.indexOf(expected)+1)throw Error('Trạng thái đã thay đổi hoặc không đúng trình tự.');s.today.tasks[taskId]=next;s.today.timing??={};if(expected==='new'&&next==='assigned')s.today.timing[taskId]={accepted:now};if(next==='done'&&s.today.timing[taskId]){const t=s.today.timing[taskId];if(now>=t.accepted)t.finished=now}return save(s)}
 function buy(id,place,expectedDay){const s=load(id),p=leisure[place];if(!p)throw Error('Địa điểm chưa mở.');if(s.day!==expectedDay)throw Error('Đã sang ngày mới, hãy mở lại cửa hàng.');if(s.today.spent[place]||s.today.cashSpent?.[place])throw Error('Bạn đã trải nghiệm dịch vụ này hôm nay.');if(s.cash<p.cost)throw Error('Chưa đủ tiền trong ví.');s.today.cashSpent??={};s.today.cashSpent[place]=p.cost;return save(s)}
 function lifeAction(id,action,expectedDay){const s=load(id);if(s.day!==expectedDay)throw Error('Đã sang ngày mới. Mở lại hoạt động.');const l=s.today.life??=blankLife();if(l.done.sleep)throw Error('Nhân vật đã ngủ, hoạt động làm mới vào ngày mai.');if(action==='wait'){if(l.clock===1380)return s;l.clock=1380;return save(s)}const def=lifeDefs[action];if(!Object.hasOwn(lifeDefs,action))throw Error('Hoạt động không hợp lệ.');if(l.done[action])throw Error('Hoạt động đã hoàn thành hôm nay.');if(action==='overtime'&&!s.hasOvertime)throw Error('Hôm nay không có ca tăng ca.');if(action==='cook'&&s.groceries<1)throw Error('Hết nguyên liệu. Hãy mua giỏ thực phẩm tại siêu thị.');if(action==='sleep'&&l.clock!==1380)throw Error('Chưa đến 23:00 giờ mô phỏng.');if(action!=='sleep'&&l.clock+def.minutes>1380)throw Error('Đã gần giờ ngủ. Hãy đi ngủ đúng 23:00.');l.clock+=def.minutes;l.done[action]=true;return save(s)}
 function readPosition(id){try{return localStorage.getItem('pnl.city.position.v1.'+id)||'center'}catch{return 'center'}}
 function position(id,node){try{localStorage.setItem('pnl.city.position.v1.'+id,node)}catch{}}
 return {tasks,leisure,date,career,load,touch,advance,buy,readPosition,position,levelStep,levelOf,salaryAt,fastBonus,minutes,money,bonusFor,lifeDefs,lifeAction,clockText,hasOvertime};
})();