import json, struct, sys, os, glob, io
from PIL import Image
n = 0
for glb in glob.glob(os.path.join(sys.argv[1], 'modelos/raposo/*.glb')):
    b = open(glb, 'rb').read()
    jl = struct.unpack('<I', b[12:16])[0]
    j = json.loads(b[20:20+jl]); bin0 = 20 + jl + 8
    base = os.path.splitext(glb)[0]
    for im in j.get('images', []):
        if 'bufferView' not in im: continue
        v = j['bufferViews'][im['bufferView']]
        dados = b[bin0 + v.get('byteOffset', 0): bin0 + v.get('byteOffset', 0) + v['byteLength']]
        ext = 'png' if im.get('mimeType') == 'image/png' else 'jpg'
        alvo = f"{base}_{os.path.basename(im.get('name','x'))}.{ext}"
        if not os.path.exists(alvo):
            open(alvo, 'wb').write(dados); n += 1
print('extraidas', n)
