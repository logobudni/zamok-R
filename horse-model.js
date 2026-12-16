import {batchStatic} from './geometry-batch.js';
import * as THREE from './vendor/three.module.js';
import {createCharacter,disposeCharacter} from './characters.js?v=rounded-graphics-1';
export function buildDetailedHorse({color='#805238',cloth='#275e81',rider=null}={}){
 const root=new THREE.Group(),legs=[],knees=[],geometries=new Set(),materials=new Set();root.name='Saddled riding horse';
 const mat=(c,extra={})=>{const m=new THREE.MeshStandardMaterial({color:c,roughness:.8,...extra});materials.add(m);return m;},coat=mat(color),dark=mat('#2a211e'),leather=mat('#463127'),cream=mat('#eddfc9'),gold=mat('#c5a15b',{metalness:.65,roughness:.3}),iron=mat('#76868b',{metalness:.7,roughness:.28}),silk=mat(cloth),eye=mat('#120f0c',{roughness:.12});
 const add=(g,m,p=root,x=0,y=0,z=0)=>{geometries.add(g);const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o;};
 const oval=(m,x,y,z,a,b,c,p=root)=>{const o=add(new THREE.SphereGeometry(1,24,16),m,p,x,y,z);o.scale.set(a,b,c);return o;};
 const rod=(m,a,b,r,p=root)=>{const aa=new THREE.Vector3(...a),bb=new THREE.Vector3(...b),v=bb.clone().sub(aa),o=add(new THREE.CylinderGeometry(r*.82,r,v.length(),12),m,p,...aa.add(bb).multiplyScalar(.5).toArray());o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());return o;};
 const tube=(m,pts,r,p=root)=>add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(v=>new THREE.Vector3(...v))),30,r,8,false),m,p);
 oval(coat,-.08,1.46,0,.96,.43,.34);oval(coat,-.69,1.43,0,.36,.41,.35);oval(coat,.6,1.5,0,.34,.47,.34);oval(coat,.3,1.3,0,.47,.3,.28);
 const neck=oval(coat,.69,1.99,0,.29,.63,.26);neck.rotation.z=-.42;oval(coat,.93,2.4,0,.23,.33,.23);const face=oval(coat,1.21,2.29,0,.43,.24,.21);face.rotation.z=-.32;oval(dark,1.53,2.11,0,.21,.17,.19);
 for(const side of [-1,1]){oval(dark,1.58,2.15,side*.16,.07,.045,.02);oval(eye,1.1,2.43,side*.214,.047,.052,.025);oval(cream,1.115,2.45,side*.237,.012,.016,.005);const ear=oval(coat,.86,2.79,side*.16,.07,.22,.055);ear.rotation.z=-.24;oval(leather,.88,2.79,side*.164,.035,.15,.035);}
 oval(cream,1.28,2.4,.001,.1,.036,.13).rotation.z=-.4;
 for(const [i,x] of [-.64,.57].entries())for(const side of [-1,1]){const pivot=new THREE.Group();pivot.position.set(x,1.34,side*.24);root.add(pivot);oval(coat,0,-.17,0,i?.13:.2,.29,.14,pivot);rod(coat,[0,-.17,0],[i?.04:-.12,-.57,0],.085,pivot);oval(coat,i?.04:-.12,-.57,0,.09,.1,.085,pivot);const knee=new THREE.Group();knee.position.set(i?.04:-.12,-.57,0);pivot.add(knee);rod(coat,[0,0,0],[.055,-.56,0],.052,knee);oval(cream,.045,-.48,0,.057,.12,.06,knee);const hoof=add(new THREE.CylinderGeometry(.075,.12,.16,16),dark,knee,.08,-.66,.015);hoof.scale.z=1.25;legs.push(pivot);knees.push(knee);}
 for(let i=0;i<8;i++){const z=(i-3.5)*.032;tube(dark,[[.27,1.89,z],[.43,2.22,z],[.68,2.65,z],[.94,2.6,z]],.022);tube(dark,[[-.93,1.59,z],[-1.2,1.15,z],[-1.29,.53,z+.02]],.027);}
 // Cloth follows the barrel, rather than a square floating slab.
 oval(silk,-.14,1.73,0,.56,.19,.41);for(const side of [-1,1]){const saddle=oval(leather,-.12,1.88,side*.1,.37,.11,.25);tube(gold,[[-.61,1.7,side*.3],[-.2,1.65,side*.42],[.29,1.7,side*.3]],.015);tube(leather,[[-.11,1.83,side*.28],[-.1,1.27,side*.46]],.028);const stirrup=add(new THREE.TorusGeometry(.11,.018,7,24),iron,root,-.1,1.19,side*.45);stirrup.scale.y=1.3;tube(leather,[[1.5,2.19,side*.18],[1.13,2.46,side*.24],[.89,2.58,side*.16]],.025);tube(leather,[[1.5,2.16,side*.2],[.6,1.98,side*.36],[-.1,2.25,side*.3]],.018);}
 tube(leather,[[-.42,1.87,-.25],[-.47,2,-.01],[-.42,1.87,.25]],.06);tube(leather,[[.2,1.86,-.2],[.27,1.99,0],[.2,1.86,.2]],.047);
 let rig=null;if(rider){rig=createCharacter(rider.type,rider.skin);rig.root.scale.setScalar(.65);rig.root.position.set(-.13,1.52,0);rig.root.rotation.y=Math.PI/2;rig.legs.forEach((l,i)=>{l.rotation.x=-.8;l.rotation.z=i%2?.4:-.4;});rig.arms.forEach(a=>a.rotation.x=-.7);root.add(rig.root);}
 batchStatic(root,o=>o.parent===root).forEach(g=>geometries.add(g));
 return {root,legs,knees,rig,dispose(){if(rig)disposeCharacter(rig);geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());}};
}
