import * as THREE from './vendor/three.module.js';
// Continuous painted barrel vaults. Every rib ends on a corbel and cornice.
export function addCastleFinishes(parent,scale,ceiling,rooms){
 const root=new THREE.Group();root.name='Painted castle vaults';root.scale.set(1/scale,1,1/scale);parent.add(root);
 const upper=parent.position.y>1,mats=new Map(),M=(c,extra={})=>{const key=c+JSON.stringify(extra);if(!mats.has(key))mats.set(key,new THREE.MeshStandardMaterial({color:c,roughness:.8,...extra}));return mats.get(key)};
 const gold=M('#d7aa4e',{metalness:.48,roughness:.4}),ivory=M('#eddec3'),wood=M('#654025');
 const add=(g,m,x=0,y=0,z=0)=>{const a=new THREE.Mesh(g,m);a.position.set(x,y,z);root.add(a);return a};
 const box=(m,x,y,z,w,h,d)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z);
 const tube=(points,r,mat)=>add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),48,r,6,false),mat);
 let vaultCount=0;
 for(const [cx,cz,w,d] of rooms){
  const x=cx*scale,z=cz*scale,stairs=cx< -12,long=Math.abs(cx)<1||stairs,hw=(stairs?8.115:10.99),hd=long?19.71:9.56,spring=ceiling-1.6;
  const sky=upper?(cx<0?(cz< -5?'#e7d4ee':'#d7e4f0'):(cz< -5?'#d4eee7':'#e3e7d3')):(cx>0&&cz< -5?'#293d69':cx<0&&cz> -5?'#dec7a0':'#efe0c1');
  const surface=M(sky,{side:THREE.DoubleSide}),edge=M(cx>0&&cz< -5&&!upper?'#c5ad70':'#f3e5c9');
  const height=a=>spring+(ceiling-spring)*Math.sqrt(Math.max(0,1-a*a));
  const positions=[],uv=[];const segments=40;
  for(let i=0;i<segments;i++){const a=-1+i*2/segments,b=-1+(i+1)*2/segments;for(const [q,dz] of [[a,-hd],[a,hd],[b,-hd],[b,-hd],[a,hd],[b,hd]]){positions.push(x+q*hw,height(q),z+dz);uv.push((q+1)/2,(dz+hd)/(2*hd));}}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.computeVertexNormals();add(geo,surface).name='Continuous painted ceiling';
  // Wall cornices meet both the roof skin and the rib supports.
  for(const side of [-1,1]){box(ivory,x+side*hw,spring-.08,z,.4,.32,hd*2+.25);box(gold,x+side*(hw-.22),spring-.25,z,.08,.07,hd*2);}
  const bays=Math.ceil(hd*2/5),rows=Array.from({length:bays+1},(_,i)=>-hd+i*hd*2/bays);
  for(const dz of rows){const rib=[];for(let i=0;i<=40;i++){const a=-1+i/20;rib.push([x+a*hw,height(a)-.085,z+dz]);}tube(rib,.105,edge);tube(rib.map(p=>[p[0],p[1]-.11,p[2]]),.025,gold);
   for(const side of [-1,1]){box(ivory,x+side*(hw-.06),spring-.62,z+dz,.42,.9,.5);box(gold,x+side*(hw-.28),spring-.37,z+dz,.06,.065,.54);const corbel=add(new THREE.SphereGeometry(.31,12,8),ivory,x+side*(hw-.13),spring-.97,z+dz);corbel.scale.set(.7,.8,.8);}
   const boss=add(new THREE.SphereGeometry(.15,12,8),gold,x,ceiling-.16,z+dz);boss.scale.y=.5;
  }
  // Connected longitudinal trims create a restrained coffer pattern.
  for(const a of [-.7,-.36,0,.36,.7])tube([[x+a*hw,height(a)-.08,z-hd],[x+a*hw,height(a)-.08,z+hd]],a===0?.045:.025,gold);
  for(let i=0;i<bays;i++){const dz=(rows[i]+rows[i+1])/2;for(const a of [-.53,0,.53]){const rosette=add(new THREE.TorusGeometry(.24,.018,5,20),gold,x+a*hw,height(a)-.11,z+dz);rosette.rotation.x=Math.PI/2;for(let j=0;j<4;j++){const q=j*Math.PI/2;const petal=add(new THREE.SphereGeometry(.1,8,6),gold,x+a*hw+Math.cos(q)*.34,height(a)-.12,z+dz+Math.sin(q)*.34);petal.scale.set(.6,.15,1);}}}
  vaultCount++;
 }
 root.userData.vaults={count:vaultCount,continuous:true,ribsSupported:true};
 root.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;o.layers.set(1)}});return root;
}
