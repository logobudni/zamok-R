import * as THREE from './vendor/three.module.js';

// Physical-size decorations, independent of the enlarged castle floor plan.
export function addNewYearDecor({world,rooms,upper,facade,doors,scale,block}){
 const mats=new Map(),M=(c,extra={})=>{const key=c+JSON.stringify(extra);if(!mats.has(key))mats.set(key,new THREE.MeshStandardMaterial({color:c,roughness:.65,...extra}));return mats.get(key)};
 const green=M('#16583d'),leafGreen=M('#2c7651'),darkGreen=M('#0d4233'),gold=M('#e9ba52',{metalness:.7,roughness:.28}),red=M('#b71942',{metalness:.22,roughness:.33}),ivory=M('#f7e7bd'),teal=M('#058a85',{metalness:.35,roughness:.25});
 const warm=M('#ffe4a0',{emissive:'#ffb943',emissiveIntensity:2.1,roughness:.3}),rubyLight=M('#e95260',{emissive:'#e82e43',emissiveIntensity:.7}),blueLight=M('#6ce4d0',{emissive:'#12a49b',emissiveIntensity:.7});
 const sphere=new THREE.SphereGeometry(1,10,7),leafSphere=new THREE.SphereGeometry(1,6,4),cube=new THREE.BoxGeometry(1,1,1),cylinder=new THREE.CylinderGeometry(1,1,1,12);
 const roots=[],trees=[],footprints=[],garlands=[];
 const group=(parent,x=0,y=0,z=0,rot=0)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=rot;g.scale.set(1/scale,1,1/scale);parent.add(g);roots.push(g);return g};
 const add=(g,mat,x,y,z,p)=>{const o=new THREE.Mesh(g,mat);o.position.set(x,y,z);o.layers.set(1);o.castShadow=false;o.receiveShadow=true;p.add(o);return o};
 const orb=(mat,x,y,z,r,p,s=[1,1,1])=>{const o=add(mat===green||mat===leafGreen?leafSphere:sphere,mat,x,y,z,p);o.scale.set(r*s[0],r*s[1],r*s[2]);return o};
 const box=(mat,x,y,z,w,h,d,p)=>{const o=add(cube,mat,x,y,z,p);o.scale.set(w,h,d);return o};
 const tube=(points,r,mat,p)=>add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(v=>new THREE.Vector3(...v))),Math.max(12,points.length*3),r,5,false),mat,0,0,0,p);
 function bow(p,x,y,z,s=.35){for(const side of [-1,1]){const loop=orb(red,x+side*s*.53,y+s*.12,z,s,p,[.74,.43,.22]);loop.rotation.z=side*.38;const tail=box(red,x+side*s*.26,y-s*.65,z-.015,s*.3,s*1.1,s*.12,p);tail.rotation.z=-side*.25;}orb(gold,x,y,z+.055,s*.22,p);}
 function star(p,x,y,z,r){const shape=new THREE.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,rr=i%2?r*.43:r;i?shape.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):shape.moveTo(Math.cos(a)*rr,Math.sin(a)*rr);}shape.closePath();const o=add(new THREE.ExtrudeGeometry(shape,{depth:.07,bevelEnabled:true,bevelThickness:.025,bevelSize:.025,bevelSegments:2}),gold,x,y,z-.035,p);return o;}
 function garland(p,w,y,depth=0){
  const points=[];for(let i=0;i<=24;i++){const t=i/24,x=(t-.5)*w,yy=y-Math.sin(t*Math.PI*2)**2*.38;points.push([x,yy,depth]);}
  tube(points,.09,darkGreen,p);
  const n=Math.ceil(w*6);for(let i=0;i<=n;i++){const t=i/n,x=(t-.5)*w,yy=y-Math.sin(t*Math.PI*2)**2*.38;for(const side of [-1,1]){const l=orb(i%2?green:leafGreen,x,yy+side*.065,depth,.16,p,[1.15,.42,.55]);l.rotation.z=side*.65;}if(i%3===0){const color=i%9===0?rubyLight:i%6===0?blueLight:warm;orb(color,x,yy-.13,depth+.07,.055,p);}if(i%8===0){orb(gold,x,yy-.2,depth+.03,.09,p);}}
  for(const x of [-w/2,0,w/2])bow(p,x,y-.03,depth+.12,.27);garlands.push(p);
 }
 function wreath(p,x,y,z,r=.58){const ring=add(new THREE.TorusGeometry(r,.1,6,40),darkGreen,x,y,z,p);for(let i=0;i<36;i++){const a=i*Math.PI/18;const l=orb(i%2?green:leafGreen,x+Math.cos(a)*r,y+Math.sin(a)*r,z+.03,.16,p,[1.2,.43,.5]);l.rotation.z=a+.5;if(i%6===0){orb(red,x+Math.cos(a)*r,y+Math.sin(a)*r,z+.13,.075,p);orb(gold,x+Math.cos(a+.13)*r,y+Math.sin(a+.13)*r,z+.13,.045,p);}}bow(p,x,y+r*.88,z+.18,.4);return ring;}
 function gift(p,x,z,w,h,d,color,angle=0){const g=new THREE.Group();g.position.set(x,.04,z);g.rotation.y=angle;p.add(g);box(color,0,h/2,0,w,h,d,g);box(color,0,h-.025,0,w+.06,.1,d+.06,g);box(gold,0,h/2,d/2+.006,w*.12,h,.018,g);box(gold,0,h/2,-d/2-.006,w*.12,h,.018,g);box(gold,0,h+.033,0,w*.12,.02,d+.08,g);box(gold,0,h+.04,0,w+.08,.02,d*.13,g);for(const side of [-1,1]){const loop=add(new THREE.TorusGeometry(w*.13,.025,5,20),gold,side*w*.11,h+.13,0,g);loop.rotation.x=Math.PI/2;loop.rotation.y=side*.35;loop.scale.y=.7;}}
 function firTier(radius,height){const verts=[],idx=[],N=48,L=6;for(let j=0;j<=L;j++)for(let i=0;i<=N;i++){const a=i/N*Math.PI*2,t=j/L,r=radius*(1-t)*(.93+.07*Math.cos(a*12));verts.push(Math.cos(a)*r,height*t+(1-t)*.07*Math.sin(a*12),Math.sin(a)*r);}for(let j=0;j<L;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+N+1;idx.push(a,b,a+1,a+1,b,b+1);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));g.setIndex(idx);g.computeVertexNormals();return g;}
 function tree(parent,x,z,height,radius,floor,outdoor=false){
  const p=group(parent,x,outdoor?.27:.5,z);p.name='New Year decorated fir';
  const trunk=add(cylinder,M('#68462d'),0,.55,0,p);trunk.scale.set(.18,1.1,.18);
  const skirt=add(new THREE.CylinderGeometry(radius*.7,radius*.76,.08,48),outdoor?ivory:red,0,.03,0,p);
  for(let j=0;j<7;j++){const h=height*.31,y=.55+j*height*.105,r=radius*(1-j*.125);add(firTier(r,h),j%2?green:darkGreen,0,y,0,p);}
  const branchRadius=(y,a)=>Math.max(.025,...Array.from({length:7},(_,j)=>{const t=(y-(.55+j*height*.105))/(height*.31);return t>=0&&t<=1?radius*(1-j*.125)*(1-t)*(.93+.07*Math.cos(a*12)):0}));
  // Gold ribbon and tiny warm lights sit directly on the branch envelope.
  const spiral=[];for(let j=0;j<=160;j++){const t=j/160,y=.72+t*(height-.9),a=t*Math.PI*10,r=branchRadius(y,a)+.035;spiral.push([Math.cos(a)*r,y,Math.sin(a)*r]);if(j%3===0)orb(j%9===0?rubyLight:j%6===0?blueLight:warm,Math.cos(a)*r,y,Math.sin(a)*r,.045+height*.002,p);}
  tube(spiral,.018,gold,p);
  for(let i=0;i<54;i++){const t=.07+(i/54)*.78,a=i*2.3999,y=.72+t*(height-.9),s=.075+height*.007,r=branchRadius(y,a)+s*.22;orb([red,gold,teal,ivory][i%4],Math.cos(a)*r,y,Math.sin(a)*r,s,p);const cap=add(cylinder,gold,Math.cos(a)*r,y+s,Math.sin(a)*r,p);cap.scale.set(s*.3,.04,s*.3);}
  star(p,0,height+.05,0,height*.095);
  for(let i=0;i<7;i++){const a=i*2.4,r=radius*.6,w=.48+(i%3)*.17;gift(p,Math.cos(a)*r,Math.sin(a)*r,w,.35+(i%3)*.2,w*.78,[red,teal,ivory][i%3],a);}
  const diameter=radius*2.15/scale;block(floor,x,z,diameter,diameter);footprints.push({x,z,floor,w:diameter,d:diameter});
  const proxy=new THREE.Mesh(new THREE.CylinderGeometry(radius*.72,radius,height,12),new THREE.MeshBasicMaterial({visible:false}));proxy.position.set(0,height/2,0);proxy.userData.dynamic=true;p.add(proxy);trees.push({x,z,floor,height,radius});return p;
 }
 tree(world,7,15.8,8.2,2.4,0,true);
 tree(rooms,-2.5,-22.1,5.6,1.55,0);
 tree(upper,-5.0,-11.35,3.8,1.05,1);
 // Entrance foliage sits above the arch; nothing hangs across the passage.
 const entry=group(facade,0,0,2.72);garland(entry,11.3,7.85);wreath(entry,0,8.8,.03,.62);
 for(const d of doors)for(const side of [-1,1]){const p=group(d.g,0,0,side*.31,side<0?Math.PI:0);garland(p,(d.width+.1)*scale,6.5);}
 // Long swags along the corridor and throne-room cornices, above all windows.
 for(const parent of [rooms,upper])for(const side of [-1,1]){const p=group(parent,side*3.75,0,-5,side<0?Math.PI/2:-Math.PI/2);garland(p,31,7.05);}
 for(const side of [-1,1]){const p=group(rooms,side*3.8,0,-19,side<0?Math.PI/2:-Math.PI/2);garland(p,34,7.05);}
 const balcony=group(upper,0,0,5.0);garland(balcony,16,1.75);
 // The library book display, dining room and each upper room receive small, grounded accents.
 const mantel=group(rooms,-8-10.6/scale,0,-1.5+6.2/scale,Math.PI/2);garland(mantel,4.2,3.1,.64);
 for(const parent of [rooms,upper])for(const [x,z] of [[-8,-1.5],[-8,-8.5],[8,-1.5],[8,-8.5]]){const p=group(parent,x,0,z-2.8);garland(p,8.2,7.45);for(const dx of [-2.5,2.5]){tube([[dx,9.0,0],[dx,7.05,0]],.012,gold,p);star(p,dx,6.85,0,.23);}}
 const dining=group(rooms,8,0,-1.5);for(const x of [-2.0,2.0]){const p=new THREE.Group();p.position.set(x,1.98,0);dining.add(p);wreath(p,0,0,0,.22);p.rotation.x=-Math.PI/2;}
 for(const root of roots)root.traverse(o=>{if(o.isMesh&&!o.userData.dynamic){o.layers.set(1);o.castShadow=false;}});
 return {trees,footprints,garlandCount:garlands.length,roots,update(time){warm.emissiveIntensity=1.85+Math.sin(time*.9)*.22;rubyLight.emissiveIntensity=.7+Math.sin(time*.8+2)*.12;blueLight.emissiveIntensity=.7+Math.sin(time*.7+4)*.12;}};
}
