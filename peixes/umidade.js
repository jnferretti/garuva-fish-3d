import {acabamento} from './materiais.js';
// Os parâmetros são uniformes para compartilhar o mesmo programa WebGL.
export function peleMolhada(pele,e){
  const {linhas,nacar,filme,rugosidade,relevo}=acabamento(e);
  pele.clearcoat=filme;
  pele.clearcoatRoughness=rugosidade;
  pele.normalScale.set(relevo,-relevo);
  if(e.id!=='robalo-flecha')pele.defines.PELE_REGIONAL=1;
  const fase={value:0};
  if(e.tipo==='linguado')pele.defines.FRANJA=1;
  if(e.tipo==='bagre'||e.tipo==='jundia')pele.defines.BARBILHOES=1;
  if(['palombeta','guaivira'].includes(e.tipo))pele.defines.FORQUILHA=1;
  if(['manjuba','oveva'].includes(e.tipo))pele.defines.MAXILA=1;
  const base=pele.onBeforeCompile;
  pele.onBeforeCompile=shader=>{
    base(shader);
    shader.uniforms.faseFranja=fase;
    shader.uniforms.detalhe={value:[e.tipo==='lambari'?1:0,e.tipo==='rei'?1:0,
      e.tipo==='manjuba'||e.tipo==='carapicu'||e.tipo==='guaivira'?1:0,
      e.tipo==='bagre'||e.tipo==='jundia'?1:0]};
    shader.uniforms.familia={value:[linhas,nacar,e.tipo==='robalo'?1:0,e.h/.188]};
    shader.uniforms.forma={value:[e.w/.105,e.tipo==='linguado'?1:0]};
    shader.vertexShader='uniform float faseFranja; varying vec3 repouso; varying vec2 luzOlho;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      repouso=position;
      #ifdef BARBILHOES
        if(uv.x>.92 && abs(uv.y-.845)<.001){
          float u=clamp((uv.x-.925)/.055,0.,1.);
          float fase=faseFranja*5.4-u*1.15+sign(position.z)*1.2;
          transformed.y+=.012*u*u*sin(fase)-.024*u*u;
          transformed.z+=.011*u*u*cos(.77*fase);
        }
      #endif
      #ifdef FRANJA
        // A ondulação se propaga ao longo da dorsal e da anal. Raiz imóvel.
        float margem=step(.80,uv.y)*(1.-step(.74,uv.x))*smoothstep(.804,.971,uv.y)
                    *smoothstep(.047,.10,abs(position.y)) * smoothstep(-.36,-.29,position.x);
        transformed.z+=margem*.014*sin(32.*position.x+faseFranja*7.3+sign(position.y));
      #endif
      // Direção do observador no referencial do peixe. O reflexo desliza
      // sobre a córnea sem se confundir com pigmentos fixos da íris.
      vec3 vista=inverseTransformDirection(normalize(-vec3(modelViewMatrix*vec4(position,1.))),modelViewMatrix);
      luzOlho=vec2(-.21,-.28)-.39*vista.xy;`);
    shader.fragmentShader='uniform vec4 detalhe; uniform vec4 familia; uniform vec2 forma; varying vec3 repouso; varying vec2 luzOlho;\n'+shader.fragmentShader.replace('#include <common>',`
      #include <common>
      float semente(vec2 p){
        vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
        q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      float mancha(vec2 p){
        vec2 i=floor(p),f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(semente(i),semente(i+vec2(1,0)),f.x),
                   mix(semente(i+vec2(0,1)),semente(i+1.),f.x),f.y);
      }`).replace('#include <map_fragment>',`
        vec3 basePele=diffuseColor.rgb;
        #include <map_fragment>
        #if defined(USE_MAP) && (defined(BARBILHOES) || defined(MAXILA) || defined(FRANJA))
          // A projeção lateral se comprime na testa. Usar coordenadas locais
          // contínuas na transição entre os dois lados do focinho.
          float testa=(1.-step(.776,vMapUv.y))*smoothstep(.38,.49,repouso.x);
          vec2 plano=vec2(repouso.z,repouso.y+repouso.x*.24);
          float poro=mancha(plano*233.)*.18+mancha(plano*56.)*.24;
          diffuseColor.rgb=mix(diffuseColor.rgb,basePele*(.51+poro),testa);
        #endif
      `).replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        #if defined(USE_MAP) && (defined(BARBILHOES) || defined(MAXILA) || defined(FRANJA))
          normal=normalize(mix(normal,nonPerturbedNormal,.91*testa));
        #endif
      `).replace('#include <color_fragment>',`
      #include <color_fragment>
      #ifdef USE_MAP
        vec2 flanco=vMapUv*vec2(4.6,1.);
        float corpo=1.-step(.776,vMapUv.y);
        float placa=1.-smoothstep(.195,.30,vMapUv.x);
        float largo=mancha(flanco*5.7);
        float fino=mancha(flanco*42.+largo);
        float faceta=mancha(flanco*vec2(16.,22.)+fino*.3);
        #if defined(BARBILHOES) || defined(MAXILA) || defined(FRANJA)
          // A mesma transição para o relevo e o brilho evita faixas espelhadas.
          largo=mix(largo,mancha(plano*37.),testa);
          fino=mix(fino,mancha(plano*223.),testa);
          faceta=mix(faceta,mancha(plano*85.+largo),testa);
        #endif
        float ventre=smoothstep(.28,.68,vMapUv.y)*(1.-forma.y);
        // Fileiras desencontradas acompanham a redução de altura do pedúnculo.
        vec2 grade=vec2(max(1.,familia.x),max(1.,familia.x*familia.w*15./64.))*vMapUv;
        grade.y+=.85*sin(vMapUv.x*5.)+.31*largo;
        grade.x+=.49*mod(floor(grade.y),2.)+.24*fino+.68*vMapUv.y;
        float reflexao=semente(floor(grade));
        vec2 local=fract(grade)-.5;
        float escama=1.-smoothstep(.16,.55,length(local*vec2(1.,1.23)));
        float escamas=step(.5,familia.x)*corpo*(1.-placa)*(1.-smoothstep(.75,1.05,vMapUv.x));
        float sombra=length((repouso.xy-vec2(.202,-.033*familia.w))*vec2(15.,37.));
        diffuseColor.rgb*=1.-corpo*.58*(1.-smoothstep(.15,1.,sombra));
        diffuseColor.rgb*=1.+escamas*(reflexao-.5)*.34*escama;
        float raiz=length((repouso.xy-vec2(.229,-.026*familia.w))*vec2(60.,44.))*corpo+2.*(1.-corpo);
        diffuseColor.rgb*=1.-.5*(1.-smoothstep(.1,1.,raiz));
        float membrana=step(.79,vMapUv.y)*(1.-step(.74,vMapUv.x));
        float ponta=smoothstep(.88,.98,vMapUv.y);
        diffuseColor.a*=1.-membrana*ponta*(.24+.35*fino);
        diffuseColor.rgb*=mix(vec3(1.),vec3(1.14,1.03,.87),membrana);
        vec3 prata=mix(vec3(.83,.94,1.12),vec3(1.14,1.07,.88),largo);
        vec3 madreperola=mix(vec3(.68,.85,1.16),vec3(1.27,1.09,.89),faceta);
        diffuseColor.rgb*=mix(vec3(1.),prata*mix(.89,1.13,fino)
          *mix(1.,1.65,ventre)*mix(vec3(1.),madreperola,placa*.47),corpo);
      #endif`).replace('#include <opaque_fragment>',`
      #ifdef USE_MAP
        // A película lisa reflete uma faixa larga de céu e pontos menores de luz.
        vec3 reflexo=reflect(-olho,normalize(mix(normal,nonPerturbedNormal,.47)));
        float abertura=dot(reflexo,normalize(vec3(-.32,.62,.72)))+.065*(fino-.5);
        float faixa=pow(max(0.,abertura),16.);
        float ponto=pow(clamp(abertura,0.,1.),118.);
        float contraste=mix(.08,.25,fino)+.18*placa;
        float lasca=pow(max(0.,dot(reflexo,normalize(vec3(reflexao-.63,.44,.8)))),24.);
        outgoingLight+=escamas*ceu*escama*(.08+.71*lasca)*reflexao;
        float nacar=familia.y*corpo*placa*smoothstep(.23,.52,vMapUv.y);
        outgoingLight+=nacar*ceu*vec3(.21,.245,.315)*(.48+faceta);
        outgoingLight+=membrana*ceu*pow(max(0.,dot(brilho,normalize(vec3(.28,.52,.8)))),12.)
          *(.08+.32*smoothstep(.58,.85,fino))*ponta;
        outgoingLight*=mix(vec3(1.),vec3(1.08,1.,.96),corpo);
        outgoingLight+=corpo*ventre*ceu*vec3(.09,.08,.07);
        float caudal=familia.z*membrana*(1.-smoothstep(-.31,-.28,repouso.x));
        float risco=1.-smoothstep(.0008,.0035,abs(repouso.y));
        outgoingLight*=1.-.48*caudal*risco;
        diffuseColor.a=mix(diffuseColor.a,.79,caudal*risco);
        // Quebrar reflexos sobre a parte mole da nadadeira.
        outgoingLight*=1.+membrana*((fino-.5)*.48+(faceta-.5)*.27-.09);
        // Comprimir só a porção mais clara da face, preservando cores e
        // os reflexos pequenos da camada de muco mesmo sob sol direto.
        float intensidade=dot(outgoingLight,vec3(.2126,.7152,.0722));
        float excesso=max(0.,intensidade-.48);
        float perola=placa*corpo;
        outgoingLight*=mix(1.,(.48+excesso/(1.+1.72*excesso))/max(.48,intensidade),perola);
        outgoingLight*=1.+perola*((fino-.5)*.19+(faceta-.5)*.12);
        float iris=1.-smoothstep(.82,1.,length(disco));
        float halo=smoothstep(.47,.60,length(disco))*(1.-smoothstep(.62,.88,length(disco)));
        outgoingLight*=mix(vec3(1.),vec3(.45,.41,.37)+halo*vec3(.43,.33,.19),iris);
        float janelaOlho=pow(max(0.,dot(brilho,normalize(vec3(-.43,.51,.75)))),46.);
        outgoingLight+=ceu*iris*(vec3(.024,.041,.068)*smoothstep(-.1,.7,brilho.y)+.89*janelaOlho);
        vec2 desloc=disco-luzOlho;
        float reflexoLente=exp(-dot(desloc,desloc)*63.);
        float reflexoLargo=exp(-dot(desloc*vec2(1.,2.),desloc*vec2(1.,2.))*5.);
        float topo=1.-smoothstep(-.8,-.12,disco.y+.14*disco.x);
        outgoingLight*=1.-iris*.53*topo;
        outgoingLight=mix(outgoingLight,vec3(dot(outgoingLight,vec3(.25,.6,.15))),iris*.31);
        outgoingLight+=iris*min(vec3(1.8),ceu*1.62+ambiente)*(
          vec3(.07,.12,.18)*reflexoLargo+1.68*reflexoLente);
        float peitoral=membrana*step(.04,repouso.x)*smoothstep(.035,.048,abs(repouso.z)/forma.x);
        outgoingLight*=1.-peitoral*(.28+.5*(1.-smoothstep(.804,.89,vMapUv.y))+.10*faceta);
        outgoingLight*=mix(vec3(1.),vec3(.74,.81,.91),peitoral*ponta);
        outgoingLight+=perola*ceu*.35*pow(clamp(fino*faceta*1.35,0.,1.),5.);
        outgoingLight+=corpo*(.58+.42*familia.y)*ceu*(faixa*contraste+ponto*(.09+.31*faceta));
        // Reflexos esparsos entre escamas, evitando manchas fixas de tinta.
        float prataViva=smoothstep(.69,.95,faceta)*smoothstep(.38,.78,fino);
        outgoingLight+=corpo*familia.y*ceu*prataViva*(.23+.9*faixa);
        float face=corpo*(1.-smoothstep(.24,.33,vMapUv.x));
        float subocular=length((repouso.xy-vec2(.385,-.012))*vec2(13.,34.));
        outgoingLight*=1.-face*.29*(1.-smoothstep(.1,1.,subocular));
        outgoingLight*=mix(vec3(1.),vec3(.92,.97,1.04),face);
        outgoingLight/=1.+face*.32*max(0.,dot(outgoingLight,vec3(.25,.6,.15))-.53);
        #ifdef PELE_REGIONAL
          // Borda irregular da íris, luz rasante inferior e sombra do arco orbital.
          float raioIris=length(disco*vec2(.98,1.03))+.07*(faceta-.5);
          float orla=smoothstep(.48,.82,raioIris)*(1.-smoothstep(.83,1.,raioIris));
          vec3 cobre=mix(vec3(.25,.135,.05),vec3(.09,.18,.24),familia.y*.77);
          float inferior=smoothstep(-.37,.62,disco.y+.32*disco.x);
          outgoingLight*=1.-iris*(.15+.28*topo)+orla*.12*(fino-.5);
          outgoingLight+=orla*ceu*cobre*(.45+fino)*inferior;
          outgoingLight+=iris*ceu*vec3(.045,.076,.11)*reflexoLargo;
          // Recuperar o relevo sob luz frontal. O couro não recebe escamas.
          float valor=dot(outgoingLight,vec3(.24,.63,.13));
          outgoingLight/=1.+face*.46*max(0.,valor-.38);
          outgoingLight*=1.-face*(.18+.15*detalhe.w)*(1.-smoothstep(.02,.98,subocular));
          outgoingLight+=peitoral*ceu*(.028+.076*faceta)*(.62+.38*fino);
          float nervura=clamp(roughnessFactor*4.-.6,0.,1.);
          float gota=smoothstep(.52,.93,fino)*smoothstep(.32,.8,faceta);
          outgoingLight+=membrana*ceu*(.11+.82*ponta)*gota*(.17+.83*abs(brilho.y));
          float cauda=membrana*(1.-smoothstep(-.32,-.28,repouso.x));
          float delicada=detalhe.x+detalhe.z+detalhe.y;
          diffuseColor.a=mix(diffuseColor.a,1.,membrana*(.045+.35*cauda*delicada+.13*forma.y));
          outgoingLight*=1.+membrana*(.14-.36*nervura)+cauda*detalhe.x*(.08+.51*faceta-.28*ponta);
          outgoingLight+=cauda*detalhe.z*ceu*(.035+.12*gota);
          outgoingLight*=1.-.48*caudal*risco;
          float faixaRei=detalhe.y*corpo*smoothstep(.21,.32,vMapUv.x)*
            (1.-smoothstep(.018,.061,abs(vMapUv.y-.365+.015*sin(vMapUv.x*6.))));
          outgoingLight+=faixaRei*ceu*vec3(.23,.32,.42)*(.72+.49*faixa);
          #ifdef BARBILHOES
            float adiposa=step(.923,vMapUv.x)*step(.928,vMapUv.y);
            float bordaAdiposa=smoothstep(.93,.971,vMapUv.y);
            float tecido=mancha(vec2(repouso.x,repouso.y)*96.);
            outgoingLight*=1.+adiposa*(tecido-.43)*.44;
            outgoingLight+=adiposa*ceu*vec3(.15,.125,.09)*bordaAdiposa*(.42+tecido);
            diffuseColor.a*=1.-adiposa*.19*bordaAdiposa;
          #endif
          #ifdef FRANJA
            float franja=membrana*(1.-cauda);
            outgoingLight+=ceu*franja*(.07+.41*gota+.15*abs(brilho.y))*ponta;
            diffuseColor.a=mix(diffuseColor.a,.76,franja*.41);
            outgoingLight*=1.-.42*orla*(1.-inferior);
            outgoingLight+=orla*ceu*vec3(.13,.072,.021)*fino;
          #endif
          #ifdef FORQUILHA
            float lobo=smoothstep(.01,.14,abs(repouso.y));
            outgoingLight+=cauda*ceu*vec3(.2,.18,.12)*(.16+faceta)*(.45+lobo);
            diffuseColor.a=mix(diffuseColor.a,.89,cauda*(.28+.31*lobo));
          #endif
          // A face cega do linguado é clara, sem os ocelos do lado ocular.
          float cego=corpo*forma.y*smoothstep(.0,.006,repouso.z);
          outgoingLight=mix(outgoingLight,ambiente*vec3(1.42,1.38,1.23)+ceu*.17,cego*.85);
        #endif
      #endif
      #include <opaque_fragment>`);
  };
  return fase;
}
