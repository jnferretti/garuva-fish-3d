import {Quaternion,Vector3} from 'three';

const {sin,cos,exp,PI}=Math;
const x=new Vector3(1,0,0),y=new Vector3(0,1,0),z=new Vector3(0,0,1);
const pulso=(t,centro,largura)=>exp(-(((t-centro)/largura)**2));

// O relógio é o da captura. Não depende da taxa de quadros nem do relógio do cenário.
export function criarMovimentoLinha(e,ossos){
  const siri=e.tipo==='siri',plano=e.tipo==='linguado';
  const flexao=plano?.63:e.tipo==='bagre'||e.tipo==='jundia'?1.14:1;
  const q=new Quaternion(),pose={};
  return (t,cm)=>{
    const ritmo=Math.min(1.4,Math.max(.69,(28/cm)**.29));
    const fase=t*ritmo;
    const batida=2*PI*(siri?1.52:2.55)*fase+.35*sin(4.7*fase);
    // Primeiro esforço, pausa para a foto e novas tentativas espaçadas.
    const ciclo=2.35*fase+.63*sin(1.64*fase);
    const novo=(.5+.5*cos(ciclo+1.2))**6;
    const impulso=.96*pulso(t,.245,.244)+.53*pulso(t,.60,.126)
      +(.49+.29*exp(-t*.23))*novo*(1-exp(-t*1.6))*(1-pulso(t,1,.35));
    const esforco=.07+impulso;
    if(siri){
      ossos[0].quaternion.identity();
      for(let i=1;i<=10;i++){
        const lado=i>5?1:-1,k=(i-1)%5;
        const a=batida*(1+lado*.07)-k*.91+lado*.83;
        const giro=ossos[i].quaternion;
        if(!k){
          // A pinça com a isca resiste à tração. A outra se ergue e se recolhe.
          const alcance=i===6?.034:.26;
          giro.setFromAxisAngle(z,lado*alcance*(.29*sin(3.7*t)+esforco*sin(a)));
          giro.multiply(q.setFromAxisAngle(x,alcance*.64*esforco*cos(a)));
        }else{
          const remo=k===4;
          const passo=remo?a*.73:a;
          const amplitude=(remo?.29:.16)*(.29+esforco);
          // A ponta acompanha a base com atraso. O remo vira de lado ao voltar.
          const distal=ossos[10+k+(lado>0?4:0)].quaternion;
          const flexao=(remo?.45:.3)*(.34+esforco);
          distal.setFromAxisAngle(z,lado*flexao*(sin(passo-1.12)-.26));
          distal.multiply(q.setFromAxisAngle(x,flexao*(remo?1.32:.52)*cos(passo-.75)));
          giro.setFromAxisAngle(z,lado*amplitude*sin(passo));
          giro.multiply(q.setFromAxisAngle(x,amplitude*cos(passo)*1.18));
          giro.multiply(q.setFromAxisAngle(y,lado*amplitude*(remo?1.45:.61)*sin(passo+.65)));
        }
      }
    }else{
      // A curvatura aumenta do tronco à cauda e chega à ponta com atraso.
      for(let i=0;i<8;i++){
        const onda=batida-.58*i;
        const forca=flexao*esforco*(i===0?-.032:.046+.031*i);
        const giro=ossos[i].quaternion;
        giro.setFromAxisAngle(y,forca*sin(onda));
        giro.multiply(q.setFromAxisAngle(z,forca*.37*sin(onda+.85)));
        giro.multiply(q.setFromAxisAngle(x,.033*esforco*cos(onda)));
      }
      for(const i of [8,9]){
        const lado=i===8?-1:1;
        ossos[i].quaternion.setFromAxisAngle(y,lado*(.135+.07*sin(5*t+lado)+.21*esforco*sin(batida+lado)));
      }
      ossos[10].quaternion.setFromAxisAngle(z,-(.11+.06*impulso)*(1+sin(6.1*fase+.24*sin(batida))));
    }
    // A linha oscila mais devagar que o animal e conserva parte do impulso.
    const pendulo=t*(3.25+.52*ritmo);
    pose.fio=(.088*exp(-1.42*t)+.016)*sin(pendulo)+.023*impulso*sin(batida-.82);
    pose.tranco=.013*impulso*sin(batida*2-.34);
    pose.inclinacao=.048*sin(pendulo-.42)*exp(-.63*t)+esforco*(siri?.13:.105)*sin(batida-.55);
    pose.giro=.116*sin(1.83*t)+.055*sin(2.75*t)+esforco*(siri?.19:.32)*cos(batida);
    pose.profundidade=(siri?.21:.14)*esforco*sin(batida+.74);
    if(!siri){
      // Reação atrasada da cauda e retorno amortecido depois da primeira puxada.
      const cadencia=e.id==='robalo-flecha'?1:ritmo;
      const tempo=t*cadencia;
      const retorno=exp(-1.65*tempo)*sin(7.1*tempo);
      pose.inclinacao+=.078*retorno;
      pose.tranco+=.041*exp(-3.7*t)*sin(11*t-.85);
      pose.giro+=.21*sin(2.9*t-.48)*exp(-.58*t);
      for(let i=2;i<8;i++){
        const atraso=Math.max(0,tempo-.039*i);
        ossos[i].quaternion.multiply(q.setFromAxisAngle(z,
          -.014*flexao*i*exp(-1.85*atraso)*sin(7.1*atraso)));
      }
    }
    return pose;
  };
}
