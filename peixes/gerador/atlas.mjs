import {quitina,flanco,escama,membrana,iris,fundo} from './amostras.mjs';
import {png} from './glb.mjs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const W=2048,H=1024,{sin,cos,abs,floor,sqrt,exp,PI}=Math;
const sat=x=>Math.max(0,Math.min(1,x)),frac=x=>x-floor(x),mix=(a,b,t)=>a+(b-a)*t;
function hash(i,j){
  let n=Math.imul(i,73856093)^Math.imul(j,19349663);
  n=Math.imul(n^(n>>>16),0x45d9f3b);return ((n^(n>>>16))>>>0)/4294967296-.5;
}
function noise(x,y){
  const i=floor(x),j=floor(y),u=frac(x),v=frac(y);
  return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v);
}
for(const [nome,linhas] of Object.entries({couro:0,prata:66,robalo:65,flecha:65,lambari:43,miuda:94,grande:43,areia:112,quitina:null})){
  if(process.argv[2]&&process.argv[2]!==nome)continue;
  const rgb=new Uint8ClampedArray(W*H*4),normal=new Uint8ClampedArray(rgb.length),rel=new Float32Array(W*H);
  const orm=new Uint8ClampedArray(rgb.length);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const k=x+W*y,u=x/W,v=y/H,t=u*.85,a=(v-.39)/.375;
    const grao=hash(x,y),poros=noise(x*.28,y*.28),n=noise(x*.056,y*.056),n2=noise(x*.016,y*.016);
    let base=255,r=0,g=0,b=0,h=0,rug=.51,metal=.13;
    if(nome==='quitina'){
      const [R,G,B]=quitina(u,v),l=(R+2*G+B)/4;
      // Atenua os pontos de luz fixos da referência. O verniz responde à câmera.
      const casco=u<.5,alto=sat((l-141)/104);
      const ganho=casco?1-.24*alto*alto:1;
      base=0;r=R*ganho;g=G*ganho;b=B*ganho;
      h=.0035*l+.052*grao+.12*poros+.23*n+.18*n2;
      rug=.5+.12*n2+.1*n+.08*poros-.09*alto;metal=.008;
    }else if(v<.78){
      const cabeca=sat((.246-.052*a*a-t)*130),mask=1-cabeca;
      base=223+grao*22+poros*22+n*16+n2*24;
      r=11*n2-8*a;g=7*n;b=14*a-18*n2;
      h=grao*.09+poros*.29+n*.42+n2*.7;
      if(linhas){
        // Fileiras alternadas e sobrepostas, mais estreitas junto ao dorso.
        const yy=(Math.asin(Math.max(-1,Math.min(1,a)))*.81+.07*sin(6*t)+.017*n2+.005*n)*linhas*.29;
        const xx=(t+.12*(t-.39)**2)*linhas+.22*n2+.049*n;
        const row=floor(yy),dy=frac(yy)-.5;
        const q=xx+.5*(row&1)+.43*(1-sqrt(sat(1-3.97*dy*dy)));
        const dx=frac(q),ficha=hash(floor(q),row),peso=mask*(1-.55*abs(a));
        const borda=exp(-140*dx*dx),luz=exp(-78*(dx-.85)**2);
        const estria=sin(48*dx+3*n+ficha)*sin(PI*dx);
        base+=peso*(ficha*41-69*borda+21*luz-35*dy*dy-5+6*estria);
        b+=peso*(ficha*31+14*n2);r-=peso*(ficha*22+8*n2);
        h+=peso*(dx*.56-.32*borda-.51*dy*dy+ficha*.19+.034*estria);
        rug=.57+.09*poros+.065*n2-.11*luz+.105*borda;
        metal=.27+peso*(.31+.23*ficha-.18*borda);
      }else{
        rug=.41+.08*n+.04*poros;metal=.08;
        base+=24*n+22*n2-49*sat((poros-.22)*9);
        h+=.11*noise(x*.7,y*.68);
      }
      if(nome==='areia'){base+=n*90+poros*66+n2*62;r+=14;b-=13}
      // Placas da face, borda do opérculo e pigmentação subocular.
      const arco=t-.235+.089*(a-.02)**2;
      const sulco=exp(-((arco+.018)**2)*41000)*sat((.83-abs(a))*9);
      const placa=sin(t*58+6*a*a+1.8*n2);
      const pre=t-.178+.061*(a-.09)**2+.003*n;
      const dobra=exp(-pre*pre*38000)*sat((.74-abs(a))*7);
      const canal=exp(-((arco+.031)**2)*9700)*sat((.7-abs(a))*8);
      base+=12*canal-30*dobra+cabeca*9*sin(152*t+14*a*a+2*n2);
      h+=canal-.84*dobra;
      r+=12*sulco+8*dobra;g-=16*sulco;
      if(a>.12){
        const pinta=sat((noise(x*.45,y*.45)+.19*n2-.27)*17)*sat(2*a);
        base-=68*pinta;
      }
      // Pontos sensoriais da linha lateral e transição para o ventre.
      const linha=exp(-((a+.035*sin(t*9))**2)*1800);
      base-=mask*linha*(16+62*sat(6*(cos(385*t)-.82)));
      base+=13*exp(-((a+.4)**2)*18)-22*sat(-a-.67);
      rug+=.12*cabeca-.15*canal;
      base+=cabeca*(34*placa-22+26*n-18*a)-55*sulco;
      h+=cabeca*(placa*1.4+.75*n2)-1.85*sulco;
      if(t<.22){r+=cabeca*13*placa;b-=cabeca*21*placa}
      const [R,G,B]=nome==='areia'?fundo(u,v):flanco(nome==='flecha'?'robalo':nome,t,a);
      const L=(R+2*G+B)/4;
      const [sr,sg,sb]=escama(u*(linhas||40)/29+.022*sin(a*4),v*1.23);
      const detalhe=(sr+2*sg+sb)/4-142;
      const peso=nome==='areia'?.68:nome==='miuda'?.53:.84;
      const esc=linhas&&nome!=='areia'?mask*.31:0;
      base=mix(base,Math.min(255,46+L*1.04),peso)+esc*detalhe;
      r=mix(r,(R-L)*.83,peso)+esc*(sr-sg);
      g=mix(g,(G-L)*.83,peso);
      b=mix(b,(B-L)*.83,peso)+esc*(sb-sg);
      h=h*(1-.6*peso)+peso*(L-140)*.008+esc*detalhe*.01;
      rug=Math.max(.29,rug-.13*peso*sat((L-105)/135));
      if(linhas&&nome!=='areia'){
        // A placa subocular é lisa. Concentrar as escamas no flanco, preservar
        // a faixa escura da prancha e clarear a transição para o ventre.
        const palido=sat((a-.06)*1.8);
        const placa=sat((.258-t)*44);
        const sulco=t-.246+.049*(a+.04)**2-.009*sin(4*a);
        const prata=exp(-((t-.189)**2*360+(a-.29)**2*3.4));
        const limite=exp(-(sulco**2)*26000);
        const textura=mask*sat((t-.23)*26);
        base=mix(base,222+19*n2+15*n+8*poros,.58*placa);
        base+=prata*18-limite*48+palido*24+textura*(L-151)*.18;
        h=h*(1-.64*placa)-.82*limite;
        r+=prata*(12*sin(a*6+n2)-4)+7*palido;
        b+=prata*(19*cos(a*4+28*t)+9)-10*palido;
        rug-=.08*placa+.09*prata;
        metal+=.11*prata;
      }
    }else if(u<.74){
      const f=sat((v-.804)/.167);
      const [R,G,B]=membrana(2*sat((u-.01)/.72)-1,f),L=(R+G+B)/3;
      base=92+L*.89+grao*18+poros*16+21*n2-18*f;
      r=R-L;g=G-L;b=B-L;
      rug=.61+.09*n;metal=.025;
      h=(L-128)*.019+poros*.18+grao*.09;
      if(nome!=='quitina'){
        // Raios primários com ramificações e membrana quase incolor na orla.
        const a=(u-.01)/.72;
        const radial=.5+(a-.5)/(.78+.22*f);
        const raios=nome==='couro'?12:nome==='areia'?24:nome==='lambari'?10:nome==='miuda'?17:14;
        const feixe=radial*raios+.15*sin(37*a+f*2)+.19*sin(13*a+f)+.045*n2;
        const k=floor(feixe+.5),meio=feixe-k,idade=hash(k,46);
        const ramo=sat((f-.48-idade*.32)*2.1);
        const distancia=abs(meio)-ramo*ramo*(.155+.15*hash(k,29));
        const espessura=(.134+.08*hash(k,9))*(1-.55*f);
        const segmento=.84+.15*sin(111*f+23*idade)+.14*poros;
        const nervo=exp(-((distancia/espessura)**2));
        const fibra=nervo*segmento*(.88+.57*hash(k,16))*(1-.55*sat((f-.81+idade*.24)*7));
        const polpa=sin(PI*meio)**2;
        base=159+66*fibra-13*polpa+19*n+21*poros+19*grao+29*n2+17*(1-f);
        h=.43*fibra+.18*poros+.066*grao+.09*n;
        r=10*n2+4*fibra;g=4*n;b=13-7*fibra+20*n2;
        rug=.52+.23*n-.14*fibra+.15*poros;
      }
    }else if(u>.76&&u<.9){
      const X=(u-.83)/.058,Y=(v-.89)/.10,d=sqrt(X*X+Y*Y),ang=Math.atan2(Y,X);
      const [R,G,B]=iris(X,Y);
      base=0;r=R*1.26;g=G*1.26;b=B*1.26;h=.06*n;rug=.27;metal=.085;
    }
    if(nome!=='quitina'&&u>.76&&u<.9&&v>.78){
      const X=(u-.83)/.056,Y=(v-.89)/.097,d=Math.hypot(X,Y);
      const ang=Math.atan2(Y,X);
      const fibra=noise(ang*37,d*6)+.38*noise(ang*79,d*5);
      const anel=sat((d-.46)*16)*sat((.96-d)*10);
      const ouro=anel*(.62+.58*fibra+.22*poros);
      const ceu=sat(-Y+.1);
      r=mix(r,208*ouro+38+24*ceu,anel*.82);
      g=mix(g,154*ouro+47+22*ceu,anel*.82);
      b=mix(b,79*ouro+48+35*ceu,anel*.82);
      rug=.19+.11*anel;
    }
    orm.set([255,rug*255,metal*255,255],k*4);
    rgb.set([base+r,base+g,base+b,255],k*4);rel[k]=h;
  }
  for(let k=0;k<rel.length;k++){
    const dx=(rel[k-1]-rel[k+1])||0,dy=(rel[k+W]-rel[k-W])||0;
    const z=127/Math.hypot(.46*dx,.46*dy,1);
    normal.set([128+.46*z*dx,128+.46*z*dy,128+z,255],k*4);
  }
  for(const [suf,dados] of [['',rgb],['-normal',normal],['-orm',orm]]){
    const path=fileURLToPath(new URL('../texturas/'+nome+suf+'.jpg',import.meta.url));
    execFileSync('magick',['png:-','-sampling-factor','4:4:4','-quality','93',path],{input:png(dados,W,H)});
  }
}
