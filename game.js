import {isAtRink,outdoorTaskAt} from './outdoor-context.js?v=1';
import {polishWorldMaterials,organicPineGeometry} from './graphics-polish.js?v=1';
import {addCastleExterior} from './castle-exterior.js?v=1';
import {initWorldSeasons} from './world-seasons.js?v=graphics-8';
import {buildEcoFarm} from './eco-farm.js?v=animal-homes-1';
import {initCareGames} from './care-games.js?v=context-thumbs-1';
import {buildRoyalStables,RACE_YARD} from './royal-stables.js?v=yard-1';
import {initActivitySpace} from './activity-space.js?v=full-stage-1';
import {initIceRink,RINK} from './ice-rink.js?v=racket-natural-2';
import {initDifferenceGame} from './difference-game.js?v=new-stories-1';
import {buildArtGallery} from './art-gallery-room.js?v=whole-scenes-1';
import {initSnowFortress} from './snow-fortress.js?v=side-build-2';
import {initColoringGame} from './coloring-game.js?v=creative-world-1';
import {initHorseTournament} from './horse-tournament.js?v=yard-controls-2';
import {initJigsawGame} from './jigsaw-game.js?v=creative-world-1';
import {activityStations} from './activity-stations.js?v=yard-1';
import {initDiscoveryGallery} from './discovery-gallery.js?v=bright-large-1';
import {initSeasonalGames} from './seasonal-games.js?v=graphics-8';
import {buildFireplace} from './seasonal-models.js?v=creative-world-1';
import {addNewYearDecor} from './new-year-decor.js?v=reading-1';
import {createEntranceDoorController} from './entrance-doors.js?v=close-behind-1';
import {addWinterLandscape,OUTDOOR_BOUNDS} from './winter-landscape.js?v=graphics-8';
import {buildGreenhouse} from './greenhouse.js?v=craft-2';
import {sculptDoorLeaf,createLanternAtmosphere} from './medieval-atmosphere.js?v=woven-castle-1';
import * as THREE from './vendor/three.module.js';
import {RoomEnvironment} from './vendor/RoomEnvironment.js';
import {buildConceptRoom,addConceptAccents} from './concept-interiors.js?v=creative-world-1';
import {addCastleFinishes} from './castle-finishes.js?v=vaults-2';
import {buildThroneHall} from './throne-hall.js?v=crown-1-craft-2';
import {buildLibrary,addRoomDetails} from './interiors.js?v=books-1';
import {createCoinDisplay} from './coin-art.js?v=coin-trails-1';
import {initUIFit} from './ui-fit.js?v=paint-safe-2';
import {characterCatalog,createCharacter,disposeCharacter,animateCharacter} from './characters.js?v=rounded-graphics-1';

import {icon,roomIcon} from './ui-art.js?v=oral-repair-1';
import {activities,positions} from './speech-data.js?v=cake-kitchen-2';
import {initSpeech} from './speech.js?v=new-stories-2';

let careController=null,fortressController=null,coloringController=null,raceController=null,differenceController=null,rinkController=null;
initActivitySpace();
const $=s=>document.querySelector(s), canvas=$('#scene');
const scene=new THREE.Scene();scene.background=new THREE.Color('#bad9e7');scene.fog=new THREE.Fog('#bad9e7',230,950);
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.98;
if(renderer.isWebGLRenderer){const studio=new RoomEnvironment(),pmrem=new THREE.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(studio,.04).texture;scene.environmentIntensity=.32;studio.dispose();pmrem.dispose()}
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.08,1300);camera.layers.enable(1);
const skylight=new THREE.HemisphereLight('#e4f4ff','#8591a2',1.45);scene.add(skylight);const sun=new THREE.DirectionalLight('#fff0d6',2.8);sun.position.set(-45,65,45);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-95,right:95,top:85,bottom:-85,near:1,far:190});sun.shadow.normalBias=.025;sun.shadow.bias=-.00015;sun.shadow.radius=3;sun.shadow.camera.layers.enable(1);scene.add(sun);const fill=new THREE.DirectionalLight('#c8ddf0',.65);fill.position.set(20,15,-20);scene.add(fill);
const world=new THREE.Group(),shell=new THREE.Group(),rooms=new THREE.Group(),roof=new THREE.Group(),garden=new THREE.Group();scene.add(world,shell,rooms,roof,garden);
const FLOOR_HEIGHT=9.6,ROOM_SCALE=2.9,DOOR_CLEARANCE=4.8,DOOR_TOP=.5+DOOR_CLEARANCE,STAIR_X=-15;
const facade=new THREE.Group(),upper=new THREE.Group(),upperShell=new THREE.Group(),upperFacade=new THREE.Group(),stairs=new THREE.Group();
upper.position.y=upperShell.position.y=upperFacade.position.y=FLOOR_HEIGHT;
scene.add(facade,upper,upperShell,upperFacade,stairs);
let furnishingGroup=rooms,buildFloor=0;
const animatedToys=[],steamBubbles=[];

const C={snow:'#f0f7fc',ice:'#65bad0',cream:'#e8d2a8',wall:'#bd9365',stone:'#c5aa7d',gold:'#e1b34c',roof:'#163e70',roofDark:'#14283f',wood:'#75401f',darkwood:'#3c211a',teal:'#087d65',pink:'#b62457',rug:'#a3204c',green:'#247747'};
// Subtle repeating surface relief, painted locally and shared across materials.
const surfaceMaps=new Map();
function surfaceMap(kind){
 if(surfaceMaps.has(kind))return surfaceMaps.get(kind);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;const ctx=canvas.getContext('2d');
 if(!ctx?.createImageData)return null;
 const pixels=ctx.createImageData(128,128);let noise=71;
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){
  noise=(noise*1664525+1013904223)>>>0;const n=(noise/4294967296-.5);
  const grain=kind==='wood'?Math.sin(y*.6+Math.sin(x*.05)*2)*7+Math.sin(y*2.7+x*.04)*3:kind==='fabric'?((x%3===0?1:0)+(y%3===0?1:0))*8:Math.sin(x*.13+y*.19)*2;
  const v=Math.max(0,Math.min(255,235+grain+n*(kind==='stone'?12:6))),i=(y*128+x)*4;
  pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=v;pixels.data[i+3]=255;
 }
 ctx.putImageData(pixels,0,0);const map=new THREE.CanvasTexture(canvas);map.wrapS=map.wrapT=THREE.RepeatWrapping;map.repeat.set(kind==='wood'?2:5,kind==='wood'?2:5);map.anisotropy=8;surfaceMaps.set(kind,map);return map;
}
const woodColors=new Set([C.wood,C.darkwood,'#a16a38','#b18f78','#b48d62','#c9ab92']);
const fabricColors=new Set([C.teal,C.pink,C.rug,'#164e52','#8d2943','#21416e','#356847','#243f70','#ae6b2e','#407a8b','#ad3859']);
const mats=new Map();function mat(color,opts={}){const key=color+JSON.stringify(opts);if(!mats.has(key)){
 const kind=woodColors.has(color)?'wood':fabricColors.has(color)?'fabric':color===C.cream||color===C.stone?'stone':null;
 const map=kind?surfaceMap(kind):null;
 mats.set(key,new THREE.MeshStandardMaterial({color,dithering:true,roughness:kind==='wood'?.58:.82,...(map?{map,bumpMap:map,bumpScale:kind==='wood'?.025:.012}:{}),...(color===C.gold?{metalness:.48,roughness:.36}:{}),...opts}));
 }return mats.get(key)}
const roundedBoxes=new Map();
function softBoxGeometry(w,h,d){
 const key=[w,h,d].join(',');if(roundedBoxes.has(key))return roundedBoxes.get(key);
 const radius=Math.min(.09,Math.min(w,h,d)*.23),g=new THREE.BoxGeometry(1,1,1,6,6,6),pos=g.attributes.position,norm=g.attributes.normal;
 const v=new THREE.Vector3(),q=new THREE.Vector3(),inner=1/6,dims=[w,h,d];
 for(let i=0;i<pos.count;i++){
  v.fromBufferAttribute(pos,i);q.copy(v).clampScalar(-inner,inner);const n=v.clone().sub(q).normalize();
  pos.setXYZ(i,q.x*(w-2*radius)/(2*inner)+n.x*radius,q.y*(h-2*radius)/(2*inner)+n.y*radius,q.z*(d-2*radius)/(2*inner)+n.z*radius);norm.setXYZ(i,n.x,n.y,n.z);
 }
 g.computeBoundingSphere();roundedBoxes.set(key,g);return g;
}
const geom={box:new THREE.BoxGeometry(1,1,1),sphere:new THREE.SphereGeometry(1,24,16),cyl:new THREE.CylinderGeometry(1,1,1,32),cone:new THREE.ConeGeometry(1,1,40)};
function mesh(g,color,x,y,z,sx=1,sy=1,sz=1,parent=world,opts={}){let m=new THREE.Mesh(g,typeof color==='string'?mat(color,opts):color);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function box(c,x,y,z,w,h,d,p=world,opts){const soft=Math.min(w,h,d)>=.07&&Math.max(w,h,d)<=4.7;return soft?mesh(softBoxGeometry(w,h,d),c,x,y,z,1,1,1,p,opts):mesh(geom.box,c,x,y,z,w,h,d,p,opts)}
function ball(c,x,y,z,r,p=world,s=[1,1,1]){return mesh(geom.sphere,c,x,y,z,r*s[0],r*s[1],r*s[2],p)}
function cyl(c,x,y,z,r,h,p=world){return mesh(geom.cyl,c,x,y,z,r,h,r,p)}
function cone(c,x,y,z,r,h,p=world){return mesh(geom.cone,c,x,y,z,r,h,r,p)}
function rod(a,b,r,c,p=world){let v=new THREE.Vector3(...a),w=new THREE.Vector3(...b),d=w.clone().sub(v);let m=cyl(c,...v.clone().add(w).multiplyScalar(.5).toArray(),r,d.length(),p);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return m}
let seed=19;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}const lerp=THREE.MathUtils.lerp;
const blockersByFloor=[[],[]];const blockers=blockersByFloor[0];function block(x,z,w,d){blockersByFloor[buildFloor].push({x,z,w:w/2,d:d/2})}
function trim(x,z,w,d,p=world,y=.3){box(C.gold,x,y,z,w,.09,d,p)}
function ring(c,x,y,z,r,t,p=world){let m=mesh(new THREE.TorusGeometry(r,t,6,32),c,x,y,z,1,1,1,p);m.rotation.x=-Math.PI/2;return m}
function archShape(w,h){let s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,h-w/2);s.absarc(0,h-w/2,w/2,0,Math.PI,false);s.lineTo(-w/2,0);return s}
function arch(c,x,y,z,w,h,depth,p=world){return mesh(new THREE.ExtrudeGeometry(archShape(w,h),{depth,bevelEnabled:false,curveSegments:32}),c,x,y,z,1,1,1,p)}
const warm=mat('#ffda93',{emissive:'#ffbc62',emissiveIntensity:.75});
function windowAt(x,y,z,w=1.15,h=2,p=roof,rotation=0){let g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=rotation;p.add(g);
 const realWindow=p!==roof;
 if(realWindow){const shape=new THREE.Shape(archShape(w+.3,h+.25).getPoints(40).map(v=>new THREE.Vector2(v.x,v.y-.12))),hole=new THREE.Path(archShape(w,h).getPoints(40).reverse());shape.holes.push(hole);archFrame(shape,g);const glass=arch(mat('#c7e9ef',{transparent:true,opacity:.055,depthWrite:false,side:THREE.DoubleSide}),0,0,.07,w,h,.015,g);glass.castShadow=false;glass.receiveShadow=false;g.userData.realWindow=true;}
 else{arch(C.cream,0,-.12,0,w+.3,h+.25,.13,g);arch(warm,0,0,.14,w,h,.025,g)}
 box(C.gold,0,h*.48,.18,.07,h-.12,.04,g);box(C.gold,0,h*.5,.18,w,.07,.04,g);box(C.snow,0,-.08,.14,w+.55,.18,.45,g);return g}
function archFrame(shape,parent){return mesh(new THREE.ExtrudeGeometry(shape,{depth:.15,bevelEnabled:false,curveSegments:32}),C.cream,0,0,0,1,1,1,parent)}
function piercedWall(x,z,w,h,p,windows,rotation=0){
 const shape=new THREE.Shape();shape.moveTo(-w/2,.5);shape.lineTo(w/2,.5);shape.lineTo(w/2,h+.5);shape.lineTo(-w/2,h+.5);shape.closePath();
 for(const a of windows){if(Math.abs(a.x)+a.w/2>w/2-.005)continue;const hole=new THREE.Path(archShape(a.w,a.h).getPoints(40).map(v=>new THREE.Vector2(v.x+a.x,v.y+a.y)).reverse());shape.holes.push(hole)}
 const wall=mesh(new THREE.ExtrudeGeometry(shape,{depth:.4,bevelEnabled:false,curveSegments:32}),C.cream,x,0,z,1,1,1,p);wall.userData.windowOpenings=shape.holes.length;wall.rotation.y=rotation;wall.position.x-=Math.sin(rotation)*.2;wall.position.z-=Math.cos(rotation)*.2;return wall;
}
function candle(x,y,z,p=furnishingGroup){cyl(C.gold,x,y+.05,z,.14,.1,p);cyl('#fff0c8',x,y+.25,z,.065,.35,p);ball(warm,x,y+.49,z,.075,p,[.7,1.8,.7])}
function plant(x,z,s=1,p=furnishingGroup,snow=false){cyl('#c7967a',x,.48*s,z,.34*s,.6*s,p);ring(C.cream,x,.79*s,z,.33*s,.045*s,p);for(let i=0;i<5;i++){let a=i*2.4;rod([x,.7*s,z],[x+Math.cos(a)*.38*s,1.4*s+i*.08*s,z+Math.sin(a)*.38*s],.035*s,C.green,p);ball(snow?C.snow:C.green,x+Math.cos(a)*.3*s,1.4*s+i*.08*s,z+Math.sin(a)*.3*s,.29*s,p,[1,.6,1])}}
const courtyardPineGeometry=organicPineGeometry(32,5);
function pine(x,z,s=1){const beforePine=new Set(world.children);cyl('#8f7a6a',x,.8*s,z,.18*s,1.6*s);for(let i=0;i<4;i++){let r=(1.35-i*.26)*s,y=(1.4+i*.75)*s;mesh(courtyardPineGeometry,i%2?'#286256':'#386f64',x,y,z,r,1.8*s,r);mesh(courtyardPineGeometry,C.snow,x,y+.25*s,z,r*.9,1.4*s,r*.9)}ball(C.snow,x,.1,z,1.1*s,world,[1,.2,1]);world.children.filter(o=>!beforePine.has(o)).forEach(o=>{o.position.x=x+(o.position.x-x)/ROOM_SCALE;o.position.z=z+(o.position.z-z)/ROOM_SCALE;o.scale.x/=ROOM_SCALE;o.scale.z/=ROOM_SCALE;});world.children.filter(o=>!beforePine.has(o)&&o.geometry?.type==='ConeGeometry').forEach(o=>{o.userData.seasonRole=o.material.color.getHexString()==='f0f7fc'?'snowCap':'evergreen';o.userData.treeKey=x*37+z*13;});if(s>.9)block(x,z,.9*s,.9*s)}
function lantern(x,z,h=2.8,p=world){cyl(C.roofDark,x,h/2,z,.06,h,p);cyl(C.gold,x,.3,z,.18,.3,p);box(C.gold,x,h,z,.48,.12,.48,p);box(warm,x,h+.3,z,.3,.5,.3,p);for(let dx of [-.2,.2])for(let dz of [-.2,.2])rod([x+dx,h,z+dz],[x+dx,h+.6,z+dz],.025,C.roofDark,p);cone(C.roofDark,x,h+.72,z,.42,.3,p);cone(C.snow,x,h+.82,z,.36,.19,p);ball(warm,x,h+.93,z,.07,p)}
function bench(x,z,rot=0,p=world){let g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rot;p.add(g);for(let i=0;i<4;i++)box(C.wood,0,.77,(i-1.5)*.16,2,.1,.13,g);for(let i=0;i<3;i++)box(C.wood,0,1.05+i*.17,-.37,2,.12,.1,g);for(let x of [-.8,.8]){box(C.roofDark,x,.42,0,.09,.75,.7,g);box(C.roofDark,x,1,-.38,.08,1.2,.08,g)}box(C.snow,0,1.47,-.37,2.1,.08,.2,g)}

// Broad snow fields continue into a layered winter forest.
let terrain=mesh(new THREE.CylinderGeometry(1,1.04,1,96),C.stone,0,-1.1,0,260,2.2,240);terrain.receiveShadow=true;
const seasonGround=mesh(new THREE.CylinderGeometry(1,1,1,96),C.snow,0,-.1,0,260,.55,240);seasonGround.userData.seasonRole='ground';
const woodland=addWinterLandscape(world,block);
// Paths and snowy hedges.
const beforeSeasonPaths=new Set(world.children);
box('#c6d6df',0,.19,14,5.2,.12,25);box('#c6d6df',11,.19,8,24,.12,3.8);box('#c6d6df',22,.19,0,3.8,.12,18);
for(let z=3;z<28;z+=1.3){box('#dce5e9',-1.25,.27,z,2.35,.04,1.12);box('#d3e0e6',1.25,.27,z+.25,2.35,.04,1.12)}for(let x=3;x<24;x+=1.3)box('#e0e8ec',x,.27,8,1.12,.04,3.2);
world.children.filter(o=>!beforeSeasonPaths.has(o)).forEach(o=>o.userData.seasonRole='path');
for(let x of [-7,7])for(let z of [11,21]){box('#88a4a4',x,.42,z,4.2,.7,1.2);box(C.snow,x,.83,z,4.4,.24,1.35)}
for(let [x,z,s] of [[-21,-11,1.8],[-25,-5,1.45],[-19,1,1.2],[-25,12,1.8],[-18,18,1.6],[-29,3,1.3],[-13,24,1.1],[12,24,1.4],[64,30,1.55],[30,4,1.2],[27,-14,1.6],[19,-19,1.4],[-14,-25,1.7],[-8,-29,1.5],[10,-23,1.8],[-29,-16,1.3]])pine(x,z,s);
for(let [x,z] of [[-4,5],[4,5],[-4,22],[4,22],[16,8],[25,8],[-16,11],[29,-5]])lantern(x,z);
bench(-10,16,-Math.PI/2);bench(10,16,Math.PI/2);bench(27,0,Math.PI/2);
// Frozen courtyard fountain.
cyl('#a9bccb',0,.45,14,2.8,.6);cyl(C.cream,0,.8,14,2.55,.22);cyl('#8db9cf',0,.89,14,2.25,.1);ring(C.snow,0,.97,14,2.5,.19);cyl(C.stone,0,1.55,14,.5,1.3);cyl(C.cream,0,2.2,14,1.35,.22);cyl('#c6e1ef',0,2.35,14,1.1,.16);cyl(C.gold,0,2.8,14,.13,.8);ball('#c0e8f3',0,3.3,14,.42,world,[.7,1.3,.7]);for(let a=0;a<6;a++){let t=a*Math.PI/3;rod([Math.cos(t)*.5,2.25,14+Math.sin(t)*.5],[Math.cos(t)*1.2,1.1,14+Math.sin(t)*1.2],.04,'#cce8f4')};block(0,14,5.5,5.5);
// Gate and low courtyard boundary.
for(let x of [-8,8]){box(C.wall,x,1.2,27,1.5,2.4,1.5);box(C.cream,x,2.4,27,1.7,.3,1.7);cone(C.roof,x,3.05,27,1.25,1.2);cone(C.snow,x,3.22,27,1.04,.95);lantern(x,27,3.5)}
for(let x of [-17,17]){box('#b5bdcc',x,.7,26.8,16,1.3,.65);box(C.snow,x,1.4,26.8,16.3,.23,.85);for(let k=-7;k<=7;k+=2)box(C.snow,x+k,1.7,26.8,.7,.5,.85)}

