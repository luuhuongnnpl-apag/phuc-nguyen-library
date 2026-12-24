"""Run python tools/measure_city.py results.jsonl with Playwright Chromium.
Uses loopback, a fictional employee, and a fresh cache for each pair of visits.
Counts compressed response bodies, excluding headers, third parties and favicon.
Only HTML is always fetched. The warm run reuses all other cached resources.
Set CHROMIUM to optionally select a local Chromium executable.
"""

from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
import threading, gzip, functools, http.server, json, os, sys, mimetypes

ROOT = Path(__file__).resolve().parents[1]
CITY = "phong-thuc-hanh.html"
OFFICE = "hanh-trinh-nghe-luat-3d.html?entry=city&v=city15"


@functools.cache
def resource(path):
    body = (ROOT / path).read_bytes()
    compressed = path.endswith((".html", ".js", ".css"))
    if compressed:
        body = gzip.compress(body, 6, mtime=0)
    return body, compressed


hits = []


class Server(http.server.ThreadingHTTPServer):
    request_queue_size = 64


class Handler(http.server.BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, *args):
        pass

    def do_GET(self):
        path = urlsplit(self.path).path.lstrip("/")
        if path == "favicon.ico":
            self.send_response(204)
            self.end_headers()
            return
        if (
            not (
                path in [CITY, OFFICE.split("?")[0]]
                or path.startswith("assets/pnl-city/")
            )
            or ".." in path
            or not (ROOT / path).is_file()
        ):
            self.send_error(404)
            return
        body, compressed = resource(path)
        hits.append([path.split("/")[-1], len(body)])
        self.send_response(200)
        self.send_header(
            "Content-Type",
            mimetypes.guess_type(path)[0] + ("; charset=UTF-8" if compressed else ""),
        )
        if compressed:
            self.send_header("Content-Encoding", "gzip")
        self.send_header(
            "Cache-Control",
            "no-store" if path.endswith(".html") else "public,max-age=600",
        )
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


SEED = """()=>{
 if(location.hostname!=='127.0.0.1'||localStorage.getItem('pnl.city.profile.v1'))return;
 const characterId='city-qa-bench';
 localStorage.setItem('pnl.city.profile.v1',JSON.stringify({characterId,nickname:'QA',artIndex:1}));
 localStorage.setItem('pnl.nvvp.v1.'+characterId,JSON.stringify({version:1,hired:true,score:4,stage:'new',done:false,bonus:false}));
}"""
INIT = "(" + SEED + ")();" + """
// Mark the next frame after the backdrop and interactive targets are ready.
window.qaFrame=false;
const savedDraw=CanvasRenderingContext2D.prototype.drawImage;
CanvasRenderingContext2D.prototype.drawImage=function(img,...parts){
  const ret=savedDraw.call(this,img,...parts);
  if(!qaFrame && img.src?.endsWith('/office-lobby.webp'))qaFrame=true;
  return ret
};
function qaReady(){
 const $=s=>document.querySelector(s);
 const loaded=name=>performance.getEntriesByType('resource').some(e=>e.name.endsWith(name));
 const city=loaded('public-services.webp')&&$('.city-map-bg')?.naturalWidth && $('.city-character')?.naturalWidth && $('[data-dest=notary]')?.onclick;
 const office=qaFrame && $('.office-door') && $('[data-npc=reception]') && ART_IMAGES.every(x=>x.naturalWidth);
 if(city||office)requestAnimationFrame(()=>performance.mark('qa-scene'));
 else requestAnimationFrame(qaReady);
}
requestAnimationFrame(qaReady);"""


def context(b, mobile):
    c = b.new_context(
        viewport=(
            {"width": 390, "height": 844} if mobile else {"width": 1366, "height": 900}
        ),
        is_mobile=mobile,
        has_touch=mobile,
    )
    p = c.new_page()
    p.set_default_timeout(45000)
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.on(
        "response",
        lambda r: errors.append((r.url, r.status)) if r.status >= 400 else None,
    )
    p.on(
        "requestfailed",
        lambda r: errors.append(r.url) if r.url.startswith("http://127.") else None,
    )
    return c, p, errors


def bench(b, base, mobile, kind):
    c, p, errors = context(b, mobile)
    p.add_init_script(INIT)
    s = c.new_cdp_session(p)
    s.send("Network.enable")
    s.send("Network.setBlockedURLs", {"urls": ["https://fonts.*"]})
    s.send(
        "Network.emulateNetworkConditions",
        dict(
            offline=False,
            latency=40,
            downloadThroughput=1250000,
            uploadThroughput=500000,
        ),
    )
    for mode in (["city", "fromCity"] if kind == "fromCity" else ["cold", "warm"]):
        hits.clear()
        if mode == "fromCity":
            (
                p.locator("[data-dest=notary]").tap()
                if mobile
                else p.locator("[data-dest=notary]").click()
            )
            p.wait_for_url("**/" + OFFICE)
        else:
            p.goto(base + (CITY if kind == "city" or mode == "city" else OFFICE))
        p.wait_for_function("performance.getEntriesByName('qa-scene').length>0")
        p.wait_for_function("""() => {
          const paths = performance.getEntriesByType("resource").map(e => e.name);
          return ["turn-rear.webp","turn-side.webp","turn-hair0.webp","heads-v5.webp",
                  "outfit-lam-vest-xanh-v5.webp"].every(name=>paths.some(p=>p.endsWith(name)))
              && [...document.images].every(im=>im.complete);
        }""")
        t = p.evaluate(
            "Math.round(performance.getEntriesByName('qa-scene')[0].startTime)"
        )
        if mode == "city":
            continue
        assert not errors, errors
        if kind != "city":
            assert p.evaluate("ART_IMAGES.length===8")
        assert p.evaluate("PNLProfile.read().characterId==='city-qa-bench'")
        sizes = {
            ext: sum(size for f, size in hits if f.endswith("." + ext))
            for ext in ["html", "js", "css", "webp"]
        }
        assert sum(sizes.values()) == sum(n for _, n in hits), hits
        yield dict(
            page=kind,
            width=390 if mobile else 1366,
            cache=mode,
            ms=t,
            count=len(hits),
            total=sum(sizes.values()),
            **sizes,
            files=hits.copy()
        )
    c.close()


def start():
    # Keep disk access and gzip compression out of the measurements.
    for f in [
        ROOT / CITY,
        ROOT / OFFICE.split("?")[0],
        *(ROOT / "assets/pnl-city").glob("*"),
    ]:
        if f.is_file():
            resource(f.relative_to(ROOT).as_posix())
    server = Server(("127.0.0.1", 0), Handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return "http://127.0.0.1:%s/" % server.server_port


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("Usage: python tools/measure_city.py NEW_FILE.jsonl")
    output = Path(sys.argv[1])
    output.touch(exist_ok=False)
    base = start()
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
        print(b.version)
        for kind in ("city", "office", "fromCity"):
            for mobile in (False, True):
                for i in range(3):
                    for row in bench(b, base, mobile, kind):
                        with output.open("a") as out:
                            print(
                                json.dumps(dict(browser=b.version, trial=i + 1, **row)),
                                file=out,
                            )
                        print(*list(row.values())[:-1], flush=True)
        b.close()
