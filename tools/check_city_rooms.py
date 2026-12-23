"""Run with python tools/check_city_rooms.py after installing Playwright and Chromium.
Use a temporary browser profile and loopback only. Review the optional screenshots
(CITY_SHOTS directory) against the navy suit, chair and seated staff references.
Check for a smooth chin, no protruding neck, matching head sizes and floor contact.
"""
from pathlib import Path
import os
root=Path(__file__).resolve().parents[1]
shots=os.environ.get("CITY_SHOTS")
if shots: Path(shots).mkdir(exist_ok=True,parents=True)
errors=[]
import threading,http.server,functools
httpd=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=httpd.serve_forever,daemon=True).start()
http.server.SimpleHTTPRequestHandler.log_message=lambda *args:None
from playwright.sync_api import sync_playwright
pw=sync_playwright().start()
b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
ctx=b.new_context()
p=ctx.new_page()
p.set_default_timeout(6000)
httpd.handle_error=lambda *args:None
p.on('pageerror',lambda e:errors.append(str(e)))
url=f'http://127.0.0.1:{httpd.server_port}/'
office=url+'hanh-trinh-nghe-luat-3d.html?entry=city'
case=url+'ccv-tap-su-01/index.html'
ev=p.evaluate
p.goto(url+'assets/pnl-city/profile.js')
def seed(i):
 ev("""i=>{
 let id='city-'+i;localStorage.setItem('pnl.city.profile.v1',JSON.stringify({characterId:id,nickname:'Test',artIndex:1}));
 localStorage.setItem('pnl.nvvp.v1.'+id,JSON.stringify({version:1,hired:true,score:5,stage:'done',done:true,bonus:true}));
 if(i===1)localStorage.setItem('pnl.nvvp.daily.v1.'+id,JSON.stringify({version:1,days:{},practice:{notary:{register:'2026-12-20',first:'2026-12-21',progress:{notary2:1}}}}))
 }""",i)
seed(1)
p.goto(office)
p.goto(url+'phong-thuc-hanh.html?from=office')
p.wait_for_selector('.city-character')
ev("()=>{window.sample=PNLProfile.read();window.exits=0}")
def mount(k):
 ev("""place=>{window.ih?.dispose?.();const args={app:document.querySelector('#app'),place,profile:sample,exit:()=>{window.exits++},alive:()=>true,onSpecial:()=>{}};window.ih=place==='home'?PNLLife.mountHome(args):PNLIndoor.mount(args)}""",k)
 p.wait_for_timeout(300)
assert ev("""async()=>{let total=0;
for(let index=0;index<6;index++)for(let hair=0;hair<2;hair++){
 const im=new Image();im.src=await PNLWardrobe.compose('city-1',index,null,hair);await im.decode();
 for(const view of [im,...Object.values(await PNLWardrobe.directions('city-1',index,null,hair))]){
 let r=PNLFigure.prepare(view);if(r.height<350)throw Error(index+' height '+r.height);
 let c=r.src.getContext('2d').getImageData(0,0,224,400).data;
 for(let y=90;y<185;y++)if(!c.slice(y*896,(y+1)*896).some((v,j)=>j%4===3&&v>60))throw Error(index+' neck gap '+y)
 total++
 }}return total}""") == 48
p.set_default_timeout(6000)
for w,h in [(1454,794),(390,844)]:
 p.set_viewport_size({'width':w,'height':h})
 for k in ['home']+ev('Object.keys(PNLIndoor.layouts)'):
  try:
   mount(k)
   area=ev("""()=>{let a=document.querySelector('.home-v2-scene,.tq-world,.justice iframe,.indoor-world');if(document.querySelector('.justice iframe'))a=document.querySelector('.justice iframe');const r=a.getBoundingClientRect(),s=a.parentElement.getBoundingClientRect();return [r.width,r.height,s.width,s.height].map(Math.round)}""")
   if shots:p.screenshot(path=f"{shots}/{w}-{k}.png")
   before=ev('exits')
   if k=='justice':p.frame_locator('iframe').get_by_text('Ra thành phố',exact=True).first.click()
   else:p.locator({'home':'[data-zone=door]','lawfirm':'#indoorLeave'}.get(k,'[data-station=exit]')).first.click()
   p.wait_for_timeout(65)
   assert ev('exits')==before+1 and area[0]>=w-2 and area[1]>=area[3]-2,(w,k,area)
   print(w,k,'PASS')
  except Exception as e:errors.append((w,k,str(e)))
 for room,base in [('calls',46),('work',42),('admin',48),('guest',43)]:
  mount('lawfirm')
  p.locator(f'[data-destination={room}]').first.click()
  p.wait_for_selector(f'[data-room={room}]')
  p.wait_for_timeout(350)
  ratio=ev("parseFloat(document.querySelector('.tq-player').style.height)")
  assert base<=ratio<=base*1.14,(room,ratio)
  if shots:p.screenshot(path=f"{shots}/{w}-{room}.png")
  before=ev('exits')
  p.locator('#indoorLeave').click()
  assert ev('exits')==before+1
p.set_viewport_size({'width':1366,'height':900})
mount('lawfirm')
assert ev('''()=>{const stage=document.querySelector('.tq-stage').getBoundingClientRect();
 const doors=[...document.querySelectorAll('.tq-world [data-destination]')];
 return doors.length===4 && doors.every(d=>{const r=d.getBoundingClientRect();
 return r.left>=stage.left && r.right<=stage.right && r.top>=stage.top && r.bottom<=stage.bottom})
 && document.querySelector('.tq-world').clientWidth<=stage.width+1
 && document.querySelector('.tq-world').clientHeight>=stage.height-1}''')
if shots:p.screenshot(path=f"{shots}/1366-lobby.png")
p.set_viewport_size({'width':1454,'height':794})
ev("PNLDaily.position('city-1','homeInterior')")
p.goto(url+'phong-thuc-hanh.html?from=office')

p.locator('[data-zone=door]').first.click()
p.wait_for_selector('.city-map-world')
assert ev("PNLDaily.readPosition('city-1')")=="homes"
ev("PNLDaily.position('city-1','homeInterior')")
p.reload()
door=p.locator('[data-zone=door]').first
door.scroll_into_view_if_needed()
r=door.bounding_box()
p.mouse.click(r['x']+r['width']/2,r['y']+r['height']+24)
p.wait_for_selector('.city-map-world')
p.goto(office)
p.locator('.office-door').filter(has_text='Ra thành phố').first.click()
p.wait_for_selector('.city-map-world')
print('VPCC exit',p.url)
b.close()
pw.stop()
httpd.shutdown()
assert not errors,errors