// Castle floor and physical walls. Each opening remains traversable.
box('#a4aabe',0,.12,-5,25,.5,15,rooms);box('#9b6b3e',0,.4,-5,24,.12,14,rooms);
for(let x=-11.5;x<12;x+=.8)box('#cfa778',x,.47,-5,.025,.015,13.8,rooms);
function wallX(x,z,w,h=4.8,p=shell){if([upper,upperShell,upperFacade].includes(p))h=Math.max(h,8.6);if(p===shell||p===facade||p===rooms)h=Math.max(h,9.1);if(z===-12){piercedWall(x,z,w,h,p,[...[-10,-6,-2,2,6,10].map(v=>({x:v-x,y:p===upperShell?2:1.8,w:p===upperShell?1.15:1.2,h:p===upperShell?3.3:3.4})),...(x===-7&&p===shell?[{x:-8-x,y:.5,w:2.4,h:4.8}]:[])])}else if(z===2&&(p===facade||p===upperFacade)){const xs=p===facade?[-11.4,-8,-4.7,4.7,8,11.4]:[-10,-6,6,10];piercedWall(x,z,w,h,p,xs.map(v=>({x:v-x,y:2,w:p===facade?1.18:1.3,h:3.4})))}else box(C.cream,x,h/2+.5,z,w,h,.4,p);if(z===-12&&x===-7&&p===shell){box('#d1bda7',-10.7,.7,z,2.6,.3,.53,p);box('#d1bda7',-4.3,.7,z,4.6,.3,.53,p);}else box('#d1bda7',x,.7,z,w,.3,.53,p);box(C.gold,x,h+.48,z,w,.09,.5,p);if(z===-12&&x===-7&&p===shell){for(const [sx,sw] of [[-10.7,2.6],[-4.3,4.6]]){box('#347176',sx,1.27,z,sw,1.18,.44,p);box(C.gold,sx,1.91,z,sw,.045,.49,p);}}else{box(p===upper||p===upperShell?'#42618b':'#347176',x,1.27,z,w,1.18,.44,p);box(C.gold,x,1.91,z,w,.045,.49,p);}}
function wallZ(x,z,d,h=4.8,p=shell){if([upper,upperShell,upperFacade].includes(p))h=Math.max(h,8.6);if(p===shell||p===rooms)h=Math.max(h,9.1);if(Math.abs(x)===4&&z===-19)piercedWall(x,z,d,h,p,[-16,-22].map(v=>({x:z-v,y:2.5,w:1.25,h:3.5})),Math.PI/2);else if(x===-18&&z===-5)piercedWall(x,z,d,h,p,[-9,-5,-1].map(v=>({x:z-v,y:2,w:1.1,h:3.2})),Math.PI/2);else box(C.cream,x,h/2+.5,z,.4,h,d,p);box('#d1bda7',x,.7,z,.53,.3,d,p);box(C.gold,x,h+.48,z,.5,.09,d,p);box(p===upper||p===upperShell?'#42618b':'#347176',x,1.27,z,.44,1.18,d,p);box(C.gold,x,1.91,z,.49,.045,d,p)}
wallX(-7,-12,10);wallX(7,-12,10);wallZ(-12,-7.4,9.2);wallZ(-12,.9,2.2);box(C.cream,-12,7.57,-1.5,.4,4.06,2.6,shell);wallZ(12,-5,14);block(-10.7,-12,2.6,.5);block(-4.3,-12,4.6,.5);block(7,-12,10.4,.5);block(-12,-7.4,.5,9.2);block(-12,.9,.5,2.2);block(12,-5,.5,14);
// Front facade and doors disappear as you enter, like opening a doll's house.
wallX(-7,2,10,7.3,facade);wallX(7,2,10,7.3,facade);box(C.cream,0,7.05,2,4,1.5,.4,facade);block(-7,2,10,.5);block(7,2,10,.5);
for(let x of [-4,4]){for(let [z,d] of [[-10.8,2.4],[-5,4.8],[.8,2.4]]){wallZ(x,z,d,5.3,rooms);block(x,z,.36,d)}for(let z of [-8.5,-1.5]){box(C.gold,x,2.9,z-1.15,.42,4.8,.14,rooms);box(C.gold,x,2.9,z+1.15,.42,4.8,.14,rooms);box(C.cream,x,DOOR_TOP+.12,z,.45,.24,2.55,rooms)}}
for(let x of [-8,8]){wallX(x-2.6,-5,2.8,5.3,rooms);wallX(x+2.6,-5,2.8,5.3,rooms);block(x-2.6,-5,2.8,.35);block(x+2.6,-5,2.8,.35);box(C.cream,x-1.2,2.9,-5,.2,4.8,.45,rooms);box(C.cream,x+1.2,2.9,-5,.2,4.8,.45,rooms);box(C.gold,x,DOOR_TOP+.12,-5,2.7,.24,.5,rooms)}
// Pilasters, arched windows, cornices and scalloped snowy roofs.
for(let x of [-11.4,-8,-4.7,4.7,8,11.4])windowAt(x,2,2.23,1.18,3.4,facade);
for(let x of [-10,-6,6,10])windowAt(x,1.8,-11.72,1.2,3.4,shell);
for(let x of [-11.8,-4,4,11.8]){box('#d8bfa9',x,2.85,2.3,.35,4.7,.3,facade);box(C.cream,x,5.1,2.3,.6,.4,.5,facade)}
box(C.cream,0,5.3,-5,25,.5,15,roof);box(C.gold,0,5.57,-5,25.2,.08,15.2,roof);
function hipRoof(x,y,z,w,d,h,p=roof){let g=new THREE.BufferGeometry();let v=[-w/2,0,-d/2,w/2,0,-d/2,0,h,0,w/2,0,-d/2,w/2,0,d/2,0,h,0,w/2,0,d/2,-w/2,0,d/2,0,h,0,-w/2,0,d/2,-w/2,0,-d/2,0,h,0];for(let i=0;i<v.length;i+=9)for(let k=0;k<3;k++){let a=v[i+3+k];v[i+3+k]=v[i+6+k];v[i+6+k]=a}g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();mesh(g,C.roof,x,y,z,1,1,1,p);let gg=g.clone();gg.scale(.94,.8,.94);mesh(gg,C.snow,x,y+h*.21,z,1,1,1,p)}
hipRoof(-8,5.6,-5,8.5,15.6,4);hipRoof(8,5.6,-5,8.5,15.6,4);hipRoof(0,5.6,-5,8.4,15.6,5.1);
for(let x of [-8,8]){box(C.cream,x,7,-.5,2.4,2.5,1.2,roof);windowAt(x,6.35,.15,1.05,1.55);hipRoof(x,8.3,-.45,3.2,2.2,1.7)}
// Centre tower and a golden astronomical clock.
box(C.cream,0,9.3,-8.6,4.7,6,4.5,roof);box(C.gold,0,11.9,-8.6,5,.2,4.9,roof);hipRoof(0,12,-8.6,6.2,6.2,5.2);cyl(C.gold,0,17.4,-8.6,.09,1,roof);ball(C.gold,0,18,-8.6,.23,roof);
let clock=cyl('#e9d8b5',0,10.15,-6.27,1.15,.13,roof);clock.rotation.x=Math.PI/2;let clockRing=mesh(new THREE.TorusGeometry(1.13,.09,6,40),C.gold,0,10.15,-6.14,1,1,1,roof);rod([0,10.15,-6.02],[0,10.98,-6.02],.045,C.roofDark,roof);rod([0,10.15,-6.02],[.57,9.83,-6.02],.04,C.roofDark,roof);for(let i=0;i<12;i++){let a=i*Math.PI/6;ball(C.gold,Math.sin(a)*.94,10.15+Math.cos(a)*.94,-6.03,.055,roof)}
for(const part of roof.children)part.position.y+=FLOOR_HEIGHT+3.8;
const flags=[];function flag(x,y,z){cyl(C.gold,x,y+.8,z,.04,1.8,roof);const m=box('#d9a8b4',x+.6,y+1.3,z,1.2,.6,.04,roof);flags.push(m)}
function tower(x,z,h,r){const towerParts=new Set(roof.children);const stairCorner=x<0&&z>0,shaftHeight=stairCorner?18.5:h;const shaft=cyl(C.wall,x,shaftHeight/2+.3,z,r,shaftHeight,roof);if(stairCorner){const crownShaft=cyl(C.wall,x,18.8+(h-18.5)/2,z,r,h-18.5,roof);crownShaft.userData.exteriorTower=true;}shaft.geometry=shaft.geometry.clone();const tp=shaft.geometry.attributes.position,side=Math.sign(x),limit=(side*12.22-x)/r;for(let i=0;i<tp.count;i++){tp.setX(i,side<0?Math.min(tp.getX(i),limit):Math.max(tp.getX(i),limit));if(stairCorner)tp.setZ(i,Math.max(tp.getZ(i),(2.22-z)/r));}shaft.geometry.computeVertexNormals();shaft.geometry.computeBoundingSphere();shaft.userData.exteriorTower=true;cyl(C.cream,x,h-.1,z,r+.15,.5,roof);for(let y of [1.1,3.7,h-1])ring(C.cream,x,y,z,r+.07,.11,roof);windowAt(x,2.9,z+r+.04,.85,1.9);windowAt(x,5.6,z+r+.04,.7,1.6);cone(C.roofDark,x,h+2.2,z,r+ .45,4.6,roof);cone(C.snow,x,h+2.75,z,(r+.45)*.82,3.7,roof);ring(C.gold,x,h+.05,z,r+.4,.09,roof);ball(C.gold,x,h+4.65,z,.16,roof);flag(x,h+4.65,z);
 // The tower ornaments must also stay outside the interior wall plane.
 for(const part of roof.children){if(towerParts.has(part))continue;part.updateMatrixWorld(true);part.traverse(o=>{if(!o.isMesh)return;const bounds=new THREE.Box3().setFromObject(o);if(bounds.max.y>9.2)return;const inv=o.matrixWorld.clone().invert(),g=o.geometry.clone(),p=g.attributes.position,v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);v.x=side<0?Math.min(v.x,-12.22):Math.max(v.x,12.22);if(stairCorner)v.z=Math.max(v.z,2.22);v.applyMatrix4(inv);p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();g.computeBoundingSphere();o.geometry=g;});}
 block(x,z,r*1.6,r*1.6)}
tower(-12.4,1.1,21.2,1.75);tower(12.4,1.1,21.2,1.75);tower(-12.4,-11.5,23,1.65);tower(12.4,-11.5,23,1.65);

function portalOutline(x,y,z,w,h,parent){
 const spring=h-w/2;for(let dx of [-w/2,w/2])rod([x+dx,y,z],[x+dx,y+spring,z],.085,C.gold,parent);
 const pts=[];for(let i=0;i<=24;i++){const a=i/24*Math.PI;pts.push(new THREE.Vector3(x+Math.cos(a)*w/2,y+spring+Math.sin(a)*w/2,z))}
 mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),32,.085,6,false),C.gold,0,0,0,1,1,1,parent);
}
// Storey geometry is solid for the shoulder camera. Door lintels close the space above each opening.
for(const parent of [rooms,upper]){
 const top=parent===rooms?9.6:9.1,height=top-(DOOR_TOP+.24),y=DOOR_TOP+.24+height/2;
 for(let x of [-4,4])for(let z of [-8.5,-1.5])box(C.cream,x,y,z,.4,height,2.2,parent);
 for(let x of [-8,8])box(C.cream,x,y,-5,2.4,height,.4,parent);
}


// The entrance is an arch cut out of solid masonry, including its upper corners.
function entranceSurround(){
 const half=2,r=3.65/2,spring=.5+5.75-r,shape=new THREE.Shape();
 shape.moveTo(-half,.5);shape.lineTo(-r,.5);shape.lineTo(-r,spring);
 shape.absarc(0,spring,r,Math.PI,0,true);shape.lineTo(r,.5);shape.lineTo(half,.5);shape.lineTo(half,9.6);shape.lineTo(-half,9.6);shape.closePath();
 const wall=mesh(new THREE.ExtrudeGeometry(shape,{depth:.4,bevelEnabled:false,curveSegments:48}),C.cream,0,0,1.8,1,1,1,facade);wall.userData.entranceSurround=true;
}
entranceSurround();
// Entrance, open doors, lanterns and a welcoming runner.
const entranceLeaves=[];portalOutline(0,.5,2.28,3.65,5.75,facade);for(const side of [-1,1]){const g=new THREE.Group(),hx=side*1.825;g.position.set(hx,.5,2.42);g.rotation.y=side*1.35;facade.add(g);sculptDoorLeaf(g,3.65,5.62,side,hx,ROOM_SCALE,curvedDoorShape,false);batchDoorLeaf(g);g.traverse(o=>o.userData.dynamic=true);entranceLeaves.push(g);}
const entranceDoors=createEntranceDoorController(entranceLeaves);
for(let x of [-2.5,2.5])lantern(x,2.7,2.4,facade);// The entrance runner starts beyond the hall rug (which ends at z=.5).
// Keep separate carpet surfaces disjoint to prevent depth and shadow-map fighting.
box('#c9a8a4',0,.52,1.35,2.7,.04,1.4,rooms);box(C.gold,0,.545,1.85,2.7,.01,.1,rooms);

