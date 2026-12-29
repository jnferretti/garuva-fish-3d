import {Color,MathUtils} from 'three';
const {sin,cos,abs,exp}=Math;
const suave=MathUtils.smoothstep;
const tinta=new Color(0x101a23),prata=new Color(0xf6ffff),azul=new Color(0x86bbd2);
const achatado=new Color(0xe7e1cd);

// Pigmentação em coordenadas anatômicas. Tanto o GLB como a malha gerada no
// visualizador recebem as marcas. t cresce do focinho à cauda, v vale 1 no dorso.
export function marcas(e,col,t,v,lado){
  const ruido=sin(t*131+v*7+lado)*cos(v*21-t*55);
  const corpo=suave(t,.18,.27);
  const dorso=suave(v,.08,.85);
  const faixa=(centro,raio)=>exp(-(((v-centro)/raio)**2));
  const x=t+.002*ruido;
  switch(e.tipo){
    case 'palombeta': {
      const mancha=((x-.795)/.029)**2+((v-.48)/.42)**2;
      col.lerp(tinta,.98*(1-suave(mancha,.32,1.45)));
      col.lerp(azul,.26*corpo*faixa(.22,.27)*(1-suave(t,.56,.74)));
      break;
    }
    case 'corvina': {
      const obliqua=cos(131*t+5.2*v+.65*sin(t*31)+.19*ruido);
      col.multiplyScalar(1-.62*corpo*suave(v,-.15,.37)*suave(obliqua,.27,.98));
      col.lerp(prata,.34*corpo*suave(-v,.08,.75));
      break;
    }
    case 'rei':
    case 'manjuba': {
      const rei=e.tipo==='rei',banda=.065+.038*sin(7*t)+.012*ruido;
      col.lerp(tinta,(rei?.74:.37)*corpo*faixa(banda+.154,.077));
      col.lerp(prata,(rei?.98:.71)*corpo*faixa(banda,rei?.132:.164));
      col.lerp(azul,.22*corpo*faixa(banda-.135,.074));
      break;
    }
    case 'tainha':
      col.multiplyScalar(1-.28*corpo*abs(cos((v+.008*ruido)*14))**12);
      break;
    case 'parati':
      col.lerp(azul,.45*dorso*corpo).lerp(prata,.26*corpo*faixa(-.28,.38));
      break;
    case 'bagre':
      if(e.id==='bagre-branco')col.lerp(azul,.34*corpo*faixa(.13,.37)).lerp(prata,.4*suave(-v,.08,.76));
      if(e.id==='bagre-dourado')col.lerp(achatado,.35*suave(-v,.18,.8));
      break;
    case 'jundia':
      col.multiplyScalar(1-.25*corpo*suave(ruido,.42,.87)*suave(v,-.65,.15));
      break;
    case 'pescada':
      col.lerp(azul,.18*corpo*faixa(.12,.41)).lerp(prata,.38*suave(-v,.05,.72));
      break;
    case 'carapicu':
      col.lerp(prata,.35*corpo*faixa(-.25,.49));
      break;
    case 'guaivira':
      col.lerp(azul,.21*corpo*faixa(.29,.38)).lerp(prata,.43*corpo*faixa(-.3,.38));
      break;
  }
}
