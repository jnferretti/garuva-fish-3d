import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,readdirSync} from 'node:fs';
import {especies,textura} from './especies.js';

const url=p=>new URL(p,import.meta.url);
const ler=p=>readFileSync(url(p));
const hash=b=>createHash('sha256').update(b).digest('hex');
const atlas=JSON.parse(ler('./mapas-aprovados.json'));
const nomes=['flancos.png','macro.png','siri.png'];

test('originais identificados, manifesto e créditos publicados',()=>{
  const manifesto=ler('./fontes.sha256').toString().trim().split(/\r?\n/);
  const aviso=ler('./CREDITOS.md').toString();
  const pagina=ler('../index.html').toString();
  assert.deepEqual(readdirSync(url('gerador/fontes')).filter(n=>!n.startsWith('.')).sort(),nomes);
  assert.equal(manifesto.length,nomes.length);
  for(const nome of nomes){
    const b=ler('gerador/fontes/'+nome);
    assert.ok(manifesto.includes(hash(b)+'  peixes/gerador/fontes/'+nome),nome);
    for(const marca of ['ChatGPT','gpt-image','trainedAlgorithmicMedia'])assert.ok(b.includes(marca),nome);
    assert.ok(aviso.includes(nome),nome);
  }
  assert.ok(pagina.includes('peixes/CREDITOS.md'));
  assert.match(ler('LICENSE').toString(),/Copyright .*Garuva 3D/);
  assert.deepEqual(ler('LICENSE-three.txt'),ler('../node_modules/three/LICENSE'));
  for(const texto of [aviso,pagina,ler('LICENSING.md').toString()]){
    assert.ok(texto.includes('https://creativecommons.org/licenses/by/4.0/')&&texto.includes('MIT'));
  }
});

test('mapas e modelos correspondem ao catálogo',()=>{
  const mapas=[...new Set(especies.map(textura))].flatMap(k=>['','-normal','-orm'].map(s=>k+s+'.jpg'));
  const atual=atlas[hash(ler('gerador/atlas.mjs'))];
  assert.ok(atual,'Reproduza o atlas isoladamente antes de aprovar uma nova versão');
  for(const nome of mapas)assert.equal(hash(ler('texturas/'+nome)),atual[nome],nome);
  for(const [p,ext,lista] of [['texturas','jpg',mapas],['modelos','glb',especies.map(e=>e.id+'.glb')],['blender','blend',especies.map(e=>e.id+'.blend')]]){
    assert.deepEqual(readdirSync(url(p)).filter(x=>x.endsWith('.'+ext)).sort(),lista.sort());
  }
});

for(const e of especies)test('JPEGs incorporados em '+e.id,()=>{
  const b=ler('modelos/'+e.id+'.glb'),fim=20+b.readUInt32LE(12);
  const g=JSON.parse(b.subarray(20,fim).toString());
  assert.match(g.asset.copyright,/Garuva 3D .*CC BY 4\.0/);
  assert.equal(g.asset.extras.license,'https://creativecommons.org/licenses/by/4.0/');
  assert.equal(g.asset.extras.source,'https://github.com/jnferretti/garuva-fish-3d');
  assert.equal(g.asset.extras.author,'Garuva 3D');
  assert.equal(g.asset.extras.title,e.nome);
  assert.equal(g.asset.extras.textures,textura(e));
  assert.ok(ler('CREDITOS.md').toString().split('\n').some(l=>l.startsWith('- `'+textura(e)+'`')&&l.includes(e.nome)));
  assert.equal(g.images.length,3);
  const trio=['','-normal','-orm'].map((s,i)=>{
    const v=g.bufferViews[g.images[i].bufferView],inicio=fim+8+(v.byteOffset??0);
    const nome=textura(e)+s+'.jpg';
    return [nome,hash(b.subarray(inicio,inicio+v.byteLength))];
  });
  assert.ok(Object.values(atlas).some(m=>trio.every(([nome,h])=>m[nome]===h)),'Trio sem procedência');
  for(const [nome,h] of trio)assert.equal(h,hash(ler('texturas/'+nome)),nome);
});
