#!/usr/bin/env python3
"""Chạy thử toàn bộ web trên trình duyệt ảo trước khi đăng.

Kiểm: trang chủ và mọi trang học phần mở được, không lỗi JavaScript, có menu và nội dung,
mục Tóm tắt lý thuyết hiện được, mọi tờ mind map vẽ được.
Kết quả nối vào noi-dung/KET-QUA.md. Mã thoát 1 nếu không đạt (khi đó web KHÔNG được cập nhật).

Chạy:  python3 tools/kiem_tra.py
"""
import base64
import zlib
import subprocess
import functools
import http.server
import json
import pathlib
import re
import shutil
import socketserver
import sys
import threading
import time

ROOT = pathlib.Path(__file__).resolve().parent.parent
BAO_CAO = ROOT / "noi-dung" / "KET-QUA.md"
PN_DATA = re.compile(r'<script id="pn-data" type="application/json">(.*?)</script>', re.S)
PHIEN_THU = "localStorage.setItem('pnlib-ma-lop', JSON.stringify({code:'KIEM-THU',label:'Kiểm thử',han:'2099-12-31',courses:['*'],gv:true}))"


def main():
    loi, ghi_chu = [], []
    # 1. dữ liệu đọc được
    for f in sorted(x for x in (ROOT / "hp").glob("*.html") if x.name != "hoc-phan.html"):  # hoc-phan.html: trang chung đọc dữ liệu Firestore
        m = PN_DATA.search(f.read_text(encoding="utf-8"))
        if not m:
            loi.append(f"hp/{f.name}: không thấy khối dữ liệu")
            continue
        try:
            json.loads(m.group(1))
        except json.JSONDecodeError as e:
            loi.append(f"hp/{f.name}: khối dữ liệu hỏng — {e}")
    idx = (ROOT / "index.html").read_text(encoding="utf-8")
    for m in re.finditer(r'^TL\["([^"]+)"\]=(\{.*\});$', idx, re.M):
        try:
            json.loads(m.group(2))
        except json.JSONDecodeError as e:
            loi.append(f"index.html: dữ liệu mind map '{m.group(1)}' hỏng — {e}")

    # Đánh giá tự luận Luật Dân sự: kiểm tra tập đề và JavaScript riêng.
    essay_path = ROOT / "danh-gia" / "tu-luan-luat-dan-su.html"
    pub_path = ROOT / "danh-gia" / "de" / "luat-dan-su-tu-luan.b64"
    enc_path = ROOT / "danh-gia" / "de" / "luat-dan-su-tu-luan-rubric.enc.json"
    try:
        essay_html = essay_path.read_text(encoding="utf-8")
        scripts = re.findall(r'<script(?![^>]*(?:src=|application/json))(?:\s[^>]*)?>(.*?)</script>', essay_html, re.S)
        if not scripts:
            loi.append("danh-gia tự luận: không tìm thấy script.")
        else:
            # Github Ubuntu runner có Node; kiểm thử cú pháp, không đọc đáp án.
            for j, js in enumerate(scripts):
                chk = subprocess.run(["node", "--check", "-"], input=js, text=True, capture_output=True)
                if chk.returncode:
                    loi.append(f"danh-gia tự luận: lỗi JavaScript {j}: {chk.stderr[:300]}")
        data = json.loads(zlib.decompress(base64.b64decode(pub_path.read_text(encoding="utf-8"))))
        if len(data.get("cases", [])) != 30 or len(data.get("exam_sets", [])) != 15:
            loi.append("danh-gia tự luận: ngân hàng không đủ 30 tình huống / 15 mã đề.")
        enc = json.loads(enc_path.read_text(encoding="utf-8"))
        if enc.get("rounds", 0) < 150000 or not enc.get("salt") or not enc.get("iv"):
            loi.append("danh-gia tự luận: cấu trúc mã hóa đáp án không đúng.")
        if len(base64.b64decode(enc.get("payload", ""))) < 1000:
            loi.append("danh-gia tự luận: tệp đáp án mã hóa rỗng.")
    except Exception as e:
        loi.append(f"danh-gia tự luận: lỗi kiểm tra: {e}")

    # 2. chạy thử trên trình duyệt
    # Audio production approval and source-integrity checks.
    audio_test = subprocess.run([sys.executable, str(ROOT / "tools/kiem_tra_audio.py")], capture_output=True, text=True)
    if audio_test.returncode:
        loi.append("Audio pipeline: " + (audio_test.stderr or audio_test.stdout)[-600:])
    else:
        ghi_chu.append("Audio pipeline: kiểm thử duyệt nội dung và hash nguồn đạt.")
    if not loi:
        try:
            chay_trinh_duyet(loi, ghi_chu)
        except Exception as e:  # lỗi hạ tầng kiểm thử: coi là không đạt cho an toàn
            loi.append(f"Không chạy được trình duyệt kiểm thử: {e}")

    ok = not loi
    out = ["", "## Bước 2/2 — Chạy thử hiển thị: " + ("ĐẠT, web đã được cập nhật" if ok else "KHÔNG ĐẠT — web giữ nguyên bản cũ"), ""]
    out += [f"- LỖI: {x}" for x in loi] + [f"- {x}" for x in ghi_chu]
    with open(BAO_CAO, "a", encoding="utf-8") as fh:
        fh.write("\n".join(out) + "\n")
    print("\n".join(out))
    return 0 if ok else 1


