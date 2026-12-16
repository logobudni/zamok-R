import {polishWorldMaterials} from './graphics-polish.js?v=1';
import * as THREE from './vendor/three.module.js';
import {buildFeedingPen,farmAnimals,farmPens} from './eco-farm.js?v=animal-homes-1';
import {animateFarmAnimal} from './farm-animals.js?v=cozy-farm-5';
import {RoomEnvironment} from './vendor/RoomEnvironment.js';
let soundEnabled=true;
const animalNames=[['Тамара','Рая','Мура'],['Сара','Курага','Подарок'],['Радуга','Ураган','Бумеранг'],['Пантера','Пират','Ракета']];
function portrait(id){const faces={cow:'<path d="M19 24L7 15Q4 29 19 32M45 24L57 15Q60 29 45 32" fill="#e8dbc4"/><path d="M20 17L21 8M44 17L43 8" stroke="#bda57c" stroke-width="5" stroke-linecap="round"/><ellipse cx="32" cy="31" rx="20" ry="23" fill="#fff5df"/><path d="M18 18Q38 7 28 31L17 35Z" fill="#686253"/><ellipse cx="32" cy="44" rx="18" ry="11" fill="#dba89a"/><circle cx="25" cy="43" r="2" fill="#916f64"/><circle cx="39" cy="43" r="2" fill="#916f64"/>',ram:'<path d="M18 25L5 23Q3 36 20 34M46 25L59 23Q61 36 44 34" fill="#b8a58d"/><ellipse cx="32" cy="34" rx="17" ry="21" fill="#c8b69b"/><path d="M12 24Q6 10 21 9Q29 1 36 9Q54 3 55 18Q60 33 44 28Q31 36 27 26Q19 35 12 24" fill="#fff5db"/><ellipse cx="32" cy="45" rx="5" ry="3" fill="#8d7866"/>',horse:'<path d="M17 25L17 5Q29 3 28 23M37 23Q35 2 47 5L47 28" fill="#bc9265"/><ellipse cx="32" cy="33" rx="18" ry="23" fill="#bc9265"/><path d="M21 13Q36 4 41 16L35 25L30 19L25 25Z" fill="#72533b"/><ellipse cx="32" cy="46" rx="17" ry="10" fill="#d4b28b"/><path d="M31 22L33 22L35 38L29 38Z" fill="#fff3d9"/>',rabbit:'<ellipse cx="22" cy="18" rx="7" ry="16" fill="#f0e5d2"/><ellipse cx="43" cy="17" rx="7" ry="16" fill="#f0e5d2"/><ellipse cx="22" cy="18" rx="3" ry="12" fill="#d9b2a7"/><ellipse cx="43" cy="17" rx="3" ry="12" fill="#d9b2a7"/><ellipse cx="32" cy="40" rx="21" ry="19" fill="#f0e5d2"/><ellipse cx="32" cy="45" rx="4" ry="3" fill="#ce9e93"/>'};return `<svg viewBox="0 0 64 64" aria-hidden="true">${faces[id]}<circle cx="23" cy="33" r="2.7" fill="#493e31"/><circle cx="41" cy="33" r="2.7" fill="#493e31"/><circle cx="22" cy="32" r=".9" fill="white"/><circle cx="40" cy="32" r=".9" fill="white"/></svg>`;}

