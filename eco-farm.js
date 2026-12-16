import * as THREE from './vendor/three.module.js';
import {createFarmAnimal,animateFarmAnimal} from './farm-animals.js?v=cozy-farm-5';
export const farmAnimals=[
 {id:'cow',name:'Корова',food:['grass','hay'],wish:'траву или сено'},
 {id:'ram',name:'Овечка',food:['grass','hay'],wish:'траву или сено'},
 {id:'horse',name:'Лошадь',food:['hay','carrot','oats'],wish:'сено, морковь или овёс'},
 {id:'rabbit',name:'Кролик',food:['grass','hay','carrot'],wish:'траву, сено или морковь'}
];
const mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.82});
export function farmAnimal(id,options={}){return createFarmAnimal(id,options);}
export const farmPens=[
 {name:'Коровы',x:-9,z:-7.8,color:'#98b773',call:'Му-у-у!',sound:'cow'},
 {name:'Овечки',x:9,z:-7.8,color:'#b9ca82',call:'Бе-е-е!',sound:'ram'},
 {name:'Лошади',x:-9,z:7.8,color:'#a5bc7b',call:'И-го-го!',sound:'horse'},
 {name:'Кролики',x:9,z:7.8,color:'#b8cf91',call:'Хрум-хрум!',sound:'rabbit'}
];
export function buildAnimalShelter(index,parent,{small=false}={}){
 const root=new THREE.Group();parent.add(root);root.name=['Тёплый коровник','Овчарня','Конюшня','Крольчатник'][index];
 const wood=mat(['#a2684b','#b4976c','#886347','#a37d58'][index]),trim=mat('#ead4aa'),straw=mat('#ddbb66'),roof=mat('#486d61');
 const box=(m,x,y,z,w,h,d)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;root.add(o);return o;};
 const w=small?5.4:7.2,h=small?1.8:3.3,d=4.2;
 box(wood,0,.08,0,w,.16,d);box(wood,0,h/2,-d/2,w,h,.14);
 for(const side of [-1,1]){box(wood,side*w/2,h/2,0,.14,h,d);box(trim,side*w/2,h/2,d/2,.20,h,.20);box(wood,side*(w/2-.38),h/2,d/2,.76,h,.14);}
 box(trim,0,h-.12,d/2,w,.24,.22);
 // High pitched roof, with a large open entrance and room for every animal.
 for(const side of [-1,1]){const r=box(roof,side*w/4,h+.54,0,w*.57,.16,d+.5);r.rotation.z=-side*.33;const cap=box(mat('#f2f6ec'),side*w/4,h+.64,0,w*.57,.07,d+.5);cap.rotation.z=r.rotation.z;cap.userData.seasonRole='winterDecor';cap.visible=typeof document==='undefined'||!document.body||document.body.dataset.season==='winter';}
 for(let j=0;j<3;j++){const x=(j-1)*(w/3.5);box(straw,x,.20,-.35,w/3.7,.18,2.1);box(wood,x,.40,-1.45,w/3.5,.55,.09);}
 for(const side of [-1,1]){const window=box(mat('#e8bc69'),side*w/2,h*.65,-.65,.16,.65,.85);box(trim,side*w/2,h*.65,-.65,.19,.05,.89);box(trim,side*w/2,h*.65,-.65,.19,.7,.045);}
 return root;
}
// One shared farm layout for the winter world and the feeding game.
export function buildFarmyard({winter=false,panorama=false}={}){
 const root=new THREE.Group(),actors=[],pens=[],obstacles=[],layout=farmPens.map((p,i)=>({...p,x:panorama?(i-1.5)*18:p.x,z:panorama?0:p.z}));
 root.name='Большая экоферма: четыре семейных загона';
 const wood=mat('#a7784e'),rail=mat('#dfc391'),grass=mat('#a4bd7a'),path=mat('#e2d3ab'),earth=mat('#8d674c'),water=mat('#75b5b3'),roof=mat('#4b7465');
 const box=(m,x,y,z,w,h,d,parent=root)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o;};
 const patch=new THREE.Mesh(new THREE.BoxGeometry(panorama?73:38,.2,panorama?20:34.8),grass);patch.position.set(0,-.12,-.9);patch.receiveShadow=true;root.add(patch);
 if(panorama){box(path,0,.005,4.7,48,.05,1.4);box(path,0,.01,-4.7,48,.04,1.4);}else{box(path,0,.005,-.7,1.9,.05,34);box(path,0,.01,0,37,.04,1.8);}
 function fence(x,z,w,d){
  for(const side of [-1,1]){
   const xx=x+side*w/2;for(let zz=-d/2;zz<=d/2+.01;zz+=d/4)box(wood,xx,.52,z+zz,.12,1.04,.12);
   for(const y of [.35,.76])box(rail,xx,y,z,.09,.09,d);obstacles.push({x:xx,z,w:.14,d});
   const zz=z+side*d/2;for(let xx=-w/2;xx<=w/2+.01;xx+=w/5)box(wood,x+xx,.52,zz,.12,1.04,.12);
   for(const y of [.35,.76])box(rail,x,y,zz,w,.09,.09);obstacles.push({x,z:zz,w,d:.14});
  }
 }
 for(const [i,p] of layout.entries()){
  const pen=new THREE.Group();pen.position.set(p.x,0,p.z);pen.userData.pen=i;root.add(pen);pens.push(pen);
  box(mat(p.color),0,-.005,0,16,.06,13.6,pen);fence(p.x,p.z,16.2,13.8);
  const a=farmAnimals[i];
  for(let j=0;j<3;j++){
   const model=farmAnimal(a.id,{baby:j===2,variant:j}),factor=(j===2?.62:1)*(a.id==='rabbit'?.55:.94);
   model.scale.multiplyScalar(factor);const home=new THREE.Vector3(j===0?-3.8:j===1?3.8:0,.04,j===2?3:1.2);
   model.traverse(o=>{if(o.isMesh)o.userData.dynamic=true;});model.position.copy(home);model.rotation.y=(j===0?-.12:.12);model.userData={...model.userData,pen:i,animalIndex:actors.length};pen.add(model);
   actors.push({root:model,pen:i,index:j,home,baseScale:model.scale.clone(),turn:model.rotation.y});
  }
  // Long manger, drinking trough, shelter, and supplies in each pen.
  box(wood,0,.18,2.7,4.2,.28,.7,pen);box(mat('#e2bf6e'),0,.35,2.7,4,.09,.54,pen);
  const trough=new THREE.Mesh(new THREE.CylinderGeometry(.48,.4,.32,20),wood);trough.position.set(4,.2,1.8);pen.add(trough);const drink=new THREE.Mesh(new THREE.CircleGeometry(.42,20),water);drink.rotation.x=-Math.PI/2;drink.position.set(4,.37,1.8);pen.add(drink);
  const shelter=buildAnimalShelter(i,pen,{small:i===3});shelter.position.set(0,0,-4.5);
  obstacles.push({x:p.x,z:p.z-4.5,w:7.5,d:4.5});
  for(let j=0;j<3;j++){const hay=new THREE.Mesh(new THREE.CylinderGeometry(.36,.36,.7,16),mat('#d2b360'));hay.rotation.z=Math.PI/2;hay.position.set(-4+j*.65,.35,-2.6);pen.add(hay);}
 }
 // Vegetable beds decorate the entrance.
 const bedZ=panorama?8.4:16;
 for(const x of [-2.7,2.7]){box(wood,x,.16,bedZ,2.4,.3,1.3);box(earth,x,.33,bedZ,2.2,.04,1.1);for(let n=0;n<5;n++){const leaf=new THREE.Mesh(new THREE.SphereGeometry(.19,12,8),mat('#54904c'));leaf.scale.y=1.5;leaf.position.set(x-.85+n*.42,.52,bedZ);root.add(leaf);}}
 return {root,actors,pens,obstacles,layout,panorama,update(time){
  for(const a of actors){
   const phase=(time+a.index*11+a.pen*7)%70,entry=new THREE.Vector3((a.index-1)*1.6,.04,-1.8),rest=entry.clone().setZ(-4.8);
   let from=a.home,to=a.home,u=0,sleeping=false;
   if(phase>=18&&phase<23){to=entry;u=(phase-18)/5;}
   else if(phase>=23&&phase<29){from=entry;to=rest;u=(phase-23)/6;}
   else if(phase>=29&&phase<47){from=rest;to=rest;sleeping=true;}
   else if(phase>=47&&phase<53){from=rest;to=entry;u=(phase-47)/6;}
   else if(phase>=53&&phase<60){from=entry;to=a.home;u=(phase-53)/7;}
   a.root.position.lerpVectors(from,to,THREE.MathUtils.smoothstep(u,0,1));
   if(from!==to){const angle=Math.atan2(to.x-from.x,to.z-from.z);a.root.rotation.y+=Math.atan2(Math.sin(angle-a.root.rotation.y),Math.cos(angle-a.root.rotation.y))*.08;}
   animateFarmAnimal(a.root,time+a.index,false);
   if(sleeping){a.root.position.y=-.12;a.root.userData.rig.eyes.forEach(e=>e.scale.y=.12);a.root.userData.rig.head.rotation.x=.22;}
   a.root.userData.resting=sleeping;
  }
 }};
}
export function buildEcoFarm(parent,scale,block){
 const farm=buildFarmyard({winter:true}),root=farm.root,factor=1.7,cx=48.5,cz=14;
 root.position.set(cx,.32,cz);root.scale.set(factor/scale,factor,factor/scale);parent.add(root);
 for(const b of farm.obstacles)block(cx+b.x*factor/scale,cz+b.z*factor/scale,b.w*factor/scale,b.d*factor/scale);
 const sign=document.createElement('canvas');sign.width=512;sign.height=160;const ctx=sign.getContext('2d');ctx.fillStyle='#f8efd5';ctx.fillRect(0,0,512,160);ctx.strokeStyle='#9e7946';ctx.lineWidth=12;ctx.strokeRect(6,6,500,148);ctx.fillStyle='#315f46';ctx.font='bold 62px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('ЭКОФЕРМА',256,83);const label=new THREE.Mesh(new THREE.PlaneGeometry(4.5,1.3),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(sign),side:THREE.DoubleSide}));label.position.set(0,3.5,18);root.add(label);
 for(const x of [-2.5,2.5]){const post=new THREE.Mesh(new THREE.BoxGeometry(.14,3.9,.14),mat('#936044'));post.position.set(x,1.9,18);root.add(post);}
 root.userData.updateFarm=time=>farm.update(time);
 const trail=new THREE.Mesh(new THREE.BoxGeometry(20,.04,2),mat('#d6d5bd'));trail.position.set(39,.29,20.3);parent.add(trail);
 return root;
}

