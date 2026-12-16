import * as THREE from './vendor/three.module.js';
export function buildArtGallery(parent,scale,block){
 const root=new THREE.Group();root.name='Picture gallery beside the royal kitchen';root.position.set(-8,0,-18.5);root.scale.set(1/scale,1,1/scale);parent.add(root);
 const material=c=>new THREE.MeshStandardMaterial({color:c,roughness:.7}),cream=material('#f2dfbd'),gold=material('#d4ad58'),green=material('#28766c'),wood=material('#b58d67'),dark=material('#704932');
 function box(m,x,y,z,w,h,d){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.receiveShadow=true;root.add(o);return o;}
 const w=7.6*scale,d=13*scale;
 box(wood,0,.42,0,w,.14,d);for(let z=-d/2;z<d/2;z+=1.3)box(dark,0,.496,z,w,.008,.018);
 for(const sign of [-1,1]){box(cream,sign*w/2,4.9,0,.35,9,d);box(green,sign*(w/2-.19),1.25,0,.04,1.45,d);box(gold,sign*(w/2-.25),2,0,.07,.07,d);block(-8+sign*3.86,-18.5,.3,13);}
 box(cream,0,4.9,-d/2,w,9,.35);box(green,0,1.25,-d/2+.19,w,1.45,.04);box(gold,0,2,-d/2+.25,w,.07,.07);block(-8,-25.1,8,.35);
 box(cream,0,9.4,0,w+.3,.3,d+.3);for(const x of [-w/2,0,w/2])box(gold,x,9.18,0,.08,.08,d);for(let z=-d/2;z<=d/2;z+=d/4)box(gold,0,9.18,z,w,.08,.08);
 const loader=new THREE.TextureLoader();for(const [i,id] of ['begin','middle','both'].entries()){
  const y=4.5,z=-d/2+.28,x=(i-1)*6.5;box(dark,x,y,z,5.8,4.6,.18);box(gold,x,y,z+.12,5.55,4.35,.1);const t=loader.load('assets/differences/'+id+'-scene.png');t.colorSpace=THREE.SRGBColorSpace;const art=new THREE.Mesh(new THREE.PlaneGeometry(5.15,3.43),new THREE.MeshBasicMaterial({map:t}));art.position.set(x,y,z+.19);root.add(art);
 }
 for(const sign of [-1,1])for(const z of [-8,5]){const frame=new THREE.Group();frame.position.set(sign*(w/2-.3),4.6,z);frame.rotation.y=-sign*Math.PI/2;root.add(frame);const texture=loader.load('assets/differences/'+(z<0?'begin':'middle')+'-scene.png');texture.colorSpace=THREE.SRGBColorSpace;for(const [size,color,offset] of [[5, dark,0],[4.8,gold,.12]]){const edge=new THREE.Mesh(new THREE.BoxGeometry(size,3.8,.12),color);edge.position.z=offset;frame.add(edge);}const art=new THREE.Mesh(new THREE.PlaneGeometry(4.5,3),new THREE.MeshBasicMaterial({map:texture}));art.position.z=.2;frame.add(art);}
 return root;
}
