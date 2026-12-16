import * as THREE from './vendor/three.module.js';
export function batchStatic(root,predicate=o=>o.isMesh){
 root.updateMatrixWorld(true);const inverse=new THREE.Matrix4().copy(root.matrixWorld).invert(),groups=new Map(),sources=[];
 root.traverse(o=>{if(!o.isMesh||!predicate(o)||Array.isArray(o.material))return;const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inverse,o.matrixWorld));if(!groups.has(o.material))groups.set(o.material,[]);groups.get(o.material).push(g);sources.push(o);});
 const result=[];for(const [material,parts] of groups){const g=new THREE.BufferGeometry();for(const key of ['position','normal']){const values=new Float32Array(parts.reduce((n,p)=>n+p.attributes[key].array.length,0));let at=0;for(const p of parts){values.set(p.attributes[key].array,at);at+=p.attributes[key].array.length;}g.setAttribute(key,new THREE.BufferAttribute(values,3));}parts.forEach(p=>p.dispose());g.computeBoundingSphere();const m=new THREE.Mesh(g,material);m.castShadow=true;m.receiveShadow=true;root.add(m);result.push(g);}for(const o of sources){o.removeFromParent();o.geometry.dispose();}return result;
}
