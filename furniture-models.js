import * as THREE from './vendor/three.module.js';
// One connected chair assembly, shared by room chairs and library armchairs.
export function addCraftedChair(parent,{width=1.35,seatY=1.25,backHeight=1.65,arms=false,wood,gold,fabric}){
 const g=new THREE.Group();g.name=arms?'Crafted armchair':'Crafted chair';parent.add(g);
 const parts=[];
 function block(name,mat,x,y,z,w,h,d,r=.04){
  const a=w/2,b=h/2,s=new THREE.Shape();r=Math.min(r,a*.6,b*.6);s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);const geo=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:6});geo.translate(0,0,-d/2);const m=new THREE.Mesh(geo,mat);m.name=name;m.position.set(x,y,z);m.castShadow=false;m.receiveShadow=true;g.add(m);parts.push(m);return m;
 }
 const postX=width*.38,backZ=-.44,frontZ=.41,top=seatY+backHeight;
 block('Seat apron',wood,0,seatY-.14,0,width,.19,1.13,.07);
 block('Seat cushion',fabric,0,seatY+.025,0,width-.05,.22,1.16,.1);
 for(const x of [-postX,postX]){
  block('Rear leg and back post',wood,x,(.5+top-.12)/2,backZ,.12,top-.12-.5,.14,.035);
  block('Front leg',wood,x,(.5+seatY-.08)/2,frontZ,.12,seatY-.08-.5,.13,.025);
  block('Side stretcher',wood,x,.73,-.015,.075,.075,.9,.025);
 }
 block('Front apron rail',gold,0,seatY-.15,.565,width-.15,.035,.025,.01);
 block('Lower back rail',wood,0,seatY+.3,backZ,width*.76,.14,.14,.04);
 block('Upholstered back',fabric,0,seatY+(backHeight+.25)/2,backZ+.025,width*.76-.04,backHeight-.3,.14,.12);
 block('Top back rail',wood,0,top-.12,backZ,width+.06,.23,.2,.08);
 block('Crest inlay',gold,0,top-.095,backZ+.111,width-.08,.035,.025,.012);
 for(const x of [-postX,postX]){const finial=new THREE.Mesh(new THREE.SphereGeometry(.09,12,8),gold);finial.position.set(x,top+.015,backZ);g.add(finial);parts.push(finial);}
 if(arms)for(const x of [-postX,postX]){block('Arm front support',wood,x,seatY+.28,frontZ,.075,.58,.075,.02);block('Arm rail',wood,x,seatY+.53,-.01,.12,.13,1.05,.05);block('Arm upholstery',fabric,x,seatY+.61,-.01,.14,.07,.87,.03);}
 for(const x of [-width*.22,0,width*.22]){const stud=new THREE.Mesh(new THREE.SphereGeometry(.022,10,7),gold);stud.position.set(x,seatY+backHeight*.6,backZ+.105);stud.scale.z=.5;g.add(stud);parts.push(stud);}
 g.userData.connectedChair={seatY,postX,top,partCount:parts.length};return g;
}
export function harpStringGeometry(count=18){
 const neck=new THREE.CubicBezierCurve3(new THREE.Vector3(-.95,4.2,0),new THREE.Vector3(-.65,4.85,0),new THREE.Vector3(.85,4.05,0),new THREE.Vector3(1.4,3.35,0));
 const strings=Array.from({length:count},(_,i)=>{const x=-.78+i*(2.02/(count-1));let a=0,b=1;for(let j=0;j<35;j++){const t=(a+b)/2;if(neck.getPoint(t).x<x)a=t;else b=t;}const high=neck.getPoint((a+b)/2),low=new THREE.Vector3(x,.65+(x+.9)/2.3*2.7,0);return {low,high};});return {neck,strings};
}
export function addCraftedHarp(k,parent){
 const {wood,gold,cream,M,add,rounded,turned,orb,tube}=k;
 const {neck,strings}=harpStringGeometry();
 turned([[.2,.5],[.24,.6],[.14,.85],[.12,3.95],[.2,4.2]],wood,-.95,0,parent);
 add(new THREE.TubeGeometry(neck,48,.14,10,false),gold,0,0,0,parent).name='Harp neck';
 tube([[-.9,.65,0],[1.4,3.35,0]],.15,wood,parent).name='Harp soundboard';
 tube([[-.9,.65,.13],[1.4,3.35,.13]],.025,gold,parent);
 rounded(wood,-.9,.59,0,1.1,.18,.72,.08,parent);
 for(const [i,{low,high}] of strings.entries()){
  const m=add(new THREE.CylinderGeometry(.008,.008,high.distanceTo(low),6),i%7===0?M('#c77e60'):cream,0,0,0,parent);m.position.copy(low).add(high).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),high.clone().sub(low).normalize());m.name='Harp string '+(i+1);
  for(const p of [low,high])orb(gold,p.x,p.y,.015,.025,[1,1,1],parent);
 }
 parent.name='Connected concert harp';parent.userData.harpStrings=strings.map(({low,high})=>({low:low.toArray(),high:high.toArray()}));
}