// Furnishing helpers: every prop is built here from original geometry.
function rug(x,z,w,d,c=C.rug,p=furnishingGroup){const body=mat(c,{roughness:1,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),edge=mat('#ddbf9e',{roughness:1,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-3});box(body,x,.53,z,w,.04,d,p).castShadow=false;for(let dx of [-w/2+.12,w/2-.12])box(edge,x+dx,.565,z,.065,.01,d-.2,p).castShadow=false;for(let dz of [-d/2+.12,d/2-.12])box(edge,x,.565,z+dz,w-.2,.01,.065,p).castShadow=false}
function table(x,z,w=2,d=1.3,y=1.25,p=furnishingGroup){block(x,z,w,d);box(C.wood,x,y,z,w,.18,d,p);for(let dx of [-w/2+.15,w/2-.15])for(let dz of [-d/2+.15,d/2-.15])box(C.darkwood,x+dx,y/2+.2,z+dz,.12,y-.4,.12,p)}
function chair(x,z,rot=0,color=C.teal,p=furnishingGroup){let g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rot;p.add(g);box(color,0,.95,0,.85,.25,.8,g);box(color,0,1.5,-.35,.85,.95,.18,g);for(let x of [-.32,.32])for(let z of [-.28,.28])box(C.wood,x,.65,z,.08,.65,.08,g);box(C.gold,0,1.99,-.35,.9,.07,.22,g);ball(color,0,1.51,-.225,.32,g,[1,1.1,.22]);for(let dx of [-.3,.3])for(let y of [1.2,1.78])ball(C.gold,dx,y,-.235,.022,g)}
function cabinet(x,z,w=2,h=1.4,p=furnishingGroup){block(x,z,w,.8);box(C.wood,x,h/2+.5,z,w,h,.8,p);box(C.darkwood,x,h+.55,z,w+.15,.14,.95,p);for(let i=0;i<3;i++){box('#a16a38',x,.7+i*h/3,z+.42,w-.16,h/3-.08,.06,p);box(C.darkwood,x,.7+i*h/3,z+.455,w-.28,.018,.012,p);for(let dx of [-w*.26,w*.26])ball(C.gold,x+dx,.7+i*h/3,z+.49,.055,p)}}
function bookcase(x,z,w=2.8,p=furnishingGroup){block(x,z,w,.8);box(C.darkwood,x,2.1,z,w,3.3,.65,p);for(let y of [.65,1.5,2.35,3.2,3.8])box(C.wood,x,y,z+.08,w+.1,.12,.8,p);for(let y of [.76,1.61,2.46,3.31]){let cur=x-w/2+.12;while(cur<x+w/2-.1){let bw=.14+rand()*.15,bh=.35+rand()*.3;let col=['#166a61','#a43832','#58457e','#bb8d34','#254a79'][Math.floor(rand()*5)];box(col,cur+bw/2,y+bh/2,z+.17,bw,bh,.42,p);box(C.gold,cur+bw/2,y+.13,z+.389,bw*.8,.025,.012,p);for(let by of [y+.065,y+bh-.065])box(C.gold,cur+bw/2,by,z+.389,bw*.8,.012,.014,p);cur+=bw+.035}}}
const flames=[];function fireplace(x,z){block(x,z,2.7,.85);box(C.cream,x,1.4,z,2.7,1.9,.7,rooms);arch('#514a55',x,.5,z+.37,1.9,1.55,.08,rooms);box('#d0b59b',x,2.4,z,3.1,.25,1.05,rooms);box(C.cream,x,3.1,z,1.7,1.3,.55,rooms);for(let i=0;i<4;i++){let m=ball(mat('#ffb15e',{emissive:'#ff8a26',emissiveIntensity:1.5}),x+(i-1.5)*.3,.8,z+.5,.25,rooms,[.65,1.8,.7]);flames.push(m)}for(let i=0;i<3;i++)rod([x-.65,.62+i*.07,z+.45],[x+.6,.62+i*.07,z+.55],.09,C.darkwood,rooms);candle(x-1,2.53,z,rooms);candle(x+1,2.53,z,rooms);const light=new THREE.PointLight('#ffbb78',5,8,2);light.position.set(x,1.8,z+1);scene.add(light)}

let activeRoomProps=null;
function beginRoomProps(parent,x,z){return activeRoomProps={parent,x,z,moves:[],children:new Set(parent.children),blockStart:blockersByFloor[buildFloor].length,floor:buildFloor,lights:new Set(scene.children)}}
function endRoomProps(ctx){
 // Move loose items on cabinets together with their supporting furniture.
 for(const child of ctx.parent.children){if(ctx.children.has(child)||child.userData.spacedFurniture)continue;const move=ctx.moves.filter(m=>Math.hypot(child.position.x-m.x,child.position.z-m.z)<1.1).sort((a,b)=>Math.hypot(child.position.x-a.x,child.position.z-a.z)-Math.hypot(child.position.x-b.x,child.position.z-b.z))[0];if(move){child.position.x+=move.dx;child.position.z+=move.dz}}
 const group=new THREE.Group();group.position.set(ctx.x*(1-1/ROOM_SCALE),0,ctx.z*(1-1/ROOM_SCALE));group.scale.set(1/ROOM_SCALE,1,1/ROOM_SCALE);
 for(const child of [...ctx.parent.children])if(!ctx.children.has(child))group.add(child);ctx.parent.add(group);
 for(const b of blockersByFloor[ctx.floor].slice(ctx.blockStart)){b.x=ctx.x+(b.x-ctx.x)/ROOM_SCALE;b.z=ctx.z+(b.z-ctx.z)/ROOM_SCALE;b.w/=ROOM_SCALE;b.d/=ROOM_SCALE}
 for(const child of scene.children)if(child.isPointLight&&!ctx.lights.has(child)){child.position.x=ctx.x+(child.position.x-ctx.x)/ROOM_SCALE;child.position.z=ctx.z+(child.position.z-ctx.z)/ROOM_SCALE}
 ctx.group=group;activeRoomProps=null;
}
function replaceConceptRoom(ctx,type){
 // Retain animated train and steam actors, but replace the old furniture and its footprints.
 for(const child of [...ctx.group.children])if(!child.userData.preserveRoomActor)child.removeFromParent();
 if(!ctx.group.children.length)ctx.group.removeFromParent();
 blockersByFloor[ctx.floor].splice(ctx.blockStart);
 return buildConceptRoom(ctx.parent,ROOM_SCALE,block,type,ctx.x,ctx.z);
}
function roomPoint(x,z){if(Math.abs(x)>4&&Math.abs(x)<12&&z>-12&&z<2){const cx=x<0?-8:8,cz=z<-5?-8.5:-1.5;return {x:cx+(x-cx)/ROOM_SCALE,z:cz+(z-cz)/ROOM_SCALE}}return {x,z}}

// Preserve whole furniture models while opening up walking space around tables.
function spreadFurniture(build,args,parent,chairBlock=false){
 const ctx=activeRoomProps;if(!ctx||ctx.parent!==parent)return build(...args);
 const [x,z]=args,before=new Set(parent.children),blockStart=blockersByFloor[buildFloor].length,result=build(...args);
 if(chairBlock)block(x,z,.85,.85);
 const dx=(x-ctx.x)*.8,dz=(z-ctx.z)*.8,group=new THREE.Group();group.position.set(dx,0,dz);group.userData.spacedFurniture=true;
 for(const child of [...parent.children])if(!before.has(child))group.add(child);parent.add(group);
 for(const b of blockersByFloor[buildFloor].slice(blockStart)){b.x+=dx;b.z+=dz}
 ctx.moves.push({x,z,dx,dz});return result;
}
const unspacedChair=chair,unspacedCabinet=cabinet,unspacedBookcase=bookcase;
chair=(...args)=>{const result=unspacedChair(...args);block(args[0],args[1],.85,.85);return result};
cabinet=(...args)=>spreadFurniture(unspacedCabinet,args,args[4]||furnishingGroup);
bookcase=(...args)=>spreadFurniture(unspacedBookcase,args,args[3]||furnishingGroup);

// Separate royal hall in the north wing. The central corridor retains every side door.
box('#9fa9b8',0,.12,-19,8.4,.5,14.4,rooms);box('#9b6b3e',0,.4,-19,8,.12,14,rooms);
for(let x=-3.6;x<4;x+=.8)box('#cfa778',x,.47,-19,.025,.015,13.8,rooms);
wallZ(-4,-19,14,9.1,rooms);wallZ(4,-19,14,9.1,rooms);piercedWall(0,-26,8,9.1,rooms,[-2.7,2.7].map(x=>({x,y:2.5,w:.9,h:3.6})));
for(const x of [-2.7,2.7])windowAt(x,2.5,-25.72,.9,3.6,rooms);for(const x of [-3.72,3.72])for(const z of [-16,-22])windowAt(x,2.5,z,1.25,3.5,rooms,x<0?Math.PI/2:-Math.PI/2);
block(-4,-19,.4,14);block(4,-19,.4,14);block(0,-26,8.4,.4);
box(C.cream,0,9.45,-19,8.5,.3,14.5,rooms);hipRoof(0,9.6,-19,8.8,14.8,3.8,roof);
// Solid masonry around the rounded doorway fills every upper corner.
const royalOpening=new THREE.Shape(),royalR=1.3,royalSpring=.5+4.68-royalR;
royalOpening.moveTo(-2,.5);royalOpening.lineTo(-royalR,.5);royalOpening.lineTo(-royalR,royalSpring);royalOpening.absarc(0,royalSpring,royalR,Math.PI,0,true);royalOpening.lineTo(royalR,.5);royalOpening.lineTo(2,.5);royalOpening.lineTo(2,9.6);royalOpening.lineTo(-2,9.6);royalOpening.closePath();
mesh(new THREE.ExtrudeGeometry(royalOpening,{depth:.4,bevelEnabled:false,curveSegments:40}),C.cream,0,0,-12.2,1,1,1,rooms);block(-1.65,-12,.7,.4);block(1.65,-12,.7,.4);
// Sculpted furniture keeps its proportions inside the expanded castle.
const royalHall=buildThroneHall(rooms,ROOM_SCALE,(x,z,w,d)=>block(x,z-14,w,d));royalHall.position.z=-14;
// The public passage stays open; royal furnishings live beyond its own northern door.
// The concept runner supplies the corridor carpet, without a second rug underneath.
addCastleFinishes(rooms,ROOM_SCALE,9.15,[[0,-5,6.8,12.6],[-8,-1.5,7.6,6],[-8,-8.5,7.6,6],[8,-1.5,7.6,6],[8,-8.5,7.6,6],[0,-19,7.4,13]]);
addCastleFinishes(upper,ROOM_SCALE,8.65,[[0,-5,6.8,12.6],[-8,-1.5,7.6,6],[-8,-8.5,7.6,6],[8,-1.5,7.6,6],[8,-8.5,7.6,6],[STAIR_X,-5,5.6,13.6]]);
const royalLibrary=buildLibrary(rooms,ROOM_SCALE,block);
const kitchenProps=beginRoomProps(rooms,-8,-8.5);
// Kitchen: copper pans, stove, chopping board, bread and a set table.
rug(-8,-8,5.6,3.8,'#ae6b2e');cabinet(-9.8,-11.15,3.8,1.35);box('#e8d8c3',-5.8,1.35,-10.8,2.3,1.7,1.45,rooms);box('#686e75',-5.8,2.25,-10.8,2.4,.16,1.5,rooms);for(let x of [-6.35,-5.3])for(let z of [-11.15,-10.5])ring('#343f4b',x,2.36,z,.25,.055,rooms);arch('#47505c',-5.8,.75,-10.03,1.2,1.1,.04,rooms);ball(C.gold,-5.8,1.2,-9.95,.07,rooms);box(C.cream,-5.8,3.4,-11.1,2.6,1.2,1.3,rooms);box('#b9a593',-5.8,4.1,-11.2,1,1,.8,rooms);
table(-8.1,-7.3,3.3,1.6);chair(-8.8,-6.05,Math.PI);chair(-7.4,-6.05,Math.PI);box('#d1b492',-8.3,1.36,-7.3,1.1,.05,.6,rooms);ball('#c28e58',-8.3,1.5,-7.3,.3,rooms,[1.6,.6,1]);for(let x of [-9,-7]){cyl('#e4e6df',x,1.38,-7.3,.29,.035,rooms);cyl('#9cb9be',x,1.55,-7.5,.11,.25,rooms)}candle(-8,1.35,-7.7);for(let i=0;i<4;i++){cyl('#b97e57',-11+i*.5,2.2,-10.65,.18,.28,rooms);rod([-11+i*.5,2.3,-10.65],[-11+i*.5,2.7,-10.65],.03,C.gold,rooms)}box(C.wood,-10,3.25,-11.45,3.6,.12,.75,rooms);for(let i=0;i<5;i++)cyl(i%2?'#8da5a2':'#c4ad90',-11.3+i*.65,3.55,-11.4,.18,.5,rooms);
endRoomProps(kitchenProps);
replaceConceptRoom(kitchenProps,'kitchen');
const diningProps=beginRoomProps(rooms,8,-1.5);
// The former bedroom becomes a dining room below the new private apartments.
rug(8,-1.5,5.8,4.4,'#8d2943');table(8,-1.6,3.8,1.8);for(let x of [6.8,8,9.2]){chair(x,.05,Math.PI,C.pink);chair(x,-3.25,0,C.teal);cyl('#f2e4cf',x,1.36,-1.6,.27,.035,rooms);cyl('#a9c5c6',x,1.5,-1.9,.1,.23,rooms)}
candle(7.4,1.35,-1.6);candle(8.6,1.35,-1.6);cabinet(10.6,1.05,2,1.25);for(let x of [10.1,10.6,11.1])cyl('#d9e8e7',x,1.94,1.05,.15,.25,rooms);plant(5.2,.9,.8);
endRoomProps(diningProps);
replaceConceptRoom(diningProps,'dining');
const observatoryProps=beginRoomProps(rooms,8,-8.5);
// Observatory: telescope, astrolabe, charts and a celestial globe.
rug(8,-8.3,5.4,4.5,'#21416e');table(10,-10.6,2.4,1.3);ball('#83adba',10,2,-10.6,.56,rooms);ring(C.gold,10,1.75,-10.6,.7,.04,rooms);rod([10,1.3,-10.6],[10,2.6,-10.6],.04,C.gold,rooms);let tor=mesh(new THREE.TorusGeometry(.68,.035,6,36),C.gold,10,2,-10.6,1,1,1,rooms);tor.rotation.z=.4;table(6,-6.3,2,1);box('#e2d4b8',6,1.36,-6.3,1.5,.02,.7,rooms);for(let i=0;i<8;i++)ball(C.gold,5.4+rand()*1.1,1.39,-6.6+rand()*.5,.025,rooms);bookcase(6,-11.25,2.8);
for(let a of [0,2.094,4.188])rod([8,2,-8.2],[8+Math.cos(a)*.9,.5,-8.2+Math.sin(a)*.9],.055,C.wood,rooms);rod([7.4,2.1,-7.8],[8.7,3.1,-8.8],.23,'#698fa2',rooms);rod([8.4,2.86,-8.56],[8.85,3.2,-8.92],.29,C.gold,rooms);ball('#c4e8f4',8.9,3.24,-8.96,.21,rooms,[1,1,.2]);plant(10.6,-6.1,.8);

endRoomProps(observatoryProps);
replaceConceptRoom(observatoryProps,'observatory');
// A flowering royal orangery, rebuilt from the generated concept.
const flowers=[];buildGreenhouse(garden,ROOM_SCALE,block);
for(let [x,z] of [[16,-11],[28,-11],[16,5],[28,5]]){cyl('#b9bfce',x,1,z,.45,1.5);ball(C.snow,x,1.85,z,.65);plant(x,z,.8,world,true)}
const stoveBlock=roomPoint(-5.8,-10.8);block(stoveBlock.x,stoveBlock.z,2.3/ROOM_SCALE,1.45/ROOM_SCALE);
// Snowman, small sled, gifts and ice crystals in the yard.
const beforeWinterProps=new Set(world.children);
const beforeSnowman=new Set(world.children);
ball(C.snow,-13,.8,8,.95);ball(C.snow,-13,1.8,8,.7);ball(C.snow,-13,2.65,8,.48);for(let x of [-13.17,-12.83])ball('#415365',x,2.74,8.4,.046);cone('#d99e6d',-13,2.61,8.53,.1,.35).rotation.x=Math.PI/2;cyl(C.roofDark,-13,3.05,8,.55,.12);cyl(C.roofDark,-13,3.3,8,.35,.5);ring(C.pink,-13,2.3,8,.5,.1);rod([-13.5,1.8,8],[-14.3,2.4,8],.04,C.wood);rod([-12.5,1.8,8],[-11.8,2.1,8],.04,C.wood);
world.children.filter(o=>!beforeSnowman.has(o)).forEach(o=>{o.position.x=-13+(o.position.x+13)/ROOM_SCALE;o.position.z=8+(o.position.z-8)/ROOM_SCALE;o.scale.x/=ROOM_SCALE;o.scale.z/=ROOM_SCALE;});
for(let x of [-17.2,-16.3])rod([x,.4,7],[x,.4,9],.06,C.gold);for(let z=7.3;z<9;z+=.25)box(C.wood,-16.75,.65,z,1.4,.12,.2);for(let i=0;i<3;i++){let x=-16.6+i*.3,z=8+rand()*.4;box([C.pink,C.teal,C.cream][i],x,1,z,.55,.6,.55);box(C.gold,x,1.31,z,.08,.02,.56);box(C.gold,x,1.31,z,.56,.02,.08)}

const winterProps=world.children.filter(o=>!beforeWinterProps.has(o));

// A real second storey. Its deck is built around an open stairwell, never across it.
buildFloor=1;furnishingGroup=upper;
for(const [x,z,w,d] of [[0,-5,24,14]]){
  box('#b2b6c8',x,.18,z,w,.5,d,upper);box('#cba981',x,.44,z,w,.1,d,upper);
  for(let px=x-w/2+.4;px<x+w/2;px+=.8)box('#d8c3ad',px,.498,z,.02,.008,d-.1,upper);
}
wallX(0,-12,24,6.8,upperShell);wallZ(-12,-7.4,9.2,6.8,upperShell);wallZ(-12,.9,2.2,6.8,upperShell);box(C.cream,-12,7.32,-1.5,.4,3.56,2.6,upperShell);wallZ(12,-5,14,6.8,upperShell);
block(0,-12,24.5,.4);block(-12,-7.4,.4,9.2);block(-12,.9,.4,2.2);block(12,-5,.4,14);
for(let x of [-4,4]){
  for(let [z,d] of [[-10.8,2.4],[-5,4.8],[.8,2.4]]){wallZ(x,z,d,6.8,upper);block(x,z,.36,d)}
  for(let z of [-8.5,-1.5]){box(C.cream,x,2.9,z-1.1,.4,4.8,.18,upper);box(C.cream,x,2.9,z+1.1,.4,4.8,.18,upper);box(C.gold,x,DOOR_TOP+.12,z,.45,.24,2.5,upper)}
}
for(let x of [-8,8]){
  for(let dx of [-2.6,2.6]){wallX(x+dx,-5,2.8,6.8,upper);block(x+dx,-5,2.8,.35)}
  for(let dx of [-1.2,1.2])box(C.cream,x+dx,2.9,-5,.2,4.8,.42,upper);box(C.gold,x,DOOR_TOP+.12,-5,2.6,.24,.45,upper);
}
for(let x of [-7,7]){wallX(x,2,10,6.8,upperFacade);block(x,2,10,.4)}
box(C.cream,0,7.6,2,4,3,.4,upperFacade);
for(let x of [-10,-6,-2,2,6,10])windowAt(x,2,-11.72,1.15,3.3,upperShell);
for(let x of [-10,-6,6,10])windowAt(x,2,2.24,1.3,3.4,upperFacade);
box(C.cream,0,5.65,2,4,.95,.4,upperFacade);for(const x of [-1.8,1.8])box(C.cream,x,2.9,2,.5,4.8,.4,upperFacade);
for(let x of [-11.7,-4,4,11.7])box('#d5bba4',x,3.85,2.3,.3,6.7,.32,upperFacade);
// Continuous snow-topped belt makes the added floor legible from the courtyard.
box(C.cream,0,9.35,-5,25.1,.23,15.2,upperFacade);box(C.gold,0,9.52,-5,25.2,.09,15.3,upperFacade);
// Stair gallery and guard rails, with a proper opening in the floor below them.
block(STAIR_X,-3.9,3.2,7);
for(let x of [STAIR_X-1.65,STAIR_X+1.65]){
  rod([x,.56,-7.5],[x,.56,-.25],.055,C.wood,upper);rod([x,1.5,-7.5],[x,1.5,-.25],.065,C.gold,upper);
  for(let z=-7.45;z<-.2;z+=.55){cyl(C.cream,x,1.03,z,.045,.94,upper);ball(C.gold,x,1.55,z,.07,upper)}
}
rug(0,-9.5,2.6,3.1,'#93b7b2');for(let x of [-2.65,2.65]){rug(x,-4.8,1.2,12.4,'#c7a6ab');plant(x,-11,.7)}
cabinet(0,-11.3,1.65,1.05);candle(-.55,1.6,-11.3);candle(.55,1.6,-11.3);
const bedroomProps=beginRoomProps(upper,-8,-1.5);
// Bedroom: draped canopy, embroidered quilt, dressing mirror and bedside light.
rug(-8,-1.5,5.8,4.6,'#243f70');block(-9.6,-1.3,2.7,3.8);
box(C.wood,-9.6,.85,-1.3,2.7,.65,3.8,upper);box('#fff1df',-9.6,1.24,-1.3,2.65,.3,3.7,upper);
box('#21416e',-9.6,1.43,-.65,2.68,.22,2.3,upper);for(let z=-1.55;z<.4;z+=.28)box('#aec7d5',-9.6,1.55,z,2.5,.014,.025,upper);
for(let x of [-10.2,-9])box('#fff5e8',x,1.48,-2.65,1.05,.26,.62,upper);
for(let x of [-11.05,-8.15])for(let z of [-3.35,.8]){cyl(C.wood,x,2.24,z,.06,3.5,upper);ball(C.gold,x,4.03,z,.11,upper)}
box('#8d2943',-9.6,4.08,-1.28,3.2,.15,4.5,upper);for(let x of [-11.1,-8.1])box('#ad3859',x,3.05,-3.05,.13,2.1,.65,upper);
cabinet(-6.7,-3.65,1.35,1.2);candle(-6.7,1.85,-3.65);table(-6.1,.65,2.1,.9);chair(-6.1,-.35,0,C.pink);
let mirror=mesh(new THREE.TorusGeometry(.6,.065,6,40),C.gold,-6.1,2.15,.22,1,1.2,1,upper);ball('#b7d5df',-6.1,2.15,.23,.55,upper,[1,1.2,.08]);
plant(-11.1,1,.65);for(let x of [-7.4,-7.05])ball('#b38a95',x,.6,-.2,.14,upper,[.7,.45,1.4]);
endRoomProps(bedroomProps);
replaceConceptRoom(bedroomProps,'bedroom');
const nurseryProps=beginRoomProps(upper,-8,-8.5);
// Nursery: tiny castle, train track, rocking horse and a tent of stars.
rug(-8,-8.4,5.8,4.8,'#407a8b');block(-10.6,-10,1.9,2.8);
box('#b0c9cc',-10.6,.86,-10,1.8,.65,2.7,upper);box('#f4e3cb',-10.6,1.2,-10,1.72,.23,2.6,upper);box('#d8aeba',-10.6,1.35,-9.55,1.72,.16,1.6,upper);ball('#fff1dd',-10.6,1.4,-10.85,.45,upper,[1,.25,.5]);
table(-5.9,-10.7,2.1,1.3);for(let x of [-6.6,-5.2])for(let z of [-11.1,-10.3]){cyl(C.cream,x,1.85,z,.18,.9,upper);cone(C.roof,x,2.55,z,.28,.6,upper)}box(C.pink,-5.9,1.65,-10.7,1.2,.6,.7,upper);
const trainCentre={x:-7.9,z:-7.5};const track=ring('#b48d62',trainCentre.x,.56,trainCentre.z,1.25,.045,upper);const track2=ring('#b48d62',trainCentre.x,.56,trainCentre.z,1.02,.04,upper);track.userData.preserveRoomActor=track2.userData.preserveRoomActor=true;
for(let i=0;i<24;i++){let a=i*Math.PI/12;const tie=box('#d0b894',trainCentre.x+Math.cos(a)*1.13,.54,trainCentre.z+Math.sin(a)*1.13,.4,.035,.075,upper);tie.rotation.y=-a;tie.userData.preserveRoomActor=true}
for(let k=0;k<3;k++){const toy=new THREE.Group();upper.add(toy);toy.userData.offset=k*.45;toy.userData.preserveRoomActor=true;box([C.teal,C.pink,'#c5ae7e'][k],0,.7,0,.4,.27,.25,toy);if(k===0){box(C.roofDark,-.06,.94,0,.17,.22,.24,toy);cyl(C.gold,.13,.95,0,.055,.15,toy)}for(let x of [-.13,.13])for(let z of [-.15,.15])ball(C.darkwood,x,.56,z,.07,toy);toy.traverse(o=>o.userData.dynamic=true);animatedToys.push(toy)}
block(-7.9,-7.5,2.9,2.9);cabinet(-10.9,-6.1,1.5,.85);ball('#d3b18e',-10.9,1.5,-6.1,.26,upper);ball('#d3b18e',-10.9,1.83,-6.1,.19,upper);for(let x of [-11.06,-10.74])ball('#d3b18e',x,1.98,-6.1,.085,upper);
for(let x of [-6,-5.6,-5.2]){box(['#c28f90','#88aeb2','#d5ba7b'][Math.round((x+6)*5)%3],x,.67,-6,.3,.3,.3,upper)}
endRoomProps(nurseryProps);
replaceConceptRoom(nurseryProps,'nursery');
const musicProps=beginRoomProps(upper,8,-1.5);
// Music room: a grand piano with individual keys, a harp and velvet seating.
rug(8,-1.5,5.8,4.5,'#356847');block(9.6,-2.45,2.9,2.25);
box('#222c35',9.6,1.55,-2.45,2.65,.42,2,upper);ball('#222c35',9.6,1.55,-3.12,1,upper,[1.32,.22,.8]);
const lid=box('#17232f',9.6,2.3,-2.6,2.7,.1,2,upper);lid.rotation.x=-.26;rod([10.5,1.7,-2.1],[10.5,2.5,-3],.035,C.gold,upper);
for(let x of [8.6,10.6])for(let z of [-3.2,-1.65])cyl(C.darkwood,x,.99,z,.065,1.05,upper);
box('#fff0d7',9.6,1.59,-1.3,2.35,.08,.42,upper);for(let i=0;i<19;i++){let x=8.48+i*.123;box('#c5b99e',x,1.636,-1.3,.012,.009,.4,upper);if(![2,6].includes(i%7))box('#334a51',x+.055,1.69,-1.43,.067,.08,.24,upper)}
chair(9.6,-.3,Math.PI,C.pink);box('#e8dbc4',9.6,1.95,-1.75,.9,.45,.035,upper);for(let x of [8.55,10.65])candle(x,1.8,-2.2);
rod([5.2,.55,-2.2],[5.2,3.25,-2.2],.085,C.gold,upper);rod([5.2,3.25,-2.2],[6.45,2.6,-2.2],.085,C.gold,upper);rod([6.45,2.6,-2.2],[5.2,.55,-2.2],.09,C.wood,upper);
for(let i=1;i<9;i++){let t=i/9;rod([5.2+t*1.25,.55+t*2.05,-2.2],[5.2+t*1.25,3.25-t*.65,-2.2],.012,'#d9b677',upper)}
chair(6.1,.8,Math.PI/2,C.teal);table(7.5,.65,1.1,.8,.95);candle(7.5,1.05,.65);plant(10.9,1,.7);
endRoomProps(musicProps);
replaceConceptRoom(musicProps,'music');
const bathProps=beginRoomProps(upper,8,-8.5);
// Bathroom: freestanding clawfoot bath, water, towels, vanity and drifting steam.
box('#c4d6d6',8,.505,-8.5,7.3,.01,6.3,upper);
for(let x=4.5;x<11.7;x+=.6)for(let z=-11.4;z<-5.4;z+=.6){if((Math.round(x/.6)+Math.round(z/.6))%2===0)box('#dae5e1',x,.514,z,.55,.006,.55,upper)}
block(9.75,-9.4,2.6,3.5);ball('#f6f1e7',9.75,1.2,-9.4,1,upper,[1.28,.6,1.75]);ball('#a9cbd4',9.75,1.62,-9.4,1,upper,[1.05,.08,1.5]);
const tubRim=ring('#fff7e9',9.75,1.65,-9.4,1,.11,upper);tubRim.scale.set(1.16,1.62,1);for(let x of [8.9,10.6])for(let z of [-10.6,-8.2])ball(C.gold,x,.67,z,.14,upper,[1,1.4,1]);
rod([10.95,.7,-10.1],[10.95,2.1,-10.1],.055,C.gold,upper);rod([10.95,2.1,-10.1],[10.35,2.1,-10.1],.055,C.gold,upper);
cabinet(5.9,-11.15,2.7,1.3);ball('#f3f1e6',5.9,1.9,-11.1,.5,upper,[1,.2,.6]);const bathMirror=mesh(new THREE.TorusGeometry(.65,.065,6,40),C.gold,5.9,3.05,-11.45,1,1.2,1,upper);ball('#b4cfd5',5.9,3.05,-11.46,.6,upper,[1,1.2,.07]);
for(let i=0;i<3;i++)box(['#faf1df','#b1cad0','#e0c3cd'][i],6.1,2.03+i*.11,-10.95,.55,.1,.38,upper);
rod([10.7,2.4,-5.6],[10.7,.6,-5.6],.045,C.gold,upper);for(let i=0;i<4;i++){let z=-6-i*.38;rod([10.7,1.5,z],[11.3,1.5,z],.04,C.gold,upper);box(i%2?'#b8cbd0':'#efe8d8',11,1.25,z,.55,.5,.05,upper)}
plant(5.2,-6.1,.85);rug(7,-7,2.1,1.6,'#eee0d4');
for(let i=0;i<8;i++){const m=ball(mat('#ffffff',{transparent:true,opacity:.18,depthWrite:false}),9.75,2+i*.18,-9.4,.16,upper,[1.6,.7,1.6]);m.userData.phase=i;m.userData.preserveRoomActor=true;steamBubbles.push(m)}
endRoomProps(bathProps);
replaceConceptRoom(bathProps,'bath');
// Walkable balcony, continuous railings, winter pots and a little breakfast table.
box(C.cream,0,.25,3.7,7,.45,3.4,upper);box('#d4e0e5',0,.52,3.7,6.9,.05,3.3,upper);
for(let x=-3.3;x<=3.35;x+=.55){cyl(C.cream,x,1.03,5.3,.045,1,upper);ball(C.gold,x,1.58,5.3,.075,upper)}rod([-3.5,1.55,5.3],[3.5,1.55,5.3],.075,C.gold,upper);rod([-3.5,1.64,5.3],[3.5,1.64,5.3],.075,C.snow,upper);
for(let x of [-3.4,3.4]){for(let z=2.3;z<5.4;z+=.55)cyl(C.cream,x,1.03,z,.045,1,upper);rod([x,1.55,2],[x,1.55,5.3],.07,C.gold,upper);block(x,3.7,.2,3.4)}block(0,5.4,7,.2);
buildConceptRoom(upper,ROOM_SCALE,block,'balcony',0,3.7);
// The gallery is reached by a broad central flight with individual treads and brass rails.
buildFloor=0;furnishingGroup=rooms;block(STAIR_X,-3.9,2.8,7);
for(let i=0;i<32;i++){
  const top=.5+(i+1)/32*FLOOR_HEIGHT,z=-.4-(i+.5)*7/32;
  box('#ead8bf',0,top-.12,z,2.55,.24,7/32+.015,stairs);box('#b18f78',0,top+.015,z+.11,2.5,.03,.045,stairs);
  for(let x of [-1.25,1.25]){cyl(C.cream,x,top+.52,z,.035,1,stairs);ball(C.gold,x,top+1.04,z,.055,stairs)}
}
for(let x of [-1.25,1.25]){rod([x,.5,-.4],[x,FLOOR_HEIGHT+.5,-7.4],.12,C.wood,stairs);rod([x,1.55,-.4],[x,FLOOR_HEIGHT+1.55,-7.4],.075,C.gold,stairs)}
// Slim newels terminate at the first tread, leaving the door landing open.
for(let x of [-1.25,1.25]){cyl(C.cream,x,1.05,-.4,.11,1.1,stairs);ball(warm,x,1.65,-.4,.13,stairs)}


stairs.position.x=STAIR_X;

// High ceilings, painted winter pictures, window curtains and suspended candle rings.
function winterPicture(x,z,p){
 box(C.gold,x,3.65,z,.1,1.65,1.45,p);box('#9ebcca',x-.065,3.65,z,.04,1.43,1.23,p);
 ball('#f1e7c7',x-.1,4.03,z-.32,.17,p,[.08,1,1]);
 mesh(geom.cone,'#dfeaf1',x-.105,3.42,z+.05,.025,.75,.49,p);mesh(geom.cone,'#bdd4df',x-.115,3.34,z-.29,.028,.59,.36,p);
}
for(const p of [rooms,upper]){
 const ceiling=p===rooms?9.15:8.65;
 for(let x of [-8,8])for(let z of [-8.5,-1.5]){

  if(p===rooms&&x===-8&&z===-1.5)continue;
  // Suspended medieval lantern installed below after room construction.
 }
 for(let z of [-5.9,-3.3])winterPicture(-4.24,z,p);
 for(let x of [-10,-6,6,10]){
  rod([x-1.1,5.3,-11.65],[x+1.1,5.3,-11.65],.04,C.gold,p);
 }
}

// Raised plaster panels, brass rosettes and folded velvet curtains dress the generous walls.
for(const p of [rooms,upper]){
 for(const x of [-10,-6,6,10])for(const dx of [-.9,.9]){
  const color=p===upper?'#243f70':'#356847';
  for(let f=0;f<4;f++)cyl(color,x+dx+(f-1.5)*.063,3.5,-11.55,.058,3.15,p);
  ring(C.gold,x+dx,2.7,-11.55,.105,.018,p);
 }
}
// Hand-stitched quilt and small brass feet on the bed.


// Spacious staircase tower: solid lower floor, guarded upper opening and connecting doors.
for(const [parent,level] of [[rooms,0],[upper,1]]){
 buildFloor=level;
 const decks=level===0?[[STAIR_X,-5,6,14]]:[[STAIR_X-2.14,-5,1.72,14],[STAIR_X+2.14,-5,1.72,14],[STAIR_X,-9.65,3.2,4.7],[STAIR_X,.9,3.2,2.2]];
 for(const [x,z,w,d] of decks){box('#8eabbb',x,.18,z,w,.5,d,parent);box('#cba981',x,.44,z,w,.1,d,parent)}
 wallZ(-18,-5,14,level?8.6:9.1,parent);wallX(STAIR_X,-12,6,level?8.6:9.1,parent);wallX(STAIR_X,2,6,level?8.6:9.1,parent);
 block(-18,-5,.4,14);block(STAIR_X,-12,6,.4);block(STAIR_X,2,6,.4);
 for(const z of [-9,-5,-1]){const win=windowAt(-17.72,2,z,1.1,3.2,parent,Math.PI/2)}
}
box(C.cream,STAIR_X,18.8,-5,6.5,.35,14.7,roof);hipRoof(STAIR_X,19.0,-5,6.8,14.9,3.1,roof);
buildFloor=0;furnishingGroup=rooms;

for(const x of [-10.7,-5.7,5.7,10.7]){
 box(x<0?'#256e77':'#a73654',x,3.6,2.52,.62,3.3,.07,facade);box(C.gold,x,5.3,2.54,.8,.09,.13,facade);ball(C.gold,x,4.2,2.59,.16,facade,[1,1.2,.22]);
 for(const y of [.8,6.65])box(C.gold,x,y,2.5,.75,.12,.17,facade);
}
// Closed room doors are animated objects, with readable plaques on both sides.
const roomDoors=[],doorPlaques=new Map();
let doorPlaqueArtwork=null;
function doorPlaque(label){
 if(doorPlaques.has(label))return doorPlaques.get(label);const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=320;const c=canvas.getContext('2d');if(!c?.fillText)return null;
 c.clearRect?.(0,0,1024,320);
 if(doorPlaqueArtwork)c.drawImage(doorPlaqueArtwork,0,0,1024,320);else{c.fillStyle='#15394b';c.fillRect(0,0,1024,320);c.strokeStyle='#c9a65e';c.lineWidth=12;c.strokeRect(12,12,1000,296)}
 c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff4da';c.shadowColor='#071c24';c.shadowBlur=3;c.shadowOffsetY=2;
 let size=72;c.font=`${size}px Pelmeshka`;const measure=text=>c.measureText?c.measureText(text).width:text.length*size*.57;let lines=[label];
 if(measure(label)>730&&label.includes(' ')){const words=label.split(' ');let best=1;for(let i=1;i<words.length;i++)if(Math.abs(words.slice(0,i).join(' ').length-words.slice(i).join(' ').length)<Math.abs(words.slice(0,best).join(' ').length-words.slice(best).join(' ').length))best=i;lines=[words.slice(0,best).join(' '),words.slice(best).join(' ')]}
 while(size>30&&(lines.some(line=>measure(line)>690)||size*1.16*lines.length>132)){size-=2;c.font=`${size}px Pelmeshka`}
 lines.forEach((line,i)=>c.fillText(line,512,164+(i-(lines.length-1)/2)*size*1.16));
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=8;doorPlaques.set(label,texture);return texture;
}
function batchDoorLeaf(root){
 const bins=new Map();for(const child of [...root.children])if(child.isMesh){child.updateMatrix();const g=child.geometry.index?child.geometry.toNonIndexed():child.geometry.clone();g.applyMatrix4(child.matrix);if(!bins.has(child.material))bins.set(child.material,[]);bins.get(child.material).push(g);root.remove(child)}
 for(const [material,geos] of bins){const length=geos.reduce((sum,g)=>sum+g.attributes.position.array.length,0),positions=new Float32Array(length),normals=new Float32Array(length),uvs=new Float32Array(length/3*2);let offset=0;for(const g of geos){positions.set(g.attributes.position.array,offset);normals.set(g.attributes.normal.array,offset);if(g.attributes.uv)uvs.set(g.attributes.uv.array,offset/3*2);offset+=g.attributes.position.array.length;g.dispose()}const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));geometry.setAttribute('normal',new THREE.BufferAttribute(normals,3));geometry.setAttribute('uv',new THREE.BufferAttribute(uvs,2));geometry.computeBoundingSphere();const m=new THREE.Mesh(geometry,material);m.castShadow=m.receiveShadow=true;root.add(m)}
}
function curvedDoorShape(width,height,side,hingeX,inset=0,bottom=0){
 const r=width/2,left=side<0?-r+inset:inset,right=side<0?-inset:r-inset,s=new THREE.Shape();
 s.moveTo(left-hingeX,bottom);s.lineTo(right-hingeX,bottom);
 for(let i=0;i<=32;i++){const x=right+(left-right)*i/32,y=height-r+Math.sqrt(Math.max(0,r*r-x*x))-inset;s.lineTo(x-hingeX,y)}
 s.closePath();return s;
}
function curvedDoorMesh(shape,color,depth,parent){return mesh(new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:2,curveSegments:32}),color,0,0,-depth/2,1,1,1,parent)}
function roomDoor(x,z,floor,yaw,negative,positive,width=2.1){
 const g=new THREE.Group(),parent=floor?upper:rooms;g.position.set(x,.5,z);g.rotation.y=yaw;parent.add(g);const leaves=[];
 const height=4.68;
 // Plaster spandrel closes the corners between the rounded opening and the straight lintel.
 const cap=new THREE.Shape();cap.moveTo(-width/2-.07,height+.13);cap.lineTo(width/2+.07,height+.13);cap.lineTo(width/2+.07,height-width/2-.05);
 for(let i=0;i<=48;i++){const x=width/2-width*i/48;cap.lineTo(x,height-width/2+Math.sqrt(Math.max(0,width*width/4-x*x))+.035)}cap.lineTo(-width/2-.07,height-width/2-.05);cap.closePath();
 if(negative!=='Зимний сад')mesh(new THREE.ExtrudeGeometry(cap,{depth:.38,bevelEnabled:false}),C.cream,0,0,-.19,1,1,1,g);
 for(const zFace of [-.23,.23])portalOutline(0,0,zFace,width+.1,height+.1,g);
 for(const side of [-1,1]){const hinge=new THREE.Group(),hx=side*width/2;hinge.position.x=hx;g.add(hinge);const cx=-side*width/4;
 sculptDoorLeaf(hinge,width,height,side,hx,ROOM_SCALE,curvedDoorShape,!!floor);batchDoorLeaf(hinge);leaves.push(hinge)}
 for(const [side,label] of [[-1,positive],[1,negative]]){const map=doorPlaque(label);if(map){const w=Math.min(width-.45,1.25),h=w*ROOM_SCALE/3.2,plaque=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false}));plaque.raycast=()=>{};plaque.position.set(0,height+.16+h/2,side*.31);plaque.rotation.y=side<0?Math.PI:0;plaque.userData.isDoorPlaque=true;plaque.userData.plaqueLabel=label;g.add(plaque)}}
 g.traverse(o=>{o.userData.dynamic=true;o.userData.doorIndex=roomDoors.length});const door={x,z,floor,yaw,width,negative,positive,leaves,g,open:0,target:0,hold:0};roomDoors.push(door);return door;
}
for(const floor of [0,1]){
 const left=floor?['Детская','Королевская спальня']:['Королевская кухня','Библиотека'],right=floor?['Ванная','Музыкальная гостиная']:['Обсерватория','Столовая'],hall=floor?'Галерея':'Коридор';
 for(const [j,z] of [-8.5,-1.5].entries()){roomDoor(-4,z,floor,Math.PI/2,left[j],hall);roomDoor(4,z,floor,Math.PI/2,hall,right[j])}
 roomDoor(-8,-5,floor,0,left[0],left[1]);roomDoor(8,-5,floor,0,right[0],right[1]);roomDoor(-12,-1.5,floor,Math.PI/2,'Лестничная башня',left[1],2.35);
}
roomDoor(0,2,1,0,'Галерея','Снежный балкон',3.1);
roomDoor(0,-12,0,0,'Тронный зал','Коридор',2.6);
roomDoor(22,3.5,0,0,'Зимний сад','Двор замка',2.4);

