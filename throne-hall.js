import {addRoyalCrown} from './royal-crown.js?v=carved-1';
import {addRoyalPaintings} from './royal-paintings.js?v=gallery-2';
import * as THREE from './vendor/three.module.js';
import {addWovenRug} from './rug-art.js?v=woven-1';

// Sculpted in physical metres: widening the castle must not stretch its furniture.
export function buildThroneHall(parent, roomScale, block) {
 const hall=new THREE.Group();hall.name='Sculpted throne hall';
 hall.scale.set(1/roomScale,1,1/roomScale);parent.add(hall);
 const colors={gold:'#e9b64d',bronze:'#8c592d',ivory:'#f5e5ce',stone:'#b5c7c7',teal:'#046f65',velvet:'#075b64',berry:'#a11f4b',wood:'#493141'};
 const material=(color,extra={})=>new THREE.MeshStandardMaterial({color,roughness:.72,dithering:true,...extra});
 const gold=material(colors.gold,{metalness:.72,roughness:.28});
 const bronze=material(colors.bronze,{metalness:.6,roughness:.34});
 const ivory=material(colors.ivory,{roughness:.48});
 const teal=material(colors.teal),wood=material(colors.wood,{roughness:.38}),flute=material('#d4c6ad');
 const velvet=new THREE.MeshPhysicalMaterial({color:colors.velvet,roughness:.94,sheen:1,sheenColor:new THREE.Color('#72a8ae'),sheenRoughness:.65,dithering:true});
 const curtainMat=new THREE.MeshPhysicalMaterial({color:colors.berry,roughness:.94,sheen:1,sheenColor:new THREE.Color('#c7788d'),side:THREE.DoubleSide,dithering:true});
 const jewel=material('#74cee0',{metalness:.25,roughness:.17,emissive:'#286a7b',emissiveIntensity:.15});
 const glow=material('#ffdf9a',{emissive:'#ffbc63',emissiveIntensity:2,roughness:.4});
 const sphere=new THREE.SphereGeometry(1,24,16),roundCache=new Map();
 function add(geo,mat,x=0,y=0,z=0,p=hall){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;p.add(m);return m}
 function orb(mat,x,y,z,r,scale=[1,1,1],p=hall){const m=add(sphere,mat,x,y,z,p);m.scale.set(r*scale[0],r*scale[1],r*scale[2]);return m}
 function rounded(w,h,d,r){
  const key=[w,h,d,r].join();if(roundCache.has(key))return roundCache.get(key);
  const s=new THREE.Shape(),a=w/2,b=h/2;
  s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);
  const bevel=Math.min(r*.45,d*.25),g=new THREE.ExtrudeGeometry(s,{depth:d-2*bevel,steps:1,curveSegments:12,bevelEnabled:true,bevelSegments:3,bevelSize:bevel,bevelThickness:bevel});g.translate(0,0,-(d-2*bevel)/2);roundCache.set(key,g);return g;
 }
 function cushion(mat,x,y,z,w,h,d,r=.12,p=hall){return add(rounded(w,h,d,Math.min(r,w/3,h/3)),mat,x,y,z,p)}
 function tube(points,r,mat=gold,p=hall){return add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(v=>new THREE.Vector3(...v))),Math.max(20,points.length*8),r,8,false),mat,0,0,0,p)}
 function ring(x,y,z,r,t,mat=gold,p=hall){const m=add(new THREE.TorusGeometry(r,t,8,64),mat,x,y,z,p);m.rotation.x=-Math.PI/2;return m}
 function turned(profile,mat,x,z,p=hall){return add(new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),48),mat,x,0,z,p)}
 function panel(shape,mat,depth,x,y,z,p=hall,bevel=.05){const g=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:3,curveSegments:24});return add(g,mat,x,y,z,p)}
 function arch(w,h){const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,h-w/2);s.absarc(0,h-w/2,w/2,0,Math.PI,false);s.closePath();return s}
 function flame(x,y,z,p=hall){turned([[.13,y],[.17,y+.04],[.17,y+.1],[.08,y+.14]],gold,x,z,p);const wax=add(new THREE.CylinderGeometry(.065,.065,.37,20),ivory,x,y+.31,z,p);wax.castShadow=false;const f=orb(glow,x,y+.57,z,.085,[.65,1.8,.65],p);f.castShadow=false}
 function snowflake(x,y,z,size,p=hall){for(let k=0;k<6;k++){const a=k*Math.PI/3,dx=Math.sin(a),dy=Math.cos(a);tube([[x,y,z],[x+dx*size,y+dy*size,z]],.018,gold,p);for(const side of [-1,1])tube([[x+dx*size*.61,y+dy*size*.61,z],[x+dx*size*.42+Math.cos(a)*size*.22*side,y+dy*size*.42-Math.sin(a)*size*.22*side,z]],.012,gold,p)}}

 // Warm oak parquet adds material detail without downloading heavy texture files.
 const oakCanvas=document.createElement('canvas');oakCanvas.width=oakCanvas.height=512;const oak=oakCanvas.getContext('2d');
 if(oak?.beginPath){
  oak.fillStyle='#392b28';oak.fillRect(0,0,512,512);
  let seed=217;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
  for(let row=-16;row<32;row++)for(let col=-8;col<16;col++){
   const x=col*128+row*32,y=row*32;
   for(const [px,py,w,h] of [[x,y,96,32],[x+96,y,32,96]]){
    oak.fillStyle=['#80593e','#98704c','#a47a55','#8b6344','#b08a60'][Math.floor(random()*5)];oak.fillRect(px+1,py+1,w-2,h-2);
    oak.strokeStyle='rgba(48,24,16,.12)';oak.lineWidth=.6;
    for(let i=0;i<6;i++){const t=3+random()*(h===32?h:w)-6;oak.beginPath();if(h===32){oak.moveTo(px+3,py+t);oak.bezierCurveTo(px+w*.3,py+t+2,px+w*.7,py+t-2,px+w-3,py+t)}else{oak.moveTo(px+t,py+3);oak.bezierCurveTo(px+t+2,py+h*.3,px+t-2,py+h*.7,px+t,py+h-3)}oak.stroke()}
   }
  }
 }
 const oakMap=new THREE.CanvasTexture(oakCanvas);oakMap.colorSpace=THREE.SRGBColorSpace;oakMap.wrapS=oakMap.wrapT=THREE.RepeatWrapping;oakMap.repeat.set(3,5.4);oakMap.anisotropy=8;
 const parquet=add(new THREE.PlaneGeometry(22.5,39.4),material('#ffffff',{map:oakMap,roughness:.6,bumpMap:oakMap,bumpScale:.012}),0,.495,-14.5);parquet.rotation.x=-Math.PI/2;parquet.castShadow=false;

 // A dedicated long runner keeps the original embroidered motif proportions.
 addWovenRug(hall,'runner',0,-13.6,7.3,30,.565);

 // A curved marble dais, with two broad, rounded steps.
 const dais=new THREE.Group();dais.position.set(0,0,-29);hall.add(dais);
 block(0,-29/roomScale,12/roomScale,6.1/roomScale);
 for(const [w,d,y,h] of [[12,6.1,.64,.22],[10.9,5.25,.84,.2],[9.8,4.6,1.03,.18]]){
  const m=cushion(ivory,0,y,0,w,d,h,.62,dais);m.rotation.x=-Math.PI/2;
  tube([[-w/2+.6,y+h/2+.01,d/2],[-w/4,y+h/2+.01,d/2],[w/4,y+h/2+.01,d/2],[w/2-.6,y+h/2+.01,d/2]],.025,gold,dais);
 }
 const throne=new THREE.Group();throne.position.set(0,1.07,-29.65);hall.add(throne);
 const back=new THREE.Shape();back.moveTo(-1.26,.65);back.lineTo(-1.26,2.4);back.bezierCurveTo(-1.26,3.2,-.55,3.28,0,3.85);back.bezierCurveTo(.55,3.28,1.26,3.2,1.26,2.4);back.lineTo(1.26,.65);back.closePath();
 panel(back,wood,.25,0,0,-.8,throne,.11);const frame=panel(back,gold,.12,0,.035,-.61,throne,.08);frame.scale.set(.95,.97,1);
 const pad=panel(back,velvet,.12,0,.12,-.45,throne,.08);pad.scale.set(.83,.88,1);
 cushion(wood,0,.7,0,3,.32,2.1,.15,throne);cushion(velvet,0,.98,.04,2.6,.4,1.85,.19,throne);
 for(const x of [-1.35,1.35]){
  for(const z of [-.68,.7])turned([[.16,.06],[.2,.15],[.12,.28],[.1,.58],[.18,.72]],gold,x,z,throne);
  tube([[x,.83,.72],[x,1.3,.77],[x,1.53,.56],[x,1.57,-.1],[x,1.83,-.63]],.13,gold,throne);
  cushion(velvet,x,1.61,.12,.32,.2,1.14,.095,throne);orb(gold,x,1.49,.78,.2,[1,1,1],throne);
 }
 // Tufting, piping and hand-carved scrolls, rather than a flat rectangular back.
 for(let row=0;row<4;row++)for(let col=0;col<3;col++){const x=(col-1)*.52+(row%2?.24:0);if(Math.abs(x)>.8)continue;orb(gold,x,1.45+row*.43,-.255,.033,[1,1,.45],throne)}
 for(const sign of [-1,1]){
  tube([[sign*.14,3.62,-.3],[sign*.52,3.29,-.3],[sign*.98,3.03,-.3],[sign*1.1,2.57,-.3],[sign*1.1,1.15,-.3]],.037,gold,throne);
  tube([[sign*.1,3.68,-.54],[sign*.7,3.7,-.54],[sign*1.42,3.17,-.54],[sign*1.46,2.76,-.54],[sign*1.28,2.62,-.54],[sign*1.2,2.83,-.54]],.075,gold,throne);
 }
 snowflake(0,3.08,-.24,.27,throne);orb(jewel,0,3.92,-.6,.16,[.8,1.3,.65],throne);

 // Soft contact shading grounds the feet without six extra shadow-camera passes.
 const shadeCanvas=document.createElement('canvas');shadeCanvas.width=shadeCanvas.height=128;const shade=shadeCanvas.getContext('2d');
 if(shade?.createRadialGradient){const grad=shade.createRadialGradient(64,64,8,64,64,62);grad.addColorStop(0,'rgba(28,19,32,.4)');grad.addColorStop(.55,'rgba(28,19,32,.18)');grad.addColorStop(1,'rgba(28,19,32,0)');shade.fillStyle=grad;shade.fillRect(0,0,128,128)}
 const shadowMap=new THREE.CanvasTexture(shadeCanvas);
 function contact(x,y,z,w,d){const shadow=add(new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}),x,y,z);shadow.rotation.x=-Math.PI/2;shadow.castShadow=shadow.receiveShadow=false}
 contact(0,1.13,-29.65,4.5,3.4);

 // Velvet canopy and gathered side curtains, modelled as continuous folded cloth.
 panel(arch(7.7,6.35),gold,.08,0,.62,-34.21,hall,.045);
 panel(arch(7.48,6.16),teal,.03,0,.7,-34.06,hall,.035);
 function cloth(x,y,z,w,h,gather=0){
  const g=new THREE.PlaneGeometry(w,h,40,28),pos=g.attributes.position;
  for(let i=0;i<pos.count;i++){
   const u=pos.getX(i)/w+.5,v=.5-pos.getY(i)/h;
   const pull=1-gather*Math.sin(v*Math.PI);
   pos.setXYZ(i,(u-.5)*w*pull,pos.getY(i),Math.sin(u*Math.PI*12)*(.1+.08*v)+Math.sin(v*Math.PI)*.17);
  }g.computeVertexNormals();return add(g,curtainMat,x,y,z);
 }
 for(const side of [-1,1]){
  cloth(side*4.25,3.75,-33.95,2.5,5.7,.48);
  tube([[side*5.45,6.7,-33.7],[side*4.1,6.85,-33.7],[side*2.9,6.7,-33.7]],.055,gold);
  tube([[side*4.85,3.05,-33.63],[side*4.25,2.94,-33.48],[side*3.65,3.05,-33.63]],.06,gold);
  for(let k=0;k<3;k++)orb(gold,side*(3.92+k*.16),2.77-k*.11,-33.43,.055,[.6,1.8,.6]);
 }
 const swag=new THREE.PlaneGeometry(7.7,1.45,56,12),sp=swag.attributes.position;
 for(let i=0;i<sp.count;i++){const u=sp.getX(i)/7.7+.5,v=sp.getY(i)/1.45+.5;sp.setY(i,sp.getY(i)-Math.sin(u*Math.PI)*.75*(1-v));sp.setZ(i,Math.sin(u*Math.PI*18)*.075)}swag.computeVertexNormals();add(swag,curtainMat,0,6.25,-33.65);
 tube([[-3.85,5.56,-33.48],[-2.2,4.96,-33.48],[0,4.81,-33.48],[2.2,4.96,-33.48],[3.85,5.56,-33.48]],.045,gold);
 snowflake(0,6.72,-33.35,.46);

 // Turned columns and ornate sconces keep doorways clear.
 const columnProfile=[[.62,.5],[.66,.58],[.66,.7],[.52,.82],[.48,1],[.33,1.18],[.29,5.35],[.36,5.52],[.52,5.64],[.58,5.84],[.58,6.02],[.48,6.1]];
 for(const x of [-9.5,9.5])for(const z of [-31.3,-15.8,.3]){
  turned(columnProfile,ivory,x,z);for(const y of [.76,1.12,5.48,5.92])ring(x,y,z,y<1?.56:.4,.035);
  for(let k=0;k<12;k++){const a=k*Math.PI/6;const dx=Math.cos(a)*.292,dz=Math.sin(a)*.292;tube([[x+dx,1.3,z+dz],[x+dx,5.2,z+dz]],.014,flute)}
  const side=Math.sign(x);tube([[x,3.1,z],[x-side*.5,3.1,z],[x-side*.74,3.5,z]],.055,gold);flame(x-side*.74,3.48,z);
  block(x/roomScale,z/roomScale,1.3/roomScale,1.3/roomScale);
  contact(x,.5,z,1.9,1.9);
 }

 // The crown retains its original speech-game interaction location.
 const crownX=2.3*roomScale,crownZ=-6*roomScale;
 turned([[.57,.5],[.65,.58],[.65,.72],[.48,.8],[.34,1],[.31,1.52],[.43,1.68],[.65,1.73],[.65,1.85]],ivory,crownX,crownZ);
 ring(crownX,1.84,crownZ,.6,.045);orb(velvet,crownX,1.92,crownZ,.49,[1,.2,1]);
 addRoyalCrown(hall,crownX,2.015,crownZ);
 block(2.3,-6,1.3/roomScale,1.3/roomScale);

 // A real chandelier silhouette with curved arms, hanging crystal and ceiling rose.
 for(const z of [-9,-22]){
  turned([[.32,9.03],[.55,9.11],[.6,9.15]],ivory,0,z);tube([[0,9.08,z],[0,6.3,z]],.035,gold);orb(gold,0,6.15,z,.19);
  ring(0,5.65,z,1.5,.06);ring(0,5.6,z,.82,.045);
  for(let i=0;i<8;i++){const a=i*Math.PI/4,dx=Math.sin(a),dz=Math.cos(a);tube([[0,6.15,z],[dx*.7,5.66,z+dz*.7],[dx*1.6,5.64,z+dz*1.6],[dx*1.78,5.97,z+dz*1.78]],.045,gold);flame(dx*1.78,5.95,z+dz*1.78);orb(jewel,dx*1.5,5.34,z+dz*1.5,.085,[.65,1.7,.65])}
  orb(jewel,0,5.2,z,.2,[.65,1.5,.65]);
  const light=new THREE.PointLight('#ffd49c',24,20,2);light.position.set(0,5.4,z);hall.add(light);
 }
 // Crown wall mouldings and a central ceiling coffer visually finish the room.
 for(const x of [-11.23,11.23]){
  tube([[x,7.1,4.6],[x,7.1,-33.8]],.1,ivory);tube([[x,6.93,4.6],[x,6.93,-33.8]],.035,gold);

 }

 addRoyalPaintings(hall);
 // Camera rays use simple solid envelopes. They need not intersect every stitch,
 // crystal and carved scroll on every frame. Layer 1 remains fully rendered.
 hall.traverse(o=>{if(o.isMesh)o.layers.set(1)});
 const cameraSolid=new THREE.MeshBasicMaterial({visible:false});
 for(const [x,y,z,w,h,d] of [[0,.82,-29,12,.63,6.1],[0,2.7,-29.65,3.3,3.5,2.3],...[-9.5,9.5].flatMap(x=>[-31.3,-15.8,.3].map(z=>[x,3.3,z,1.3,5.6,1.3])),[crownX,1.2,crownZ,1.3,1.4,1.3]]){
  const proxy=add(new THREE.BoxGeometry(w,h,d),cameraSolid,x,y,z);proxy.castShadow=proxy.receiveShadow=false;
 }
 return hall;
}
