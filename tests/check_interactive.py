from pathlib import Path
from tempfile import TemporaryDirectory
import os,subprocess,sys
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parents[1]
with TemporaryDirectory() as tmp,sync_playwright() as pw:
    standalone=Path(tmp)/'Reading-E2-test.html'
    subprocess.run([sys.executable,str(root/'tools/standalone.py'),str(standalone)],check=True)
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN','/usr/bin/chromium'), args=['--no-sandbox'])
    for url in [(root/'index.html').as_uri(),standalone.as_uri()]:
        page=browser.new_page(viewport={'width':360,'height':640},has_touch=True,reduced_motion='reduce')
        errors=[]; extern=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.on('request',lambda r: extern.append(r.url) if not r.url.startswith(('file:','data:','blob:')) else None)
        page.goto(url)
        assert page.locator('.kit-card').count()==10
        result=page.evaluate('RW.interactive.validateDataset()')
        assert result['ok'] and result['sheets']==103,result
        for path in ['kit/kit-01','sheet/kit-01/kit-01-01']:
            page.goto(url+'#'+path)
            expect(page.get_by_role('link',name='Играть')).to_be_visible()
        page.get_by_role('link',name='Играть').tap()
        expect(page.get_by_role('button',name='Начать занятие')).to_be_visible()
        page.get_by_role('button',name='Начать занятие').tap()
        expect(page.locator('.rw-play')).to_be_visible()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        for _ in range(25):
            step=page.get_by_role('button',name='Прочитал',exact=False)
            nxt=page.get_by_role('button',name='Дальше',exact=False)
            if step.count() and step.is_visible() and step.is_enabled(): step.tap()
            elif nxt.count() and nxt.is_visible() and nxt.is_enabled(): nxt.tap()
            elif page.get_by_text('Лучший результат:',exact=False).count(): break
            else:
                print(page.locator('.rw-play').inner_text())
                raise RuntimeError('No next or result')
        stats=page.evaluate('RW.store.playStats()')
        assert stats['rounds']==1 and stats['stickers']['kit-01'],stats
        page.goto(url+'#sheet/kit-01/kit-01-01')
        assert page.evaluate("RW.store.done('kit-01','kit-01-01')")
        before=page.evaluate("JSON.parse(RW.store.exportJSON())")
        assert before['play']['rounds']==1
        assert page.evaluate("""() => {let s=JSON.parse(RW.store.exportJSON()); delete s.play; RW.store.importJSON(JSON.stringify(s)); return RW.store.playStats().rounds===0;}""")
        page.evaluate('(data) => RW.store.importJSON(JSON.stringify(data))',before)
        assert page.evaluate('RW.store.playStats().rounds')==1
        page.get_by_role('button',name='Редактировать',exact=True).tap()
        page.get_by_role('button',name='Проверить выбранный блок в игре').tap()
        expect(page.get_by_text('В предпросмотре результат не записывается.',exact=False)).to_be_visible()
        page.get_by_role('button',name='Начать занятие').tap()
        expect(page.locator('.rw-play')).to_be_visible()
        page.emulate_media(media='print')
        expect(page.locator('.rw-play')).not_to_be_visible()
        assert not errors,errors
        assert not extern,extern
        print('PASS',url.split('/')[-1],result['sheets'],result['activities'],result['items'])
        page.close()
    browser.close()
