import * as T from 'three';
// Vista dorsal, frente em +Y. Dez apêndices com pivôs na carapaça.
export function juntas(){
  const lista=[{nome:'carapaca',pos:[0,0,0]}];
  for(const s of [-1,1])for(let k=0;k<5;k++)lista.push({nome:(k===0?'pinca':k===4?'remo':'pata'+k)+(s<0?'E':'D'),pai:'carapaca',pos:[.18*s,.105-.064*k,0]});
  for(const s of [-1,1])for(let k=1;k<5;k++){
    const pai=lista[(s<0?1:6)+k];
    lista.push({nome:pai.nome+'Distal',pai:pai.nome,pos:pata(s,k,pai.pos)[1]});
  }
  return lista;
}
const {sin,cos,PI,abs,sqrt}=Math;
const cor=hex=>new T.Color(hex);
const marfim=cor(0xeee3bf),verde=cor(0x72764b),azul=cor(0x326888),turquesa=cor(0x61a1aa);
const ferrugem=cor(0xa04020),junta=cor(0x483d27);
// Use a mesma curva para a malha e para o centro absoluto da articulação.
function pata(s,k,raiz){
  const q=(x,y,z)=>[s*x,y,z];
  const [b,d,e,f]=[
    null, [q(.482,.012,.029),q(.584,.082,-.002),q(.68,.171,-.03),q(.708,.295,-.067)],
    [q(.492,-.095,.024),q(.611,-.06,-.011),q(.714,-.027,-.045),q(.772,.079,-.064)],
    [q(.458,-.207,.025),q(.577,-.219,-.003),q(.692,-.189,-.034),q(.774,-.12,-.042)],
    [q(.347,-.275,.014),q(.46,-.332,-.022),q(.554,-.375,-.051),q(.733,-.461,-.074)]
  ][k];
  // Pernas livres em fases diferentes, sem simetria especular de pose.
  if(s<0){
    const angulo=[0,-.14,.032,-.047,.112][k];
    for(const pt of [b,d,e,f]){
      const x=pt[0]-raiz[0],y=pt[1]-raiz[1];
      pt[0]=raiz[0]+x*cos(angulo)-y*sin(angulo);
      pt[1]=raiz[1]+y*cos(angulo)+x*sin(angulo);
      pt[2]+=.036*sin(4*k)*abs(x);
    }
  }
  return [b,d,e,f];
}
export function siri(lod){
  const p=[],uv=[],i=[],c=[],j=[],w=[],J=juntas();
  const N=[16,8,4][lod],baixo=lod===2;
  let osso=0;
  function ponto(x,y,z,tom,dorso=false){
    p.push(x,y,z);c.push(tom.r,tom.g,tom.b,1);
    if(dorso)uv.push((627+x*1210)/2504,(565-y*1276)/1252);
    else uv.push(.75+x*.29,.5+y*.71);
    j.push(osso,0,0,0);w.push(1,0,0,0);
  }
  function anel(total,inverter=false){
    const base=p.length/3-total;
    for(let k=0;k<total;k++){
      const a=base+k,b=base+(k+1)%total;
      if(inverter)i.push(a-total,a,b-total,b-total,a,b);
      else i.push(a-total,b-total,a,b-total,b,a);
    }
  }
  // Contorno contínuo da testa até a margem posterior, incluindo os dentes laterais.
  // Pontos do bordo da carapaça na prancha de textura, em pixels.
  const margem=[[627,215],[649,234],[677,223],[691,241],[710,222],[757,260],
    [795,263],[814,256],[852,231],[868,260],[897,249],[913,281],[939,278],
    [950,309],[978,310],[993,348],[1015,345],[1024,388],[1050,390],[1063,438],
    [1088,444],[1092,482],[1121,496],[1116,525],[1241,561],[1103,607],
    [1048,643],[989,713],[928,770],[833,875],[774,865],[730,895],[675,888],[627,907]];
  const borda=margem.map(([x,y])=>[(x-627)/1228,(565-y)/1300]);
  const perfil=borda.concat(borda.slice(1,-1).reverse().map(([x,y])=>[-x,y]));
  const m=[36,14,4][lod];
  // Duplique o equador para nunca interpolar UV do casco até o atlas ventral.
  for(let r=0;r<=m+1;r++){
    const dorso=r<=m/2,a=PI*(dorso?r:r-1)/m,f=sin(a);
    for(const [bx,by] of perfil){
      // Dissipa a serrilha antes do centro para manter uma cúpula lisa.
      const raio=Math.hypot(bx/.364,by/.233);
      const escala=f*(1+(1/raio-1)*(1-f**9));
      const x=bx*escala,y=by*escala,X=abs(x);
      const lobo=(u,v,l,h)=>Math.exp(-(((X-u)/l)**2+((y-v)/h)**2));
      const relevo=.017*lobo(.186,.013,.106,.091)+.014*lobo(.05,.093,.057,.056)
        +.012*lobo(0,-.043,.059,.059)-.008*lobo(.103,-.025,.029,.052);
      const orbita=lobo(.157,.208,.03,.021);
      const arco=lobo(.196,.055,.103,.021);
      const testa=lobo(.074,.198,.081,.034);
      const detalhe=.005*arco+.009*testa-.01*orbita+.0017*sin(54*x+sin(77*y))*cos(61*y+9*x);
      const z=-cos(a)*(dorso?.099+relevo+detalhe:.067)*Math.max(.16,1-(X/.416)**4);
      const tom=marfim.clone().lerp(cor(0xffffff),.78);
      if(dorso)tom.multiplyScalar(1-.36*orbita-.16*lobo(.265,-.084,.044,.13)+.056*sin(22*x+sin(y*61)));
      else{
        const placa=Math.abs(sin((y+.024*x*x)*83));
        tom.lerp(marfim,.72).multiplyScalar(.79+.18*placa-.48*lobo(.24,-.04,.134,.25));
      }
      ponto(x,y,z,tom,dorso);
    }
    if(r&&r!==m/2+1)anel(perfil.length,true);
  }
  // Seções elípticas ao longo do eixo de cada segmento, com bordas claras e juntas escuras.
  function membro(a,b,raio,fim,tom,achatamento=.72,curva=0,forma='perna'){
    const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L;
    const olho=forma==='olho',articulacao=forma==='junta',digital=forma==='garra'||forma==='dedo';
    const curta=L<.063||articulacao;
    const passos=baixo?2:curta&&!olho?(lod?3:6):lod?5:12;
    const inicio=p.length/3;
    for(let r=0;r<=passos;r++){
      const t=r/passos,arco=sin(PI*t);
      const u=olho||articulacao?t:t+((t-1)*raio*.36+t*fim*.36)/L;
      let R=(raio+(fim-raio)*t)*(.76+.33*sqrt(arco));
      if(forma==='remo')R=raio*sqrt(arco)*(.68+.57*t);
      if(forma==='palma')R*=.95+.14*sin(t*PI*.84);
      if(digital)R*=1.04-.27*t;
      if(olho||articulacao)R=raio*sqrt(arco);
      if(forma==='espinho')R*=1.14-.42*t+.095*cos(6*t);
      for(let k=0;k<N;k++){
        const ang=2*PI*k/N,lado=cos(ang),cota=sin(ang);
        const crista=forma==='palma'?.075*cos(ang*3+1.1):.039*cos(ang*3);
        const v=R*lado*(1+crista*arco)+curva*arco;
        const tinta=tom.clone();
        if(!olho&&!articulacao){
          tinta.lerp(marfim,Math.max(0,.78*cota,.7*(abs(lado)-.69)*3));
          if(forma==='perna')tinta.lerp(junta,.73*Math.exp(-((t-.084)**2)*270));
          if(digital)tinta.lerp(ferrugem,Math.min(1,t*t*1.5));
          tinta.multiplyScalar(.75+.32*arco+.13*cos(ang*4));
        }
        const x=a[0]+dx*u+nx*v,y=a[1]+dy*u+ny*v;
        const z=a[2]+(b[2]-a[2])*t+R*achatamento*cota*(1+crista);
        ponto(x,y,z,tinta);
        // Cada faixa segue o eixo de uma peça, com largura transversal
        // proporcional à seção. Não atravessar a margem branca do atlas.
        if(!olho&&(L>.06||articulacao||forma==='pedunculo'||forma==='espinho')){
          const h=lado*Math.sign(dx||1),s=Math.sign(x);
          const largura=Math.min(1,R/.028);
          let U=44+209*t,V=816-26*h*largura-12*t;
          if(forma==='remo'){U=281-32*t+99*h*sqrt(arco);V=1045+143*t+26*h*arco}
          else if(forma==='pedunculo'){U=385+29*t+11*h;V=288-54*t+7*h}
          else if(forma==='espinho'){U=172+11*h+19*t;V=352-29*t+5*h}
          else if(articulacao){U=121+39*t;V=810+16*h}
          else if(forma==='dedo'){U=330+182*t-4*h;V=131-60*t+(11-6*t)*h}
          else if(forma==='garra'){U=267+222*t;V=55-22*sin(t*PI)-14*t+12*h*(1-.73*t)}
          else if(forma==='palma'){U=105+96*t+34*h;V=191-96*t+34*h}
          else if(forma==='pulso'){U=177-57*t+13*h;V=376-37*t-29*h}
          else if(forma==='braco'){U=210-148*t+5*h;V=811+32*h+9*t}
          const o=uv.length-2;
          uv[o]=(s>0?1254-U:U)/2504;uv[o+1]=V/1252;
          const raiz=Math.max(0,Math.min(1,(.39-Math.abs(x))/.127));
          const encontro=.35*Math.exp(-((t-.068)**2)*180)+.19*Math.exp(-((t-.93)**2)*180);
          const encaixe=forma==='pedunculo'||forma==='espinho';
          const contato=encaixe?.53+.43*t:articulacao?.86:1-.52*raiz;
          const fator=contato*(1-encontro)*(.96+.058*cos(ang*3+.35));
          const mistura=articulacao?.44:forma==='remo'?.38:digital?.27:forma==='palma'?.35:.4;
          for(let l=0;l<3;l++){
            const canal=c.length-4+l;
            c[canal]=(1-mistura+mistura*c[canal])*fator;
          }
        }
      }
      if(r)anel(N);
    }
    if(!olho&&!articulacao&&forma!=='remo'){
      const final=p.length/3-N;
      for(let k=1;k<N-1;k++){
        i.push(inicio,inicio+k+1,inicio+k,final,final+k,final+k+1);
      }
    }
  }
  // Junta interna achatada, alinhada à bissetriz dos segmentos.
  function dobradica(a,b,d,r,tom){
    const eixo=new T.Vector3().fromArray(d).sub(new T.Vector3().fromArray(a)).setLength(r*1.36);
    const extremidade=s=>b.map((v,k)=>v+s*eixo.getComponent(k));
    membro(extremidade(-1),extremidade(1),r,r,tom,.55,0,'junta');
  }
  for(const s of [-1,1]){
    osso=0;
    const q=(x,y,z)=>[s*x,y,z];
    // Olho encaixado na órbita, atrás do dente externo.
    membro(q(.139,.212,-.033),q(.163,.248,-.047),.026,.015,verde,.79,s*.004,'pedunculo');
    membro(q(.147,.239,-.049),q(.178,.255,-.055),.014,.014,cor(0x181912),.94,0,'olho');
    if(!baixo){
      membro(q(.061,.207,-.015),q(.088,.305,-.014),.005,.0006,marfim,.94,s*.007);
      membro(q(.036,.208,.002),q(.046,.271,-.007),.006,.001,verde);
      membro(q(.126,.217,-.038),q(.157,.226,-.047),.012,.009,cor(0xb39957),.83,s*.005);
      membro(q(.027,.207,.015),q(.05,.244,.025),.018,.013,cor(0xb99f68),.7,s*.003);
      membro(q(.093,.225,.004),q(.075,.293,-.019),.003,.001,cor(0xcaa660),.9,-s*.009);
    }
    for(let k=0;k<5;k++){
      osso=(s<0?1:6)+k;
      const raiz=J[osso].pos;
      if(!k){
        const livre=s<0;
        const cotovelo=livre?q(.496,.208,.014):q(.471,.235,.015);
        const pulso=livre?q(.478,.333,-.015):q(.449,.357,-.033);
        const mao=livre?q(.358,.437,-.053):q(.333,.463,-.059);
        membro(raiz,cotovelo,.035,.048,verde,.75,-s*.009,'braco');
        membro(cotovelo,pulso,.042,.054,turquesa,.78,-s*.011,'pulso');
        membro(pulso,mao,.049,livre?.061:.068,azul,.75,-s*.011,'palma');
        if(!baixo){
          dobradica(raiz,cotovelo,pulso,.031,verde);
          dobradica(cotovelo,pulso,mao,.036,azul);
        }
        for(const lado of [-1,1]){
          const base=[mao[0]+s*(.013+lado*.024),mao[1]-.014+lado*.029,mao[2]];
          const ponta=livre?q(.196+lado*.009,.509+lado*.031,-.04+lado*.009):q(.176,.559,-.053);
          const curvatura=lado>0?.025:.012;
          membro(base,ponta,lado>0?.028:.033,.002,lado>0?azul:marfim,.86,-s*lado*curvatura,lado>0?'garra':'dedo');
          if(!baixo)for(let h=1;h<=5;h++){
            const t=h*.135,dx=ponta[0]-base[0],dy=ponta[1]-base[1],L=Math.hypot(dx,dy);
            const x=base[0]+dx*t+s*lado*curvatura*sin(PI*t)*dy/L;
            const y=base[1]+dy*t-s*lado*curvatura*sin(PI*t)*dx/L,z=base[2]+(ponta[2]-base[2])*t;
            const d=(.034-.028*t)*(h%2?1.09:1.31);
            membro([x,y,z],[x-s*lado*d*dy/L,y+s*lado*d*dx/L,z],.007,.001,marfim);
          }
        }
        if(!baixo)for(let h=0;h<3;h++){
          const t=[.47,.65,.84][h],x=raiz[0]+(cotovelo[0]-raiz[0])*t;
          const y=raiz[1]+(cotovelo[1]-raiz[1])*t+.017;
          const altura=[.055,.073,.061][h]*(livre?.93:1);
          membro([x,y,-.002],[x-s*[.019,.011,.002][h],y+altura,-.012+h*.006],
            [.017,.022,.016][h],.0007,verde,.73,s*.005,'espinho');
        }
      }else{
        const [b,d,e,f]=pata(s,k,raiz);
        const filho=(s<0?11:15)+k-1;
        membro(raiz,b,.028,.035,verde,.61,s*.011);
        if(!baixo){
          dobradica(raiz,b,d,.022,verde);
          dobradica(b,d,e,.018,turquesa);
        }
        membro(b,d,.033,.026,turquesa,.66,-s*.012);
        osso=filho;
        membro(d,e,.029,.018,azul,.58,-s*.009);
        if(!baixo)dobradica(d,e,f,k===4?.014:.012,k===4?verde:azul);
        if(k===4)membro(e,f,.071,0,turquesa,.24,-s*.022,'remo');
        else membro(e,f,.017,.0006,cor(0x9eb8b1),.56,-s*(.009+.002*k),'dedo');
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(i);g.computeVertexNormals();
  return {p,n:Array.from(g.attributes.normal.array),uv,i,c,w,j};
}
