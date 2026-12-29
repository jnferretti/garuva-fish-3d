import {acabamento} from '../materiais.js';
import {textura} from '../especies.js';
import {writeFileSync,readFileSync} from 'node:fs';
import {Quaternion} from 'three';
import {glb} from './glb.mjs';
import {especies,ossos,movimentos,rotacao} from '../index.js';
import {malha} from './malha.js';
for(const e of especies){
  if(process.argv[2]&&process.argv[2]!==e.id)continue;
  const escala=x=>x*e.cm/100;
  const esqueleto=ossos(e).map(o=>({...o,pos:o.pos.map(escala)}));
  const lods=[0,1,2].map(l=>{
    const g=malha(e,l);g.p=g.p.map(escala);return {partes:[g]};
  });
  const clipes=Object.entries(movimentos).map(([nome,[dur]])=>({nome,trilhas:esqueleto.map((o,i)=>{
    const t=[],v=[];
    for(let k=0;k<=32;k++){
      t.push(k/32*dur);v.push(...rotacao(new Quaternion(),i,k/32,nome,e).toArray());
    }
    return {osso:o.nome,t,q:true,v};
  })}));
  const imagens=['','-normal','-orm'].map(s=>{
    const nome=textura(e)+s;
    return {nome,tipo:'image/jpeg',dados:readFileSync(new URL('../texturas/'+nome+'.jpg',import.meta.url))};
  });
  const {filme,rugosidade,relevo}=acabamento(e);
  const materiais=[{name:'pele',doubleSided:true,alphaMode:e.tipo==='siri'?'OPAQUE':'BLEND',
    normalTexture:{index:1,scale:relevo},extensions:{KHR_materials_clearcoat:{clearcoatFactor:filme,clearcoatRoughnessFactor:rugosidade}},
    pbrMetallicRoughness:{baseColorTexture:{index:0},metallicRoughnessTexture:{index:2},metallicFactor:.66,roughnessFactor:.69}}];
  if(e.tipo==='siri')materiais[0].extensions.KHR_materials_clearcoat.clearcoatNormalTexture={index:1,scale:.46};
  const credito='© 2026 Garuva 3D · Peixes de Garuva · CC BY 4.0 (contribuições próprias)';
  const assetExtras={title:e.nome,author:'Garuva 3D',license:'https://creativecommons.org/licenses/by/4.0/',
    source:'https://github.com/jnferretti/garuva-fish-3d',
    provenance:'Mapas procedurais com amostras geradas por IA (ChatGPT, gpt-image).',
    textures:textura(e)};
  const bin=glb({generator:'garuva-peixes',ossos:esqueleto,lods,materiais,imagens,clipes,assetExtras,extras:{nome:e.nome,cm:e.cm,credito}});
  writeFileSync(new URL('../modelos/'+e.id+'.glb',import.meta.url),bin);
  console.log(e.id,lods.map(l=>l.partes[0].i.length/3));
}
