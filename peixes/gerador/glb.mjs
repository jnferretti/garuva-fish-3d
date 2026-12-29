// PNG e GLB escritos à mão: o gerador roda só com Node, sem navegador.
import {deflateSync,crc32} from 'node:zlib';
export function png(rgba,w,h){
  const linha=Buffer.alloc((w*4+1)*h);for(let y=0;y<h;y++){linha[y*(w*4+1)]=0;Buffer.from(rgba.buffer,rgba.byteOffset+y*w*4,w*4).copy(linha,y*(w*4+1)+1);}
  const b=(t,d)=>{const c=Buffer.alloc(12+d.length);c.writeUInt32BE(d.length);c.write(t,4,'latin1');d.copy(c,8);c.writeUInt32BE(crc32(c.subarray(4,8+d.length)),8+d.length);return c;};
  const i=Buffer.alloc(13);i.writeUInt32BE(w,0);i.writeUInt32BE(h,4);i[8]=8;i[9]=6;
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),b('IHDR',i),b('IDAT',deflateSync(linha,{level:6})),b('IEND',Buffer.alloc(0))]);
}
export function glb({ossos,lods,materiais,imagens,clipes,extras,assetExtras,generator='garuva-peixes'}){
  const partes=[];let tam=0;const J={asset:{version:'2.0',generator,copyright:extras.credito,extras:assetExtras},scene:0,scenes:[{nodes:[]}],nodes:[],meshes:[],skins:[],accessors:[],bufferViews:[],buffers:[],materials:materiais,animations:[]};
  const bv=(buf,target,stride)=>{const b=Buffer.from(buf.buffer??buf,buf.byteOffset??0,buf.byteLength),pad=(4-b.length%4)%4;J.bufferViews.push({buffer:0,byteOffset:tam,byteLength:b.length,...(target&&{target}),...(stride&&{byteStride:stride})});partes.push(b,Buffer.alloc(pad));tam+=b.length+pad;return J.bufferViews.length-1;};
  const CT=new Map([[Float32Array,5126],[Uint8Array,5121],[Uint16Array,5123],[Uint32Array,5125],[Int16Array,5122],[Int8Array,5120]]);
  const ac=(arr,type,o={})=>{const n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16}[type],{target,stride,norm,mm}=o,a={bufferView:bv(arr,target,stride),componentType:CT.get(arr.constructor),count:o.count??arr.length/n,type};if(norm)a.normalized=true;if(mm){a.min=Array(n).fill(1/0);a.max=Array(n).fill(-1/0);for(let i=0;i<arr.length;i++){a.min[i%n]=Math.min(a.min[i%n],arr[i]);a.max[i%n]=Math.max(a.max[i%n],arr[i]);}}J.accessors.push(a);return J.accessors.length-1;};
  if(imagens.length){J.images=imagens.map(m=>({mimeType:m.tipo,name:m.nome,bufferView:bv(m.dados)}));J.samplers=[{magFilter:9729,minFilter:9987,wrapS:33071,wrapT:33071}];J.textures=J.images.map((m,i)=>m.mimeType==='image/webp'?{sampler:0,extensions:{EXT_texture_webp:{source:i}}}:{sampler:0,source:i});if(imagens.some(m=>m.tipo==='image/webp'))J.extensionsUsed=J.extensionsRequired=['EXT_texture_webp'];}
  const ext=new Set(J.extensionsUsed||[]);for(const m of materiais)for(const e of Object.keys(m.extensions||{}))ext.add(e);ext.add('KHR_mesh_quantization');J.extensionsUsed=[...ext];J.extensionsRequired=[...(J.extensionsRequired||[]),'KHR_mesh_quantization'];
  const idx=Object.fromEntries(ossos.map((o,i)=>[o.nome,i]));
  for(const o of ossos){const p=o.pai?ossos[idx[o.pai]].pos:[0,0,0];J.nodes.push({name:o.nome,translation:o.pos.map((v,i)=>v-p[i])});}
  ossos.forEach((o,i)=>{if(o.pai){const n=J.nodes[idx[o.pai]];(n.children??=[]).push(i);}});
  const ib=new Float32Array(ossos.length*16);ossos.forEach((o,i)=>ib.set([1,0,0,0,0,1,0,0,0,0,1,0,-o.pos[0],-o.pos[1],-o.pos[2],1],i*16));
  J.skins.push({joints:ossos.map((_,i)=>i),inverseBindMatrices:ac(ib,'MAT4'),skeleton:0});
  const filhos=[0];
  lods.forEach((l,li)=>{const prim=[];for(const[mat,g]of Object.entries(l.partes)){if(!g.i.length)continue;const nv=g.p.length/3,mj=ossos.length>255?Uint16Array:Uint8Array;
      const nor=new Int16Array(nv*4);for(let k=0;k<nv;k++)for(let m=0;m<3;m++)nor[k*4+m]=Math.round(g.n[k*3+m]*32767);
      const uv=Uint16Array.from(g.uv,v=>Math.round(Math.min(1,Math.max(0,v))*65535)),c=Uint8Array.from(g.c,v=>Math.round(Math.min(1,Math.max(0,v))*255));
      const w=new Uint8Array(nv*4);for(let k=0;k<nv;k++){let r=255,mx=0;for(let m=0;m<4;m++){w[k*4+m]=Math.round(g.w[k*4+m]*255);r-=w[k*4+m];if(w[k*4+m]>w[k*4+mx])mx=m;}w[k*4+mx]+=r;}
      prim.push({attributes:{POSITION:ac(Float32Array.from(g.p),'VEC3',{target:34962,mm:true}),NORMAL:ac(nor,'VEC3',{target:34962,norm:true,stride:8,count:nv}),TEXCOORD_0:ac(uv,'VEC2',{target:34962,norm:true}),COLOR_0:ac(c,'VEC4',{target:34962,norm:true}),JOINTS_0:ac(mj.from(g.j),'VEC4',{target:34962}),WEIGHTS_0:ac(w,'VEC4',{target:34962,norm:true})},indices:ac(nv>65535?Uint32Array.from(g.i):Uint16Array.from(g.i),'SCALAR',{target:34963}),material:+mat});}
    J.meshes.push({name:'lod'+li,primitives:prim});J.nodes.push({name:'lod'+li,mesh:li,skin:0});filhos.push(J.nodes.length-1);});
  J.nodes.push({name:extras.nome,children:filhos,extras});J.scenes[0].nodes=[J.nodes.length-1];
  for(const c of clipes){const a={name:c.nome,samplers:[],channels:[]},tempos=new Map(),T=k=>{const s=k.join();if(!tempos.has(s))tempos.set(s,ac(Float32Array.from(k),'SCALAR',{mm:true}));return tempos.get(s);};
    for(const t of c.trilhas){a.samplers.push({input:T(t.t),output:t.q?ac(Int16Array.from(t.v,v=>Math.round(v*32767)),'VEC4',{norm:true}):ac(Float32Array.from(t.v),'VEC3'),interpolation:'LINEAR'});a.channels.push({sampler:a.samplers.length-1,target:{node:idx[t.osso],path:t.q?'rotation':t.escala?'scale':'translation'}});}
    J.animations.push(a);}
  const bin=Buffer.concat(partes);J.buffers=[{byteLength:bin.length}];let js=Buffer.from(JSON.stringify(J));js=Buffer.concat([js,Buffer.alloc((4-js.length%4)%4,32)]);
  const h=Buffer.alloc(20);h.write('glTF');h.writeUInt32LE(2,4);h.writeUInt32LE(28+js.length+bin.length,8);h.writeUInt32LE(js.length,12);h.write('JSON',16);const h2=Buffer.alloc(8);h2.writeUInt32LE(bin.length);h2.write('BIN\0',4,'latin1');
  return Buffer.concat([h,js,h2,bin]);
}
