import * as THREE from './vendor/three.module.js';
// A real fluted cross-section, swept along the hand-drawn path like a piping nozzle.
export function createPipedCream(points,size=.05,nozzle='star'){
 const curve=new THREE.CatmullRomCurve3(points.map(p=>p.isVector3?p:new THREE.Vector3(...p)),false,'centripetal'),length=curve.getLength();
 const segments=Math.min(700,Math.max(16,Math.ceil(length/Math.max(.012,size*.35)))),radial=nozzle==='round'?16:48,frames=curve.computeFrenetFrames(segments,false),vertices=[],uv=[],indices=[];
 for(let i=0;i<=segments;i++){
  const t=i/segments,center=curve.getPointAt(t),n=frames.normals[i],b=frames.binormals[i],distance=t*length;
  const taper=Math.min(1,.15+distance/(size*1.6),.15+(length-distance)/(size*1.6));
  if(nozzle==='lace')center.addScaledVector(b,Math.sin(distance/size*2.7)*size*.65);
  for(let j=0;j<=radial;j++){
   const a=j/radial*Math.PI*2,fluted=['star','lace'].includes(nozzle)?(.70+.30*Math.cos(a*8)):1;
   const pulse=nozzle==='lace'?(.84+.16*Math.cos(distance/size*3.4)):1;
   const rx=size*fluted*pulse*taper*(nozzle==='ribbon'?1.65:1),ry=size*fluted*pulse*taper*(nozzle==='ribbon'?.30:1);
   const v=center.clone().addScaledVector(n,Math.cos(a)*rx).addScaledVector(b,Math.sin(a)*ry);vertices.push(v.x,v.y,v.z);uv.push(j/radial,t);
   if(i<segments&&j<radial){const p=i*(radial+1)+j,q=p+radial+1;indices.push(p,p+1,q,q,p+1,q+1);}
  }
 }
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geometry.setIndex(indices);geometry.computeVertexNormals();geometry.computeBoundingSphere();return geometry;
}