// Six original heroes share the same movement rig and keep their chosen appearance.
let appearance={type:'girl',skin:0,variants:{}};
const avatar=new THREE.Group();scene.add(avatar);avatar.position.set(0,.35,8.5);avatar.rotation.y=Math.PI;
let characterRig=createCharacter(appearance.type,appearance.skin),body=characterRig.root,legs=characterRig.legs;avatar.add(body);
const shadowTex=(()=>{let c=document.createElement('canvas');c.width=c.height=64;let ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,32,1,32,32,30);g.addColorStop(0,'rgba(49,72,92,.35)');g.addColorStop(1,'rgba(49,72,92,0)');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();const playerShadow=mesh(new THREE.PlaneGeometry(1.7,1.7),new THREE.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-4}),0,.37,21);playerShadow.rotation.x=-Math.PI/2;playerShadow.castShadow=false;
const marker=ring('#f5deb2',0,.32,0,.35,.025);marker.visible=false;

// Room destinations carry an explicit floor, so quests cannot trigger through a ceiling.
roomDoor(-8,-12,0,0,'Картинная галерея','Королевская кухня',2.2);
buildFloor=0;buildArtGallery(rooms,ROOM_SCALE,block);
const places=[
 {name:'Двор замка',icon:'❄',x:0,z:21,floor:0,zone:'Снаружи',sub:'Фонтан, ели и тихий снег'},
 {name:'Тронный зал',icon:'♔',x:0,z:-17,floor:0,zone:'Первый этаж',sub:'Большой парадный зал и королевский трон'},
 {name:'Библиотека',icon:'▤',x:-11.4,z:-1.5,floor:0,zone:'Первый этаж',sub:'Книги и уютный уголок для чтения'},
 {name:'Королевская кухня',icon:'♨',x:-8,z:-9.1,floor:0,zone:'Первый этаж',sub:'Пряности и свежий хлеб'},
 {name:'Столовая',icon:'♧',x:6.8,z:-4.0,floor:0,zone:'Первый этаж',sub:'Накрытый стол и фарфоровый сервиз'},
 {name:'Обсерватория',icon:'✧',x:8.5,z:-6.5,floor:0,zone:'Первый этаж',sub:'Созвездия над королевством'},
 {name:'Лестничная галерея',icon:'⌂',x:STAIR_X,z:-8.4,floor:1,zone:'Второй этаж',sub:'Верхняя площадка боковой башни'},
 {name:'Королевская спальня',icon:'☾',x:-6.4,z:-2.2,floor:1,zone:'Второй этаж',sub:'Балдахин, зеркало и зимние сны'},
 {name:'Детская',icon:'♞',x:-5.3,z:-8.5,floor:1,zone:'Второй этаж',sub:'Игрушечный замок и паровозик'},
 {name:'Музыкальная гостиная',icon:'♫',x:7.3,z:-1.6,floor:1,zone:'Второй этаж',sub:'Рояль, арфа и любимая мелодия'},
 {name:'Ванная',icon:'◌',x:7.5,z:-9,floor:1,zone:'Второй этаж',sub:'Тёплая вода, мозаика и облачка пара'},
 {name:'Снежный балкон',icon:'❅',x:.4,z:3.5,floor:1,zone:'Второй этаж',sub:'Горячий чай и вид на королевство'},
 {name:'Зимний сад',icon:'❀',x:22,z:-2,floor:0,zone:'Снаружи',sub:'Цветущая оранжерея и зелёные растения'},
 {name:'Лестничная башня',icon:'⌂',x:STAIR_X,z:.65,floor:0,zone:'Первый этаж',sub:'Боковая лестница на второй этаж'},
 {name:'Коридор',icon:'⌂',x:0,z:-2.4,floor:0,zone:'Первый этаж',sub:'Проход к комнатам и отдельному тронному залу'},
 {name:'Снежная крепость',icon:'❄',x:-17.2,z:10.6,floor:0,zone:'Снаружи',sub:'Строй из разноцветных ледяных блоков',fortress:true},
 {name:'Картинная галерея',icon:'▤',x:-8,z:-18.5,floor:0,zone:'Первый этаж',sub:'Картины и игра «Найди отличия»'},
 {name:'Большой каток',icon:'❄',x:0,z:32,floor:0,zone:'Снаружи',sub:'Катание по льду и объёмные предметы на Р',rink:true},
 {name:'Конюшня и турнир',icon:'♞',x:27.5,z:24,floor:0,zone:'Снаружи',sub:'Конюшня и дорожки конных догонялок',race:true},
 {name:'Экоферма',icon:'❀',x:48.5,z:20.3,floor:0,zone:'Снаружи',sub:'Накорми корову, овечку, лошадь и кролика'}
];
// Furnishings open speech activities directly, with no story or collectible-light gate.
const interactionPoints=[
 {x:2.3,z:-20,floor:0,task:'tictactoe'},
 {x:-7.3,z:-1.1,floor:0,task:'syllables'},
 {x:-8.1,z:-7.3,floor:0,task:'plural'},
 {x:-6.7,z:-3.65,floor:1,task:'mine'},
 {x:8,z:-8.2,floor:0,task:'rocket'},
 {x:-5.9,z:-10.7,floor:1,task:'half'},
 {x:9.6,z:-1.3,floor:1,task:'chain'},
 {x:9.75,z:-9.4,floor:1,task:'cleaning'},
 {x:6.4,z:-2.5,floor:1,task:'memory'},
 {x:48.5,z:20.3,floor:0,task:'farm'},
 {x:0,z:4.2,floor:1,task:'chain'},
 {x:8,z:-1.6,floor:0,task:'count'},
 {x:22,z:-4,floor:0,task:'kind'}
];
const collected=new Set();
let awakened=true;
for(const list of [places,interactionPoints])for(const entry of list)Object.assign(entry,roomPoint(entry.x,entry.z));
buildFloor=0;addConceptAccents(rooms,ROOM_SCALE,block,'throne',0,-19);addConceptAccents(rooms,ROOM_SCALE,block,'corridor',0,-5);addConceptAccents(rooms,ROOM_SCALE,block,'stairs',STAIR_X,-5);
buildFloor=1;addConceptAccents(upper,ROOM_SCALE,block,'stairs',STAIR_X,-5);buildFloor=0;
// Material batching cuts static draw calls while preserving roof visibility.
function batch(group){group.updateMatrixWorld(true);const groupInverse=group.matrixWorld.clone().invert();const bins=new Map(),keep=[];group.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.userData.dynamic||o.material.transparent||flames.includes(o)||flowers.some(f=>f.children.includes(o))||flags.includes(o)||o===marker)return;let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(groupInverse,o.matrixWorld));let key=o.material.uuid+':'+o.layers.mask+':'+(o.userData.seasonRole||'')+':'+(o.userData.treeKey||'');let bin=bins.get(key);if(!bin){bin={mat:o.material,layers:o.layers.mask,seasonRole:o.userData.seasonRole,treeKey:o.userData.treeKey,geos:[],meshes:[]};bins.set(key,bin)}bin.geos.push(g);bin.meshes.push(o)});for(let b of bins.values()){let len=b.geos.reduce((a,g)=>a+g.attributes.position.array.length,0);let pos=new Float32Array(len),normal=new Float32Array(len),uv=new Float32Array(len/3*2),off=0;for(let g of b.geos){pos.set(g.attributes.position.array,off);normal.set(g.attributes.normal.array,off);if(g.attributes.uv)uv.set(g.attributes.uv.array,off/3*2);off+=g.attributes.position.array.length;g.dispose()}let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(normal,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.computeBoundingBox();g.computeBoundingSphere();let m=new THREE.Mesh(g,b.mat);m.userData.seasonRole=b.seasonRole;m.userData.treeKey=b.treeKey;m.layers.mask=b.layers;m.castShadow=true;m.receiveShadow=true;keep.push(m);for(let o of b.meshes)o.removeFromParent()}for(let m of keep)group.add(m)}
buildRoyalStables(world,ROOM_SCALE,block);
const ecoFarm=buildEcoFarm(world,ROOM_SCALE,block);
const courtyardHearth=buildFireplace(world);courtyardHearth.root.position.set(-7,.27,16);courtyardHearth.root.scale.set(1/ROOM_SCALE,1,1/ROOM_SCALE);block(-7,16,4.2/ROOM_SCALE,2.4/ROOM_SCALE);
const newYearDecor=addNewYearDecor({world,rooms,upper,facade,doors:roomDoors,scale:ROOM_SCALE,block:(floor,x,z,w,d)=>{buildFloor=floor;block(x,z,w,d)}});buildFloor=0;
addCastleExterior({facade,upperFacade,roof,scale:ROOM_SCALE});
for(const root of [...winterProps,...newYearDecor.roots])root.traverse(o=>{if(o.isMesh)o.userData.seasonRole='winterDecor';});
polishWorldMaterials(scene,renderer);
for(let g of [world,shell,rooms,roof,garden,facade,upper,upperShell,upperFacade,stairs])batch(g);


