import {addRoyalPaintings} from './royal-paintings.js?v=gallery-2';
import {addCraftedChair} from './furniture-models.js?v=craft-1';
import * as THREE from './vendor/three.module.js';
import {addWovenRug} from './rug-art.js?v=woven-1';

const sharedMaterials=new Map(),sharedCube=new THREE.BoxGeometry(1,1,1),sharedSphere=new THREE.SphereGeometry(1,16,12);

// Room plans use real metres; their furniture is never scattered by room scaling.
function roomKit(parent,scale,block,cx,cz){
 const root=new THREE.Group();root.position.set(cx,0,cz);root.scale.set(1/scale,1,1/scale);parent.add(root);
 const mats=sharedMaterials,M=(c,extra={})=>{const key=c+JSON.stringify({...extra,map:extra.map?.uuid});if(!mats.has(key))mats.set(key,new THREE.MeshStandardMaterial({color:c,roughness:.72,dithering:true,...extra}));return mats.get(key)};
 const wood=M('#63371f'),dark=M('#352e35'),gold=M('#e3b149',{metalness:.55,roughness:.35}),cream=M('#eddfc7'),teal=M('#08725c'),velvet=M('#932850',{roughness:.96}),paper=M('#eadcc4');
 const cube=sharedCube,sphere=sharedSphere;
 function mesh(geo,mat,x,y,z,p=root){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m}
 function box(mat,x,y,z,w,h,d,p=root){const m=mesh(cube,mat,x,y,z,p);m.scale.set(w,h,d);return m}
 function ball(mat,x,y,z,r,s=[1,1,1],p=root){const m=mesh(sphere,mat,x,y,z,p);m.scale.set(r*s[0],r*s[1],r*s[2]);return m}
 function cyl(mat,x,y,z,r,h,p=root){return mesh(new THREE.CylinderGeometry(r,r,h,24),mat,x,y,z,p)}
 function tube(points,r,mat=gold,p=root){return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(v=>new THREE.Vector3(...v))),20,r,6,false),mat,0,0,0,p)}
 function solid(x,z,w,d){block(cx+x/scale,cz+z/scale,w/scale,d/scale)}
 function group(x,z,rot=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rot;root.add(g);return g}
 function obstacle(x,z,w,d,rot=0){solid(x,z,Math.abs(Math.cos(rot))*w+Math.abs(Math.sin(rot))*d,Math.abs(Math.sin(rot))*w+Math.abs(Math.cos(rot))*d)}
 let seed=873;function random(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
 const bookColors=['#214c84','#a82750','#a77b32','#6545a0','#16704e','#b57832'].map(c=>M(c));
 function book(x,y,z,w,h,mat,p=root){box(mat,x,y+h/2,z,w,h,.3,p);box(paper,x,y+h/2,z-.015,w-.035,h-.055,.24,p);box(mat,x,y+h/2,z+.148,w,h,.03,p);for(const dy of [.09,h-.09])box(gold,x,y+dy,z+.168,w*.7,.012,.008,p)}
 function bookcase(x,z,w=5,rot=0,kind='books'){
  const g=group(x,z,rot);g.userData.fixture='bookcase';root.userData.shelfPoints??=[];root.userData.shelfPoints.push({x:cx+(x+Math.sin(rot)*1.6)/scale,z:cz+(z+Math.cos(rot)*1.6)/scale});root.userData.bookcases=(root.userData.bookcases||0)+1;obstacle(x,z,w+.2,.94,rot);
  box(dark,0,2.7,-.12,w,4.35,.6,g);box(teal,0,2.75,.2,w-.24,3.8,.035,g);
  for(const dx of [-w/2,w/2]){box(wood,dx,2.7,.1,.18,4.45,.9,g);cyl(gold,dx,2.7,.59,.035,3.9,g)}
  for(const y of [.57,1.42,2.28,3.14,4.0,4.82]){box(wood,0,y,.1,w+.23,.13,.95,g);box(gold,0,y+.045,.59,w+.15,.025,.02,g)}
  tube([[-w/2-.15,4.84,.12],[-w*.3,4.98,.12],[0,5.12,.12],[w*.3,4.98,.12],[w/2+.15,4.84,.12]],.07,gold,g);
  for(let row=0;row<5;row++){
   let cursor=-w/2+.18;const y=.66+row*.85;
   while(cursor<w/2-.23){const bw=.15+random()*.13,bh=.45+random()*.21;
    if(kind==='toys'&&random()>.58){ball(bookColors[Math.floor(random()*6)],cursor+.18,y+.21,.35,.17,[1,1,1],g);cursor+=.48}
    else {book(cursor+bw/2,y,.39,bw,bh,bookColors[Math.floor(random()*6)],g);cursor+=bw+.035}
   }
  }
  return g;
 }
 function cabinet(x,z,w=4,rot=0,tall=false){
  const g=group(x,z,rot),h=tall?3.9:1.55;obstacle(x,z,w,.95,rot);
  box(dark,0,.53+h/2,0,w,h,.85,g);for(const dx of [-w/4,w/4]){box(wood,dx,.6+h/2,.45,w/2-.1,h-.18,.06,g);box(teal,dx,.6+h/2,.49,w/2-.28,h-.45,.025,g);ball(gold,dx+(dx<0?1:-1)*w*.15,.6+h/2,.54,.055,[1,1,.6],g)}
  box(wood,0,.59+h,0,w+.2,.16,1.05,g);box(gold,0,.67+h,.51,w+.12,.025,.025,g);for(const dx of [-w/2+.2,w/2-.2])for(const dz of [-.3,.3])ball(gold,dx,.58,dz,.1,[1,1.2,1],g);
  return {g,y:.7+h};
 }
 function table(x,z,w=4,d=2.2,y=1.6){const g=group(x,z);solid(x,z,w,d);box(wood,0,y,0,w,.2,d,g);box(gold,0,y-.11,0,w+.04,.035,d+.04,g);for(const dx of [-w/2+.23,w/2-.23])for(const dz of [-d/2+.23,d/2-.23]){cyl(dark,dx,(y+.5)/2,dz,.095,y-.5,g);ball(gold,dx,.59,dz,.11,[1,.6,1],g)}return g}
 function seat(x,z,rotation=0,w=1.2){const g=group(x,z,rotation);g.userData.fixture='seat';obstacle(x,z,w,1.15,rotation);addCraftedChair(g,{width:w,seatY:1.02,backHeight:1.25,arms:true,wood,gold,fabric:velvet});return g;}
 function rug(x,z,w,d,color='#294e53'){return addWovenRug(root,color==='#694456'?'burgundy':'sapphire',x,z,w,d,.565)}
 function plant(x,z){solid(x,z,.85,.85);cyl(cream,x,.78,z,.38,.55);for(let i=0;i<7;i++){const a=i*2.4;const leaf=ball(M('#547164'),x+Math.sin(a)*.24,1.3+i*.06,z+Math.cos(a)*.24,.39,[.45,1.1,.6]);leaf.rotation.z=Math.sin(a)*.45}}
 function lamp(x,y,z,p=root){cyl(gold,x,y+.08,z,.19,.12,p);cyl(gold,x,y+.45,z,.04,.7,p);const shade=mesh(new THREE.CylinderGeometry(.28,.43,.38,24),M('#d9b879',{emissive:'#ab6a35',emissiveIntensity:.3}),x,y+.8,z,p);return shade}
 function stack(x,y,z,p=root){for(let i=0;i<3;i++){box(bookColors[i],x,y+i*.095,z,.6,.075,.4,p);box(paper,x,y+i*.095,z+.205,.54,.045,.01,p)}}
 function bowl(x,y,z,p=root){ball(cream,x,y+.08,z,.24,[1,.5,1],p);ball(M('#a96947'),x,y+.15,z,.19,[1,.2,1],p)}
 return {root,box,ball,cyl,tube,M,wood,dark,gold,cream,teal,paper,bookcase,cabinet,table,seat,rug,plant,lamp,stack,bowl,solid,group,book};
}

