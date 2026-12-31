# Rodar depois de exportar os dois presets na mesma pasta:
#   godot --headless --export-release Web <pasta>/index.html
#   godot --headless --export-pack PC <pasta>/desktop.pck
#   python pos_export.py <pasta>
import os, re, sys
d = sys.argv[1]
def trocar(arq, velho, novo):
    c = os.path.join(d, arq); s = open(c, encoding='utf-8').read()
    assert velho in s, (arq, velho)
    open(c, 'w', encoding='utf-8').write(s.replace(velho, novo, 1))
# 1) PC (placa que le textura S3TC) baixa desktop.pck; celular baixa index.pck
pc, wasm = os.path.getsize(os.path.join(d, 'desktop.pck')), os.path.getsize(os.path.join(d, 'index.wasm'))
escolha = ("if ((() => { const g = document.createElement('canvas').getContext('webgl2'); "
           "return !!(g && g.getExtension('WEBGL_compressed_texture_s3tc')); })()) {\n"
           "\tGODOT_CONFIG.mainPack = 'desktop.pck';\n"
           f"\tGODOT_CONFIG.fileSizes = {{ 'desktop.pck': {pc}, 'index.wasm': {wasm} }};\n}}\n")
trocar('index.html', 'const engine = new Engine(GODOT_CONFIG);', escolha + 'const engine = new Engine(GODOT_CONFIG);')
# 2) versao nova vale na hora (sem isso o navegador segue servindo a antiga que guardou)
sw = 'index.service.worker.js'
trocar(sw, "self.addEventListener('install', (event) => {\n", "self.addEventListener('install', (event) => {\n\tself.skipWaiting();\n")
trocar(sw, "self.addEventListener('activate', (event) => {\n", "self.addEventListener('activate', (event) => {\n\tevent.waitUntil(self.clients.claim());\n")
trocar(sw, 'const CACHEABLE_FILES = ["index.wasm","index.pck"];', 'const CACHEABLE_FILES = ["index.wasm","index.pck","desktop.pck"];')
print('ok')
