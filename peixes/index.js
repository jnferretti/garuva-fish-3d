import {acabamento} from './materiais.js';
import {peleMolhada} from './umidade.js';
import {criarMovimentoLinha} from './linha.js';
import {juntas} from './gerador/siri.js';
import * as T from 'three';
import {especies,textura} from './especies.js';
import {malha,alturaBoca} from './gerador/malha.js';
export {especies};
export const movimentos={repouso:[2.4,.026],nado:[.92,.136],arrancada:[.36,.215],planeio:[1.6,.044],respiracao:[1.9,.012],fisgado:[.48,.24]};
export function ossos(e){
  if(e.tipo==='siri')return juntas();
  const lista=Array.from({length:8},(_,i)=>({nome:'coluna'+i,pai:i?'coluna'+(i-1):null,pos:[.25-i*.1,0,0]}));
  for(const s of [-1,1])lista.push({nome:s<0?'peitoralE':'peitoralD',pai:'coluna0',pos:[.25,-.02,s*e.w*.48]});
  lista.push({nome:'mandibula',pai:'coluna0',pos:[.41,-.021,0]});
  return lista;
}
export function rotacao(q,i,fase,modo,e){
  const a=fase*Math.PI*2,forca=movimentos[modo][1];
  if(e.tipo==='siri'){
    if(i>=11){
      const lado=i>=15?1:-1,k=(i-11)%4+1;
      return q.setFromAxisAngle(z,lado*(.05+forca)*(k===4?1.28:.87)*Math.sin(a+k*1.3+lado*.83-1.08));
    }
    const lado=i>5?1:-1,k=(i-1)%5;
    return q.setFromAxisAngle(z,i?lado*(.046+forca)*(k===0?.71:1)*Math.sin(a+k*1.3+lado*.83):0);
  }
  if(i===10)return q.setFromAxisAngle(z,-(.5+.5*Math.sin(a))*(modo==='respiracao'?.21:.085));
  if(i>=8)return q.setFromAxisAngle(y,(i===8?-1:1)*(.13+.16*Math.sin(a)));
  const onda=forca*(i===0?-.36:.38+.11*i)*Math.sin(a-i*.68);
  return q.setFromAxisAngle(y,onda*(e.tipo==='linguado'?.57:1));
}
const y=new T.Vector3(0,1,0),z=new T.Vector3(0,0,1),cache=new Map();
function geometria(e,lod){
  const key=e.id+lod;
  if(!cache.has(key)){
    const m=malha(e,lod),g=new T.BufferGeometry();
    for(const [nome,d,n] of [['position',m.p,3],['uv',m.uv,2],['normal',m.n,3],['color',m.c,4],['skinWeight',m.w,4]])g.setAttribute(nome,new T.Float32BufferAttribute(d,n));
    g.setAttribute('skinIndex',new T.Uint16BufferAttribute(m.j,4));g.setIndex(m.i);
    cache.set(key,g);
  }
  return cache.get(key);
}
const peles=new Map();
function material(e){
  const chave=textura(e);
  if(typeof document!=='undefined'&&!peles.has(chave)){
    const loader=new T.TextureLoader();
    const carregar=id=>{
      const mapa=loader.load(new URL(`./texturas/${id}.jpg`,import.meta.url).href);
      mapa.flipY=false;mapa.anisotropy=4;return mapa;
    };
    const map=carregar(chave);map.colorSpace=T.SRGBColorSpace;
    const orm=carregar(chave+'-orm');
    peles.set(chave,{map,normalMap:carregar(chave+'-normal'),roughnessMap:orm,metalnessMap:orm});
  }
  const pele=new T.MeshPhysicalMaterial({...peles.get(chave),side:T.DoubleSide,vertexColors:true,
    roughness:.69,metalness:.66,clearcoat:.34,clearcoatRoughness:.145,
    normalScale:new T.Vector2(.63,-.63),transparent:e.tipo!=='siri'});
  // Luz difusa devolvida pela água e reflexo rasante do céu na pele molhada.
  // A intensidade acompanha a iluminação ambiente, inclusive à noite.
  if(e.tipo!=='siri')pele.defines.PELE_PEIXE=1;
  else {
    const {filme,rugosidade}=acabamento(e);
    pele.clearcoat=filme;pele.clearcoatRoughness=rugosidade;
    pele.clearcoatNormalMap=pele.normalMap;
    pele.clearcoatNormalScale.set(.46,-.46);
  }
  pele.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 olho=normalize(vViewPosition);
      float borda=pow(1.-clamp(dot(normal,olho),0.,1.),3.);
      vec3 ambiente=reflectedLight.indirectDiffuse;
      vec3 brilho=reflect(-olho,normal);
      float janela=smoothstep(.12,.96,dot(brilho,normalize(vec3(.65,.54,.46))));
      outgoingLight+=ambiente*vec3(.46,.62,.67);
      outgoingLight+=min(vec3(.32),ambiente*1.7+reflectedLight.indirectSpecular)
                    *(borda*.78+pow(janela,5.)*.56);
      #if defined(PELE_PEIXE) && defined(USE_MAP)
        // Atlas de peixe: a íris e a pupila ocupam o mesmo disco.
        // Use o reflexo da normal animada para a película sobre a córnea.
        vec2 disco=(vMapUv-vec2(.83,.89))/vec2(.056,.097);
        float cornea=1.-smoothstep(.74,1.,dot(disco,disco));
        vec3 ceu=min(vec3(1.3),irradiance*.34)*vec3(.77,.91,1.);
        float sol=max(0.,dot(brilho,normalize(vec3(-.34,.58,.74))));
        float liso=1.-smoothstep(.19,.48,roughnessFactor);
        outgoingLight+=ceu*(cornea*(.14*smoothstep(.18,.95,brilho.y)+.91*pow(sol,72.))
                        +.085*liso*pow(sol,18.));
      #else
        // Reflexos largos do céu na quitina, interrompidos pela granulação.
        float horizonte=smoothstep(.07,.38,brilho.y);
        float faixa=pow(max(0.,dot(brilho,normalize(vec3(-.38,.58,.72)))),52.);
        vec3 luzCeu=min(vec3(.86),irradiance*.26)*vec3(.74,.9,1.);
        outgoingLight+=luzCeu*(.032*horizonte+.34*faixa)*clamp(1.34-roughnessFactor*2.,.12,.92);
        // Comprime só as altas luzes sem alterar o matiz das manchas.
        float pico=max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b);
        if(pico>.46)outgoingLight*=(.46+.52*(1.-exp(-1.923*(pico-.46))))/pico;
      #endif
      #include <opaque_fragment>`);
  };
  if(e.tipo!=='siri')pele.faseFranja=peleMolhada(pele,e);
  return pele;
}
// Comprimento unitário antes da aplicação da escala.
export function criarPeixe(nome,lod=1){
  const e=especies.find(x=>x.nome===nome||x.id===nome);
  if(!e)throw new Error('Peixe desconhecido '+nome);
  const mat=material(e);
  const obj=new T.SkinnedMesh(geometria(e,lod),mat),lista=ossos(e),bones=[];
  obj.name=e.id;obj.userData.altura=e.h;
  for(const o of lista){
    const b=new T.Bone(),pai=bones.find(b=>b.name===o.pai);
    b.name=o.nome;b.position.fromArray(o.pos);
    if(pai)b.position.sub(new T.Vector3(...lista.find(x=>x.nome===o.pai).pos));
    (pai||obj).add(b);bones.push(b);
  }
  obj.bind(new T.Skeleton(bones));obj.frustumCulled=false;
  // Ponto de contato em coordenadas locais, acompanhando a articulação animada.
  const siri=e.tipo==='siri',pivo=bones[siri?6:0];
  const contato=siri?new T.Vector3(.176,.559,-.053):new T.Vector3(.5,alturaBoca(e.tipo),0);
  const dobradica=new T.Vector3().fromArray(lista[10].pos);
  obj.pontoLinha=out=>{
    out.copy(contato);
    if(!siri)out.sub(dobradica).applyQuaternion(bones[10].quaternion).add(dobradica);
    return out.sub(pivo.position).applyQuaternion(pivo.quaternion).add(pivo.position);
  };
  const animarLinha=criarMovimentoLinha(e,bones);
  const flexivel=['linguado','bagre','jundia'].includes(e.tipo);
  obj.animarLinha=flexivel?(t,cm)=>{
    mat.faseFranja.value=t;
    return animarLinha(t,cm);
  }:animarLinha;
  obj.nivel=n=>{obj.geometry=geometria(e,n)};
  obj.animar=(tempo,modo='nado')=>{
    if(flexivel)mat.faseFranja.value=tempo;
    bones.forEach((b,i)=>rotacao(b.quaternion,i,tempo/movimentos[modo][0],modo,e));
  };
  obj.descartar=()=>{obj.skeleton.dispose();mat.dispose();obj.removeFromParent()};
  return obj;
}
