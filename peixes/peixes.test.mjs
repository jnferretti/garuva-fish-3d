import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {Box3,Vector3} from 'three';
import {especies,criarPeixe,movimentos} from './index.js';
import {fichas} from './guia.js';

// O carregador do Node não tem decodificador de imagens. A bancada testa a renderização.
globalThis.self=globalThis;
globalThis.createImageBitmap=async blob=>{assert(blob.size>1000);return {width:2048,height:1024}};
test('uma malha por ficha',()=>{
  assert.deepEqual(especies.map(e=>e.nome).sort(),Object.keys(fichas).sort());
});
for(const e of especies)test(e.nome,async()=>{
  const bin=await readFile(new URL('./modelos/'+e.id+'.glb',import.meta.url));
  const {scene,animations}=await new GLTFLoader().parseAsync(Uint8Array.from(bin).buffer,'');
  assert.deepEqual(animations.map(a=>a.name),Object.keys(movimentos));
  for(const a of animations){
    assert.equal(a.tracks.length,e.tipo==='siri'?19:11);
    for(const track of a.tracks)assert.deepEqual(track.values.slice(0,4),track.values.slice(-4));
  }
  const peixe=criarPeixe(e.nome);
  for(const nivel of [0,1,2]){
    peixe.nivel(nivel);
    const obj=scene.getObjectByName('lod'+nivel),g=obj.geometry;
    assert.equal(obj.skeleton.bones.length,e.tipo==='siri'?19:11);
    if(e.tipo==='siri'){
      const bones=obj.skeleton.bones;
      const indices=new Set(g.attributes.skinIndex.array);
      for(let i=11;i<19;i++){
        assert.equal(bones[i].parent,bones[i<15?i-9:i-8]);
        assert(indices.has(i),'Segmento sem vértices em '+nivel);
      }
    }
    assert.equal(g.index.count,peixe.geometry.index.count);
    assert(g.index.count/3<[61000,12000,1500][nivel]);
    const tamanho=new Box3().setFromBufferAttribute(g.attributes.position).getSize(new Vector3());
    assert(g.attributes.uv.count===g.attributes.position.count);
    assert(obj.material.normalMap&&obj.material.map&&obj.material.roughnessMap&&obj.material.metalnessMap);
    if(e.tipo==='siri')assert(tamanho.x>e.cm/100);
    else assert(Math.abs(tamanho.x-e.cm/100)<.001);
    assert(g.attributes.normal.array.every(Number.isFinite));
    const pesos=g.attributes.skinWeight;
    for(let i=0;i<pesos.count;i++){
      assert(Math.abs(pesos.getX(i)+pesos.getY(i)-1)<1e-5);
    }
  }
  const ponta=new Vector3(),f=peixe.geometry.attributes.position;
  let k=0;for(let i=1;i<f.count;i++)if(f.getX(i)<f.getX(k))k=i;
  const quadros=Array.from({length:12},(_,i)=>{
    peixe.animar(i/12,'nado');peixe.updateMatrixWorld(true);
    peixe.getVertexPosition(k,ponta);
    return e.tipo==='siri'?ponta.y:ponta.z;
  });
  assert(Math.max(...quadros)-Math.min(...quadros)>.05);
  peixe.descartar();
});

test('o siri mantém a largura da carapaça e a pinça na isca durante a captura',()=>{
  const siri=criarPeixe('siri-mirim'),p=new Vector3(),isca=new Vector3();
  for(const nivel of [0,1,2]){
    siri.nivel(nivel);
    const {position,skinIndex}=siri.geometry.attributes;
    const casco=new Box3();
    let ponta,distancia=Infinity;
    siri.animar(0,'repouso');
    siri.updateMatrixWorld(true);
    siri.pontoLinha(isca);
    for(let k=0;k<position.count;k++){
      if(skinIndex.getX(k)===0)casco.expandByPoint(p.fromBufferAttribute(position,k));
      if(skinIndex.getX(k)!==6)continue;
      const d=siri.getVertexPosition(k,p).distanceTo(isca);
      if(d<distancia){ponta=k;distancia=d}
    }
    assert(Math.abs(casco.getSize(p).x-1)<.001);
    const pontas=siri.skeleton.bones.slice(11);
    const angulos=pontas.map(()=>[]);
    for(let frame=0;frame<=180;frame++){
      siri.animarLinha(frame/60,11);siri.updateMatrixWorld(true);
      pontas.forEach((b,i)=>angulos[i].push(b.quaternion.z));
      assert(siri.getVertexPosition(ponta,p).distanceTo(siri.pontoLinha(isca))<.004);
    }
    for(const valores of angulos)assert(Math.max(...valores)-Math.min(...valores)>.05);
  }
  siri.descartar();
});

test('na linha a cauda desacelera para a foto e o movimento independe dos quadros anteriores',()=>{
  for(const e of especies){
    const animal=criarPeixe(e.nome,2);
    const ossos=animal.skeleton.bones;
    const quadro=t=>{
      const pose=animal.animarLinha(t,e.cm);
      return [...Object.values(pose),...ossos.flatMap(b=>b.quaternion.toArray())];
    };
    const inicio=quadro(.25);
    for(let k=0;k<360;k++){
      const valores=quadro(k/60);
      assert(valores.every(Number.isFinite),e.nome);
      assert(ossos.every(b=>Math.abs(b.quaternion.length()-1)<1e-6));
    }
    assert.deepEqual(quadro(.25),inicio);
    if(e.tipo==='siri'){
      assert(ossos[1].quaternion.angleTo(ossos[6].quaternion)>.02);
      assert(ossos[5].quaternion.angleTo(ossos[10].quaternion)>.02);
    }else{
      const cauda=t=>{
        animal.animarLinha(t,e.cm);
        return Math.hypot(...ossos.slice(2,8).map(b=>b.quaternion.y));
      };
      assert(cauda(.25)>cauda(1)*3,e.nome);
    }
    animal.descartar();
  }
});
