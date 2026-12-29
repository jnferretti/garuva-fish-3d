"""Confere imagens empacotadas sem regravar os editáveis. Requer bpy 4.5 e Node."""
import hashlib
import json
from pathlib import Path
import subprocess
import struct

import bpy

raiz = Path(__file__).resolve().parent
consulta = """import {especies,textura} from './especies.js';
console.log(JSON.stringify(especies.map(e=>[e.id,textura(e)])))"""
pares = json.loads(subprocess.check_output(
    ['node', '--input-type=module', '-e', consulta], cwd=raiz))
falhas = []
for especie, chave in pares:
    arquivo = raiz / 'blender' / (especie + '.blend')
    bpy.ops.wm.open_mainfile(filepath=str(arquivo), load_ui=False, use_scripts=False)
    glb = (raiz / 'modelos' / (especie + '.glb')).read_bytes()
    fim = 20 + struct.unpack_from('<I', glb, 12)[0]
    dados = json.loads(glb[20:fim])
    asset = dados['asset']
    for campo, valor in dict(asset['extras'], copyright=asset['copyright']).items():
        if bpy.context.scene.get(campo) != valor:
            raise SystemExit(f'{especie} sem crédito correspondente em {campo}')
    esperadas = []
    for imagem in dados['images']:
        vista = dados['bufferViews'][imagem['bufferView']]
        inicio = fim + 8 + vista.get('byteOffset', 0)
        esperadas.append(hashlib.sha256(glb[inicio:inicio + vista['byteLength']]).digest())
    esperadas.sort()
    imagens = [i for i in bpy.data.images if i.source == 'FILE']
    obtidas = sorted(hashlib.sha256(i.packed_file.data).digest() for i in imagens if i.packed_file)
    if len(imagens) != 3 or obtidas != esperadas:
        falhas.append(especie)
if falhas:
    raise SystemExit('Mapas divergentes ou externos em ' + ', '.join(falhas))
print(f'{len(pares)} editáveis conferidos, três mapas por modelo.')
