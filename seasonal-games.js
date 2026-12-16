import * as THREE from './vendor/three.module.js';
import {words,positions} from './speech-data.js?v=care-world-1';
import {createBaublePalette} from './seasonal-palette.js?v=creative-world-1';
import {selectTreeWords,createSeasonalSession} from './seasonal-state.js?v=blurred-tasks-1';
import {buildDecoratingFir,buildBauble,buildFireplace,BAUBLE_COLORS} from './seasonal-models.js?v=outside-branches-1';

export function initSeasonalGames({closeModal,onPlace}){
 const $=s=>document.querySelector(s),host=$('#seasonalModal'),canvas=$('#seasonalScene'),stage=$('#seasonalStage'),pool=$('#seasonalPool');
 const sessions=new Map(),textures=new Map();let baublePalette,treeFilter='both';let renderer,scene,camera,model,firController,branches=[],fireplace,frame=0,active=false,current,selected=null,gesture=null,ghost=null,onComplete=()=>{},mode='tree',rotateTarget=0,notified=false;
 const ray=new THREE.Raycaster(),pointer=new THREE.Vector2(),ornaments=new Map(),links=new Map(),clock=new THREE.Clock();
 function ensureRenderer(){if(renderer)return;renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;
  scene=new THREE.Scene();scene.add(new THREE.HemisphereLight('#fff8e6','#46665b',1.7));const key=new THREE.DirectionalLight('#fff0cb',3.3);key.position.set(-4,7,6);scene.add(key);const rim=new THREE.DirectionalLight('#99d9d3',1.0);rim.position.set(4,4,-3);scene.add(rim);camera=new THREE.PerspectiveCamera(36,1,.1,40);camera.position.set(0,3.2,11.3);camera.lookAt(0,2.9,0);
  new ResizeObserver(()=>{if(active)resize();}).observe(stage);
 }
 function resize(){const r=canvas.getBoundingClientRect();if(r.width<2||r.height<2)return;renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.position.z=Math.max(11.3,2.1/(Math.tan(Math.PI/10)*camera.aspect));camera.lookAt(0,2.9,0);camera.updateProjectionMatrix();}
 function textureFor(w){
  const cached=textures.get(w.id);
  if(cached){if(cached.failed)cached.load();return cached.texture;}
  const c=document.createElement('canvas');c.width=c.height=256;
  const ctx=c.getContext('2d');
  ctx.fillStyle=BAUBLE_COLORS[current.items.findIndex(item=>item.id===w.id)%BAUBLE_COLORS.length];ctx.fillRect(0,0,256,256);
  const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;
  const record={texture,failed:false,loading:false,attempts:0,load(){
   if(record.loading)return;
   record.failed=false;record.loading=true;record.attempts++;
   const img=new Image();
   img.onload=()=>{
    const ratio=Math.min(208/img.width,208/img.height);
    ctx.shadowColor='#fffbea';ctx.shadowBlur=4;
    ctx.drawImage(img,(256-img.width*ratio)/2,(256-img.height*ratio)/2,img.width*ratio,img.height*ratio);
    texture.needsUpdate=true;record.loading=false;record.failed=false;
   };
   img.onerror=()=>{
    record.loading=false;record.failed=true;
    // A disconnected local preview must not leave a permanently blank cached ball.
    if(record.attempts<4)setTimeout(()=>{if(active&&record.failed)record.load();},1000*2**record.attempts);
    if(active)$('#seasonalHint').textContent='Картинки загружаются. Если связь прервалась, открой задание ещё раз.';
   };
   const source=`assets/speech/${w.position}/${w.id}.png`;
   img.src=record.attempts===1?source:`${source}?retry=${Date.now()}`;
  }};
  textures.set(w.id,record);record.load();return texture;
 }
 function clearModel(){if(!model)return;scene.remove(model);const geometries=new Set(),materials=new Set();model.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)materials.add(o.material);});geometries.forEach(g=>g.dispose());materials.forEach(m=>{if(!m.userData.sharedSeasonal)m.dispose();});model=null;ornaments.clear();links.clear();}
 function drawModel(){clearModel();if(mode==='tree'){const fir=buildDecoratingFir(scene);firController=fir;model=fir.root;branches=fir.branches;fireplace=null;for(const [id,p] of current.placed)addBauble(id,p);}else{fireplace=buildFireplace(scene);model=fireplace.root;branches=[fireplace.target];fireplace.setCount(current.placed.size);}model.rotation.y=mode==='tree'?rotateTarget:0;}
 function addBauble(id,point){const index=current.items.findIndex(w=>w.id===id),word=current.items[index],ball=buildBauble(model,word,index,textureFor(word));ball.position.set(point.x,point.y,point.z);ball.rotation.y=Math.atan2(point.x,point.z);ornaments.set(id,ball);
  const top=new THREE.Vector3(point.x,point.y+.423,point.z),anchor=new THREE.Vector3(point.ax,point.ay,point.az),thread=new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(anchor,top),1,.009,5,false),new THREE.MeshStandardMaterial({color:'#cda34e',metalness:.6,roughness:.4}));model.add(thread);links.set(id,thread);
 }
 function renderPool(){const shown=current.items.filter(w=>mode!=='tree'||treeFilter==='both'||w.position===treeFilter);pool.innerHTML=shown.map((w,i)=>`<button class="seasonal-piece ${mode==='tree'?'bauble-choice':'log-choice'}" data-seasonal-item="${w.id}" style="--bauble-color:${['#bd2851','#167f70','#317db3','#a15f9e','#bc892e'][i%5]}" aria-label="${mode==='tree'?'Шарик':'Полено'} ${i+1}${current.placed.has(w.id)?', уже на месте':''}" aria-pressed="${selected===w.id}" ${current.placed.has(w.id)?'disabled':''}>${mode==='tree'?'':'<span class="wood-log" aria-hidden="true"></span>'}<span class="seasonal-check" aria-hidden="true">${current.placed.has(w.id)?'✓':''}</span></button>`).join('');
  pool.querySelectorAll('button').forEach(button=>{button.addEventListener('pointerdown',e=>startPiece(e,button));button.addEventListener('click',()=>{if(button.disabled)return;selected=button.dataset.seasonalItem;renderPool();$('#seasonalHint').textContent=mode==='tree'?'Теперь нажми на ветку или перетащи шарик на ёлку.':'Теперь нажми на очаг или перетащи туда полено.';});});
  $('#seasonalCount').textContent=mode==='tree'?`На ёлке: ${current.placed.size} · шариков ${current.items.length}`:`${current.placed.size} / 10`;$('#seasonalProgress').style.width=`${Math.min(100,current.placed.size*10)}%`;canvas.dataset.placed=String(current.placed.size);canvas.dataset.mode=mode;canvas.dataset.rotation=String(rotateTarget);
  $('#seasonalComplete').hidden=!current.complete;$('#seasonalDone').hidden=!current.complete;
 }
 function cleanGesture(){if(ghost){ghost.remove();ghost=null;}gesture=null;canvas.classList.remove('valid-drop');}
 function startPiece(e,button){if(button.disabled||e.button!==0)return;e.preventDefault();selected=button.dataset.seasonalItem;gesture={kind:'piece',id:selected,x:e.clientX,y:e.clientY,moved:false,pointer:e.pointerId,button};button.setPointerCapture(e.pointerId);button.setAttribute('aria-pressed','true');}
 function showGhost(id,x,y){if(!ghost){const original=pool.querySelector(`[data-seasonal-item="${id}"]`);ghost=original.cloneNode(true);ghost.removeAttribute('id');ghost.removeAttribute('data-seasonal-item');ghost.dataset.ballId=id;ghost.classList.add('seasonal-drag-ghost');ghost.disabled=true;ghost.setAttribute('aria-hidden','true');document.body.append(ghost);}ghost.style.left=x+'px';ghost.style.top=y+'px';}
 function cast(x,y,objects=branches){const r=canvas.getBoundingClientRect();if(x<r.left||x>r.right||y<r.top||y>r.bottom)return null;pointer.set((x-r.left)/r.width*2-1,-(y-r.top)/r.height*2+1);scene.updateMatrixWorld(true);ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(objects,true)[0];return (mode==='tree'&&objects===branches?ray.intersectObject(model.userData.pickEnvelope,false)[0]:null)||hit||null;}
 function drop(id,x,y){if(current.placed.has(id))return false;const hit=cast(x,y);if(!hit){$('#seasonalHint').textContent=mode==='tree'?'Перенеси шарик на зелёную ветку.':'Положи полено внутрь очага.';return false;}
  if(mode==='tree'){const anchor=model.worldToLocal(hit.point.clone());if(anchor.y<.85||anchor.y>5.65){$('#seasonalHint').textContent='Выбери ветку чуть ближе к середине ёлки.';return false;}const p=firController.hangingPoint(anchor);if(!current.place(id,p,.53)){$('#seasonalHint').textContent='На этой ветке уже есть шарик. Выбери свободное место.';return false;}addBauble(id,p);
  }else{if(!current.place(id,{x:current.placed.size,y:0,z:0}))return false;fireplace.setCount(current.placed.size);}
  selected=null;onPlace?.();$('#seasonalHint').textContent=mode==='tree'?'Шарик на ветке! Назови картинку вслух.':'Полено в очаге!';renderPool();if(current.complete&&!notified){notified=true;onComplete();$('#seasonalHint').textContent=mode==='tree'?'Ёлка наряжена! Её можно покрутить и рассмотреть.':'Все 10 поленьев на месте — огонь загорелся!';}return true;
 }
 document.addEventListener('pointermove',e=>{if(!active||!gesture||e.pointerId!==gesture.pointer)return;const g=gesture;if(g.kind==='piece'){if(Math.hypot(e.clientX-g.x,e.clientY-g.y)>6)g.moved=true;if(g.moved){showGhost(g.id,e.clientX,e.clientY);canvas.classList.toggle('valid-drop',!!cast(e.clientX,e.clientY));}}else if(g.kind==='rotate'){const dx=e.clientX-g.lastX;g.lastX=e.clientX;if(Math.hypot(e.clientX-g.x,e.clientY-g.y)>5)g.moved=true;if(mode==='tree'&&g.moved)rotateTarget+=dx*.012;}});
 document.addEventListener('pointerup',e=>{if(!active||!gesture||e.pointerId!==gesture.pointer)return;const g=gesture;if(g.kind==='piece'){if(g.moved){drop(g.id,e.clientX,e.clientY);g.button.dataset.ignoreClick='true';setTimeout(()=>delete g.button.dataset.ignoreClick,0);}else{$('#seasonalHint').textContent=mode==='tree'?'Нажми на ветку, чтобы повесить выбранный шарик.':'Нажми на очаг, чтобы положить полено.';}}else if(!g.moved&&selected)drop(selected,e.clientX,e.clientY);cleanGesture();});
 // Suppress the synthetic click following a drag, without changing keyboard clicks.
 pool.addEventListener('click',e=>{const b=e.target.closest('button');if(b?.dataset.ignoreClick){e.stopImmediatePropagation();e.preventDefault();}},true);
 document.addEventListener('pointercancel',()=>{if(active)cleanGesture();});
 canvas.addEventListener('pointerdown',e=>{if(!active||e.button!==0)return;e.preventDefault();canvas.focus();gesture={kind:'rotate',pointer:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,moved:false};canvas.setPointerCapture(e.pointerId);});
 canvas.addEventListener('keydown',e=>{if(mode!=='tree')return;if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();rotateTarget+=e.key==='ArrowLeft'?-.22:.22;}});
 canvas.addEventListener('dblclick',e=>{if(mode!=='tree')return;const hit=cast(e.clientX,e.clientY,[...ornaments.values()]);const id=hit?.object.userData.ornamentId;if(!id)return;current.remove(id);const ball=ornaments.get(id),thread=links.get(id);model.remove(ball,thread);ball.traverse(o=>{o.geometry?.dispose();if(o.material&&!o.material.userData.sharedSeasonal)o.material.dispose();});thread.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});ornaments.delete(id);links.delete(id);selected=id;notified=false;renderPool();$('#seasonalHint').textContent='Шарик снят. Выбери для него другую ветку.';});
 $('#seasonalWordFilters').querySelectorAll('button').forEach(b=>b.onclick=()=>{treeFilter=b.dataset.treeFilter;selected=null;$('#seasonalWordFilters').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));renderPool();pool.scrollTop=0;});
 $('#seasonalTurnLeft').onclick=()=>rotateTarget-=Math.PI/5;$('#seasonalTurnRight').onclick=()=>rotateTarget+=Math.PI/5;
 $('#seasonalReset').onclick=()=>{pool.scrollTop=0;current.clear();selected=null;notified=false;drawModel();renderPool();$('#seasonalHint').textContent=mode==='tree'?'Выбирай шарики и украшай ёлку заново.':'Очаг пуст. Перенеси в него 10 поленьев.';};
 $('#seasonalDone').onclick=closeModal;$('#seasonalBack').onclick=closeModal;
 $('#seasonalMaterial').onclick=()=>{const tip=$('#seasonalMaterialTip'),open=tip.hidden;tip.hidden=!open;$('#seasonalMaterial').setAttribute('aria-expanded',String(open));};
 function loop(){if(!active)return;frame=requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.05),time=clock.elapsedTime;if(mode==='tree')model.rotation.y+=Math.atan2(Math.sin(rotateTarget-model.rotation.y),Math.cos(rotateTarget-model.rotation.y))*(1-Math.exp(-14*dt));else fireplace.update(time);canvas.dataset.rotation=model.rotation.y.toFixed(3);renderer.render(scene,camera);if(mode==='tree')baublePalette?.draw(pool,ghost,time);}
 return {open({kind='tree',position='both',onComplete:complete}){ensureRenderer();mode=kind;onComplete=complete||(()=>{});treeFilter=position;const key=kind+':'+(kind==='tree'?'all':position);if(!sessions.has(key)){const items=kind==='tree'?selectTreeWords(words):Array.from({length:10},(_,i)=>({id:'log-'+i}));sessions.set(key,createSeasonalSession(items,{target:10}));}current=sessions.get(key);selected=null;notified=current.complete;rotateTarget=0;host.dataset.seasonalMode=mode;
   $('#seasonalTitle').textContent=kind==='tree'?'Наряди ёлку':'Разожги очаг';$('#seasonalSubtitle').textContent=kind==='tree'?'Вращай ёлку. Перетаскивай шарики на ветки и называй картинки.':'Перенеси в очаг 10 поленьев — и загорится огонь.';
   $('#seasonalPoolTitle').textContent=kind==='tree'?'Шарики с картинками':'Дрова для очага';$('#seasonalPosition').textContent=kind==='tree'?'Р в начале и середине слова':'10 поленьев';$('#seasonalComplete').textContent=kind==='tree'?'Ёлка наряжена!':'Огонь разгорелся!';$('#seasonalRotate').hidden=kind!=='tree';$('#seasonalRotateHint').hidden=kind!=='tree';$('#seasonalReset').textContent=kind==='tree'?'Снять все шарики':'Начать заново';$('#seasonalHint').textContent='Можно перетащить предмет или выбрать его и нажать слева.';$('#seasonalMaterialTip').hidden=true;$('#seasonalMaterial').setAttribute('aria-expanded','false');$('#seasonalMaterialTip').innerHTML=kind==='tree'?`<strong>Речевой материал</strong><p>${current.items.map(w=>w.name).join(' · ')}</p>`:'<strong>Речевой материал</strong><p>Полено — поленья. Дрова. Огонь. Разжечь огонь.</p>';
   if(kind==='tree'){baublePalette??=createBaublePalette(host,textureFor);baublePalette.setItems(current.items);}else baublePalette?.hide();$('#seasonalWordFilters').hidden=kind!=='tree';$('#seasonalWordFilters').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.treeFilter===treeFilter)));drawModel();active=true;resize();renderPool();pool.scrollTop=0;clock.start();cancelAnimationFrame(frame);loop();},close(){baublePalette?.hide();active=false;cancelAnimationFrame(frame);cleanGesture();selected=null;$('#seasonalMaterialTip').hidden=true;},get active(){return active}};
}
