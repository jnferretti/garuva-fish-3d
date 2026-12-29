"""Confere apenas o índice pronto para commit. Requer zstd, ExifTool e Gitleaks."""
from pathlib import Path
import hashlib
import json
import re
import subprocess
import tempfile

root = Path(__file__).resolve().parents[1]
allowed = re.compile(
    r'(?:trailer/(?:peixes\.mp4|capa\.jpg|CREDITOS\.md)|LICENSE|\.github/workflows/ci\.yml|README\.md|\.gitignore|index\.html|package(?:-lock)?\.json|tools/revisar\.py|'
    r'peixes/(?:(?:CREDITOS|LICENCIAMENTO|LICENSING)\.md|LICENSE(?:-three\.txt)?|'
    r'colecao\.jpg|fontes\.sha256|mapas-aprovados\.json|(?:conferir_blender|verificar_mapas)\.py|'
    r'(?:cena|index|especies|guia|linha|materiais|umidade)\.js|(?:peixes|procedencia|qualidade)\.test\.mjs|'
    r'gerador/(?:(?:atlas|gerar|glb)\.mjs|(?:amostras\.mjs|malha\.js|pigmentos\.js|siri\.js)|fontes/(?:macro|flancos|siri)\.png)|'
    r'modelos/[a-z0-9-]+\.glb|blender/[a-z0-9-]+\.blend|texturas/[a-z0-9-]+\.jpg))')
private = re.compile(rb'/(?:Users|home)/[\w.-]+|[A-Z]:\\Users\\|(?<![\w.+-])[\w.+-]{1,64}@[\w.-]{1,255}\.[a-z]{2,}|https?://[^/\s]+:[^/\s]+@',re.I)

def git(*args):
    return subprocess.check_output(['git', *args], cwd=root)

with tempfile.TemporaryDirectory() as folder:
    for row in git('ls-files','-s','-z').decode().split('\0'):
        if not row:
            continue
        meta,name=row.split('\t',1)
        mode,oid,stage=meta.split()
        if mode!='100644' or stage!='0' or not allowed.fullmatch(name):
            raise SystemExit('Arquivo ou modo inesperado no índice')
        data=git('cat-file','blob',oid)
        path=Path(folder)/name
        path.parent.mkdir(exist_ok=True,parents=True)
        path.write_bytes(data)
        if path.suffix=='.blend':
            data=subprocess.check_output(['zstd','-dqc',str(path)])
            path.with_suffix('.bin').write_bytes(data)
        # Falsos e-mails confirmados por reprodução. Os bytes de índices
        # repetidos e os dois fragmentos em GLB são da malha de manjuba
        # e peixe-rei. Os dois hashes seguintes são blocos JPEG de grande
        # e lambari, também incorporados nos GLB e editáveis.
        # O certificado C2PA original contém o contato da autoridade emissora.
        for value in private.findall(data):
            tag=hashlib.sha256(value).hexdigest()[:16]
            # Seis bytes no fluxo comprimido mdat, fora dos metadados.
            if (name=='trailer/peixes.mp4' and tag=='0b05412a4f67cd1d'
                    and hashlib.sha256(data).hexdigest()=='a3e059b5737ad5b6d00d532c61afbe9e5172da9733665ab4ee7b8897c701f356'):
                continue
            if path.suffix=='.glb' and (re.fullmatch(rb'(.)\.\1.\1@(.).\2\.\2.\2',value) or tag in ('bb9316433d1de132','0d8d01720295a2e6')):
                continue
            if path.suffix in ('.jpg','.blend','.glb') and tag in ('00c6039d1633f50b','890f2cac3b59bd60'):
                continue
            if name=='peixes/gerador/fontes/flancos.png' and tag=='864886422484e13c':
                continue
            raise SystemExit('Possível dado privado em '+name)
    info=json.loads(subprocess.check_output(['exiftool','-j','-r','-ext','jpg','-ext','png',
        '-GPS:all','-Artist','-Author','-OwnerName','-SerialNumber','-Email',folder]))
    if any(set(record)-{'SourceFile'} for record in info):
        raise SystemExit('Revise metadados das imagens')
    subprocess.run(['gitleaks','dir','--no-banner','--redact=100',folder],check=True)