def chay_trinh_duyet(loi, ghi_chu):
    from playwright.sync_api import sync_playwright

    class Im(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a, **k):
            pass
    handler = functools.partial(Im, directory=str(ROOT))
    srv = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{port}"
    exe = shutil.which("google-chrome") or shutil.which("chromium")
    with sync_playwright() as p:
        b = p.chromium.launch(**({"executable_path": exe} if exe else {}))
        # Trang học phần
        so_trang = 0
        for f in sorted(x for x in (ROOT / "hp").glob("*.html") if x.name != "hoc-phan.html"):  # hoc-phan.html: trang chung đọc dữ liệu Firestore
            pg = b.new_page(viewport={"width": 1366, "height": 900})
            errs = []
            pg.on("pageerror", lambda e, errs=errs: errs.append(str(e)))
            pg.add_init_script(PHIEN_THU)
            pg.goto(f"{base}/hp/{f.name}")
            try:
                pg.wait_for_function("document.querySelectorAll('.pn-menu [data-pn]').length>0", timeout=15000)
            except Exception:
                pass
            time.sleep(0.4)
            menu = pg.evaluate("document.querySelectorAll('.pn-menu [data-pn]').length")
            chu = pg.evaluate("(document.getElementById('pn-body')||{innerText:''}).innerText.length")
            if errs:
                loi.append(f"hp/{f.name}: lỗi JavaScript — {errs[0][:200]}")
            if menu < 3 or chu < 50:
                loi.append(f"hp/{f.name}: trang không hiện nội dung (menu {menu} mục, {chu} ký tự)")
            if pg.query_selector('.pn-menu [data-pn="tomtat"]'):
                pg.click('.pn-menu [data-pn="tomtat"]')
                time.sleep(0.4)
                muc = pg.evaluate("document.querySelectorAll('#pn-body li, #pn-body .kfull-chapter').length")
                if muc < 1:
                    loi.append(f"hp/{f.name}: mục Tóm tắt lý thuyết không hiện")
                if errs:
                    loi.append(f"hp/{f.name}: lỗi khi mở Tóm tắt — {errs[-1][:200]}")
            so_trang += 1
            pg.close()
        # Trang chủ + mind map
        pg = b.new_page(viewport={"width": 1366, "height": 900})
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(f"{base}/index.html")
        pg.wait_for_function("typeof tlChapterHTML==='function'", timeout=20000)
        time.sleep(0.5)
        if errs:
            loi.append(f"index.html: lỗi JavaScript — {errs[0][:200]}")
        kq = pg.evaluate("""()=>{const hong=[];let n=0;
          for(const k of Object.keys(TL)){for(const c of TL[k].chapters){for(let i=0;i<(c.maps||[]).length;i++){
            try{const h=tlChapterHTML(k,c.n,i);if(!h||h.indexOf('mm-tree')<0)hong.push(k+' chương '+c.n+' tờ '+(i+1));n++}
            catch(e){hong.push(k+' chương '+c.n+' tờ '+(i+1)+': '+e.message)}}}}
          return {n,hong}}""")
        for h in kq["hong"]:
            loi.append(f"Mind map không vẽ được: {h}")
        # Kiểm tra khung sinh viên với phiên giả, chỉ tải tài nguyên máy chủ cục bộ.
        sv = b.new_page()
        sv.route("**/*", lambda r: r.continue_() if r.request.url.startswith(base + "/") else r.abort())
        # Cùng một tài khoản thử cho cả trang học phần và trang lớp nhúng.
        sv.add_init_script("""(() => {
          const data={
            'pnl_phien/test':{mssv:'TEST'},
            'pnl_tk/TEST':{hoTen:'PNL Test',lop:['A','B'],hpBoSung:['luat-dat-dai']},
            'pnl_dg_lop/A':{hps:['luat-dan-su','ky-nang-tu-van-phap-luat-dan-su']},
            'pnl_dg_lop/B':{hps:['luat-dan-su']}
          };
          const empty={where:()=>empty,get:async()=>({docs:[]})};
          window.testDB={doc:path=>({get:async()=>({exists:!!data[path],data:()=>data[path]})}),collection:()=>empty};
          if(location.pathname.endsWith('/lop/')){
            localStorage.setItem('pnl-lop-sv',JSON.stringify({mssv:'TEST',uid:'test'}));
            const user={uid:'test',isAnonymous:true};
            window.firebase={initializeApp(){},firestore:()=>window.testDB,
              auth:()=>({currentUser:user,onAuthStateChanged:cb=>cb(user)})};
          }
        })()""")
        sv.goto(base + "/index.html")
        sv.wait_for_function("typeof shAssigned==='function' && typeof cur!=='undefined'")
        def sv_font(locator):
            families=locator.evaluate_all("els=>els.map(el=>getComputedStyle(el).fontFamily.split(',')[0])")
            assert families and all("Be Vietnam Pro" in f for f in families), f"Phông chữ sinh viên: {families[:3]}"
        for width in (1366, 390):
            sv.set_viewport_size({"width": width, "height": 844})
            sv.evaluate("""async () => {
              session=await PNLHocPhan.refresh(window.testDB,{sv:true,code:'SV-TEST',han:'2099-12-31'},COURSES);
              route('home');
            }""")
            assert sv.locator("#main .pnl-study-my button").count()==3, "Danh sách học phần sinh viên"
            assert not sv.locator("#main .pnl-resume,#main .pnl-study-shortcuts").count()
            sv_font(sv.locator(".pnl-study-assigned h2,.pnl-study-assigned button,.hero-title"))
            grid=sv.locator("#main .pnl-study-my>div")
            assert grid.evaluate("el=>getComputedStyle(el).gridTemplateColumns.split(' ').length")==(3 if width>860 else 1), "Sai số cột học phần"
            assert sv.locator("#main .searchbar").is_visible(), "Thiếu thanh tìm kiếm"
            for block in ("hocphan","tailieu","audio","lienket","huongdan"):
                assert sv.locator(f'#layout [data-blk="{block}"] .box').first.is_visible(), f"Khung bị ẩn: {block}"
            assert sv.locator('#catNav [data-go="luat-dan-su"]').count(), "Thiếu danh mục học phần"
            sv.locator('#main .pnl-study-my [data-go="luat-dan-su"]').click(timeout=5000)
            assert sv.locator("#svCourseHeader select").is_visible(), "Chưa chọn được lớp trong tổng quan"
            assert sv.locator(".sv-overview .sv-docs").is_visible()
            assert sv.locator(".sv-overview .sv-news").is_visible()
            sv_font(sv.locator("#svCourseHeader h1,.sv-overview h2,.sv-overview h3,#catNav .ctask"))
            assert sv.locator("#svCourseHeader h1").inner_text()=="Luật Dân sự"
            assert not sv.locator("#app .hero").is_visible()
            if width>860:
                assert sv.locator("#catNav").bounding_box()["x"] < sv.locator(".sv-overview").bounding_box()["x"]
            sv.locator("#svCourseHeader select").select_option("A",timeout=5000)
            menu = "#catNav" if width > 860 else "#mobileNav .mobile-course-list"
            if width <= 860:
                sv.locator("#mobileNav summary").first.click(timeout=5000)
            assert "Tự ôn" in sv.locator(menu).text_content()
            assert sv.locator(menu+' [data-go^="lop:"]').count()==4, "Thiếu chức năng lớp"
            sv.locator(menu+' [data-go="lop:luat-dan-su:diemdanh"]').click(timeout=5000)
            sv.locator("[data-sv-class]").select_option("B",timeout=5000)
            assert "lop=B#sv/diemdanh" in sv.locator("#main iframe").get_attribute("src"), "Sai lớp điểm danh"
            sv.frame_locator("#main iframe").locator("main .scard h2").filter(has_text="· B").first.wait_for(timeout=9000)
            sv_font(sv.frame_locator("#main iframe").locator("main h1.t,main h2.sec"))
            sv.evaluate("route('home')")
            sv.locator('#main .pnl-study-my [data-go="ky-nang-tu-van-phap-luat-dan-su"]').click(timeout=5000)
            assert sv.locator("#svCourseHeader select").input_value()=="A"
            assert sv.locator(menu+' [data-go^="lop:"]').count()==4
            sv.evaluate("route('luat-dat-dai')")
            assert sv.locator(menu+' [data-go^="lop:"]').count()==4
            assert sv.locator(".sv-news p").text_content()=="Chưa tham gia lớp học"
            assert sv.locator("#svCourseHeader .sv-tag").text_content()=="Chưa tham gia lớp học"
            sv.evaluate("route('lop:luat-dat-dai:diem')")
            assert not sv.locator("#main iframe").count(), "Môn không có lớp vẫn mở bảng điểm"
            assert sv.locator("#main .sv-overview p").text_content()=="Chưa tham gia lớp học"
            sv.evaluate("session=null;route('home')")
        sv.close()
        ghi_chu.append("Phiên sinh viên thử: đồng bộ lớp, menu bốn mục, điểm danh lớp B, Kỹ năng tư vấn pháp luật dân sự lớp A, học liệu chưa gán lớp trên máy tính và điện thoại.")
        # Decode the real MP3, then use a 12-second seekable PCM fixture.
        # Python SimpleHTTPRequestHandler has no HTTP Range implementation.
        import io, wave
        buf=io.BytesIO()
        with wave.open(buf,"wb") as wav:
            wav.setnchannels(1); wav.setsampwidth(2); wav.setframerate(8000)
            wav.writeframes(b"\x00\x00"*8000*12)
        pcm=buf.getvalue()
        def serve_media(route):
            hdr=route.request.headers.get("range","")
            match=re.fullmatch(r"bytes=(\d+)-(\d*)",hdr)
            if match:
                start=int(match.group(1))
                end=min(len(pcm)-1,int(match.group(2)) if match.group(2) else len(pcm)-1)
                if start>end:
                    route.fulfill(status=416,headers={"Content-Range":f"bytes */{len(pcm)}"})
                else:
                    route.fulfill(status=206,content_type="audio/wav",headers={"Accept-Ranges":"bytes","Content-Range":f"bytes {start}-{end}/{len(pcm)}"},body=pcm[start:end+1])
            else:
                route.fulfill(status=200,content_type="audio/wav",headers={"Accept-Ranges":"bytes"},body=pcm)
        def audio_wait(label,expression,timeout=10000):
            try:
                pg.wait_for_function(expression,timeout=timeout)
                print("PASS audio:",label,flush=True)
            except Exception as exc:
                state=pg.evaluate("""()=>{const a=document.querySelector('[data-pnl-audio] audio');return a?{src:a.currentSrc,duration:a.duration,currentTime:a.currentTime,readyState:a.readyState,paused:a.paused,seeking:a.seeking,error:a.error?.message}:null}""")
                raise RuntimeError(f"Audio Library: {label}; state={state}") from exc
        # Audio test records exist only in the intercepted test response.
        fixture=[
            dict(id="qa-lesson",course="phap-luat-dai-cuong",title="Bài giảng kiểm thử",kind="lesson",published=True,access="course",version="qa1",chapter=1,order=1,duration=12,url="data/audio/demo.mp3?v=2",transcript="data/audio/transcripts/qa-lesson.json"),
            dict(id="qa-book",course="phap-luat-dai-cuong",title="Sách nói kiểm thử",kind="book",published=True,access="course",version="qa1",chapter=1,order=2,duration=12,url="data/audio/demo.mp3?v=2"),
            dict(id="qa-private",course="luat-dat-dai",title="Bài hạn chế",kind="podcast",published=True,access="course",version="qa1",chapter=3,order=1,duration=12,url="data/audio/demo.mp3?v=2"),
            dict(id="qa-stale",course="phap-luat-dai-cuong",title="Bản cũ",kind="lesson",published=True,access="course",version="qa1",chapter=1,order=3,duration=12,url="data/audio/demo.mp3?v=2")
        ]
        pg.route("**/data/audio/catalog.json",lambda r:r.fulfill(json={"version":1,"items":fixture}))
        pg.route("**/data/audio/status.json",lambda r:r.fulfill(json={"version":1,"items":[{"id":x["id"],"version":"qa1","state":"review" if x["id"]=="qa-stale" else "ready"} for x in fixture]}))
        pg.route("**/data/audio/transcripts/qa-lesson.json",lambda r:r.fulfill(json={"version":1,"text":"Bản lời kiểm thử","cues":[{"start":0,"text":"Đoạn một"},{"start":4,"text":"Đoạn hai"}]}))
        pg.evaluate("()=>{session=null;route('audio-library')}")
        pg.wait_for_selector("[data-audio-demo]",timeout=10000)
        pg.wait_for_selector(".pnl-audio-course",timeout=10000)
        pg.click("[data-audio-demo]")
        audio_wait("MP3 giải mã","document.querySelector('[data-pnl-audio] audio').readyState>=2 && document.querySelector('[data-pnl-audio] audio').duration>1")
        pg.evaluate("()=>route('home')")
        pg.route("**/data/audio/demo.mp3*",serve_media)
        pg.evaluate("()=>{Object.keys(localStorage).filter(k=>k.startsWith('pnl.audio.v1.')).forEach(k=>localStorage.removeItem(k));route('audio-library')}")
        pg.click("[data-audio-demo]")
        audio_wait("WAV 12 giây","document.querySelector('[data-pnl-audio] audio').readyState>=2 && document.querySelector('[data-pnl-audio] audio').duration>11")
        pg.select_option("[data-pnl-audio] select[aria-label='Tốc độ phát']","1.5")
        assert pg.evaluate("document.querySelector('[data-pnl-audio] audio').playbackRate===1.5"),"Audio playback rate"
        audio_wait("phát thực tế","document.querySelector('[data-pnl-audio] audio').currentTime>=1.5")
        pg.evaluate("()=>document.querySelector('[data-pnl-audio] audio').pause()")
        audio_wait("lưu vị trí","Object.keys(localStorage).some(k=>k.startsWith('pnl.audio.v1.')&&JSON.parse(localStorage.getItem(k)).seconds>=1)")
        pg.evaluate("()=>route('home')")
        pg.evaluate("()=>route('audio-library')")
        pg.click("[data-audio-demo]")
        audio_wait("khôi phục vị trí","document.querySelector('[data-pnl-audio] audio').readyState>=2 && document.querySelector('[data-pnl-audio] audio').currentTime>=1")
        assert pg.locator("[data-episode='qa-private'],[data-episode='qa-stale']").count()==0,"Unauthorized/stale audio visible"
        pg.select_option("[data-au-kind]","book")
        assert pg.locator("[data-episode='qa-book']").count()==1 and not pg.locator("[data-episode='qa-lesson']").count(),"Category filter"
        pg.select_option("[data-au-kind]","all")
        pg.fill("[data-au-query]","bai giang")
        assert pg.locator("[data-episode='qa-lesson']").count()==1 and not pg.locator("[data-episode='qa-book']").count(),"Accent-insensitive search"
        pg.fill("[data-au-query]","")
        pg.locator(".pnl-audio-line").filter(has=pg.locator("[data-episode='qa-lesson']")).locator(".pnl-audio-fav").click()
        pg.select_option("[data-au-kind]","fav")
        assert pg.locator("[data-episode='qa-lesson']").count()==1 and not pg.locator("[data-episode='qa-book']").count(),"Favorites"
        pg.select_option("[data-au-kind]","all")
        pg.click("[data-episode='qa-lesson']")
        audio_wait("bản lời và phát bài","document.querySelector('[data-pnl-audio] audio').readyState>=2 && document.querySelectorAll('.pnl-audio-cue').length===2")
        pg.evaluate("()=>{const a=document.querySelector('[data-pnl-audio] audio');a.pause();a.currentTime=5}")
        audio_wait("đồng bộ mốc lời","document.querySelector('.pnl-audio-cue.on')?.textContent.includes('Đoạn hai')")
        pg.click("[data-au-mark]")
        assert "0:05" in pg.locator("[data-au-marks]").inner_text(),"Bookmark"
        pg.select_option("[data-au-sleep]","15")
        assert "15 phút" in pg.locator("[data-au-sleep-note]").inner_text(),"Sleep timer"
        pg.select_option("[data-au-sleep]","0")
        print("PASS audio: bộ lọc, yêu thích, dấu đoạn, hẹn giờ, lời đồng bộ, ẩn nội dung hạn chế/cũ",flush=True)
        # Verify standalone entry points and keep the legacy combined audio route.
        pg.evaluate("()=>route('audio-books')")
        pg.wait_for_selector("[data-episode='qa-book']")
        assert pg.locator("[data-episode='qa-lesson']").count()==0,"Sách nói phải độc lập"
        pg.evaluate("()=>route('audio-lessons')")
        pg.wait_for_selector("[data-episode='qa-lesson']")
        assert pg.locator("[data-episode='qa-book']").count()==0,"Bài nghe phải độc lập"
        pg.evaluate("()=>route('phap-luat-dai-cuong')")
        assert pg.locator("#catNav [data-go^='aud:'],#main [data-go^='aud:']").count()==0,"Bài nghe còn nằm trong Học phần"
        pg.evaluate("()=>route('home')")
        assert pg.locator("#main .pnl-audio-home .pnl-module-card").count()==2,"Học liệu phải chỉ có Sách nói và Bài nghe"
        # Bố cục lưu trước đây có thể chứa cả hai khung đã bỏ ở bất kỳ cột nào.
        assert pg.evaluate("""() => {
            const saved = SH.layout;
            try {
                SH.layout = {home:{main:["dg","hocphan","audio","tailieu","lienket"],side:["huongdan","thuchanh","audio"]}};
                const {main,side} = shBlocks();
                return main.join(",")==="hocphan,tailieu,audio,lienket" && side.join(",")==="huongdan";
            } finally { SH.layout = saved; }
        }"""),"Bố cục cũ làm xuất hiện lại khung trùng"
        for key in ("audio-books","audio-lessons"):
            assert pg.locator(f'#main [data-go="{key}"], #sideExtra [data-go="{key}"]').count()==1, f"Thiếu hoặc trùng ô {key}"
        assert pg.locator('[data-blk="dg"], [data-blk="thuchanh"], #main a[data-city-entry], #sideExtra a[data-city-entry]').count()==0,"Còn khung trùng trên trang chủ"
        entry = pg.locator("#mobileNav a[data-city-entry]")
        assert entry.count()==1 and entry.get_attribute("href").startswith("phong-thuc-hanh.html"),"Thiếu lối vào Trung tâm trong menu di động"
        # Dùng dữ liệu giả cho Liên kết thông dụng, không ghi vào cấu hình thật.
        assert pg.evaluate("""url => {
            const saved = SH.links;
            try {
                SH.links = [{id:"qa-center",name:"Trung tâm thực hành nghề luật",url}];
                const box = document.createElement("div");
                box.innerHTML = shHomePart("lienket");
                const links = box.querySelectorAll("a.lnk");
                return links.length===1 && links[0].getAttribute("href")===url;
            } finally { SH.links = saved; }
        }""",entry.get_attribute("href")),"Liên kết thông dụng phải giữ lối vào Trung tâm"
        assert pg.locator("#catNav a[data-city-entry]").count()==0,"Lối vào cũ còn nằm trong danh mục bên trái"
        # City: isolated test profile, no interaction with a user's saved game.
        game = b.new_page(viewport={"width": 1366, "height": 900})
        # Keep the city smoke test independent of any profile or save inherited by the runner.
        game.add_init_script("""if(location.pathname.endsWith("/phong-thuc-hanh.html")) { localStorage.clear(); sessionStorage.clear(); }""")
        game_errors = []
        game.on("pageerror", lambda e: game_errors.append(str(e)))
        game.add_init_script("""(() => {
          const RealDate=Date;
          class QADate extends RealDate {
            constructor(...args){super(...(args.length?args:['2026-12-19T06:00:00Z']))}
            static now(){return new RealDate('2026-12-19T06:00:00Z').getTime()}
          }
          window.Date=QADate;
        })()""")
        game.goto(base+"/"+entry.get_attribute("href"))
        try:
            game.wait_for_selector("[data-art='1']", timeout=15000)
        except Exception as e:
            state = game.evaluate("""()=>({url:location.href,title:document.title,app:document.querySelector('#app')?.innerText||'',scripts:[...document.scripts].map(s=>s.src)})""")
            raise RuntimeError(f"City page did not initialize: {state}; page errors={game_errors}") from e
        game.locator("[data-art='1']").click()
        game.fill("#cityNick","PNL QA")
        game.click("#cityEnter")
        game.wait_for_selector(".city-character")
        game.evaluate("""()=>{const p=PNLProfile.read();PNLWardrobe.wear(p.characterId,'ngu-pijama-xanh',p.artIndex)}""")
        def walk_floor(x,y,selector=".indoor-world"):
            game.wait_for_selector(selector)
            box=game.locator(selector).bounding_box()
            game.mouse.click(box["x"]+x*box["width"]/100,box["y"]+y*box["height"]/100)
        def ask_staff(who):
            game.click(f"[data-person='{who}'] span")
            try:
                game.wait_for_selector("[data-jobs=npc]", timeout=10000)
            except Exception as e:
                state = game.evaluate("""()=>({room:document.querySelector('#tqRoom')?.innerText, panelHidden:document.querySelector('.tq-talk')?.hidden, panel:document.querySelector('.tq-content')?.innerText, people:[...document.querySelectorAll('[data-person]')].map(x=>x.dataset.person)})""")
                raise RuntimeError(f"NPC {who} did not open the jobs button: {state}; page errors={game_errors}") from e
            game.click("[data-jobs=npc]")
        game.click("[data-dest='academy']")
        game.wait_for_selector("#pnlIndoor")
        assert game.locator(".person-sit").count()>=6 and game.locator(".person-teach").count()==1,"Thiếu lớp học và giảng viên"
        walk_floor(74,72)
        game.wait_for_selector("#indoorActor.indoor-seated")
        game.click("#indoorLeave")
        game.wait_for_selector(".city-character")
        game.click("[data-dest='shop']")
        game.wait_for_selector("#pnlIndoor")
        assert game.locator("[data-floor]").count()==5,"Trung tâm mua sắm chưa đủ tầng"
        game.click("[data-floor='shopPremium']")
        game.wait_for_selector(".indoor-world[data-room='shopPremium']")
        game.click("[data-floor='shop']")
        game.wait_for_selector(".indoor-world[data-room='shop']")
        walk_floor(17,66)
        game.wait_for_selector("[data-fitting]",timeout=15000)
        assert game.evaluate("""()=>[...document.querySelectorAll('[data-fitting]')].every(b=>PNLWardrobe.allowed(PNLWardrobe.byId(b.dataset.fitting),1))"""),"Thử đồ sai giới tính"
        game.locator("[data-fitting]").first.click()
        game.wait_for_function("""document.querySelector('#fittingActor')?.src.startsWith('data:image')""")
        assert game.evaluate("""()=>{const img=document.querySelector('#fittingActor');return img.complete&&img.naturalWidth>0}"""),"Ảnh thử đồ không tải"
        game.click("#indoorLeave")
        game.wait_for_selector(".city-character")
        game.click("[data-dest='lawfirm']")
        game.wait_for_selector("#pnlIndoor")
        game.click("[data-person='reception'] span")
        assert game.locator("[data-jobs=npc]").count()==0, "Lễ tân không được mở bảng việc"
        game.click(".tq-head button")
        assert game.locator(".tq-world [data-destination]").count()==4, "Thiếu biển phòng hành lang"
        assert game.evaluate("()=>document.querySelector('.tq-world').clientWidth<=document.querySelector('.tq-stage').clientWidth+1"),"Hành lang bị cắt"
        game.click("[data-destination='work']")
        game.wait_for_selector(".tq-world[data-room='work']")
        ask_staff("ha")
        game.click("[data-law-recruit='1']")
        game.wait_for_selector(".pnl-cine-live")
        game.wait_for_function("document.querySelector('.pnl-cine-live')?.innerText.includes('đánh dấu')")
        assert "đánh dấu" in game.locator(".pnl-cine-live").inner_text(),"Không có lời phỏng vấn cận cảnh"
        assert game.evaluate("document.querySelector('.tq-world').clientWidth>document.querySelector('.tq-stage').clientWidth"),"Camera không phóng cảnh thật"
        for key in ("degree","experience","legalInterest","academyLaw"):
            game.wait_for_selector(f"input[name='law-recruit-{key}']")
        assert game.locator("[data-law-recruit-next]").is_disabled(),"Thi tuyển cho bỏ trống"
        before_law = game.evaluate("()=>{const d=PNLDaily.touch(PNLProfile.read().characterId);return {exp:d.careerExp,cash:d.cash}}")
        game.check("input[name='law-recruit-degree']")
        assert game.locator("[data-law-recruit-next]").is_disabled(),"Thi tuyển nhận khi mới chọn 1 tiêu chí"
        game.check("input[name='law-recruit-experience']")
        assert not game.locator("[data-law-recruit-next]").is_disabled(),"Thi tuyển không nhận đủ 2 tiêu chí"
        game.click("[data-law-recruit-next]")
        game.wait_for_selector("[data-law-practice='1']")
        assert game.evaluate("()=>{const d=PNLDaily.touch(PNLProfile.read().characterId);return d.ledger.career.rankId==='LAWYER_INTERN'&&d.ledger.career.activeJobModeId==='job_lawyer_intern'&&d.ledger.practice.recruitment.selectedCount===2&&d.careerExp>="+str(before_law['exp'])+"&&d.cash>="+str(before_law['cash'])+"}"),"Không mở vị trí Luật sư tập sự hoặc mất EXP/PN"
        migrated_law = game.evaluate("""()=>{const id=PNLProfile.read().characterId,key='pnl.nvvp.daily.v1.'+id,before=PNLDaily.touch(id),ledger=JSON.parse(localStorage.getItem(key));ledger.career={version:1,rankId:'NVVP',activeJobModeId:'job_nvvp',rankChangedAt:null,rankChangeEventId:null,history:[],archivedTasks:[]};delete ledger.practice.recruitment;localStorage.setItem(key,JSON.stringify(ledger));const after=PNLDaily.touch(id);return {rank:after.ledger.career.rankId,mode:after.ledger.career.activeJobModeId,exp:after.careerExp,cash:after.cash,beforeExp:before.careerExp,beforeCash:before.cash,history:after.ledger.career.history.length}}""")
        assert migrated_law["rank"] == "LAWYER_INTERN" and migrated_law["mode"] == "job_lawyer_intern" and migrated_law["exp"] == migrated_law["beforeExp"] and migrated_law["cash"] == migrated_law["beforeCash"] and migrated_law["history"] == 1, "Hồ sơ tuyển Công ty luật cũ không tự chuyển chức danh hoặc bị mất EXP/PN"
        assert "Luật sư tập sự" in game.locator(".city-service-action").inner_text(),"Bảng việc làm chưa đổi chức danh"
        game.click("[data-law-practice='1']")
        game.wait_for_selector("[data-law-assign='photo']")
        assert game.locator("[data-law-assign]").count()==7,"Thiếu 7 công việc Công ty luật"
        game.click("[data-law-assign='photo']")
        game.click(".tq-head button")
        game.wait_for_selector(".tq-world[data-room='work']")
        walk_floor(88,84,".tq-world")
        game.click("[data-law-work='photo']")
        assert game.locator("[data-law-answer]").count()==0,"Không hiển thị đáp án giả"
        game.click("[data-law-perform]")
        game.click(".tq-head button")
        ask_staff("ha")
        game.click("[data-law-handoff='photo']")
        assert game.evaluate("()=>{const d=PNLDaily.touch(PNLProfile.read().characterId);return d.lawCompleted===1&&d.careerExp==="+str(before_law['exp']+5)+"&&d.monthlySalary>=5000}"),"Không ghi nhận hoàn thành công việc"
        game.click("[data-law-restart='photo']")
        assert game.evaluate("()=>PNLDaily.touch(PNLProfile.read().characterId).careerExp==="+str(before_law['exp']+5)),"Mất EXP khi nhận lượt mới"
        game.click("[data-law-assign='mailPickup']")
        game.click("#indoorLeave")
        game.wait_for_selector(".city-character")
        game.click("[data-dest='post']")
        game.wait_for_selector("#pnlIndoor")
        game.click(".indoor-npc-label")
        game.click("[data-law-work='mailPickup']")
        assert game.locator("[data-law-answer]").count()==0,"Không hiển thị đáp án giả"
        game.click("[data-law-perform]")
        game.click("#indoorLeave")
        game.wait_for_selector(".city-character")
        game.click("[data-dest='lawfirm']")
        game.wait_for_selector("#pnlIndoor")
        game.click("[data-person='reception'] span")
        game.click(".tq-head button")
        game.click("[data-destination='work']")
        game.wait_for_selector(".tq-world[data-room='work']")
        ask_staff("ha")
        game.click("[data-law-handoff='mailPickup']")
        assert game.evaluate("()=>PNLDaily.touch(PNLProfile.read().characterId).lawCompleted===2"),"Không ghi nhận nhiệm vụ bưu điện"
        game.click(".tq-head button")
        game.click("#tqBack")
        game.wait_for_selector(".tq-world[data-room='lobby']")
        assert "Lễ tân Mai" in game.locator("[data-person='reception']").inner_text()
        assert game.locator(".tq-world [data-destination]").count()==4, "Thiếu biển phòng hành lang"
        assert game.evaluate("()=>document.querySelector('.tq-world').clientWidth<=document.querySelector('.tq-stage').clientWidth+1"),"Hành lang bị cắt"
        game.click("[data-destination='work']")
        game.wait_for_selector(".tq-world[data-room='work']")
        assert game.locator("[data-lawyer]").all_inner_texts()==["Luật sư Hà","Luật sư Hương","Luật sư Chung","Luật sư Thương","Luật sư Sơn"]
        walk_floor(89,91,".tq-world")
        game.wait_for_selector(".tq-talk:not([hidden])")
        assert "Đoàn Gia Hứa" in game.locator(".tq-talk").inner_text()
        game.click(".tq-head button")
        game.click("[data-lawyer='thuong']")
        game.wait_for_selector("#indoorAction [data-lawyer-topic='0']")
        chat_state = game.locator(".tq-talk").inner_text()
        assert "Luật sư Thương" in chat_state and "Danh sách tài liệu" in chat_state,"Không mở hội thoại luật sư: "+chat_state
        game.click("#indoorAction [data-lawyer-topic='0']")
        assert "Lập danh sách tài liệu" in game.locator("#indoorAction [role=status]").inner_text(),"Không tương tác được với luật sư"
        game.click(".tq-head button")
        game.click("#tqBack")
        game.wait_for_selector(".tq-world[data-room='lobby']")
        assert game.locator(".tq-world [data-destination]").count()==4, "Thiếu biển phòng hành lang"
        assert game.evaluate("()=>document.querySelector('.tq-world').clientWidth<=document.querySelector('.tq-stage').clientWidth+1"),"Hành lang bị cắt"
        game.click("[data-destination='admin']")
        game.wait_for_selector(".tq-world[data-room='admin']")
        assert "Vũ Hùng" in game.locator("[data-person='director']").inner_text()
        assert game.locator(".tq-person").count()==1
        game.click("#tqBack")
        game.wait_for_selector(".tq-world[data-room='lobby'] [data-destination='calls']")
        game.click("[data-destination='calls']")
        game.wait_for_selector(".tq-world[data-room='calls']")
        assert game.locator(".tq-person").count()==3
        assert "Quỳnh" in game.locator("[data-person='cashier']").inner_text()
        assert game.locator(".tq-emblem").count()==1 and game.locator(".tq-lettering").count()==0
        game.click("#tqBack")
        game.click("[data-destination='guest']")
        game.wait_for_selector(".tq-world[data-room='guest']")
        assert game.locator(".tq-person").count()==0
        walk_floor(65,84,".tq-world")
        game.wait_for_selector(".tq-talk:not([hidden])")
        assert "Bàn tiếp khách" in game.locator(".tq-talk").inner_text()
        game.click(".tq-head button")
        game.click("#tqBack")
        game.wait_for_selector(".tq-world[data-room='lobby']")
        assert game.evaluate("()=>['#indoorActor','.tq-person'].every(s=>getComputedStyle(document.querySelector(s)).clipPath==='none')"),"Nhân vật bị cắt"
        game.click("#indoorLeave")
        game.wait_for_selector(".city-character")
        game.click("[data-dest='academy']")
        game.wait_for_selector("#pnlIndoor")
        walk_floor(74,72)
        game.click("[data-track='lawyer']")
        for i in range(3):
            game.check(f"[data-entry='{i}']")
        correct = game.evaluate("()=>PNLDaily.academyEntry().map(q=>q.correct)")
        for i, answer in enumerate(correct):
            game.check(f"input[name='entryQ{i}'][value='{answer}']")
        game.click("#academyEnroll")
        game.click("#academyCourse")
        game.wait_for_selector("#academyFinish")
        game.click("#academyFinish")
        game.wait_for_selector("#academyAward")
        assert game.evaluate("()=>{const d=PNLDaily.touch(PNLProfile.read().characterId);return d.academyExp===25&&d.certificates.some(c=>c.trackId==='lawyer')&&d.level===2&&d.monthlySalary===5050&&d.nextLevelExp===50}"),"Tốt nghiệp một lượt, EXP hoặc lương không đúng"
        game.click("#academyAward")
        game.wait_for_selector(".academy-cert")
        game.click("#indoorLeave")
        game.wait_for_selector(".city-character")
        game.evaluate("""()=>{const id=PNLProfile.read().characterId,key='pnl.nvvp.daily.v1.'+id,ledger=JSON.parse(localStorage.getItem(key));ledger.practice={};for(const d of Object.values(ledger.days||{}))delete d.lawJobs;ledger.career={version:1,rankId:'NVVP',activeJobModeId:'job_nvvp',rankChangedAt:null,rankChangeEventId:null,history:[],archivedTasks:[]};localStorage.setItem(key,JSON.stringify(ledger))}""")
        game.evaluate("""()=>{const p=PNLProfile.read();localStorage.setItem('pnl.nvvp.v1.'+p.characterId,JSON.stringify({version:1,hired:true,bonus:false,done:false,stage:'new',score:4}))}""")
        game.click("[data-dest='notary']")
        game.wait_for_url("**/hanh-trinh-nghe-luat-3d.html?entry=city&v=city15")
        game.wait_for_selector("#game:not([hidden])")
        game.locator("#questSteps button").first.click()
        game.wait_for_selector("#acceptOrder",timeout=20000)
        game.click("#acceptOrder")
        game.wait_for_selector("#takeDoc")
        assert game.locator("#modalContent input[type=radio]").count()==0,"Công chứng viên vẫn buộc chọn giấy tờ sai"
        game.click("#takeDoc")
        game.locator("#questSteps button").first.click()
        game.wait_for_selector("#copy",timeout=20000)
        assert game.locator("#modalContent input,#modalContent select").count()==0,"Photocopy vẫn có lựa chọn thừa"
        game.click("#copy")
        game.locator("#questSteps button").first.click()
        game.wait_for_selector("#deliver",timeout=20000)
        assert game.locator("#modalContent input").count()==0,"Bàn giao còn yêu cầu tích tài liệu"
        game.click("#deliver")
        game.wait_for_selector("#finish")
        assert game.evaluate("()=>PNLDaily.touch(PNLProfile.read().characterId).today.tasks.photo==='done'"),"Chưa bàn giao photocopy"
        assert not game_errors, "CITY: lỗi JavaScript "+str(game_errors)
        game.close()
        from check_city_sync import check_city_sync
        check_city_sync(b)
        ghi_chu.append("TTHNNL · Hai phiên mô phỏng máy tính và điện thoại đã khôi phục nhân vật, chặn ghi đè và bỏ lệnh thoát phòng cũ.")
        from check_vpcc import check_vpcc
        desktop = check_vpcc(b, base, False)
        mobile = check_vpcc(b, base, True)
        assert desktop == mobile, "Lệch số hồ sơ VPCC giữa hai màn hình"
        ghi_chu.append(f"VPCC · {desktop} hồ sơ của 3 công chứng viên trên máy tính và điện thoại mô phỏng. Chặn nhận trùng và khôi phục hồ sơ 11.")
        from check_car_case import check_car_case
        for mobile in (False, True):
            check_car_case(b, base, mobile)
        ghi_chu.append("VPCC · Ô tô 03 đạt 26 bước ở 1366 và 390 px, tải lại bước 8, dự thảo, ký, kế toán, lưu trữ, +55/−75 EXP và luyện lại.")
        ghi_chu.append("CITY-12: một nút thực hiện NVVP, EXP 20/30/40, lương +50 PN, chứng nhận HVTP trong một lượt; tuyển dụng ba câu khai thông tin, 7 công việc và làm lại nhiều lượt, bàn giao tại công ty, camera thật; tab riêng, chặn đồ ngủ, vào/ra ngay, lớp học có giảng viên và sinh viên, 5 tầng, thử đồ đúng giới tính.")
        pg.evaluate("()=>{session=null;route('aud:luat-dat-dai')}")
        if pg.evaluate("document.getElementById('gate').hidden"):
            loi.append("Audio Library: khách vượt cổng học phần")
        pg.evaluate("()=>{hideGate();session={code:'AUDIO-TEST',sv:true,han:'2099-12-31',courses:['luat-dan-su']};route('aud:luat-dat-dai')}")
        if pg.evaluate("document.getElementById('gate').hidden"):
            loi.append("Audio Library: sinh viên sai học phần vượt cổng quyền")
        pg.evaluate("()=>{hideGate();session={code:'AUDIO-TEST',sv:true,han:'2099-12-31',courses:['luat-dat-dai']};route('aud:luat-dat-dai')}")
        if not pg.evaluate("cur==='aud:luat-dat-dai' && !!document.querySelector('[data-pnl-audio]')"):
            loi.append("Audio Library: sinh viên đúng học phần không vào được")
        pg.evaluate("()=>{session={code:'AUDIO-GV-TEST',gv:true,gvHp:['luat-dat-dai'],han:'2099-12-31',courses:['luat-dat-dai']};route('aud:luat-dat-dai')}")
        if pg.evaluate("shEdit('luat-dat-dai')"):
            pg.wait_for_selector(".pnl-awb", timeout=5000)
            pg.click("[data-awb-pilot]")
            pg.wait_for_function("document.querySelector('[data-awb-script]').value.length > 100", timeout=10000)
            if pg.evaluate("document.querySelector('[data-awb-export]').disabled"):
                loi.append("Audio workbench: không tải được nguồn nháp")
        pg.evaluate("()=>{session=null;route('aud:phap-luat-dai-cuong')}")
        if not pg.evaluate("cur==='aud:phap-luat-dai-cuong' && !!document.querySelector('[data-pnl-audio]')"):
            loi.append("Audio Library: không mở được học phần công khai")
        pg.set_viewport_size({"width": 390, "height": 844})
        pg.wait_for_selector("[data-pnl-audio]")
        if not pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 2"):
            loi.append("Audio Library: tràn chiều ngang mobile")
        pg.set_viewport_size({"width": 1366, "height": 900})
        ghi_chu.append("Đã kiểm tra Audio Library: MP3, tốc độ, lưu tiến độ, khách/đúng quyền/sai quyền, mobile; bộ lọc, yêu thích, dấu đoạn, hẹn giờ, lời đồng bộ, ẩn nội dung hạn chế/cũ.")
        # mở thử một trang mind map như người dùng
        pg.evaluate("()=>{needsCode=()=>false;route('tl-luat-dan-su-1')}")
        time.sleep(0.6)
        if not pg.query_selector(".mm-canvas"):
            loi.append("Trang mind map không mở được")
        if errs:
            loi.append(f"index.html: lỗi khi mở mind map — {errs[-1][:200]}")
        ghi_chu.append(f"Đã mở thử {so_trang} trang học phần, trang chủ và {kq['n']} tờ mind map.")
        b.close()
    srv.shutdown()


if __name__ == "__main__":
    sys.exit(main())
