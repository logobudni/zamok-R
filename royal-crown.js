import * as THREE from './vendor/three.module.js';

// A connected metal crown, built in physical metres rather than stretched sprites.
export function addRoyalCrown(parent,x,y,z){
 const crown=new THREE.Group();crown.name='Carved gold royal crown';crown.position.set(x,y,z);parent.add(crown);
 const gold=new THREE.MeshStandardMaterial({color:'#edbc53',metalness:.78,roughness:.24});
 const velvet=new THREE.MeshPhysicalMaterial({color:'#981b36',roughness:.91,sheen:1,sheenColor:new THREE.Color('#e65c70')});
 const ruby=new THREE.MeshPhysicalMaterial({color:'#b90c36',metalness:.25,roughness:.13,clearcoat:1});
 const emerald=new THREE.MeshPhysicalMaterial({color:'#008966',metalness:.25,roughness:.13,clearcoat:1});
 const sapphire=new THREE.MeshPhysicalMaterial({color:'#1764bd',metalness:.25,roughness:.1,clearcoat:1});
 const add=(g,m,p=crown)=>{const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;p.add(o);return o;};
 const ring=(r,t,h)=>{const o=add(new THREE.TorusGeometry(r,t,10,80),gold);o.rotation.x=Math.PI/2;o.position.y=h;return o;};
 const profile=[[.385,0],[.425,0],[.44,.035],[.44,.19],[.425,.22],[.385,.22],[.385,0]];
 add(new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),80),gold);
 ring(.426,.023,.025);ring(.429,.018,.205);ring(.443,.009,.075);ring(.443,.009,.155);
 const lining=add(new THREE.SphereGeometry(1,48,24),velvet);lining.position.y=.12;lining.scale.set(.387,.22,.387);
 const peak=new THREE.Shape();peak.moveTo(-.145,.17);peak.bezierCurveTo(-.16,.27,-.23,.29,-.19,.36);peak.bezierCurveTo(-.16,.41,-.09,.37,-.075,.32);peak.bezierCurveTo(-.1,.46,-.035,.52,0,.60);peak.bezierCurveTo(.035,.52,.1,.46,.075,.32);peak.bezierCurveTo(.09,.37,.16,.41,.19,.36);peak.bezierCurveTo(.23,.29,.16,.27,.145,.17);peak.closePath();
 const leaf=new THREE.ExtrudeGeometry(peak,{depth:.025,bevelEnabled:true,bevelSize:.012,bevelThickness:.009,bevelSegments:3,steps:1,curveSegments:18});
 const sphere=new THREE.SphereGeometry(1,20,14);
 function gem(p,h,mat,size){const bezel=add(new THREE.TorusGeometry(size, .011,8,24),gold,p);bezel.position.set(0,h,.033);const stone=add(sphere,mat,p);stone.position.set(0,h,.039);stone.scale.set(size*.83,size*1.17,.022);}
 for(let i=0;i<6;i++){
  const a=i*Math.PI/3,p=new THREE.Group();p.position.set(Math.sin(a)*.407,0,Math.cos(a)*.407);p.rotation.y=a;crown.add(p);add(leaf,gold,p);gem(p,.39,i%2?sapphire:ruby,.037);
  const rib=new THREE.CatmullRomCurve3([new THREE.Vector3(0,.19,.044),new THREE.Vector3(0,.34,.045),new THREE.Vector3(0,.52,.044)]);add(new THREE.TubeGeometry(rib,12,.008,6,false),gold,p);
 }
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6,p=new THREE.Group();p.position.set(Math.sin(a)*.443,0,Math.cos(a)*.443);p.rotation.y=a;crown.add(p);gem(p,.116,i%2?emerald:ruby,.041);
  for(const s of [-1,1]){const relief=add(sphere,gold,p);relief.position.set(s*.081,.115,.008);relief.scale.set(.032,.014,.009);relief.rotation.z=s*.65;}
 }
 crown.userData.design='Generated fleur-de-lis crown reference';return crown;
}
