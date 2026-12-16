import * as THREE from './vendor/three.module.js';
// Growing instance buffers retain every piece; there is no gameplay quantity cap.
export function createSprinkleField(parent){
 const root=new THREE.Group();root.name='Unlimited cake sprinkles';parent.add(root);
 const buckets=new Map(),geometries=new Map(),materials=new Map(),dummy=new THREE.Object3D(),up=new THREE.Vector3(0,1,0),color=new THREE.Color();let count=0;
 function geometry(kind){if(geometries.has(kind))return geometries.get(kind);let g;
  if(kind==='pearls'||kind==='gold'){g=new THREE.SphereGeometry(.029,12,8);g.translate(0,.027,0);}
  else if(kind==='confetti'){g=new THREE.CylinderGeometry(.036,.036,.008,12);g.translate(0,.008,0);}
  else if(['stars','hearts','chocolate'].includes(kind)){
   const s=new THREE.Shape();if(kind==='stars'){for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?.018:.043;i?s.lineTo(Math.cos(a)*r,Math.sin(a)*r):s.moveTo(Math.cos(a)*r,Math.sin(a)*r);}}
   else if(kind==='hearts'){s.moveTo(0,-.035);s.bezierCurveTo(-.09,.02,-.025,.07,0,.033);s.bezierCurveTo(.025,.07,.09,.02,0,-.035);}
   else{s.moveTo(-.04,-.026);s.lineTo(.035,-.02);s.lineTo(.018,.04);s.lineTo(-.025,.02);}s.closePath();g=new THREE.ExtrudeGeometry(s,{depth:.012,bevelEnabled:true,bevelSize:.003,bevelThickness:.003,bevelSegments:1});g.rotateX(-Math.PI/2);g.translate(0,.008,0);
  }else{g=new THREE.CylinderGeometry(kind==='coconut'?.007:.012,kind==='coconut'?.007:.012,kind==='coconut'?.13:.09,8);g.rotateZ(Math.PI/2);g.translate(0,.016,0);}
  geometries.set(kind,g);return g;
 }
 function material(kind){if(!materials.has(kind))materials.set(kind,new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.5,metalness:kind==='gold'?.6:0}));return materials.get(kind);}
 function grow(kind,capacity,previous){const mesh=new THREE.InstancedMesh(geometry(kind),material(kind),capacity);mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);mesh.frustumCulled=false;mesh.castShadow=false;mesh.receiveShadow=true;mesh.count=previous?.count||0;
  if(previous){mesh.instanceMatrix.array.set(previous.instanceMatrix.array);if(previous.instanceColor){mesh.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(capacity*3),3);mesh.instanceColor.array.set(previous.instanceColor.array);}root.remove(previous);previous.dispose();}
  root.add(mesh);return {mesh,capacity};
 }
 function append(dot){const kind=dot.kind||'rainbow';let b=buckets.get(kind);if(!b){b=grow(kind,128);buckets.set(kind,b);}if(b.mesh.count===b.capacity){b=grow(kind,b.capacity*2,b.mesh);buckets.set(kind,b);}
  dummy.position.fromArray(dot.point);dummy.quaternion.setFromUnitVectors(up,new THREE.Vector3(...dot.normal));dummy.rotateY(dot.turn||0);dummy.updateMatrix();const i=b.mesh.count++;b.mesh.setMatrixAt(i,dummy.matrix);b.mesh.setColorAt(i,color.set(dot.color));b.mesh.instanceMatrix.needsUpdate=true;b.mesh.instanceColor.needsUpdate=true;count++;
 }
 return {append,setItems(items){count=0;for(const b of buckets.values())b.mesh.count=0;items.forEach(append);},get count(){return count;},get drawCalls(){return buckets.size;},dispose(){for(const b of buckets.values())b.mesh.dispose();geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());root.removeFromParent();}};
}
