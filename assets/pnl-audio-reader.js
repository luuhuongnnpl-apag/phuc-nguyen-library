/* PNL reading mode: use the existing, permitted course source. No AI-generated
 * legal content, audio upload or additional database records. */
(function(){
"use strict";
function cleanMarkdown(text){
 return text.replace(/^---\s*\n[\s\S]*?\n---\s*\n/,"")
 .replace(/!\[[^\]]*\]\([^)]*\)/g,"").replace(/\[([^\]]+)\]\([^)]*\)/g,"$1")
 .replace(/^\s{0,3}#{1,6}\s+/gm,"").replace(/^\s*[-+*]\s+/gm,"")
 .replace(/\*\*([^*]+)\*\*/g,"$1").replace(/__([^_]+)__/g,"$1")
 .replace(/^\s*\|?\s*[:-]+(?:\s*\|\s*[:-]+)+\s*\|?\s*$/gm,"")
 .replace(/\|/g,". ").replace(/`/g,"").trim();
}
function fromTree(node){
 if(!node||typeof node!=="object")return "";
 return [node.t,node.d,node.cs,...(Array.isArray(node.b)?node.b:[]),...(Array.isArray(node.c)?node.c.map(fromTree):[])].filter(Boolean).map(String).join("\n");
}
function chunks(text){
 const output=[];for(const line of text.split(/\n+/)){let t=line.trim();while(t.length>240){let cut=Math.max(t.lastIndexOf(". ",240),t.lastIndexOf("; ",240),t.lastIndexOf(", ",240));if(cut<80)cut=t.lastIndexOf(" ",240);if(cut<1)cut=240;output.push(t.slice(0,cut+1).trim());t=t.slice(cut+1).trim()}if(t)output.push(t)}return output
}
function mount(a,api){
 const root=a.root,cid=a.cid,pane=document.createElement("section");pane.className="pnl-audio-reader";
 pane.innerHTML='<h3>Nghe nội dung học tập</h3><p>Đọc từ tài liệu học phần hiện có bằng giọng thiết bị; không phải bản thu âm đã xuất bản.</p><label>Chương <select data-r-chapter aria-label="Chọn chương"></select></label><div class="pnl-audio-actions"><button type="button" data-r-load>Hiện nội dung</button><button type="button" data-r-play disabled>▶ Đọc</button><button type="button" data-r-pause disabled>Tạm dừng</button><button type="button" data-r-stop disabled>Dừng</button></div><label>Tốc độ <select data-r-rate aria-label="Tốc độ đọc"><option value=".8">0,8×</option><option value="1" selected>1×</option><option value="1.2">1,2×</option><option value="1.5">1,5×</option></select></label><p data-r-status role="status" aria-live="polite"></p><details data-r-details hidden><summary>Văn bản được đọc</summary><pre data-r-text></pre></details>';
 root.querySelector("[data-audio-list]").after(pane);
 const q=k=>pane.querySelector("[data-r-"+k+"]"),sel=q("chapter"),areas=TL[cid]?.chapters||[];
 for(const c of areas){if(!Number.isInteger(c.n)||c.n<1)continue;const opt=document.createElement("option");opt.value=c.n;opt.textContent="Chương "+c.n+" · "+c.t;sel.append(opt)}
 const synth=window.speechSynthesis;let pieces=[],index=0,token=0,seq=0,dead=false,own=false,paused=false,current=null;
 const status=txt=>q("status").textContent=txt;
 const mode=()=>{q("play").disabled=!pieces.length||own;q("pause").disabled=!own;q("pause").textContent=paused?"Tiếp tục":"Tạm dừng";q("stop").disabled=!own};
 const stop=(silent=false)=>{token++;if(own&&synth){own=false;try{synth.cancel()}catch(e){}}paused=false;current=null;mode();if(!silent&&pieces.length)status("Đã dừng.")};
 function reset(){stop(true);seq++;pieces=[];index=0;q("details").hidden=true;q("text").textContent="";mode();status("Chọn chương rồi bấm Hiện nội dung.")}
 async function load(){
  reset();const run=seq,chapter=areas.find(c=>c.n===Number(sel.value));if(!chapter||!api.allowed(cid))return status("Không có chương được phép truy cập.");
  status("Đang lấy tài liệu nguồn…");q("load").disabled=true;let text="",source="";
  try{
   if(chapter.dyn){if(!chapter.loaded){if(!DYN_FS)throw Error("Chưa kết nối dữ liệu chương.");await dynChapter(cid,chapter)}}
   else{try{const path="noi-dung/"+cid+"/chuong-"+String(chapter.n).padStart(2,"0")+".md";const response=await fetch(path,{cache:"no-cache"});if(response.ok){const raw=await response.text();if(raw.length<=150000&&!/^\s*<!doctype|^\s*<html/i.test(raw)){text=cleanMarkdown(raw);source="Tài liệu chương trên GitHub"}}}catch(e){}}
   if(!text&&chapter.ly){text=fromTree(chapter.ly);source="Tóm tắt lý thuyết"}
   if(!text&&Array.isArray(chapter.maps)){text=chapter.maps.filter(Boolean).map(mp=>[mp.h2||mp.k,...(mp.c||[]).map(fromTree)].filter(Boolean).join("\n")).join("\n\n");source="Nội dung sơ đồ tư duy"}
   if(dead||run!==seq)return;if(!api.allowed(cid))throw Error("Không còn quyền truy cập.");
   if(!text.trim())throw Error("Chương chưa có tài liệu văn bản để đọc.");
   q("text").textContent=text;q("details").hidden=false;q("details").open=true;pieces=chunks(text);mode();status("Đã tải: "+source+". Bấm Đọc để nghe.");
  }catch(e){if(!dead&&run===seq)status(e.message||"Không tải được nội dung.")}
  finally{if(!dead&&run===seq)q("load").disabled=false}
 }
 function speak(id,voice){
  if(dead||!own||token!==id)return;if(!api.allowed(cid)){stop(true);return status("Không còn quyền truy cập học phần.")}
  if(index>=pieces.length){stop(true);index=0;return status("Đã đọc xong.")}
  const u=new SpeechSynthesisUtterance(pieces[index]);current=u;u.lang="vi-VN";u.voice=voice;u.rate=Number(q("rate").value)||1;
  status("Đang đọc đoạn "+(index+1)+"/"+pieces.length+"…");
  u.onend=()=>{if(own&&token===id){index++;speak(id,voice)}};
  u.onerror=e=>{if(own&&token===id){stop(true);status("Không phát được giọng đọc. Kiểm tra giọng tiếng Việt trên thiết bị.")}};
  try{synth.speak(u)}catch(e){stop(true);status("Không thể bắt đầu phát giọng đọc.")}
 }
 q("load").onclick=load;sel.onchange=()=>{reset();q("load").disabled=false};
 q("play").onclick=()=>{if(!pieces.length||!api.allowed(cid))return;const voices=synth?.getVoices()||[];const vietnamese=voices.filter(v=>/^vi(?:[-_]|$)/i.test(v.lang));const voice=vietnamese.find(v=>v.localService)||(FREE_HP.includes(cid)?vietnamese[0]:null);if(!voice)return status("Thiết bị chưa có giọng tiếng Việt phù hợp. Hãy cài hoặc bật giọng tiếng Việt trong cài đặt hệ điều hành; vẫn có thể xem văn bản bên dưới.");
 a.audio.pause();stop(true);index=0;own=true;mode();speak(++token,voice)};
 q("pause").onclick=()=>{if(!own||!synth)return;paused=!paused;try{paused?synth.pause():synth.resume()}catch(e){}mode();status(paused?"Đã tạm dừng.":"Đang đọc…")};
 q("stop").onclick=()=>stop();q("rate").onchange=()=>{if(own)stop();};
 if(!sel.options.length){sel.disabled=true;q("load").disabled=true;status("Học phần chưa có chương đọc được.")}
 else status("Chọn chương rồi bấm Hiện nội dung.");
 return {stop:()=>{if(own)stop()},dispose(){dead=true;seq++;stop(true)}};
}
window.PNLReader={mount};
})();
