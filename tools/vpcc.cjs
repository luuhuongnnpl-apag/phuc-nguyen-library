'use strict';
// Compile approved JSON only, in the Pages workspace before browser tests.
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const city='assets/pnl-city/', vp='ccv-tap-su-01/';
const practice=city+'practice.js', dossiers=vp+'dossiers.js', ha=city+'ha-quests.json';
const office=city+'ha-office.js', folder='data/tthnnl/approved';
const read=p=>fs.readFileSync(p,'utf8');
const routes={ha:'Hạ',notary:'Oanh',tuan:'Tuấn'};
const text=s=>typeof s==='string'&&s.trim().length>0;
const rows=a=>Array.isArray(a)&&a.length>0;
const ints=Number.isSafeInteger;
const plain=(v)=>{
 if(typeof v==='string')assert(!/[<>]/.test(v),'Chỉ nhập văn bản thuần');
 if(v&&typeof v==='object')for(const [k,x] of Object.entries(v)){
  assert(!['__proto__','prototype','constructor'].includes(k)); plain(x)
 }
};
function checkHa(t,item){
 assert(t&&t.quest_id===item.id&&t.assigned_by==='CCV Hạ'&&text(t.title));
 assert(t.total_steps===item.totalSteps&&t.steps.length===t.total_steps&&t.total_steps<=26);
 assert(t.steps[0].station==='ha'&&t.steps.at(-1).station==='ha');
 assert(Array.isArray(t.required_documents)&&t.required_documents.every(d=>text(d.name)));
 if(t.legal_basis)assert(Array.isArray(t.legal_basis)&&t.legal_basis.every(text));
 t.steps.forEach((s,i)=>{
  assert.equal(s.step,i+1); assert.equal(s.next,i===t.total_steps-1?null:i+2);
  assert(['ha','photo','archive','sign','internDesk'].includes(s.station));
  assert([s.label,s.action,t.stepText[s.step].action,t.stepText[s.step].actor].every(text))
 });
 assert(rows(t.traps)&&t.traps.length===item.scores.length);
 t.traps.forEach((r,i)=>{
  assert(ints(r.step_ref)&&t.steps[r.step_ref-1]&&text(r.description));
  assert(r.choices.length>=2&&r.choices.filter(c=>c.is_correct).length===1);
  assert(r.choices.every(c=>text(c.label)&&text(c.feedback)&&typeof c.is_correct==='boolean'&&ints(c.expDelta)));
  assert.equal(JSON.stringify(r.choices.map(c=>c.expDelta)),JSON.stringify(item.scores[i]))
 })
}
function checkBatch(d,item,added){
 assert(d&&rows(d.choices)&&d.choices.length===item.scores.length);
 assert(item.scores.every(a=>a.length===2&&a.every(ints)));
 let step=0;
 for(const [n,...v] of d.choices){
  assert(ints(n)&&n>=step&&n<=26&&v.length===4&&v.every(text));step=n;
  if(added)assert([6,8,10,12,13,15,22].includes(n),'Bước lựa chọn chưa được hỗ trợ')
 }
 if(!added)return;
 assert(/^#[a-fA-F0-9]{6}$/.test(d.color));
 assert('topic law brief welcome lookup report approve explain basis result recap'.split(' ').every(k=>text(d[k])));
 assert(['checks','docs','archive'].every(k=>rows(d[k])&&d[k].every(text))&&d.archive.length===2);
 assert(rows(d.needed)&&new Set(d.needed).size===d.needed.length&&d.needed.every(n=>ints(n)&&n>=0&&n<d.checks.length));
 assert(rows(d.fields)&&d.fields.length<=5&&d.fields.every(r=>r.length===3&&r.every(text)));
 assert(ints(d.fee)&&d.fee>=0&&rows(d.services)&&d.services.every(([k,v])=>text(k)&&ints(v)&&v>=0));
 assert(Object.keys(d.cast).length&&Object.entries(d.cast).every(([k,[name,look,outfit,hair,scale]])=>
  /^[5678]$/.test(k)&&text(name)&&ints(look)&&look>=0&&look<6&&text(outfit)&&[0,1].includes(hair)&&scale>0&&Number.isFinite(scale)));
 for(const list of [d.request,d.received,d.supplement,d.signs,[d.inquiry]]){
  assert(rows(list)&&list.every(([n,s])=>ints(n)&&(d.cast[n]||(list!==d.signs&&[1,4].includes(n)))&&text(s)))
 }
}
function load(){
 const code=read(practice);
 const table=vm.runInNewContext(code+';PNLPractice.internCases');
 const records=vm.runInNewContext(read(dossiers)+';dossiers');
 return {code,table,records,quests:JSON.parse(read(ha))}
}
function compile(base,packages){
 const {code,table,records,quests}=base;
 const all=[...table], extra={}, tasks=[], h={...quests};
 const unique=new Set(),numbers=new Set();
 function check(item,added){
  const {id,number,station}=item;
  assert(Object.hasOwn(routes,station)&&text(item.subject)&&text(item.parties));
  assert(/^\d\d$/.test(number)&&!numbers.has(number),'Trùng hoặc sai số '+number);
  assert(text(id)&&!unique.has(id),'Trùng mã '+id);
  unique.add(id);numbers.add(number);
  if(station==='ha')checkHa(h[id],item);
  else if(item.scores)checkBatch(extra[number]||records[number],item,added);
  else assert(['01','02','03'].includes(number));
 }
 for(const item of all)check(item,false);
 assert(Object.keys(h).every(k=>all.some(i=>i.id===k&&i.station==='ha')));
 assert(Object.keys(records).every(k=>all.some(i=>i.number===k&&i.scores&&i.station!=='ha')));
 for(const pack of packages){
  plain(pack);
  const {approved,station,number,id,subject,parties,script}=pack;
  assert(Object.keys(pack).every(k=>['approved','station','number','id','subject','parties','script','scores'].includes(k)));
  assert(typeof station==='string'&&typeof script==='object'&&script&&!Array.isArray(script));
  assert(approved===true&&Object.hasOwn(routes,station)&&Number(number)>=18&&typeof number==='string');
  assert(typeof id==='string'&&/^quest_ccv_[a-z0-9_]+$/.test(id)&&!unique.has(id));
  const item={id,number,subject,parties,station};
  if(station==='ha'){
   assert(!Object.hasOwn(h,id)&&!Object.hasOwn(pack,'scores'));h[id]=script;
   item.totalSteps=script.total_steps;
   item.scores=script.traps.map(r=>r.choices.map(c=>c.expDelta))
  }else{
   assert(!Object.hasOwn(records,number));
   assert(Object.keys(script).every(k=>Object.hasOwn(records['05'],k)),'Cần duyệt riêng cơ chế mới');
   item.scores=pack.scores;extra[number]=script
  }
  check(item,true);all.push(item);
  tasks.push('staff['+JSON.stringify(station)+'].tasks.push('+JSON.stringify([id,subject,[item]])+');')
 }
 const counts=Object.fromEntries(Object.keys(routes).map(k=>[routes[k],all.filter(x=>x.station===k).length]));
 const anchor='const casesFor=';
 assert(code.includes(anchor));
 return {counts,extra,h,code:code.replace(anchor,()=>tasks.join('\n')+'\n'+anchor)}
}
function build(){
 const files=fs.existsSync(folder)?fs.readdirSync(folder).filter(x=>x.endsWith('.json')).sort():[];
 const base=load();
 const {counts,extra,h,code}=compile(base,files.map(f=>JSON.parse(read(folder+'/'+f))));
 if(files.length){
  const out={[practice]:code};
  if(Object.keys(extra).length)out[dossiers]=read(dossiers)+'\nObject.assign(dossiers,'+JSON.stringify(extra)+');\n';
  if(Object.keys(h).length!==Object.keys(base.quests).length)out[ha]=JSON.stringify(h);
  const version=createHash('sha256').update(JSON.stringify(out)).digest('hex').slice(0,16);
  if(out[ha])out[office]=read(office).replace(/ha-quests\.json\?v=[\w-]+/g,'ha-quests.json?v='+version);
  for(const page of ['phong-thuc-hanh.html','hanh-trinh-nghe-luat-3d.html',vp+'index.html']){
   out[page]=read(page).replace(/(practice|dossiers|ha-office)\.js\?v=[\w-]+/g,(_,k)=>k+'.js?v='+version);
   assert(out[page].includes('practice.js?v='+version));
   if(out[ha]&&page==='hanh-trinh-nghe-luat-3d.html')assert(out[page].includes('ha-office.js?v='+version)&&out[office].includes('ha-quests.json?v='+version));
   if(out[dossiers]&&page===vp+'index.html')assert(out[page].includes('dossiers.js?v='+version))
  }
  for(const [path,body] of Object.entries(out))fs.writeFileSync(path,body);
  compile(load(),[])
 }
 const report=Object.entries(counts).map(([k,n])=>k+' '+n).join(' · ');
 console.log(report);
 if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,'### Hồ sơ tập sự VPCC\n\n'+report+' · '+files.length+' tệp nhập đã duyệt.\n\n')
}
if(require.main===module)build();
module.exports={load,compile,build};