export function mountFarmGame({stage,tools,food,foodArt,status,onComplete}){
 const $=s=>stage.querySelector(s);
 let selected=null,focus=0,sound=soundEnabled,drag=null,orbit=null,frame=0,disposed=false,completed=false;
 const fed=Array(12).fill(0),reactions=new Map(),flights=[];
 tools.innerHTML='';tools.hidden=true;
 stage.className='care-stage cozy-farm';
 stage.innerHTML=`<div class="farm-view"><div class="farm-pen-heading"><span>СЕГОДНЯ В ГОСТЯХ</span><h3 id="farmPenName">Коровы</h3><p id="farmPenFood"></p></div><canvas id="farmScene" aria-label="Семья животных в загоне. Перетащи угощение к зверьку или выбери корм и нажми на него."></canvas><div class="farm-labels">${fed.map((_,i)=>`<button class="farm-animal-heart" data-farm-animal="${i}" hidden><span>${animalNames[Math.floor(i/3)][i%3]}</span><b>♡ ♡</b></button>`).join('')}</div><button id="farmNextPen" hidden>Следующий загон</button><div class="farm-celebration" hidden><strong>Все сыты и довольны!</strong><span>Спасибо за заботу о нашей ферме</span></div></div><aside class="farm-sidebar"><div class="farm-sidebar-heading"><span>НАША ФЕРМА</span><strong>Загляни ко всем</strong></div><nav class="farm-pen-cards" aria-label="Загоны">${farmPens.map((p,i)=>`<button data-farm-focus="${i}" aria-pressed="${i===0}"><span class="farm-portrait">${portrait(farmAnimals[i].id)}</span><span class="farm-card-copy"><strong>${p.name}</strong><small data-pen-count="${i}">0 из 3 сыты</small><span class="farm-card-dots" data-pen-dots="${i}" aria-hidden="true">○ ○ ○</span></span></button>`).join('')}</nav><div class="farm-total"><div><strong id="farmCount">Сыты: 0 из 12</strong><span>Дружная ферма</span></div><progress id="farmTotalProgress" max="12" value="0" aria-label="Накормлено животных"></progress><button id="farmSound" aria-pressed="${sound}" aria-label="${sound?'Звуки животных включены':'Звуки животных выключены'}">Звук: ${sound?'вкл.':'выкл.'}</button></div></aside><div class="farm-feed-tray"><div class="farm-feed-caption"><strong>Чем угостим?</strong><span>Перетащи корм к зверьку или выбери и нажми на него</span></div><div class="farm-foods" role="group" aria-label="Корм для животных">${food.map(f=>`<button data-food="${f.id}" aria-pressed="false" aria-label="${f.name}. Перетащи к животному">${foodArt(f.id)}<span>${f.name}</span></button>`).join('')}</div></div>`;
 const canvas=$('#farmScene'),view=$('.farm-view'),labels=$('.farm-labels');
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(39,1,.1,180);
 scene.add(new THREE.HemisphereLight('#fff8e0','#87977d',1.45));
 const sun=new THREE.DirectionalLight('#fff1dc',3);sun.position.set(-5,9,10);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-7,right:7,top:6,bottom:-6,near:1,far:30});sun.shadow.normalBias=.035;sun.shadow.radius=4;scene.add(sun);const fill=new THREE.DirectionalLight('#d8e9f1',.8);fill.position.set(6,4,0);scene.add(fill);
 const studio=new RoomEnvironment(),pmrem=new THREE.PMREMGenerator(renderer),environment=pmrem.fromScene(studio,.04).texture;scene.environment=environment;scene.environmentIntensity=.22;studio.dispose();pmrem.dispose();
 let farmRoot=null,actors=[];
 function makePen(i){
  clearDrag();reactions.forEach(r=>r.el.remove());reactions.clear();flights.forEach(f=>disposeObject(f.root));flights.length=0;
  if(farmRoot)disposeObject(farmRoot);
  const farm=buildFeedingPen(i),geometries=new Map(),materials=new Map();farmRoot=farm.root;polishWorldMaterials(farmRoot,renderer);
  farmRoot.traverse(o=>{if(!o.isMesh)return;if(!geometries.has(o.geometry))geometries.set(o.geometry,o.geometry.clone());if(!materials.has(o.material))materials.set(o.material,o.material.clone());o.geometry=geometries.get(o.geometry);o.material=materials.get(o.material);});
  scene.add(farmRoot);actors=farm.actors.map(a=>({...a,ateAt:-10000}));renderer.shadowMap.needsUpdate=true;
 }
 const ray=new THREE.Raycaster(),pointer=new THREE.Vector2(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),0),projected=new THREE.Vector3();
 const target=new THREE.Vector3(0,.95,.1),desiredTarget=target.clone();
 let yaw=.10,pitch=.25,distance=12,desiredDistance=12,zoom=1;
 const marker=new THREE.Mesh(new THREE.RingGeometry(.72,.86,40),new THREE.MeshBasicMaterial({color:'#e4b453',transparent:true,opacity:.85,side:THREE.DoubleSide,depthWrite:false}));marker.rotation.x=-Math.PI/2;marker.position.y=.07;marker.visible=false;scene.add(marker);
 const audio={};for(const id of ['cow','ram','horse','rabbit']){const a=new Audio(`assets/farm-audio/${id}-recorded.wav`);a.preload='auto';a.volume=.5;a.addEventListener('playing',()=>{stage.dataset.lastAnimalSound=id;stage.dataset.soundState='playing';});a.addEventListener('ended',()=>stage.dataset.soundState='idle');audio[id]=a;}
 function playAnimal(id){
  if(!sound||!audio[id])return;
  for(const a of Object.values(audio))a.pause();
  const a=audio[id];a.currentTime=0;
  a.play().catch(()=>{stage.dataset.soundState='unavailable';});
 }
 function chooseFood(id){selected=id;tools.dataset.selectedFood=id;stage.querySelectorAll('[data-food]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.food===id)));}
 function fitDistance(){const tan=Math.tan(THREE.MathUtils.degToRad(camera.fov/2));desiredDistance=Math.max((view.clientWidth<600?8.2:11.0)/(2*tan*Math.max(.5,camera.aspect)),4.3/(2*tan))*1.08*zoom;}
 function focusPen(i){
  focus=i;zoom=1;yaw=.10;pitch=.25;chooseFood(null);makePen(i);fitDistance();
  desiredTarget.set(0,focus===3?.85:.95,.12);
  stage.querySelectorAll('[data-farm-focus]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.farmFocus===i)));
  stage.querySelectorAll('[data-farm-animal]').forEach(b=>b.hidden=Math.floor(+b.dataset.farmAnimal/3)!==i);
  $('#farmPenName').textContent=farmPens[i].name;$('#farmPenFood').textContent='Любят '+farmAnimals[i].wish;
  stage.querySelectorAll('[data-food]').forEach(b=>b.classList.toggle('is-favorite',farmAnimals[i].food.includes(b.dataset.food)));
  stage.dataset.focusPen=String(i);updateProgress();
 }
 function worldPoint(e){const r=canvas.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera);const p=new THREE.Vector3();return ray.ray.intersectPlane(plane,p)?p:null;}
 function hitAnimal(e){
  const r=canvas.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return -1;
  worldPoint(e);const hit=ray.intersectObjects(actors.map(a=>a.root),true)[0];
  if(hit){let o=hit.object;while(o&&!Number.isInteger(o.userData.animalIndex))o=o.parent;if(o)return o.userData.animalIndex;}
  const p=worldPoint(e);if(!p||Math.abs(p.x)>4.8||p.z< -1.6||p.z>2.65)return -1;
  return [...actors].sort((a,b)=>a.home.distanceToSquared(p)-b.home.distanceToSquared(p))[0]?.id??-1;
 }
 function targetAt(e){const el=document.elementFromPoint(e.clientX,e.clientY),heart=el?.closest('[data-farm-animal]');return heart?+heart.dataset.farmAnimal:hitAnimal(e);}
 function reaction(a,text){reactions.get(a.id)?.el.remove();const el=document.createElement('span');el.className='farm-reaction';el.textContent=text;labels.append(el);reactions.set(a.id,{el,at:performance.now()});}
 function updateProgress(){
  const n=fed.filter(v=>v>=2).length;$('#farmCount').textContent=`Сыты: ${n} из 12`;$('#farmTotalProgress').value=n;
  for(let i=0;i<12;i++){const b=$(`[data-farm-animal="${i}"]`);b.querySelector('b').textContent=Array.from({length:2},(_,j)=>j<fed[i]?'♥':'♡').join(' ');b.classList.toggle('is-fed',fed[i]>=2);b.setAttribute('aria-label',`${animalNames[Math.floor(i/3)][i%3]}: ${fed[i]} из 2 порций`);}
  for(let i=0;i<4;i++){const group=fed.slice(i*3,i*3+3),count=group.filter(n=>n>=2).length;$(`[data-pen-count="${i}"]`).textContent=count===3?'Все сыты':`${count} из 3 сыты`;$(`[data-pen-dots="${i}"]`).textContent=group.map(n=>n>=2?'●':'○').join(' ');}
  $('#farmNextPen').hidden=fed.slice(focus*3,focus*3+3).some(v=>v<2)||n===12;
  stage.dataset.servings=String(fed.reduce((a,b)=>a+b,0));stage.dataset.fedAnimals=String(n);
  if(n===12&&!completed){completed=true;$('.farm-celebration').hidden=false;onComplete('Все двенадцать животных накормлены! Можно устроить новый день на ферме.');}
 }
 function foodModel(id){const g=new THREE.Group(),color=food.find(f=>f.id===id).color,m=new THREE.MeshStandardMaterial({color,roughness:.8});
  if(id==='carrot'){const body=new THREE.Mesh(new THREE.ConeGeometry(.15,.7,12),m);body.rotation.z=2.2;g.add(body);for(let i=0;i<3;i++){const leaf=new THREE.Mesh(new THREE.SphereGeometry(.1,10,7),new THREE.MeshStandardMaterial({color:'#589a55'}));leaf.scale.set(.4,2.4,.4);leaf.position.set(.2+i*.045,.23,0);leaf.rotation.z=-i*.3;g.add(leaf);}}
  else for(let i=0;i<8;i++){const leaf=new THREE.Mesh(new THREE.SphereGeometry(.12,10,7),m);leaf.scale.set(id==='oats'?.6:1,id==='grass'?3:.8,.6);leaf.position.set((i%3-1)*.11,.1+(i%2)*.08,(Math.floor(i/3)-1)*.1);leaf.rotation.z=(i-4)*.16;g.add(leaf);}return g;
 }
 function feed(id,e){if(id<0){status('Донеси угощение до животного или его загона.');return;}const a=actors.find(a=>a.id===id);if(!a)return;const spec=farmAnimals[a.pen];if(!selected){status('Возьми угощение внизу и перетащи к зверьку.');return;}if(fed[id]>=2){reaction(a,'Уже сыт ♥');status('Этот малыш уже сыт. Угости его соседей!');return;}if(!spec.food.includes(selected)){reaction(a,'Другое угощение?');status(`${farmPens[a.pen].name} любят ${spec.wish}.`);return;}
  fed[id]++;a.ateAt=performance.now();playAnimal(spec.id);reaction(a,fed[id]===2?'Спасибо! ♥':'Вкусно! ♥');
  const end=a.root.userData.rig.head.getWorldPosition(new THREE.Vector3());end.z+=.35;const start=e?worldPoint(e):end.clone().add(new THREE.Vector3(0,0,2));const snack=foodModel(selected);scene.add(snack);flights.push({root:snack,start:(start||end.clone()).setY(.5),end,at:performance.now()});
  status(`${animalNames[a.pen][a.index]}: ${fed[id]===2?'спасибо за угощение!':'как вкусно!'}`);updateProgress();
 }
 const foodButtons=[...stage.querySelectorAll('[data-food]')];
 // Document-level release handlers also cover drops outside the food button or play area.
 document.querySelectorAll('.farm-drag-ghost').forEach(el=>el.remove());
 function clearDrag(){
  const current=drag;drag=null;
  if(current){current.ghost.remove();if(current.source.hasPointerCapture(current.id))current.source.releasePointerCapture(current.id);}
  marker.visible=false;stage.classList.remove('is-dragging');
 }
 function cancelDrag(){if(!drag)return;clearDrag();chooseFood(null);status('Угощение вернулось в корзинку. Можно взять другое.');}
 function moveDrag(e){
  if(!drag||drag.id!==e.pointerId)return;
  drag.moved||=Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6;
  drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px';
  const i=targetAt(e);marker.visible=i>=0;
  if(i>=0){const a=actors.find(a=>a.id===i),p=a.root.getWorldPosition(new THREE.Vector3());marker.position.set(p.x,.07,p.z);marker.material.color.set(farmAnimals[a.pen].food.includes(selected)?'#e0bd51':'#ce826e');}
  drag.ghost.classList.toggle('can-drop',i>=0);
 }
 function finishDrag(e){
  if(!drag||drag.id!==e.pointerId)return;
  const moved=drag.moved,id=moved?targetAt(e):-1;
  clearDrag();
  if(moved){
   if(id>=0)feed(id,e);else status('Угощение вернулось в корзинку. Перетащи его к животному.');
   chooseFood(null);
  }else status('Теперь перетащи угощение к животному. Можно также нажать на его сердечки.');
 }
 const leaveWindow=e=>{if(e.relatedTarget===null)cancelDrag();};
 const hidePage=()=>{if(document.hidden)cancelDrag();};
 const cancelKey=e=>{if(e.key==='Escape')cancelDrag();};
 document.addEventListener('pointermove',moveDrag,true);
 document.addEventListener('pointerup',finishDrag,true);
 document.addEventListener('pointercancel',cancelDrag,true);
 window.addEventListener('pointerout',leaveWindow);
 window.addEventListener('blur',cancelDrag);
 document.addEventListener('visibilitychange',hidePage);
 document.addEventListener('keydown',cancelKey,true);
 foodButtons.forEach(b=>{
  b.onpointerdown=e=>{
   if(e.button!==0)return;e.preventDefault();clearDrag();chooseFood(b.dataset.food);
   const ghost=document.createElement('div');ghost.className='farm-drag-ghost';ghost.innerHTML=foodArt(selected);
   ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';document.body.append(ghost);
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,ghost,source:b};
   b.setPointerCapture(e.pointerId);stage.classList.add('is-dragging');
  };
  b.onlostpointercapture=e=>{if(drag?.id===e.pointerId)cancelDrag();};
  b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();chooseFood(b.dataset.food);status('Корм выбран. Нажми на зверька или на его имя.');}};
 });
 stage.querySelectorAll('[data-farm-animal]').forEach(b=>b.onclick=e=>{feed(+b.dataset.farmAnimal,e);});
 stage.querySelectorAll('[data-farm-focus]').forEach(b=>b.onclick=()=>focusPen(+b.dataset.farmFocus));
 $('#farmNextPen').onclick=()=>{for(let step=1;step<=4;step++){const i=(focus+step)%4;if(fed.slice(i*3,i*3+3).some(n=>n<2)){focusPen(i);break;}}};
 const soundButton=$('#farmSound');soundButton.onclick=()=>{sound=!sound;soundEnabled=sound;soundButton.setAttribute('aria-pressed',String(sound));soundButton.setAttribute('aria-label',sound?'Звуки животных включены':'Звуки животных выключены');soundButton.textContent=sound?'Звук: вкл.':'Звук: выкл.';if(!sound){for(const a of Object.values(audio))a.pause();}};
 canvas.onpointerdown=e=>{if(e.button!==0)return;orbit={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,moved:false};canvas.setPointerCapture(e.pointerId);};
 canvas.onpointermove=e=>{if(!orbit)return;if(Math.hypot(e.clientX-orbit.x,e.clientY-orbit.y)>6)orbit.moved=true;if(orbit.moved){yaw=THREE.MathUtils.clamp(yaw-(e.clientX-orbit.lastX)*.004,-.55,.55);pitch=THREE.MathUtils.clamp(pitch+(e.clientY-orbit.lastY)*.003,.12,.48);fitDistance();}orbit.lastX=e.clientX;orbit.lastY=e.clientY;};
 canvas.onpointerup=e=>{if(orbit&&!orbit.moved){const i=hitAnimal(e);if(i>=0)feed(i,e);}orbit=null;};canvas.onpointercancel=()=>orbit=null;
 const wheel=e=>{e.preventDefault();zoom=THREE.MathUtils.clamp(zoom*Math.exp(e.deltaY*.001),.85,1.3);fitDistance();};canvas.addEventListener('wheel',wheel,{passive:false});
 function resize(){const r=view.getBoundingClientRect();renderer.setSize(Math.max(1,r.width),Math.max(1,r.height),false);camera.aspect=r.width/Math.max(1,r.height);camera.updateProjectionMatrix();fitDistance();}
 const observer=new ResizeObserver(resize);observer.observe(view);resize();focusPen(0);distance=desiredDistance;target.copy(desiredTarget);
 const clock=new THREE.Clock();
 function labelAt(el,p,rise=0){projected.copy(p).project(camera);const w=view.clientWidth,h=view.clientHeight;el.hidden=projected.z>1||Math.abs(projected.x)>1.1||Math.abs(projected.y)>1.15;el.style.left=(projected.x*.5+.5)*w+'px';el.style.top=((-projected.y*.5+.5)*h-rise)+'px';}
 function disposeObject(o){const gs=new Set(),ms=new Set();o.traverse(m=>{if(m.isMesh){gs.add(m.geometry);ms.add(m.material);}});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());o.removeFromParent();}
 function draw(t){if(disposed)return;frame=requestAnimationFrame(draw);const dt=Math.min(.05,clock.getDelta()),k=1-Math.exp(-7*dt);target.lerp(desiredTarget,k);distance=THREE.MathUtils.lerp(distance,desiredDistance,k);camera.position.set(target.x+Math.sin(yaw)*Math.cos(pitch)*distance,target.y+Math.sin(pitch)*distance,target.z+Math.cos(yaw)*Math.cos(pitch)*distance);camera.lookAt(target);
  for(const a of actors){
   const age=t-a.ateAt,happy=age<1700&&age>=0;a.root.position.copy(a.home);a.root.position.y+=happy?Math.abs(Math.sin(age*.009))*.045:0;
   animateFarmAnimal(a.root,t/1000+a.id,happy);
   const p=a.root.getWorldPosition(new THREE.Vector3());p.y=.02;p.z+=1.0;labelAt($(`[data-farm-animal="${a.id}"]`),p);
   const r=reactions.get(a.id);if(r){if(t-r.at>1700){r.el.remove();reactions.delete(a.id);}else{const face=a.root.userData.rig.head.getWorldPosition(new THREE.Vector3());face.y+=.55;labelAt(r.el,face,(t-r.at)*.015);}}
  }
  for(let i=flights.length-1;i>=0;i--){const f=flights[i],u=Math.min(1,(t-f.at)/650);f.root.position.lerpVectors(f.start,f.end,u);f.root.position.y+=Math.sin(Math.PI*u)*.8;f.root.rotation.z=u*1.8;f.root.scale.setScalar(1-u*.7);if(u===1){disposeObject(f.root);flights.splice(i,1);}}
  if(Math.floor(t/90)%2===0)renderer.shadowMap.needsUpdate=true;renderer.render(scene,camera);
 }
 updateProgress();frame=requestAnimationFrame(draw);status('Выбери угощение внизу и покорми трёх друзей.');
 return ()=>{disposed=true;cancelAnimationFrame(frame);clearDrag();
  document.removeEventListener('pointermove',moveDrag,true);
  document.removeEventListener('pointerup',finishDrag,true);
  document.removeEventListener('pointercancel',cancelDrag,true);
  window.removeEventListener('pointerout',leaveWindow);
  window.removeEventListener('blur',cancelDrag);
  document.removeEventListener('visibilitychange',hidePage);
  document.removeEventListener('keydown',cancelKey,true);
  document.querySelectorAll('.farm-drag-ghost').forEach(el=>el.remove());
  observer.disconnect();canvas.removeEventListener('wheel',wheel);for(const a of Object.values(audio)){a.pause();a.removeAttribute('src');a.load();}disposeObject(scene);environment.dispose();renderer.dispose();tools.hidden=false;delete stage.dataset.focusPen;delete tools.dataset.selectedFood;delete stage.dataset.lastAnimalSound;delete stage.dataset.soundState;};
}
