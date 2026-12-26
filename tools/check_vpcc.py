"""Validate NPC routing against an isolated internship ledger on the CI web server."""


def check_vpcc(browser, base, mobile):
    ctx = browser.new_context(viewport={'width': 390 if mobile else 1366, 'height': 844},
                              has_touch=mobile, reduced_motion='reduce')
    page = ctx.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    try:
        page.set_default_timeout(17000)
        page.goto(base + '/assets/pnl-city/profile.js')
        page.evaluate("""()=>{
          const id='city-qa-vpcc';
          const set=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
          set('pnl.city.profile.v1',{characterId:id,nickname:'PNL QA',artIndex:1});
          set('pnl.nvvp.v1.'+id,{version:1,hired:true,score:4,stage:'new',done:false,bonus:false});
          set('pnl.nvvp.daily.v1.'+id,{version:1,days:{},practice:{notary:{register:'2026-12-20'}}});
        }""")
        url = base + '/hanh-trinh-nghe-luat-3d.html?entry=city&meet='
        page.goto(url + 'ha')
        page.wait_for_selector('[data-case="11"]')
        count = page.evaluate("""()=>{
          const id=PNLProfile.read().characterId, key='pnl.nvvp.daily.v1.'+id;
          const P=PNLPractice,D=PNLDaily, original=localStorage.getItem(key);
          const stations=['ha','notary','tuan'];
          const list=(d,s)=>{
            const box=document.createElement('div');
            P.casePicker(box,d,s,()=>{});
            return Array.from(box.querySelectorAll('[data-case]'),b=>b.dataset.case)
          };
          for(const item of P.internCases){
            const d=D.touch(id);
            if(!list(d,item.station).includes(item.number))throw Error('Thiếu hồ sơ '+item.number);
            D.selectInternCase(id,item.id,0,0);
            const updated=D.touch(id);
            for(const station of stations){
              const expected=item.station===station?item.number:'';
              if(list(updated,station).join()!==expected)throw Error('Sai tuyến '+item.number)
            }
            const next=P.internCases.find(c=>c.station!==item.station);
            let blocked=false;
            try{D.selectInternCase(id,next.id,1,0)}catch(e){blocked=e.message.includes('hoàn tất')}
            if(!blocked||D.activeInternCase(D.touch(id).ledger)!==item.id||
                d.total!==updated.total||d.cash!==updated.cash)throw Error('Sai trạng thái '+item.number);
            localStorage.setItem(key,original)
          }
          return P.internCases.length
        }""")
        assert count >= 17, count
        page.click('[data-case="11"]')
        page.wait_for_selector('#haPanel:not([hidden])')
        page.reload()
        page.wait_for_selector('#haPanel:not([hidden])')
        assert page.evaluate("PNLPractice.internCase(PNLDaily.touch(PNLProfile.read().characterId)).number") == '11'
        assert not page.locator('[data-case]').count()
        assert not errors, errors
        return count
    finally:
        ctx.close()
