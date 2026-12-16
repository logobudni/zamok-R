import * as THREE from './vendor/three.module.js';
let woodMap;
function grain(){if(woodMap)return woodMap;const c=document.createElement('canvas');c.width=256;c.height=1024;const x=c.getContext('2d');x.fillStyle='#65381d';x.fillRect(0,0,256,1024);if(x.beginPath){for(let plank=0;plank<4;plank++){x.fillStyle=['#65351c','#754324','#5c301c','#7c4926'][plank];x.fillRect(plank*64+1,0,62,1024);for(let n=0;n<12;n++){const q=plank*64+n*5;x.strokeStyle=n%2?'#965e31':'#472718';x.lineWidth=n%3?.7:1.5;x.beginPath();x.moveTo(q,0);x.bezierCurveTo(q+Math.sin(n)*8,240,q-Math.cos(n)*7,650,q+2,1024);x.stroke()}}}woodMap=new THREE.CanvasTexture(c);woodMap.colorSpace=THREE.SRGBColorSpace;woodMap.wrapS=woodMap.wrapT=THREE.RepeatWrapping;woodMap.repeat.set(1,.22);woodMap.anisotropy=8;return woodMap}
const bronze=new THREE.MeshStandardMaterial({color:'#e4b551',metalness:.78,roughness:.27}),iron=new THREE.MeshStandardMaterial({color:'#292c30',metalness:.7,roughness:.45});let oak;
export function sculptDoorLeaf(parent,width,height,side,hingeX,scale,shapeFactory,upper=false){
 oak??=new THREE.MeshStandardMaterial({color:'#fff',map:grain(),roughness:.58});const centre=-side*width/4,half=width/2;
 const add=(g,m,x=0,y=0,z=0)=>{const a=new THREE.Mesh(g,m);a.position.set(x,y,z);parent.add(a);a.castShadow=a.receiveShadow=true;return a};
 const slab=(inset,bottom,h,depth,m,z)=>{const g=new THREE.ExtrudeGeometry(shapeFactory(width,h,side,hingeX,inset,bottom),{depth,bevelEnabled:true,bevelThickness:.008,bevelSize:.008,bevelSegments:2,curveSegments:24});g.translate(0,0,-depth/2);return add(g,m,0,0,z)};
 slab(.025,0,height,.15,oak,0);
 const coloured=new THREE.MeshStandardMaterial({color:upper?'#781e43':'#075c50',roughness:.65});
 for(const face of [-1,1]){
  slab(.11,.23,height-.05,.022,bronze,face*.092);slab(.145,.28,height-.10,.018,coloured,face*.113);
  for(const y of [.65,2.52,3.55]){
   const strap=add(new THREE.BoxGeometry(half-.14,.065,.035),iron,centre,y,face*.15);
   for(const dx of [-half*.34,0,half*.34]){const stud=add(new THREE.SphereGeometry(.028,10,7),bronze,centre+dx,y,face*.178);stud.scale.x=1/scale;}
  }
  // Raised quatrefoil carving and thin lattice inlay, readable from across the corridor.
  const petal=[];for(let i=0;i<=64;i++){const a=i*Math.PI/32,r=.29+.085*Math.cos(a*4);petal.push(new THREE.Vector3(Math.cos(a)*r,Math.sin(a)*r,0))}const carving=add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(petal),64,.018,5,false),bronze,centre,3.08,face*.17);carving.scale.x=1/scale;
  const handleX=centre-side*.13;const plate=add(new THREE.SphereGeometry(.15,14,9),iron,handleX,1.83,face*.19);plate.scale.set(.7/scale,1.35,.16);
  const handle=add(new THREE.TorusGeometry(.16,.026,6,24),bronze,handleX,1.71,face*.24);handle.scale.x=1/scale;
  const boss=add(new THREE.SphereGeometry(.065,12,8),bronze,handleX,1.88,face*.24);boss.scale.x=1/scale;
  for(const y of [.26,height-1.2]){for(const t of [-1,1]){const tip=add(new THREE.SphereGeometry(.045,10,7),bronze,centre+t*(half/2-.075),y,face*.15);tip.scale.x=1/scale}}
 }
 parent.userData.medievalDoor=true;
}
function glowTexture(){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');if(x.createRadialGradient){const g=x.createRadialGradient(32,32,1,32,32,31);g.addColorStop(0,'rgba(255,195,90,.8)');g.addColorStop(.35,'rgba(255,149,43,.23)');g.addColorStop(1,'rgba(255,142,40,0)');x.fillStyle=g}else x.fillStyle='#e6ac50';x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)}
export function createLanternAtmosphere(environment,scale,floorHeight){
 const root=new THREE.Group();root.name='Medieval lantern light';root.scale.set(1/scale,1,1/scale);environment.add(root);
 const brass=bronze,frame=iron,glass=new THREE.MeshStandardMaterial({color:'#ffba5d',emissive:'#ff8d29',emissiveIntensity:.75,transparent:true,opacity:.22,depthWrite:false,roughness:.2}),flame=new THREE.MeshBasicMaterial({color:'#ffe5a0'}),haloMap=glowTexture();
 const sources=[],glassParts=[],poolParts=[],poolMaterial=new THREE.MeshBasicMaterial({map:haloMap,color:'#ffc06a',transparent:true,opacity:.15,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-5,blending:THREE.AdditiveBlending});
 const add=(g,m,x,y,z,p=root)=>{const a=new THREE.Mesh(g,m);a.position.set(x,y,z);a.castShadow=false;return p.add(a),a};
 function lantern(x,z,floor,y=6.7,hanging=true){
  const g=new THREE.Group();g.position.set(x*scale,floor*floorHeight+y,z*scale);g.userData.lantern=true;root.add(g);
  const ring=(r,y)=>{const m=add(new THREE.TorusGeometry(r,.035,5,8),brass,0,y,0,g);m.rotation.x=-Math.PI/2};
  glassParts.push(add(new THREE.CylinderGeometry(.36,.36,.83,8),glass,0,0,0,g));ring(.4,-.44);ring(.4,.44);
  for(let i=0;i<8;i++){const a=i*Math.PI/4;add(new THREE.CylinderGeometry(.024,.024,.92,6),frame,Math.cos(a)*.37,0,Math.sin(a)*.37,g)}
  add(new THREE.ConeGeometry(.51,.43,8),frame,0,.68,0,g);add(new THREE.ConeGeometry(.4,.24,8),brass,0,-.57,0,g).rotation.z=Math.PI;
  add(new THREE.CylinderGeometry(.08,.08,.42,10),brass,0,-.2,0,g);const ember=add(new THREE.SphereGeometry(.12,12,8),flame,0,.12,0,g);ember.scale.set(.7,1.6,.7);ember.userData.dynamic=true;
  const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:haloMap,color:'#ffbc65',transparent:true,opacity:.65,depthWrite:false,blending:THREE.AdditiveBlending}));halo.scale.set(1.7,1.7,1);g.add(halo);
  if(!hanging){const sign=Math.sign(x)||1;const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(sign*.65,.5,0),new THREE.Vector3(sign*.4,.92,0),new THREE.Vector3(0,.92,0)]);add(new THREE.TubeGeometry(curve,16,.035,5,false),frame,0,0,0,g)}if(hanging){const top=(floor?8.7:9.2)-y;add(new THREE.CylinderGeometry(.018,.018,Math.max(.15,top-.9),6),frame,0,.9+(top-.9)/2,0,g);add(new THREE.SphereGeometry(.18,10,6),brass,0,top,0,g).scale.set(1,.3,1)}
  const pool=add(new THREE.PlaneGeometry(7.5,7.5),poolMaterial,x*scale,floor*floorHeight+.65,z*scale);pool.rotation.x=-Math.PI/2;poolParts.push(pool);
  sources.push({x:x*scale,z:z*scale,floor,y:floor*floorHeight+y-.1,ember,halo});
 }
 for(const floor of [0,1]){
  for(const z of [-9,-3,1])lantern(0,z,floor,6.65,true);for(const x of [-3.65,3.65])lantern(x,-5,floor,3.65,false);
  for(const x of [-8,8])for(const z of [-8.5,-1.5])lantern(x,z,floor,6.6,true);
  lantern(-15,-8.7,floor,6.65,true);lantern(-15,.7,floor,6.65,true);
 }
 lantern(0,-17.5,0,6.65,true);lantern(0,-23,0,6.65,true);for(const x of [-2.4,2.4])lantern(x,3.1,0,3.4,false);
 // Transparent panes and pools share instanced draws rather than one draw per lantern.
 root.updateMatrixWorld(true);const inverse=new THREE.Matrix4().copy(root.matrixWorld).invert();
 for(const parts of [glassParts,poolParts]){const inst=new THREE.InstancedMesh(parts[0].geometry,parts[0].material,parts.length);for(let i=0;i<parts.length;i++){inst.setMatrixAt(i,new THREE.Matrix4().multiplyMatrices(inverse,parts[i].matrixWorld));parts[i].removeFromParent()}inst.instanceMatrix.needsUpdate=true;inst.computeBoundingSphere();inst.castShadow=false;root.add(inst)}
 const lights=Array.from({length:4},()=>{const l=new THREE.PointLight('#ffb45c',70,18,2);l.castShadow=false;root.add(l);return l});
 return {root,update(time,pos,floor,inside){const x=pos.x*scale,z=pos.z*scale;const nearest=sources.filter(s=>s.floor===floor).sort((a,b)=>(a.x-x)**2+(a.z-z)**2-(b.x-x)**2-(b.z-z)**2).slice(0,4);for(let i=0;i<lights.length;i++){const s=nearest[i],l=lights[i];l.visible=!!s&&(inside||Math.hypot(s.x-x,s.z-z)<18);if(!s)continue;l.position.set(s.x,s.y,s.z);l.intensity=76*(1+Math.sin(time*2.7+i*1.6)*.035);s.ember.scale.y=1.6+Math.sin(time*3.1+i)*.1;}},count:sources.length};
}