// The environment expands on the ground plane; the explorer keeps normal proportions.
const environment=new THREE.Group();environment.scale.set(ROOM_SCALE,1,ROOM_SCALE);scene.add(environment);
for(const group of [world,shell,rooms,roof,garden,facade,upper,upperShell,upperFacade,stairs,avatar])environment.add(group);
for(const light of [...scene.children])if(light.isPointLight)environment.add(light);
avatar.scale.set(1/ROOM_SCALE,1,1/ROOM_SCALE);playerShadow.scale.setScalar(1/ROOM_SCALE);
const lanternAtmosphere=createLanternAtmosphere(environment,ROOM_SCALE,FLOOR_HEIGHT);batch(lanternAtmosphere.root);
const cameraBlockerRoots=[world,shell,rooms,roof,facade,upper,upperShell,upperFacade,stairs,garden];
const lowerCameraRoots=[shell,rooms,facade,stairs,upper],upperCameraRoots=[upper,upperShell,upperFacade,roof,stairs];
function cameraSurfaces(){return stairTravel?cameraBlockerRoots:inside?(floorLevel===0?lowerCameraRoots:upperCameraRoots):cameraBlockerRoots}
const cameraRay=new THREE.Raycaster(),cameraAnchor=new THREE.Vector3(),cameraDesired=new THREE.Vector3();
const cameraSightTarget=new THREE.Vector3(),cameraDirection=new THREE.Vector3();
let doorLookLift=0,raceCameraMin=Infinity,raceCameraMax=0;
function dampAngle(current,desired,amount){return current+Math.atan2(Math.sin(desired-current),Math.cos(desired-current))*amount}
const fortressCamera={yaw:-2.3,pitch:.65,zoom:1};
function updateFollowCamera(dt){
 // The arena has its own elevated camera. Moving racers must never push it inward.
 if(raceController?.active){
  cameraAnchor.copy(raceController.focus);cameraYaw=dampAngle(cameraYaw,avatar.rotation.y+orbitYaw,1-Math.exp(-9*dt));
  const pitch=THREE.MathUtils.clamp(tilt+.43,.45,1.25),distance=42*zoom;
  cameraDesired.set(cameraAnchor.x-Math.sin(cameraYaw)*Math.cos(pitch)*distance,cameraAnchor.y+Math.sin(pitch)*distance,cameraAnchor.z-Math.cos(cameraYaw)*Math.cos(pitch)*distance);
  if(!cameraReady){camera.position.copy(cameraDesired);cameraReady=true;}else camera.position.lerp(cameraDesired,1-Math.exp(-12*dt));
  camera.fov=62;camera.updateProjectionMatrix();camera.lookAt(cameraAnchor);body.visible=true;
  const actual=camera.position.distanceTo(cameraAnchor);raceCameraMin=Math.min(raceCameraMin,actual);raceCameraMax=Math.max(raceCameraMax,actual);
  canvas.dataset.camera='race';canvas.dataset.cameraClearance=actual.toFixed(3);canvas.dataset.cameraFov='62';canvas.dataset.raceCameraRange=[raceCameraMin,raceCameraMax].map(n=>n.toFixed(3)).join(',');return;
 }

 if(fortressController?.active){
  const view=fortressCamera,distance=26*view.zoom;cameraAnchor.copy(fortressController.focus);
  cameraDesired.set(cameraAnchor.x-Math.sin(view.yaw)*Math.cos(view.pitch)*distance,cameraAnchor.y+Math.sin(view.pitch)*distance,cameraAnchor.z-Math.cos(view.yaw)*Math.cos(view.pitch)*distance);
  if(!cameraReady){camera.position.copy(cameraDesired);cameraReady=true;}else camera.position.lerp(cameraDesired,1-Math.exp(-12*dt));
  camera.fov=62;camera.updateProjectionMatrix();camera.lookAt(cameraAnchor);body.visible=true;
  canvas.dataset.camera='fortress';canvas.dataset.cameraClearance=camera.position.distanceTo(cameraAnchor).toFixed(2);canvas.dataset.fortressView=[view.yaw,view.pitch,view.zoom].map(n=>n.toFixed(3)).join(',');return;
 }

 const p=avatar.position;cameraYaw=dampAngle(cameraYaw,avatar.rotation.y+orbitYaw,(1-Math.exp(-9*dt)));
 const forward=new THREE.Vector3(Math.sin(cameraYaw),0,Math.cos(cameraYaw));
 cameraAnchor.set(p.x*ROOM_SCALE,p.y+1.4,p.z*ROOM_SCALE);if(fortressController?.active)cameraAnchor.copy(fortressController.focus);if(raceController?.active)cameraAnchor.copy(raceController.focus);
 const desiredDistance=(raceController?.active?42:fortressController?.active?26:inside?5.8:7)*zoom,viewTilt=THREE.MathUtils.clamp(tilt+(raceController?.active ? .43 : 0),-.35,1.35);
 cameraDesired.copy(cameraAnchor).addScaledVector(forward,-Math.cos(viewTilt)*desiredDistance);cameraDesired.y+=.45+Math.sin(viewTilt)*desiredDistance;
 environment.updateMatrixWorld(true);
 cameraDirection.subVectors(cameraDesired,cameraAnchor);const maxLength=cameraDirection.length();cameraDirection.normalize();
 cameraRay.set(cameraAnchor,cameraDirection);cameraRay.near=.12;cameraRay.far=maxLength;
 const hits=cameraRay.intersectObjects(cameraSurfaces(),true);const hit=hits.find(h=>h.object.visible&&!h.object.material.transparent&&h.distance>.15);
 let clearance=maxLength;if(hit)clearance=Math.max(.1,hit.distance-.28);
 if(clearance<3.8){
  const raised=cameraDesired.clone();raised.y=Math.min(raised.y+1,floorLevel*FLOOR_HEIGHT+8.65);
  const raisedDirection=raised.clone().sub(cameraAnchor),raisedLength=raisedDirection.length();raisedDirection.normalize();cameraRay.set(cameraAnchor,raisedDirection);cameraRay.far=raisedLength;
  const raisedHit=cameraRay.intersectObjects(cameraSurfaces(),true).find(h=>h.object.visible&&!h.object.material.transparent&&h.distance>.15),raisedClearance=raisedHit?Math.max(.1,raisedHit.distance-.28):raisedLength;
  if(raisedClearance>clearance+.7){clearance=raisedClearance;cameraDirection.copy(raisedDirection)}
 }

 cameraDesired.copy(cameraAnchor).addScaledVector(cameraDirection,clearance);
 if(!cameraReady){camera.position.copy(cameraDesired);cameraReady=true}else{
  camera.position.lerp(cameraDesired,(1-Math.exp(-14*dt)));
  // Clamp after smoothing, so a moving camera never eases through the back of a wall.
  const actualDirection=new THREE.Vector3().subVectors(camera.position,cameraAnchor),actualDistance=actualDirection.length();
  if(actualDistance>.1&&camera.position.distanceTo(cameraDesired)>.12){cameraRay.set(cameraAnchor,actualDirection.normalize());cameraRay.far=actualDistance;const obstruction=cameraRay.intersectObjects(cameraSurfaces(),true).find(h=>h.object.visible&&!h.object.material.transparent&&h.distance>.15);if(obstruction)camera.position.copy(cameraAnchor).addScaledVector(actualDirection,Math.max(.1,obstruction.distance-.28))}
 }
 const desiredFov=62+Math.max(0,3.2-clearance)*7;camera.fov=lerp(camera.fov,desiredFov,(1-Math.exp(-6*dt)));camera.updateProjectionMatrix();
 const signAhead=roomDoors.some(d=>{if(d.floor!==floorLevel)return false;const dx=d.x-p.x,dz=d.z-p.z,dist=Math.hypot(dx,dz);return dist>.15&&dist<2.1&&(dx*forward.x+dz*forward.z)>dist*.78});
 doorLookLift=THREE.MathUtils.damp(doorLookLift,signAhead?.95:0,5,dt);
 cameraSightTarget.copy(cameraAnchor).addScaledVector(forward,2.2);cameraSightTarget.y+=doorLookLift-.03;camera.lookAt(cameraSightTarget);
 body.visible=camera.position.distanceTo(cameraAnchor)>.65;
 canvas.dataset.camera=Math.abs(orbitYaw)>.01?'orbit':'behind';canvas.dataset.cameraPitch=tilt.toFixed(3);canvas.dataset.cameraClearance=camera.position.distanceTo(cameraAnchor).toFixed(2);
}

