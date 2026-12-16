import * as THREE from './vendor/three.module.js';
const material=(color,extra={})=>new THREE.MeshStandardMaterial({color,roughness:.65,...extra});
const gold=material('#e9b64d',{metalness:.65,roughness:.25}),cream=material('#f5e3bc'),bark=material('#75482c'),endGrain=material('#c89c62');
for(const m of [gold,cream,bark,endGrain])m.userData.sharedSeasonal=true;
function mesh(g,m,p,x=0,y=0,z=0){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o;}
function box(m,p,x,y,z,w,h,d){return mesh(new THREE.BoxGeometry(w,h,d),m,p,x,y,z);}
export const BAUBLE_COLORS=['#e56b85','#56bdaa','#6bafe3','#bd83d5','#e6bb55'];
export function buildDecoratingFir(parent){
 const tree=new THREE.Group();tree.name='Evergreen with needle sprays and warm fairy lights';parent.add(tree);const branches=[];
 mesh(new THREE.CylinderGeometry(.045,.23,5.15,24),bark,tree,0,2.77,0);
 const needles=[material('#15543b',{roughness:.88}),material('#28734b',{roughness:.82}),material('#42895a',{roughness:.8})],transforms=[[],[],[]],dummy=new THREE.Object3D(),up=new THREE.Vector3(0,1,0);
 const twigMaterial=material('#315b37',{roughness:.95});
 for(let tier=0;tier<10;tier++){
  const y=1.10+tier*.43,radius=1.66*(1-tier*.087),count=14-Math.floor(tier*.65);
  for(let branch=0;branch<count;branch++){
   const angle=branch/count*Math.PI*2+tier*.61,radial=new THREE.Vector3(Math.cos(angle),0,Math.sin(angle)),tangent=new THREE.Vector3(-Math.sin(angle),0,Math.cos(angle));
   const length=radius*(.94+.06*Math.sin(branch*2.7+tier));
   const points=[new THREE.Vector3(0,y+.06,0),radial.clone().multiplyScalar(length*.5).setY(y+.13),radial.clone().multiplyScalar(length).setY(y+.03)];
   mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),8,.025,5,false),twigMaterial,tree);
   for(let segment=0;segment<10;segment++){
    const t=.14+segment*.085,centre=radial.clone().multiplyScalar(length*t).setY(y+.13*Math.sin(t*Math.PI));
    for(const side of [-1,1])for(let fan=0;fan<4;fan++){
     const spread=(1-t)*.26+.04,offset=tangent.clone().multiplyScalar(side*spread*fan/4),position=centre.clone().add(offset);
     position.y+=.035*fan;
     const direction=radial.clone().multiplyScalar(.35+fan*.13).addScaledVector(tangent,side*(.8-fan*.13));direction.y=.15+fan*.08;direction.normalize();
     dummy.position.copy(position);dummy.quaternion.setFromUnitVectors(up,direction);dummy.scale.set(.75+(fan%2)*.22,.72+(1-t)*.75,.65);dummy.updateMatrix();transforms[(branch+segment+fan+tier)%3].push(dummy.matrix.clone());
    }
   }
  }
 }
 const needleGeometry=new THREE.ConeGeometry(.055,.4,5,1);needleGeometry.translate(0,.15,0);
 transforms.forEach((list,k)=>{const canopy=new THREE.InstancedMesh(needleGeometry,needles[k],list.length);list.forEach((matrix,i)=>canopy.setMatrixAt(i,matrix));canopy.computeBoundingSphere();tree.add(canopy);branches.push(canopy);});
 // A broad fallback makes the spaces between fine needles usable too.
 const pickMaterial=new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,colorWrite:false,side:THREE.DoubleSide});
 const pickEnvelope=mesh(new THREE.ConeGeometry(2.15,5.2,48,1,true),pickMaterial,tree,0,3.55,0);tree.userData.pickEnvelope=pickEnvelope;
 const garland=[];for(let i=0;i<=180;i++){const t=i/180,y=1.35+t*3.65,r=1.73*(1-(y-1.05)/4.8),a=t*Math.PI*6;garland.push(new THREE.Vector3(Math.cos(a)*r,y,Math.sin(a)*r));}
 mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(garland),180,.012,5,false),gold,tree);
 const bulbMaterial=material('#ffe0a0',{emissive:'#ffbc54',emissiveIntensity:2.1,roughness:.28}),bulbGeometry=new THREE.SphereGeometry(.035,8,6);
 for(let i=0;i<garland.length;i+=4){const point=garland[i];mesh(bulbGeometry,bulbMaterial,tree,point.x,point.y,point.z);}
 const star=new THREE.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,r=i%2?.13:.31;i?star.lineTo(Math.cos(a)*r,Math.sin(a)*r):star.moveTo(Math.cos(a)*r,Math.sin(a)*r);}star.closePath();
 mesh(new THREE.ExtrudeGeometry(star,{depth:.07,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:3}),gold,tree,0,5.53,-.035);
 const skirt=mesh(new THREE.CylinderGeometry(1.24,1.32,.11,64),material('#9c2047'),tree,0,.18,0);mesh(new THREE.TorusGeometry(1.27,.025,6,64),gold,tree,0,.24,0).rotation.x=Math.PI/2;
 // Measure the actual needles, twigs and lights in horizontal bands. Hanging
 // ornaments outside these bands keeps the entire sphere clear at every yaw.
 const bandSize=.05,outline=new Map(),vertex=new THREE.Vector3(),instance=new THREE.Matrix4();
 tree.updateMatrixWorld(true);
 tree.traverse(object=>{
  if(!object.isMesh||object===pickEnvelope||!object.geometry)return;
  const positions=object.geometry.attributes.position;
  const reserve=(matrix,start=0,end=positions.count,index=null)=>{
   let low=Infinity,high=-Infinity,radius=0;
   for(let i=start;i<end;i++){
    vertex.fromBufferAttribute(positions,index?index.getX(i):i).applyMatrix4(matrix);
    low=Math.min(low,vertex.y);high=Math.max(high,vertex.y);radius=Math.max(radius,Math.hypot(vertex.x,vertex.z));
   }
   for(let band=Math.floor(low/bandSize);band<=Math.ceil(high/bandSize);band++)outline.set(band,Math.max(outline.get(band)||0,radius));
  };
  if(object.isInstancedMesh){for(let i=0;i<object.count;i++){object.getMatrixAt(i,instance);reserve(instance);}}
  else {const index=object.geometry.index,count=index?index.count:positions.count;for(let i=0;i<count;i+=3)reserve(object.matrix,i,i+3,index);}
 });
 function radiusAt(y,halfHeight=0){
  let radius=0;
  for(let band=Math.floor((y-halfHeight)/bandSize);band<=Math.ceil((y+halfHeight)/bandSize);band++)radius=Math.max(radius,outline.get(band)||0);
  return radius;
 }
 return {root:tree,branches,hangingPoint(anchor){
  const angle=Math.atan2(anchor.x,anchor.z),y=anchor.y-.46;
  const radius=radiusAt(y,.29)+.30,attachmentRadius=radiusAt(anchor.y);
  return {x:Math.sin(angle)*radius,y,z:Math.cos(angle)*radius,
   ax:Math.sin(angle)*attachmentRadius,ay:anchor.y,az:Math.cos(angle)*attachmentRadius};
 }};
}
export function buildBauble(parent,word,index,texture){
 const root=new THREE.Group(),radius=.255;parent.add(root);const colors=BAUBLE_COLORS;
 mesh(new THREE.SphereGeometry(radius,28,20),new THREE.MeshPhysicalMaterial({color:colors[index%colors.length],metalness:.08,roughness:.26,clearcoat:.8}),root);
 // A curved print follows the glass surface. Every vertex sits outside the ball.
 const printRadius=radius+.0008,capAngle=.88,print=new THREE.SphereGeometry(printRadius,40,24,0,Math.PI*2,0,capAngle);
 print.rotateX(Math.PI/2);
 const position=print.attributes.position,uv=print.attributes.uv,extent=printRadius*Math.sin(capAngle);
 for(let i=0;i<position.count;i++)uv.setXY(i,.5+position.getX(i)/(2*extent),.5+position.getY(i)/(2*extent));
 uv.needsUpdate=true;
 mesh(print,new THREE.MeshPhysicalMaterial({map:texture,color:'#ffffff',roughness:.26,metalness:.08,clearcoat:.8,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),root);
 const reverse=print.clone();reverse.rotateY(Math.PI);mesh(reverse,new THREE.MeshPhysicalMaterial({map:texture,color:'#ffffff',roughness:.26,metalness:.08,clearcoat:.8,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),root);
 const enamel=material(colors[index%colors.length],{metalness:.35,roughness:.25});mesh(new THREE.CylinderGeometry(.075,.085,.075,20),enamel,root,0,radius+.025,0);mesh(new THREE.TorusGeometry(.079,.008,5,24),gold,root,0,radius+.055,0).rotation.x=Math.PI/2;
 mesh(new THREE.SphereGeometry(.035,10,8),enamel,root,0,-radius-.012,0);
 mesh(new THREE.TorusGeometry(.051,.012,6,20),gold,root,0,radius+.105,0);
 root.traverse(o=>o.userData.ornamentId=word.id);return root;
}
export function buildLog(parent,index=0){
 const root=new THREE.Group();root.rotation.z=(index%2?1:-1)*.12;parent.add(root);
 const N=12,length=1.12,vertices=[],indices=[],radii=Array.from({length:N},(_,i)=>.145*(1+.1*Math.sin(i*2.7+index)));
 for(const sign of [-1,1])for(let i=0;i<N;i++){const a=i/N*Math.PI*2;vertices.push(Math.cos(a)*radii[i],Math.sin(a)*radii[i],sign*length/2);}
 for(let i=0;i<N;i++){const j=(i+1)%N;indices.push(i,j,N+i,j,N+j,N+i);}
 const body=new THREE.BufferGeometry();body.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));body.setIndex(indices);body.computeVertexNormals();mesh(body,bark,root);
 const groove=material('#39271c'),grain=material('#916236');groove.userData.sharedSeasonal=false;
 for(let i=0;i<N;i++){const a=i/N*Math.PI*2,r=radii[i]+.001;
  const line=mesh(new THREE.BoxGeometry(.012,.012,length*.94),i%3?groove:grain,root,Math.cos(a)*r,Math.sin(a)*r,0);line.rotation.z=a;
 }
 for(const sign of [-1,1]){
  const shape=new THREE.Shape();for(let i=0;i<N;i++){const a=i/N*Math.PI*2,x=Math.cos(a)*radii[i],y=Math.sin(a)*radii[i];i?shape.lineTo(x,y):shape.moveTo(x,y);}shape.closePath();
  const cap=mesh(new THREE.ShapeGeometry(shape),endGrain,root,0,0,sign*(length/2+.001));if(sign<0)cap.rotation.y=Math.PI;
  for(const r of [.037,.071,.108]){const ring=mesh(new THREE.TorusGeometry(r,.0018,3,28),grain,root,0,0,sign*(length/2+.003));ring.scale.y=.88;}
  for(let k=0;k<2;k++){const crack=new THREE.Shape(),a=(k*2.8+index*.8),r=.13;crack.moveTo(Math.cos(a)*r,Math.sin(a)*r);crack.lineTo(Math.cos(a+.035)*r*.35,Math.sin(a+.035)*r*.35);crack.lineTo(Math.cos(a+.025)*r,Math.sin(a+.025)*r);crack.closePath();mesh(new THREE.ShapeGeometry(crack),groove,root,0,0,sign*(length/2+.006)).material.side=THREE.DoubleSide;}
 }
 return root;
}
export function buildFireplace(parent){
 const root=new THREE.Group();root.name='Courtyard stone hearth';parent.add(root);
 const stone=[material('#d5c6a9'),material('#c9b797'),material('#b5a286')],dark=material('#3a3430');
 box(stone[0],root,0,.15,0,4,.3,2.2);box(dark,root,0,1.55,-.58,3,2.6,.18);
 for(const sign of [-1,1])for(let row=0;row<4;row++)box(stone[row%3],root,sign*1.48,.55+row*.5,0,.57,.47,1.35);
 for(let i=0;i<11;i++){const a=i*Math.PI/11,b=(i+1)*Math.PI/11-.015,s=new THREE.Shape();s.absarc(0,1.94,1.77,a,b);s.absarc(0,1.94,1.20,b,a,true);s.closePath();mesh(new THREE.ExtrudeGeometry(s,{depth:.8,bevelEnabled:true,bevelThickness:.025,bevelSize:.025,bevelSegments:2}),stone[i%3],root,0,0,-.4);}
 box(stone[0],root,0,3.85,-.22,3.95,.25,1.5);box(stone[1],root,0,4.23,-.3,1.6,.55,1.05);box(stone[0],root,0,4.55,-.3,1.85,.13,1.27);
 const logs=[];for(let i=0;i<10;i++){const log=buildLog(root,i);log.position.set(((i%3)-1)*.47,.43+Math.floor(i/3)*.17,0);log.rotation.y=i%2?Math.PI/2:0;log.visible=false;logs.push(log);}
 const flames=new THREE.Group();flames.position.set(0,.6,.05);root.add(flames);
 const glow=new THREE.MeshBasicMaterial({color:'#ff6a16',side:THREE.DoubleSide,transparent:true,opacity:.88,depthWrite:false,toneMapped:false}),inner=new THREE.MeshBasicMaterial({color:'#ffd34e',side:THREE.DoubleSide,transparent:true,opacity:.97,depthWrite:false,toneMapped:false}),hot=new THREE.MeshBasicMaterial({color:'#fff1ad',side:THREE.DoubleSide,toneMapped:false});
 const tongue=new THREE.Shape();tongue.moveTo(0,0);tongue.bezierCurveTo(-.45,.08,-.42,.42,-.19,.67);tongue.bezierCurveTo(-.02,.86,.06,1.04,-.02,1.28);tongue.bezierCurveTo(.47,.91,.16,.68,.32,.43);tongue.bezierCurveTo(.53,.13,.2,-.02,0,0);const flameGeometry=new THREE.ShapeGeometry(tongue,18);
 const flameMeshes=[];for(let i=0;i<9;i++){const x=(i%5-2)*.24,z=i<5?.16:-.12,yaw=i<5?0:Math.PI/2;
  for(const [m,w,h,dz] of [[glow,.7,.8+(i%3)*.16,0],[inner,.42,.55+(i%3)*.08,.015],[hot,.18,.27,.03]]){const f=mesh(flameGeometry,m,flames,x,0,z+dz);f.scale.set(w,h,1);f.rotation.y=yaw;f.userData.flameHeight=h;flameMeshes.push(f);}
 }
 const iron=material('#28221e',{metalness:.75,roughness:.5});for(let i=0;i<6;i++)box(iron,root,(i-2.5)*.4,.43,.23,.035,.15,1.15);
 for(let i=0;i<11;i++){const ember=mesh(new THREE.IcosahedronGeometry(.065,0),material('#df5416',{emissive:'#e8400a',emissiveIntensity:1.6}),flames,(i%6-2.5)*.22,-.13,Math.floor(i/6)*.3-.1);ember.scale.set(1,.4,1);}
 const light=new THREE.PointLight('#ffad55',0,7,2);light.position.set(0,1.2,.6);root.add(light);let count=0;flames.visible=false;
 const target=mesh(new THREE.PlaneGeometry(2.6,2.5),new THREE.MeshBasicMaterial({visible:false}),root,0,1.6,.56);
 root.traverse(o=>o.userData.dynamic=true);
 return {root,target,setCount(n){count=Math.max(0,Math.min(10,n));logs.forEach((log,i)=>log.visible=i<count);flames.visible=count===10;light.intensity=count===10?5:0;},update(time){if(count<10)return;flameMeshes.forEach((f,i)=>{f.scale.y=f.userData.flameHeight*(1+Math.sin(time*7+i*1.8)*.13);f.rotation.z=Math.sin(time*4+i)*.09;});light.intensity=4.8+Math.sin(time*7)*.4;}};
}
