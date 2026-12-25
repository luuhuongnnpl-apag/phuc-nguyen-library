"""Playwright regression for local PNL, using isolated fictional test profiles."""
def check_intern_batch(browser, base, mobile=False, capture=None, cases=range(4,11)):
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
    def action(a):
        click(f"""#body button[onclick="batch.inspect('{a}')"]""")
    def blocked():
        page.evaluate('()=>pending')
        assert page.evaluate("!batch.canAdvance(q) && !failed")
        assert not page.locator('#body button.go').count()
    def reload_step(n):
        page.evaluate('()=>pending')
        page.reload()
        wait(n)
    cumulative=0
    n=0
    try:
        for i in cases:
            guide='oanh' if i in (4,5,9) else 'tuan'
            page.goto(city+guide)
            page.wait_for_selector('[data-case="random"]')
            ids=page.locator('#internChoices [data-case]').evaluate_all('els=>els.map(e=>e.dataset.case)')
            assert ('09' in ids)==(guide=='oanh') and ('10' in ids)==(guide=='tuan'),ids
            click('[data-case="%02d"]'%i)
            page.wait_for_url('**/ccv-tap-su-01/index.html*')
            for n in range(1,27):
                wait(n)
                assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1 && document.querySelector('aside').scrollWidth<=document.querySelector('aside').clientWidth+1"),(i,n)
                if capture and n in (3,5,11,13,15,16,19,21,23):
                    capture(page,i,n,mobile)
                if n==6:
                    assert page.locator('.documents li').count()==4
                    assert page.evaluate("""() => {
                      try {PNLDaily.selectInternCase(playerId,'qsdd01',selectionVersion,0)}
                      catch(e){return e.message.includes('hoàn tất')}
                      return false
                    }""")
                if n==8:
                    tick({4:[0,2],5:[0,1,3],6:[0,1],7:[0,2],8:[0,1],9:[0,2],10:[0,1]}[i])
                while page.locator('#body button[onclick^="batch.choose"]').count()==2:
                    k=page.evaluate('q.ask')
                    correct=(k+i)%2 if i<9 else [1,0,1][k]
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
                if i in (9,10) and n in (5,11,16):
                    assert page.evaluate('!!actors[6]')==(n>=11)
                    assert page.evaluate('!!actors[5] && !!actors[7]')
                if i==9 and n==11:
                    blocked()
                    if mobile:
                        action('pause')
                        reload_step(n)
                        blocked()
                    action('confirm')
                if i==9 and n==15:
                    blocked()
                    action('keep')
                    assert page.inner_text('#note')
                    blocked()
                    action('fix')
                    reload_step(n)
                    assert 'tặng cho riêng chị An' in page.inner_text('#body')
                if i==10 and n==15:
                    blocked()
                    assert page.evaluate('q.notice.a===15 && q.notice.b===12')
                    action('wait')
                    blocked()
                    if mobile:
                        action('report')
                        reload_step(n)
                        blocked()
                        action('verify')
                    action('clear')
                    assert page.evaluate('batch.canAdvance(q)')
                if i==10 and n==16:
                    blocked()
                    action('split')
                    assert page.inner_text('#note')
                    blocked()
                    action('shares')
                    assert 'không yêu cầu tách thửa' in page.inner_text('#body')
                if n==11 and i==4:
                    click('#body .choice')
                    assert 'K-100' in page.inner_text('#log')
                    click('#log button')
                if n==14:
                    go()
                    assert page.inner_text('#note')
                    pick()
                if n==17:
                    for _ in range({4:2,5:3,6:1,7:3,8:1,9:3,10:3}[i]):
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
            cumulative+=({4:-70,5:-45,6:-90,7:-95,8:-70,9:-80,10:-105} if mobile else {4:50,5:45,6:65,7:65,8:55,9:60,10:70})[i]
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
        page.wait_for_selector('[data-case="%02d"]'%i)
        assert page.locator('#internChoices [data-case]').count()==1
        assert not errors,errors
    except Exception:
        print(i,n,errors,page.url,page.inner_text('body')[:900],flush=True)
        if capture: capture(page,i,99,mobile)
        raise
    finally:
        page.close()
