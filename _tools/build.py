"""Construye la versión demo del sitio de Kolita a partir de la rama `redesign`.
Uso: python3 _tools/build.py   (desde la carpeta kolita-demo)
- No toca el repositorio de Lina: lee la rama con `git archive`.
- Quita Google Analytics de Lina, el CNAME (kolita.co) y el sitemap.
- Agrega js/kolita-demo.js (datos de ejemplo, sin base de datos ni pagos) y noindex.
- Cambia las rutas absolutas (/css/...) por relativas para que funcione en GitHub Pages.
"""
import os, re, shutil, subprocess, io, tarfile
SRC = '/home/claude/kolita-site'; BRANCH = 'redesign'
DST = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KEEP = {'.git', '_tools', 'README.md', '.nojekyll', 'robots.txt'}
for n in os.listdir(DST):
    if n in KEEP: continue
    p = os.path.join(DST, n); shutil.rmtree(p) if os.path.isdir(p) else os.remove(p)
tar = subprocess.run(['git', '-C', SRC, 'archive', BRANCH], capture_output=True, check=True).stdout
with tarfile.open(fileobj=io.BytesIO(tar)) as t:
    for m in t.getmembers():
        top = m.name.split('/')[0]
        if top in ('_build',) or m.name in ('CNAME', 'sitemap.xml', 'robots.txt', 'README.md'): continue
        t.extract(m, DST, filter='data')
shutil.copy(os.path.join(DST, '_tools/kolita-demo.js'), os.path.join(DST, 'js/kolita-demo.js'))
GA = re.compile(r'[ \t]*(<!--\s*Google tag \(gtag\.js\)\s*-->\s*)?<script async src="https://www\.googletagmanager\.com/gtag/js[^"]*"></script>\s*<script>\s*window\.dataLayer.*?</script>[ \t]*\n?', re.S)
def rel(text, depth):
    pre = '../' * depth
    def link(p):
        if p == '/': return pre + 'index.html'
        if p.startswith(('/#', '/?')): return pre + 'index.html' + p[1:]
        if p.endswith('/'): return pre + p[1:] + 'index.html'
        return pre + p[1:]
    text = re.sub(r'((?:href|src|action)=")(/(?!/)[^"]*)"', lambda m: m.group(1) + link(m.group(2)) + '"', text)
    text = re.sub(r"((?:href|src)=')(/(?!/)[^']*)'", lambda m: m.group(1) + link(m.group(2)) + "'", text)
    for p in ("'/img/", "'/pedido.html?", "'/perfil.html?"):
        text = text.replace(p, "'" + pre + p[2:])
    return text
for root, dirs, files in os.walk(DST):
    dirs[:] = [d for d in dirs if d not in ('.git', '_tools')]
    for f in files:
        if not f.endswith('.html'): continue
        p = os.path.join(root, f); r = os.path.relpath(p, DST); depth = r.count('/')
        t = open(p, encoding='utf-8').read()
        t = GA.sub('', t)
        t = re.sub(r'[ \t]*<link rel="(?:canonical|alternate)"[^>]*>\n?', '', t)
        t = rel(t, depth)
        inj = '\n<meta name="robots" content="noindex, nofollow">\n<script src="%sjs/kolita-demo.js"></script>' % ('../' * depth)
        t = re.sub(r'<head[^>]*>', lambda m: m.group(0) + inj, t, count=1)
        open(p, 'w', encoding='utf-8').write(t)
# El sprite de íconos dentro de kolita-login.js
js = os.path.join(DST, 'js/kolita-login.js')
if os.path.exists(js):
    t = open(js, encoding='utf-8').read()
    t = t.replace('href="/img/ui/icons.svg#', "href=\"' + (document.querySelector('script[src$=\"js/kolita-demo.js\"]').getAttribute('src').replace('js/kolita-demo.js','')) + 'img/ui/icons.svg#")
    open(js, 'w', encoding='utf-8').write(t)
open(os.path.join(DST, '.nojekyll'), 'w').close()
open(os.path.join(DST, 'robots.txt'), 'w').write('User-agent: *\nDisallow: /\n')
left = subprocess.run(['grep', '-rl', 'googletagmanager', DST, '--include=*.html'], capture_output=True, text=True).stdout.strip()
print('listo', '| GA restante:', left or 'ninguno')
