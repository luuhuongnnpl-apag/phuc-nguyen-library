'use strict';
// Hạ's assignments share the office floor, controls, character and ledger.
const PNLHa=(()=>{
 const base=new URL('.',document.currentScript.src);
 const places={ha:'CCV Hạ',photo:'Máy photocopy',internDesk:'Bàn tập sự',archive:'Lưu trữ · Vy',sign:'Kế toán · Hằng'};
 let source,atStation;
 const fresh=(item,practiceOnly=false)=>({caseId:item.id,cursor:1,n:1,marks:[],resolved:[],practiceOnly});
 function check(item){
  const t=source?.[item.id];
  if(!t||t.quest_id!==item.id||t.assigned_by!=='CCV Hạ'||t.total_steps!==item.totalSteps||
     t.steps.length!==t.total_steps||t.steps.at(-1).station!=='ha'||
     t.steps.some((s,i)=>s.step!==i+1||!places[s.station]||!s.label||!t.stepText[s.step]?.action||
        (s.step<t.total_steps&&s.next!==s.step+1))||
     t.traps.length!==item.scores.length||t.traps.some((v,i)=>!t.steps[v.step_ref-1]||
       v.choices.filter(c=>c.is_correct).length!==1||v.choices.length!==item.scores[i].length||
       v.choices.some((c,j)=>c.expDelta!==item.scores[i][j])))throw Error('Không khớp kịch bản hồ sơ '+item.number+'.');
  return t
 }
 function transition(item,entry,event){
  const task=check(item),old=entry.state||fresh(item);
  if(event.type==='replay'&&old.n===27&&entry.award)return fresh(item,true);
  const n=old.cursor,s=task.steps[n-1];
  if(!s||!atStation?.(item.id,s.station)||n!==old.n||s.station!==event.station||event.step!==n||event.action!==s.action||
     !Array.isArray(old.marks)||!Array.isArray(old.resolved)||!!entry.award!==!!old.practiceOnly)
   throw Error('Hãy đến đúng nơi và kiểm tra lại bước đang làm.');
  // Legacy cursors represent the completed prefix. Every new action appends
  // exactly one handover, and retrying a decision leaves that prefix intact.
  const history=old.handoffs??task.steps.slice(0,n-1).map(x=>x.action);
  if(history.length!==n-1||history.some((x,i)=>task.steps[i].action!==x)||
     task.traps.some((t,i)=>t.step_ref<n&&(!old.resolved.includes(i)||!item.scores[i].includes(old.marks[i]))))
   throw Error('Chưa đủ xác nhận ở bước trước.');
  const q={...old,caseId:item.id,marks:[...old.marks],resolved:[...old.resolved],handoffs:[...history]};
  const index=task.traps.findIndex((t,i)=>t.step_ref===n&&!q.resolved.includes(i));
  if(index>=0){
   const c=task.traps[index].choices[event.choice];
   if(event.type!=='answer'||event.index!==index||!Number.isInteger(event.choice)||!c)throw Error('Hãy hoàn tất lựa chọn trước.');
   q.marks[index]??=c.expDelta;
   if(c.is_correct)q.resolved.push(index)
  }else{
   if(event.type!=='confirm')throw Error('Cần xác nhận thao tác tại chỗ.');
   q.handoffs.push(s.action);
   q.n=s.next??27;q.cursor=s.next??n
  }
  return q
 }
 function mount(host){
  let item,task,q,entry,version,step,focus=false,folded=false,feedback='',bad=false,busy=false;
  atStation=(id,station)=>item?.id===id&&focus&&host.near(station)&&host.ready();
  const panel=document.createElement('aside');
  panel.id='haPanel';panel.hidden=true;panel.setAttribute('aria-label','Hồ sơ đang thực hiện');
  const style=document.createElement('link');
  style.rel='stylesheet';style.href=new URL('ha-office.css?v=ha27',base);
  document.head.append(style);document.body.append(panel);
  function add(tag,text,cls='',parent=panel){
   const e=document.createElement(tag);e.className=cls;e.textContent=text;parent.append(e);return e
  }
  function button(label,fn,cls='',parent=panel){
   const b=add('button',label,cls,parent);b.type='button';
   b.onclick=()=>{if(b.isConnected&&!busy)fn()};return b
  }
  function sync(d){
   entry=d.ledger[item.id]||{revision:0};version=d.ledger.internSelection?.version??0;
   q=entry.state||fresh(item);
   if(q.n===27){
    d=PNLDaily.saveHaCase(d.id,entry.revision,item.id,version,{type:'replay'});
    entry=d.ledger[item.id];q=entry.state
   }
   step=task.steps[q.cursor-1];
   if(!step||q.n!==step.step)throw Error('Không đọc được bước đang làm. Tiến độ cũ được giữ nguyên.')
  }
  async function start(selected){
   if(busy)return;
   busy=true;
   try{
    if(!source){
     const r=await fetch(new URL('ha-quests.json?v=ha27',base));
     if(!r.ok)throw Error('Chưa tải được kịch bản. Hãy gặp lại Hạ.');
     source=await r.json()
    }
    const d=host.read();
    if(PNLDaily.activeInternCase(d.ledger)!==selected.id)throw Error('Hồ sơ đã thay đổi. Hãy tải lại.');
    task=check(selected);item=selected;sync(d);host.close();host.refresh();
    panel.hidden=false;document.body.classList.add('ha-active');feedback='';folded=false;
    arrive()
   }catch(err){item=step=null;host.close();host.notify(err.message+' Hãy thử lại tại bàn Hạ.')}
   finally{busy=false}
  }
  function arrive(){
   if(!step)return;
   focus=host.near(step.station);if(focus)folded=false;
   host.focus(focus?step.station:null);draw()
  }
  function leave(){
   if(!focus)return;
   focus=false;host.focus(null);draw()
  }
  function move(){
   leave();host.walk(step.station)
  }
  function act(event){
   if(!focus||!host.near(step.station)||!host.ready())return;
   busy=true;
   try{
    const d=PNLDaily.saveHaCase(host.id,entry.revision,item.id,version,
      {...event,step:step.step,station:step.station,action:step.action});
    feedback='';bad=false;
    if(event.type==='answer'){
     const c=task.traps[event.index].choices[event.choice];
     feedback=c.feedback;bad=!c.is_correct
    }
    if(d.ledger[item.id].state.n===27){
     const score=d.ledger[item.id].state.marks.reduce((a,v)=>a+v,0);
     const result='Hồ sơ '+item.number+' · '+item.totalSteps+'/'+item.totalSteps+' · '+score+' EXP'+
       (q.practiceOnly?' (luyện lại, không cộng thêm)':' · Đã ghi nhận');
     item=step=null;focus=false;panel.hidden=true;document.body.classList.remove('ha-active','ha-folded');
     host.focus(null);host.refresh();host.notify(result);return
    }
    sync(d);host.refresh();arrive()
   }catch(err){bad=true;feedback=err.message;draw()}
   finally{busy=false}
  }
  function draw(){
   if(!step)return;
   panel.replaceChildren();panel.scrollTop=0;
   const n=q.cursor,where=places[step.station],caption='Hồ sơ '+item.number+' · '+n+'/'+item.totalSteps;
   document.body.classList.toggle('ha-folded',folded);
   const header=add('header','');
   const toggle=button(caption+(folded?'  ＋':'  −'),()=>{
    folded=!folded;
    if(folded){focus=false;host.focus(null);draw()}else arrive()
   },'ha-toggle',header);
   toggle.setAttribute('aria-expanded',String(!folded));
   if(folded)return;
   add('span','CCV Hạ'+(q.practiceOnly?' · Luyện lại':''),'',header);
   add('h2',item.subject,'',header);
   const progress=add('progress','','',header);progress.max=item.totalSteps;progress.value=n;
   const body=add('section','');
   const place=add('strong',where+' · '+host.roomName(step.station),'ha-place',body);
   place.dataset.station=step.station;
   const stage=task.stages.find(a=>a.steps.includes(n))?.name.replaceAll('bẫy pháp lý','tình huống').replace(/^(B?\d+\.\s*)/,'');
   const hint=focus?stage||step.label:item.number==='13'&&n===11?'Đến máy photocopy để sao đủ các trang':step.label;
   add('h3',hint,'',body);
   if(!focus){
    button(host.direction(step.station),move,'ha-go',body)
   }else if(!host.ready()){
    add('p','Đang đón khách…','',body)
   }else{
    const index=task.traps.findIndex((t,i)=>t.step_ref===n&&!q.resolved.includes(i));
    if(feedback){
     const output=add('p',feedback,bad?'ha-bad':'ha-ok',body);output.setAttribute('role','status')
    }
    if(index>=0){
     const t=task.traps[index];
     add('p',t.description,'ha-question',body);
     const choices=t.choices.map((c,j)=>({c,j}));
     if((n+index)%2)choices.reverse();
     for(const {c,j} of choices){
      const b=button(c.label,()=>act({type:'answer',index,choice:j}),'ha-choice',body);
      b.dataset.choice=j
     }
    }else{
     const line=task.stepText[n];
     const actor=line.actor.replace('Nhân vật (ĐGH)',host.name).replace(/^NPC /,'').replace('Lễ tân','Linh').replace('Kế toán','Hằng').replace('Lưu trữ','Vy');
     const text=line.action.split('Lời thoại: ').at(-1).replace(/(^"|"$)/g,'').replaceAll('\\','')
       .replace(/ là \[[XY]\] đồng/g,'').replace(' (nói đời sống)','').replace(' (Mini-game rà soát đầu vào)','').replace('từ chối bẫy','kiểm tra hồ sơ');
     const card=add('article','','',body);add('strong',actor,'',card);add('p',text,'',card);
     button(step.label,()=>act({type:'confirm'}),'ha-confirm',body)
    }
   }
   const info=add('details','','',body);
   add('summary','Tài liệu và tiến độ','',info);
   add('p','Điểm lựa chọn lần đầu: '+q.marks.reduce((a,v)=>a+(v||0),0)+' EXP','',info);
   const list=add('ul','','',info);
   for(const doc of task.required_documents)add('li',doc.name,'',list);
   if(n>1)add('p','Đã thực hiện · '+task.steps[n-2].label,'',info);
   if(task.legal_basis?.length){
    add('p',task.legal_basis.join(' · '),'',info);
    add('p','Áp dụng theo ngày hiệu lực tại thời điểm mô phỏng.'+(task.legal_basis.some(v=>v.includes('04/2026/QH16'))?' Luật số 04/2026/QH16 có hiệu lực từ 01/01/2027.':''),'',info)
   }
  }
  return {start,arrive,leave,draw,get active(){return !!step},get target(){return step?.station},
   get focused(){return focus},get number(){return item?.number},get n(){return step?.step}}
 }
 return {mount,transition}
})();
