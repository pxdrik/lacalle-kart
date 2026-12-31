# Rodar depois de exportar os dois presets numa pasta VAZIA:
#   godot --headless --export-release Web <pasta>/index.html
#   godot --headless --export-pack PC <pasta>/desktop.pck
#   python pos_export.py <pasta>
import hashlib, os, sys
d = sys.argv[1]
def ler(arq): return open(os.path.join(d, arq), encoding='utf-8').read()
def gravar(arq, s): open(os.path.join(d, arq), 'w', encoding='utf-8').write(s)
def trocar(s, velho, novo):
    assert velho in s, velho
    return s.replace(velho, novo)

# 0) o motor espera os dados salvos (recordes) para sempre: depois de 8 s abre sem eles
js = ler('index.js')
js = trocar(js, 'return new Promise(function(resolve,reject){FS.syncfs(true,function(err){',
            'return new Promise(function(resolve,reject){let acabou=false;const desisto=setTimeout(function(){acabou=true;'
            'GodotFS._mount_points=[];window.lacalleEtapa?.("sem dados salvos");resolve()},8000);'
            'FS.syncfs(true,function(err){if(acabou)return;clearTimeout(desisto);window.lacalleEtapa?.("dados ok");')
gravar('index.js', js)

# 1) cada versao tem os seus nomes de arquivo: sem isso o navegador mistura o motor antigo, que guardou, com o jogo
#    novo, e a tela de carregamento nunca termina
h = hashlib.sha1()
for arq in ['index.js', 'index.wasm', 'index.pck', 'desktop.pck']:
    h.update(open(os.path.join(d, arq), 'rb').read())
n = 'jogo-' + h.hexdigest()[:10]
nomes = {'index.js': n + '.js', 'index.wasm': n + '.wasm', 'index.pck': n + '.pck', 'desktop.pck': n + '-pc.pck',
         'index.audio.worklet.js': n + '.audio.worklet.js',
         'index.audio.position.worklet.js': n + '.audio.position.worklet.js'}
for velho, novo in nomes.items():
    os.replace(os.path.join(d, velho), os.path.join(d, novo))

pagina = ler('index.html')
pagina = trocar(pagina, '<script src="index.js">', f'<script src="{n}.js">')
pagina = trocar(pagina, '"executable":"index"', f'"executable":"{n}"')
pagina = trocar(pagina, '"index.pck":', f'"{n}.pck":')
pagina = trocar(pagina, '"index.wasm":', f'"{n}.wasm":')
# 2) PC (placa que le textura S3TC e nao ETC, como a dos celulares) baixa o pacote "-pc"; celular baixa o outro
pc, wasm = os.path.getsize(os.path.join(d, n + '-pc.pck')), os.path.getsize(os.path.join(d, n + '.wasm'))
escolha = ("if ((() => { const g = document.createElement('canvas').getContext('webgl2'); "
           "return !!(g && g.getExtension('WEBGL_compressed_texture_s3tc') && !g.getExtension('WEBGL_compressed_texture_etc')); })()) {\n"
           f"\tGODOT_CONFIG.mainPack = '{n}-pc.pck';\n"
           f"\tGODOT_CONFIG.fileSizes = {{ '{n}-pc.pck': {pc}, '{n}.wasm': {wasm} }};\n}}\n")
pagina = trocar(pagina, 'const engine = new Engine(GODOT_CONFIG);', escolha + 'const engine = new Engine(GODOT_CONFIG);')
# quem abriu a versao anterior ainda tem o service worker dela: pede a troca ja
pagina = trocar(pagina, '</head>', "<script>navigator.serviceWorker?.getRegistration().then((r) => r?.update()).catch(() => {});</script>\n</head>")
# aviso na tela, com o erro, se o jogo nao abrir (aviso.js ao lado deste arquivo)
aviso = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'aviso.js'), encoding='utf-8').read()
pagina = trocar(pagina, '</head>', '<script>\n' + aviso.replace('__VERSAO__', n[5:]) + '</script>\n</head>')
pagina = trocar(pagina, 'engine.startGame({', 'window.lacalleMotor(engine);\n\t\tengine.startGame({')
gravar('index.html', pagina)

# 3) service worker: versao nova vale na hora e busca tudo no servidor, nao no que o navegador guardou
arq = 'index.service.worker.js'
sw = ler(arq)
for velho in ['index.js', 'index.audio.worklet.js', 'index.audio.position.worklet.js']:
    sw = trocar(sw, f'"{velho}"', f'"{nomes[velho]}"')
sw = trocar(sw, 'const CACHEABLE_FILES = ["index.wasm","index.pck"];',
            f'const CACHEABLE_FILES = ["{n}.wasm","{n}.pck","{n}-pc.pck"];')
sw = trocar(sw, "self.addEventListener('install', (event) => {\n", "self.addEventListener('install', (event) => {\n\tself.skipWaiting();\n")
sw = trocar(sw, "self.addEventListener('activate', (event) => {\n", "self.addEventListener('activate', (event) => {\n\tevent.waitUntil(self.clients.claim());\n")
sw = trocar(sw, 'cache.addAll(CACHED_FILES)', "cache.addAll(CACHED_FILES.map((f) => new Request(f, { cache: 'reload' })))")
sw = trocar(sw, 'self.registration.navigationPreload.enable()', 'self.registration.navigationPreload.disable()')
sw = trocar(sw, 'response = await self.fetch(event.request);', "response = await self.fetch(event.request, { cache: 'no-cache' });")
gravar(arq, sw)
print('ok', n)
