import * as THREE from './vendor/three.module.js';

export function createCoinDisplay(parent,coins,roomScale){
 const group=new THREE.Group();group.scale.set(1/roomScale,1,1/roomScale);parent.add(group);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const c=canvas.getContext('2d');
 if(c?.beginPath){
  const gold=c.createRadialGradient(90,65,5,128,128,123);gold.addColorStop(0,'#fff0a5');gold.addColorStop(.5,'#e6b23d');gold.addColorStop(1,'#a86618');c.fillStyle=gold;c.beginPath();c.arc(128,128,125,0,Math.PI*2);c.fill();
  for(const [r,color,w] of [[115,'#ffe899',5],[106,'#a86d1b',2],[99,'#f9d77b',2]]){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.arc(128,128,r,0,Math.PI*2);c.stroke()}
  c.strokeStyle='#9c651c';c.lineWidth=7;c.lineCap='round';
  function snowflake(offset){for(let i=0;i<6;i++){const a=i*Math.PI/3,dx=Math.sin(a),dy=Math.cos(a);c.beginPath();c.moveTo(128+offset,128+offset);c.lineTo(128+dx*65+offset,128+dy*65+offset);for(const s of [-1,1]){c.moveTo(128+dx*43+offset,128+dy*43+offset);c.lineTo(128+dx*27+Math.cos(a)*15*s+offset,128+dy*27-Math.sin(a)*15*s+offset)}c.stroke()}}
  snowflake(3);c.strokeStyle='#ffe9a4';c.lineWidth=5;snowflake(-1);
  for(let i=0;i<24;i++){const a=i*Math.PI/12;c.fillStyle='#ffe39a';c.beginPath();c.arc(128+Math.sin(a)*109,128+Math.cos(a)*109,1.9,0,Math.PI*2);c.fill()}
 }
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
 const bodyGeo=new THREE.CylinderGeometry(.265,.265,.085,48);bodyGeo.rotateX(Math.PI/2);
 const colors=[];for(let i=0;i<bodyGeo.attributes.position.count;i++){const x=bodyGeo.attributes.position.getX(i),y=bodyGeo.attributes.position.getY(i),v=Math.round(Math.atan2(y,x)/Math.PI*48)%2?.68:1;colors.push(v,v*.86,v*.56)}bodyGeo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 const disc=new THREE.InstancedMesh(bodyGeo,new THREE.MeshStandardMaterial({color:'#e4b54e',vertexColors:true,metalness:.7,roughness:.3}),coins.length);
 const rim=new THREE.InstancedMesh(new THREE.TorusGeometry(.255,.023,8,48),new THREE.MeshStandardMaterial({color:'#ffe2a0',metalness:.65,roughness:.25}),coins.length);
 const front=new THREE.CircleGeometry(.227,48).toNonIndexed(),back=front.clone();front.translate(0,0,.048);back.rotateY(Math.PI);back.translate(0,0,-.048);
 const faces=new THREE.BufferGeometry();for(const name of ['position','normal','uv']){const a=front.attributes[name],b=back.attributes[name],array=new Float32Array(a.array.length+b.array.length);array.set(a.array);array.set(b.array,a.array.length);faces.setAttribute(name,new THREE.BufferAttribute(array,a.itemSize))}front.dispose();back.dispose();
 const face=new THREE.InstancedMesh(faces,new THREE.MeshStandardMaterial({map:texture,color:'#ffffff',metalness:.45,roughness:.46,emissive:'#d29a33',emissiveIntensity:.1}),coins.length);
 for(const mesh of [disc,rim,face]){mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);mesh.frustumCulled=false;mesh.castShadow=false;group.add(mesh)}
 const star=new THREE.Shape();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?.025:.08;const x=Math.cos(a)*r,y=Math.sin(a)*r;if(i===0)star.moveTo(x,y);else star.lineTo(x,y)}star.closePath();
 const sparkles=new THREE.InstancedMesh(new THREE.ShapeGeometry(star),new THREE.MeshBasicMaterial({color:'#fff1ab',side:THREE.DoubleSide,transparent:true,opacity:.9,depthWrite:false}),96);sparkles.instanceMatrix.setUsage(THREE.DynamicDrawUsage);sparkles.frustumCulled=false;group.add(sparkles);
 const dummy=new THREE.Object3D(),picked=new Set(),flights=new Map(),particles=[],target=new THREE.Vector3();
 let lastTime=0;
 function collect(i){if(picked.has(i))return;picked.add(i);const coin=coins[i],from=new THREE.Vector3(coin.x*roomScale,coin.base+Math.sin(lastTime*2.6+i)*.1,coin.z*roomScale);flights.set(i,{age:0,from});for(let k=0;k<8;k++){if(particles.length>=96)particles.shift();particles.push({age:0,from:from.clone(),angle:k*Math.PI/4,seed:i+k})}}
 function update(dt,time,avatar,inside,floor){
  lastTime=time;target.set(avatar.x*roomScale,avatar.y+1.1,avatar.z*roomScale);
  coins.forEach((coin,i)=>{
   const flight=flights.get(i);let visible=(!inside||coin.floor===floor)&&!picked.has(i),size=1;
   dummy.position.set(coin.x*roomScale,coin.base+Math.sin(time*2.6+i)*.1,coin.z*roomScale);dummy.rotation.set(.08*Math.sin(time+i),time*.85+i*.55,0);
   if(flight){flight.age+=dt;const t=Math.min(1,flight.age/.65);dummy.position.lerpVectors(flight.from,target,t*t);dummy.position.y+=Math.sin(t*Math.PI)*.65;dummy.rotation.y+=t*12;size=1-t*t;visible=true;if(t===1){flights.delete(i);visible=false}}
   dummy.scale.setScalar(visible?size:0);dummy.updateMatrix();for(const mesh of [disc,rim,face])mesh.setMatrixAt(i,dummy.matrix);
  });for(const mesh of [disc,rim,face])mesh.instanceMatrix.needsUpdate=true;
  for(let i=particles.length-1;i>=0;i--){particles[i].age+=dt;if(particles[i].age>.6)particles.splice(i,1)}
  for(let i=0;i<96;i++){
   const p=particles[i];if(p){const t=p.age/.6;dummy.position.copy(p.from);dummy.position.x+=Math.cos(p.angle)*t*.55;dummy.position.z+=Math.sin(p.angle)*t*.55;dummy.position.y+=t*.5;dummy.rotation.set(0,time*2+p.seed,time*3);dummy.scale.setScalar((1-t)*1.3)}else dummy.scale.setScalar(0);dummy.updateMatrix();sparkles.setMatrixAt(i,dummy.matrix);
  }sparkles.instanceMatrix.needsUpdate=true;return flights.size;
 }
 return {group,collect,update};
}
