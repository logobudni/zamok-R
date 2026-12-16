import * as THREE from './vendor/three.module.js';
// Sculpted collectibles use real depth on every side, with shared, batched geometry.
const colors={gold:'#edbc4f',cream:'#fff0cd',white:'#f8fbff',dark:'#253c53',black:'#172638',blue:'#448fc8',navy:'#315785',teal:'#329d95',green:'#399557',lime:'#85bc59',red:'#dd5370',orange:'#e89740',purple:'#9271ba',pink:'#ec9abc',brown:'#a56943',tan:'#d9b786',grey:'#94adb8',silver:'#c5dbe3'};
const materials=new Map(),templates=new Map();
const sphere=new THREE.SphereGeometry(1,32,24),cube=new THREE.BoxGeometry(1,1,1),cylinder=new THREE.CylinderGeometry(1,1,1,20),cone=new THREE.ConeGeometry(1,1,24);
function material(c){c=colors[c]||c;if(!materials.has(c))materials.set(c,new THREE.MeshStandardMaterial({color:c,roughness:c===colors.silver?.24:c===colors.gold?.28:.68,metalness:c===colors.gold?.65:c===colors.silver?.72:0}));return materials.get(c);}
export function buildRinkObject(id){
 if(templates.has(id))return templates.get(id).clone(true);
 const root=new THREE.Group();root.name='Ice collectible: '+id;
 const mesh=(g,c,x=0,y=0,z=0,sx=1,sy=sx,sz=sx,p=root)=>{const m=new THREE.Mesh(g,c?.isMaterial?c:material(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz);p.add(m);return m;};
 const ball=(c,x,y,z,sx,sy=sx,sz=sx,p=root)=>mesh(sphere,c,x,y,z,sx,sy,sz,p);
 const box=(c,x,y,z,w,h,d,p=root)=>{const r=Math.min(.075,w*.19,h*.19,d*.19),shape=new THREE.Shape();shape.moveTo(-w/2+r,-h/2);shape.lineTo(w/2-r,-h/2);shape.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);shape.lineTo(w/2,h/2-r);shape.quadraticCurveTo(w/2,h/2,w/2-r,h/2);shape.lineTo(-w/2+r,h/2);shape.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);shape.lineTo(-w/2,-h/2+r);shape.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);const g=new THREE.ExtrudeGeometry(shape,{depth:Math.max(.005,d-2*r),bevelEnabled:true,bevelThickness:r,bevelSize:r*.45,bevelSegments:3,curveSegments:5});g.translate(0,0,-d/2+r);return mesh(g,c,x,y,z,1,1,1,p);};
 const cyl=(c,x,y,z,r,h,p=root)=>mesh(cylinder,c,x,y,z,r,h,r,p);
 const point=(c,x,y,z,r,h,p=root)=>mesh(cone,c,x,y,z,r,h,r,p);
 const tube=(c,pts,r=.035,p=root)=>mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(v=>new THREE.Vector3(...v))),32,r,8,false),c,0,0,0,1,1,1,p);
 const rod=(c,a,b,r=.04,p=root)=>{const aa=new THREE.Vector3(...a),bb=new THREE.Vector3(...b),d=bb.clone().sub(aa),m=cyl(c,...aa.clone().add(bb).multiplyScalar(.5).toArray(),r,d.length(),p);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return m;};
 const ring=(c,x,y,z,r,t=.045,p=root)=>mesh(new THREE.TorusGeometry(r,t,8,40),c,x,y,z,1,1,1,p);
 const shape=(c,pts,depth=.18)=>{const s=new THREE.Shape();pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return mesh(new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSize:.045,bevelThickness:.045,bevelSegments:3,steps:1}),c,0,0,-depth/2);};
 const tapered=(c,pts,radii,ribbed=false)=>{const curve=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),g=new THREE.TubeGeometry(curve,48,1,16,false),a=g.attributes.position;for(let i=0;i<=48;i++){const t=i/48,center=curve.getPointAt(t),k=t*(radii.length-1),lo=Math.floor(k),r=THREE.MathUtils.lerp(radii[lo],radii[Math.min(lo+1,radii.length-1)],k-lo)*(ribbed?1+.045*Math.sin(t*Math.PI*36):1);for(let j=0;j<=16;j++){const n=i*17+j,v=new THREE.Vector3().fromBufferAttribute(a,n).sub(center).multiplyScalar(r).add(center);a.setXYZ(n,...v.toArray());}}g.computeVertexNormals();return mesh(g,c);};
 const eye=(x,y,z,s=.07)=>{ball('white',x,y,z,s*1.6,s*1.8,s*.8);ball('black',x,y,z+s*.7,s*.72);ball('white',x-s*.22,y+s*.35,z+s*1.25,s*.24);};
 function leaf(x,y,z,rot=0,c='green'){const o=ball(c,x,y,z,.16,.4,.055);o.rotation.z=rot;return o;}
 function person(kind){
  const pirate=kind==='pirate',skin='#edbb91',coat=pirate?'#234b72':'#58794d';
  for(const side of [-1,1]){rod(pirate?'#594c63':'#495c4d',[side*.16,.67,0],[side*.17,.25,0],.115);box('#3c3030',side*.17,.15,.07,.23,.27,.39);ring('#a69062',side*.17,.27,.09,.11,.015).rotation.x=Math.PI/2;}
  ball(coat,0,1.05,0,.36,.48,.23);box(pirate?'cream':'#c5b88b',0,1.08,.22,.21,.53,.04);
  for(const side of [-1,1]){rod(coat,[side*.27,1.34,0],[side*.43,1.07,.04],.12);rod(coat,[side*.43,1.07,.04],[side*(pirate?.46:.39),.91,.22],.095);ball(skin,side*(pirate?.46:.39),.88,.23,.10,.12,.08);}
  cyl(skin,0,1.52,0,.12,.2);ball(skin,0,1.83,0,.26,.33,.23);for(const side of [-1,1])ball(skin,side*.26,1.82,0,.065,.09,.06);
  ball('#715444',0,1.71,.14,.21,.14,.14);ball(skin,0,1.78,.24,.08,.105,.09);
  for(const side of [-1,1]){eye(side*.095,1.89,.215,.03);tube('#6d4c35',[[side*.05,1.97,.22],[side*.14,1.99,.19]],.015);}
  tube('#6a352d',[[-.075,1.69,.258],[0,1.675,.272],[.075,1.69,.258]],.012);
  if(pirate){
   box('#171c29',-.1,1.9,.25,.13,.115,.035);tube('#191d29',[[-.25,1.91,.06],[-.1,1.93,.27],[.24,2.0,.03]],.018);
   for(const side of [-1,1])tube('#543427',[[0,1.77,.29],[side*.12,1.8,.29],[side*.18,1.76,.25]],.03);
   for(let i=0;i<6;i++)ball('#68452f',Math.sin(i*2.4)*.17,1.57+i%2*.035,.12,.065,.11,.06);
   const brim=shape('#1e2935',[[-.52,2.06],[-.34,2.42],[0,2.20],[.34,2.42],[.52,2.06],[0,2.02]],.32);tube('gold',[[-.5,2.08,.19],[-.33,2.39,.19],[0,2.19,.19],[.33,2.39,.19],[.5,2.08,.19]],.023);ball('cream',0,2.17,.23,.07,.075,.025);for(const side of [-1,1])ball('dark',side*.024,2.18,.25,.014);
   const hoop=ring('gold',.29,1.77,0,.065,.016);hoop.rotation.y=.5;
   box('red',0,.78,.02,.68,.13,.47);box('gold',0,.78,.275,.14,.13,.035);box('dark',0,.78,.3,.085,.065,.02);
   for(const side of [-1,1]){tube('gold',[[side*.16,1.43,.2],[side*.27,1.28,.21],[side*.18,.88,.25]],.015);for(let i=0;i<3;i++)ball('gold',side*.25,.94+i*.13,.2,.018);}
   rod('silver',[.46,.92,.23],[.68,1.52,.23],.027);rod('gold',[.34,.99,.23],[.59,.90,.23],.026);
  }else{
   const brim=cyl('#9a854e',0,2.08,0,.43,.045);ball('#7e7950',0,2.20,0,.28,.2,.27);const band=ring('#514a37',0,2.12,0,.28,.027);band.rotation.x=Math.PI/2;
   for(const side of [-1,1])box('#405d38',side*.20,1.04,.22,.15,.19,.04);for(const y of [.86,1.02,1.18,1.34])ball('tan',0,y,.27,.016);
   tapered('#7c502e',[[.39,.88,.23],[.6,1.5,.18],[.8,2.2,.12],[1.05,2.68,.04]],[.028,.025,.02,.008]);
   tube('#b2c7c3',[[1.05,2.68,.04],[1.18,1.7,.04],[1.1,.68,.08]],.005);const fish=ball('#78b0b9',1.1,.52,.08,.085,.20,.045);point('#547e87',1.1,.3,.08,.07,.12);eye(1.13,.61,.12,.012);
   cyl('silver',-.53,.31,.1,.19,.37);cyl('dark',-.53,.505,.1,.16,.012);const handle=ring('silver',-.53,.59,.1,.18,.012);box('#b79c62',-.18,1.08,.27,.05,.38,.03);
  }
 }
 function animal(kind){
  const cat=['lynx','panther'].includes(kind),cow=kind==='cow',ram=kind==='ram',rhino=kind==='rhino',kang=kind==='kangaroo',c=kind==='panther'?'#243748':cow?'cream':ram?'cream':rhino?'#829496':'#cf8d48';
  if(ram){
   ball('#c6bbaa',-.02,.91,0,.68,.40,.34);for(let i=0;i<72;i++){const a=i*2.399,r=Math.sqrt(i/72),x=(i%9-4)*.135,y=.91+Math.cos(a)*.32,z=Math.sin(a)*.3;ball(i%3?'#e4dece':'#cfc4af',x,y,z,.135,.13,.12);}
   for(const x of [-.42,.4])for(const z of [-.21,.21]){rod('#8f7e69',[x,.83,z],[x,.22,z],.085);box('#4b4237',x,.13,z,.16,.20,.23);}
   ball('#ae9b7d',.60,1.24,0,.27,.34,.23);ball('#c0ad90',.79,1.08,.02,.23,.16,.20);ball('#665642',.95,1.12,.02,.055,.04,.06);eye(.72,1.34,.21,.037);
   for(const side of [-1,1]){ball('#ad9474',.43,1.43,side*.31,.18,.07,.09);const pts=Array.from({length:36},(_,i)=>{const a=-.2+i/35*Math.PI*2.1,r=.33*(1-i/48);return [.52+Math.cos(a)*r,1.39+Math.sin(a)*r,side*(.29+i/35*.035)];});tapered('#bd9865',pts,[.12,.105,.075,.02]);for(let i=0;i<16;i++){const t=i/17,a=-.2+t*Math.PI*2.1,r=.33*(1-t*35/48);ball('#94774e',.52+Math.cos(a)*r,1.39+Math.sin(a)*r,side*.39,.025,.025,.012);}}
   ball('#e5dece',-.70,.96,0,.14,.12,.10);return;
  }
  if(kang){
   ball(c,-.12,.91,0,.36,.67,.29);ball('tan',.1,.94,.18,.24,.46,.13);rod(c,[.04,1.3,0],[.22,1.72,0],.17);ball(c,.29,1.89,0,.25,.3,.22);ball('tan',.51,1.77,.02,.22,.12,.17);ball('dark',.67,1.79,.02,.055,.05,.08);
   for(const z of [-.17,.17]){const e=ball(c,.2,2.25,z,.085,.36,.065);e.rotation.z=-.22;ball('pink',.21,2.28,z+.015,.045,.24,.035);ball(c,-.32,.52,z,.3,.37,.19);rod(c,[-.27,.39,z],[-.05,.17,z],.085);ball(c,.11,.08,z,.35,.08,.12);tube(c,[[.15,1.35,z],[.36,1.16,z*1.6],[.26,1.03,z*1.7]],.055);}
   eye(.38,1.98,.2,.043);tube(c,[[-.36,.74,0],[-.85,.29,0],[-1.28,.08,0]],.12);ball('brown',.14,.91,.29,.2,.17,.025);return;
  }
  ball(c,0,.91,0,rhino?.91:.69,rhino?.48:.38,rhino?.44:.32);ball(c,.48,1.02,0,rhino?.42:.28,.4,.32);
  for(const x of [-.46,.42])for(const z of [-.24,.24]){ball(c,x,.72,z,rhino?.21:.12,.3,rhino?.2:.12);rod(c,[x,.73,z],[x+(x<0?-.06:.04),.19,z],rhino?.12:.07);ball(rhino?'grey':cow||ram?'dark':c,x,.13,z+.035,rhino?.17:.12,.11,.16);if(cat)for(let i=-1;i<=1;i++)rod('cream',[x+i*.04,.12,z+.14],[x+i*.04,.16,z+.17],.008);}
  ball(c,.65,1.27,0,rhino?.43:.3,rhino?.3:.29,rhino?.29:.26);ball(cow?'pink':rhino?'grey':'cream',.85,1.12,.02,rhino?.34:.22,.15,rhino?.26:.21);ball(cat?'pink':'dark',1.01,1.17,.02,.055,.04,.07);eye(.76,1.36,.23,.043);
  for(const z of [-.2,.2]){if(cat){const e=point(c,.53,1.61,z,.145,.32);e.rotation.z=.16;point('pink',.54,1.62,z+.015,.075,.19);}else{ball(c,.45,1.51,z*1.5,.17,.1,.1);ball('pink',.46,1.52,z*1.6,.1,.055,.055);}}
  if(cat){ball('cream',.66,1.12,.23,.13,.14,.08);for(let i=0;i<3;i++)tube('cream',[[.83,1.15,.22],[.89,1.1+i*.06,.37],[1.04,1.07+i*.08,.42]],.007);tube(c,[[-.64,1.02,0],[-1.02,.92,0],[-1.17,1.33,0]],kind==='lynx'?.055:.085);
   for(const z of [-.2,.2])if(kind==='lynx')point('dark',.52,1.86,z,.023,.24);
   for(const side of [-1,1])for(let i=0;i<23;i++){const x=-.5+(i%6)*.18,y=.73+Math.floor(i/6)*.1;ball(kind==='lynx'?'#684932':'#142433',x,y,side*.305,.036,.023,.012);}if(kind==='panther'){ball('gold',.77,1.36,.274,.035,.042,.012);ball('black',.78,1.36,.285,.015,.029,.006);}
  }else if(cow){for(const side of [-1,1]){for(const [x,y,a,b] of [[-.35,1,.22,.18],[.12,.88,.17,.22],[-.04,1.15,.12,.11]])ball('dark',x,y,side*.31,a,b,.018);tube('cream',[[.5,1.49,side*.18],[.43,1.74,side*.25],[.64,1.8,side*.28]],.045);ball('dark',.97,1.15,side*.09,.03,.025,.02);}ball('pink',-.13,.59,0,.24,.1,.2);for(const z of [-.1,.1])rod('pink',[-.2,.57,z],[-.2,.47,z],.027);tube('cream',[[-.7,.98,0],[-.9,.51,0],[-.85,.31,.05]],.032);ball('dark',-.85,.27,.05,.07,.14,.06);
  }else if(ram){for(let i=0;i<34;i++){const a=i*2.4;ball('white',Math.cos(a)*.5,.94+Math.sin(a)*.22,(i%3-1)*.18,.18,.16,.17);}for(const side of [-1,1]){const pts=Array.from({length:24},(_,i)=>{const a=i/23*Math.PI*1.8,r=.24*(1-i/36);return [.53+Math.cos(a)*r,1.41+Math.sin(a)*r,side*.34];});tube('tan',pts,.066);}
  }else if(rhino){point('cream',1.01,1.42,.02,.13,.54).rotation.z=-.25;point('cream',.72,1.55,0,.085,.24);for(const x of [-.15,.4])tube('#667b80',[[x,1.3,-.25],[x+.07,1.36,0],[x,1.3,.25]],.017);for(const z of [-.24,.24])for(let i=-1;i<=1;i++)ball('cream',.43+i*.07,.12,z+.13,.035,.025,.035);tube('grey',[[-.84,1.03,0],[-1.03,.82,0]],.035);}
 }

 switch(id){
 case 'mouth':{
  // Broad continuous lip surfaces follow the supplied 2D smile, with a real cavity.
  const upperOuter=[[-1,.96],[-.78,1.09],[-.4,1.36],[-.18,1.32],[0,1.25],[.18,1.32],[.4,1.36],[.78,1.09],[1,.96]],
   upperInner=[[-1,.96],[-.72,.99],[-.4,1.04],[0,1.02],[.4,1.04],[.72,.99],[1,.96]],
   lowerOuter=[[-1,.96],[-.82,.53],[-.45,.22],[0,.12],[.45,.22],[.82,.53],[1,.96]],
   lowerInner=[[-1,.96],[-.82,.68],[-.4,.48],[0,.44],[.4,.48],[.82,.68],[1,.96]];
  const curve=pts=>new THREE.CatmullRomCurve3(pts.map(([x,y])=>new THREE.Vector3(x,y,0)),false,'centripetal');
  const ui=curve(upperInner),li=curve(lowerInner),opening=new THREE.Shape();
  const rim=[...ui.getPoints(64),...li.getPoints(64).reverse()];rim.forEach((v,i)=>i?opening.lineTo(v.x,v.y):opening.moveTo(v.x,v.y));opening.closePath();
  mesh(new THREE.ExtrudeGeometry(opening,{depth:.16,bevelEnabled:true,bevelSize:.018,bevelThickness:.018,bevelSegments:2}),'#542432',0,0,-.17);
  function lip(outer,inner,color){const a=curve(outer),b=curve(inner),pos=[],index=[],nu=80,nv=12;
   for(let i=0;i<=nu;i++){const u=i/nu,v1=a.getPoint(u),v2=b.getPoint(u);for(let j=0;j<=nv;j++){const v=j/nv,edge=Math.sin(Math.PI*u);pos.push(THREE.MathUtils.lerp(v1.x,v2.x,v),THREE.MathUtils.lerp(v1.y,v2.y,v),.015+Math.sin(Math.PI*v)*.20*edge+.055*v*edge);}}
   for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const k=i*(nv+1)+j;index.push(k,k+1,k+nv+1,k+1,k+nv+2,k+nv+1);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(index);g.computeVertexNormals();const m=material(color).clone();m.side=THREE.DoubleSide;m.roughness=.44;const l=mesh(g,m);l.material=m;
  }
  lip(upperOuter,upperInner,'#d74869');lip(lowerOuter,lowerInner,'#ec7185');
  // Teeth form one gentle arch, recessed behind the lips; fine seams avoid a picket-fence smile.
  const teeth=new THREE.Shape();teeth.moveTo(-.87,.98);teeth.quadraticCurveTo(0,1.14,.87,.98);teeth.quadraticCurveTo(.75,.79,.64,.78);teeth.quadraticCurveTo(0,.66,-.64,.78);teeth.quadraticCurveTo(-.75,.79,-.87,.98);
  mesh(new THREE.ExtrudeGeometry(teeth,{depth:.045,bevelEnabled:true,bevelSize:.018,bevelThickness:.012,bevelSegments:3}),'#fff6df',0,0,-.015);
  for(const x of [-.65,-.4,0,.4,.65]){const top=1.04-.09*x*x,bottom=.73+.12*x*x;tube('#dbc9b8',[[x,top,.048],[x*.99,bottom,.048]],.004);}
  const tongue=new THREE.Shape();tongue.moveTo(-.69,.55);tongue.bezierCurveTo(-.52,.83,-.18,.79,0,.65);tongue.bezierCurveTo(.23,.78,.49,.8,.69,.55);tongue.quadraticCurveTo(0,.35,-.69,.55);
  mesh(new THREE.ExtrudeGeometry(tongue,{depth:.06,bevelEnabled:true,bevelSize:.022,bevelThickness:.02,bevelSegments:3}),'#f18c87',0,0,-.025);
  tube('#ffd0b6',[[-.55,.28,.105],[-.28,.2,.13],[0,.18,.14],[.28,.2,.13],[.52,.28,.105]],.013);
  tube('#f7b7ab',[[-.63,1.17,.105],[-.44,1.29,.135],[-.25,1.28,.14]],.012);break;}
 case 'radio':box('teal',0,.7,0,1.7,1.15,.55);ball('dark',-.4,.65,.3,.37,.37,.045);for(let i=0;i<5;i++)rod('grey',[-.64,.4+i*.12,.35],[-.17,.4+i*.12,.35],.018);box('cream',.4,.92,.3,.5,.21,.03);ring('gold',.4,.56,.31,.16,.04);rod('silver',[.55,1.3,0],[.9,2,0],.025);tube('dark',[[-.55,1.3,0],[-.55,1.55,0],[.48,1.55,0],[.48,1.3,0]],.06);break;
 case 'rainbow':for(const [i,c] of ['red','orange','gold','green','blue','purple'].entries()){const r=1-i*.11,pts=Array.from({length:25},(_,j)=>{const a=Math.PI-j*Math.PI/24;return [Math.cos(a)*r,.2+Math.sin(a)*r,0];});tube(c,pts,.062);}for(const s of [-1,1])for(let i=0;i<3;i++)ball('white',s*.86+(i-1)*.16,.2,0,.21,.16,.2);break;
 case 'crayfish':ball('red',0,.7,0,.25,.5,.18);for(let i=0;i<4;i++){ball('orange',0,.33-i*.1,0,.23-i*.035,.1,.16);}for(const s of [-1,1]){eye(s*.13,1.16,.13,.045);rod('red',[s*.16,.85,0],[s*.5,1.2,0],.065);ball('red',s*.64,1.34,0,.19,.29,.14);tube('orange',[[s*.15,1.1,0],[s*.27,1.48,0],[s*.38,1.64,0]],.02);for(let i=0;i<3;i++)tube('red',[[s*.15,.7-i*.15,0],[s*.43,.78-i*.17,0],[s*.57,.61-i*.18,0]],.025);}break;
 case 'frame':for(const x of [-.7,.7])box('gold',x,.9,0,.17,1.75,.24);for(const y of [.08,1.72])box('gold',0,y,0,1.5,.17,.24);for(const x of [-.7,.7])for(const y of [.08,1.72])ball('orange',x,y,.02,.15,.15,.16);break;
 case 'shell':{
  // One continuous scallop fan, with radiating flutes and a scalloped edge.
  const positions=[],indices=[],normals=[],rows=28,cols=88;
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){const a=-1.12+i/cols*2.24,t=j/rows,r=.15+t*(1.38+.045*Math.cos(a*34));positions.push(Math.sin(a)*r,.12+Math.cos(a)*r,.07+Math.sin(t*Math.PI)*.24+Math.cos(a*34)*.035*t);}
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const n=j*(cols+1)+i;indices.push(n,n+1,n+cols+1,n+1,n+cols+2,n+cols+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();const fan=mesh(g,'#f1b1b8');fan.material=material('#f1b1b8').clone();fan.material.side=THREE.DoubleSide;
  for(let i=0;i<17;i++){const a=-1.1+i/16*2.2,pts=Array.from({length:18},(_,k)=>{const t=k/17,r=.17+t*1.35;return [Math.sin(a)*r,.12+Math.cos(a)*r,.09+Math.sin(t*Math.PI)*.24+.035*t];});tube(i%2?'#f7d8b8':'#d783a2',pts,.022);}
  const edge=Array.from({length:90},(_,i)=>{const a=-1.12+i/89*2.24,r=1.53+.045*Math.cos(a*34);return [Math.sin(a)*r,.12+Math.cos(a)*r,.075+Math.cos(a*34)*.035];});tube('#ffe6d3',edge,.028);
  ball('#eaa6b5',-.22,.22,.03,.25,.19,.11);ball('#eaa6b5',.22,.22,.03,.25,.19,.11);ball('cream',0,.25,.27,.12);break;}
 case 'sink':{
  // Ceramic pedestal and a genuinely hollow basin, rather than a filled blue oval.
  const profile=[[0,0],[.32,0],[.35,.08],[.23,.17],[.17,.65],[.23,.86]];
  mesh(new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),40),'white');
  const bowl=[[.10,.88],[.30,.9],[.58,1.02],[.72,1.19],[.73,1.25],[.67,1.28],[.60,1.20],[.45,1.08],[.23,1.01],[.07,1.0]];
  const basin=mesh(new THREE.LatheGeometry(bowl.map(([r,y])=>new THREE.Vector2(r,y)),64),'#e7f2ef');basin.scale.z=.78;
  const rim=ring('white',0,1.25,0,.70,.043);rim.rotation.x=Math.PI/2;rim.scale.y=.78;
  box('white',0,1.17,-.43,1.05,.17,.24);
  tube('silver',[[0,1.22,-.43],[0,1.68,-.43],[0,1.79,-.23],[0,1.73,.01],[0,1.57,.05]],.052);
  for(const side of [-1,1]){cyl('silver',side*.35,1.32,-.43,.07,.15);rod('silver',[side*.35-.12,1.40,-.43],[side*.35+.12,1.40,-.43],.028);ball(side<0?'red':'blue',side*.35,1.43,-.43,.026);}
  cyl('silver',0,1.015,0,.07,.012);for(let i=0;i<5;i++){const a=i/5*Math.PI*2;ball('dark',Math.sin(a)*.035,1.024,Math.cos(a)*.035,.007,.003,.007);}
  break;}
 case 'racket':{
  const rim=ring('navy',0,1.42,0,.49,.038);rim.scale.y=1.30;
  const edge=ring('blue',0,1.42,.012,.49,.014);edge.scale.y=1.30;
  for(let i=-5;i<=5;i++){const x=i*.078,h=.60*Math.sqrt(Math.max(0,1-(x/.455)**2));rod('cream',[x,1.42-h,0],[x,1.42+h,0],.004);}
  for(let i=-7;i<=7;i++){const y=i*.078,w=.455*Math.sqrt(Math.max(0,1-(y/.60)**2));rod('cream',[-w,1.42+y,.002],[w,1.42+y,.002],.004);}
  for(const side of [-1,1])rod('navy',[side*.21,.85,0],[0,.49,0],.028);
  rod('silver',[0,.48,0],[0,.66,0],.022);
  cyl('navy',0,.26,0,.055,.48);ball('navy',0,.025,0,.064,.035,.064);
  for(let i=0;i<10;i++){const band=ring('grey',0,.055+i*.041,0,.057,.006);band.rotation.x=Math.PI/2;}
  break;}

 case 'rocket':cyl('silver',0,.95,0,.31,1.3);point('red',0,1.82,0,.31,.45);ball('blue',0,1.22,.3,.16,.16,.045);ring('gold',0,1.22,.33,.17,.025);for(let i=0;i<3;i++){const a=i*Math.PI*2/3,g=new THREE.Group();g.rotation.y=a;root.add(g);const fin=mesh(cone,'blue',.34,.4,0,.24,.7,.13,g);fin.rotation.z=-.3;}point('orange',0,.08,0,.18,.5).rotation.z=Math.PI;break;
 case 'comb':{
  // Rounded paddle brush, with a substantial handle and dense short bristles.
  const brush=new THREE.Group();root.add(brush);brush.rotation.z=-.42;
  ball('#d18a3d',0,1.35,0,.43,.65,.14,brush);
  ball('#efb95b',0,1.36,.055,.40,.61,.12,brush);
  ball('#354e69',0,1.37,.15,.34,.53,.065,brush);
  box('#db9947',0,.42,0,.21,.9,.19,brush);ball('#edb562',0,.04,0,.115,.14,.10,brush);
  for(let row=0;row<8;row++)for(let col=0;col<5;col++){
   const x=(col-2)*.12,y=.94+row*.12;if((x/.33)**2+((y-1.37)/.52)**2>.91)continue;
   rod('#607b94',[x,y,.18],[x,y,.36],.016,brush);ball('#e6c891',x,y,.37,.025,.025,.026,brush);
  }
  tube('#f8d68b',[[-.22,1.77,.12],[-.30,1.6,.15],[-.31,1.36,.16]],.018,brush);break;}

 case 'robot':box('blue',0,.86,0,.8,.7,.5);box('silver',0,1.57,0,.88,.62,.57);for(const s of [-1,1]){eye(s*.22,1.64,.3,.07);rod('silver',[s*.45,1.04,0],[s*.67,.65,0],.1);box('navy',s*.23,.3,0,.22,.48,.27);ball('dark',s*.23,.08,.1,.19,.1,.25);}rod('silver',[0,1.88,0],[0,2.12,0],.03);ball('red',0,2.16,0,.08);box('dark',0,1.42,.31,.39,.07,.025);for(const x of [-.22,0,.22])ball('gold',x,.94,.27,.06);break;
 case 'horns':{
  ball('#eee2be',0,.44,0,.37,.31,.17);for(const side of [-1,1])tapered('#d8bf8b',[[side*.21,.48,0],[side*.61,.73,0],[side*.89,1.17,-.03],[side*.94,1.56,0],[side*.75,1.87,.04]],[.20,.17,.13,.07,.006],true);break;}
 case 'rose':{
  tapered('green',[[0,0,0],[-.04,.7,0],[0,1.32,0]],[.035,.035,.025]);leaf(.16,.6,0,-.8);leaf(-.16,.9,0,.8);
  for(let layer=0;layer<3;layer++)for(let i=0;i<7;i++){const a=i/7*Math.PI*2+layer*.6,r=.11+layer*.10,o=ball(layer===2?'#e65379':layer===1?'#d83966':'#b92850',Math.cos(a)*r,1.36+layer*.015,Math.sin(a)*r,.18,.16,.07);o.rotation.set(.45+layer*.3,-a,0);}
  const pts=Array.from({length:36},(_,i)=>{const a=i/35*Math.PI*4,r=.015+i/35*.11;return [Math.cos(a)*r,1.50,Math.sin(a)*r];});tube('#f07899',pts,.025);break;}
 case 'skates':{
  for(const side of [-1,1]){const x=side*.48,c=side<0?'#266ea1':'#cd4966';ball(c,x,.57,.11,.28,.23,.43);box(c,x,.84,-.13,.49,.59,.43);const cuff=ring('dark',x,1.13,-.13,.22,.035);cuff.rotation.x=Math.PI/2;cuff.scale.y=.8;ball('dark',x,1.115,-.13,.17,.015,.14);box('silver',x,.27,.07,.35,.10,.93);
   for(let i=0;i<4;i++){const z=-.27+i*.23,w=cyl('navy',x,.14,z,.14,.13);w.rotation.z=Math.PI/2;for(const edge of [-1,1]){const hub=cyl('silver',x+edge*.075,.14,z,.065,.012);hub.rotation.z=Math.PI/2;}}
   for(let i=0;i<4;i++){const y=.62+i*.09,z=.46-i*.11;rod('cream',[x-.13,y,z],[x+.13,y+.075,z-.10],.013);rod('cream',[x+.13,y,z],[x-.13,y+.075,z-.10],.013);}
   box('dark',x,.97,.11,.49,.075,.06);box('gold',x+.14,1,.15,.085,.11,.04);tube('white',[[x-.23,.47,.35],[x,.43,.51],[x+.23,.47,.35]],.018);
  }break;}
 case 'diamond':case 'ruby':{const gem=mesh(new THREE.OctahedronGeometry(.8,0),id==='ruby'?'red':'blue',0,.9,0);gem.scale.set(id==='diamond'?.78:1,1.2,.6);const halo=ring('gold',0,.9,0,.76,.025);halo.rotation.z=Math.PI/4;halo.scale.y=1.2;break;}
 case 'shirt':{
  const c='#4d97c5';const torso=mesh(new THREE.LatheGeometry([[0,.20],[.40,.20],[.42,.4],[.40,.9],[.40,1.2],[.30,1.4],[.17,1.49]].map(([r,y])=>new THREE.Vector2(r,y)),40),c);torso.scale.z=.48;
  for(const side of [-1,1]){tapered(c,[[side*.30,1.35,0],[side*.57,1.19,0],[side*.70,.87,0],[side*.82,.49,.02]],[.19,.17,.13,.12]);const cuff=box('#87bed9',side*.82,.49,.02,.26,.17,.28);cuff.rotation.z=side*.3;ball('gold',side*.82,.50,.17,.022);}
  const neck=ring('#b5d7e3',0,1.51,0,.17,.045);neck.rotation.x=Math.PI/2;neck.scale.y=.65;
  const l=shape('#a8d1e5',[[-.20,1.55],[-.03,1.39],[-.16,1.20],[-.31,1.48]],.07);l.position.z=.19;const r=shape('#a8d1e5',[[.20,1.55],[.31,1.48],[.16,1.20],[.03,1.39]],.07);r.position.z=.19;
  box('#70afd0',0,.86,.21,.08,1.1,.035);for(let i=0;i<6;i++)ball('cream',0,.38+i*.17,.245,.023,.023,.012);box('#5da1c8',.23,1.04,.19,.20,.23,.055);tube('#b8d9e8',[[.13,1.15,.23],[.33,1.15,.23]],.010);tube('#b8d9e8',[[-.37,.19,.18],[0,.17,.19],[.37,.19,.18]],.008);break;}
 case 'sundress':{
  const dress=mesh(new THREE.LatheGeometry([[0,.08],[.75,.08],[.70,.23],[.48,.70],[.26,1.10],[.32,1.45]].map(([r,y])=>new THREE.Vector2(r,y)),48),'teal');dress.scale.z=.5;
  for(const side of [-1,1]){box('teal',side*.23,1.56,0,.12,.38,.20);tube('gold',[[side*.23,1.37,.17],[side*.24,1.65,.1],[side*.23,1.70,-.06]],.012);}
  const belt=ring('gold',0,1.10,0,.27,.025);belt.rotation.x=Math.PI/2;belt.scale.y=.5;
  for(let i=0;i<8;i++){const a=i*Math.PI/4;const pts=Array.from({length:15},(_,j)=>{const t=j/14,r=.27+t*.47;return [Math.sin(a)*r,1.10-t,Math.cos(a)*r*.5];});tube('#6bbcb0',pts,.01);}
  for(let i=0;i<7;i++){const x=-.48+i*.16,y=.24+(i%2)*.14;ball('gold',x,y,.30,.03);}break;}
 case 'ruble':{const coin=cyl('gold',0,.9,0,.78,.2);coin.rotation.x=Math.PI/2;rod('cream',[-.2,.35,.13],[-.2,1.5,.13],.05);tube('cream',[[-.2,1.45,.13],[.35,1.45,.13],[.4,.99,.13],[-.2,.99,.13]],.055);rod('cream',[-.38,.73,.13],[.18,.73,.13],.04);break;}
 case 'fish':{
  ball('#ed9e39',0,.85,0,.68,.37,.22);ball('#efbd5c',.48,.88,0,.27,.29,.20);
  const tail=shape('#d96535',[[-.55,.86],[-1.02,1.24],[-.91,.85],[-1.04,.48]],.09);tube('#f8c56d',[[-.55,.86,.06],[-.99,1.20,.06]],.012);tube('#f8c56d',[[-.55,.86,.06],[-1.01,.50,.06]],.012);
  shape('#db7332',[[-.30,1.14],[-.20,1.48],[.04,1.40],[.30,1.12]],.055);shape('#df7d39',[[-.15,.54],[.02,.27],[.29,.55]],.055);
  for(const side of [-1,1]){eye(.43,1.0,side*.18,.065);const fin=shape('#edb052',[[-.03,.86],[-.32,.56],[.24,.71]],.035);fin.position.z=side*.25;fin.rotation.y=side*.22;tube('#bb682c',[[.29,1.07,side*.19],[.20,.89,side*.22],[.27,.68,side*.18]],.014);for(let j=0;j<3;j++)for(let i=0;i<5;i++){const x=-.40+i*.125+(j%2)*.04,y=.69+j*.13;const sc=ring('#f8d77a',x,y,side*.215,.047,.006);sc.scale.y=.8;}}
  const lips=ring('#d8753f',.70,.85,0,.055,.022);lips.rotation.y=Math.PI/2;break;}
 case 'pen':cyl('blue',0,.92,0,.12,1.5);point('gold',0,.1,0,.12,.3).rotation.z=Math.PI;cyl('silver',0,1.72,0,.13,.25);rod('gold',[.14,1.8,0],[.14,1.25,0],.025);break;
 case 'fisherman':case 'pirate':person(id);break;
 case 'market':for(const x of [-.75,.75])rod('brown',[x,0,0],[x,1.5,0],.06);box('brown',0,.5,0,1.7,.68,.75);box('cream',0,.87,0,1.8,.12,.85);for(let i=0;i<7;i++){const canopy=box(i%2?'red':'cream',-.75+i*.25,1.58,0,.26,.12,1.15);canopy.rotation.x=.15;}for(let i=0;i<6;i++)ball(i%2?'orange':'green',-.6+i*.24,1,0,.13);break;
 case 'magpie':ball('dark',0,.85,0,.42,.53,.27);ball('white',0,.82,.22,.3,.37,.07);ball('dark',0,1.43,0,.26);eye(.11,1.47,.23,.04);point('gold',0,1.34,.35,.09,.3).rotation.x=Math.PI/2;for(const s of [-1,1]){ball('navy',s*.3,.94,0,.14,.4,.2);rod('brown',[s*.15,.39,0],[s*.15,.1,.04],.035);}tube('dark',[[0,.6,-.13],[0,.15,-.6],[0,.05,-.8]],.1);break;
 case 'cockroach':case 'ant':{const c=id==='ant'?'brown':'orange';for(let i=0;i<3;i++)ball(c,0,.4,.4-i*.38,i===1?.18:.28,.2,i===1?.23:.34);for(const s of [-1,1]){eye(s*.11,.52,.65,.035);tube(c,[[s*.11,.55,.57],[s*.28,.83,.78],[s*.4,.83,.9]],.022);for(let i=0;i<3;i++)tube(c,[[s*.13,.43,.29-i*.31],[s*.49,.3,.4-i*.32],[s*.7,.05,.35-i*.36]],.025);}break;}
 case 'currant':tube('green',[[0,.1,0],[0,1.6,0],[.2,1.8,0]],.04);for(let i=0;i<13;i++){const a=i*2.4;ball('purple',Math.sin(a)*(.16+i%2*.08),.3+i*.085,Math.cos(a)*.22,.13);}leaf(.3,1.6,0,-.9);leaf(-.25,1.5,0,.8);break;
 case 'pyramid':for(let i=0;i<6;i++){const r=ring(['purple','blue','teal','green','gold','red'][i],0,.16+i*.23,0,.53-i*.075,.11);r.rotation.x=Math.PI/2;}ball('gold',0,1.61,0,.13);break;
 case 'feather':{
  const pts=[[-.02,.08],[.20,.26],[.43,.67],[.42,1.18],[.20,1.65],[.04,1.83],[-.17,1.6],[-.36,1.20],[-.34,.73],[-.14,.28]];const vane=shape('#e8d8ba',pts,.045);vane.rotation.z=-.08;
  tube('#ad905c',[[0,.02,.055],[-.03,.68,.055],[0,1.35,.055],[.04,1.83,.03]],.018);for(let i=0;i<20;i++){const y=.28+i*.069,w=Math.sin((y-.15)/1.7*Math.PI)*.34;for(const side of [-1,1])tube('#cbb995',[[0,y,.07],[side*w*.7,y+.14,.068],[side*w,y+.23,.04]],.006);}break;}
 case 'drum':cyl('red',0,.65,0,.64,.95);cyl('cream',0,1.15,0,.65,.06);for(const y of [.16,1.15]){const r=ring('gold',0,y,0,.65,.035);r.rotation.x=Math.PI/2;}for(let i=0;i<10;i++){const a=i*Math.PI/5,b=(i+1)*Math.PI/5;tube('gold',Array.from({length:10},(_,j)=>{const t=j/9,k=a+(b-a)*t;return [Math.cos(k)*.675,.18+t*.95,Math.sin(k)*.675];}),.02);}rod('brown',[-.6,1.22,-.3],[.6,1.45,.3],.035);rod('brown',[-.6,1.45,.3],[.6,1.22,-.3],.035);break;
 case 'guitar':ball('brown',0,.53,0,.49,.5,.17);ball('orange',0,.95,0,.38,.4,.16);box('brown',0,1.62,0,.14,1.15,.1);box('gold',0,2.22,0,.24,.35,.13);ball('dark',0,.88,.17,.16,.16,.025);for(let i=0;i<5;i++)rod('cream',[(i-2)*.025,.35,.2],[(i-2)*.025,2.23,.12],.005);for(const s of [-1,1])for(let i=0;i<3;i++)ball('silver',s*.17,2.12+i*.1,0,.04);break;
 case 'mountain':point('grey',0,.9,0,.9,1.8);point('white',0,1.5,0,.31,.62);point('blue',-.7,.45,-.2,.58,.9);break;
 case 'camera':box('navy',0,.8,0,1.5,.95,.55);box('grey',-.43,1.28,0,.34,.17,.35);const lens=cyl('dark',.2,.8,.42,.39,.5);lens.rotation.x=Math.PI/2;ball('blue',.2,.8,.69,.27,.27,.04);ring('silver',.2,.8,.7,.31,.035);box('cream',-.44,.98,.3,.25,.22,.025);ball('red',.48,1.3,0,.08);break;
 case 'headlights':for(const s of [-1,1]){ball('silver',s*.48,.7,0,.37,.45,.2);ball('cream',s*.48,.7,.18,.3,.36,.045);for(let i=0;i<3;i++)rod('gold',[s*.48-.22,.56+i*.13,.23],[s*.48+.22,.56+i*.13,.23],.012);}box('navy',0,.27,0,1.65,.12,.3);break;
 case 'burrow':ball('green',0,.57,0,.98,.65,.7);ball('brown',0,.34,.63,.4,.44,.12);ball('dark',0,.31,.74,.3,.34,.045);for(let i=0;i<9;i++){const a=i*Math.PI/8;ball('tan',Math.cos(a)*.4,.26+Math.sin(a)*.47,.75,.085);}break;
 case 'box':box('orange',0,.65,0,1.1,1.1,1);box('gold',0,1.25,0,1.2,.16,1.1);box('red',0,.65,.52,.16,1.1,.025);box('red',0,1.34,0,1.2,.025,.16);for(const s of [-1,1]){const bow=ring('red',s*.2,1.51,0,.23,.055);bow.rotation.y=s*.4;bow.scale.y=.6;}break;
 case 'corn':ball('gold',0,.9,0,.3,.8,.3);for(let j=0;j<10;j++)for(let i=0;i<8;i++){const a=i*Math.PI/4;ball(j%2?'gold':'orange',Math.sin(a)*.29,.3+j*.13,Math.cos(a)*.29,.075,.075,.055);}for(const s of [-1,1]){const l=leaf(s*.24,.6,0,-s*.45);l.scale.y*=2;}break;
 case 'crown':{
  const band=mesh(new THREE.CylinderGeometry(.63,.60,.25,48,1,true),'gold',0,.38,0);for(const y of [.26,.50]){const r=ring('gold',0,y,0,.62,.045);r.rotation.x=Math.PI/2;}
  const verts=[],indices=[];for(let i=0;i<=64;i++){const a=i/64*Math.PI*2,peak=.53+Math.pow(Math.max(0,Math.cos(a*8)),2)*.50;verts.push(Math.cos(a)*.63,.48,Math.sin(a)*.63,Math.cos(a)*.68,peak,Math.sin(a)*.68);if(i<64){const n=i*2;indices.push(n,n+2,n+1,n+1,n+2,n+3);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));g.setIndex(indices);g.computeVertexNormals();const tips=mesh(g,'gold');tips.material=material('gold').clone();tips.material.side=THREE.DoubleSide;
  for(let i=0;i<8;i++){const a=i*Math.PI/4;ball('gold',Math.cos(a)*.68,1.02,Math.sin(a)*.68,.04);ball(i%2?'red':'blue',Math.cos(a)*.64,.4,Math.sin(a)*.64,.075,.09,.04);}break;}
 case 'road':box('dark',0,.08,0,1.3,.14,2);for(const x of [-.7,.7])box('grey',x,.1,0,.1,.2,2);for(let i=0;i<4;i++)box('cream',0,.16,-.75+i*.5,.07,.02,.24);break;
 case 'lynx':case 'panther':case 'ram':case 'rhino':case 'kangaroo':case 'cow':animal(id);break;
 default:throw new Error('Missing rink model: '+id);
 }

 if(id==='radio'){for(let i=0;i<17;i++){const a=i*2.4,r=Math.sqrt(i/17)*.28;ball('silver',-.4+Math.cos(a)*r,.65+Math.sin(a)*r,.356,.012,.012,.005);}for(const x of [.25,.37,.49,.61])rod('dark',[x,.87,.325],[x,.97,.325],.009);ball('gold',.4,.56,.36,.105,.105,.02);box('silver',0,.17,.3,1.42,.06,.025);}
 if(id==='robot'){for(const x of [-.28,.28])for(const y of [.65,1.09])ball('silver',x,y,.27,.025);box('dark',0,.77,.27,.38,.15,.035);for(const x of [-.11,0,.11])box('teal',x,.78,.3,.05,.06,.02);for(const side of [-1,1]){cyl('gold',side*.49,1.59,0,.08,.25);ball('silver',side*.67,.65,0,.12);}}
 if(id==='cockroach'){ball('brown',0,.53,-.2,.26,.055,.55);tube('dark',[[0,.59,.22],[0,.6,-.5]],.012);for(const side of [-1,1])for(let i=0;i<4;i++)tube('tan',[[0,.59,.1-i*.15],[side*.21,.56,.02-i*.15]],.009);}
 if(id==='guitar'){for(let i=0;i<10;i++)rod('silver',[-.065,1.19+i*.09,.062],[.065,1.19+i*.09,.062],.008);ring('gold',0,.88,.2,.18,.022);box('cream',0,.39,.2,.3,.055,.035);}

 if(id==='camera'){for(let i=0;i<18;i++){const a=i*Math.PI/9;ball('grey',.2+Math.cos(a)*.32,.8+Math.sin(a)*.32,.7,.018);}tube('brown',[[-.7,.9,0],[-.95,1.4,-.08],[.9,1.5,-.08],[.72,.92,0]],.022);}
 if(id==='frame'){for(const x of [-.7,.7])for(const y of [.08,1.72]){ring('cream',x,y,.14,.085,.018);ball('blue',x,y,.17,.04);}}




 if(id==='burrow')for(let i=0;i<5;i++){const a=i*Math.PI/4;ball('grey',Math.cos(a)*.5,.12,.7+Math.sin(a)*.07,.1,.07,.08);}
 if(id==='racket'){for(let i=0;i<7;i++)ring('cream',0,.1+i*.06,0,.079,.009).rotation.x=Math.PI/2;}
 if(id==='rocket'){for(const y of [.48,.72,1.45]){const r=ring('dark',0,y,0,.314,.012);r.rotation.x=Math.PI/2;}for(let i=0;i<8;i++){const a=i*Math.PI/4;ball('silver',Math.cos(a)*.315,1.45,Math.sin(a)*.315,.018);}}


 if(id==='diamond'||id==='ruby'){const outer=ring('cream',0,.9,.16,.60,.014);outer.rotation.z=Math.PI/4;outer.scale.y=1.2;}
 if(id==='pen'){for(let i=0;i<6;i++)ring('silver',0,.4+i*.06,0,.122,.01).rotation.x=Math.PI/2;}
 if(id==='market'){for(let i=0;i<5;i++)box('#8e5e3a',-.65+i*.32,.5,.39,.025,.60,.02);for(let i=0;i<6;i++){ball('red',-.6+i*.24,1.04,.22,.075);rod('green',[-.6+i*.24,1.10,.22],[-.57+i*.24,1.16,.22],.012);}}
 if(id==='magpie'){for(const side of [-1,1])for(let i=0;i<4;i++)tube('#5483a1',[[side*.24,1.13,.18],[side*(.34+i*.025),.72,.15]],.012);for(const x of [-.15,.15])for(let i=-1;i<=1;i++)rod('brown',[x,.11,.04],[x+i*.05,.05,.18],.016);}
 if(id==='ant'){for(let i=0;i<4;i++)tube('tan',[[-.2,.48,-.25+i*.06],[0,.59,-.3+i*.06],[.2,.48,-.25+i*.06]],.012);}
 if(id==='currant'){for(let i=0;i<13;i++){const a=i*2.4;ball('#493d68',Math.sin(a)*(.16+i%2*.08),.3+i*.085,Math.cos(a)*.22+.12,.025);}}
 if(id==='pyramid'){cyl('brown',0,.08,0,.15,.15);}
 if(id==='drum'){for(let i=0;i<10;i++){const a=i*Math.PI/5;ball('silver',Math.cos(a)*.65,1.14,Math.sin(a)*.65,.025);}ball('tan',.6,1.45,.3,.07);ball('tan',-.6,1.45,.3,.07);}
 if(id==='mountain'){tapered('white',[[-.6,.6,.35],[-.25,1.40,.1],[0,1.79,0]],[.035,.10,.003]);}
 if(id==='headlights'){for(const side of [-1,1]){ring('silver',side*.48,.7,.22,.34,.03).scale.y=1.2;for(const x of [-.12,0,.12])rod('white',[side*.48+x,.43,.235],[side*.48+x,.97,.235],.009);}}
 if(id==='box'){for(const side of [-1,1])box('red',side*.56,.65,0,.02,1.1,.16);box('red',0,.65,-.51,.16,1.1,.02);}
 if(id==='corn'){for(const side of [-1,1])tube('#66a243',[[0,.1,.18],[side*.20,.6,.3],[side*.4,1.1,.15]],.022);}

 if(id==='road'){for(const x of [-.73,.73])for(let i=0;i<6;i++)box(i%2?'white':'red',x,.18,-.83+i*.33,.12,.08,.30);}

 if(id==='mouth')for(const part of root.children)part.scale.y*=1.24;
 // Batch parts by material, keeping only a handful of draw calls per collectible.
 root.updateMatrixWorld(true);const batches=new Map();root.traverse(o=>{if(!o.isMesh)return;const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);const key=o.material.uuid;if(!batches.has(key))batches.set(key,{material:o.material,parts:[]});batches.get(key).parts.push(g);});
 const disposable=new Set();root.traverse(o=>{if(o.isMesh&&![sphere,cube,cylinder,cone].includes(o.geometry))disposable.add(o.geometry);});root.clear();for(const {material,parts} of batches.values()){const g=new THREE.BufferGeometry();for(const name of ['position','normal']){const length=parts.reduce((n,p)=>n+p.attributes[name].array.length,0),array=new Float32Array(length);let off=0;for(const p of parts){array.set(p.attributes[name].array,off);off+=p.attributes[name].array.length;}g.setAttribute(name,new THREE.BufferAttribute(array,3));}parts.forEach(p=>p.dispose());const m=new THREE.Mesh(g,material);m.castShadow=true;m.receiveShadow=true;root.add(m);}disposable.forEach(g=>g.dispose());
 const bounds=new THREE.Box3().setFromObject(root),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3()),factor=2.2/Math.max(size.x,size.y,size.z);for(const m of root.children){m.geometry.translate(-center.x,-bounds.min.y,-center.z);m.geometry.scale(factor,factor,factor);m.geometry.computeBoundingSphere();}root.userData.word=id;templates.set(id,root);return root.clone(true);
}
