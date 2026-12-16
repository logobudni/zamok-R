import {fitThumbnailCamera} from './cake-thumbnail-frame.js?v=1';
import {createSprinkleField} from './cake-sprinkle-field.js?v=1';
import {createPipedCream} from './pastry-cream.js?v=1';
import * as THREE from './vendor/three.module.js';
import {RoomEnvironment} from './vendor/RoomEnvironment.js';
const tastes={vanilla:['Ваниль','#e2b875'],chocolate:['Шоколад','#68402d'],red:['Красный бархат','#9b3545'],pistachio:['Фисташка','#a5b779']};
const fillings={cream:['Сливочная','#fff1d2'],berry:['Ягодная','#a84165'],lemon:['Лимонная','#eac85e'],caramel:['Карамель','#b57840']};
const decorations={strawberry:'Клубника',blueberry:'Черника',cherry:'Вишня',raspberry:'Малина',blackberry:'Ежевика',kiwi:'Киви',marshmallow:'Маршмеллоу',star:'Звёздочки',shell:'Кремовые ракушки',meringue:'Безе',starcream:'Кремовые звёздочки',cream:'Кремовые розетки',flower:'Цветы',pearl:'Жемчужины',candle:'Свечи',chocolate:'Шоколад'};
const sprinkles={rainbow:'Разноцветные палочки',confetti:'Конфетти',pearls:'Сахарные шарики',stars:'Звёздочки',hearts:'Сердечки',chocolate:'Шоколадная крошка',gold:'Золотые бусины',coconut:'Кокосовая стружка'};
const initial=()=>({shape:'round',taste:'vanilla',filling:'berry',tastes:['vanilla'],fillings:['berry'],layers:3,tiers:1,frost:'smooth',color:'#fff0d3',deco:'strawberry',tool:'rotate',ink:'#d975a0',nozzle:'star',brush:.055,sprinkle:'rainbow',items:[],strokes:[],sprinkles:[],history:[],name:'Мой праздничный торт'});
export function mountCakeGame({stage,onComplete}){
 let state=initial();
 stage.className='care-stage cake-stage';stage.innerHTML=`<div class="cake-workbench"><canvas id="cakeCanvas" aria-label="Торт в кондитерской. Потяни для поворота. Нажми на торт, чтобы добавить украшение."></canvas><div class="cake-help">Потяни, чтобы повернуть · нажми на торт, чтобы украсить</div><div class="cake-camera"><button data-cake-view="left" aria-label="Повернуть торт влево">↶</button><button data-cake-view="right" aria-label="Повернуть торт вправо">↷</button><button data-cake-view="front">Спереди</button><button data-cake-view="back">Сзади</button></div><div class="cake-result" hidden><span>ПРИГОТОВЛЕНО С ЛЮБОВЬЮ</span><h3></h3><p></p><button data-cake-action="continue">Продолжить украшать</button></div></div><aside class="cake-panel"><div class="cake-panel-title"><span>КОНДИТЕРСКАЯ</span><h3>Твой рецепт</h3></div><label class="cake-name">Название торта<input id="cakeName" maxlength="42" value=""></label><nav class="cake-tabs" aria-label="Оформление торта"><button data-cake-tab="base" aria-pressed="true">Коржи</button><button data-cake-tab="cream" aria-pressed="false">Крем</button><button data-cake-tab="decor" aria-pressed="false">Декор</button><button data-cake-tab="draw" aria-pressed="false">Рисовать</button></nav><div class="cake-options"></div><p class="cake-design-hint" role="status">Выбирай рецепт — торт меняется сразу.</p><div class="cake-bottom"><button data-cake-action="serve" class="cake-serve">Подать торт</button><button data-cake-action="photo">Сохранить фото</button><button data-cake-action="new">Новый торт</button></div></aside>`;
 const $=s=>stage.querySelector(s),canvas=$('#cakeCanvas'),view=$('.cake-workbench'),options=$('.cake-options'),result=$('.cake-result');$('#cakeName').value=state.name;
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 const scene=new THREE.Scene();scene.background=new THREE.Color('#bdc9b9');scene.fog=new THREE.Fog('#bdc9b9',16,38);
 const studio=new RoomEnvironment(),pmrem=new THREE.PMREMGenerator(renderer),env=pmrem.fromScene(studio,.04);scene.environment=env.texture;scene.environmentIntensity=.45;studio.dispose();pmrem.dispose();
 const camera=new THREE.PerspectiveCamera(39,1,.1,60),cake=new THREE.Group(),room=new THREE.Group(),kitchenFrame=new THREE.Group();scene.add(kitchenFrame,cake);kitchenFrame.add(room);const sprinkleField=createSprinkleField(scene);
 const cache=new Map(),M=(c,extra={})=>{const key=c+JSON.stringify(extra);if(!cache.has(key))cache.set(key,new THREE.MeshStandardMaterial({color:c,roughness:.65,...extra}));return cache.get(key);};
 const sphere=new THREE.SphereGeometry(1,24,16),boxGeo=new THREE.BoxGeometry(1,1,1),cylinder=new THREE.CylinderGeometry(1,1,1,64),torus=new THREE.TorusGeometry(1,.035,8,64);
 function mesh(g,m,p,x=0,y=0,z=0,sx=1,sy=sx,sz=sx){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=o.receiveShadow=true;p.add(o);return o;}
 const box=(c,p,x,y,z,w,h,d)=>mesh(boxGeo,typeof c==='string'?M(c):c,p,x,y,z,w,h,d);
 const oval=(c,p,x,y,z,rx,ry,rz)=>mesh(sphere,typeof c==='string'?M(c):c,p,x,y,z,rx,ry,rz);
 // Warm, fully opaque kitchen: a marble worktop, tiled wall, cabinets and daylight.
 const marble=document.createElement('canvas');marble.width=marble.height=512;const cx=marble.getContext('2d');cx.fillStyle='#bd8c5d';cx.fillRect(0,0,512,512);for(let i=0;i<110;i++){const y=i*5;cx.strokeStyle=i%3?'#744b2b30':'#f0c99244';cx.lineWidth=i%4===0?2:1;cx.beginPath();cx.moveTo(0,y);cx.bezierCurveTo(140,y+Math.sin(i)*7,330,y+Math.cos(i*.7)*9,512,y);cx.stroke();}const stoneMap=new THREE.CanvasTexture(marble);stoneMap.colorSpace=THREE.SRGBColorSpace;stoneMap.wrapS=stoneMap.wrapT=THREE.RepeatWrapping;stoneMap.repeat.set(3,2);
 box(M('#ffffff',{map:stoneMap,bumpMap:stoneMap,bumpScale:.012,roughness:.56}),room,0,-.17,0,18,.30,14);box('#234f48',room,0,-1.7,1,17,2.7,8);
 box('#d7c8a9',room,0,4,-5.7,20,10,.2);
 for(let x=-10;x<10;x+=.85)for(let y=0;y<7;y+=.55)box((Math.floor(x*3+y*2)%3)?'#e5ddc8':'#d0d5c1',room,x+(Math.floor(y/.55)%2)*.4,y,-5.54,.81,.51,.035);
 box('#476d60',room,-5,2.9,-5.3,3.8,4.6,.24);box(M('#f1f8df',{emissive:'#dcebc8',emissiveIntensity:.65}),room,-5,2.9,-5.12,3.4,4.2,.03);
 for(const x of [-5.9,-5,-4.1])box('#e4d7b6',room,x,2.9,-5.02,.08,4.2,.12);box('#e4d7b6',room,-5,2.7,-5,3.4,.09,.12);
 for(const y of [2.4,4.6]){box('#9b6e4b',room,2.2,y,-5.1,7,.16,.9);for(let i=0;i<6;i++){const x=-.5+i*1.1;mesh(cylinder,M(['#eee0bc','#d5a77c','#9bb4a4'][i%3]),room,x,y+.48,-5,.30,.40,.30);mesh(cylinder,M('#80634a'),room,x,y+.91,-5,.33,.06,.33);box('#fff1d3',room,x,y+.5,-4.69,.36,.25,.02);}}
 for(const x of [-2,1.3,4.6,7.9]){box('#2f6558',room,x,.45,-4.4,3.1,.9,1.8);box('#c5a163',room,x,.62,-3.47,.65,.045,.055);}
 mesh(cylinder,M('#f1e5c9'),room,-3.3,.22,-.6,.65,.10,.65);oval('#e6ab8e',room,-3.3,.4,-.6,.52,.22,.52);
 const bowl=mesh(new THREE.SphereGeometry(.55,32,20,0,Math.PI*2,0,Math.PI/2),M('#86a99c',{side:THREE.DoubleSide,roughness:.25}),room,3.4,.4,-.8);bowl.rotation.x=Math.PI;mesh(torus,M('#d9c898'),room,3.4,.4,-.8,.55,.55,.55).rotation.x=Math.PI/2;
 const pin=mesh(cylinder,M('#aa7850'),room,-3,.18,2,.15,1.15,.15);pin.rotation.z=Math.PI/2;for(const x of [-4.3,-1.7]){const h=mesh(cylinder,M('#795137'),room,x,.18,2,.065,.25,.065);h.rotation.z=Math.PI/2;}
 scene.add(new THREE.HemisphereLight('#fff5dd','#8f9e87',1.05));const light=new THREE.DirectionalLight('#fff1d8',2.6);light.position.set(-5,9,6);light.castShadow=true;light.shadow.mapSize.set(1024,1024);light.shadow.normalBias=.025;Object.assign(light.shadow.camera,{left:-7,right:7,top:7,bottom:-7});kitchenFrame.add(light);const fill=new THREE.DirectionalLight('#d5e8e4',.6);fill.position.set(6,5,-1);kitchenFrame.add(fill);
 const stand=mesh(cylinder,M('#d8b869',{metalness:.65,roughness:.28}),room,0,.18,0,.48,.18,.48);mesh(cylinder,M('#e7c779',{metalness:.6,roughness:.25}),room,0,.35,0,.16,.25,.16);mesh(cylinder,M('#fff1d8',{roughness:.28}),room,0,.52,0,1.95,.10,1.95);mesh(torus,M('#cda555',{metalness:.6,roughness:.25}),room,0,.58,0,1.88,1.88,1.88).rotation.x=Math.PI/2;
 const crumb=document.createElement('canvas');crumb.width=crumb.height=128;const cc=crumb.getContext('2d');cc.fillStyle='#c8c0ab';cc.fillRect(0,0,128,128);let seed=173;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};for(let i=0;i<1800;i++){cc.fillStyle=i%2?'#746345':'#eee1c6';cc.beginPath();cc.arc(rand()*128,rand()*128,.3+rand()*1.3,0,7);cc.fill();}const crumbMap=new THREE.CanvasTexture(crumb);crumbMap.wrapS=crumbMap.wrapT=THREE.RepeatWrapping;crumbMap.repeat.set(4,2);
 let liveStroke=null,activePoints=[],lastScatter=0;
 let owned=[],surfaces=[],tops=[],yaw=.25,pitch=.38,zoom=8.5,drag=null,frame=0,disposed=false,tab='base',candles=[];
 const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();
 function save(){try{localStorage.setItem('crown-cake-design',JSON.stringify(state));}catch{}}
 function shapeGeometry(radius,height,form=state.shape){
  if(form==='round'){const h=height/2,b=Math.min(.025,height*.23),profile=[[0,-h],[radius-b,-h],[radius-b*.3,-h+b*.3],[radius,-h+b],[radius,h-b],[radius-b*.3,h-b*.3],[radius-b,h],[0,h]];const g=new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),96);owned.push(g);return g;}
  const s=new THREE.Shape();if(form==='square'){const r=.14,a=radius*.86;s.moveTo(-a+r,-a);s.lineTo(a-r,-a);s.quadraticCurveTo(a,-a,a,-a+r);s.lineTo(a,a-r);s.quadraticCurveTo(a,a,a-r,a);s.lineTo(-a+r,a);s.quadraticCurveTo(-a,a,-a,a-r);s.lineTo(-a,-a+r);s.quadraticCurveTo(-a,-a,-a+r,-a);}else{s.moveTo(0,-radius*.85);s.bezierCurveTo(-radius*1.65,radius*.15,-radius*.7,radius*1.45,0,radius*.65);s.bezierCurveTo(radius*.7,radius*1.45,radius*1.65,radius*.15,0,-radius*.85);}
  const g=new THREE.ExtrudeGeometry(s,{depth:height,bevelEnabled:true,bevelSize:.045,bevelThickness:.025,bevelSegments:3,curveSegments:32});g.rotateX(-Math.PI/2);g.translate(0,-height/2,0);owned.push(g);return g;
 }
 function ringPoint(r,a){if(state.shape==='round')return [Math.cos(a)*r,Math.sin(a)*r];if(state.shape==='square'){const c=Math.cos(a),s=Math.sin(a),k=r*.84/Math.max(Math.abs(c),Math.abs(s));return [c*k,s*k];}return [Math.sin(a)**3*r, -(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16*r];}
 function decoration(type,x,y,z,s=1,parent=cake,paint=state.ink){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);
  if(type==='raspberry'||type==='blackberry'){
   const color=type==='raspberry'?'#ca3b63':'#41334e';
   for(let row=0;row<5;row++){const n=6+row,r=.035+row*.016;for(let j=0;j<n;j++){const a=j*Math.PI*2/n+row*.5;oval(M(color,{roughness:.36}),g,Math.cos(a)*r,.05+row*.045,Math.sin(a)*r,.038,.038,.038);}}
  }else if(type==='kiwi'){
   mesh(cylinder,M('#769d48'),g,0,.035,0,.19,.035,.19);oval('#e2e8b3',g,0,.073,0,.065,.01,.065);
   for(let j=0;j<14;j++){const a=j*Math.PI/7;oval('#493d2b',g,Math.cos(a)*.11,.073,Math.sin(a)*.11,.009,.006,.014);}
  }else if(type==='marshmallow'){
   const m=mesh(cylinder,M('#f6d5e0'),g,0,.13,0,.12,.13,.12);m.rotation.z=.2;oval('#fff4e6',g,0,.26,0,.11,.015,.11);
  }else if(type==='shell'||type==='meringue'||type==='starcream'){
   const count=type==='shell'?5:10;
   for(let j=0;j<count;j++){const a=j*Math.PI*2/count,r=type==='shell'?.04:.07;const petal=oval(paint,g,Math.cos(a)*r,.09,Math.sin(a)*r,type==='shell'?.16:.06,type==='meringue'?.14:.08,.05);petal.rotation.y=-a;}
   if(type==='meringue')oval(paint,g,.025,.23,0,.035,.09,.035);
  }else if(type==='star'){
   const shape=new THREE.Shape();for(let j=0;j<10;j++){const a=j*Math.PI/5,r=j%2?.075:.16;j?shape.lineTo(Math.cos(a)*r,Math.sin(a)*r):shape.moveTo(Math.cos(a)*r,Math.sin(a)*r);}shape.closePath();const geo=new THREE.ExtrudeGeometry(shape,{depth:.045,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:2});geo.rotateX(-Math.PI/2);owned.push(geo);mesh(geo,M('#eac45c',{metalness:.25,roughness:.33}),g,0,.05,0);
  }else if(type==='strawberry'){
   const berry=oval(M('#c83344',{roughness:.35}),g,0,.15,0,.13,.20,.13);berry.rotation.z=-.12;
   for(let j=0;j<20;j++){const a=j*2.4,h=-.65+(j%5)*.32,r=Math.sqrt(1-h*h);oval('#eed49c',g,Math.cos(a)*r*.132,.15+h*.19,Math.sin(a)*r*.132,.011,.018,.009);}
   for(let i=0;i<5;i++){const a=i*1.257,l=oval('#4a8145',g,Math.cos(a)*.07,.34,Math.sin(a)*.07,.09,.018,.035);l.rotation.y=-a;}
  }else if(type==='blueberry'){oval(M('#444985',{roughness:.32}),g,0,.12,0,.13,.12,.13);mesh(torus,M('#747da1'),g,0,.232,0,.038,.038,.038).rotation.x=Math.PI/2;
  }else if(type==='cherry'){for(const dx of [-.08,.08]){oval(M('#a61c35',{roughness:.23}),g,dx,.13,0,.12,.13,.12);const stem=mesh(cylinder,M('#57804b'),g,dx/2,.36,0,.012,.16,.012);stem.rotation.z=dx*3;}}
  else if(type==='cream'||type==='flower'){
   for(let ring=0;ring<3;ring++)for(let j=0;j<7;j++){const a=j*Math.PI*2/7+ring*.5,r=.12-ring*.035;const petal=oval(paint,g,Math.cos(a)*r,.04+ring*.05,Math.sin(a)*r,.08-ring*.013,.045,.04);petal.rotation.y=-a;petal.rotation.z=.2;}
   if(type==='flower')oval('#e4ba60',g,0,.18,0,.04,.03,.04);
  }else if(type==='pearl')oval(M('#fff4e7',{metalness:.23,roughness:.2}),g,0,.06,0,.065,.065,.065);
  else if(type==='chocolate'){const slab=box(M('#482b23',{roughness:.38}),g,0,.2,0,.25,.36,.07);slab.rotation.z=.22;for(let j=0;j<3;j++)box('#76513a',g,0,.08+j*.10,.042,.20,.006,.008);}
  else {mesh(cylinder,M('#f6d487'),g,0,.27,0,.045,.27,.045);mesh(cylinder,M('#604634'),g,0,.56,0,.007,.035,.007);const flame=oval(M('#ffd46f',{emissive:'#ffb848',emissiveIntensity:2}),g,0,.64,0,.035,.075,.035);if(parent===cake)candles.push(flame);}
  return g;
 }
 function rebuild(){for(const g of owned)g.dispose();owned=[];cake.clear();surfaces=[];tops=[];candles=[];let y=.59;
  const spongeFor=j=>M(tastes[state.tastes[j%state.tastes.length]][1],{bumpMap:crumbMap,bumpScale:.028,roughness:.90}),fillingFor=j=>M(fillings[state.fillings[j%state.fillings.length]][1],{roughness:.58}),frost=M(state.color,{roughness:.42});
  for(let tier=0;tier<state.tiers;tier++){
   const radius=1.55-tier*.38,bottom=y,n=state.layers;
   for(let j=0;j<n;j++){const body=mesh(shapeGeometry(radius,.27),spongeFor(j),cake,0,y+.135,0);surfaces.push(body);y+=.27;if(j<n-1){const cream=mesh(shapeGeometry(radius+.012,.075),fillingFor(j),cake,0,y+.0375,0);surfaces.push(cream);y+=.075;}}
   const h=y-bottom;
   if(state.frost!=='naked'){const coating=mesh(shapeGeometry(radius+.035,h+.015),frost,cake,0,bottom+h/2,0);surfaces.push(coating);}
   const top=mesh(shapeGeometry(radius+.05,.065),frost,cake,0,y+.0325,0);surfaces.push(top);y+=.07;tops.push({r:radius,y});


   y+=.035;
  }
  for(const item of state.items){
   if(item.point){const p=item.point,g=decoration(item.type,p[0],p[1],p[2],1,cake,item.ink||state.ink);g.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(...item.normal));}
   else{const t=tops[Math.min(item.tier,tops.length-1)],p=Number.isFinite(item.angle)?ringPoint(.77,item.angle):[item.x,item.z];decoration(item.type,p[0]*t.r,t.y,p[1]*t.r,item.type==='pearl'?1.1:1,cake,item.ink||state.ink);}
  }
  for(const stroke of state.strokes)renderStroke(stroke);
  sprinkleField.setItems(state.sprinkles);
  batchDetails();canvas.dataset.strokes=String(state.strokes.length);canvas.dataset.sprinkles=String(state.sprinkles.length);canvas.dataset.layers=String(state.layers);canvas.dataset.tiers=String(state.tiers);canvas.dataset.decorations=String(state.items.length);save();
 }
 function batchDetails(){
  cake.updateMatrixWorld(true);const bins=new Map(),skip=new Set([...surfaces,...candles]);
  cake.traverse(o=>{if(!o.isMesh||skip.has(o))return;const key=o.material.uuid;if(!bins.has(key))bins.set(key,{material:o.material,parts:[],objects:[]});const b=bins.get(key),g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);b.parts.push(g);b.objects.push(o);});
  for(const b of bins.values()){const g=new THREE.BufferGeometry();for(const name of ['position','normal']){const length=b.parts.reduce((n,p)=>n+p.attributes[name].array.length,0),array=new Float32Array(length);let off=0;for(const p of b.parts){array.set(p.attributes[name].array,off);off+=p.attributes[name].array.length;}g.setAttribute(name,new THREE.BufferAttribute(array,3));}b.parts.forEach(p=>p.dispose());b.objects.forEach(o=>o.removeFromParent());g.computeBoundingSphere();owned.push(g);const o=new THREE.Mesh(g,b.material);o.castShadow=o.receiveShadow=true;cake.add(o);}
 }
 const thumbCache=new Map();
 function thumbnail(key,value){
  const cacheKey=[key,value,state.ink,state.color,key==='brush'?state.nozzle:''].join(':');if(thumbCache.has(cacheKey))return thumbCache.get(cacheKey);
  const ts=new THREE.Scene();ts.background=null;ts.environment=scene.environment;ts.environmentIntensity=.6;ts.add(new THREE.HemisphereLight('#fff8e6','#9bbaa8',1.3));const light=new THREE.DirectionalLight('#fff0d4',2.6);light.position.set(-2,4,5);ts.add(light);
  const group=new THREE.Group();ts.add(group);
  if(key==='deco')decoration(value,0,0,0,1,group);
  else if(key==='nozzle'||key==='brush'){const points=[[-.28,.05,.04],[-.15,.05,-.05],[0,.05,.03],[.15,.05,-.04],[.28,.05,.03]];mesh(createPipedCream(points,key==='brush'?Number(value):.065,key==='nozzle'?value:state.nozzle),M(state.ink,{roughness:.48}),group);}
  else if(key==='frost'){for(let i=0;i<3;i++)mesh(shapeGeometry(.30,.075,'round'),M(value==='smooth'?state.color:i%2?'#b75d72':'#d6a86a'),group,0,i*.085-.085,0);if(value==='smooth')mesh(shapeGeometry(.31,.27,'round'),M(state.color),group);}
  else if(key==='shape'){mesh(shapeGeometry(.30,.20,value),M(state.color),group,0,0,0);}
  else if(key==='taste'){mesh(shapeGeometry(.30,.20,'round'),M(tastes[value][1],{bumpMap:crumbMap,bumpScale:.025}),group,0,0,0);if(value==='chocolate')decoration('chocolate',0,.12,0,.35,group);if(value==='red')decoration('raspberry',0,.12,0,.5,group);if(value==='pistachio')for(const x of [-.08,.04,.12])oval('#6c8c42',group,x,.13,0,.045,.02,.025);}
  else if(key==='filling'){mesh(shapeGeometry(.32,.08,'round'),M('#d7aa69'),group,0,-.07,0);mesh(shapeGeometry(.33,.09,'round'),M(fillings[value][1]),group,0,.015,0);mesh(shapeGeometry(.32,.07,'round'),M('#e1bb7f'),group,0,.09,0);if(value==='berry')decoration('raspberry',0,.14,0,.5,group);}

  else{let seed=51;for(let i=0;i<18;i++){seed=(seed*1664525+1013904223)>>>0;const a=seed/4294967296*Math.PI*2,r=(i%5+1)*.045;renderSprinkle({point:[Math.cos(a)*r,0,Math.sin(a)*r],normal:[0,1,0],kind:value,color:value==='coconut'?'#fff5df':value==='pearls'?'#f4dbca':value==='chocolate'?'#513427':value==='gold'?'#dfb54e':['#dc6c92','#7fa96a','#e7c956','#9c83ba','#70b8cb'][i%5],turn:a},group);}}
  group.updateMatrixWorld(true);const bounds=new THREE.Box3().setFromObject(group);group.position.sub(bounds.getCenter(new THREE.Vector3()));const camera=new THREE.OrthographicCamera(-1,1,1,-1,.01,50);camera.position.set(3.5,6.8,10);camera.lookAt(0,0,0);fitThumbnailCamera(group,camera);
  const clear=renderer.getClearColor(new THREE.Color()),alpha=renderer.getClearAlpha(),pixelRatio=renderer.getPixelRatio();renderer.setClearColor(0x000000,0);renderer.setPixelRatio(1);renderer.setSize(192,192,false);renderer.render(ts,camera);const url=canvas.toDataURL('image/png');renderer.setClearColor(clear,alpha);renderer.setPixelRatio(pixelRatio);thumbCache.set(cacheKey,url);resize();return url;
 }
 const choice=(key,list)=>['deco','sprinkle','shape','taste','filling','nozzle','brush','frost'].includes(key)?`<div class="cake-picture-grid">${list.map(([value,label])=>`<button data-cake-key="${key}" data-cake-value="${value}" aria-label="${label}" title="${label}" aria-pressed="${(key==='taste'?state.tastes.includes(value):key==='filling'?state.fillings.includes(value):String(state[key])===String(value))}"><img src="${thumbnail(key,value)}" alt="${label}" draggable="false"></button>`).join('')}</div>`:`<div class="cake-choice">${list.map(([value,label])=>`<button data-cake-key="${key}" data-cake-value="${value}" aria-pressed="${String(state[key])===String(value)}">${label}</button>`).join('')}</div>`;

 function panel(){options.innerHTML=tab==='base'?`<h4>Форма</h4>${choice('shape',[['round','Круглый'],['square','Квадратный'],['heart','Сердце']])}<h4>Вкусы коржей</h4><p class="cake-tip">Отметь несколько вкусов — они будут чередоваться по слоям.</p>${choice('taste',Object.entries(tastes).map(([k,v])=>[k,v[0]]))}<h4>Начинки</h4><p class="cake-tip">Можно выбрать несколько.</p>${choice('filling',Object.entries(fillings).map(([k,v])=>[k,v[0]]))}<h4>Коржей в ярусе</h4>${choice('layers',[1,2,3,4,5].map(v=>[v,String(v)]))}<h4>Ярусов</h4>${choice('tiers',[1,2,3].map(v=>[v,String(v)]))}`:tab==='cream'?`<h4>Покрытие</h4>${choice('frost',[['smooth','Кремовый'],['naked','Видны коржи']])}<h4>Цвет крема</h4><div class="cake-swatches">${['#f4bbce','#fff0d3','#a9c7bc','#b4a1d2','#89b9d1','#795045'].map(c=>`<button data-cake-key="color" data-cake-value="${c}" style="--swatch:${c}" aria-label="Цвет ${c}" aria-pressed="${state.color===c}"></button>`).join('')}</div><label class="cake-custom-color">Свой оттенок<input type="color" id="cakeColor" value="${state.color}"></label>`:`<h4>Инструмент</h4>${choice('tool',[['place','Добавлять'],['sprinkle','Посыпать'],['erase','Ластик'],['rotate','Повернуть']])}<h4>Посыпки</h4>${choice('sprinkle',Object.entries(sprinkles))}<h4>Выбери украшение</h4>${choice('deco',Object.entries(decorations))}<p class="cake-tip">Нажми сверху или сбоку торта, чтобы прикрепить украшение.</p><button data-cake-action="ring">Украсить по кругу</button><button data-cake-action="undo">Убрать последнее</button><button data-cake-action="clear">Убрать украшения</button>`;if(tab==='draw')options.innerHTML=`<h4>Кондитерский мешок</h4>${choice('tool',[['draw','Рисовать'],['sprinkle','Посыпать'],['erase','Ластик'],['rotate','Повернуть']])}<h4>Насадка</h4>${choice('nozzle',[['star','Звёздочка'],['lace','Ажурная'],['round','Круглая'],['ribbon','Лента']])}<h4>Толщина</h4>${choice('brush',[[.025,'Тонко'],[.055,'Средне'],[.085,'Толсто']])}<h4>Цвет крема и рисунка</h4><div class="cake-swatches">${['#fff0d3','#d975a0','#8c6ab0','#5b9b75','#e6bb4f','#68402d'].map(c=>`<button data-cake-key="ink" data-cake-value="${c}" style="--swatch:${c}" aria-label="Цвет рисунка ${c}" aria-pressed="${state.ink===c}"></button>`).join('')}</div><label class="cake-custom-color">Свой цвет<input type="color" id="cakeInk" value="${state.ink}"></label><h4>Посыпка</h4>${choice('sprinkle',Object.entries(sprinkles))}<p class="cake-tip">Зажми и веди: крем выдавливается из насадки. Короткое нажатие оставляет кремовую звёздочку. Режим «Повернуть» меняет ракурс.</p><button data-cake-action="undo">Отменить последнее</button><button data-cake-action="clear">Очистить весь декор</button>`;}
 function notify(text){$('.cake-design-hint').textContent=text;}
 function addItem(type,tier,x,z,angle,attachment={}){if(state.items.length>=80){notify('На торте уже 80 украшений. Убери несколько, чтобы добавить новые.');return;}state.items.push({type,tier,x,z,angle,ink:state.ink,...attachment});state.history.push({kind:'item',count:1});}
 stage.addEventListener('click',click);
 function click(e){const b=e.target.closest('button');if(!b)return;
  if(b.dataset.cakeTab){tab=b.dataset.cakeTab;if(tab==='draw')state.tool='draw';if(tab==='decor')state.tool='place';if(tab==='base'||tab==='cream')state.tool='rotate';help();stage.querySelectorAll('[data-cake-tab]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));panel();return;}
  if(b.dataset.cakeKey){const key=b.dataset.cakeKey;if(key==='taste'||key==='filling'){const list=key==='taste'?state.tastes:state.fillings,value=b.dataset.cakeValue,index=list.indexOf(value);if(index>=0&&list.length>1)list.splice(index,1);else if(index<0)list.push(value);state[key]=list[0];state.layers=Math.max(state.layers,key==='taste'?list.length:list.length+1);panel();rebuild();notify('Вкусы распределены по слоям.');return;}state[key]=['layers','tiers','brush'].includes(key)?Number(b.dataset.cakeValue):b.dataset.cakeValue;if(key==='deco')state.tool='place';if(key==='nozzle'||key==='brush')state.tool='draw';if(key==='sprinkle')state.tool='sprinkle';help();panel();rebuild();notify('Готово — можно украшать торт.');return;}
  if(b.dataset.cakeView){const view=b.dataset.cakeView;if(view==='front')yaw=.25;else if(view==='back')yaw=.25+Math.PI;else yaw+=view==='left'?-.35:.35;return;}
  const action=b.dataset.cakeAction;if(action==='ring'){const tier=state.tiers-1,n=state.deco==='pearl'?24:10;for(let i=0;i<n;i++){const [x,z]=ringPoint(.77,i*Math.PI*2/n);addItem(state.deco,tier,x,z,i*Math.PI*2/n);}rebuild();notify('Украшения добавлены по кругу.');}
  if(action==='undo'){const last=state.history.pop();if(last){if(last.kind==='item')state.items.splice(-last.count);if(last.kind==='stroke')state.strokes.pop();if(last.kind==='sprinkle')state.sprinkles.splice(-last.count);}rebuild();}if(action==='clear'){state.items=[];state.strokes=[];state.sprinkles=[];state.history=[];rebuild();}
  if(action==='new'){state=initial();$('#cakeName').value=state.name;result.hidden=true;help();rebuild();panel();notify('Новый торт готов для твоих идей.');}
  if(action==='serve'){result.querySelector('h3').textContent=state.name||'Мой торт';result.querySelector('p').textContent=`${state.tastes.map(v=>tastes[v][0]).join(' + ')} · ${state.fillings.map(v=>fillings[v][0].toLowerCase()).join(' + ')} начинка · ярусов: ${state.tiers}`;result.hidden=false;onComplete('Твой торт готов! Можно продолжить украшать или создать новый.');}
  if(action==='continue')result.hidden=true;
  if(action==='photo'){const visible=pipingBag.visible;pipingBag.visible=false;renderer.render(scene,camera);const a=document.createElement('a');a.download='Мой торт.png';a.href=canvas.toDataURL('image/png');a.click();pipingBag.visible=visible;notify('Фотография торта сохранена.');}
 }
 $('#cakeName').oninput=e=>{state.name=e.target.value;save();};options.oninput=e=>{if(e.target.id==='cakeColor'){state.color=e.target.value;rebuild();}if(e.target.id==='cakeInk'){state.ink=e.target.value;save();}};
 function hitAt(x,y){const r=canvas.getBoundingClientRect();pointer.set((x-r.left)/r.width*2-1,-(y-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera);return ray.intersectObjects(surfaces,false)[0];}
 function surfacePoint(hit){const normal=hit.face.normal.clone().transformDirection(hit.object.matrixWorld);return hit.point.clone().addScaledVector(normal,state.brush*.85);}
 function renderStroke(stroke){
  if(stroke.points.length<2)return;const geometry=createPipedCream(stroke.points,stroke.size,stroke.nozzle);owned.push(geometry);mesh(geometry,M(stroke.color,{roughness:.48}),cake);
 }
 // The bag is a separate tool: never merged into the cake or included in saved photos.
 const pipingBag=new THREE.Group(),bagTilt=new THREE.Group();pipingBag.add(bagTilt);scene.add(pipingBag);pipingBag.visible=false;
 const bagCloth=new THREE.MeshPhysicalMaterial({color:'#fff2d6',roughness:.6,clearcoat:.13}),metal=M('#bfc9c7',{metalness:.85,roughness:.24});
 mesh(new THREE.CylinderGeometry(.235,.045,.78,40),bagCloth,bagTilt,0,.68,0);
 const nozzle=mesh(new THREE.CylinderGeometry(.055,.016,.23,24),metal,bagTilt,0,.135,0);
 mesh(cylinder,M('#9eaaa5',{metalness:.8,roughness:.22}),bagTilt,0,.275,0,.073,.035,.073);
 for(let i=0;i<8;i++){const a=i*Math.PI/4;const tooth=box(metal,bagTilt,Math.cos(a)*.026,.03,Math.sin(a)*.026,.009,.035,.012);tooth.rotation.y=-a;}
 oval('#f5e3bf',bagTilt,0,1.08,0,.24,.055,.23);
 const neck=mesh(new THREE.CylinderGeometry(.085,.14,.15,18),bagCloth,bagTilt,0,1.18,0);neck.rotation.z=.10;
 mesh(new THREE.TorusGeometry(.09,.022,6,24),M('#d4a36a'),bagTilt,0,1.23,0).rotation.x=Math.PI/2;
 for(const side of [-1,1]){const seam=mesh(new THREE.CylinderGeometry(.006,.006,.73,5),M('#d9cdb5'),bagTilt,side*.13,.68,.10);seam.rotation.z=-side*.22;}
 bagTilt.rotation.z=-.24;
 let lastBagHit=null;
 function moveBag(e){if(state.tool!=='draw'){pipingBag.visible=false;return null;}const hit=hitAt(e.clientX,e.clientY);if(!hit){pipingBag.visible=false;return null;}lastBagHit=hit;const normal=hit.face.normal.clone().transformDirection(hit.object.matrixWorld);pipingBag.position.copy(hit.point).addScaledVector(normal,state.brush*.9);pipingBag.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),normal);pipingBag.visible=true;canvas.dataset.piping='true';return hit;}
 const sprinkleGeometries=new Map();
 function sprinkleShape(kind){
  if(sprinkleGeometries.has(kind))return sprinkleGeometries.get(kind);
  const shape=new THREE.Shape();
  if(kind==='stars'){for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?.018:.043;i?shape.lineTo(Math.cos(a)*r,Math.sin(a)*r):shape.moveTo(Math.cos(a)*r,Math.sin(a)*r);}}
  else if(kind==='hearts'){shape.moveTo(0,-.035);shape.bezierCurveTo(-.09,.02,-.025,.07,0,.033);shape.bezierCurveTo(.025,.07,.09,.02,0,-.035);}
  else{shape.moveTo(-.04,-.026);shape.lineTo(.035,-.02);shape.lineTo(.018,.04);shape.lineTo(-.025,.02);}
  shape.closePath();const geo=new THREE.ExtrudeGeometry(shape,{depth:.012,bevelEnabled:true,bevelSize:.003,bevelThickness:.003,bevelSegments:1});geo.rotateX(-Math.PI/2);sprinkleGeometries.set(kind,geo);return geo;
 }
 function renderSprinkle(dot,parent=cake){const g=new THREE.Group();g.position.fromArray(dot.point);g.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(...dot.normal));parent.add(g);const kind=dot.kind||'rainbow',m=M(dot.color,{roughness:.45,metalness:kind==='gold'?.6:0});
  if(kind==='pearls'||kind==='gold')oval(m,g,0,.027,0,.029,.029,.029);
  else if(kind==='confetti')mesh(cylinder,m,g,0,.008,0,.036,.008,.036);
  else if(['stars','hearts','chocolate'].includes(kind))mesh(sprinkleShape(kind),m,g,0,.008,0).rotation.y=dot.turn;
  else{const rod=mesh(cylinder,m,g,0,.016,0,kind==='coconut'?.007:.012,kind==='coconut'?.065:.045,kind==='coconut'?.007:.012);rod.rotation.z=Math.PI/2;rod.rotation.y=dot.turn;}
  return g;
 }

 function help(){pipingBag.visible=false;canvas.dataset.piping='false';$('.cake-help').textContent=({rotate:'Поверни торт мышью или кнопками «Спереди» и «Сзади»',place:'Нажми на торт, чтобы поставить украшение',draw:'Зажми и веди по торту — выдавливай крем из мешка',sprinkle:'Нажимай или веди по торту — добавляй посыпку',erase:'Нажми на украшение или рисунок, чтобы убрать'})[state.tool];}
 function strokeMove(e){const hit=moveBag(e);if(!hit)return;const p=surfacePoint(hit);if(activePoints.length&&p.distanceTo(new THREE.Vector3(...activePoints.at(-1)))<.018)return;if(activePoints.length>=400)return;activePoints.push(p.toArray());
  if(liveStroke){cake.remove(liveStroke);liveStroke.geometry.dispose();liveStroke=null;}if(activePoints.length>1){liveStroke=mesh(createPipedCream(activePoints,state.brush,state.nozzle),M(state.ink,{roughness:.48}),cake);}}
 function scatter(e){if(performance.now()-lastScatter<50)return;lastScatter=performance.now();let count=0;for(let i=0;i<8;i++){const a=rand()*Math.PI*2,r=rand()*24,hit=hitAt(e.clientX+Math.cos(a)*r,e.clientY+Math.sin(a)*r);if(!hit)continue;const normal=hit.face.normal.clone().transformDirection(hit.object.matrixWorld),point=hit.point.clone().addScaledVector(normal,.025);const dot={point:point.toArray(),normal:normal.toArray(),color:state.sprinkle==='coconut'?'#fff5df':state.sprinkle==='pearls'?'#fff0d9':state.sprinkle==='chocolate'?'#513427':state.sprinkle==='gold'?'#dfb54e':['#dc6c92','#7fa96a','#e7c956','#9c83ba','#70b8cb'][Math.floor(rand()*5)],kind:state.sprinkle,gold:state.sprinkle==='gold',turn:rand()*Math.PI*2};state.sprinkles.push(dot);sprinkleField.append(dot);count++;}if(count){drag.sprinkleCount+=count;canvas.dataset.sprinkles=String(state.sprinkles.length);}}
 canvas.onpointerdown=e=>{drag={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,moved:false,sprinkleCount:0};canvas.setPointerCapture(e.pointerId);if(state.tool==='draw'){activePoints=[];bagTilt.scale.set(.88,1,.88);strokeMove(e);}if(state.tool==='sprinkle')scatter(e);};
 canvas.onpointermove=e=>{moveBag(e);if(!drag)return;if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>5)drag.moved=true;if(state.tool==='draw')strokeMove(e);else if(state.tool==='sprinkle')scatter(e);else if(drag.moved&&state.tool==='rotate'){yaw-=(e.clientX-drag.lastX)*.009;pitch=THREE.MathUtils.clamp(pitch+(e.clientY-drag.lastY)*.005,.12,1.1);}drag.lastX=e.clientX;drag.lastY=e.clientY;};
 function finishDraw(){bagTilt.scale.set(1,1,1);const stamp=activePoints.length===1;if(stamp){const normal=lastBagHit?lastBagHit.face.normal.clone().transformDirection(lastBagHit.object.matrixWorld):new THREE.Vector3(0,1,0),p=new THREE.Vector3(...activePoints[0]).addScaledVector(normal,state.brush*2);activePoints.push(p.toArray());}if(activePoints.length>1){state.strokes.push({points:activePoints,color:state.ink,size:state.brush,nozzle:stamp&&state.nozzle!=='round'?'star':state.nozzle});state.history.push({kind:'stroke'});}activePoints=[];if(liveStroke){cake.remove(liveStroke);liveStroke.geometry.dispose();liveStroke=null;}rebuild();}
 canvas.onpointerup=e=>{if(!drag)return;const d=drag;drag=null;if(state.tool==='draw'){finishDraw();return;}if(state.tool==='sprinkle'){if(d.sprinkleCount)state.history.push({kind:'sprinkle',count:d.sprinkleCount});save();return;}if(d.moved)return;const hit=hitAt(e.clientX,e.clientY);if(!hit)return;
  if(state.tool==='erase'){let best=null,distance=.40;state.items.forEach((v,i)=>{const t=tops[Math.min(v.tier,tops.length-1)],p=Number.isFinite(v.angle)?ringPoint(.77,v.angle):[v.x,v.z],dist=hit.point.distanceTo(v.point?new THREE.Vector3(...v.point):new THREE.Vector3(p[0]*t.r,t.y,p[1]*t.r));if(dist<distance){distance=dist;best={kind:'item',i};}});state.strokes.forEach((v,i)=>v.points.forEach(p=>{const dist=hit.point.distanceTo(new THREE.Vector3(...p));if(dist<distance){distance=dist;best={kind:'stroke',i};}}));if(best){(best.kind==='item'?state.items:state.strokes).splice(best.i,1);state.history=[];}state.sprinkles=state.sprinkles.filter(p=>hit.point.distanceTo(new THREE.Vector3(...p.point))>.25);rebuild();return;}
  if(state.tool!=='place')return;const tier=tops.reduce((best,t,i)=>Math.abs(t.y-hit.point.y)<Math.abs(tops[best].y-hit.point.y)?i:best,0),t=tops[tier];const normal=hit.face.normal.clone().transformDirection(hit.object.matrixWorld),point=hit.point.clone().addScaledVector(normal,.01);addItem(state.deco,tier,hit.point.x/t.r,hit.point.z/t.r,undefined,{point:point.toArray(),normal:normal.toArray()});rebuild();notify(`${decorations[state.deco]} — добавлено!`);};
 canvas.onpointerleave=()=>{if(!drag){pipingBag.visible=false;canvas.dataset.piping='false';}};
 canvas.onpointercancel=()=>{if(state.tool==='draw')finishDraw();drag=null;};
 const wheel=e=>{e.preventDefault();zoom=THREE.MathUtils.clamp(zoom*Math.exp(e.deltaY*.001),6,12);};canvas.addEventListener('wheel',wheel,{passive:false});
 function resize(){const r=view.getBoundingClientRect();renderer.setSize(Math.max(1,r.width),Math.max(1,r.height),false);camera.aspect=r.width/Math.max(1,r.height);camera.updateProjectionMatrix();}const observer=new ResizeObserver(resize);observer.observe(view);resize();
 // Turntable view: the kitchen and its lights share the camera orbit, while cake-space decorations stay fixed.
 function draw(t){if(disposed)return;frame=requestAnimationFrame(draw);if(drag&&state.tool==='sprinkle')scatter({clientX:drag.lastX,clientY:drag.lastY});const height=tops.at(-1)?.y||2,target=new THREE.Vector3(0,Math.max(1.1,height*.5),0),distance=(zoom+Math.max(0,height-3)*1.3)*Math.max(1,.85/camera.aspect);kitchenFrame.rotation.y=yaw-.25;camera.position.set(Math.sin(yaw)*Math.cos(pitch)*distance,target.y+Math.sin(pitch)*distance,Math.cos(yaw)*Math.cos(pitch)*distance);camera.lookAt(target);canvas.dataset.viewYaw=yaw.toFixed(3);candles.forEach((f,i)=>f.scale.y=.075*(1+Math.sin(t*.006+i)*.12));renderer.render(scene,camera);}
 rebuild();panel();help();draw(0);
 return ()=>{disposed=true;cancelAnimationFrame(frame);observer.disconnect();stage.removeEventListener('click',click);canvas.removeEventListener('wheel',wheel);const gs=new Set(),ms=new Set();scene.traverse(o=>{if(o.geometry)gs.add(o.geometry);if(o.material)ms.add(o.material);});owned.forEach(g=>gs.add(g));sprinkleGeometries.forEach(g=>gs.add(g));gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());cache.forEach(m=>m.dispose());sprinkleField.dispose();bagCloth.dispose();crumbMap.dispose();stoneMap.dispose();env.dispose();renderer.dispose();renderer.forceContextLoss();};
}
