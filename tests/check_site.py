"""Development only: Python Playwright, PyMuPDF and installed Chromium."""
from pathlib import Path
import os,json,mimetypes
from playwright.sync_api import sync_playwright
import fitz
root=Path(__file__).resolve().parents[1]
chromium=os.environ.get('CHROMIUM_BIN','/usr/bin/chromium')
bad=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=chromium,args=['--no-sandbox','--disable-dev-shm-usage'])
 p=b.new_page(viewport={'width':1024,'height':768})
 failures=[];remote=[]
 p.on('pageerror',lambda e:failures.append(str(e)))
 p.on('request',lambda r:remote.append(r.url) if r.url.startswith(('http://','https://')) else None)
 p.goto((root/'index.html').as_uri())
 assert p.locator('.kit-card').count()==10
 content=p.evaluate('RW.validator.validate(RW.kits,RW.dictionary)')
 print('VALIDATOR',content['stats'],flush=True)
 assert content['stats']['sheets']==103 and content['ok'],content['issues'][:10]
 p.evaluate("RW.ui.openKit('kit-01')")
 p.evaluate("document.fonts.load('22pt ReadingLocal','АЁёУ́')")
 assert p.evaluate("document.fonts.check('22pt ReadingLocal','АЁёУ́')")
 for mode,name in [(False,'color'),(True,'ink')]:
  p.evaluate("(mode)=>document.body.classList.toggle('ink',mode)",mode)
  for n in range(1,11):
   kit='kit-'+str(n).zfill(2)
   p.evaluate("(kit)=>RW.print.prepare(RW.store.getKit(kit).sheets)",kit)
   p.emulate_media(media='print')
   count=p.locator('#print-root>.sheet').count()
   titles=p.locator('#print-root>.sheet h2').all_text_contents()
   overflow=p.evaluate("RW.print.overflow()")
   pdf=fitz.open(stream=p.pdf(prefer_css_page_size=True,print_background=True,display_header_footer=False),filetype='pdf')
   dims=all(abs(q.rect.width-595.28)<1 and abs(q.rect.height-841.89)<1 for q in pdf)
   print('PRINT',name,kit,count,len(pdf),'A4',dims,'overflow',overflow,flush=True)
   assert all(len(q.get_text().strip())>40 for q in pdf),(name,kit,'empty print page')
   if count!=len(pdf) or count!=len(titles) or not dims or overflow:bad.append((name,kit,count,len(pdf),overflow))
   p.emulate_media(media='screen')
 p.evaluate("RW.ui.openSheet('kit-03','kit-03-01')")
 p.wait_for_selector('.preview-space')
 p.set_viewport_size({'width':360,'height':640})
 assert p.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),'horizontal overflow'
 p.evaluate("RW.editor.open('kit-03','kit-03-01')")
 assert p.get_by_role('heading',name='Редактор листа').is_visible()
 assert not failures and not remote,(failures,remote)
 assert not bad,bad
 # Routed in-process HTTP fixture, not a deployed GitHub Pages site.
 p2=b.new_page()
 network=[];broken=[]
 def route(r):
  url=r.request.url
  prefix='https://fixture.invalid/readingworksheets/'
  if not url.startswith(prefix):
   network.append(url);r.abort();return
  rel=url[len(prefix):].split('?',1)[0] or 'index.html'
  target=(root/rel).resolve()
  if not target.is_file() or root not in target.parents:
   broken.append(rel);r.abort();return
  r.fulfill(body=target.read_bytes(),content_type=mimetypes.guess_type(str(target))[0] or 'application/octet-stream')
 p2.route('**/*',route)
 p2.goto('https://fixture.invalid/readingworksheets/')
 assert p2.locator('.kit-card').count()==10
 assert p2.evaluate('Object.values(RW.kits).flatMap(k=>k.sheets).length')==103
 assert not network and not broken,(network,broken)
 b.close()
 print('ACCEPT: 206 A4 pages in two modes, read-only print proof, mobile 360, no external requests, HTTP prefix simulation',flush=True)
