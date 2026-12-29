// Amostragem offline de materiais sintéticos para os mapas UV.
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
function fonte(nome,w,h){
  const path=fileURLToPath(new URL('./fontes/'+nome+'.png',import.meta.url));
  const pixels=execFileSync('magick',[path,'-depth','8','rgb:-'],{maxBuffer:8<<20});
  if(pixels.length!==w*h*3)throw Error('Dimensões inesperadas em '+nome);
  return (x,y)=>{
    const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,k=3*(j*w+i);
    const canal=o=>(1-g)*((1-f)*pixels[k+o]+f*pixels[k+o+3])+g*((1-f)*pixels[k+o+3*w]+f*pixels[k+o+3*w+3]);
    return [canal(0),canal(1),canal(2)];
  };
}
const siri=fonte('siri',1254,1254),macro=fonte('macro',1536,1024),peixe=fonte('flancos',1254,1254);
export function quitina(u,v){
  if(u<.5)return siri(2504*u,1252*v);
  const [r,g,b]=macro((u-.5)*3030,525+v*482);
  const l=(r+2*g+b)/4;
  return [l+79,r*.15+l*.85+84,l+86];
}
// Pontos de controle do focinho até o pedúnculo. Pálpebras e íris são geometria separada.
const perfis={
  robalo:[[34,193,235],[85,164,256],[165,138,273],[267,94,280],[383,70,278],[547,59,274],[725,78,273],[888,119,231],[1001,139,212],[1070,133,223]],
  prata:[[20,479,509],[56,453,532],[102,434,548],[184,409,565],[269,392,580],[472,378,590],[680,387,586],[799,410,556],[900,430,536],[990,436,542]],
  couro:[[36,783,813],[76,758,828],[135,740,841],[228,713,858],[328,690,875],[503,680,893],[690,695,880],[803,717,865],[908,742,844],[995,753,837]],
  lambari:[[55,1087,1118],[90,1056,1155],[142,1037,1183],[217,1011,1201],[298,987,1216],[468,970,1233],[633,973,1222],[757,1001,1177],[858,1031,1144],[945,1045,1128]]
};
const olhos={robalo:[165,175,38],prata:[98,491,33],couro:[134,772,30],lambari:[141,1096,45]};
const lerp=(a,b,t)=>a+(b-a)*t;
export function flanco(nome,t,a){
  const tipo=perfis[nome]?nome:'prata',perfil=perfis[tipo];
  const eixo=[0,.05,.114,.17,.224,.38,.54,.66,.75,.851];
  let k=0;while(t>eixo[k+1])k++;
  const f=(t-eixo[k])/(eixo[k+1]-eixo[k]);
  const interp=j=>lerp(perfil[k][j],perfil[k+1][j],f);
  let x=interp(0),y=lerp(interp(1),interp(2),.5+.48*a);
  const [ox,oy,r]=olhos[tipo],dx=x-ox,dy=y-oy,d=Math.hypot(dx,dy);
  if(d<r){
    const q=Math.sqrt(r*r-dy*dy);
    const lo=peixe(ox-q,y),hi=peixe(ox+q,y);
    return lo.map((l,k)=>lerp(l,hi[k],.5+.5*dx/q));
  }
  // Evita duplicar a nadadeira peitoral móvel nas laterais.
  if(t>.21&&t<.45&&tipo!=='lambari'){
    const inicio=tipo==='robalo'?189:tipo==='couro'?819:447;
    const peso=Math.min(1,(y-inicio)/14,(inicio+86-y)/14,(t-.21)*50,(.45-t)*54);
    if(peso>0){
      const original=peixe(x,y),limpo=peixe(527+135*(t-.21)/.24,y);
      return original.map((l,k)=>lerp(l,limpo[k],peso));
    }
  }
  return peixe(x,y);
}
export function escama(u,v){
  return macro(8+(u%1)*1517,7+Math.abs(1-2*(v%1))*493);
}
export function membrana(a,b){
  // Abre os raios da cauda a partir do pedúnculo.
  const abertura=40+82*b;
  return peixe(1011+201*b+21*a*a*b,488+a*abertura);
}
export function iris(x,y){
  return peixe(165+x*31,175+y*31);
}
export function fundo(u,v){
  return macro(9+u*1500,523+v*610);
}
