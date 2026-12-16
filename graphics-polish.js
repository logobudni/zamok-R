import * as THREE from './vendor/three.module.js';
// Small, shared, locally generated surface maps keep the scene independent of downloads.
const maps=new Map();
function surface(kind){
 if(maps.has(kind))return maps.get(kind);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const ctx=canvas.getContext('2d'),data=ctx.createImageData(256,256);let seed=617;
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){
  seed=(seed*1664525+1013904223)>>>0;const n=seed/4294967296-.5;
  const wave=Math.sin(x*.11+Math.sin(y*.08)*2)*Math.cos(y*.13);
  const grain=kind==='wood'?Math.sin(y*.56+Math.sin(x*.035)*2)*9+Math.sin(y*2.8+x*.025)*3:kind==='fabric'?((x%4===0?1:0)+(y%4===0?1:0))*9:kind==='ground'?wave*6+Math.sin(x*.7+y*.8)*2:wave*3;
  const v=Math.max(0,Math.min(255,239+grain+n*(kind==='ground'?23:kind==='stone'?15:7))),i=(y*256+x)*4;
  data.data[i]=data.data[i+1]=data.data[i+2]=v;data.data[i+3]=255;
 }
 ctx.putImageData(data,0,0);const map=new THREE.CanvasTexture(canvas);map.wrapS=map.wrapT=THREE.RepeatWrapping;map.colorSpace=THREE.SRGBColorSpace;maps.set(kind,map);return map;
}
export function polishWorldMaterials(root,renderer){
 const wood=new Set(['a7784e','dfc391','a27b50','d6bd8b','ac7753','a77950','b2885f','80634a','9b6e4b']);
 const stone=new Set(['bd9365','d0b59b','bca17a','e8d2a8','d7c8a9']);
 const turf=new Set(['a4bd7a','adc68e','a9c77e','658d43']);
 const processed=new Set(),terrainMaterials=new Map(),point=new THREE.Vector3();root.updateMatrixWorld(true);
 root.traverse(o=>{
  if(!o.isMesh||Array.isArray(o.material)||!o.material.isMeshStandardMaterial)return;
  let m=o.material;const hex=m.color.getHexString(),role=o.userData.seasonRole;
  if(role==='ground'||role==='path'||turf.has(hex)){
   const key=m.uuid+role;if(!terrainMaterials.has(key)){const copy=m.clone();copy.map=surface('ground');copy.bumpMap=copy.map;copy.bumpScale=role==='path'?.018:.045;copy.roughness=.97;terrainMaterials.set(key,copy);}o.material=m=terrainMaterials.get(key);
   // World-aligned UVs stop large lawns and long paths stretching one tiny texture.
   const g=o.geometry.clone(),p=g.attributes.position,uv=new Float32Array(p.count*2);
   for(let i=0;i<p.count;i++){point.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);uv[i*2]=point.x*.5;uv[i*2+1]=point.z*.5;}g.setAttribute('uv',new THREE.BufferAttribute(uv,2));o.geometry=g;
  }
  if(processed.has(m))return;processed.add(m);m.dithering=true;
  if(!m.map&&(wood.has(hex)||stone.has(hex))){m.map=surface(wood.has(hex)?'wood':'stone');m.bumpMap=m.map;m.bumpScale=wood.has(hex)?.02:.012;m.roughness=wood.has(hex)?.65:.85;}
  for(const key of ['map','bumpMap','normalMap','roughnessMap'])if(m[key])m[key].anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  m.needsUpdate=true;
 });
 return {materials:processed.size,terrainMaterials:terrainMaterials.size};
}
export function organicPineGeometry(radial=24,height=4){
 const g=new THREE.ConeGeometry(1,1,radial,height),p=g.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),r=Math.hypot(x,z);if(r<.001)continue;const ripple=1+.09*Math.sin(a*7)+.035*Math.cos(a*11+y*9);p.setXYZ(i,x*ripple,y+(y<.49?.025*Math.sin(a*7)*(1-r*.35):0),z*ripple);}
 g.computeVertexNormals();g.computeBoundingSphere();return g;
}
