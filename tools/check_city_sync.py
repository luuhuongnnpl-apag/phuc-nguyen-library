"""Exercise the real city client with two isolated sessions and an in-memory save."""
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent.parent
SITE = 'https://pnl.test/'
# Only used in intercepted, isolated test pages. No traffic goes to Firebase.
SDK = """
const auth = {
  currentUser: {uid:'qa', isAnonymous:true},
  onAuthStateChanged(f) { queueMicrotask(()=>f(this.currentUser)); return ()=>{} }
};
const db = {
  collection(name) {
    if(name!=='pnl_city_save')throw Error('Wrong collection');
    return {doc(id) {
      if(id!=='sv-TEST01')throw Error('Wrong owner');
      return {firestore:db,async get(){
        const row=await window.readQA();
        return {exists:!!row,data:()=>row}
      }}
    }}
  },
  async runTransaction(f) {
    let row;
    await f({get:r=>r.get(),set:(r,data)=>{row=data}});
    if(row)await window.saveQA(row)
  }
};
const app = {auth:()=>auth,firestore:()=>db};
window.firebase={apps:[],initializeApp:()=>app,firestore:{FieldValue:{serverTimestamp:()=>0}}};
"""


def intercept(route):
    url = route.request.url
    if url.startswith(SITE):
        path = (ROOT / urlsplit(url).path.lstrip('/')).resolve()
        if ROOT in path.parents and path.is_file():
            return route.fulfill(path=path)
    if url.startswith('https://www.gstatic.com/firebasejs/'):
        code = '(()=>{'+SDK+'})()' if url.endswith('/firebase-app-compat.js') else ''
        return route.fulfill(content_type='application/javascript', body=code)
    return route.abort()


def check_city_sync(browser):
    record, errors, contexts = {}, [], []

    def save(row):
        assert row['revision'] == record.get('revision', 0) + 1
        record.update(row)

    def session(mobile):
        ctx = browser.new_context(viewport={'width': 390 if mobile else 1366, 'height': 844},
                                  is_mobile=mobile, has_touch=mobile, reduced_motion='reduce',
                                  timezone_id='Asia/Ho_Chi_Minh', service_workers='block')
        contexts.append(ctx)
        page = ctx.new_page()
        page.clock.set_fixed_time("2026-12-19T06:00:00Z")
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.set_default_timeout(15000)
        page.route('**/*', intercept)
        page.expose_function('readQA', lambda: record.copy() or None)
        page.expose_function('saveQA', save)
        page.add_init_script("""localStorage.setItem('pnl-lop-sv',JSON.stringify({uid:'qa',mssv:'TEST01'}))""")
        page.goto(SITE+'phong-thuc-hanh.html')
        return page

    def visible(page, value):
        page.evaluate("""on=>{
          Object.defineProperty(document,'hidden',{value:!on,configurable:true});
          document.dispatchEvent(new Event('visibilitychange'))
        }""", value)

    profile = """()=>{const p=PNLProfile.read(),d=PNLDaily.touch(p.characterId);
      return [p.characterId,p.nickname,p.artIndex,d.total,d.cash,d.today.tasks.photo]}"""
    try:
        desktop = session(False)
        desktop.click("[data-art='1']")
        desktop.fill('#cityNick', 'PNL QA')
        desktop.click('#cityEnter')
        desktop.wait_for_selector('.city-character')
        expected = desktop.evaluate(profile)
        assert desktop.evaluate('PNLSync.flush()')
        visible(desktop, False)
        phone = session(True)
        phone.wait_for_selector('.city-character')
        assert phone.evaluate(profile) == expected
        phone.click('[data-dest=shop]')
        phone.wait_for_selector('#indoorLeave')
        phone.evaluate('()=>{window.oldExit=document.querySelector("#indoorLeave").onclick}')
        phone.click('#indoorLeave')
        phone.click('[data-dest=cafe]')
        phone.wait_for_selector('.indoor-world[data-room=cafe]')
        phone.evaluate('()=>window.oldExit()')
        assert phone.locator('.indoor-world[data-room=cafe]').count() == 1, 'Lệnh thoát cũ đổi cảnh'
        phone.click('#indoorLeave')
        phone.wait_for_selector('.city-character')
        expected = phone.evaluate(profile)
        assert phone.evaluate('PNLSync.flush()')
        visible(desktop, True)
        desktop.get_by_text('Tải lại từ tài khoản', exact=True).click()
        desktop.wait_for_selector('.city-character')
        assert desktop.evaluate(profile) == expected
        assert desktop.evaluate('PNLDaily.readPosition(PNLProfile.read().characterId)') == 'cafe'
        move = 'pos=>{PNLDaily.position(PNLProfile.read().characterId,pos);return PNLSync.flush()}'
        assert desktop.evaluate(move, 'bank')
        saved = record.copy()
        assert phone.evaluate(move, 'shop') is False, 'Phiên cũ vẫn được ghi'
        assert record == saved and not errors, errors
    finally:
        for ctx in contexts:
            ctx.close()
