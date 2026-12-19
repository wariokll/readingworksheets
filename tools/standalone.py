"""Generate one self-contained HTML from the trusted local course sources."""
from pathlib import Path
import base64, json, re, sys
root=Path(__file__).resolve().parents[1]
def safe(p):
 q=(root/p).resolve()
 if root not in q.parents: raise ValueError(f'not a local asset: {p}')
 return q
def data(p,mime):
 return 'data:'+mime+';base64,'+base64.b64encode(safe(p).read_bytes()).decode('ascii')
art={p.name:data(p.relative_to(root),'image/svg+xml') for p in (root/'img').glob('*.svg')}
font=data('fonts/reading-cyrillic.woff2','font/woff2')
s=(root/'index.html').read_text(encoding='utf-8')
def style(m):
 p=m.group(1); css=safe(p).read_text(encoding='utf-8')
 if p=='css/sheet.css': css=css.replace('../fonts/reading-cyrillic.woff2',font)
 return '<style data-source="'+p+'">\n'+css+'\n</style>'
def script(m):
 p=m.group(1); js=safe(p).read_text(encoding='utf-8')
 if p=='js/core.js':js+='\nwindow.RW.embeddedImages=Object.freeze('+json.dumps(art,separators=(',',':'))+');'
 if p=='js/render.js':
  old="im.src=upload?name:'img/'+encodeURIComponent(leaf)"
  assert js.count(old)==1
  js=js.replace(old,"im.src=upload?name:(R.embeddedImages?.[leaf]||'img/'+encodeURIComponent(leaf))")
 return '<script data-source="'+p+'">\n'+re.sub(r'</script',r'<\\/script',js,flags=re.I)+'\n</script>'
s=re.sub(r'<link rel="stylesheet" href="([^"]+)">',style,s)
s=re.sub(r'<script src="([^"]+)"></script>',script,s)
license=(root/'fonts/LICENSE-Noto.txt').read_text(encoding='utf-8').replace('-->','-- >')
s=s.replace('</body>','<!-- Embedded font copyright and license:\n'+license+'\n-->\n</body>')
s=s.replace('<main id="app" class="app-shell" tabindex="-1"></main>','<main id="app" class="app-shell" tabindex="-1"><p>Если комплектов не видно, скачайте файл и откройте его в браузере с включённым JavaScript, а не в предпросмотре чата.</p></main>')
out=Path(sys.argv[1]);out.write_text(s,encoding='utf-8')