// A close, open-front feeding pen keeps all three faces and drop targets visible.
export function buildFeedingPen(index){
 const root=new THREE.Group(),actors=[],spec=farmAnimals[index],p=farmPens[index];root.name='Семья: '+p.name;
 const wood=mat('#a27b50'),rail=mat('#d6bd8b'),grass=mat('#adc68e');
 const box=(m,x,y,z,w,h,d)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;root.add(o);return o;};
 const shape=new THREE.Shape(),w=10.6,d=5.6,r=.65;shape.moveTo(-w/2+r,-d/2);shape.lineTo(w/2-r,-d/2);shape.quadraticCurveTo(w/2,-d/2,w/2,-d/2+r);shape.lineTo(w/2,d/2-r);shape.quadraticCurveTo(w/2,d/2,w/2-r,d/2);shape.lineTo(-w/2+r,d/2);shape.quadraticCurveTo(-w/2,d/2,-w/2,d/2-r);shape.lineTo(-w/2,-d/2+r);shape.quadraticCurveTo(-w/2,-d/2,-w/2+r,-d/2);
 const floor=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:.15,bevelEnabled:true,bevelSize:.10,bevelThickness:.08,bevelSegments:3}),grass);floor.rotation.x=-Math.PI/2;floor.position.y=-.12;floor.receiveShadow=true;root.add(floor);
 for(let x=-5;x<=5;x+=1.25)box(wood,x,.58,-2.25,.12,1.16,.13);for(const y of [.36,.81])box(rail,0,y,-2.25,10,.11,.10);
 for(const side of [-1,1]){for(const z of [-2.25,-.8,.65])box(wood,side*5,.45,z,.12,.9,.13);for(const y of [.28,.65])box(rail,side*5,y,-.8,.09,.09,2.9);}
 for(let n=0;n<3;n++){const hay=new THREE.Mesh(new THREE.CylinderGeometry(.28,.28,.8,20),mat('#d4b264'));hay.rotation.z=Math.PI/2;hay.position.set(-4.3+n*.32,.28,-1.62);root.add(hay);}
 const water=new THREE.Mesh(new THREE.CylinderGeometry(.44,.35,.23,28),mat('#ac7753'));water.position.set(4.2,.12,-1);root.add(water);const surface=new THREE.Mesh(new THREE.CircleGeometry(.38,28),mat('#8ec8c1'));surface.rotation.x=-Math.PI/2;surface.position.set(4.2,.245,-1);root.add(surface);
 const shelter=buildAnimalShelter(index,root,{small:index===3});shelter.position.set(0,0,-5);
 const spots=[[-2.8,.1],[2.8,.1],[0,.60]];
 for(let j=0;j<3;j++){const model=farmAnimal(spec.id,{baby:j===2,variant:j}),factor=(j===2?.66:1)*(spec.id==='rabbit'?.55:spec.id==='ram'?1.08:1);model.scale.multiplyScalar(factor);const home=new THREE.Vector3(spots[j][0],.04,spots[j][1]);model.traverse(o=>{if(o.isMesh)o.userData.dynamic=true;});model.position.copy(home);model.rotation.y=j===0?.12:j===1?-.12:0;const id=index*3+j;model.userData={...model.userData,pen:index,animalIndex:id};root.add(model);actors.push({root:model,pen:index,index:j,home,baseScale:model.scale.clone(),turn:model.rotation.y,id});}
 return {root,actors};
}