// The map brings you to the named door; entering still happens through the door.
function roomEntryForPlace(place){
 if(place.name==='Коридор'||place.name==='Лестничная галерея')return null;
 const d=roomDoors.find(d=>d.floor===place.floor&&['Тронный зал','Зимний сад','Картинная галерея'].includes(place.name)&&d.negative===place.name)||roomDoors.find(d=>d.floor===place.floor&&Math.abs(d.x)===4&&(d.negative===place.name||d.positive===place.name))||roomDoors.find(d=>d.floor===place.floor&&place.name==='Снежный балкон'&&d.positive===place.name);
 if(!d)return null;const side=d.negative===place.name?1:-1;return {x:d.x+Math.sin(d.yaw)*side*1.1,z:d.z+Math.cos(d.yaw)*side*1.1,angle:Math.atan2(-Math.sin(d.yaw)*side,-Math.cos(d.yaw)*side)};
}
// Navigation on a half-metre grid, with real door openings and obstacles.
function doorBlocks(d,x,z){const dx=x-d.x,dz=z-d.z;return Math.abs(dx*Math.sin(d.yaw)+dz*Math.cos(d.yaw))<.14+.42/ROOM_SCALE&&Math.abs(dx*Math.cos(d.yaw)-dz*Math.sin(d.yaw))<d.width/2+.42/ROOM_SCALE}
const cell=.5, N=321, origin=-80;function walkable(x,z,level=floorLevel,ignoreDoors=false){if(level===0&&fortressController?.blocksMovement(x,z))return false;if(level===1&&Math.abs(x-STAIR_X)<1.29&&z> -7.3&&z< -.2)return false;if(level===0){if((x/OUTDOOR_BOUNDS.x)**2+(z/OUTDOOR_BOUNDS.z)**2>.97)return false}else if(!(x>-17.8&&x<-11.8&&z>-11.8&&z<1.78)&&!(x>-11.8&&x<11.8&&z>-11.8&&z<1.78)&&!(x>-3.1&&x<3.1&&z>=1.78&&z<5.08))return false;if(!ignoreDoors&&roomDoors.some(d=>d.floor===level&&d.open<.85&&doorBlocks(d,x,z)))return false;return !blockersByFloor[level].some(b=>Math.abs(x-b.x)<b.w+.42/ROOM_SCALE&&Math.abs(z-b.z)<b.d+.42/ROOM_SCALE)}
const grids=[0,1].map(level=>{const grid=new Uint8Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++)grid[j*N+i]=walkable(origin+i*cell,origin+j*cell,level,true)?1:0;return grid});
function gridPos(x,z){return [THREE.MathUtils.clamp(Math.round((x-origin)/cell),0,N-1),THREE.MathUtils.clamp(Math.round((z-origin)/cell),0,N-1)]}
function pathTo(x,z){const grid=grids[floorLevel];let [sx,sz]=gridPos(avatar.position.x,avatar.position.z),[ex,ez]=gridPos(x,z);if(!grid[ez*N+ex]){let best=Infinity,bx=ex,bz=ez;for(let dz=-4;dz<=4;dz++)for(let dx=-4;dx<=4;dx++){let xx=ex+dx,zz=ez+dz;if(xx<0||zz<0||xx>=N||zz>=N||!grid[zz*N+xx])continue;let d=dx*dx+dz*dz;if(d<best){best=d;bx=xx;bz=zz}}ex=bx;ez=bz}let start=sz*N+sx,end=ez*N+ex,open=[start],came=new Int32Array(N*N).fill(-1),cost=new Float32Array(N*N).fill(Infinity),closed=new Uint8Array(N*N);cost[start]=0;let heuristic=n=>Math.hypot(n%N-ex,Math.floor(n/N)-ez);let steps=0;while(open.length&&steps++<35000){let best=0;for(let i=1;i<open.length;i++)if(cost[open[i]]+heuristic(open[i])<cost[open[best]]+heuristic(open[best]))best=i;let n=open.splice(best,1)[0];if(n===end){let points=[];while(n!==start&&n!==-1){points.push(new THREE.Vector2(origin+(n%N)*cell,origin+Math.floor(n/N)*cell));n=came[n]}return points.reverse()}closed[n]=1;let nx=n%N,nz=Math.floor(n/N);for(let [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){let ix=nx+dx,iz=nz+dz;if(ix<0||iz<0||ix>=N||iz>=N)continue;let nn=iz*N+ix;if(!grid[nn]||closed[nn]||(dx&&dz&&(!grid[nz*N+ix]||!grid[iz*N+nx])))continue;let nc=cost[n]+Math.hypot(dx,dz);if(nc<cost[nn]){cost[nn]=nc;came[nn]=n;if(!open.includes(nn))open.push(nn)}}}return []}

let floorLevel=0,stairTravel=null,doorTravel=null,pendingFloor=null,trainRunning=false,trainPhase=0,steamOn=true;
let started=false,inside=false,nearest=-1,route=[],keys=new Set(),drag=null,joy={x:0,y:0},modal=null,angle=Math.PI,orbitYaw=0,tilt=.17,zoom=1,cameraYaw=Math.PI,cameraReady=false;
let moveTime=0,toastTimer,prevFocus,speechController=null,seasonalController=null,discoveryController=null,jigsawController=null;
const raycaster=new THREE.Raycaster(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),-.4);
function toast(t){$('#toast').textContent=t;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),3700)}
function start(){if(started)return;started=true;cameraReady=false;document.body.classList.add('started');setTimeout(()=>$('#welcome').hidden=true,600);canvas.focus();toast('W/S — идти, A/D — поворачиваться. Вход — прямо перед вами.')}$('#startBtn').onclick=start;$('#menuHero').onclick=()=>$('#appearanceBtn').click();$('#menuHelp').onclick=()=>$('#helpBtn').click();$('#menuSound').onclick=()=>$('#soundBtn').click();
function openModal(id){if(stairTravel||doorTravel)return;fortressController?.close();rinkController?.close();raceController?.close();pendingFloor=null;marker.visible=false;if(modal){careController?.close();if(modal.id==='seasonalModal')seasonalController?.close();if(modal.id==='discoveryModal')discoveryController?.close();if(modal.id==='jigsawModal')jigsawController?.close();modal.hidden=true;prevFocus=canvas}else prevFocus=document.activeElement;modal=$(id);modal.hidden=false;const scroll=modal.querySelector('.modal-scroll');if(scroll)scroll.scrollTop=0;keys.clear();joy={x:0,y:0};$('#stick').style.transform='';route=[];body.position.y=0;legs.forEach(l=>l.rotation.x=0);modal.querySelector('button').focus()}function closeModal(){if(!modal)return;careController?.close();coloringController?.close();raceController?.close();differenceController?.close();speechController?.onClose();seasonalController?.close();discoveryController?.close();jigsawController?.close();modal.hidden=true;modal=null;$('#mapBtn').setAttribute('aria-expanded','false');(prevFocus||canvas).focus()}
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=closeModal);document.querySelectorAll('.modal-shade').forEach(m=>m.onclick=e=>{if(e.target===m)closeModal()});$('#helpBtn').onclick=()=>openModal('#helpModal');$('#mapBtn').onclick=()=>{openModal('#mapModal');$('#mapBtn').setAttribute('aria-expanded','true')};
$('#mapGrid').innerHTML=['Снаружи','Первый этаж','Второй этаж'].map(zone=>`<h3 class="map-floor-title">${zone}</h3>`+places.map((p,i)=>p.zone===zone?`<button data-place="${i}">${icon(roomIcon(p.name))}<div>${p.name}<small>${p.sub}</small></div></button>`:'').join('')).join('');
document.querySelectorAll('[data-place]').forEach(b=>b.onclick=()=>{start();let p=places[+b.dataset.place],entry=roomEntryForPlace(p);floorLevel=p.floor;pendingFloor=null;avatar.position.set(entry?entry.x:p.x,.5+floorLevel*FLOOR_HEIGHT,entry?entry.z:p.z);angle=p.z>2&&floorLevel===1?0:Math.abs(p.x)>4&&Math.abs(p.x)<12&&p.name!=='Королевская кухня'?(p.x<0?-Math.PI/2:Math.PI/2):Math.PI;if(entry)angle=entry.angle;avatar.rotation.y=angle;orbitYaw=0;cameraYaw=angle;cameraReady=false;route=[];marker.visible=false;closeModal();if(p.fortress){angle=-2.3;avatar.rotation.y=angle;fortressController.open();}if(p.rink)rinkController.open();if(p.race)raceController.open();if(p.name==='Экоферма')angle=avatar.rotation.y=cameraYaw=Math.PI;toast(entry?`${p.name} · нажмите E, чтобы войти`:`${p.name} · ${p.zone}`)});
function stairAccess(level){return {x:STAIR_X+1.65,z:level===0?-1.5:-8.2};}
function nearStairAccess(x,z,level){const a=stairAccess(level),endZ=level===0?.65:-8.2;return Math.hypot(x-STAIR_X,z-endZ)<1.6||(x>STAIR_X+1.32&&x<-12.15&&Math.hypot(x-a.x,z-a.z)<1.4);}
function beginStairs(to){
 if(stairTravel||to===floorLevel)return;
 route=[];marker.visible=false;pendingFloor=null;keys.clear();joy={x:0,y:0};$('#stick').style.transform='';
 const entryZ=floorLevel===0?.65:-8.2,approach=[];
 // From the doorway, walk along the clear side landing and round the first tread.
 if(floorLevel===0&&avatar.position.z<.5&&avatar.position.x>STAIR_X+1.3)approach.push(new THREE.Vector2(Math.max(STAIR_X+1.65,avatar.position.x),.75));
 approach.push(new THREE.Vector2(STAIR_X,entryZ));
 stairTravel={from:floorLevel,to,elapsed:0,duration:4.1,approach};
 toast(to===1?'Поднимаемся в уютные покои':'Спускаемся в парадные залы');
}
function requestFloor(to){if(stairTravel||to===floorLevel)return;const a=stairAccess(floorLevel);pendingFloor=to;if(nearStairAccess(avatar.position.x,avatar.position.z,floorLevel)){beginStairs(to);return;}route=pathTo(a.x,a.z);if(!route.length){pendingFloor=null;toast('Вход в лестничную башню — через библиотеку.')}else toast('Идём к боковой лестнице…')}
document.querySelectorAll('[data-floor]').forEach(b=>b.onclick=()=>requestFloor(+b.dataset.floor));

function refreshMenuPortrait(){}
function renderMenuPortrait(){}
let portraitCache=null;
function characterPortrait(type){
 if(!portraitCache){portraitCache=new Map();const canvas=document.createElement('canvas'),r=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(180,180);r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.05;const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight('#e9f4ff','#9dadae',3));const l=new THREE.DirectionalLight('#fff0d4',3);l.position.set(-2,4,5);sc.add(l);const cam=new THREE.PerspectiveCamera(29,1,.1,15);cam.position.set(1.2,1.6,3.6);cam.lookAt(0,1.4,0);
 for(const c of characterCatalog){const rig=createCharacter(c.id,0);sc.add(rig.root);r.render(sc,cam);portraitCache.set(c.id,canvas.toDataURL('image/png'));sc.remove(rig.root);disposeCharacter(rig)}r.dispose()}
 return portraitCache.get(type);
}
let previewRenderer=null,previewScene=null,previewCamera=null,previewModel=null;
function renderAppearanceControls(){
 const def=characterCatalog.find(c=>c.id===appearance.type);$('#appearanceTitle').textContent=def.name;$('#skinTitle').textContent=def.skins[appearance.skin][0];
 $('#characterChoices').innerHTML=characterCatalog.map(c=>`<button class="character-choice ${c.id===appearance.type?'selected':''}" data-character="${c.id}" aria-pressed="${c.id===appearance.type}"><img class="hero-choice-portrait" src="${characterPortrait(c.id)}" alt="">${c.name}</button>`).join('');
 $('#skinChoices').innerHTML=def.skins.map((skin,i)=>`<button class="skin-choice ${i===appearance.skin?'selected':''}" data-skin="${i}" aria-pressed="${i===appearance.skin}"><span class="skin-colors" aria-hidden="true"><i style="background:${skin[1]}"></i><i style="background:${skin[2]}"></i><i style="background:${skin[3]}"></i></span><span class="skin-label"><b>${skin[0]}</b><small>${skin[4]||''}</small></span></button>`).join('');
 document.querySelectorAll('#characterChoices button[data-character]').forEach(b=>b.onclick=()=>applyAppearance(b.dataset.character,appearance.variants[b.dataset.character]||0));
 document.querySelectorAll('#skinChoices button[data-skin]').forEach(b=>b.onclick=()=>applyAppearance(appearance.type,+b.dataset.skin));
}
function refreshAppearancePreview(){if(!previewScene)return;if(previewModel)previewScene.remove(previewModel);previewModel=body.clone(true);previewModel.visible=true;previewModel.position.set(0,0,0);previewModel.rotation.set(0,0,0);previewScene.add(previewModel)}
function applyAppearance(type,skin){
 const def=characterCatalog.find(c=>c.id===type);if(!def)return;skin=def.skins[skin]?skin:0;
 if(previewModel){previewScene.remove(previewModel);previewModel=null}avatar.remove(body);disposeCharacter(characterRig);
 appearance.type=type;appearance.skin=skin;appearance.variants[type]=skin;
 characterRig=createCharacter(type,skin);body=characterRig.root;legs=characterRig.legs;avatar.add(body);

 renderAppearanceControls();refreshAppearancePreview();refreshMenuPortrait();
}
function resizeAppearancePreview(){if(!previewRenderer)return;const rect=$('#characterPreview').getBoundingClientRect();previewRenderer.setSize(Math.max(1,rect.width),Math.max(1,rect.height),false);previewCamera.aspect=Math.max(1,rect.width)/Math.max(1,rect.height);previewCamera.updateProjectionMatrix()}
$('#appearanceBtn').onclick=()=>{
 if(stairTravel)return;openModal('#appearanceModal');renderAppearanceControls();
 if(!previewRenderer){
  previewRenderer=new THREE.WebGLRenderer({canvas:$('#characterPreview'),antialias:true,alpha:true});previewRenderer.setPixelRatio(Math.min(devicePixelRatio,1.5));previewRenderer.outputColorSpace=THREE.SRGBColorSpace;previewRenderer.toneMapping=THREE.ACESFilmicToneMapping;previewRenderer.toneMappingExposure=1.2;
  previewScene=new THREE.Scene();previewScene.add(new THREE.HemisphereLight('#edf7ff','#a5abbc',3));const key=new THREE.DirectionalLight('#fff0dc',3.3);key.position.set(-3,6,5);previewScene.add(key);const rim=new THREE.DirectionalLight('#bbdcff',1.8);rim.position.set(4,3,-3);previewScene.add(rim);
  previewCamera=new THREE.PerspectiveCamera(33,1,.1,30);previewCamera.position.set(2.4,1.9,5.1);previewCamera.lookAt(0,1.1,0);
 }
 resizeAppearancePreview();refreshAppearancePreview();
};
$('#appearanceDone').onclick=closeModal;addEventListener('resize',()=>{if(modal===$('#appearanceModal'))resizeAppearancePreview()});
function renderAppearancePreview(time){if(previewRenderer&&modal===$('#appearanceModal')){if(previewModel){previewModel.rotation.y=Math.sin(time*.6)*.32;previewModel.position.y=Math.sin(time*1.6)*.025}previewRenderer.render(previewScene,previewCamera)}}

function awaken(){awakened=true;for(let f of flowers){f.children.forEach((m,i)=>{if(i<5)m.material=mat(['#e4b7ca','#a9d8dc','#d7c0e4'][Math.floor(rand()*3)],{emissive:'#e4b9d1',emissiveIntensity:.2})});f.scale.setScalar(1.5)}for(let z of [-7,-3,1]){const l=new THREE.PointLight('#ffe3b4',3,6,2);l.position.set(22,2,z);scene.add(l)}}
if(awakened)awaken();
function interact(){
 if(fortressController?.active||rinkController?.active||raceController?.active)return;
 if(modal||stairTravel||doorTravel||nearest===-1)return;
 if(nearest===300){speechController.open('books');return;}
 if(nearest>=200){useDoor(roomDoors[nearest-200]);return}
 if(nearest===6){beginStairs(1-floorLevel);return}
 if(nearest>=100)speechController.open(activities[nearest-100].id);
}
$('#interactBtn').onclick=interact;
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);if(modal)renderer.render(scene,camera)}addEventListener('resize',resize);
function getClick(e){if(stairTravel||modal||raceController?.active)return;if(fortressController?.click(e)||rinkController?.click(e))return;pendingFloor=null;plane.constant=-(floorLevel*FLOOR_HEIGHT+.54);const r=canvas.getBoundingClientRect();raycaster.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),camera);const signHit=raycaster.intersectObjects(stationSigns.filter(s=>s.sprite.visible).map(s=>s.sprite),false)[0];if(signHit){const sign=stationSigns.find(s=>s.sprite===signHit.object),loc=placeName();if(sign.a.room===loc||(sign.a.id==='ladder'&&loc==='Лестничная башня')){start();route=[];marker.visible=false;speechController.open(sign.a.id);return;}}const v=new THREE.Vector3();if(raycaster.ray.intersectPlane(plane,v)){const floorDistance=camera.position.distanceTo(v);raycaster.near=.08;raycaster.far=floorDistance-.25;const blocked=raycaster.intersectObjects(cameraBlockerRoots.filter(o=>o.visible),true).find(h=>{for(let o=h.object;o;o=o.parent)if(!o.visible)return false;return true;});raycaster.far=Infinity;if(blocked){const d=roomDoors[blocked.object.userData.doorIndex];if(d&&d.floor===floorLevel&&Math.hypot(avatar.position.x-d.x,avatar.position.z-d.z)<2){start();useDoor(d)}else toast(d?'Подойдите к двери ближе.':'Нажмите на видимый участок пола.');return}start();route=pathTo(v.x/ROOM_SCALE,v.z/ROOM_SCALE);if(route.length){marker.position.set(route.at(-1).x,floorLevel*FLOOR_HEIGHT+(inside?.625:.34),route.at(-1).y);marker.visible=true}else toast('Попробуйте нажать на свободный участок дорожки или пола.')}}
const cameraPointers=new Map();let pinchDistance=null;
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('pointerdown',e=>{if(modal||!started)return;cameraPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(cameraPointers.size>1){drag=null;pinchDistance=null;}else drag={x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,moved:false};canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointermove',e=>{
 if(cameraPointers.has(e.pointerId))cameraPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(cameraPointers.size>1){const [a,b]=[...cameraPointers.values()],distance=Math.hypot(a.x-b.x,a.y-b.y);if(pinchDistance)changeZoom(pinchDistance/Math.max(1,distance));pinchDistance=distance;return;}
 fortressController?.hover(e);if(!drag)return;if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6)drag.moved=true;
 if(drag.moved){const dx=e.clientX-drag.lastX,dy=e.clientY-drag.lastY;if(fortressController?.active){fortressCamera.yaw-=dx*.006;fortressCamera.pitch=THREE.MathUtils.clamp(fortressCamera.pitch+dy*.004,.22,1.35);}else{orbitYaw-=dx*.006;tilt=THREE.MathUtils.clamp(tilt+dy*.004,-.35,1.35);}}drag.lastX=e.clientX;drag.lastY=e.clientY;});
