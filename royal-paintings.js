import * as THREE from './vendor/three.module.js';
const textures=new Map();
function paintingTexture(name){if(textures.has(name))return textures.get(name);const t=new THREE.Texture();t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.minFilter=THREE.LinearMipmapLinearFilter;textures.set(name,t);if(document.createElementNS)new THREE.ImageLoader().load(new URL('./assets/paintings/'+name+'.png',import.meta.url).href,img=>{t.image=img;t.needsUpdate=true});return t;}
export function addRoyalPaintings(hall,items=[{side:-1,name:'winter-valley'},{side:1,name:'royal-garden'}]){
 const gold=new THREE.MeshStandardMaterial({color:'#d7a348',metalness:.65,roughness:.37}),bright=new THREE.MeshStandardMaterial({color:'#f0ce84',metalness:.5,roughness:.35}),wood=new THREE.MeshStandardMaterial({color:'#45291e',roughness:.7}),shadow=new THREE.MeshStandardMaterial({color:'#6e461c',metalness:.4,roughness:.6});
 const groups=[];
 for(const {side,name,x=side*10.93,y=4.55,z=-12,width=6.02} of items){
  const g=new THREE.Group();g.name='Framed painting '+name;g.position.set(x,y,z);g.scale.setScalar(width/6.02);g.rotation.y=side<0?Math.PI/2:-Math.PI/2;hall.add(g);groups.push(g);
  const add=(geometry,material,x=0,y=0,z=0)=>{const o=new THREE.Mesh(geometry,material);o.position.set(x,y,z);o.castShadow=false;o.receiveShadow=true;g.add(o);return o};
  function frame(w,h,b,depth,z,material){const s=new THREE.Shape();s.moveTo(-w/2,-h/2);s.lineTo(w/2,-h/2);s.lineTo(w/2,h/2);s.lineTo(-w/2,h/2);s.closePath();const hole=new THREE.Path();hole.moveTo(-w/2+b,-h/2+b);hole.lineTo(-w/2+b,h/2-b);hole.lineTo(w/2-b,h/2-b);hole.lineTo(w/2-b,-h/2+b);hole.closePath();s.holes.push(hole);return add(new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSegments:3,bevelSize:.025,bevelThickness:.02}),material,0,0,z);}
  add(new THREE.BoxGeometry(6.65,4.65,.14),wood,0,0,0);
  frame(6.65,4.65,.10,.12,.07,shadow);frame(6.5,4.5,.20,.16,.12,gold);frame(6.13,4.13,.065,.09,.16,bright);
  const art=add(new THREE.PlaneGeometry(6.02,4.0133333333),new THREE.MeshStandardMaterial({map:paintingTexture(name),color:'#ffffff',roughness:1}),0,0,.175);art.name='Painting canvas';
  for(const x of [-3.13,3.13])for(const y of [-2.13,2.13]){const stud=add(new THREE.SphereGeometry(.115,14,9),bright,x,y,.285);stud.scale.z=.45;}
  for(let i=0;i<18;i++)for(const y of [-2.16,2.16]){const leaf=add(new THREE.SphereGeometry(.065,10,7),bright,-2.8+i*5.6/17,y,.28);leaf.scale.set(1.5,.5,.3);leaf.rotation.z=i%2?.6:-.6;}
  const crest=[];for(let i=0;i<=24;i++){const a=i/24*Math.PI;crest.push(new THREE.Vector3(Math.cos(a)*.6,2.22+Math.sin(a)*.24,.21));}add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(crest),28,.025,6,false),gold);
  g.userData.painting={name,aspect:1.5,width,height:width/1.5,wallSide:side};
 }
 return groups;
}
