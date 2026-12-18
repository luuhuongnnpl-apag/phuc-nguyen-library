const assert=require('node:assert/strict'),fs=require('fs');
const m=new Map(),localStorage={getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v)};
let now='2026-12-18';
const D=eval(fs.readFileSync(require('path').join(__dirname,'../assets/pnl-city/nvvp-daily.js'),'utf8').replace('now=new Date()','now=new Date(nowDate())')+';PNLDaily');
function nowDate(){return now+'T04:00:00Z'}
const id='city-test';
m.set('pnl.nvvp.v1.'+id,JSON.stringify({version:1,hired:true,score:5,bonus:true,done:true,stage:'done'}));
assert.deepEqual([49,50,149,150].map(v=>D.levelOf(v)),[1,2,2,3]);
let s=D.touch(id);assert.equal(s.total,11);
D.waitUntil(id,480,now);
for(const j of D.deskJobs(now)){
 assert.throws(()=>D.submitDesk(id,j[0],-1,now));
 s=D.submitDesk(id,j[0],j[4],now);
 assert.throws(()=>D.submitDesk(id,j[0],j[4],now));
}
assert.equal(s.total,11+D.deskJobs(now).length*5);
D.position(id,'academy');
let start=s.total;
for(const c of D.skillCourses){
 D.touch(id);D.waitUntil(id,1050,now);
 if(c.id==='client')assert.throws(()=>D.completeSkill(id,'cc1',[1,0],now));
 let answers=c.questions.map(q=>q.correct);
 s=D.completeSkill(id,c.id,answers,now);
 assert.throws(()=>D.completeSkill(id,c.id,answers,now));
 now='2026-12-'+(+now.slice(-2)+1);
}
assert.equal(D.touch(id).total,start+45);assert.equal(s.level,2);
console.log(D.tracks.map(t=>D.pathStatus(s,t)),D.deskJobs('2026-12-19').length)
const cases=new Set();
for(let i=1;i<=31;i++){
 now='2027-01-'+String(i).padStart(2,'0');
 const jobs=D.deskJobs(now);if(jobs.length<5)continue;
 D.touch(id);D.waitUntil(id,480,now);
 const j=jobs[4];cases.add(j[0]);const base=D.touch(id).total;
 assert.equal(D.submitDesk(id,j[0],j[4],now).total,base+5);
 assert.throws(()=>D.submitDesk(id,j[0],j[4],now));
}
assert.equal(cases.size,3);
console.log('PASS', [...cases])
