import {organicPineGeometry} from './graphics-polish.js?v=1';
import * as THREE from './vendor/three.module.js';
export const OUTDOOR_BOUNDS={x:78,z:72};
export const forestPathX=z=>Math.sin((z-27)*.09)*4;
export function addWinterLandscape(parent,block){
 const root=new THREE.Group();root.name='Expanded winter woodland';parent.add(root);let seed=74119,treeKey=0;
 const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 const material=(color,extra={})=>new THREE.MeshStandardMaterial({color,roughness:.94,...extra});
 const snow=material('#e7f2f7'),pine=[material('#184e42'),material('#286256'),material('#254f5d')],bark=material('#75533a'),birch=material('#dce5e4'),twig=material('#3c4647');
 const cone=organicPineGeometry(18,3),cylinder=new THREE.CylinderGeometry(1,1,1,12),sphere=new THREE.SphereGeometry(1,18,12),matrix=new THREE.Matrix4(),rotation=new THREE.Quaternion();
 const leaves=sphere.attributes.position;for(let i=0;i<leaves.count;i++){const x=leaves.getX(i),y=leaves.getY(i),z=leaves.getZ(i),k=1+.075*Math.sin(x*9+y*4)*Math.cos(z*8-y*3);leaves.setXYZ(i,x*k,y*k,z*k);}sphere.computeVertexNormals();
 const groups=new Map();function instance(geometry,mat,x,y,z,sx,sy,sz,quaternion=rotation){const key=geometry.uuid+mat.uuid;if(!groups.has(key))groups.set(key,{geometry,mat,items:[],keys:[]});matrix.compose(new THREE.Vector3(x,y,z),quaternion,new THREE.Vector3(sx,sy,sz));groups.get(key).items.push(matrix.clone());groups.get(key).keys.push(treeKey);}
 const hills=[];for(let i=0;i<15;i++){const a=i*Math.PI*2/15,x=Math.cos(a)*(114+rand()*12),z=Math.sin(a)*(103+rand()*16),rx=13+rand()*9,rz=10+rand()*9,h=4+rand()*8;hills.push({x,z,rx,rz,h});instance(sphere,snow,x,-1,z,rx,h,rz);}
 const height=(x,z)=>Math.max(.175,...hills.map(h=>{const d=((x-h.x)/h.rx)**2+((z-h.z)/h.rz)**2;return d<1?-1+h.h*Math.sqrt(1-d):.175}));
 const proxyMat=new THREE.MeshBasicMaterial({visible:false}),proxyGeometry=new THREE.CylinderGeometry(1,1,1,8),trees=[];
 for(let i=0;i<720;i++){
  let x,z;for(let tries=0;tries<50;tries++){const a=rand()*Math.PI*2,r=i<300?36+rand()*37:69+rand()*62;x=Math.cos(a)*r;z=Math.sin(a)*r*.9;if(((Math.abs(x)<11&&z>30&&z<50)||(x>26&&x<60&&z>-2&&z<29))||(z>26&&z<82&&Math.abs(x-forestPathX(z))<4.2))continue;if(trees.some(t=>(t.x-x)**2+(t.z-z)**2<2.6**2))continue;break;}
  if(((Math.abs(x)<11&&z>30&&z<50)||(x>26&&x<60&&z>-2&&z<29))||(z>26&&z<82&&Math.abs(x-forestPathX(z))<4.2))continue;
  const y=height(x,z),H=10+rand()*12,R=.9+rand()*.85,isBirch=i%3===0,green=pine[i%3];treeKey=i+1;trees.push({x,z,H,R,birch:isBirch});
  if(isBirch){
   instance(cylinder,birch,x,y+H*.26,z,.085,H*.52,.085);
   for(let j=0;j<5;j++){const a=j*2.4,r=j===0?0:R*.65,cx=x+Math.cos(a)*r,cz=z+Math.sin(a)*r,cy=y+H*(j===0?.66:.54+(j%2)*.045),ch=H*(j===0?.19:.16);instance(sphere,green,cx,cy,cz,R*(j===0?1.05:.97),ch,R*.95);instance(sphere,snow,cx,cy+ch*.36,cz,R*.94,ch*.72,R*.90);
    const from=new THREE.Vector3(x,y+H*.40,z),to=new THREE.Vector3(cx,cy,cz),direction=to.clone().sub(from),middle=from.clone().add(to).multiplyScalar(.5),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),direction.clone().normalize());instance(cylinder,birch,middle.x,middle.y,middle.z,.045,direction.length(),.045,q);
   }
   for(let j=0;j<6;j++)instance(cylinder,twig,x,y+1+j*.65,z,.087,.07,.087);
  }else{
   instance(cylinder,bark,x,y+H*.27,z,.11,H*.54,.11);
   const layers=i<300?7:5;for(let j=0;j<layers;j++){const t=j/(layers-1),r=R*(1-t*.80),h=H*.34,cy=y+1.3+t*H*.67+h/2;instance(cone,green,x,cy,z,r,h,r);instance(cone,snow,x,cy+h*.12,z,r*.91,h*.80,r*.91);}
  }
  if((x/OUTDOOR_BOUNDS.x)**2+(z/OUTDOOR_BOUNDS.z)**2<.98){block(x,z,R*1.35,R*1.35);const proxy=new THREE.Mesh(proxyGeometry,proxyMat);proxy.position.set(x,y+H*.25,z);proxy.scale.set(R*.72,H*.5,R*.72);proxy.userData.dynamic=true;root.add(proxy);}
 }
 for(const {geometry,mat,items,keys} of groups.values()){const mesh=new THREE.InstancedMesh(geometry,mat,items.length);items.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.castShadow=false;mesh.receiveShadow=false;mesh.raycast=()=>{};mesh.userData.treeKeys=keys;if(geometry===cone)mesh.userData.seasonRole=mat===snow?'snowCap':'evergreen';root.add(mesh);}
 // Low, snow-covered hills and distant mountains hide the terrain horizon.
 const rock=material('#7896ae'),mountainSnow=material('#d9e8ef');for(let i=0;i<22;i++){const a=i*Math.PI*2/22,r=151+rand()*35,x=Math.cos(a)*r,z=Math.sin(a)*r,H=32+rand()*39,R=11+rand()*11;instance(cone,rock,x,H*.5-2,z,R,H,R);instance(cone,mountainSnow,x,H*.70,z,R*.63,H*.58,R*.63);}
 // The mountain instances are assembled separately after the tree groups.
 for(const mat of [rock,mountainSnow]){const data=groups.get(cone.uuid+mat.uuid);const m=new THREE.InstancedMesh(cone,mat,data.items.length);data.items.forEach((v,i)=>m.setMatrixAt(i,v));m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();m.raycast=()=>{};root.add(m);}
 const vertices=[];for(let i=0;i<102;i++){const a=27+i*.5,b=a+.5;for(const [z,s] of [[a,-1],[a,1],[b,-1],[b,-1],[a,1],[b,1]])vertices.push(forestPathX(z)+s*1.4,.193,z);}
 const ribbon=new THREE.BufferGeometry();ribbon.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));ribbon.computeVertexNormals();const path=new THREE.Mesh(ribbon,material('#c5dbe3',{side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));path.castShadow=false;path.receiveShadow=true;root.add(path);
 root.userData.woodland={treeCount:trees.length,birches:trees.filter(t=>t.birch).length,walkBounds:OUTDOOR_BOUNDS,trees};return root;
}
