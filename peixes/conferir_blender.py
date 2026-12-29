"""Abre os GLB no Blender 4.5 (bpy), confere ossos, movimentos e níveis, e grava o .blend editável.
   python peixes/conferir_blender.py [--so-conferir] [especie...]"""
import sys
import json
import struct
import os
# O Blender inclui o diretório pessoal na configuração de navegação salva.
os.environ['HOME'] = '/'
import bpy
from pathlib import Path
aqui = Path(__file__).resolve().parent
(aqui / 'blender').mkdir(exist_ok=True)
so, quais = '--so-conferir' in sys.argv, [a for a in sys.argv[1:] if not a.startswith('--')]
for glb in sorted((aqui / 'modelos').glob('*.glb')):
    if quais and glb.stem not in quais:
        continue
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.import_scene.gltf(filepath=str(glb))
    arm = [o for o in bpy.data.objects if o.type == 'ARMATURE']
    malhas = {o.name: len(o.data.polygons) for o in bpy.data.objects if o.type == 'MESH' and o.name.startswith('lod')}
    acoes = sorted(a.name for a in bpy.data.actions)
    assert len(arm) == 1 and len(malhas) == 3 and len(acoes) == 6, (glb.name, len(arm), malhas, acoes)
    for o in bpy.data.objects:
        if o.name in ('lod1', 'lod2'):
            o.hide_set(True); o.hide_render = True
    if not so:
        with glb.open('rb') as f:
            f.seek(12)
            tamanho = struct.unpack('<I', f.read(4))[0]
            f.seek(20)
            asset = json.loads(f.read(tamanho))['asset']
        for chave, valor in dict(asset['extras'], copyright=asset['copyright']).items():
            bpy.context.scene[chave] = valor
        bpy.ops.file.pack_all()
        for imagem in bpy.data.images:
            if imagem.packed_file:
                imagem.filepath = '//../texturas/' + imagem.name + '.jpg'
        bpy.ops.wm.save_as_mainfile(filepath=str(aqui / 'blender' / (glb.stem + '.blend')), compress=True)
    print('OK', glb.name, len(arm[0].data.bones), 'ossos', malhas, acoes)
