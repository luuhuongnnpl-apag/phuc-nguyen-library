#!/usr/bin/env python3
"""PNL phase 2: prepare, review, render and explicitly publish audio. No browser secrets."""
import argparse
import datetime
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "data/audio/catalog.json"
ID = re.compile(r"[a-z0-9][a-z0-9-]{0,79}\Z")
PROMPT = """Soạn kịch bản giảng nói tiếng Việt dựa DUY NHẤT trên tài liệu nguồn.
Giọng giảng viên tự nhiên; mở đầu, giải thích, ví dụ giả định được ghi rõ, tổng kết.
Không tự bổ sung điều khoản, số liệu, công thức, thời hạn hoặc khẳng định pháp lý
ngoài nguồn. Nêu nội dung cần đối chiếu nếu thiếu căn cứ. Không bịa nguồn.
Chỉ trả văn bản để đọc, không Markdown, không chỉ dẫn sân khấu. Khoảng 3–7 phút."""

def sha(data):
    return hashlib.sha256(data).hexdigest()

def write_json(path, obj):
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    temp = path.with_suffix(path.suffix + ".tmp")
    temp.write_text(json.dumps(obj, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    temp.replace(path)

def read_json(path):
    return json.loads(Path(path).read_text(encoding="utf-8"))

def require(condition, message):
    if not condition:
        raise ValueError(message)

def valid_id(value):
    return isinstance(value, str) and bool(ID.fullmatch(value))

def source_path(course, chapter):
    require(valid_id(course) and type(chapter) is int and 1 <= chapter <= 999, "Invalid course/chapter")
    return f"noi-dung/{course}/chuong-{chapter:02d}.md"

def source_bytes(item):
    path = source_path(item["course"], item["chapter"])
    require(item["source"] == path, "Source path does not match course/chapter")
    p = (ROOT / path).resolve()
    require(p.is_relative_to(ROOT / "noi-dung"), "Source must be in noi-dung")
    return p.read_bytes()

def validate(item, approved=False):
    require(item.get("schema") == 1 and valid_id(item.get("id")), "Invalid draft schema/id")
    require(item.get("kind") in ("lesson","book","podcast"), "Unsupported content kind")
    if item["kind"] != "lesson":
        require(isinstance(item.get("rights_note"),str) and 1<=len(item["rights_note"].strip())<=500, "Document the right to adapt and publish")
    require(isinstance(item.get("title"), str) and 1 <= len(item["title"].strip()) <= 180, "Invalid title")
    require(isinstance(item.get("script"), str) and 80 <= len(item["script"].strip()) <= 25000, "Invalid script length")
    require(item.get("source_sha256") == sha(source_bytes(item)), "Source changed; prepare and review again")
    require(item.get("status") in ("draft", "approved"), "Invalid status")
    if approved or item["status"] == "approved":
        require(item["status"] == "approved", "Draft must be reviewed before publication")
        review = item.get("review") or {}
        require(bool(str(review.get("reviewer","")).strip()) and review.get("digest") == review_digest(item), "Approval missing or content changed after review")
    return item

def review_digest(item):
    fields = {k:item[k] for k in ("schema","id","course","chapter","title","kind","source","source_sha256","script")}
    if item.get("rights_note"):
        fields["rights_note"]=item["rights_note"]
    return sha(json.dumps(fields, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode("utf-8"))

def ai_script(source, title):
    key = os.environ.get("OPENAI_API_KEY")
    model = os.environ.get("PNL_AUDIO_LLM_MODEL")
    require(key and model, "Set OPENAI_API_KEY and PNL_AUDIO_LLM_MODEL server-side; no key in Git")
    require(len(source) <= 100000, "Split long source before generating")
    body = json.dumps({"model":model,"instructions":PROMPT,"input":"Chủ đề: "+title+"\n\nTài liệu nguồn:\n"+source,"max_output_tokens":2500,"store":False}).encode()
    request = urllib.request.Request("https://api.openai.com/v1/responses", data=body, headers={"Authorization":"Bearer "+key,"Content-Type":"application/json"}, method="POST")
    with urllib.request.urlopen(request, timeout=120) as response:
        result = json.load(response)
    text = "\n".join(part["text"] for msg in result.get("output",[]) if msg.get("type")=="message" for part in msg.get("content",[]) if part.get("type")=="output_text").strip()
    require(result.get("status")=="completed" and text, "Model did not return a complete script")
    return text

def prepare(args):
    path = source_path(args.course,args.chapter)
    raw = (ROOT/path).read_bytes()
    require(not args.ai or args.kind=="lesson","Use reviewed --script for books/podcasts")
    script = ai_script(raw.decode("utf-8"),args.title) if args.ai else Path(args.script).read_text(encoding="utf-8").strip()
    item = {"schema":1,"id":args.id,"course":args.course,"chapter":args.chapter,"title":args.title,"kind":args.kind,"rights_note":args.rights_note,"source":path,"source_sha256":sha(raw),"script":script,"status":"draft"}
    validate(item)
    write_json(args.out,item)
    print("DRAFT:",args.out)

def approve(args):
    item = validate(read_json(args.draft))
    require(args.reviewer.strip(), "Reviewer required")
    item["status"] = "approved"
    item["review"] = {"reviewer":args.reviewer.strip(),"at":datetime.datetime.now(datetime.timezone.utc).isoformat(),"digest":review_digest(item)}
    write_json(args.out,item)
    print("APPROVED (content only; audio still requires review):",args.out)

def run(*cmd):
    subprocess.run(cmd,check=True)

def probe(path):
    data=subprocess.check_output(["ffprobe","-v","error","-select_streams","a:0","-show_entries","stream=codec_name:format=duration","-of","json",str(path)])
    obj=json.loads(data)
    require(bool(obj.get("streams")) and obj["streams"][0]["codec_name"]=="mp3","Audio must be a valid MP3")
    duration=float(obj["format"]["duration"])
    require(1 < duration <= 7200,"Audio duration out of range")
    return round(duration)

def render(args):
    item=validate(read_json(args.draft),approved=not args.preview)
    out=Path(args.out)
    require(out.suffix.lower()==".mp3","Output must be MP3")
    out.parent.mkdir(parents=True,exist_ok=True)
    require(not out.exists(),"Choose a new output path")
    with tempfile.TemporaryDirectory() as temp:
        tmp=Path(temp)
        if args.import_mp3:
            source=Path(args.import_mp3)
            require(source.is_file(),"Imported MP3 missing")
            probe(source)
            shutil.copyfile(source,tmp/"audio.mp3")
            engine="imported"
        else:
            require(shutil.which("espeak-ng") and shutil.which("ffmpeg"),"Install espeak-ng, ffmpeg and ffprobe")
            (tmp/"script.txt").write_text(item["script"],encoding="utf-8")
            run("espeak-ng","-v","vi","-s","145","-f",str(tmp/"script.txt"),"-w",str(tmp/"audio.wav"))
            run("ffmpeg","-nostdin","-hide_banner","-loglevel","error","-i",str(tmp/"audio.wav"),"-codec:a","libmp3lame","-b:a","64k",str(tmp/"audio.mp3"))
            engine="espeak-ng-vi"
        duration=probe(tmp/"audio.mp3")
        shutil.copyfile(tmp/"audio.mp3",out)
    meta={"id":item["id"],"digest":review_digest(item),"audio_sha256":sha(out.read_bytes()),"duration":duration,"engine":engine,"preview":args.preview}
    write_json(str(out)+".json",meta)
    print("PREVIEW" if args.preview else "RENDERED, NOT PUBLISHED",out,duration,"seconds")

def check_publish(item,meta,mp3):
    validate(item,approved=True)
    require(meta.get("preview") is False and meta.get("id")==item["id"] and meta.get("digest")==review_digest(item),"Preview or mismatched render cannot be published")
    require(meta.get("audio_sha256")==sha(mp3),"Audio changed after rendering")
    require(len(mp3)<=8*1024*1024,"Large files require separate audio storage")

def publish(args):
    item=read_json(args.draft)
    audio=Path(args.mp3)
    meta=read_json(str(audio)+".json")
    data=audio.read_bytes()
    check_publish(item,meta,data)
    require(probe(audio)==meta["duration"],"Audio duration mismatch")
    require(args.confirm_audio_review,"Listen to the rendered audio before publication")
    version=sha((meta["digest"]+meta["audio_sha256"]).encode())[:12]
    url=f"data/audio/media/{item['id']}-{version}.mp3"
    dest=ROOT/url
    dest.parent.mkdir(parents=True,exist_ok=True)
    dest.write_bytes(data)
    entry={k:item[k] for k in ("id","course","chapter","title","kind","source","source_sha256")}
    transcript=f"data/audio/transcripts/{item['id']}-{version}.json"
    cues=read_json(args.cues) if args.cues else []
    require(isinstance(cues,list) and len(cues)<=1000,"Invalid transcript cues")
    prev=-1
    for cue in cues:
        require(isinstance(cue,dict) and type(cue.get("start")) in (int,float) and prev<cue["start"]<meta["duration"] and cue["start"]>=0 and isinstance(cue.get("text"),str) and 1<=len(cue["text"])<=3000,"Invalid transcript timestamp/text")
        prev=cue["start"]
    write_json(ROOT/transcript,{"version":1,"text":item["script"],"cues":cues})
    entry.update(url=url,duration=meta["duration"],version=version,access="course",published=True,order=args.order,review_digest=meta["digest"],audio_sha256=meta["audio_sha256"],transcript=transcript,transcript_sha256=sha((ROOT/transcript).read_bytes()))
    if item.get("rights_note"):
        entry["rights_note"]=item["rights_note"]
    catalog=read_json(CATALOG)
    require(catalog.get("version")==1 and isinstance(catalog.get("items"),list),"Invalid catalog")
    catalog["items"]=[x for x in catalog["items"] if x["id"]!=item["id"]]+[entry]
    write_json(CATALOG,catalog)
    audit(None)
    print("STAGED LOCALLY ONLY:",url,"and",CATALOG,"— review diff and commit to GitHub.")

def audit(args):
    catalog=read_json(CATALOG)
    require(catalog.get("version")==1 and isinstance(catalog.get("items"),list),"Invalid catalog")
    result=[]
    seen=set()
    for x in catalog["items"]:
        require(isinstance(x,dict) and valid_id(x.get("id")) and x["id"] not in seen,"Invalid or duplicate audio id")
        seen.add(x["id"])
        if x.get("published") is not True:
            continue
        state,reason="ready",""
        try:
            require(x.get("access")=="course" and x.get("kind") in ("lesson","book","podcast"),"Sai loại hoặc phạm vi")
            require(x["kind"]=="lesson" or bool(str(x.get("rights_note","")).strip()),"Thiếu căn cứ quyền chuyển thể")
            require(x.get("source_sha256")==sha(source_bytes(x)),"Tài liệu nguồn đã đổi; cần duyệt lại")
            digest=x.get("review_digest","")
            audio_hash=x.get("audio_sha256","")
            require(isinstance(digest,str) and bool(re.fullmatch(r"[0-9a-f]{64}",digest)) and isinstance(audio_hash,str) and bool(re.fullmatch(r"[0-9a-f]{64}",audio_hash)),"Thiếu hash hồ sơ/audio")
            version=sha((digest+audio_hash).encode())[:12]
            require(x.get("version")==version,"Phiên bản không khớp")
            require(x.get("url")==f"data/audio/media/{x['id']}-{version}.mp3","Đường dẫn audio ngoài phạm vi kiểm tra")
            f=(ROOT/x["url"]).resolve()
            require(f.is_relative_to(ROOT/"data/audio/media") and sha(f.read_bytes())==audio_hash,"Tệp MP3 đã đổi")
            tr=x.get("transcript")
            if tr:
                require(tr==f"data/audio/transcripts/{x['id']}-{version}.json","Sai đường dẫn bản lời")
                f=(ROOT/tr).resolve()
                require(f.is_relative_to(ROOT/"data/audio/transcripts") and sha(f.read_bytes())==x.get("transcript_sha256"),"Bản lời đã đổi")
        except (ValueError,KeyError,TypeError,OSError) as exc:
            state,reason="review",str(exc)
        result.append({"id":x["id"],"version":x.get("version"),"state":state,"reason":reason})
    write_json(ROOT/"data/audio/status.json",{"version":1,"items":result})
    print("Audio audit:",sum(x["state"]=="ready" for x in result),"ready,",sum(x["state"]=="review" for x in result),"require review")

def main():
    p=argparse.ArgumentParser(description=__doc__)
    subs=p.add_subparsers(dest="cmd",required=True)
    q=subs.add_parser("prepare")
    q.add_argument("--course",required=True);q.add_argument("--chapter",type=int,required=True)
    q.add_argument("--id",required=True);q.add_argument("--title",required=True);q.add_argument("--out",required=True);q.add_argument("--kind",choices=["lesson","book","podcast"],default="lesson");q.add_argument("--rights-note",default="")
    g=q.add_mutually_exclusive_group(required=True);g.add_argument("--script");g.add_argument("--ai",action="store_true")
    q.set_defaults(fn=prepare)
    q=subs.add_parser("approve");q.add_argument("--draft",required=True);q.add_argument("--reviewer",required=True);q.add_argument("--out",required=True);q.set_defaults(fn=approve)
    q=subs.add_parser("render");q.add_argument("--draft",required=True);q.add_argument("--out",required=True);q.add_argument("--preview",action="store_true");q.add_argument("--import-mp3");q.set_defaults(fn=render)
    q=subs.add_parser("publish");q.add_argument("--draft",required=True);q.add_argument("--mp3",required=True);q.add_argument("--order",type=int,default=1);q.add_argument("--confirm-audio-review",action="store_true");q.add_argument("--cues",help="Reviewed JSON list of actual timestamped cues");q.set_defaults(fn=publish)
    q=subs.add_parser("audit");q.set_defaults(fn=audit)
    args=p.parse_args()
    try: args.fn(args)
    except (ValueError,KeyError,OSError,subprocess.CalledProcessError) as exc: p.exit(1,f"Audio pipeline: {exc}\n")

if __name__=="__main__":
    main()
