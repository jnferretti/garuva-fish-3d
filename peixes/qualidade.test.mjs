import {alturaBoca} from './gerador/malha.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {criarPeixe,especies} from './index.js';

// Exercita o gerador procedural, inclusive antes de exportar os GLB.
for(const e of especies)test('Integridade 3D · '+e.nome,()=>{
  const animal=criarPeixe(e.id);
  try{
    for(const lod of [0,1,2]){
      animal.nivel(lod);
      const g=animal.geometry,{position,skinIndex,skinWeight,color,uv}=g.attributes;
      const origem=e.id+' lod'+lod;
      assert(g.index.count%3===0&&g.index.count/3<[61000,12000,1500][lod],origem);
      assert(g.index.array.every(i=>i<position.count),origem+' índice inválido');
      for(const [nome,atributo] of Object.entries(g.attributes)){
        assert.equal(atributo.count,position.count,origem+' '+nome);
        assert(atributo.array.every(Number.isFinite),origem+' '+nome);
      }
      assert(skinIndex.array.every(i=>i<animal.skeleton.bones.length),origem+' junta inválida');
      assert(skinWeight.array.every(w=>w>=0&&w<=1),origem+' peso inválido');
      for(let i=0;i<skinWeight.array.length;i+=4){
        const w=skinWeight.array;
        if(Math.abs(w[i]+w[i+1]+w[i+2]+w[i+3]-1)>1e-5)assert.fail(origem+' soma dos pesos no vértice '+i/4);
      }
      if(e.tipo==='siri')continue;
      g.computeBoundingBox();
      const {min,max}=g.boundingBox;
      assert(Math.abs(max.x-min.x-1)<.001,origem+' comprimento');
      // As extremidades da cauda têm de ser mais finas que a implantação.
      // Compare a média para tolerar diferenças naturais entre raios.
      let base=0,ponta=0,nb=0,np=0;
      for(let i=0;i<uv.count;i++){
        if(uv.getX(i)>.74||uv.getY(i)<.8||position.getX(i)>-.29)continue;
        if(uv.getY(i)<.81){base+=color.getW(i);nb++}
        if(uv.getY(i)>.96){ponta+=color.getW(i);np++}
      }
      assert(nb>0&&np>0&&base/nb-ponta/np>.25,origem+' gradiente de opacidade da cauda');
      // Centro e margem do último anel de pele devem formar um arco.
      let centro=-1,margem=-1;
      for(let i=0;i<uv.count;i++){
        if(uv.getX(i)<.997||uv.getY(i)>.77)continue;
        const t=.5-position.getX(i);
        if(Math.abs(uv.getY(i)-.39)<.01)centro=Math.max(centro,t);
        if(uv.getY(i)<.04)margem=Math.max(margem,t);
      }
      assert(margem>.82&&centro-margem>.015,origem+' pedúnculo reto ou incompleto');
    }
  }finally{animal.descartar()}
});

for(const e of especies.filter(e=>e.tipo!=='siri'))test(e.nome+' · lábio inferior acompanha o anzol nos três níveis de detalhe',async()=>{
  const {Vector3}=await import('three');
  const peixe=criarPeixe(e.id),p=new Vector3(),q=new Vector3();
  try{
    for(const lod of [0,1,2]){
      peixe.nivel(lod);
      const a=peixe.geometry.attributes.position;
      let labio=-1;
      for(let i=0;i<a.count;i++){
        if(p.fromBufferAttribute(a,i).distanceTo(q.set(.5,alturaBoca(e.tipo),0))<1e-6){labio=i;break}
      }
      assert(labio>=0);
      for(let i=0;i<=180;i++){
        peixe.animarLinha(i/60,e.cm);
        peixe.updateMatrixWorld(true);
        assert(peixe.getVertexPosition(labio,p).distanceTo(peixe.pontoLinha(q))<1e-6);
      }
    }
  }finally{peixe.descartar()}
});
