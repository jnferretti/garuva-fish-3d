import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {criarPeixe,especies,movimentos} from './index.js';
import {fichas} from './guia.js';
const $=s=>document.querySelector(s),cv=$('canvas'),[qual,modo,lod]=document.querySelectorAll('select');
const [pausa,perfil]=document.querySelectorAll('button');
const cena=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.01,50);
const r=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.04;r.setPixelRatio(Math.min(devicePixelRatio,2));
const ambiente=new RoomEnvironment(),pmrem=new T.PMREMGenerator(r);
cena.environment=pmrem.fromScene(ambiente,.06).texture;cena.environmentIntensity=.38;
pmrem.dispose();ambiente.dispose();
cam.position.z=-2;
const orb=new OrbitControls(cam,cv);orb.enablePan=false;orb.minDistance=.42;orb.maxDistance=8;
cena.add(new T.HemisphereLight(0xdaf4ff,0xb0cfdb,.96));
for(const [x,y,z,i] of [[-1,3,-3,1.48],[2,2,1,1.85]]){
  const luz=new T.DirectionalLight(0xfff9eb,i);luz.position.set(x,y,z);cena.add(luz);
}
let peixe,t=0,parado=false;
function ajustar(){
  const w=cv.clientWidth,h=cv.clientHeight;
  r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
  cam.position.set(0,0,-(peixe?.name==='siri-mirim'?Math.max(2.54,3.38/cam.aspect):Math.max(1.18,2.13/cam.aspect)));orb.update();
}
new ResizeObserver(ajustar).observe(cv);perfil.onclick=ajustar;
function mostrar(){
  const e=especies[qual.selectedIndex],f=fichas[e.nome];
  peixe?.descartar();peixe=criarPeixe(e.nome,lod.selectedIndex);cena.add(peixe);
  $('#local').textContent='Peixes de Garuva · Sul do Brasil';
  $('h1').textContent=e.nome;$('em').textContent=f[0]+' · '+f[1];$('p').textContent=f[2];
  $('#medidas').textContent=e.cm+' cm · '+(peixe.geometry.index.count/3).toLocaleString('pt-BR')+' triângulos';
  for(const b of $('#lista').children)b.setAttribute('aria-pressed',b.textContent===e.nome);
  location.replace('#'+e.id);ajustar();
}
for(const e of especies){
  qual.add(new Option(e.nome,e.id));const b=document.createElement('button');b.textContent=e.nome;
  b.onclick=()=>{qual.value=e.id;mostrar()};$('#lista').append(b);
}
for(const m in movimentos)modo.add(new Option(m,m));
modo.value='nado';qual.value=location.hash.slice(1);if(!qual.value)qual.selectedIndex=0;
qual.onchange=lod.onchange=mostrar;mostrar();
pausa.onclick=()=>{parado=!parado;pausa.textContent=parado?'Retomar':'Pausar'};
let ant=0;
r.setAnimationLoop(ms=>{
  if(!parado)t+=Math.min(.05,(ms-ant)/1000);ant=ms;
  peixe.animar(t,modo.value);orb.update();r.render(cena,cam);
});
