/* PNL Audio workbench — no API keys, no server writes, drafts only. */
(function(){
"use strict";
const instr="Bạn là giảng viên luật. Dựa DUY NHẤT vào tài liệu nguồn, biên soạn kịch bản giảng nói tiếng Việt tự nhiên, mạch lạc, khoảng 3–7 phút. Mở đầu bằng vấn đề cần hiểu, giải thích theo nhóm ý, có ví dụ giả định được đánh dấu rõ và phần tổng kết. Không tự thêm điều luật, số liệu, trường hợp, thời hạn hoặc khẳng định pháp lý chưa được nguồn hỗ trợ; nếu thiếu căn cứ thì nêu cần đối chiếu trước khi duyệt. Không đọc ký hiệu Markdown, không thêm chỉ dẫn sân khấu, không bịa nguồn. Trả về riêng văn bản sẽ được đọc.";
function q(root,k){return root.querySelector("[data-awb-"+k+"]")}
function makeId(cid,n,title){const slug=title.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[đĐ]/g,"d").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"");return (cid+"-c"+n+"-"+slug).slice(0,80).replace(/-+$/,"")}
function chunks(text,max=220){const out=[];let rest=text.trim();while(rest.length>max){let cut=rest.lastIndexOf(" ",max);if(cut<1)cut=max;out.push(rest.slice(0,cut).trim());rest=rest.slice(cut).trim()}if(rest)out.push(rest);return out}
async function digest(bytes){const buf=await crypto.subtle.digest("SHA-256",bytes);return [...new Uint8Array(buf)].map(n=>n.toString(16).padStart(2,"0")).join("")}
function mount(root,cid,audio){
  const section=document.createElement("section");section.className="pnl-awb";section.innerHTML='<h3>Biên soạn bài nghe</h3><div class="awb-steps">1. Chọn nguồn &nbsp; → &nbsp; 2. Soạn kịch bản &nbsp; → &nbsp; 3. Nghe thử &nbsp; → &nbsp; 4. Xuất hồ sơ để duyệt</div><p>Nguồn chuẩn: bản Markdown trên GitHub. Nếu chương có bản sửa trực tuyến chưa hợp nhất, cần đối chiếu trước khi duyệt. Nháp không tự xuất bản và không lưu Firebase.</p><label>Chương <select data-awb-chapter></select></label><label>Tên bài nghe <input data-awb-title maxlength="180" placeholder="Tên chủ đề"></label><div class="awb-actions"><button data-awb-load type="button">Lấy nội dung nguồn</button><button data-awb-prompt type="button" disabled>Sao chép yêu cầu cho AI</button><button data-awb-pilot type="button" hidden>Mở nháp thí điểm</button></div><details><summary>Văn bản nguồn</summary><pre data-awb-source>Chưa chọn nguồn.</pre></details><label>Kịch bản giảng nói<textarea data-awb-script maxlength="25000" placeholder="Dán kịch bản AI hoặc trực tiếp biên soạn ở đây"></textarea></label><div class="awb-actions"><button data-awb-speak type="button">Nghe thử giọng thiết bị</button><button data-awb-stop type="button">Dừng</button><button data-awb-export class="awb-primary" type="button" disabled>Tải hồ sơ nháp JSON</button></div><p data-awb-status role="status" aria-live="polite"></p><small>Giọng nghe thử phụ thuộc thiết bị. MP3 chính thức tạo ngoài trình duyệt, kiểm duyệt nội dung và chất lượng trước khi công bố.</small>';
  root.append(section);
  const chapter=q(section,"chapter"),title=q(section,"title"),script=q(section,"script"),status=q(section,"status");
  let source=null,seq=0,dead=false,ownSpeech=false,speechSeq=0;
  const say=t=>status.textContent=t;
  const stop=()=>{speechSeq++;if(ownSpeech&&"speechSynthesis" in window){ownSpeech=false;window.speechSynthesis.cancel()}};
  const ch=(TL[cid]?.chapters||[]);ch.forEach(x=>{if(!Number.isInteger(x.n)||x.n<1)return;const o=document.createElement("option");o.value=x.n;o.textContent="Chương "+x.n+" · "+x.t;chapter.append(o)});
  if(!chapter.options.length){const o=document.createElement("option");o.value="";o.textContent="Chưa có chương nguồn";chapter.append(o);q(section,"load").disabled=true}
  function invalidate(){seq++;stop();source=null;q(section,"source").textContent="Chưa tải nguồn chương này.";q(section,"prompt").disabled=true;q(section,"export").disabled=true}
  chapter.onchange=()=>{invalidate();if(script.value.trim())say("Kịch bản hiện tại chưa được gắn với chương mới. Đối chiếu hoặc viết lại trước khi tải nháp.");title.value=""};
  async function loadSource(){
    if(!shEdit(cid)||dead)return false;
    const n=Number(chapter.value);if(!Number.isInteger(n)||n<1||n>999)return false;
    const request=++seq;source=null;q(section,"export").disabled=true;q(section,"prompt").disabled=true;say("Đang lấy tài liệu nguồn…");
    const path="noi-dung/"+cid+"/chuong-"+String(n).padStart(2,"0")+".md";
    try{const response=await fetch(path,{cache:"no-cache"});if(!response.ok)throw Error("Chưa có Markdown của chương này.");const bytes=await response.arrayBuffer();const text=new TextDecoder().decode(bytes);const hash=await digest(bytes);if(dead||request!==seq)return false;
      if(!text.trim()||text.length>100000)throw Error("Nguồn rỗng hoặc quá dài.");
      source={path,hash,text,chapter:n};q(section,"source").textContent=text;
      if(!title.value)title.value=(ch.find(x=>x.n===n)||{}).t||("Chương "+n);
      q(section,"prompt").disabled=false;q(section,"export").disabled=false;say("Đã tải nguồn GitHub. Kịch bản vẫn ở trạng thái nháp.");return true
    }catch(e){if(!dead&&request===seq)say("Không lấy được nguồn: "+e.message);return false}
  }
  q(section,"load").onclick=loadSource;
  q(section,"prompt").onclick=async()=>{if(!source||!shEdit(cid))return;const text=instr+"\n\nChủ đề: "+title.value.trim()+"\nNguồn ("+source.path+"):\n"+source.text;try{await navigator.clipboard.writeText(text);say("Đã sao chép yêu cầu và tài liệu nguồn. Dán vào AI, sau đó đưa kịch bản trở lại đây.")}catch(e){const blob=new Blob([text],{type:"text/plain;charset=utf-8"});download(blob,"yeu-cau-bien-soan.txt");say("Đã tạo tệp yêu cầu biên soạn.")}};
  function download(blob,name){const url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download=name;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1500)}
  q(section,"export").onclick=()=>{if(!source||!shEdit(cid)||source.chapter!==Number(chapter.value))return;const name=title.value.trim(),body=script.value.trim();if(!name||body.length<80){say("Cần tên bài và kịch bản tối thiểu 80 ký tự.");return}const item={schema:1,id:makeId(cid,source.chapter,name),course:cid,chapter:source.chapter,title:name,kind:"lesson",source:source.path,source_sha256:source.hash,script:body,status:"draft"};download(new Blob([JSON.stringify(item,null,2)+"\n"],{type:"application/json"}),item.id+".json");say("Đã tạo hồ sơ nháp. Chưa duyệt, chưa xuất bản.")};
  q(section,"speak").onclick=()=>{if(!shEdit(cid))return;const body=script.value.trim();if(!body){say("Chưa có kịch bản.");return}if(!("speechSynthesis" in window)){say("Trình duyệt không hỗ trợ giọng đọc. Hãy xuất hồ sơ để tạo MP3.");return}const synth=window.speechSynthesis;const voice=synth.getVoices().find(v=>/^vi(?:[-_]|$)/i.test(v.lang));if(!voice){say("Thiết bị chưa có giọng tiếng Việt khả dụng. Có thể dùng MP3 tạo từ quy trình GitHub.");return}
    stop();audio.pause();ownSpeech=true;const n=++speechSeq;const parts=chunks(body);let k=0;function next(){if(dead||n!==speechSeq)return;if(k===parts.length){ownSpeech=false;say("Đã nghe thử xong.");return}const u=new SpeechSynthesisUtterance(parts[k++]);u.lang="vi-VN";u.voice=voice;u.rate=0.95;u.onend=next;u.onerror=()=>{if(n===speechSeq){ownSpeech=false;say("Giọng đọc bị gián đoạn.")}};synth.speak(u)}say("Đang nghe thử bằng giọng của thiết bị.");next()};
  q(section,"stop").onclick=()=>{stop();say("Đã dừng nghe thử.")};
  const onPlay=()=>stop();audio.addEventListener("play",onPlay);
  if(cid==="luat-dat-dai"){const b=q(section,"pilot");b.hidden=false;b.onclick=async()=>{if(script.value.trim()&&!confirm("Thay kịch bản đang soạn bằng nháp thí điểm?"))return;chapter.value="3";invalidate();title.value="";if(!await loadSource())return;const token=seq;try{const r=await fetch("audio-workbench/pilot/dat-dai-tai-chinh.txt");if(!r.ok)throw Error("Không tải được bản nháp.");const text=await r.text();if(dead||token!==seq)return;title.value="Khái quát chế độ tài chính về đất đai";script.value=text.trim();say("Đã mở kịch bản thí điểm do AI soạn; cần giảng viên kiểm duyệt.")}catch(e){if(!dead)say(e.message)}}}
  return {dispose(){dead=true;seq++;stop();audio.removeEventListener("play",onPlay)}}
}
window.PNLAudioWorkbench={mount};
})();