export function buildLibrary(parent,scale,block){
 const k=roomKit(parent,scale,block,-8,-1.5),{root,box,ball,cyl,tube,M,wood,dark,gold,cream,teal,paper,bookcase,cabinet,table,seat,rug,plant,lamp,stack,solid,group,book}=k;
 root.name='Royal library';
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512;const c=canvas.getContext('2d');
 if(c?.beginPath){
  c.fillStyle='#47362d';c.fillRect(0,0,512,512);
  for(let col=0;col<16;col++)for(let row=-1;row<5;row++){
   const x=col*32,y=row*128+(col%2)*64;c.fillStyle=['#7b5b43','#87674c','#937354','#806147'][(col*7+row+8)%4];c.fillRect(x+1,y+1,30,126);
   c.strokeStyle='rgba(40,24,17,.14)';c.lineWidth=.6;for(let grain=0;grain<5;grain++){c.beginPath();c.moveTo(x+4+grain*5,y+4);c.bezierCurveTo(x+8+grain*4,y+40,x+3+grain*5,y+90,x+4+grain*5,y+122);c.stroke()}
  }
 }
 const floorMap=new THREE.CanvasTexture(canvas);floorMap.colorSpace=THREE.SRGBColorSpace;floorMap.wrapS=floorMap.wrapT=THREE.RepeatWrapping;floorMap.repeat.set(2,2);floorMap.anisotropy=8;
 const floor=box(M('#ffffff',{map:floorMap,roughness:.7}),0,.485,0,22.7,.015,19.65);floor.castShadow=false;
 // Seven broad, full-height bookcases line the perimeter, around the three doors.
 bookcase(-6.8,-9.3,6.3);bookcase(6.8,-9.3,6.3);
 bookcase(-10.85,-6.45,4.7,Math.PI/2);
 bookcase(10.85,-6.1,4.9,-Math.PI/2);bookcase(10.85,6.1,4.9,-Math.PI/2);
 bookcase(-5.8,-5.9,3.3);bookcase(5.8,-5.9,3.3);
 bookcase(-5.4,9.1,5.4,Math.PI).scale.y=.36;bookcase(5.4,9.1,5.4,Math.PI).scale.y=.36;
 // The central shared reading table and four chairs form one deliberate set.
 rug(1,-.4,8.3,6.8);const desk=table(1,-.4,5.5,2.45);
 for(const x of [-.5,2.5]){seat(x,-2.16,0);seat(x,1.36,Math.PI)}
 stack(-.7,1.735,-.4);stack(2.6,1.735,-.7);lamp(1,1.68,-.4);
 box(paper,.5,1.72,.1,.85,.035,.6);box(paper,1.4,1.72,.1,.85,.035,.6);
 // A book display and reading lamp replace the former fireplace.
 const display=cabinet(-10.6,6.2,3.8,Math.PI/2);stack(0,display.y,0,display.g);lamp(1.0,display.y,0,display.g);
 addRoyalPaintings(root,[{name:'royal-garden',side:-1,x:-10.98,y:4.95,z:6.2,width:2.7}]);
 rug(-6.5,6.4,6.4,5.5,'#694456');seat(-7.3,4.6,Math.atan2(1.7,1.65),1.55);seat(-7.3,7.9,Math.atan2(1.7,-1.65),1.55);
 const tea=table(-5.6,6.25,1.5,1.5,1.1);cyl(cream,-5.6,1.33,6.25,.2,.26);cyl(M('#6b3924'),-5.6,1.455,6.25,.17,.005);const handle=new THREE.Mesh(new THREE.TorusGeometry(.11,.025,6,20),cream);handle.position.set(-5.35,1.33,6.25);root.add(handle);cyl(gold,-5.12,1.21,6.25,.14,.02);
 // Catalogue cabinet, book trolley and a ladder parked clear of the aisles.
 const catalogue=cabinet(7,5.5,3.9,-Math.PI/2);stack(0,catalogue.y,0,catalogue.g);lamp(1.2,catalogue.y,0,catalogue.g);
 const cart=group(8.8,-7.2);solid(8.8,-7.2,1.7,.9);for(const y of [.8,1.5]){box(wood,0,y,0,1.65,.1,.85,cart);stack(0,y+.1,0,cart)}for(const dx of [-.65,.65]){tube([[dx,.65,-.3],[dx,1.8,-.3],[dx,1.8,.3],[dx,.65,.3]],.035,gold,cart);for(const dz of [-.3,.3])ball(dark,dx,.6,dz,.1,[1,1,.6],cart)}
 for(const x of [3.7,4.7])tube([[x,.55,-8.2],[x,4.8,-9.0]],.045,gold);for(let y=.8;y<4.6;y+=.4)tube([[3.7,y,-8.2-(y-.55)*.19],[4.7,y,-8.2-(y-.55)*.19]],.04,wood);
 solid(4.2,-8.6,1.3,1.3);plant(-8.8,8.2);plant(8.7,8.2);
 // A compact curved chandelier leaves the camera's view of the shelves clear.
 tube([[0,9.12,-.6],[0,6.1,-.6]],.035,gold);ball(gold,0,6.12,-.6,.15);
 for(let i=0;i<6;i++){
  const a=i*Math.PI/3,dx=Math.sin(a),dz=Math.cos(a);tube([[0,6.1,-.6],[dx*.7,5.75,-.6+dz*.7],[dx*1.25,5.85,-.6+dz*1.25],[dx*1.4,6.07,-.6+dz*1.4]],.04,gold);
  cyl(gold,dx*1.4,6.1,-.6+dz*1.4,.13,.06);cyl(cream,dx*1.4,6.28,-.6+dz*1.4,.055,.32);ball(M('#ffda94',{emissive:'#ffbc63',emissiveIntensity:1.6}),dx*1.4,6.53,-.6+dz*1.4,.065,[.6,1.6,.6]);
 }
 return root;
}

