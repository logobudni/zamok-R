import * as THREE from './vendor/three.module.js';
// Curved petals and pointed leaves use the same botanical shapes as the orangery.
export function buildGardenFlowers(parent,patches,scale=2.9){
 const seasons={spring:new THREE.Group(),summer:new THREE.Group(),autumn:new THREE.Group()};Object.values(seasons).forEach(g=>parent.add(g));
 const sphere=new THREE.SphereGeometry(1,16,10),stem=new THREE.CylinderGeometry(.018,.024,1,7),mats=new Map(),bins=new Map(),dummy=new THREE.Object3D();
 const material=c=>{if(!mats.has(c))mats.set(c,new THREE.MeshStandardMaterial({color:c,roughness:.7,side:THREE.DoubleSide}));return mats.get(c);};
 function add(season,geometry,color,x,y,z,sx,sy,sz,rz=0,ry=0){const mat=material(color),key=season+geometry.uuid+color;if(!bins.has(key))bins.set(key,{season,geometry,mat,items:[]});dummy.position.set(x,y,z);dummy.rotation.set(0,ry,rz);dummy.scale.set(sx/scale,sy,sz/scale);dummy.updateMatrix();bins.get(key).items.push(dummy.matrix.clone());}
 let seed=381;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 for(const season of ['spring','summer'])for(let i=0;i<100;i++){
  const [bx,bz]=patches[i%patches.length],a=rand()*Math.PI*2,r=Math.sqrt(rand())*1.72,x=bx+Math.cos(a)*r,z=bz+Math.sin(a)*r,y=.35,h=.5+rand()*.45,type=i%4;
  const color=(season==='spring'?['#f5c2d7','#e496ac','#bca1df','#fff4de']:['#fff5dc','#eab952','#b7a0de','#ec9baf'])[type];
  add(season,stem,'#427544',x,y+h/2,z,1,h,1);
  for(const sign of [-1,1])add(season,sphere,'#58924f',x+sign*.09/scale,y+h*.38,z,.08,.23,.035,sign*-.8,i);
  if(type===1){ // Cupped tulip, six overlapping petals.
   for(let j=0;j<6;j++){const t=j*Math.PI/3;add(season,sphere,color,x+Math.cos(t)*.10/scale,y+h+.08,z+Math.sin(t)*.10/scale,.105,.23,.13,Math.sin(t)*.18,t);}
  }else if(type===2){ // Lavender spike, gradually smaller flowers toward the tip.
   for(let row=0;row<5;row++)for(let j=0;j<3;j++){const t=j*2.094+row*.7,r=.09-row*.012;add(season,sphere,color,x+Math.cos(t)*r/scale,y+h+row*.075,z+Math.sin(t)*r/scale,.065,.07,.065);}
  }else{ // Daisy or cosmos: a ring of distinct, slightly cupped petals.
   const n=type===0?11:8;
   for(let j=0;j<n;j++){const t=j*Math.PI*2/n;add(season,sphere,color,x+Math.cos(t)*.15/scale,y+h+.018,z+Math.sin(t)*.15/scale,.18,.045,.075,Math.cos(t)*.12,-t);}
   add(season,sphere,'#dca72d',x,y+h+.05,z,.105,.065,.105);
  }
 }
 for(let i=0;i<150;i++){const [bx,bz]=patches[i%4],a=rand()*Math.PI*2,r=Math.sqrt(rand())*1.8;add('autumn',sphere,['#b85d32','#d3a43c','#934c39'][i%3],bx+Math.cos(a)*r,.36,bz+Math.sin(a)*r,.25,.018,.12,0,a);}
 for(const {season,geometry,mat,items} of bins.values()){const mesh=new THREE.InstancedMesh(geometry,mat,items.length);items.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.computeBoundingSphere();mesh.receiveShadow=true;seasons[season].add(mesh);}
 return {setSeason(id){for(const [key,g] of Object.entries(seasons))g.visible=id===key;}};
}
