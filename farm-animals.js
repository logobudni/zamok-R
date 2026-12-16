import * as THREE from './vendor/three.module.js';

// Soft, purpose-built farm animals. All species face +Z so their faces stay visible.
const geometry=new THREE.SphereGeometry(1,32,24),materials=new Map();
function material(color,extra={}){const key=color+JSON.stringify(extra);if(!materials.has(key))materials.set(key,new THREE.MeshStandardMaterial({color,roughness:.78,...extra}));return materials.get(key);}
let shadowMap;
function contactShadow(root,w,d){
 if(!shadowMap){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,3,32,32,31);g.addColorStop(0,'rgba(49,62,38,.22)');g.addColorStop(1,'rgba(49,62,38,0)');x.fillStyle=g;x.fillRect(0,0,64,64);shadowMap=new THREE.CanvasTexture(c);}
 const o=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false}));o.rotation.x=-Math.PI/2;o.position.y=.018;root.add(o);
}
function spottedGeometry(){
 const g=new THREE.SphereGeometry(1,56,40),p=g.attributes.position,colors=[],white=new THREE.Color('#f5eee0'),dark=new THREE.Color('#47433d');
 const spots=[[-.8,.4,.3,.44],[.8,.2,-.4,.48],[-.65,-.35,-.65,.35],[.25,.78,-.56,.39],[.65,-.4,.65,.38],[-.4,.6,-.7,.32]];
 for(let i=0;i<p.count;i++){const v=new THREE.Vector3().fromBufferAttribute(p,i).normalize();let amount=0;for(const [x,y,z,r] of spots){const c=new THREE.Vector3(x,y,z).normalize(),distance=v.distanceTo(c),edge=r+.035*Math.sin(v.x*27+v.y*17)*Math.cos(v.z*21);amount=Math.max(amount,1-THREE.MathUtils.smoothstep(distance,edge-.025,edge+.025));}const c=white.clone().lerp(dark,amount);colors.push(c.r,c.g,c.b);}
 g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));return g;
}
const spots=spottedGeometry();
function woolGeometry(){const g=new THREE.SphereGeometry(1,48,32),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=new THREE.Vector3().fromBufferAttribute(p,i),a=Math.atan2(v.z,v.x),b=Math.acos(THREE.MathUtils.clamp(v.y,-1,1)),r=1+.025*Math.sin(a*16)*Math.sin(b*13)+.012*Math.cos(a*23+b*19);p.setXYZ(i,v.x*r,v.y*r,v.z*r);}g.computeVertexNormals();return g;}
const wool=woolGeometry();
export function createFarmAnimal(id,{baby=false,variant=0}={}){
 const root=new THREE.Group(),head=new THREE.Group(),tail=new THREE.Group(),ears=[],eyes=[],legs=[];root.name={cow:'Пятнистая бурёнка',ram:'Пушистая овечка',horse:'Добрый пони',rabbit:'Пушистый кролик'}[id];
 const oval=(color,x,y,z,a,b=a,c=a,parent=root,geo=geometry)=>{const o=new THREE.Mesh(geo,color?.isMaterial?color:material(color));o.position.set(x,y,z);o.scale.set(a,b,c);o.castShadow=o.receiveShadow=true;parent.add(o);return o;};
 const tube=(color,points,r=.025,parent=root)=>{const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),o=new THREE.Mesh(new THREE.TubeGeometry(curve,24,r,8,false),material(color));o.castShadow=true;parent.add(o);return o;};
 function eye(x,y,z,s=.08,parent=head){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);oval('#fff9ec',0,0,0,s*1.3,s*1.5,s*.66,g);oval('#342c27',0,-s*.05,s*.47,s*.81,s,s*.45,g);oval('#fffefa',-s*.22,s*.33,s*.9,s*.27,s*.27,s*.16,g);eyes.push(g);return g;}
 function leg(x,z,height,color,hoof='#514238',thick=.12){const g=new THREE.Group();g.position.set(x,height+.15,z);root.add(g);oval(color,0,-height*.42,0,thick,height*.55,thick*.92,g);oval(hoof,0,-height+.005,.035,thick*1.24,.13,thick*1.45,g);legs.push(g);}
 function ear(x,y,z,color,inner,sx,sy,sz,turn=0){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.z=turn;head.add(g);oval(color,0,0,0,sx,sy,sz,g);oval(inner,0,0,sz*.78,sx*.67,sy*.68,sz*.35,g);ears.push({root:g,turn});return g;}
 root.add(head,tail);
 let body;
 if(id==='cow'){
  const coat=material('#ffffff',{vertexColors:true});body=oval(coat,0,1.09,-.08,.65,.51,.89,root,spots);body.userData.dynamic=true;
  oval('#eee5d5',0,1.27,.62,.40,.52,.38);
  for(const x of [-.42,.42])for(const z of [-.62,.50])leg(x,z,.71,'#eee8dc','#534d45',.13);
  head.position.set(0,1.67,.88);const face=oval(coat,0,0,0,.43,.45,.40,head,spots);face.userData.dynamic=true;
  oval('#e3afa5',0,-.22,.39,.42,.25,.23,head);oval('#f1c6b7',0,-.13,.48,.31,.12,.12,head);
  for(const x of [-.2,.2])oval('#966f67',x,-.21,.598,.055,.036,.022,head);
  for(const side of [-1,1]){eye(side*.25,.10,.32,.073);ear(side*.49,.16,-.04,'#eee5d4','#cba396',.24,.10,.15,-side*.18);tube('#ddc9a0',[[side*.23,.32,-.06],[side*.29,.49,-.09],[side*.24,.57,-.06]],.045,head);oval('#e6d3ac',side*.24,.57,-.06,.046,.045,.045,head);}
  tube('#a5766b',[[-.18,-.34,.53],[0,-.37,.57],[.18,-.34,.53]],.013,head);
  oval('#edc4b5',0,.67,-.30,.25,.15,.28);for(const x of [-.12,.12])for(const z of [-.43,-.2])oval('#dca99a',x,.53,z,.04,.10,.04);
  tail.position.set(0,1.18,-.88);tube('#ebe2d2',[[0,0,0],[.13,-.25,-.14],[.18,-.58,-.12]],.037,tail);oval('#51483d',.18,-.61,-.12,.10,.16,.09,tail);
  const collar=new THREE.Mesh(new THREE.TorusGeometry(.35,.028,8,36),material('#748c64'));collar.rotation.x=Math.PI/2;collar.position.set(0,1.28,.67);root.add(collar);oval('#d0a151',0,1.08,1.0,.10,.11,.085);contactShadow(root,1.8,2.4);
 }else if(id==='ram'){
  body=oval('#f1e7d2',0,1.04,-.10,.66,.55,.80,root,wool);
  for(let i=0;i<18;i++){const a=i*2.399,y=.93+Math.sin(i*1.3)*.27;oval(i%3?'#f6eddc':'#e5d7bf',Math.cos(a)*.56,y,Math.sin(a)*.66-.08,.15,.16,.15);}
  for(const x of [-.39,.39])for(const z of [-.49,.47])leg(x,z,.59,'#a3917c','#65594c',.09);
  head.position.set(0,1.36,.74);oval('#b3a18a',0,0,0,.32,.36,.30,head);oval('#c7b49c',0,-.15,.22,.27,.21,.18,head);
  for(const side of [-1,1]){eye(side*.19,.07,.25,.063);ear(side*.37,.09,-.04,'#baa78e','#debead',.22,.085,.12,-side*.2);}
  for(const [x,y,z,r] of [[-.19,.28,.04,.17],[0,.35,.01,.19],[.18,.28,.02,.16],[0,.25,.18,.16]])oval('#f7efdf',x,y,z,r,r*.9,r*.9,head,wool);
  oval('#887568',0,-.19,.385,.055,.04,.025,head);tube('#8b7867',[[0,-.22,.39],[0,-.28,.38],[-.09,-.30,.35]],.01,head);tube('#8b7867',[[0,-.28,.38],[.09,-.30,.35]],.01,head);
  tail.position.set(0,1.11,-.84);oval('#efe4cf',0,-.03,-.05,.17,.22,.18,tail,wool);contactShadow(root,1.8,2.3);
 }else if(id==='horse'){
  const coat=['#b98758','#d6bd91','#8d6651'][variant%3],mane=variant%3===1?'#9b7959':'#654738';
  body=oval(coat,0,1.2,-.12,.56,.47,.86);oval(coat,0,1.14,-.69,.55,.49,.43);
  for(const x of [-.36,.36])for(const z of [-.61,.49]){leg(x,z,.87,coat,'#514136',.105);oval('#eee0c7',x,.24,z,.11,.16,.11);}
  const neck=oval(coat,0,1.66,.48,.30,.62,.32);neck.rotation.x=.30;
  head.position.set(0,2.12,.93);oval(coat,0,.015,0,.28,.37,.38,head);oval('#c8a47f',0,-.20,.31,.29,.22,.28,head);
  for(const side of [-1,1]){eye(side*.19,.06,.30,.062);ear(side*.17,.40,-.11,coat,'#bf9e85',.09,.24,.10,-side*.12);oval('#826550',side*.16,-.17,.54,.044,.031,.023,head);}
  oval('#f5e8cf',0,.13,.335,.072,.23,.033,head);tube('#93765d',[[-.13,-.30,.49],[0,-.32,.53],[.13,-.30,.49]],.011,head);
  for(let i=0;i<7;i++)oval(mane,(i%2-.5)*.09,.25-i*.047,-.28+i*.025,.13,.12,.18,head);
  const maneBack=oval(mane,0,1.82,.20,.14,.51,.18);maneBack.rotation.x=.35;
  tail.position.set(0,1.33,-.91);tube(mane,[[0,0,0],[.10,-.18,-.26],[.14,-.53,-.25],[.10,-.87,-.20]],.105,tail);for(const x of [-.04,.04])tube('#8b684b',[[x,-.13,-.25],[x+.12,-.5,-.32],[x+.10,-.83,-.22]],.016,tail);contactShadow(root,1.7,2.6);
 }else{
  const coat=['#efe7d8','#c4c6bf','#e3c9b0'][variant%3];body=oval(coat,0,.49,-.16,.45,.37,.55,root,wool);
  for(const side of [-1,1]){oval(coat,side*.30,.30,-.34,.25,.28,.30);oval('#eee4d3',side*.27,.12,.16,.18,.12,.32);oval(coat,side*.18,.28,.46,.11,.24,.14);oval('#f4ecdf',side*.18,.08,.52,.13,.08,.20);}
  head.position.set(0,.88,.40);oval(coat,0,0,0,.32,.32,.30,head);
  for(const side of [-1,1]){ear(side*.16,.49,-.04,coat,'#d7a8a2',.11,.45,.085,-side*.12);eye(side*.17,.06,.25,.062);oval('#f5eddf',side*.09,-.10,.29,.12,.10,.09,head);for(let n=0;n<3;n++)tube('#b6a48e',[[side*.13,-.09,.36],[side*.34,-.07+(n-1)*.04,.39],[side*.52,-.08+(n-1)*.07,.35]],.004,head);}
  oval('#cd9e98',0,-.08,.384,.047,.034,.027,head);tube('#ab8c7c',[[0,-.11,.385],[0,-.17,.37]],.007,head);oval('#fff6e8',0,-.195,.35,.048,.045,.018,head);
  tail.position.set(0,.48,-.68);oval('#f5eddf',0,0,0,.18,.18,.18,tail,wool);contactShadow(root,1.3,1.8);
 }
 if(baby)head.scale.multiplyScalar(1.09);
 root.userData.rig={head,tail,ears,eyes,legs,body,bodyScale:body.scale.clone()};root.userData.kind=id;
 return root;
}
export function animateFarmAnimal(root,time,happy=false){
 const r=root.userData.rig;if(!r)return;
 r.head.rotation.x=happy?.06+Math.sin(time*16)*.045:Math.sin(time*1.1)*.018;
 r.head.rotation.z=Math.sin(time*.7)*.018;
 r.tail.rotation.z=Math.sin(time*(happy?8:2))*(happy?.22:.07);
 for(const [i,e] of r.ears.entries())e.root.rotation.z=e.turn+Math.sin(time*1.5+i*2)*.025;
 const blink=(time+root.id*.17)%4.8,open=blink<.14?.15:1;r.eyes.forEach(e=>e.scale.y=open);
 r.body.scale.y=r.bodyScale.y*(1+Math.sin(time*2)*.012);
}
