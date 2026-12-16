import * as THREE from './vendor/three.module.js';
// Physical metres; the clear central aisle contains no crossbars or furniture.
export function buildGreenhouse(parent,scale,block){
 const root=new THREE.Group();root.name='Royal flowering orangery';root.position.set(22,0,-3);root.scale.set(1/scale,1,1/scale);parent.add(root);
 const mats=new Map(),M=(c,extra={})=>{const key=c+JSON.stringify(extra);if(!mats.has(key))mats.set(key,new THREE.MeshStandardMaterial({color:c,roughness:.7,...extra}));return mats.get(key)};
 const emerald=M('#087b61',{metalness:.4,roughness:.4}),gold=M('#d8ad4c',{metalness:.6,roughness:.3}),ivory=M('#ead9ac'),soil=M('#563823'),leaf=M('#378143'),glass=M('#bde7dd',{transparent:true,opacity:.09,depthWrite:false,side:THREE.DoubleSide,roughness:.16});
 const sphere=new THREE.SphereGeometry(1,12,8),cube=new THREE.BoxGeometry(1,1,1);
 function mesh(g,m,x=0,y=0,z=0,p=root){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.receiveShadow=true;p.add(o);return o}
 const box=(m,x,y,z,w,h,d,p=root)=>{const o=mesh(cube,m,x,y,z,p);o.scale.set(w,h,d);return o};
 const orb=(m,x,y,z,r,s=[1,1,1],p=root)=>{const o=mesh(sphere,m,x,y,z,p);o.scale.set(r*s[0],r*s[1],r*s[2]);return o};
 const cyl=(m,x,y,z,r,h,p=root,rt=r)=>mesh(new THREE.CylinderGeometry(rt,r,h,18),m,x,y,z,p);
 function tube(points,r,m=emerald,p=root){return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(v=>new THREE.Vector3(...v))),24,r,5,false),m,0,0,0,p)}
 const solid=(x,z,w,d)=>block(22+x/scale,-3+z/scale,w/scale,d/scale);
 const halfW=4.5*scale,halfD=6.5*scale,spring=7.1,top=13;
 box(ivory,0,.4,0,halfW*2,.24,halfD*2);
 // Repeated square stone tiles keep their shape; no stretched floor bitmap.
 for(let x=-halfW+.45;x<halfW;x+=1.35)for(let z=-halfD+.45;z<halfD;z+=1.35){box(M('#f3e7c9'),x,.535,z,1.3,.018,1.3);if(Math.abs(x)<4){const d=box(M('#258b7b'),x+.65,.549,z+.65,.17,.012,.17);d.rotation.y=Math.PI/4}}
 for(const x of [-4.25,4.25])box(emerald,x,.55,0,.12,.02,halfD*2);
 for(const side of [-1,1]){
  const x=side*halfW;box(emerald,x,.95,0,.22,.85,halfD*2);box(gold,x,1.4,0,.26,.06,halfD*2);box(glass,x,4.3,0,.025,5.6,halfD*2);solid(x,0,.3,halfD*2);
  for(const z of [-halfD,-halfD*.67,-halfD*.33,0,halfD*.33,halfD*.67,halfD]){cyl(emerald,x,3.8,z,.105,6.6);cyl(gold,x,1.55,z,.15,.13);cyl(gold,x,6.8,z,.15,.13)}
 }
 for(const z of [-halfD,-halfD*.67,-halfD*.33,0,halfD*.33,halfD*.67,halfD]){const points=[];for(let i=0;i<=36;i++){const a=i/36*Math.PI;points.push([Math.cos(a)*halfW,spring+Math.sin(a)*(top-spring),z])}tube(points,.105);tube(points.map(p=>[p[0],p[1]+.11,p[2]]),.025,gold);}
 const vertices=[];for(let j=0;j<36;j++){const point=(i,z)=>{const a=i/36*Math.PI;return [Math.cos(a)*halfW,spring+Math.sin(a)*(top-spring),z]};vertices.push(...point(j,-halfD),...point(j,halfD),...point(j+1,-halfD),...point(j+1,-halfD),...point(j,halfD),...point(j+1,halfD))}const roof=new THREE.BufferGeometry();roof.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));roof.computeVertexNormals();mesh(roof,glass);
 // Longitudinal members stay at the roof and perimeter, never across the aisle.
 tube([[0,top,-halfD],[0,top,halfD]],.075,gold);for(const x of [-halfW,halfW])tube([[x,spring,-halfD],[x,spring,halfD]],.07);
 box(glass,0,3.8,-halfD,halfW*2,6.5,.025);box(emerald,0,.95,-halfD,halfW*2,.85,.2);solid(0,-halfD,halfW*2,.3);
 for(let x=-halfW;x<=halfW+.01;x+=halfW/4){const roofY=spring+(top-spring)*Math.sqrt(Math.max(0,1-(x/halfW)**2));const post=cyl(emerald,x,(roofY+.55)/2,-halfD,.07,roofY-.55);post.userData.connectedGable=true;}
 // The end panes and curved transom follow the same ellipse as the roof.
 for(const end of [-1,1]){const shape=new THREE.Shape();shape.moveTo(-halfW,spring);for(let i=0;i<=48;i++){const a=Math.PI-i*Math.PI/48;shape.lineTo(Math.cos(a)*halfW,spring+Math.sin(a)*(top-spring));}shape.closePath();mesh(new THREE.ShapeGeometry(shape,48),glass,0,0,end*halfD);}

 const opening=2.4*scale/2;
 for(const side of [-1,1]){const w=halfW-opening;box(glass,side*(halfW+opening)/2,4.1,halfD,w,6,.025);box(emerald,side*(halfW+opening)/2,.95,halfD,w,.85,.2);solid(side*(halfW+opening)/2,halfD,w,.3);cyl(emerald,side*opening,3.8,halfD,.13,6.6);cyl(gold,side*opening,6.9,halfD,.18,.16)}
 box(glass,0,6.2,halfD,opening*2,2,.025);tube([[-opening,spring,halfD],[0,spring,halfD],[opening,spring,halfD]],.045,gold);
 let flowerCount=0,plantCount=0;
 const leafShapes=new Map();
 function blade(x,y,z,length,width,material,tilt,turn,p=root){
  const key=length+':'+width;let geo=leafShapes.get(key);if(!geo){const v=[];const point=(t,side)=>[side*Math.sin(Math.PI*t)**.75*width*.5,t*length,Math.sin(Math.PI*t)*length*.16*(1-Math.abs(side)*.8)];for(let i=0;i<10;i++){const a=i/10,b=(i+1)/10;for(const side of [-1,1]){const A=point(a,0),B=point(a,side),C=point(b,0),D=point(b,side);v.push(...A,...B,...C,...C,...B,...D)}}geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));geo.computeVertexNormals();leafShapes.set(key,geo)}
  const o=mesh(geo,material,x,y,z,p);o.rotation.set(tilt,turn,0,'YXZ');return o;
 }
 const leafDark=M('#236c3b',{side:THREE.DoubleSide}),leafBright=M('#5b9c3d',{side:THREE.DoubleSide});
 function blossom(x,y,z,color,n=6,r=.21){
  tube([[x,y-.65,z],[x,y,z]],.022,leaf);const style=flowerCount%5,petal=M(color,{side:THREE.DoubleSide}),g=new THREE.Group();g.position.set(x,y,z);root.add(g);g.userData.flowerStyle=['daisy','tulip','bell','lily','lavender'][style];
  if(style===0){for(let i=0;i<9;i++){const a=i*Math.PI*2/9;const o=orb(petal,Math.cos(a)*r,0,Math.sin(a)*r,r,[.55,.3,1.1],g);o.rotation.y=-a+Math.PI/2}orb(M('#f0b834'),0,.035,0,.105,[1,.65,1],g)}
  if(style===1){for(let i=0;i<6;i++){const a=i*Math.PI/3;const o=orb(petal,Math.cos(a)*r*.45,.09,Math.sin(a)*r*.45,r,[.55,1.2,.65],g);o.rotation.z=Math.sin(a)*.25;}orb(M('#e8c551'),0,.18,0,.045,[1,1,1],g)}
  if(style===2){tube([[0,-.05,0],[.12,.25,0],[.25,.25,0]],.02,leaf,g);for(const dx of [-.08,.12]){tube([[.25,.25,0],[.2+dx,.24,0]],.012,leaf,g);const bell=mesh(new THREE.CylinderGeometry(.035,r*.7,.28,10,1,true),petal,.2+dx,.1,0,g);bell.rotation.z=-.2;orb(M('#f7cf72'),.2+dx,-.03,0,.035,[1,1,1],g)}}
  if(style===3){for(let i=0;i<6;i++)blade(0,0,0,r*2.15,r*.7,petal,1.08,i*Math.PI/3,g);for(let i=0;i<3;i++){const a=i*2.1;tube([[0,0,0],[Math.cos(a)*.06,.22,Math.sin(a)*.06]],.011,M('#e1a93b'),g);orb(M('#bd782c'),Math.cos(a)*.06,.23,Math.sin(a)*.06,.025,[1,1,1],g)}}
  if(style===4){tube([[0,-.05,0],[0,.58,0]],.018,leaf,g);for(let j=0;j<6;j++)for(let i=0;i<3;i++){const a=i*2.1+j;orb(petal,Math.cos(a)*(.1-j*.009),j*.09,Math.sin(a)*(.1-j*.009),.07,[.8,1,.8],g)}}
  for(const sign of [-1,1])blade(x,y-.42,z,.4,.14,leafBright,1.1,sign*1.3);flowerCount++;
 }
 function foliage(x,y,z,size=1){for(let i=0;i<7;i++){const a=i*2.4;const o=orb(M(i%2?'#2c7d43':'#68a14b'),x+Math.cos(a)*.35*size,y+.45*size,z+Math.sin(a)*.35*size,.52*size,[.32,1.2,.65]);o.rotation.z=Math.sin(a)*.65;o.rotation.y=a}plantCount++}
 const colors=['#ec658d','#ed8051','#f5cc39','#ae79d2','#66a9d8','#faf0d4'];
 for(const side of [-1,1])for(let row=0;row<4;row++){
  const x=side*8.6,z=-11.2+row*8;box(ivory,x,1.03,z,6.0,.95,5.6);box(gold,x,1.54,z,6.12,.08,5.72);box(soil,x,1.56,z,5.65,.08,5.25);solid(x,z,6.12,5.72);
  for(let i=0;i<16;i++){const px=x+(i%4-1.5)*1.25,pz=z+(Math.floor(i/4)-1.5)*1.1;blossom(px,2.25+(i%3)*.2,pz,colors[(i+row*2+(side>0?2:0))%colors.length],i%3===0?8:6,.22+(i%2)*.04)}for(let i=0;i<9;i++)foliage(x+(i%3-1)*1.6,1.6,z+(Math.floor(i/3)-1)*1.6,.65);
 }
 // Climbing roses follow the perimeter columns.
 for(const side of [-1,1])for(const z of [-halfD*.67,0,halfD*.67])for(let j=0;j<7;j++){const x=side*(halfW-.4);foliage(x,1.5+j*.65,z,.42);if(j%2===0)blossom(x-side*.15,2+j*.65,z,side>0?'#ee8b85':'#ea639b',6,.18)}
 // Tall specimen plants and arching fern fronds add several foliage heights.
 let ficusCount=0,fernCount=0,palmCount=0;
 function ficus(x,z,h=4.8){const g=new THREE.Group();g.position.set(x,0,z);root.add(g);g.name='Tall potted ficus';cyl(M('#ae704b'),0,1.05,0,.55,1,g,.73);cyl(gold,0,1.58,0,.76,.06,g);tube([[0,1.5,0],[.1,3.0,0],[0,h,0]],.07,M('#78512f'),g);for(let i=0;i<15;i++){const a=i*2.4,y=2.1+i*(h-2.1)/15,l=.65+(i%3)*.14;const tx=Math.cos(a)*l,tz=Math.sin(a)*l;tube([[0,y,0],[tx,y+.2,tz]],.025,M('#78512f'),g);blade(tx,y+.17,tz,.85,.45,i%2?leafDark:leafBright,.55,a,g)}solid(x,z,1.5,1.5);ficusCount++;}
 for(const side of [-1,1])for(const [i,z] of [-7.2,.8,8.8,17].entries())ficus(side*10.6,z,4.7+(i%2)*.7);
 for(const side of [-1,1])for(let row=0;row<4;row++){
  const x=side*9.5,z=-11.2+row*8,g=new THREE.Group();g.name='Fern rosette';g.position.set(x,1.65,z);root.add(g);
  for(let f=0;f<7;f++){const a=f*Math.PI*2/7,L=1.55;const points=[];for(let j=0;j<=10;j++){const t=j/10;points.push([Math.cos(a)*t*L,Math.sin(t*Math.PI*.85)*.85,Math.sin(a)*t*L])}tube(points,.018,leafBright,g);for(let j=2;j<10;j++){const t=j/10,px=Math.cos(a)*t*L,pz=Math.sin(a)*t*L,y=Math.sin(t*Math.PI*.85)*.85;for(const sign of [-1,1])blade(px,y,pz,(1-t)*.6+.12,.1,leafDark,1.18,a+sign*1.05,g)}}fernCount++;
 }
 for(const side of [-1,1])for(const z of [-11.2,12.8]){const x=side*10.6;const g=new THREE.Group();g.name='Broad-leaved palm';g.position.set(x,1.6,z);root.add(g);tube([[0,0,0],[.12,2.1,0],[0,3.3,0]],.08,M('#8a653d'),g);for(let j=0;j<9;j++){const a=j*Math.PI*2/9;blade(0,3.3,0,1.65,.55,j%2?leafDark:leafBright,.9,a,g)}palmCount++;}
 // A small bench occupies a gap between the western beds, outside the aisle.
 const bench=new THREE.Group();bench.position.set(-8.6,0,.8);bench.rotation.y=Math.PI/2;root.add(bench);
 box(emerald,0,1.15,0,1.8,.14,.8,bench);for(const y of [1.65,1.95])box(emerald,0,y,-.36,1.8,.14,.08,bench);for(const x of [-.75,.75])for(const z of [-.27,.27])cyl(gold,x,.82,z,.045,.58,bench);for(const x of [-.88,.88])tube([[x,1.12,.35],[x,1.55,.3],[x,1.6,-.3]],.04,gold,bench);solid(-8.6,.8,.9,1.85);
 // Citrus trees and a low fountain form the far end, beyond the task area.
 for(const x of [-4.3,4.3]){cyl(M('#b87548'),x,1.2,-15.3,.8,1.3,root,1.02);cyl(gold,x,1.86,-15.3,1.05,.08);cyl(M('#75512a'),x,3.1,-15.3,.13,2.8);for(let i=0;i<12;i++){const a=i*2.4;orb(leaf,x+Math.cos(a)*.9,4.3+(i%3)*.45,-15.3+Math.sin(a)*.8,.65);orb(M('#edb431'),x+Math.cos(a)*1.55,4.2+(i%3)*.4,-15.3+Math.sin(a)*1.35,.22)}solid(x,-15.3,2.2,2.2)}
 const fz=-14.4;cyl(ivory,0,.85,fz,2,.6);cyl(gold,0,1.17,fz,2.04,.08);cyl(M('#39b9b8',{roughness:.22}),0,1.24,fz,1.83,.04);cyl(ivory,0,1.8,fz,.2,1.3);cyl(ivory,0,2.4,fz,.85,.14);orb(M('#83dce0',{emissive:'#42aaa9',emissiveIntensity:.3}),0,2.7,fz,.16,[.6,1.8,.6]);solid(0,fz,4.1,4.1);
 for(const z of [-8,3,14]){tube([[0,top-.1,z],[0,8.4,z]],.025,gold);const lamp=new THREE.Group();lamp.position.set(0,7.8,z);root.add(lamp);cyl(gold,0,.55,0,.43,.12,lamp);cyl(gold,0,-.55,0,.38,.12,lamp);cyl(M('#ffe7aa',{emissive:'#ffbc57',emissiveIntensity:1.6}),0,0,0,.23,.95,lamp);for(let i=0;i<6;i++){const a=i*Math.PI/3;cyl(emerald,Math.cos(a)*.36,0,Math.sin(a)*.36,.025,1.1,lamp)}}
 root.userData.orangery={flowerCount,plantCount,ficusCount,fernCount,palmCount,flowerStyles:5,centralAisleWidth:8.5,entryDoor:true,crossbarsAtHeadHeight:0};return root;
}
