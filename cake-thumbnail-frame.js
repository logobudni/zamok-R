import * as THREE from './vendor/three.module.js';
// Fit the projected silhouette, including asymmetric leaves, candle flames and toppings.
export function fitThumbnailCamera(group,camera,coverage=.78){
 group.updateMatrixWorld(true);camera.updateMatrixWorld(true);
 let left=Infinity,right=-Infinity,bottom=Infinity,top=-Infinity;const p=new THREE.Vector3(),transform=new THREE.Matrix4();
 group.traverse(o=>{if(!o.isMesh||!o.visible||!o.geometry.attributes.position)return;transform.multiplyMatrices(camera.matrixWorldInverse,o.matrixWorld);const positions=o.geometry.attributes.position;for(let i=0;i<positions.count;i++){p.fromBufferAttribute(positions,i).applyMatrix4(transform);left=Math.min(left,p.x);right=Math.max(right,p.x);bottom=Math.min(bottom,p.y);top=Math.max(top,p.y);}});
 if(!Number.isFinite(left))throw new Error('Empty cake thumbnail');
 const size=Math.max(right-left,top-bottom,.001)/coverage,x=(left+right)/2,y=(bottom+top)/2;
 camera.left=x-size/2;camera.right=x+size/2;camera.bottom=y-size/2;camera.top=y+size/2;camera.updateProjectionMatrix();
 return {left,right,bottom,top,size};
}
