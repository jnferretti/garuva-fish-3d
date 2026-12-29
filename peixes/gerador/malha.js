import {marcas} from './pigmentos.js';
import {siri} from './siri.js';
import * as T from 'three';
const {sin,cos,PI,sqrt,abs,pow}=Math, mix=T.MathUtils.lerp,clamp=x=>Math.min(1,Math.max(0,x));
const cor=h=>new T.Color(h);
export function alturaBoca(tipo){
  return tipo==='corvina'?-.034:tipo==='oveva'?.043:tipo==='palombeta'?.012:['robalo','pescada'].includes(tipo)?.01:-.018;
}
export function malha(e,lod){
  if(e.tipo==='siri')return siri(lod);
  const p=[],i=[],c=[],j=[],w=[],uv=[];
  const {h,w:larg,tipo,cauda,corte}=e,plano=tipo==='linguado',barba=['jundia','bagre'].includes(tipo);
  const flecha=e.id==='robalo-flecha';
  const oveva=tipo==='oveva',paloma=tipo==='palombeta';
  const fino=tipo==='robalo'||tipo==='pescada',lamb=tipo==='lambari',cara=tipo==='cara';
  const mugil=tipo==='tainha'||tipo==='parati',gerres=tipo==='carapeba'||tipo==='carapicu';
  const manjuba=tipo==='manjuba',rei=tipo==='rei',guai=tipo==='guaivira',peva=e.id==='robalo-peva';
  const croca=tipo==='corvina',jundia=tipo==='jundia',branco=e.id==='bagre-branco';
  // Centro, altura relativa e raio da órbita. Cada olho segue o relevo
  // do crânio. No linguado, os dois centros estão no flanco pigmentado.
  const [olhoX,olhoV,raioOlho]=flecha?[.119,.31,.023]:peva?[.127,.28,.027]:
    lamb?[.107,.2,.037]:plano?[.128,.29,.024]:barba?[branco?.135:.114,.36,jundia?.015:.013]:
    mugil?[.106,.15,.023]:gerres?[.101,.14,.034]:oveva?[.113,.39,.028]:
    cara?[.138,.22,.031]:manjuba?[.096,.22,.025]:rei?[.093,.25,.024]:
    croca?[.144,.39,.022]:tipo==='pescada'?[.116,.29,.026]:[.109,.25,.028];
  const dorso=cor(e.dorso),prata=cor(e.flanco),fin=cor(e.fin),ventre=cor(0xf5eee0),tinta=cor(0x131d21);
  // t mede a distância do focinho. Interpolação cúbica com tangentes centradas.
  function curva(a,t){
    const u=clamp(t/.85)*(a.length-1),k=Math.min(a.length-2,Math.floor(u)),x=u-k;
    const b=a[k],d=a[k+1],m=(d-(a[k-1]??b))/2,n=((a[k+2]??d)-b)/2;
    return b+x*(m+x*(3*(d-b)-2*m-n+x*(2*(b-d)+m+n)));
  }
  const perfil=flecha?[.19,.49,.73,.91,.97,.975,.86,.735,.534,.392,.38]:
    oveva?[.13,.69,.94,1,.945,.84,.717,.54,.36,.22,.21]:
    paloma?[.075,.57,.88,1,.98,.85,.65,.41,.27,.15,.12]:
    plano?[.07,.58,.83,.96,1,.95,.82,.61,.34,.17,.16]:
    jundia?[.175,.58,.84,.96,1,.87,.71,.56,.46,.41,.4]:
    e.id==='bagre-dourado'?[.135,.557,.834,.966,1,.859,.702,.485,.338,.273,.302]:
    barba?[.181,.65,.9,1,.95,.83,.68,.51,.355,.295,.314]:
    mugil?[.145,.656,.836,.953,.988,.981,.89,.718,.54,.428,.413]:
    gerres?[.135,.593,.786,1,.966,.847,.665,.474,.297,.227,.223]:
    lamb?[.142,.61,.8,.947,.99,.975,.865,.657,.432,.317,.307]:
    cara?[.123,.546,.8,.955,.98,.975,.88,.714,.471,.36,.356]:
    peva?[.16,.493,.772,.914,.995,.97,.852,.697,.451,.323,.325]:
    manjuba||rei?[.154,.595,.8,.929,.989,.954,.835,.68,.504,.325,.31]:
    guai?[.121,.577,.772,.923,.991,.921,.765,.564,.345,.23,.236]:
    croca?[.152,.575,.838,.992,.981,.927,.784,.624,.442,.331,.346]:
    [fino?.132:.106,fino?.475:.55,.794,.956,1,.936,.78,.56,.373,cara?.33:.255,cara?.32:.234];
  const bocaY=alturaBoca(tipo);
  const eixo=flecha?[.028,.018,.014,.012,.004,0,0]:oveva?[bocaY,.02,.008,0,-.004,0,0]:paloma?[bocaY,-.014,-.023,-.01,0,.012,.012]:
    barba?[bocaY+.012,-.004,.011,.008,.002,0,0]:mugil?[bocaY+.011,.003,.008,.011,.013,.008,0]:
    croca?[bocaY+.008,.009,.018,.017,.01,.006,.002]:gerres?[bocaY+.008,.003,.017,.006,.003,.007,.01]:
    [bocaY+.012,.003,.015,.009,0,-.002,0];
  const alto=t=>h*.5*curva(perfil,t),meio=t=>curva(eixo,t);
  const largura=t=>larg*.5*curva(flecha?[.46,.78,.974,1,.89,.68,.43,.26,.18]:barba?[.53,.92,1,.98,.75,.49,.29,.153,.135]:[mugil?.3:.18,mugil?.815:.68,1,.96,.8,.55,.31,.157,.13],t);
  // A placa óssea se sobrepõe ao flanco e a borda recua sob a mandíbula.
  const relevo=(t,v)=>{
    const arco=t-.219+.061*(v+.05)**2+.004*sin(v*7);
    if(flecha){
      const orbital=((t-.119)/.027)**2+((v-.27)/.44)**2;
      const placa=t-.249+.046*(v-.07)**2+.01*sin(v*4);
      const sulco=t-.194+.042*(v-.12)**2;
      return 1+.072*Math.exp(-((placa+.016)**2)*1100)-.057*Math.exp(-placa*placa*13000)
        +.09*Math.exp(-((sulco+.018)**2)*1800)-.043*Math.exp(-sulco*sulco*14800)
        +.038*Math.exp(-((orbital-1)**2)*5)-.03*Math.exp(-orbital*2)
        +.041*Math.exp(-((v-.35)**2)*9)*sin(PI*t/.85);
    }
    const anel=Math.hypot((t-olhoX)/raioOlho,((plano?abs(v):v)-olhoV)*alto(olhoX)/raioOlho);
    return 1+.064*Math.exp(-((arco+.009)**2)*3400)-.052*Math.exp(-(arco**2)*20700)
      +.028*Math.exp(-((anel-1.1)**2)*8)+.032*sin(t*PI/.85)*Math.exp(-((v-.28)**2)*8);
  };
  // Centros diferentes em cada lado do eixo longitudinal da face ocular.
  function orbitaPlana(t,v){
    const lado=v>.047?1:-1;
    return Math.hypot((t-olhoX-lado*.017)/raioOlho,(v-lado*olhoV-.047)*alto(olhoX+lado*.017)/raioOlho);
  }
  const pele=(t,y,s)=>[t,y,s*largura(t)*relevo(t,(y-meio(t))/alto(t))*sqrt(clamp(1-((y-meio(t))/alto(t))**2))];
  function ponto([t,y,z],color,osso,U=.96,V=.9,alpha=1){
    const k=p.length/3;
    p.push(.5-t,y,z);c.push(color.r,color.g,color.b,alpha);uv.push(U,V);
    const u=osso??Math.max(0,Math.min(7,(t-.25)*10)),b=Math.floor(u);
    j.push(b,Math.min(7,b+1),0,0);w.push(1-u+b,u-b,0,0);
    return k;
  }
  function grade(a,b,fn,inverter=false){
    for(let m=0;m<=a;m++)for(let n=0;n<=b;n++){
      const k=fn(m/a,n/b,m,n);
      if(m&&n){
        const A=k-b-2,B=k-b-1,C=k-1;
        if(inverter)i.push(A,C,B,B,C,k);else i.push(A,B,C,B,k,C);
      }
    }
  }
  function pigmento(t,v,s){
    if(plano&&s>0)return ventre;
    const col=prata.clone().lerp(dorso,clamp((v+.13)*1.06)**1.34);
    if(!plano)col.lerp(ventre,clamp(-v-.22)**1.3);
    const mancha=(x,y,a,b)=>clamp(2.6*(1-((t-x)/a)**2-((v-y)/b)**2));
    const ruido=sin(147*t+sin(v*11))*cos(v*24+sin(52*t));
    if(flecha){
      const placa=t-.249+.046*(v-.07)**2+.01*sin(v*4);
      const maxila=vinco(t,v);
      const escudo=t-.194+.042*(v-.12)**2;
      const sombra=clamp((.43-t)*12)*clamp((t-.24)*40)*Math.exp(-((v+.4)**2)*15);
      col.multiplyScalar(1-.43*sombra)
        .lerp(cor(0xe3eff2),.78*mancha(.185,-.28,.067,.56))
        .lerp(cor(0x5c6968),.52*Math.exp(-escudo*escudo*8000))
        .lerp(cor(0xdbe8e3),.43*Math.exp(-((placa+.014)**2)*5100))
        .lerp(cor(0x493630),.86*clamp((.13-t)*45)*Math.exp(-maxila*maxila*145))
        .lerp(cor(0xe0d5ad),.58*clamp((.144-t)*40)*Math.exp(-((maxila+.16)**2)*57))
        .lerp(cor(0x5b4838),.59*mancha(t-placa,0,.006,1.03))
        .lerp(cor(0x8e7951),.31*mancha(.157,.42,.052,.28))
        .lerp(cor(0x9a6a56),.38*mancha(.069,-.62,.05,.25));
    }
    if(paloma)col.lerp(tinta,mancha(.768,.49,.034,.49));
    if(tipo==='rei'||tipo==='manjuba')col.lerp(ventre,clamp(1-abs(v-.094)*4.7));
    if(tipo==='parati')col.lerp(cor(0xe3aa4c),mancha(.24,.13,.025,.23));
    if(t<.24){
      col.lerp(dorso,.27*clamp(v+1));
      col.lerp(cor(0xb06c56),.22*mancha(.184,-.58,.06,.39));
      col.lerp(cor(0x637f7c),.28*mancha(.168,.42,.048,.21));
    }
    if(!plano)col.multiplyScalar(1-.25*mancha(.266,-.24,.044,.225));
    if(!barba&&!plano)col.lerp(cor(0x709ca9),.21*clamp(1-abs(v-.31)*3.8));
    if(oveva&&t>.225&&t<.34)col.lerp(cor(0x986c45),.46*mancha(.285,-.28,.063,.26));
    if(lamb){
      col.lerp(tinta,.86*Math.max(mancha(.29,.13,.023,.27),mancha(.773,0,.071,.56)));
      if(t>.31&&t<.76)col.lerp(cor(0xffdd85),.72*clamp(1-abs(v-.08)*14));
    }

    if(tipo==='tainha'&&t>.205)col.multiplyScalar(1-.44*pow(abs(cos(v*14)),8));
    if(tipo==='corvina'&&v>0&&t>.24)col.multiplyScalar(1-.31*pow(abs(sin(t*64+v*2)),6));
    if(tipo==='carapeba'&&v>-.18)col.multiplyScalar(1-.21*pow(abs(sin(t*27)),4));
    if(cara){
      col.multiplyScalar(1-.4*pow(abs(sin(t*22+v*.26)),6));
      col.lerp(tinta,mancha(.437,0,.059,.25));
      if(t>.16){
        const onda=sin(123*t+5*sin(8*v+29*t)+.6*ruido)+sin(32*v+71*t+3*sin(79*t-8*v));
        const salpico=clamp((onda+.25*sin(143*t+21*v)-1.04)*1.6);
        col.lerp(cor(0x6fc6b7),.8*salpico*clamp(1.1-v*v));
      }
    }
    if(plano||barba){
      col.multiplyScalar(1+ruido*(plano?.14:.09));
      if(plano)for(const [x,y,raio,contraste] of [[.306,.43,.028,.74],[.531,-.315,.018,.57],[.682,.26,.012,.43],[.395,-.58,.01,.37]]){
        const d=Math.hypot((t-x)/raio,(v-y)*alto(x)/raio)+.18*ruido;
        col.lerp(ventre,.34*contraste*Math.exp(-((d-1)**2)*12)).lerp(tinta,contraste*clamp((1.05-d)*2));
      }
    }
    if(!flecha){
      const sombra=clamp((.41-t)*14)*clamp((t-.225)*45)*Math.exp(-((v+.31)**2)*17);
      const anel=Math.hypot((t-olhoX)/raioOlho,((plano?abs(v):v)-olhoV)*alto(olhoX)/raioOlho);
      col.multiplyScalar((1-.34*sombra)*(1-.4*clamp((v+.02)*2)*Math.exp(-((anel-1)**2)*9)));
      if(t<extensao)col.lerp(cor(0x644838),.66*Math.exp(-(vinco(t,v)**2)*104)*clamp((extensao-t)*38));
    }
    if(plano&&s<0){
      const raio=orbitaPlana(t,v);
      col.lerp(cor(0x463826),.69*Math.exp(-((raio-.87)**2)*9))
        .lerp(cor(0xc6ae7a),(.43+.22*ruido)*Math.exp(-((raio-1.23)**2)*16));
    }
    if(manjuba&&t<.202){
      const sulco=vinco(t,v);
      col.lerp(cor(0x36292b),.88*Math.exp(-sulco*sulco*78)*clamp((.199-t)*34))
        .lerp(cor(0xd1b47e),.72*Math.exp(-((sulco+.17)**2)*67));
    }
    if(flecha&&t<.17){
      const orbita=Math.hypot((t-.119)/.023,(v-.31)/.37);
      col.multiplyScalar(1-.49*clamp((v-.21)*2.7)*Math.exp(-((orbita-.94)**2)*8));
    }
    if(!flecha)marcas(e,col,t,v,s);
    return col;
  }
  // Comissura longa na manjuba, boca larga e baixa nos bagres, tubular
  // nos gerreídeos e voltada para cima na oveva.
  const extensao=manjuba?.192:oveva?.168:fino?.167:barba?.105:gerres?.053:.087;
  const abertura=oveva?.013:fino?.012:gerres?.006:barba?.009:lamb?.01:.0075;
  const projecao=oveva?.007:fino?.008:paloma||rei?.005:.002;
  // Centropomus undecimalis, referência lateral UNAM-CIRR-368.
  // A borda mandibular está adiante da maxila. O mesmo contorno parametriza
  // a face e o interior para não abrir uma fenda durante a respiração.
  function labio(v,s){
    // Maxila recurvada e comissura carnosa. A extremidade inferior presa
    // à linha se mantém em t = 0, y = 0,01 para todas as poses.
    const curva=s*s;
    if(!flecha){
      const canto=oveva?.024:fino?.046:barba?.015:manjuba?.023:gerres?.009:mugil?.012:.018;
      const declive=oveva?.033:manjuba?.002:fino?.012:barba?.008:.005;
      const larguraLabio=larg*(barba?.318:fino?.242:gerres?.091:mugil?.245:oveva?.21:.152);
      if(oveva)return [.0045*(1+v)+.019*curva-.0017*curva*sin(4*v),
        bocaY+.011*(1+v)-.016*curva+.003*curva*sin(5*v),larguraLabio*s*(1-.16*v)];
      return [projecao*(1+v)+canto*curva,bocaY+abertura*(1+v)-declive*curva,larguraLabio*s];
    }
    return [.009*(1+v)+.026*curva+.003*sin(6*v)*curva,
      .021+.011*v-.011*curva+.002*sin(4*v)*curva,.026*s*(1-.11*v)];
  }
  // Sulco contínuo desde a comissura até a extremidade subocular do maxilar.
  function vinco(t,v){
    if(manjuba)return v+.37*clamp(t/.172)**.9-.065*sin(36*t);
    if(!flecha)return v+(oveva?.743:barba?.16:manjuba?.265:.427)*clamp(t/extensao)**.72-.053*sin(50*t);
    return v+.58*clamp(t/.115)**.82-.07*sin(48*t)}
  function focinho(t,v,s){
    const [x,y,z]=labio(v,s),f=clamp(1-t/.154)**2;
    const queixo=.0125*clamp(-v*2)*Math.sin(Math.PI*clamp(t/.115))**.55;
    const beiço=Math.exp(-((t-.004)**2)*31500);
    const dobra=vinco(t,v);
    const face=clamp((.144-t)*38)*(.0044*Math.exp(-((dobra+.16)**2)*33)
      -.0033*Math.exp(-dobra*dobra*92)+.0022*Math.exp(-((dobra-.16)**2)*46));
    if(!flecha){
      const mandibula=queixo*(oveva?.72:fino?1:barba?.72:.54);
      const arredondar=mugil||manjuba||oveva||gerres;
      const focinhoCurvo=arredondar?(.009+.008*Number(mugil))*v*sqrt(clamp(t/.035))*clamp(1-t/.079)**2:0;
      const tubo=gerres?.008*sin(PI*clamp(t/.061))*(1-.4*v):0;
      const testa=croca?.021*clamp(v)*sin(PI*clamp(t/.102))**.57:0;
      const arco=oveva?-.008*sqrt(clamp(t/.015))*clamp(1-t/.057)**2*clamp(-v*3):0;
      const orbita=plano&&s<0?.0067*Math.exp(-((orbitaPlana(t,v)-.9)**2)*5)*clamp((.154-t)*60):0;
      const mucosa=oveva?.0045*Math.exp(-((t-.009)**2)*7000)*(1-v*.46):0;
      const placa=barba?.0037*clamp(v)*clamp(1-t/.11)*sin(PI*t/.11)*(.3+.7*s):0;
      const contorno=barba?.17*face+.0006*beiço:.53*face+.0017*beiço;
      return [t+x*f+tubo,meio(t)+v*alto(t)+f*(y-meio(0)-alto(0)*v)-mandibula+focinhoCurvo+testa+arco+placa,
        mix(s*largura(t)*relevo(t,v),z,f)+s*(contorno+mucosa)-orbita];
    }
    return [t+x*f,meio(t)+v*alto(t)+f*(y-.028-alto(0)*v)-queixo,
      mix(s*largura(t)*relevo(t,v),z,f)+s*(face+.0027*beiço)];
  }
  function maxilar(pos,col,u,v,a,origem=pos[0]){
    const k=ponto(pos,col,0,u,v);
    const peso=clamp(-a*2)*clamp((.105-origem)/.062);
    j[4*k+1]=10;w[4*k]=1-peso;w[4*k+1]=peso;
    return k;
  }
  const [nt,na]=(flecha?[[216,112],[82,44],[28,16]]:
    [[plano?186:204,104],[76,40],[barba?22:26,16]])[lod];
  grade(nt,na,(u,a)=>{
    const t=.85*u,v=sin(2*PI*a),s=cos(2*PI*a);
    if(manjuba&&t<.2){
      const pos=focinho(t,v,s),sulco=vinco(t,v);
      pos[2]+=s*clamp((.2-t)*44)*clamp(t/.045)*(.0048*Math.exp(-((sulco+.14)**2)*45)-.0029*Math.exp(-sulco*sulco*128));
      return maxilar(pos,pigmento(t,v,s),.002+.996*u,.39-.375*v,v);
    }
    if(t<.154){
      const pig=pigmento(t,v,s);
      const boca=focinho(t,v,s);
      pig.lerp(cor(0xac9878),.64*Math.exp(-t*180));
      return maxilar(boca,pig,.002+.996*u,.39-.375*v,v);
    }
    // A última fileira de escamas avança mais no centro do pedúnculo.
    // Achate gradualmente a seção até encontrar a membrana entre os raios.
    const q=clamp((t-.784)/.066),fim=q*q*(3-2*q);
    const x=t+fim*(.007-.023*v*v+.0015*sin(9*v));
    return ponto([x,meio(t)+v*alto(t)*(1-.1*fim),s*largura(t)*relevo(t,v)*(1-.88*fim)],pigmento(t,v,s),undefined,.002+.996*u,.39-.375*v);
  });
  {
    grade((flecha?[13,7,3]:[10,6,3])[lod],na,(u,a)=>{
      const v=sin(2*PI*a),s=cos(2*PI*a),[x,y,z]=focinho(0,v,s);
      const ruga=sin(32*PI*a+5*u)*sin(12*PI*a-9*u),dobra=sin(PI*clamp(u*2.6));
      const raio=1-u**1.45,esp=(.0048+.001*ruga)*dobra;
      const tom=cor(0xbcaa8c).lerp(cor(0x925f52),clamp(3*u)).lerp(cor(0x281c19),clamp((u-.24)*2))
        .multiplyScalar(1+.18*ruga+.07*sin(29*u));
      const fundo=flecha?.116:Math.max(.068,extensao*.83);
      return maxilar([mix(x,fundo,u**2.6),mix(flecha?.002:meio(fundo),y,raio)-esp*v,z*raio-esp*s],tom,.96,.9,v);
    },true);
  }
  for(const k of [nt]){
    const o=ponto([.857*k/nt,meio(.85*k/nt),0],dorso);
    for(let a=0;a<na;a++){const b=k*(na+1)+a;i.push(o,b+(k?1:0),b+(k?0:1))}
  }
  // Membranas com raios em relevo e borda ondulada.
  function leque(n,base,ponta,color,osso,caudal=false){
    const peitoral=(osso===8||osso===9);
    const r=lod===2?(caudal?12:Math.min(n,6)):n;
    grade(r*[4,2,1][lod],[6,3,1][lod],(a,b)=>{
      // Desloque os raios sem trocar sua ordem nem mover os extremos.
      const arco=sin(PI*a),livre=caudal&&corte<0?arco*abs(2*a-1):arco;
      const curva=sin(PI*b),dobra=caudal?b*b:b;
      const u=caudal?a:a+livre*(.013*sin(8*a)+.055*curva*(a-.3)+.085*sin(a*r*2.35)/r);
      const x=base(u),y=ponta(u),raio=cos(a*r*2*PI),nervo=(1+raio)*.5;
      const recuo=(caudal||peitoral)?0:(flecha&&n===8?.041*(1-nervo)*arco:0)+(flecha?.46:1)*livre*(.032*(1-nervo)+.014*(1+sin(a*r*2.6)));
      const pt=x.map((v,k)=>mix(v,y[k],b*(1-b*b*recuo)));
      if(peitoral){
        // Continuidade da margem inferior com a parte oval da ponta.
        pt[2]+=Math.sign(x[2])*(.009*curva+.004*arco*b+.00036*raio*b);
        pt[1]+=.009*curva*(1-a)**2;
      }else{
        pt[2]+=dobra*(.00065*raio+.006*curva+.006*b*sin(8*u+.65*b));
        pt[1]+=curva*(caudal?.014*(.5-a):.007*arco);
        pt[0]+=.018*curva*(a-.54);
      }
      if(caudal&&(guai||paloma)){
        // Os raios saem juntos do pedúnculo e abrem antes da forquilha.
        // Evite dobrar o bordo externo para dentro junto à raiz.
        pt[0]=mix(x[0],y[0],b)+.006*curva;
        pt[1]=mix(x[1],y[1],b)+.011*curva*(a-.5);
        pt[2]+=.007*curva*sin(4.3*a+.7);
      }
      // Concentre os feixes junto à base. A curvatura lateral da textura
      // acompanha a abertura dos raios e quebra o aspecto de linhas retas.
      const faixa=.5+(u-.5)*(.78+.22*b)+arco*curva*.038*sin(4*u+.6);
      const opacidade=clamp(.92-.56*b+.12*nervo+.046*sin(a*r*2.6)+.04*arco);
      const matiz=color.clone().lerp(prata,.68*(1-b)**2).lerp(dorso,.26*b**4).multiplyScalar(.98+.10*nervo+.14*b);
      if(peitoral&&branco)matiz.lerp(ventre,.63*clamp(1-a*12));
      if(peitoral)matiz.multiplyScalar(.78-.16*arco);
      if(tipo==='robalo'&&caudal){
        // A linha lateral termina na própria membrana e acompanha suas dobras.
        const linha=Math.exp(-((pt[1]/.00235)**2))*(.48+.43*clamp((b-.21)*3))*(1-.49*b**3);
        matiz.lerp(tinta,linha*.93);
        pt[1]+=.045*curva*(a-.5);
        return ponto(pt,matiz,osso,.01+.72*faixa,.804+.167*b,opacidade+(1-opacidade)*linha*.8);
      }
      return ponto(pt,matiz,osso,
        .01+.72*faixa,.804+.167*b,opacidade);
    });
  }
  leque(18,a=>[.798,(a-.5)*alto(.8)*1.42,0],a=>{
    const d=abs(2*a-1);
    if(flecha){
      // Todos os LODs amostram 1/12 e 11/12. O ponto mais comprido
      // fica antes da extremidade externa, com tangente vertical.
      const x=d>5/6?1-.023*(6*d-5)**2:1-.062*cos(d*.6*PI)**2;
      return [x,(a-.5)*(.216-.025*d**14),0];
    }
    if(corte>0){
      if(guai||paloma){
        const superior=a>.5;
        // Curva contínua entre a reentrância e cada ponta. A metade
        // inferior fica ligeiramente mais curta e menos arqueada.
        const ponta=superior?1:paloma?.992:.994;
        const expansao=superior?1.45:1.38;
        const x=mix(1-corte,ponta,d*d*mix(expansao,1,d));
        return [x,(a-.5)*cauda*(superior?1.01:.946)*(1+.07*d*(1-d)),.004*sin(2*PI*a)];
      }
      const arredondada=gerres||mugil;
      const recuo=arredondada?.031:barba?.012:.018;
      const x=d>5/6?1-recuo*(6*d-5)**2:1-corte*cos(.6*d*PI)**(arredondada?2.13:1.78);
      return [x,(a-.5)*cauda*(1.045-(arredondada?.155:.12)*d**14)+.003*sin(PI*a*2),0];
    }
    if(cara)return [1-.05*(1-sqrt(clamp(1-d*d))),cauda*(a-.5)*(.992-.063*d**6),0];
    const raio=oveva?d**1.25:d*d;
    return [1+corte*raio-.014*d**10,(a-.5)*cauda*(1-.046*d**10),0];
  },fin,undefined,true);
  function dorsal([deb,finT,h0,h1,n],s){
    const raiz=a=>{const t=mix(deb,finT,a);return [t,meio(t)+s*alto(t)*.93,0]};
    leque(n,raiz,a=>{
      const [t,y]=raiz(a);
      // Curva contínua da borda de ataque até a parte mole posterior.
      if(flecha){
        const ataque=1-(1-a)**7;
        if(s<0){
          const altura=.115*(1-(1-a)**14)*(1-a)**1.8+.005;
          return [t+.073*(1-(1-a)**9)+.012*a,y-altura,-.003*sin(PI*a)];
        }
        const espinho=n===8?(.011+.006*sin(22*a)+.003*cos(13*a))*pow(.5+.5*cos(16*PI*a),1.4)*sin(PI*a):0;
        const crista=(n===8?.164:.121)*ataque*(1-a)**1.35+.006+espinho;
        return [t+(.042+.037*a)*ataque+.42*espinho,y+s*crista,.004*sin(PI*a)];
      }
      const ataque=1-.95*(1-a)**9,saida=1-.96*a**4;
      const altura=mix(h0,h1,a)*ataque*saida*(1-.16*sin(PI*a*1.55));
      const recuo=(plano?.018:.048)*(.12+.88*ataque)*(.72+.47*a);
      const rigido=s>0&&n<=12&&deb<.43&&!lamb&&!manjuba&&!rei;
      const espinho=rigido?.011*pow(.5+.5*cos(PI*2*n*a),1.5)*sin(PI*a):0;
      const volume=plano?(.025+.004*sin(12*a+2*s))*ataque*saida:
        barba&&rigido?(branco?.042:.026)*ataque*(1-a)**2:0;
      return [t+recuo+.37*espinho,y+s*(altura+espinho+volume),.004*sin(PI*a)];
    },s<0&&lamb?fin:fin.clone().lerp(dorso,.24));
  }
  // Adiposas são lobos carnosos sem os raios do atlas de membranas.
  function adiposa([inicio,fim,altura]){
    grade([21,11,5][lod],[12,8,4][lod],(u,a)=>{
      const t=mix(inicio,fim,u),theta=2*PI*a;
      const esp=sin(PI*u)**.72,topo=altura*esp*(jundia?1.25:1.45)*(.74+.43*u);
      const base=meio(t)+alto(t)*.91;
      const tom=dorso.clone().lerp(fin,lamb?.56:.19).lerp(prata,.26*(1-u));
      if(barba){
        const alturaRel=.5+.5*sin(theta),espessura=.011*(1-.7*alturaRel)*(.85+.26*sin(PI*u));
        const peleGordura=tom.lerp(prata,.22*alturaRel).multiplyScalar(.97+.085*sin(12*u+alturaRel));
        return ponto([t+topo*(.41+.22*sin(theta)),base+topo*(.49+.53*sin(theta))*(1+.039*sin(10*u)),esp*cos(theta)*espessura],
          peleGordura,undefined,.925+.055*u,.93+.04*alturaRel,.985-.27*alturaRel**2);
      }
      return ponto([t+topo*(.41+.22*sin(theta)),base+topo*(.49+.53*sin(theta)),esp*cos(theta)*.007],
        tom,undefined,.96,.9,lamb?.91:.98);
    });
  }
  function espinhos(){
    for(const [k,altura] of [.018,.029,.034,.025,.019].entries()){
      const t=.273+.027*k,y=meio(t)+alto(t)*.96;
      grade(lod===2?1:4,lod===2?4:7,(u,a)=>{
        const r=.0042*(1-.96*u),angulo=2*PI*a;
        return ponto([t+.015*u+.005*u*u+r*cos(angulo),y+u*altura,r*sin(angulo)],
          dorso.clone().lerp(prata,.34+.48*u));
      });
    }
  }
  const dorsais=flecha?[[.306,.427,.115,.012,8],[.504,.63,.092,.013,11]]:e.dorsais;
  for(const [k,d] of dorsais.entries()){
    if(k===1&&(barba||lamb))adiposa(d);
    else if(k===0&&guai)espinhos();
    else dorsal(d,1);
  }
  dorsal(flecha?[.541,.64,.095,.015,9]:plano?[.206,.84,.047,.022,43]:[lamb?.47:.566,.728,e.id==='robalo-peva'?.133:.077,.025,lamb?18:11],-1);
  function esfera(t,y,z,rx,ry,rz,color,osso,iris=0){
    grade(...[[10,18],[6,12],[3,6]][lod],(a,b)=>{
      const u=PI*a,v=2*PI*b;
      return ponto([t+rx*sin(u)*cos(v),y+ry*cos(u),z+rz*sin(u)*sin(v)],color,osso,iris?.83+.056*iris*sin(u)*cos(v):.96,iris?.89-.097*iris*cos(u):.9);
    },true);
  }
  function barbilhao(fn,r,color,altura,origem){
    const v=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3();
    grade(lod===2?4:19,lod===0?7:4,(u,f)=>{
      const q=fn(u);
      v.fromArray(fn(clamp(u+.005))).sub(new T.Vector3(...fn(clamp(u-.005)))).normalize();
      a.set(0,0,1);if(abs(v.z)>.96)a.set(0,1,0);
      a.cross(v).normalize();b.crossVectors(v,a);
      const d=r*(1-.66*u);
      // A implantação segue a mandíbula. A influência diminui até a ponta,
      // sem arrastar o barbilhão com a coluna quando ele passa pelo flanco.
      const pos=q.map((x,k)=>x+d*(a.getComponent(k)*cos(f*2*PI)+b.getComponent(k)*sin(f*2*PI)));
      // A coordenada U da região neutra guarda a distância até a raiz.
      return maxilar(pos,color,.925+.055*u,.845,altura*(1-u),origem);
    });
  }
  for(const s of [-1,1]){
    if(!plano||s<0){
      if(flecha)leque(11,a=>pele(.269+.012*a-.004*sin(PI*a),-.013-.019*a,s),a=>{
        const ang=PI*(.96*a-.43);
        return [.37+.039*cos(ang)-.062*a**3,-.028-.019*sin(ang)+.008*a**4,
          s*(.061+.008*(1-a)+.005*sin(PI*a))];
      },fin.clone().lerp(prata,.35),s<0?8:9);
      else leque(11,a=>pele(.243+.019*a-.004*sin(PI*a),-h*(.041+.09*a),s),a=>{
        const ang=PI*(.96*a-.43),comprimento=gerres?.199:plano?.089:barba?.154:.133;
        return [.243+comprimento*(.82+.236*cos(ang)-.33*a**3),
          -h*(.14+.087*sin(ang)-.039*a**4)+(mugil?.015:0),s*(larg*.5+.012+.011*(1-a))];
      },fin,s<0?8:9);
      if(flecha)leque(7,a=>pele(.299+.036*a,-.063,s),a=>[.417+.019*sin(PI*a),-.156+.078*a-.005*sin(2*PI*a),s*(.038+.021*a)],fin);
      else if(!plano)leque(7,a=>pele(.355+a*.062,-h*.39,s),a=>[.487+.018*a,-h*.65+.045*a,s*.046],fin);
    }
    const lado=plano?-1:s,t=plano?olhoX+s*.017:olhoX,v0=plano?s*olhoV+.047:olhoV;
    // A córnea segue a curvatura da órbita. A periferia retorna para
    // dentro da pele. No linguado, as órbitas ficam ambas do lado esquerdo.
    grade([13,7,3][lod],[38,18,8][lod],(a,b)=>{
      const ang=b*PI*2,dx=a*cos(ang),dy=a*sin(ang);
      const x=t+raioOlho*dx,v=v0+(flecha?.37:Math.min(.54,raioOlho/alto(t)))*dy;
      const q=focinho(x,v,lado*sqrt(clamp(1-v*v)));
      const convexidade=flecha?1:plano?.73:oveva?.76:raioOlho/.023;
      q[2]+=lado*convexidade*(.0051*(1-a*a)-(.0019+.0022*clamp(-dy))*a**6+.00038*Math.exp(-((a-.83)**2)*185));
      const anel=clamp((a-.7)*7);
      const tom=cor(0xf6fbfa).lerp(cor(0xb2a988),anel).lerp(prata,clamp((a-.8)*7));
      if(plano)tom.lerp(cor(0x62513b),clamp((a-.48)*2.55));
      return ponto(q,tom,0,.83+.056*dx,.89-.097*dy);
    },lado<0);
    if(lod!==2){
      if(!plano||s<0)esfera(...focinho(.052,.43,lado*sqrt(1-.43**2)),.004,.0028,.0017,tinta);
      // Bordo da placa opercular em fita, integrado à superfície.
      grade(lod?15:33,lod?4:8,(u,a)=>{
        const v=.77-1.6*u;
        const x=flecha?.249-.046*(v-.07)**2-.01*sin(v*4)-.024*(1-a):
          .219-.061*(v+.05)**2-.004*sin(v*7)-.019*(1-a);
        const q=pele(x,meio(x)+alto(x)*v,s);
        q[2]+=s*(.0038*sin(a*PI*.84)*sin(PI*u)-.00065);
        const tom=pigmento(x,v,s).lerp(cor(0xe8f2ef),plano||barba?.21:.7*sin(PI*a)).lerp(cor(0x603b28),clamp((a-.88)*8));
        return ponto(q,tom,0,.002+.996*x/.85,.39-.375*v);
      },s<0);
    }
    if(barba)for(let k=0;k<3;k++){
      const v=-.055-.316*k,raiz=focinho(.021+.013*k,v,s*sqrt(1-v*v));
      const comprimento=k?.102+.022*k:jundia?.43:e.id==='bagre-dourado'?.376:branco?.303:.274;
      const desvio=s*(k===1?-.11:.085),folga=jundia?.042:branco?.024:.032;
      barbilhao(u=>{
        const queda=(k?.103+.027*k:folga)*u*(1+desvio)+.008*sin(PI*u);
        const caimento=(k?.033:.083)*(1-Math.exp(-3.7*u))+.007*u*(1+s*.45);
        return [raiz[0]+comprimento*u**(1.32+.24*k+desvio)*(1+desvio),
          raiz[1]-queda+.005*s*u*u,raiz[2]+s*caimento];
      },k?.0026:.0039,k?prata:dorso,v,raiz[0]);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(i);geo.computeVertexNormals();
  return {p,i,c,j,w,uv,n:geo.attributes.normal.array};
}