export function addRoomDetails(parent,scale,block,type,cx,cz){
 const k=roomKit(parent,scale,block,cx,cz),{root,box,ball,M,gold,cream,teal,bookcase,cabinet,table,seat,rug,plant,lamp,stack,bowl}=k;
 root.name=type+' perimeter furnishings';
 if(type==='kitchen'){
  cabinet(-9.8,-5.4,3.2,Math.PI/2,true);cabinet(-9.8,5.8,3.2,Math.PI/2,true);
  const counter=cabinet(7,8.65,5.8,Math.PI);for(const x of [-2.5,-1,1,2.5])bowl(x,counter.y,0,counter.g);plant(9.8,7.7);
 }else if(type==='dining'){
  const buffet=cabinet(0,8.7,7.8,Math.PI);for(const x of [-2.4,0,2.4])bowl(x,buffet.y,0,buffet.g);lamp(-3,buffet.y,0,buffet.g);lamp(3,buffet.y,0,buffet.g);
  for(const x of [-9.7,9.7]){const cabinetSide=cabinet(x,5.6,3.7,x<0?Math.PI/2:-Math.PI/2,true);plant(x,-7.7)}
 }else if(type==='bedroom'){
  cabinet(9.8,-5.8,4.8,-Math.PI/2,true);cabinet(9.8,5.8,3.8,-Math.PI/2,true);
  rug(0,6.5,5.6,3.5,'#344e6a');seat(-1.2,6.7,Math.PI,2.3);const chest=cabinet(4.4,7.8,3,Math.PI);stack(0,chest.y,0,chest.g);plant(-9.8,7.7);
 }else if(type==='nursery'){
  bookcase(-9.8,5.7,4.5,Math.PI/2,'toys');const toyBox=cabinet(5.8,8.6,4.3,Math.PI);for(let i=0;i<5;i++)ball(M(['#a55769','#6b9b99','#d0ae68'][i%3]),(i-2)*.6,toyBox.y+.2,0,.2,[1,1,1],toyBox.g);
  rug(5.7,4.8,4.5,3.2,'#b97b7e');table(5.7,4.8,2,1.3,1.1);seat(5.7,3.5,0,.85);plant(9.7,-7.7);
 }else if(type==='music'){
  bookcase(-9.8,-6.5,4.5,Math.PI/2);const records=cabinet(9.8,6,4.5,-Math.PI/2);stack(0,records.y,0,records.g);
  rug(0,6.2,7,5,'#466159');seat(0,7.3,Math.PI,3.5);table(0,5.3,2.4,1.2,1.1);lamp(-.7,1.25,5.3);plant(-8.8,8.1);plant(8.8,8.1);
 }else if(type==='observatory'){
  bookcase(-9.8,6,4.8,Math.PI/2);const charts=cabinet(9.8,5.8,4.8,-Math.PI/2);stack(0,charts.y,0,charts.g);lamp(1.3,charts.y,0,charts.g);plant(-9.3,-7.7);
 }else if(type==='bath'){
  const towels=cabinet(-9.8,5.8,4,Math.PI/2,true);const linen=cabinet(5.5,8.6,4.2,Math.PI);for(let i=0;i<4;i++)box(M(i%2?'#aec9cb':'#eee5d3'),0,linen.y+i*.1,0,1.5,.09,.7,linen.g);plant(-8.8,-7.7);plant(9.4,7.7);
 }
 return root;
}