canvas.addEventListener('pointerup',e=>{if(cameraPointers.size===1&&drag&&!drag.moved&&e.button===0)getClick(e);cameraPointers.delete(e.pointerId);drag=null;pinchDistance=null;});canvas.addEventListener('pointercancel',e=>{cameraPointers.delete(e.pointerId);drag=null;pinchDistance=null;});
function changeZoom(factor){if(fortressController?.active)fortressCamera.zoom=THREE.MathUtils.clamp(fortressCamera.zoom*factor,.55,1.8);else zoom=THREE.MathUtils.clamp(zoom*factor,.55,1.6);}
canvas.addEventListener('wheel',e=>{e.preventDefault();if(drag||cameraPointers.size)return;const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);changeZoom(Math.exp(THREE.MathUtils.clamp(delta,-80,80)*(e.ctrlKey?.004:.0015)));},{passive:false});
$('#zoomIn').onclick=()=>changeZoom(.9);$('#zoomOut').onclick=()=>changeZoom(1.1);$('#viewBtn').onclick=()=>{if(fortressController?.active){Object.assign(fortressCamera,{yaw:-2.3,pitch:.65,zoom:1});return;}orbitYaw=0;tilt=.17;zoom=1;cameraYaw=angle;cameraReady=false;toast('Камера за спиной персонажа')};
document.querySelectorAll('[data-fortress-camera]').forEach(b=>b.onclick=()=>{const action=b.dataset.fortressCamera;if(action==='left')fortressCamera.yaw-=Math.PI/8;if(action==='right')fortressCamera.yaw+=Math.PI/8;if(action==='up')fortressCamera.pitch=Math.min(1.35,fortressCamera.pitch+.15);if(action==='down')fortressCamera.pitch=Math.max(.22,fortressCamera.pitch-.15);if(action==='in')changeZoom(.9);if(action==='out')changeZoom(1.1);if(action==='reset')Object.assign(fortressCamera,{yaw:-2.3,pitch:.65,zoom:1});});
addEventListener('keydown',e=>{if(modal){if(e.code==='Escape')closeModal();if(e.code==='Tab'){const focusables=[...modal.querySelectorAll('button:not(:disabled),input,select,[tabindex="0"]')].filter(el=>el.getClientRects().length);let i=focusables.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();focusables.at(-1).focus()}else if(!e.shiftKey&&i===focusables.length-1){e.preventDefault();focusables[0].focus()}}return}if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)){e.preventDefault();start();keys.add(e.code);route=[];pendingFloor=null;marker.visible=false}if(e.code==='Escape'&&fortressController?.active)fortressController.close();if(e.code==='Escape'&&raceController?.active)raceController.close();if(e.code==='KeyE')interact();if(e.code==='KeyM')$('#mapBtn').click()});addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>{keys.clear();joy={x:0,y:0};$('#stick').style.transform=''});
$('#joystick').addEventListener('pointerdown',e=>{start();$('#joystick').setPointerCapture(e.pointerId);updateJoy(e)});$('#joystick').addEventListener('pointermove',e=>{if($('#joystick').hasPointerCapture(e.pointerId))updateJoy(e)});function updateJoy(e){let r=$('#joystick').getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,l=Math.hypot(dx,dy),s=Math.min(l,34)/(l||1);joy={x:dx*s/34,y:dy*s/34};$('#stick').style.transform=`translate(${joy.x*34}px,${joy.y*34}px)`;route=[];pendingFloor=null;marker.visible=false}for(let t of ['pointerup','pointercancel'])$('#joystick').addEventListener(t,()=>{joy={x:0,y:0};$('#stick').style.transform=''});
// Optional quiet winter ambience, generated locally after the sound button is pressed.
let audio,muted=true;$('#soundBtn').onclick=()=>{muted=!muted;$('#soundBtn').setAttribute('aria-pressed',String(!muted));$('#soundBtn').title=muted?'Включить звуки':'Выключить звуки';$('#soundBtn').setAttribute('aria-label',$('#soundBtn').title);$('#soundBtn').style.background=muted?'':'#f3e5cd';if(!muted){if(!audio)audio=new AudioContext();audio.resume();chime()}else audio?.suspend()};function chime(){if(muted||!audio)return;[523.25,659.25,783.99].forEach((f,i)=>{let o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.value=f;o.connect(g);g.connect(audio.destination);let t=audio.currentTime+i*.14;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.035,t+.04);g.gain.exponentialRampToValueAtTime(.0001,t+1.7);o.start(t);o.stop(t+2)})}
function playWaltz(){if(!audio)audio=new AudioContext();muted=false;audio.resume();$('#soundBtn').setAttribute('aria-pressed','true');$('#soundBtn').setAttribute('aria-label','Выключить звуки');$('#soundBtn').title='Выключить звуки';$('#soundBtn').style.background='#f3e5cd';const notes=[659.25,783.99,880,783.99,659.25,587.33,523.25,659.25,783.99,698.46,587.33,523.25,493.88,587.33,659.25,523.25];notes.forEach((f,i)=>{const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.25;o.type='triangle';o.frequency.value=f;o.connect(g);g.connect(audio.destination);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.035,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+.7);o.start(t);o.stop(t+.8)})}
// Soft, drifting snow. One draw call, no full-screen particle effects.
const snowCount=950,snowArr=new Float32Array(snowCount*3);for(let i=0;i<snowCount;i++){snowArr[i*3]=(rand()-.5)*95;snowArr[i*3+1]=rand()*40;snowArr[i*3+2]=(rand()-.5)*80}const snowGeo=new THREE.BufferGeometry();snowGeo.setAttribute('position',new THREE.BufferAttribute(snowArr,3));const snow=new THREE.Points(snowGeo,new THREE.PointsMaterial({color:'#fffaff',size:.105,transparent:true,opacity:.7,depthWrite:false}));scene.add(snow);
const worldSeasons=initWorldSeasons({scene,world,woodland,snow,sun,skylight,renderer,winterProps:[...winterProps,...newYearDecor.roots]});
function placeName(){const{x,z}=avatar.position;if(floorLevel===0&&isAtRink(avatar.position,RINK))return worldSeasons.winter?'Большой каток':'Роллердром';if(raceController?.active)return 'Конный турнир';if(floorLevel===0&&x>40&&x<59&&z>-2&&z<24)return 'Экоферма';if(floorLevel===0&&x>26&&x<43&&z>7&&z<26)return 'Двор замка';if(floorLevel===0&&x> -12&&x< -4&&z< -12&&z> -25.3)return 'Картинная галерея';if(floorLevel===0&&Math.abs(x)<4&&z< -12&&z> -26)return 'Тронный зал';if(x<-12&&x>-18&&z>-12&&z<2)return 'Лестничная башня';if(stairTravel)return'Парадная лестница';if(floorLevel===1){if(z>2)return'Снежный балкон';if(x<-4)return z<-5?'Детская':'Королевская спальня';if(x>4)return z<-5?'Ванная':'Музыкальная гостиная';return'Лестничная галерея'}if(x>16&&x<28&&z<5&&z>-11)return'Зимний сад';if(inside){if(x<-4)return z<-5?'Королевская кухня':'Библиотека';if(x>4)return z<-5?'Обсерватория':'Столовая';return'Коридор'}if(Math.hypot(x,z)>34)return'Зимний лес';return'Двор замка'}
function doorDestination(d){const side=(avatar.position.x-d.x)*Math.sin(d.yaw)+(avatar.position.z-d.z)*Math.cos(d.yaw);return side>0?d.negative:d.positive}
function useDoor(d){
 if(!d||doorTravel||stairTravel)return;const nx=Math.sin(d.yaw),nz=Math.cos(d.yaw),side=(avatar.position.x-d.x)*nx+(avatar.position.z-d.z)*nz>0?1:-1;
 let to=null;for(const offset of [1.0,1.3,1.6]){const x=d.x-side*nx*offset,z=d.z-side*nz*offset;if(walkable(x,z,floorLevel,true)){to=new THREE.Vector3(x,.5+floorLevel*FLOOR_HEIGHT,z);break}}if(!to){toast('Подойдите к двери с другой стороны.');return}
 d.target=1;d.hold=3;doorTravel={door:d,from:avatar.position.clone(),to,elapsed:0,duration:1.3};keys.clear();route=[];joy={x:0,y:0};marker.visible=false;angle=Math.atan2(to.x-avatar.position.x,to.z-avatar.position.z);
}
function updateDoors(dt){
 for(const d of roomDoors){const distance=Math.hypot(avatar.position.x-d.x,avatar.position.z-d.z);if(pendingFloor!==null&&d.floor===floorLevel&&distance<1.7){d.target=1;d.hold=2}d.hold=Math.max(0,d.hold-dt);if(d.hold===0&&distance>1.3)d.target=0;d.open=THREE.MathUtils.damp(d.open,d.target,7,dt);d.leaves[0].rotation.y=-d.open*Math.PI*.48;d.leaves[1].rotation.y=d.open*Math.PI*.48;if(started&&!modal&&!stairTravel&&!doorTravel&&d.floor===floorLevel&&distance<1.3)nearest=200+roomDoors.indexOf(d)}
 if(doorTravel){const tr=doorTravel;tr.elapsed+=dt;const t=THREE.MathUtils.clamp((tr.elapsed-.35)/(tr.duration-.35),0,1);avatar.position.lerpVectors(tr.from,tr.to,t*t*(3-2*t));avatar.rotation.y=dampAngle(avatar.rotation.y,angle,1-Math.exp(-12*dt));if(tr.elapsed>=tr.duration){avatar.position.copy(tr.to);doorTravel=null;cameraReady=false}}
}
// Coins form continuous, walkable trails to doors and activities on each floor.
const COIN_KEY='snow-crown-coins-v1',wallet={collected:new Set(),rewards:new Set()};
const coinCandidates=[];
const coinStart=avatar.position.clone(),coinFloor=floorLevel;
function coinTrail(floor,from,to,name){
 floorLevel=floor;avatar.position.set(from[0],.5+floor*FLOOR_HEIGHT,from[1]);
 const steps=pathTo(to[0],to[1]);if(!steps.length&&Math.hypot(to[0]-from[0],to[1]-from[1])>.8)return;
 const points=[new THREE.Vector2(...from),...steps];let untilNext=.6/ROOM_SCALE;
 for(let j=1;j<points.length;j++){
  const a=points[j-1],b=points[j],length=a.distanceTo(b);let offset=untilNext;
  while(offset<=length){const t=offset/(length||1);coinCandidates.push({x:lerp(a.x,b.x,t),z:lerp(a.y,b.y,t),floor,route:name});offset+=2.35/ROOM_SCALE}untilNext=offset-length;
 }
}
coinTrail(0,[0,24],[0,8.5],'Ворота — двор');
for(let z=8.5;z>=2.8;z-=2.35/ROOM_SCALE)coinCandidates.push({x:0,z,floor:0,route:'Прямая дорожка ко входу'});
coinTrail(0,[0,8],[22,-2],'Двор — зимний сад');
coinTrail(0,[0,1.3],[0,-17],'Тронный зал');
for(const place of places.filter(p=>p.zone!=='Снаружи')){const from=place.floor===0?[0,1.3]:[STAIR_X,-8.2];coinTrail(place.floor,from,[place.x,place.z],place.name)}
// Branching trails guide walkers to outdoor activities and stop at their entrances.
coinTrail(0,[0,12],[-17.2,10.6],'Двор — снежная крепость');
coinTrail(0,[0,24],[0,32],'Двор — большой каток');
coinTrail(0,[0,24],[27.5,24],'Двор — конный турнир');
coinTrail(0,[27.5,24],[27.5,12],'Турнир — конюшня');
coinTrail(0,[27.5,24],[48.5,20.3],'Конюшня — экоферма');
coinTrail(0,[0,8],[22,-2],'Двор — оранжерея');
floorLevel=coinFloor;avatar.position.copy(coinStart);
const coins=[];for(const c of coinCandidates){
 if(c.floor===0&&c.z>1.8&&c.z<8.6&&Math.abs(c.x)<3.2&&Math.abs(c.x)>.01)continue;
 if(!walkable(c.x,c.z,c.floor,true)||roomDoors.some(d=>d.floor===c.floor&&doorBlocks(d,c.x,c.z))||coins.some(p=>p.floor===c.floor&&Math.hypot(p.x-c.x,p.z-c.z)<1.9/ROOM_SCALE))continue;
 const indoors=c.floor===1||((c.x>-17.8&&c.x<11.8&&c.z>-11.8&&c.z<2)||(Math.abs(c.x)<4&&c.z< -11.8&&c.z> -26));coins.push({...c,id:'trail-coin-'+coins.length,base:.78+(indoors?.5:.35)+c.floor*FLOOR_HEIGHT});
}
const coinIds=new Set(coins.map(c=>c.id));for(const id of wallet.collected)if(!coinIds.has(id))wallet.collected.delete(id);
const coinDisplay=createCoinDisplay(environment,coins,ROOM_SCALE);let coinPickupPulse=0;
function coinTotal(){return wallet.collected.size+wallet.rewards.size*10}
function saveWallet(){$('#coinCount').textContent=String(coinTotal());$('#coinWallet').setAttribute('aria-label',`Монеты: ${coinTotal()}`)}
function flashWallet(){const el=$('#coinWallet');el.classList.remove('coin-earned');void el.offsetWidth;el.classList.add('coin-earned')}
function rewardSpeech(id){if(wallet.rewards.has(id))return;wallet.rewards.add(id);saveWallet();flashWallet();chime()}
saveWallet();
// Floating R signs are part of the room, not collision geometry.
const stationCanvas=document.createElement('canvas');stationCanvas.width=stationCanvas.height=128;const stationCtx=stationCanvas.getContext('2d');stationCtx.fillStyle='#205967';stationCtx.beginPath();stationCtx.arc(64,64,56,0,Math.PI*2);stationCtx.fill();stationCtx.strokeStyle='#e3ba62';stationCtx.lineWidth=7;stationCtx.stroke();stationCtx.fillStyle='#fff4d8';stationCtx.font='bold 80px Georgia';stationCtx.textAlign='center';stationCtx.textBaseline='middle';stationCtx.fillText('Р',64,67);const stationTexture=new THREE.CanvasTexture(stationCanvas);
const stationSigns=activityStations({scale:ROOM_SCALE,places,points:interactionPoints,shelves:royalLibrary.userData.shelfPoints}).map(p=>{const a=activities.find(a=>a.id===p.task),sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:stationTexture,transparent:true}));sprite.position.set(p.x,p.y+p.floor*FLOOR_HEIGHT,p.z);sprite.scale.set(.78/ROOM_SCALE,.78,1);sprite.userData.activity=a.id;sprite.name='Задание Р: '+a.name;environment.add(sprite);return {a,p,sprite}});

const plaqueArtImage=new Image();plaqueArtImage.onload=()=>{doorPlaqueArtwork=plaqueArtImage;const old=new Set(doorPlaques.values());doorPlaques.clear();for(const d of roomDoors)for(const child of d.g.children)if(child.userData.isDoorPlaque){child.material.map=doorPlaque(child.userData.plaqueLabel);child.material.needsUpdate=true}for(const map of old)map.dispose()};plaqueArtImage.src='./assets/ui/ui-plaque.png';
const sealArtImage=new Image();sealArtImage.onload=()=>{stationCtx.clearRect(0,0,128,128);stationCtx.drawImage(sealArtImage,0,0,128,128);stationCtx.fillStyle='#fff2ce';stationCtx.font='bold 64px Georgia';stationCtx.textAlign='center';stationCtx.textBaseline='middle';stationCtx.fillText('Р',64,67);stationTexture.needsUpdate=true};sealArtImage.src='./assets/ui/ui-round.png';
function refreshFortressGrid(){if(!fortressController)return;const [x0,z0]=gridPos(-25,3),[x1,z1]=gridPos(-17,11);for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)grids[0][z*N+x]=walkable(origin+x*cell,origin+z*cell,0,true)?1:0;renderer.shadowMap.needsUpdate=true;}
let fortressView=null;
fortressController=initSnowFortress({parent:world,scale:ROOM_SCALE,canvas,camera,player:avatar,onChange:refreshFortressGrid,onPlace:chime,onOpen:()=>{start();route=[];keys.clear();fortressView={zoom,tilt};Object.assign(fortressCamera,{yaw:angle,pitch:.65,zoom:1});drag=null;cameraPointers.clear();zoom=1;cameraReady=false;},onClose:()=>{if(fortressView){zoom=fortressView.zoom;tilt=fortressView.tilt;fortressView=null;cameraReady=false;}}});refreshFortressGrid();
coloringController=initColoringGame({closeModal});raceController=initHorseTournament({parent:world,scale:ROOM_SCALE,block,getAppearance:()=>({...appearance}),onOpen:()=>{closeModal();fortressController?.close();rinkController?.close();start();floorLevel=0;route=[];keys.clear();avatar.position.set(27.5,.5,24);angle=Math.PI;avatar.rotation.y=angle;cameraYaw=angle;orbitYaw=0;tilt=.17;zoom=1;raceCameraMin=Infinity;raceCameraMax=0;cameraReady=false;},onClose:()=>{keys.clear();cameraReady=false;}});differenceController=initDifferenceGame({closeModal});rinkController=initIceRink({parent:world,scale:ROOM_SCALE,canvas,camera,player:avatar,getJoystick:()=>joy,getHeading:()=>angle,setHeading:a=>{angle=a;},onCollect:()=>{coinPickupPulse=.5;chime();},onOpen:()=>{start();route=[];keys.clear();fortressController.close();floorLevel=0;zoom=1;angle=0;avatar.rotation.y=angle;cameraYaw=angle;cameraReady=false;},onClose:()=>{cameraReady=false;angle=avatar.rotation.y;cameraYaw=angle;}});
jigsawController=initJigsawGame({closeModal,onPlace:chime,onOther:()=>{closeModal();$('#speechBtn').click();}});
discoveryController=initDiscoveryGallery({closeModal});$('#exploreRoomBtn').onclick=()=>speechController.open($('#exploreRoomBtn').dataset.activity);
seasonalController=initSeasonalGames({closeModal,onPlace:chime});
careController=initCareGames({closeModal,onPlace:chime});
speechController=initSpeech({openCare:options=>{if(stairTravel||doorTravel)return;openModal('#careModal');careController.open(options);},openFortress:()=>{document.querySelector('[data-place="15"]').click();},openRink:options=>{closeModal();rinkController.open(options);},openDifference:options=>{if(stairTravel||doorTravel)return;openModal('#differenceModal');differenceController.open(options);},openColoring:options=>{if(stairTravel||doorTravel)return;openModal('#coloringModal');coloringController.open(options);},openRace:options=>{if(stairTravel||doorTravel)return;raceController.open(options);},openModal,closeModal,start,openJigsaw:options=>{if(stairTravel||doorTravel)return;openModal('#jigsawModal');jigsawController.open(options);},openSeasonal:options=>{if(stairTravel||doorTravel)return;openModal('#seasonalModal');seasonalController.open(options);},openGallery:options=>{if(stairTravel||doorTravel)return;openModal('#discoveryModal');discoveryController.open(options);},lightCourtyardHearth:()=>courtyardHearth.setCount(10),reward:rewardSpeech,collectCoin:id=>{const key='battle-'+id;if(wallet.collected.has(key))return;wallet.collected.add(key);saveWallet();flashWallet();chime()},goTo:i=>document.querySelector(`[data-place="${i}"]`)?.click()});
function updateAdventure(dt,time,loc){
 const taskFallback={'Лестничная башня':'ladder','Тронный зал':'count','Ванная':'cleaning','Снежный балкон':'chain'},outdoor=floorLevel===0&&['Двор замка','Зимний лес','Большой каток','Роллердром','Конный турнир'].includes(loc),task=outdoor?outdoorTaskAt(avatar.position,{rink:RINK,race:RACE_YARD,scale:ROOM_SCALE,stations:stationSigns,winter:worldSeasons.winter}):null;const current=outdoor?activities.find(a=>a.id===task):activities.find(a=>a.room===loc&&(a.id!=='tree'||worldSeasons.winter))||activities.find(a=>a.id===taskFallback[loc]),button=$('#roomTaskBtn');button.hidden=!started||!!modal||!!stairTravel||!!rinkController?.active||!!raceController?.active||!!fortressController?.active||!current;
 if(current){button.dataset.activity=current.id;button.textContent=current.name}else{delete button.dataset.activity;button.textContent='';}
 let stationDistance=2.7/ROOM_SCALE;
 stationSigns.forEach(({a,p,sprite},i)=>{if(a.id==='tree'&&!worldSeasons.winter){sprite.visible=false;return;}sprite.visible=p.floor===floorLevel&&!stairTravel;sprite.position.y=p.y+p.floor*FLOOR_HEIGHT+Math.sin(time*1.6+i)*.08;const distance=Math.hypot(avatar.position.x-p.x,avatar.position.z-p.z);if(started&&!modal&&!stairTravel&&nearest<200&&nearest!==6&&p.floor===floorLevel&&distance<stationDistance){stationDistance=distance;nearest=100+activities.findIndex(item=>item.id===a.id);}});

 // Keep the room activity available while E controls the staircase.
 button.classList.toggle('beside-stairs',nearest===6);
 if(nearest>=100&&nearest<200&&activities[nearest-100]?.id===current?.id)button.hidden=true;
 let got=0;coins.forEach((c,i)=>{
  if(started&&!modal&&!stairTravel&&!wallet.collected.has(c.id)&&c.floor===floorLevel&&Math.hypot(avatar.position.x-c.x,avatar.position.z-c.z)<.8/ROOM_SCALE){wallet.collected.add(c.id);coinDisplay.collect(i);got++}
 });
 const coinEffects=coinDisplay.update(dt,time,avatar.position,inside,floorLevel);canvas.dataset.coinEffects=String(coinEffects);canvas.dataset.coinTrails=String(new Set(coins.map(c=>c.route)).size);
 coinPickupPulse=Math.max(0,coinPickupPulse-dt);
 if(got){coinPickupPulse=.7;saveWallet();flashWallet();chime()}

}

