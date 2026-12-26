'use strict';
const fs=require('node:fs'), os=require('node:os'), path=require('node:path');
const assert=require('node:assert/strict');
const {compile,load,build}=require('./vpcc.cjs');
const base=load(), before=compile(base,[]).counts;
const requests=['05','08','11'].map((number,i)=>{
 const item=base.table.find(x=>x.number===number), id=item.id+'_test';
 const script=JSON.parse(JSON.stringify(base.records[number]||base.quests[item.id]));
 const test={approved:true,id,station:item.station,number:String(97+i),subject:item.subject,parties:item.parties,script};
 if(item.station==='ha')script.quest_id=id;else test.scores=item.scores;
 return test
});
const [a,b,c]=requests;
for(const bad of [{...a,approved:false},{...a,number:'01'},{...c,station:'reception'},
 {...a,id:b.id},{...a,scores:[]},{...a,subject:'<b>x</b>'},{...c,script:{...c.script,steps:[]}},
 {...c,script:{...c.script,assigned_by:'khác'}},{...a,script:{...a.script,signs:[]}}])
 assert.throws(()=>compile(base,[b,bad]));
assert.throws(()=>compile(base,[a,a]));
const cwd=process.cwd(),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'pnl-test-'));
try{
 for(const file of ['assets/pnl-city/practice.js','assets/pnl-city/ha-quests.json','assets/pnl-city/ha-office.js',
  'ccv-tap-su-01/dossiers.js','phong-thuc-hanh.html','hanh-trinh-nghe-luat-3d.html','ccv-tap-su-01/index.html']){
  fs.mkdirSync(path.dirname(path.join(tmp,file)),{recursive:true});fs.copyFileSync(file,path.join(tmp,file))
 }
 process.chdir(tmp);delete process.env.GITHUB_STEP_SUMMARY;
 const dir='data/tthnnl/approved';
 fs.mkdirSync(dir,{recursive:true});
 for(const pack of requests)fs.writeFileSync(dir+'/'+pack.number+'.json',JSON.stringify(pack));
 build();
 const next=load(),after=compile(next,[]).counts;
 for(const name in before)assert.equal(after[name],before[name]+1);
 for(const r of requests)assert.equal(next.table.find(t=>t.id===r.id).station,r.station);
 for(const r of base.table)assert.equal(JSON.stringify(next.table.find(t=>t.id===r.id)),JSON.stringify(r));
 console.log('VPCC · 3 tuyến thử trong thư mục tạm, giữ nguyên hồ sơ cũ, chặn 10 đầu vào sai')
}finally{process.chdir(cwd);fs.rmSync(tmp,{recursive:true,force:true})}
