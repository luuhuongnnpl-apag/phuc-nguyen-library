"""Playwright regression for local PNL, using isolated fictional test profiles."""
def check_intern_batch(browser, base, mobile=False, capture=None, cases=range(4,9)):
    assert base.startswith(('http://127.0.0.1:', 'http://localhost:'))
    page = browser.new_page(viewport=({'width':390,'height':844} if mobile else {'width':1366,'height':900}),has_touch=mobile)
    page.set_default_timeout(14000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(base+'/assets/pnl-city/profile.js')
    page.evaluate("""() => {
      const id='city-qa-batch';
      localStorage.setItem('pnl.city.profile.v1', JSON.stringify({characterId:id,nickname:'Hứa',artIndex:1}));
      localStorage.setItem('pnl.nvvp.v1.'+id,JSON.stringify({version:1,hired:true,score:4,stage:'new',done:false,bonus:false}));
      localStorage.setItem('pnl.nvvp.daily.v1.'+id,JSON.stringify({version:1,days:{},practice:{notary:{register:'2026-12-20'}}}));
    }""")
    def click(selector):
        locator=page.locator(selector)
        locator.tap() if mobile else locator.click()
    def wait(n):
        page.wait_for_function("n=>typeof ready!=='undefined' && ready && !busy && !failed && q.n===n",arg=n)
    def go():
        click('#body button.go')
    def pick():
        for k,sel in enumerate(page.locator('#body select').all()):
            sel.select_option(index=1+(i+k)%2)
    def tick(indices):
        for k in indices:
            page.locator('#body input').nth(k).check()
    def desk():
        click('#desk')
    city=base+'/hanh-trinh-nghe-luat-3d.html?entry=city&meet='
    cumulative=0
    try:
        for i in cases:
            guide='oanh' if i<6 else 'tuan'
            page.goto(city+guide)
            click('[data-case="0%d"]'%i)
            page.wait_for_url('**/ccv-tap-su-01/index.html*')
            for n in range(1,27):
                wait(n)
                assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1 && document.querySelector('aside').scrollWidth<=document.querySelector('aside').clientWidth+1"),(i,n)
                if capture and n in (3,5,13,19,21,23):
                    capture(page,i,n,mobile)
                if n==6:
                    assert page.locator('.documents li').count()==4
                    assert page.evaluate("""() => {
                      try {PNLDaily.selectInternCase(playerId,'qsdd01',selectionVersion,0)}
                      catch(e){return e.message.includes('hoàn tất')}
                      return false
                    }""")
                if n==8:
                    tick({4:[0,2],5:[0,1,3],6:[0,1],7:[0,2],8:[0,1]}[i])
                while page.locator('#body button.choice').count()==2 and n in (6,8,10,12,22):
                    k=page.evaluate('q.ask')
                    correct=(k+i)%2
                    def answer(index):
                        opt=page.locator('#body button.choice').nth(index)
                        opt.tap() if mobile else opt.click()
                    if mobile:
                        answer(1-correct)
                        assert page.inner_text('#note')
                    answer(correct)
                    assert page.evaluate('q.ask')==k+1
                if n==8:
                    page.evaluate('()=>pending')
                    page.reload()
                    wait(n)
                    assert page.locator('#body input:checked').count()>=2
                if n==11 and i==4:
                    click('#body .choice')
                    assert 'K-100' in page.inner_text('#log')
                    click('#log button')
                if n==14:
                    go()
                    assert page.inner_text('#note')
                    pick()
                if n==17:
                    for _ in range({4:2,5:3,6:1,7:3,8:1}[i]):
                        go()
                if n==19:
                    desk()
                    wait(n)
                    pick()
                if 20<=n<=24:
                    if n==23:
                        desk()
                        assert page.inner_text('#note')
                        tick([0,1,3,4])
                    desk()
                else:
                    go()
            page.wait_for_selector('#box[open]')
            assert '26 BƯỚC' in page.inner_text('#log')
            cumulative+=({4:-70,5:-45,6:-90,7:-95,8:-70} if mobile else {4:50,5:45,6:65,7:65,8:55})[i]
            assert page.evaluate('PNLDaily.touch(playerId).caseExp')==cumulative
            assert page.evaluate('PNLDaily.activeInternCase(PNLDaily.touch(playerId).ledger)') is None
            print('PASS',mobile,i,cumulative,flush=True)
            assert not errors,errors
        click('#box > button')
        click('footer button:last-child')
        click('#log button')
        page.evaluate('()=>pending')
        assert page.evaluate('q.practiceOnly && !failed && q.n===1')
        assert page.evaluate('PNLDaily.touch(playerId).caseExp')==cumulative
        page.goto(city+guide)
        page.wait_for_selector('[data-case="0%d"]'%i)
        assert page.locator('#internChoices [data-case]').count()==1
        assert not errors,errors
    except Exception:
        print(i,n,errors,page.url,page.inner_text('body')[:900],flush=True)
        if capture: capture(page,i,99,mobile)
        raise
    finally:
        page.close()
