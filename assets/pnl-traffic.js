/* PNL usage counters. One successful create per Firebase browser UID, scope and 30-minute window.
   No name, student ID, IP, audio, or page contents are saved by this feature. */
(function(){
  const START=Date.parse("2026-12-13T00:00:00+07:00"),WINDOW=1800000;
  const slot=now=>Math.floor(now/WINDOW);
  const scopeOk=s=>typeof s==="string"&&/^(?:_site|[a-z0-9][a-z0-9-]{0,79})$/.test(s);
  const sent=new Set(),pending=new Set();
  async function record(scope){
    if(!scopeOk(scope)||document.visibilityState==="hidden")return false;
    if(!window.firebase||!firebase.apps?.length)return false;
    const u=firebase.auth().currentUser;if(!u||!u.isAnonymous)return false;
    const n=slot(Date.now()),id=u.uid+"__"+n,key="pnl-traffic:"+scope+":"+id;
    if(sent.has(key)||pending.has(key))return false;
    try{if(localStorage.getItem(key)==="1")return false}catch(_){}
    pending.add(key);
    try{
      await firebase.firestore().collection("pnl_traffic").doc(scope).collection("slots").doc(id).set({uid:u.uid,slot:n,at:firebase.firestore.FieldValue.serverTimestamp()});
      sent.add(key);try{localStorage.setItem(key,"1");const old=slot(Date.now()-2*864e5);for(let i=localStorage.length-1;i>=0;i--){const k=localStorage.key(i);if(k?.startsWith("pnl-traffic:")&&Number(k.split("__").pop())<old)localStorage.removeItem(k)}}catch(_){}
      return true
    }catch(e){if(e?.code!=="permission-denied")console.warn("PNL traffic",e?.code||e?.message);return false}
    finally{pending.delete(key)}
  }
  async function count(project,token,scope,days){
    if(scope!==null&&!scopeOk(scope))throw Error("Mã học phần không hợp lệ");
    const now=Date.now(),parent="projects/"+project+"/databases/(default)/documents"+(scope===null?"":"/pnl_traffic/"+scope);
    const query={from:[{collectionId:scope===null?"pnl_tk":"slots"}]};
    if(scope!==null&&days>0){const date=new Date(now+7*3600000);date.setUTCHours(0,0,0,0);const from=date.getTime()-7*3600000-(days-1)*86400000;
      query.where={fieldFilter:{field:{fieldPath:"slot"},op:"GREATER_THAN_OR_EQUAL",value:{integerValue:String(slot(Math.max(START,from)))}}}}
    const r=await fetch("https://firestore.googleapis.com/v1/"+parent+":runAggregationQuery",{method:"POST",headers:{"Authorization":"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({structuredAggregationQuery:{structuredQuery:query,aggregations:[{alias:"n",count:{}}]}})});
    if(!r.ok)throw Error("Không đọc được thống kê ("+r.status+")");
    const data=await r.json(),row=data.find(x=>x.result?.aggregateFields?.n);if(!row)throw Error("Phản hồi thống kê không hợp lệ");
    const n=Number(row.result.aggregateFields.n.integerValue);if(!Number.isSafeInteger(n)||n<0)throw Error("Số liệu không hợp lệ");return n
  }
  window.PNLTraffic={record,count,slot,scopeOk};
})();
