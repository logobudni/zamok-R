import * as THREE from './vendor/three.module.js';
// Clip a projected stain to the actual triangles, so it follows curved surfaces and holes.
export function surfaceDecal(mesh,point,normal,width=.42,turn=0){
 const rotation=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),normal).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),turn));
 const frame=new THREE.Matrix4().compose(point,rotation,new THREE.Vector3(1,1,1)),inverse=frame.clone().invert(),transform=new THREE.Matrix4().multiplyMatrices(inverse,mesh.matrixWorld);
 const positions=[],uv=[],half=width/2;
 const planes=[[0,1,half],[0,-1,half],[1,1,half],[1,-1,half],[2,1,.18],[2,-1,.18]];
 const coord=(v,axis)=>axis===0?v.x:axis===1?v.y:v.z;
 function clip(poly,axis,sign,limit){const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],da=coord(a,axis)*sign-limit,db=coord(b,axis)*sign-limit;if(da<=0)out.push(a);if((da<0&&db>0)||(da>0&&db<0))out.push(a.clone().lerp(b,da/(da-db)));}return out;}
 const meshes=[];mesh.traverse(o=>{if(o.isMesh)meshes.push(o);});
 for(const sourceMesh of meshes){
 transform.multiplyMatrices(inverse,sourceMesh.matrixWorld);const source=sourceMesh.geometry;if(!source.boundingBox)source.computeBoundingBox();const bounds=source.boundingBox.clone().applyMatrix4(transform);if(!bounds.intersectsBox(new THREE.Box3(new THREE.Vector3(-half,-half,-.18),new THREE.Vector3(half,half,.18))))continue;const p=source.attributes.position,index=source.index;
 const count=index?index.count:p.count;
 for(let i=0;i<count;i+=3){let poly=[0,1,2].map(j=>new THREE.Vector3().fromBufferAttribute(p,index?index.getX(i+j):i+j).applyMatrix4(transform));
  const face=poly[1].clone().sub(poly[0]).cross(poly[2].clone().sub(poly[0]));if(face.z<=0)continue;
  if(planes.some(([axis,sign,limit])=>poly.every(v=>coord(v,axis)*sign>limit)))continue;
  for(const [axis,sign,limit] of planes){poly=clip(poly,axis,sign,limit);if(poly.length<3)break;}
  for(let j=1;j<poly.length-1;j++)for(const v of [poly[0],poly[j],poly[j+1]]){uv.push(v.x/width+.5,v.y/width+.5);const world=v.clone().applyMatrix4(frame).addScaledVector(normal,.016).sub(point);positions.push(world.x,world.y,world.z);}
 }
 }
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geometry.computeVertexNormals();return geometry;
}