let last=performance.now(),frames=0,totalFrame=0,frameAverage=1/60,qualityAge=0,shadowAge=1;const lastShadowPoint=new THREE.Vector3(999,999,999);const maxPixelRatio=Math.min(devicePixelRatio,1.7);let activePixelRatio=maxPixelRatio;
function frame(now){requestAnimationFrame(frame);const rawDelta=(now-last)/1000;last=now;if(document.hidden)return;if(modal){renderAppearancePreview(now/1000);return}let dt=Math.min(rawDelta,.05);let time=now/1000;let v=new THREE.Vector2();if(!modal&&started&&!stairTravel&&!doorTravel&&!rinkController?.active&&!raceController?.active){let dx=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)+joy.x,dz=(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-(keys.has('KeyW')||keys.has('ArrowUp')?1:0)+joy.y;if(dx||dz){angle-=dx*dt*1.95;const forward=-dz;v.set(Math.sin(angle)*forward,Math.cos(angle)*forward);if(v.lengthSq()>1)v.normalize()}else if(route.length){v.set(route[0].x-avatar.position.x,route[0].y-avatar.position.z);if(v.length()<.17){route.shift();if(!route.length)marker.visible=false}v.normalize();if(v.lengthSq())angle=Math.atan2(v.x,v.y)}avatar.rotation.y=dampAngle(avatar.rotation.y,angle,(1-Math.exp(-13*dt)));if(v.lengthSq()){const s=dt*4.5/ROOM_SCALE,nx=avatar.position.x+v.x*s,nz=avatar.position.z+v.y*s;let moved=false;if(walkable(nx,avatar.position.z)){avatar.position.x=nx;moved=true}if(walkable(avatar.position.x,nz)){avatar.position.z=nz;moved=true}if(moved){moveTime+=dt*9;body.position.y=Math.abs(Math.sin(moveTime))*.045;legs[0].rotation.x=Math.sin(moveTime)*.45;legs[1].rotation.x=-Math.sin(moveTime)*.45}}else{body.position.y=0;legs.forEach(l=>l.rotation.x*=.8)}}
// Walking into the first tread starts the flight, just like using the floor controls.
if(started&&!modal&&!stairTravel&&!doorTravel&&Math.abs(avatar.position.x-STAIR_X)<1.2){
 const z=avatar.position.z;
 if(floorLevel===0&&z>-.5&&z<.95&&v.y<-.05)beginStairs(1);
 else if(floorLevel===1&&z>-9.1&&z<-7.3&&v.y>.05)beginStairs(0);
}
if(pendingFloor!==null&&!stairTravel&&nearStairAccess(avatar.position.x,avatar.position.z,floorLevel))beginStairs(pendingFloor);
if(stairTravel){const tr=stairTravel;if(tr.approach.length){const target=tr.approach[0],dx=target.x-avatar.position.x,dz=target.y-avatar.position.z,distance=Math.hypot(dx,dz),step=dt*4.5/ROOM_SCALE;if(distance<=step){avatar.position.x=target.x;avatar.position.z=target.y;tr.approach.shift()}else{avatar.position.x+=dx/distance*step;avatar.position.z+=dz/distance*step}angle=Math.atan2(dx,dz);avatar.rotation.y=dampAngle(avatar.rotation.y,angle,1-Math.exp(-13*dt));moveTime+=dt*9;legs[0].rotation.x=Math.sin(moveTime)*.4;legs[1].rotation.x=-Math.sin(moveTime)*.4;}else{tr.elapsed+=dt;const t=Math.min(1,tr.elapsed/tr.duration),e=t*t*(3-2*t),up=tr.to===1,z=lerp(up?.65:-8.2,up?-8.2:.65,e);avatar.position.set(STAIR_X,.5+FLOOR_HEIGHT*THREE.MathUtils.clamp((-z-.4)/7,0,1),z);angle=up?Math.PI:0;avatar.rotation.y=angle;moveTime+=dt*10;legs[0].rotation.x=Math.sin(moveTime)*.4;legs[1].rotation.x=-Math.sin(moveTime)*.4;body.position.y=Math.abs(Math.sin(moveTime))*.04;if(t===1){floorLevel=tr.to;stairTravel=null;body.position.y=0;legs.forEach(l=>l.rotation.x=0);toast(floorLevel===1?'Второй этаж · добро пожаловать в покои':'Первый этаж · парадные залы')}}}
raceController?.update(dt);rinkController?.update(dt,started&&!modal&&!stairTravel&&!doorTravel&&floorLevel===0);const p=avatar.position,inOrangery=floorLevel===0&&Math.abs(p.x-22)<4.4&&p.z> -9.5&&p.z<3.5;inside=floorLevel===1||!!stairTravel||((p.x>-17.8&&p.x<11.8&&p.z<2&&p.z>-11.8)||(Math.abs(p.x)<4&&p.z< -11.8&&p.z> -26)||(p.x> -12&&p.x< -4&&p.z< -11.8&&p.z> -25.3));
canvas.dataset.entranceDoor=entranceDoors.update({x:p.x,z:p.z,floor:floorLevel,inside,forwardZ:v.y},dt);
roof.visible=facade.visible=upperFacade.visible=upper.visible=upperShell.visible=rooms.visible=true;
// The closed hall cannot see the outdoor island; skip its meshes and shadow draws.
const underRoof=!!stairTravel||(inside&&p.z<1.8);world.visible=true;roof.visible=!underRoof;garden.visible=true;
if(!stairTravel)avatar.position.y=floorLevel===1?FLOOR_HEIGHT+.5:inside?.5:inOrangery?.56:.35;playerShadow.visible=!stairTravel;playerShadow.position.set(p.x,floorLevel*FLOOR_HEIGHT+(inside||inOrangery?.615:.29),p.z);
const loc=placeName();document.body.classList.toggle('music-room',loc==='Музыкальная гостиная');const inHall=inside&&floorLevel===0&&Math.abs(p.x)<3.8&&p.z<1.8;const styledRoom=inside&&loc!=='Библиотека';skylight.intensity=THREE.MathUtils.damp(skylight.intensity,(inHall||styledRoom)?.78:1.75,3,dt);sun.intensity=THREE.MathUtils.damp(sun.intensity,(inHall||styledRoom)?.95:2.65,3,dt);fill.intensity=THREE.MathUtils.damp(fill.intensity,(inHall||styledRoom)?.32:.75,3,dt);$('#place').textContent=loc;$('#weather').textContent=stairTravel?'Между этажами':floorLevel===1?'Второй этаж':inside?'Первый этаж':'Собирайте монеты';snow.visible=worldSeasons.winter&&((!inside&&!inOrangery)||(floorLevel===1&&p.z>2));
$('#floorNav').hidden=!inside||!started||!!modal;document.querySelectorAll('[data-floor]').forEach(b=>{b.setAttribute('aria-pressed',String(+b.dataset.floor===floorLevel));b.disabled=!!stairTravel||+b.dataset.floor===floorLevel});
if(started)updateFollowCamera(dt);else{camera.position.set(68+Math.sin(time*.06)*5,35,75);camera.lookAt(-4,7,-15);body.visible=false;}
nearest=-1;let nearDist=2.8/ROOM_SCALE;if(started&&!modal&&!stairTravel){interactionPoints.forEach(point=>{const dist=Math.hypot(point.x-p.x,point.z-p.z);if(point.floor===floorLevel&&dist<nearDist){nearest=100+activities.findIndex(a=>a.id===point.task);nearDist=dist}});if(inside&&nearStairAccess(p.x,p.z,floorLevel))nearest=6}
updateDoors(dt);
fortressController.update(started&&!modal&&!stairTravel&&!doorTravel&&floorLevel===0&&!inside,p.x,p.z);updateAdventure(dt,time,loc);if(started&&!modal&&!stairTravel&&!doorTravel&&floorLevel===0&&loc==='Библиотека'&&nearest<200&&royalLibrary.userData.shelfPoints.some(s=>Math.hypot(s.x-p.x,s.z-p.z)<1.1/ROOM_SCALE))nearest=300;const explore={'Библиотека':'books','Зимний сад':'plants','Обсерватория':'globe','Столовая':'menu','Детская':'jigsaw','Музыкальная гостиная':'chain'}[loc],exploreButton=$('#exploreRoomBtn');exploreButton.hidden=!started||!!modal||!!stairTravel||!explore||nearest===300;if(explore){exploreButton.dataset.activity=explore;exploreButton.textContent={books:'Посмотреть книги',plants:'Справочник цветов',globe:'Рассмотреть глобус',menu:'Посмотреть меню',jigsaw:'Сюжетные пазлы',chain:'Музыкальная память'}[explore];}ecoFarm.userData.updateFarm(time);newYearDecor.update(time);courtyardHearth.update(time);lanternAtmosphere.update(time,avatar.position,floorLevel,inside);
$('#interaction').hidden=nearest===-1;if(nearest!==-1)$('#interactBtn span').textContent=nearest===300?'Посмотреть книги':nearest>=200?'Войти: '+doorDestination(roomDoors[nearest-200]):nearest===6?(floorLevel===0?'Подняться на второй этаж':'Спуститься на первый этаж'):(nearest>=100?activities[nearest-100].name:'Задание на звук Р');
flames.forEach((f,i)=>f.scale.y=(.9+Math.sin(time*7+i)*.2)*.45);flags.forEach((f,i)=>f.rotation.y=Math.sin(time*2+i)*.15);flowers.forEach((f,i)=>{if(awakened)f.rotation.z=Math.sin(time+i)*.1});
if(trainRunning)trainPhase+=dt*.6;animatedToys.forEach(toy=>{const a=trainPhase-toy.userData.offset;toy.position.set(-7.9+Math.cos(a)*1.13,0,-7.5+Math.sin(a)*1.13);toy.rotation.y=-a-Math.PI/2});steamBubbles.forEach((m,i)=>{const phase=(time*.25+i/8)%1;m.visible=steamOn;m.position.set(9.75+Math.sin(time*.6+i)*.35,1.8+phase*1.8,-9.4+Math.cos(time*.5+i)*.45);m.material.opacity=(1-phase)*.18});
if(snow.visible){for(let i=0;i<snowCount;i++){snowArr[i*3]+=(.2+Math.sin(time*.4+i)*.1)*dt;snowArr[i*3+1]-=(.5+(i%5)*.12)*dt;if(snowArr[i*3+1]<0)snowArr[i*3+1]=35;if(snowArr[i*3]>48)snowArr[i*3]=-48}snowGeo.attributes.position.needsUpdate=true}marker.scale.setScalar(1+Math.sin(time*4)*.1);animateCharacter(characterRig,time,v.lengthSq()>.01||!!stairTravel||!!rinkController?.moving);const pickupGesture=Math.sin(Math.PI*(1-coinPickupPulse/.7));characterRig.arms.forEach((arm,i)=>{arm.rotation.x-=pickupGesture*.65;arm.rotation.z=(i%2?1:-1)*pickupGesture*.12});if(characterRig.head)characterRig.head.rotation.x=pickupGesture*.09;renderAppearancePreview(time);renderMenuPortrait(time);if(rawDelta<.15){frameAverage=lerp(frameAverage,rawDelta,.04);qualityAge+=dt;if(qualityAge>4&&frameAverage>1/43&&activePixelRatio>1){activePixelRatio=Math.max(1,activePixelRatio-.15);renderer.setPixelRatio(activePixelRatio);renderer.setSize(innerWidth,innerHeight);qualityAge=0}else if(qualityAge>10&&frameAverage<1/57&&activePixelRatio<maxPixelRatio){activePixelRatio=Math.min(maxPixelRatio,activePixelRatio+.1);renderer.setPixelRatio(activePixelRatio);renderer.setSize(innerWidth,innerHeight);qualityAge=0}}if(renderer.isWebGLRenderer){const wp=avatar.getWorldPosition(new THREE.Vector3());shadowAge+=dt;if(shadowAge>.75||wp.distanceToSquared(lastShadowPoint)>.01||v.lengthSq()>.001||doorTravel||stairTravel||trainRunning||entranceDoors.moving||roomDoors.some(d=>Math.abs(d.open-d.target)>.005)){renderer.shadowMap.needsUpdate=true;shadowAge=0;lastShadowPoint.copy(wp)}sun.target.position.set(wp.x,0,wp.z);sun.position.set(wp.x-45,65,wp.z+45);sun.target.updateMatrixWorld();Object.assign(sun.shadow.camera,{left:-42,right:42,top:42,bottom:-42});sun.shadow.camera.updateProjectionMatrix()}renderer.render(scene,camera);frames++;totalFrame+=dt;if(frames%30===0){canvas.dataset.fps=String(Math.round(frames/totalFrame));canvas.dataset.currentFps=String(Math.round(1/frameAverage));canvas.dataset.triangles=String(renderer.info.render.triangles);canvas.dataset.drawCalls=String(renderer.info.render.calls);canvas.dataset.position=`${p.x.toFixed(2)},${p.z.toFixed(2)}`;canvas.dataset.route=String(route.length);canvas.dataset.place=loc;canvas.dataset.floor=String(floorLevel+1);canvas.dataset.height=p.y.toFixed(2);canvas.dataset.stairTravel=String(!!stairTravel);canvas.dataset.roomScale=String(ROOM_SCALE);canvas.dataset.heading=angle.toFixed(3);canvas.dataset.cameraYaw=cameraYaw.toFixed(3);canvas.dataset.character=appearance.type;canvas.dataset.skin=String(appearance.skin);canvas.dataset.floorHeight=String(FLOOR_HEIGHT);canvas.dataset.doorClearance=String(DOOR_CLEARANCE);canvas.dataset.pixelRatio=activePixelRatio.toFixed(2);canvas.dataset.train=trainRunning?'running':'stopped';canvas.dataset.trainPosition=`${animatedToys[0].position.x.toFixed(2)},${animatedToys[0].position.z.toFixed(2)}`;}
}
requestAnimationFrame(frame);setTimeout(()=>{$('#loading').style.opacity=0;setTimeout(()=>$('#loading').hidden=true,750)},400);
window.addEventListener('error',()=>{if(!$('#loading').hidden)$('#loading p').textContent='Не удалось запустить сцену. Обновите страницу в браузере с поддержкой WebGL.'});
window.kingdom={get state(){return {place:placeName(),position:{x:avatar.position.x,z:avatar.position.z},inside,appearance:{type:appearance.type,skin:appearance.skin},coins:coinTotal(),coinsCollected:wallet.collected.size,wordTasks:wallet.rewards.size,camera:Math.abs(orbitYaw)>.01?"orbit":"behind",roomScale:ROOM_SCALE,floor:floorLevel+1,climbing:!!stairTravel,fortressBlocks:fortressController?.state.length||0,building:!!fortressController?.active,collected:[...collected],awakened,drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,fps:Math.round(frames/totalFrame)}},pathTo,walkable};

document.fonts?.load('72px Pelmeshka').then(()=>{doorPlaques.clear();for(const d of roomDoors)for(const child of d.g.children)if(child.userData.isDoorPlaque){child.material.map=doorPlaque(child.userData.plaqueLabel);child.material.needsUpdate=true}});

initUIFit();
