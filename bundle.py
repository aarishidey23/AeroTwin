import re,base64,subprocess,json,os
from pathlib import Path
d=Path('dist')
def read(n):return (d/n).read_text()
def data(n):return 'data:'+('font/woff2' if n.endswith('woff2') else 'image/webp')+';base64,'+base64.b64encode((d/n).read_bytes()).decode()
app=subprocess.check_output([os.environ.get('ESBUILD','esbuild'),'dist/app-v3.js','--bundle','--format=iife','--minify','--target=es2022'],text=True)
assets={p.name:data(p.name) for p in d.glob('*.webp') if p.name!='hero.webp'}
for part in ['apron','stone']:
 app=app.replace('"'+part+'.webp"','window.ATimages["'+part+'.webp"]')
app=re.sub(r'([a-zA-Z_$][\w$]*)\+"\.webp"',r'window.ATimages[\1+".webp"]',app)
js='window.ATimages='+json.dumps(assets)+';\n'+read('lucide.min.js')+'\n;'+read('pdf.js')+'\n;'+app
css=read('style.css')+read('journey-v3.css')
css=css.replace('url(hero.webp)','var(--hero)').replace('font.woff2',data('font.woff2'))
css=':root{--hero:url('+data('hero.webp')+')}'+css
html=Path('template.html').read_text()
html=re.sub(r'<link[^>]+>|<script[^>]*></script>','',html)
html=html.replace('</head>','<style>'+css+'</style></head>').replace('</body>','<script>'+js.replace('</script','<\\/script')+'</script></body>')
(d/'index.html').write_text(html)
