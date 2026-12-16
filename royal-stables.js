import {batchStatic} from './geometry-batch.js';
import * as THREE from './vendor/three.module.js';
import {buildDetailedHorse} from './horse-model.js?v=yard-1';
export const RACE_YARD={x:34,z:20};
export function buildRoyalStables(parent,scale,block){
 const root=new THREE.Group();root.name='Royal stables and riding yard';root.position.set(34,0,12);root.scale.set(1/scale,1,1/scale);parent.add(root);
 const mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.86}),wood=mat('#75482f'),timber=mat('#482e23'),stone=mat('#c9b392'),roof=mat('#344d63'),snow=mat('#edf5f7'),gold=mat('#c29b4d'),hay=mat('#c5a64d');
 const box=(m,x,y,z,w,h,d)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;root.add(o);return o;};
 box(stone,0,.35,0,22,.35,16);box(wood,0,3,-7.8,22,5.5,.3);for(const side of [-1,1]){box(wood,side*10.8,3,0,.3,5.5,16);box(stone,side*10.8,.72,0,.5,1.1,16);for(const z of [-7.7,0,7.7])box(timber,side*10.6,3,z,.32,5.6,.32);}
 for(const x of [-10.6,-3.6,3.6,10.6])box(timber,x,3,7.7,.32,5.6,.32);box(timber,0,5.4,7.7,22,.35,.4);
 const shape=new THREE.Shape();shape.moveTo(-11.5,0);shape.lineTo(11.5,0);shape.lineTo(0,4.7);shape.closePath();const g=new THREE.ExtrudeGeometry(shape,{depth:17.2,bevelEnabled:false});const r=new THREE.Mesh(g,roof);r.position.set(0,5.5,-8.6);root.add(r);
 for(const side of [-1,1]){const slope=box(roof,side*5.7,7.85,0,12.5,.18,17.4);slope.rotation.z=-side*Math.atan2(4.7,11.5);const cap=box(snow,side*5.7,7.99,0,12.5,.16,17.5);cap.rotation.z=slope.rotation.z;}
 // Open fronts, stall partitions, mangers and visible horses.
 for(const x of [-3.6,3.6])box(timber,x,1.5,-1,.16,2.5,13);for(const x of [-7.2,0,7.2]){box(wood,x,1.15,5.5,6.7,1.7,.18);box(gold,x,2.04,5.5,6.7,.08,.2);box(wood,x,.95,-6,4.3,.8,1.1);box(hay,x,1.42,-6,4.15,.22,1);const h=buildDetailedHorse({color:x<0?'#70442d':x>0?'#c5b49b':'#3e3935'});h.root.rotation.y=Math.PI/2;h.root.scale.setScalar(1.7);h.root.position.set(x,.5,-1);root.add(h.root);}
 for(const x of [-8.7,8.7]){box(hay,x,.95,6.8,1.4,1.1,1.1);for(const y of [.6,1.25])box(timber,x,y,6.8,1.44,.05,1.14);}
 // Collision leaves the three stable entrances and central walkway clear.
 block(10.8/scale+34,12,.35,16/scale);block(34-10.8/scale,12,.35,16/scale);block(34,12-7.8/scale,22/scale,.35);
 for(const x of [-7.2,0,7.2])block(34+x/scale,12+5.5/scale,6.7/scale,.3);
 batchStatic(root);root.userData.stalls=3;return root;
}
