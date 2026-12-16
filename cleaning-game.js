import {surfaceDecal} from './surface-decal.js?v=1';
import {RoomEnvironment} from './vendor/RoomEnvironment.js';
import * as THREE from './vendor/three.module.js';
import {buildRinkObject} from './rink-objects.js?v=racket-natural-2';
import {addRoyalCrown} from './royal-crown.js?v=carved-1';

export function mountCleaningGame({stage,id,name,onProgress,onComplete}){
 stage.className='care-stage cleaning-stage cleaning-3d';
 stage.innerHTML='<canvas class="cleaning-canvas" aria-label="Объёмный предмет. Стирай пятна курсором или нажимай на них."></canvas><div class="cleaning-spots"></div><div class="cleaning-turn" role="group" aria-label="Повернуть предмет"><button data-clean-turn="-1" aria-label="Повернуть предмет влево">↶</button><span>Поверни и осмотри</span><button data-clean-turn="1" aria-label="Повернуть предмет вправо">↷</button></div><div class="cleaning-shine" hidden>✦ Чисто! ✦</div>';
 const canvas=stage.querySelector('canvas'),overlay=stage.querySelector('.cleaning-spots'),shine=stage.querySelector('.cleaning-shine');
 const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(36,1,.1,30),root=new THREE.Group();scene.add(root);
 scene.add(new THREE.HemisphereLight('#fff8e6','#6b9393',1.5));const key=new THREE.DirectionalLight('#fff1db',2.8);key.position.set(-3,5,5);scene.add(key);const fill=new THREE.DirectionalLight('#b9deee',.9);fill.position.set(4,2,-3);scene.add(fill);
 const studio=new RoomEnvironment(),pmrem=new THREE.PMREMGenerator(renderer),env=pmrem.fromScene(studio,.04);scene.environment=env.texture;scene.environmentIntensity=.5;studio.dispose();pmrem.dispose();
 const model=id==='crown'?addRoyalCrown(root,0,0,0):buildRinkObject(id);if(id!=='crown')root.add(model);
 // The rink keeps cached templates: use private geometry and materials here.
 if(id!=='crown')model.traverse(o=>{if(o.isMesh){o.geometry=o.geometry.clone();o.material=o.material.clone();}});
 let bounds=new THREE.Box3().setFromObject(model),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());
 const factor=3/Math.max(size.x,size.y,size.z);model.scale.multiplyScalar(factor);model.position.copy(center).multiplyScalar(-factor);root.updateMatrixWorld(true);
 camera.position.set(0,.35,6.8);camera.lookAt(0,0,0);
 const ray=new THREE.Raycaster(),pointer=new THREE.Vector2(),spots=[];let disposed=false,frame=0,last=null,finished=false;
 const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d');
 let seed=42;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 const pixels=ctx.createImageData(128,128);
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){const dx=(x-64)/55,dy=(y-64)/55,a=Math.atan2(dy,dx),edge=1+.12*Math.sin(a*5)+.07*Math.cos(a*9),r=Math.hypot(dx,dy)/edge,noise=rand(),alpha=Math.pow(Math.max(0,1-r),.65)*(.85+noise*.15),i=(y*128+x)*4;pixels.data[i]=107+noise*24;pixels.data[i+1]=80+noise*18;pixels.data[i+2]=49+noise*13;pixels.data[i+3]=Math.round(alpha*255);}ctx.putImageData(pixels,0,0);
 const dirtTexture=new THREE.CanvasTexture(c);dirtTexture.colorSpace=THREE.SRGBColorSpace;
 // Project dirt onto real visible surfaces; gaps in the crown and racket stay open.
 const candidates=[];
 for(const side of [1,-1]){
  camera.position.set(0,.35,side*6.8);camera.lookAt(0,0,0);camera.updateMatrixWorld(true);
  for(let y=-.65;y<=.65;y+=.13)for(let x=-.65;x<=.65;x+=.13){ray.setFromCamera(new THREE.Vector2(x,y),camera);const hit=ray.intersectObject(model,true)[0];if(hit){hit.side=side;candidates.push(hit);}}
 }
 camera.position.set(0,.35,6.8);camera.lookAt(0,0,0);camera.updateMatrixWorld(true);
 const sideCounts={1:0,'-1':0};
 for(let i=candidates.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[candidates[i],candidates[j]]=[candidates[j],candidates[i]];}
 for(const hit of candidates){
  if(sideCounts[hit.side]>=12)continue;
  if(spots.some(s=>s.mesh.position.distanceTo(hit.point)<.28))continue;
  const normal=hit.face.normal.clone().transformDirection(hit.object.matrixWorld),material=new THREE.MeshBasicMaterial({map:dirtTexture,transparent:true,opacity:1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,toneMapped:false,side:THREE.DoubleSide});
  const geometry=surfaceDecal(model,hit.point,normal,.50,rand()*Math.PI);if(!geometry.attributes.position.count){geometry.dispose();material.dispose();continue;}const mesh=new THREE.Mesh(geometry,material);mesh.position.copy(hit.point);root.add(mesh);
  const button=document.createElement('button');button.className='cleaning-hit';button.setAttribute('aria-label',`Убрать пятно ${spots.length+1}`);button.dataset.cleanSpot=String(spots.length);overlay.append(button);
  spots.push({mesh,button,normal,amount:1});sideCounts[hit.side]++;if(spots.length>=24)break;
 }
 function progress(){const left=spots.filter(s=>s.amount>0).length;canvas.dataset.remaining=String(left);onProgress(Math.round((1-spots.reduce((sum,s)=>sum+s.amount,0)/spots.length)*100));if(!left&&!finished){finished=true;shine.hidden=false;onComplete();}}
 function rub(index,amount){const s=spots[index];if(!s?.amount)return;s.amount=Math.max(0,s.amount-amount);if(s.amount<.08)s.amount=0;s.mesh.material.opacity=s.amount;s.mesh.visible=!!s.amount;s.button.hidden=!s.amount;progress();}
 overlay.addEventListener('click',e=>{const b=e.target.closest('[data-clean-spot]');if(b)rub(+b.dataset.cleanSpot,1);});
 const move=e=>{const b=e.target.closest('[data-clean-spot]');if(!b){last=null;return;}const distance=last?Math.hypot(e.clientX-last.x,e.clientY-last.y):2;last={x:e.clientX,y:e.clientY};rub(+b.dataset.cleanSpot,Math.min(.3,distance/110));};stage.addEventListener('pointermove',move);
 stage.querySelectorAll('[data-clean-turn]').forEach(b=>b.onclick=()=>{root.rotation.y+=Number(b.dataset.cleanTurn)*Math.PI/8;last=null;});
 function resize(){const r=stage.getBoundingClientRect();renderer.setSize(Math.max(1,r.width),Math.max(1,r.height),false);camera.aspect=r.width/Math.max(1,r.height);camera.position.z=camera.aspect<1?6.8/camera.aspect:6.8;camera.updateProjectionMatrix();}
 const observer=new ResizeObserver(resize);observer.observe(stage);resize();
 const worldPoint=new THREE.Vector3(),worldNormal=new THREE.Vector3(),toCamera=new THREE.Vector3();
 function draw(){if(disposed)return;frame=requestAnimationFrame(draw);root.updateMatrixWorld(true);
  for(const s of spots){s.mesh.getWorldPosition(worldPoint);worldNormal.copy(s.normal).transformDirection(root.matrixWorld);toCamera.copy(camera.position).sub(worldPoint).normalize();const visible=s.amount>0&&worldNormal.dot(toCamera)>.05;
   s.button.hidden=!visible;if(visible){worldPoint.project(camera);s.button.style.left=(worldPoint.x*.5+.5)*stage.clientWidth+'px';s.button.style.top=(-worldPoint.y*.5+.5)*stage.clientHeight+'px';}
  }renderer.render(scene,camera);
 }
 progress();draw();
 return ()=>{disposed=true;cancelAnimationFrame(frame);observer.disconnect();stage.removeEventListener('pointermove',move);const gs=new Set(),ms=new Set();scene.traverse(o=>{if(o.geometry)gs.add(o.geometry);if(o.material)ms.add(o.material);});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());dirtTexture.dispose();env.dispose();renderer.dispose();renderer.forceContextLoss();};
}
