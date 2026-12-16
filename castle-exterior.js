import * as THREE from './vendor/three.module.js';
// Physical stonework stays on the exterior side of the existing pierced walls.
export function addCastleExterior({facade,upperFacade,roof,scale}){
 const mats=new Map(),M=(c,extra={})=>{const key=c+JSON.stringify({...extra,map:extra.map?.uuid,bumpMap:extra.bumpMap?.uuid});if(!mats.has(key))mats.set(key,new THREE.MeshStandardMaterial({color:c,roughness:.82,...extra}));return mats.get(key);};
 const texture=document.createElement('canvas');texture.width=texture.height=512;const cx=texture.getContext('2d');cx.fillStyle='#b9ac92';cx.fillRect(0,0,512,512);let seed=78;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 for(let row=0;row<8;row++)for(let col=-1;col<5;col++){const x=col*128+(row%2)*64,y=row*64,v=Math.floor(rand()*18);cx.fillStyle=`rgb(${224+v},${213+v},${189+v})`;cx.fillRect(x+2,y+2,124,60);cx.strokeStyle='#fff4d055';cx.strokeRect(x+4,y+4,120,56);for(let n=0;n<60;n++){cx.fillStyle=rand()>.5?'#fff5dc16':'#77695412';cx.fillRect(x+rand()*128,y+rand()*64,1+rand()*3,1+rand()*2);}}
 const stoneMap=new THREE.CanvasTexture(texture);stoneMap.colorSpace=THREE.SRGBColorSpace;stoneMap.wrapS=stoneMap.wrapT=THREE.RepeatWrapping;stoneMap.anisotropy=4;
 const stone=M('#fff8e5',{map:stoneMap,bumpMap:stoneMap,bumpScale:.055}),trim=M('#ead8b4'),edge=M('#bca17a'),gold=M('#cda956',{metalness:.55,roughness:.32}),teal=M('#3d6864');
 const unit=new THREE.BoxGeometry(1,1,1),sphere=new THREE.SphereGeometry(1,14,10);
 function add(g,m,p,x,y,z){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o;}
 function box(m,p,x,y,z,w,h,d){const o=add(unit,m,p,x,y,z);o.scale.set(w,h,d);return o;}
 function root(parent){const g=new THREE.Group();g.name='Carved exterior stone facade';g.scale.set(1/scale,1,1/scale);parent.add(g);return g;}
 function archPath(x,y,w,h){const p=new THREE.Path(),rx=w/2,ry=.6,cy=y+h-ry;p.moveTo(x-rx,y);p.lineTo(x-rx,cy);for(let i=0;i<=32;i++){const a=Math.PI-i*Math.PI/32;p.lineTo(x+Math.cos(a)*rx,cy+Math.sin(a)*ry);}p.lineTo(x+rx,y);p.closePath();return p;}
 for(const [parent,upper] of [[facade,false],[upperFacade,true]]){
  const g=root(parent),z=2.24*scale,xs=upper?[-10,-6,6,10]:[-11.4,-8,-4.7,4.7,8,11.4],width=(upper?1.3:1.18)*scale,h=upper?3.3:3.4;
  for(const side of [-1,1]){
   const left=side<0?-12.1*scale:2.1*scale,right=side<0?-2.1*scale:12.1*scale,s=new THREE.Shape();s.moveTo(left,.60);s.lineTo(right,.60);s.lineTo(right,9.12);s.lineTo(left,9.12);s.closePath();
   for(const x of xs.filter(x=>Math.sign(x)===side))s.holes.push(archPath(x*scale,1.94,width+.08,h+.10));
   const geo=new THREE.ExtrudeGeometry(s,{depth:.07,bevelEnabled:false,curveSegments:32}),uv=geo.attributes.uv,pos=geo.attributes.position;for(let i=0;i<pos.count;i++)uv.setXY(i,pos.getX(i)/12,pos.getY(i)/8);add(geo,stone,g,0,0,z);
   for(const y of [.68,.93,6.1,8.85,9.1])box(y===6.1?edge:trim,g,(left+right)/2,y,z+.12,right-left,.14,y===9.1?.42:.20);
   for(const x of [side*12*scale,side*3.1*scale]){
    box(trim,g,x,4.8,z+.19,.42,8.1,.24);for(let y=1.2;y<8.6;y+=.55)box((Math.round(y*10)%2)?edge:trim,g,x,y,z+.22,.78,.46,.32);
    box(trim,g,x,8.68,z+.28,1.12,.28,.48);box(gold,g,x,8.86,z+.29,1.18,.06,.5);
   }
  }
  for(const x0 of xs){const x=x0*scale,rx=width/2,cy=2+h-.6;
   for(const side of [-1,1]){box(trim,g,x+side*(rx+.15),2+(h-.6)/2,z+.19,.26,h-.6,.30);box(edge,g,x+side*(rx+.29),2+(h-.6)/2,z+.09,.07,h-.6,.13);}
   for(let j=0;j<13;j++){const a=j*Math.PI/12;const voussoir=box(j%2?trim:edge,g,x+Math.cos(a)*(rx+.12),cy+Math.sin(a)*.74,z+.21,.34,.23,.30);voussoir.rotation.z=a-Math.PI/2;}
   box(trim,g,x,1.88,z+.34,width+.8,.20,.72);box(edge,g,x,1.71,z+.20,width+.43,.13,.42);
   for(const side of [-1,1]){box(trim,g,x+side*width*.31,1.49,z+.18,.22,.35,.36);const corbel=add(sphere,trim,g,x+side*width*.31,1.32,z+.19);corbel.scale.set(.16,.18,.20);}
   // Fine mullion highlights add depth without closing the existing windows.
   box(gold,g,x,3.55,z+.14,.035,2.85,.035);
  }
  for(let x=-32;x<33;x+=1.3)if(Math.abs(x)>7){box(edge,g,x,8.4,z+.18,.24,.25,.25);}
 }
 const entrance=root(facade),z=2.45*scale;
 for(const side of [-1,1]){
  const x=side*2.35*scale;box(trim,entrance,x,3.65,z,.7,6.2,.56);box(edge,entrance,x,.65,z,.95,.25,.85);box(trim,entrance,x,6.7,z,.98,.30,.83);
  for(let j=0;j<7;j++)box(trim,entrance,x,1.2+j*.76,z+.12,.83,.09,.62);
 }
 box(trim,entrance,0,7.1,z,5.25*scale,.30,.65);box(gold,entrance,0,7.31,z+.1,5.4*scale,.06,.70);
 const shield=new THREE.Shape();shield.moveTo(-.72,.60);shield.lineTo(.72,.60);shield.lineTo(.63,-.23);shield.quadraticCurveTo(.4,-.66,0,-.95);shield.quadraticCurveTo(-.4,-.66,-.63,-.23);shield.closePath();
 const crest=add(new THREE.ExtrudeGeometry(shield,{depth:.12,bevelEnabled:true,bevelSize:.06,bevelThickness:.04,bevelSegments:3}),teal,entrance,0,8.25,z+.45);
 const crown=new THREE.Shape();crown.moveTo(-.45,-.08);crown.lineTo(-.55,.40);crown.lineTo(-.23,.20);crown.lineTo(0,.60);crown.lineTo(.23,.20);crown.lineTo(.55,.40);crown.lineTo(.45,-.08);crown.closePath();add(new THREE.ExtrudeGeometry(crown,{depth:.04,bevelEnabled:true,bevelSize:.025,bevelThickness:.015,bevelSegments:2}),gold,entrance,0,8.18,z+.63);
 // Replace flat roof colour with softly varied, overlapping slate shingles.
 const slateCanvas=document.createElement('canvas');slateCanvas.width=slateCanvas.height=512;const sx=slateCanvas.getContext('2d');sx.fillStyle='#203c50';sx.fillRect(0,0,512,512);
 for(let y=0;y<8;y++)for(let x=-1;x<9;x++){const xx=x*64+(y%2)*32,yy=y*64,v=Math.floor(rand()*15);sx.fillStyle=`rgb(${39+v},${66+v},${80+v})`;sx.beginPath();sx.roundRect(xx+1,yy+1,62,62,[1,1,22,22]);sx.fill();sx.strokeStyle='#74919a88';sx.lineWidth=2;sx.stroke();}
 const slateMap=new THREE.CanvasTexture(slateCanvas);slateMap.colorSpace=THREE.SRGBColorSpace;slateMap.wrapS=slateMap.wrapT=THREE.RepeatWrapping;slateMap.repeat.set(3,2);
 roof.traverse(o=>{if(!o.isMesh||!o.material.color)return;const color=o.material.color.getHexString();if(!['163e70','14283f'].includes(color)||!['BufferGeometry','ConeGeometry'].includes(o.geometry.type))return;
  o.material=o.material.clone();o.material.map=slateMap;o.material.bumpMap=slateMap;o.material.bumpScale=.035;o.material.roughness=.65;
  if(!o.geometry.attributes.uv){const p=o.geometry.attributes.position,uv=[];for(let i=0;i<p.count;i++)uv.push(p.getX(i)/6,p.getZ(i)/6+p.getY(i)/9);o.geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));}
 });
 return {stoneMap,slateMap,crest};
}
