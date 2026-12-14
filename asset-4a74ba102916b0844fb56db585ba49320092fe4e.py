from pathlib import Path
import base64,json,gzip,zlib,sys
root=Path('liuli-web/dist')
js=(root/'court.js').read_text()
def embed(file):
 return 'data:text/javascript;base64,'+base64.b64encode((root/file).read_bytes()).decode()
for file in ('vendor/three.js','peaks.js','lite.js'):
 js=js.replace("'./"+file+"'","'"+embed(file)+"'")
raw=(root/'Court.glb').read_bytes()
bits=base64.b64encode(gzip.compress(raw,6,mtime=0)).decode()
js=js.replace("fetch('Court.glb').then(r=>r.arrayBuffer())","new Response(new Blob([Uint8Array.from(atob('"+bits+"'),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()")
js=js.replace("fetch('score.json').then(r=>r.json())",(root/'score.json').read_text())
js=js.replace("fetch('surface.frag').then(r=>r.text())",json.dumps((root/'surface.frag').read_text()))
js=js.replace("new Audio('music.m4a')","new Audio('data:audio/mp4;base64,"+base64.b64encode((root/'music.m4a').read_bytes()).decode()+"')")
html=(root/'index.html').read_text().replace('<script type="module" src="./court.js"></script>','<script type="module">'+js+'</script>')
out=Path('东方净琉璃世界-七重灯树.html')
out.write_text(html)
print('Offline',out,out.stat().st_size)

