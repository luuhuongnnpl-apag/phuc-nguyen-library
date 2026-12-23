"""Regression tests for the Oanh car case. Only the local CI site uses test saves."""
def check_car_case(browser, base, mobile=False):
    page = browser.new_page(viewport=({"width": 390, "height": 844} if mobile
                                     else {"width": 1366, "height": 900}), has_touch=mobile)
    page.set_default_timeout(16000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(base + "/assets/pnl-city/profile.js")
    page.evaluate("""() => {
        const id='city-qa-car';
        localStorage.setItem('pnl.city.profile.v1',JSON.stringify({characterId:id,nickname:'Hứa',artIndex:1}));
        localStorage.setItem('pnl.nvvp.v1.'+id,JSON.stringify({version:1,hired:true,score:4,stage:'new',done:false,bonus:false}));
        localStorage.setItem('pnl.nvvp.daily.v1.'+id,JSON.stringify({version:1,days:{},practice:{notary:{register:'2026-12-20'}}}));
    }""")
    page.goto(base + "/hanh-trinh-nghe-luat-3d.html?entry=city&meet=oanh")
    page.click('[data-case="03"]')
    page.wait_for_url("**/ccv-tap-su-01/index.html*")
    click = page.click
    def go():
        click("#body button.go")
    def pick(*indices):
        for i, v in enumerate(indices):
            page.locator("#body select").nth(i).select_option(index=v)
    def tick(*indices):
        for i in indices:
            page.locator("#body input").nth(i).check()
    for n in range(1, 27):
        page.wait_for_function("n=>typeof ready!=='undefined' && ready && !busy && q.n===n && !failed", arg=n)
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1 && document.querySelector('aside').scrollWidth<=document.querySelector('aside').clientWidth+1"), f"Ô tô tràn ngang bước {n}"
        if n == 8:
            if mobile:
                go()
                assert page.inner_text("#note")
            tick(0, 2, 3)
            go()
            for correct in (1, 0):
                if mobile:
                    page.locator("#body button").nth(1-correct).click()
                    assert page.inner_text("#note")
                page.locator("#body button").nth(correct).click()
            page.evaluate("()=>pending")
            page.reload()
            page.wait_for_function("()=>typeof ready!=='undefined' && ready && q.n===8 && q.ask===2")
            go()
        elif n == 10:
            if mobile:
                page.locator("#body button").first.click()
            page.locator("#body button").last.click()
            go()
        elif n == 14:
            go()
            assert page.inner_text("#note")
            pick(2, 1, 2, 1, 2, 2, 1, 2)
            go()
        elif n == 17:
            for _ in range(4):
                go()
        elif n == 19:
            click("#desk")
            pick(2, 1)
            go()
        elif 20 <= n <= 24:
            if n == 23:
                click("#desk")
                assert page.inner_text("#note")
                tick(0, 2, 3, 4)
            click("#desk")
        else:
            go()
    page.wait_for_selector("#box[open]")
    assert "26 BƯỚC" in page.inner_text("#log")
    total = -75 if mobile else 55
    assert page.evaluate("PNLDaily.touch(playerId).caseExp") == total
    click("#box button")
    click("footer button:last-child")
    click("#log button")
    page.evaluate("()=>pending")
    assert page.evaluate("q.practiceOnly && q.n===1 && !failed")
    assert page.evaluate("PNLDaily.touch(playerId).caseExp") == total
    assert not errors, str(errors)
    page.close()
