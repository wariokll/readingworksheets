"""Development only: browser checks for the real UI."""
from pathlib import Path
import os,json
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage'])
 p=b.new_page(viewport={'width':1024,'height':768});errors=[];remote=[]
 p.set_default_timeout(7000)
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('request',lambda r:remote.append(r.url) if r.url.startswith(('http://','https://')) else None)
 p.goto((root/'index.html').as_uri())
 p.evaluate("RW.ui.openSheet('kit-01','kit-01-01')")
 p.get_by_role('button',name='Редактировать',exact=True).click()
 p.get_by_role('heading',name='Редактор листа').wait_for()
 title=p.locator('.ed-paper .sheet-title').first
 old=title.inner_text()
 title.dblclick()
 p.get_by_role('textbox',name='Правка на листе: Заголовок').fill('Пробный заголовок')
 p.get_by_role('button',name='Применить',exact=True).click()
 assert title.inner_text().endswith('Пробный заголовок')
 p.get_by_role('button',name='Отменить',exact=True).click()
 assert title.inner_text()==old
 p.get_by_role('button',name='Повторить',exact=True).click()
 assert title.inner_text().endswith('Пробный заголовок')
 p.get_by_role('button',name='К листу',exact=False).click()
 p.reload()
 assert p.locator('.preview-space .sheet-title').first.inner_text().endswith('Пробный заголовок')
 export=p.evaluate('RW.store.exportJSON()')
 save=b.new_page()
 save.goto((root/'index.html').as_uri())
 save.evaluate('RW.store.resetAll()')
 save.evaluate('(x)=>RW.store.importJSON(x)',export)
 assert save.evaluate("RW.store.getSheet('kit-01','kit-01-01').title")=='Пробный заголовок'
 save.evaluate("RW.store.resetSheet('kit-01','kit-01-01')")
 assert save.evaluate("RW.store.getSheet('kit-01','kit-01-01').title")!='Пробный заголовок'
 save.close()
 p.goto((root/'index.html').as_uri())
 p.get_by_role('button',name='Создать свой комплект').click()
 d=p.get_by_role('dialog',name='Конструктор комплекта')
 d.get_by_label('Название',exact=True).fill('Контрольный набор')
 n=d.get_by_label('Количество листов');initial=int(n.input_value())
 d.get_by_role('button',name='Добавить и сгенерировать лист').click()
 assert int(n.input_value())==initial+1
 d.get_by_role('button',name='Сохранить комплект',exact=True).click()
 assert p.evaluate("RW.store.listKits().some(k=>k.title==='Контрольный набор')")
 p.reload()
 assert p.evaluate("RW.store.listKits().filter(k=>k.title==='Контрольный набор')[0].sheets.length")==initial+1
 assert not errors and not remote,(errors,remote)
 print('EDITOR/BUILDER PASS: inline edit, undo/redo, reload, JSON round-trip, reset, new counted kit, persistence, no network/errors')
 b.close()
