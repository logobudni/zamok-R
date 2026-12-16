import {buildGardenFlowers} from './garden-flowers.js?v=1';
import {activities} from './speech-data.js?v=cake-kitchen-2';
import * as THREE from './vendor/three.module.js';
const themes={
 winter:{name:'Зима',icon:'❄',sky:'#bad9e7',ground:'#f0f7fc',leaf:'#286256',roof:'#163e70',sun:'#fff0d6',accent:'#55a9bb',description:'Снежные ели и мягкий снег'},
 spring:{name:'Весна',icon:'✿',sky:'#d5eef0',ground:'#a9c77e',leaf:'#75ad69',roof:'#638a91',sun:'#fff4df',accent:'#d87ea7',description:'Нежная зелень и цветущий сад'},
 summer:{name:'Лето',icon:'☀',sky:'#92d8ee',ground:'#79ad58',leaf:'#36834b',roof:'#417f80',sun:'#fff1bf',accent:'#e5af39',description:'Солнечный двор и цветочные луга'},
 autumn:{name:'Осень',icon:'❧',sky:'#e8d8c0',ground:'#b6a067',leaf:'#c77b36',roof:'#8e513b',sun:'#ffd4a2',accent:'#bf6c35',description:'Золотая листва и тёплый свет'}
};
export function initWorldSeasons({scene,world,woodland,snow,sun,skylight,renderer,winterProps=[]}){
 const entries=[],white=new Set(['f0f7fc','e7f2f7']),green=new Set(['184e42','286256','254f5d','608e98','087d65','247747']);
 scene.traverse(o=>{
  if(!o.isMesh||Array.isArray(o.material)||!o.material?.color)return;
  const hex=o.material.color.getHexString();
  if(!o.userData.seasonRole&&!white.has(hex)&&!green.has(hex)&&hex!=='163e70')return;
  let forest=false;for(let p=o;p;p=p.parent)if(p===woodland)forest=true;
  const original=o.material;o.material=original.clone();
  entries.push({o,original,material:o.material,hex,forest,role:o.userData.seasonRole});
 });
 const accents=new THREE.Group();accents.name='Seasonal flowers and fallen leaves';world.add(accents);
 const petal=new THREE.SphereGeometry(1,6,4),stem=new THREE.CylinderGeometry(.018,.018,.35,4);
 const beds=[];let seed=98;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 // Four planted beds sit well away from the courtyard's cross-shaped paths.
 const patches=[[-10,6],[-10,23],[10,23],[-22,20]];
 for(const [x,z] of patches){
  const border=new THREE.Mesh(new THREE.CylinderGeometry(2.1,2.2,.12,32),new THREE.MeshStandardMaterial({color:'#8a795c',roughness:1}));border.position.set(x,.22,z);accents.add(border);
  const turf=new THREE.Mesh(new THREE.CylinderGeometry(1.98,1.98,.08,32),new THREE.MeshStandardMaterial({color:'#658d43',roughness:1}));turf.position.set(x,.30,z);accents.add(turf);
 }
 const gardenFlowers=buildGardenFlowers(accents,patches);
 const autumnLeaves=['#d7ad38','#bb5939','#a8a04a','#cd793a','#7f9250','#9c5035','#e3c060'];
 const instanceMatrix=new THREE.Matrix4(),point=new THREE.Vector3();
 function leafColor(id,key){return id==='autumn'?autumnLeaves[Math.abs(Math.floor(key))%autumnLeaves.length]:themes[id].leaf;}
 let current='winter';
 const chooser=document.createElement('fieldset');chooser.className='season-chooser';chooser.innerHTML='<legend>Выбери время года</legend>'+Object.entries(themes).map(([id,t])=>`<button type="button" data-world-season="${id}" aria-pressed="false"><span aria-hidden="true">${t.icon}</span>${t.name}</button>`).join('')+'<p class="season-description" aria-live="polite"></p>';
 document.querySelector('.menu-actions').before(chooser);
 function apply(id){
  if(!themes[id])id='winter';current=id;const t=themes[id];document.body.dataset.season=id;
  try{localStorage.setItem('crown-world-season',id);}catch{}
  for(const e of entries){
   let color='#'+e.hex;
   if(id!=='winter'){
    if(e.role==='evergreen')color='#'+e.hex;
    else if(e.role==='ground')color=t.ground;
    else if(e.role==='path')color=id==='autumn'?'#ad9270':'#b9b29a';
    else if(e.role==='foliage')color=leafColor(id,e.o.userData.treeKey||0);
    else if(white.has(e.hex))color=e.forest?(e.o.geometry.type==='ConeGeometry'?t.leaf:t.ground):(e.o.scale.x>50?t.ground:(e.o.geometry.type==='ConeGeometry'?t.roof:'#e8d2a8'));
    else if(green.has(e.hex))color=t.leaf;
    else color=t.roof;
   }
   if(e.role==='winterDecor'||e.role==='snowCap')e.o.visible=id==='winter';
   e.material.color.set(color);
   if(e.forest&&e.o.isInstancedMesh){
    // Per-tree colours keep neighbouring crowns distinct even in one draw call.
    e.material.color.set('#ffffff');
    for(let i=0;i<e.o.count;i++){
     e.o.getMatrixAt(i,instanceMatrix);point.setFromMatrixPosition(instanceMatrix);
     const foliage=e.o.geometry.type==='ConeGeometry'||green.has(e.hex)||point.y>1;
     const key=e.o.userData.treeKeys?.[i]??(Math.floor(point.x/4)*37+Math.floor(point.z/4)*13);
     const tint=id==='winter'||e.role==='evergreen'?'#'+e.hex:foliage?leafColor(id,key):t.ground;
     e.o.setColorAt(i,new THREE.Color(tint));
    }
    e.o.instanceColor.needsUpdate=true;e.material.needsUpdate=true;
   }
  }
  scene.background.set(t.sky);scene.fog.color.set(t.sky);sun.color.set(t.sun);skylight.color.set(id==='autumn'?'#ffebd4':'#e4f4ff');
  winterProps.forEach(o=>o.visible=id==='winter');accents.visible=id!=='winter';gardenFlowers.setSeason(id);
  chooser.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.worldSeason===id)));
  chooser.querySelector('p').textContent=t.description;
  document.querySelector('.menu-eyebrow').textContent=`${t.name.toUpperCase()} В ЗАМКЕ · ЗАДАНИЯ НА ЗВУК Р`;
  const rink=activities.find(a=>a.id==='rink');if(rink){rink.name=id==='winter'?'Большой каток':'Роллердром';rink.description=id==='winter'?'Катайся по льду, собирай картинки и называй слова.':'Катайся на роликах, собирай картинки и называй слова.';}
  document.dispatchEvent(new CustomEvent('worldseasonchange',{detail:id}));
  renderer.shadowMap.needsUpdate=true;
 }
 chooser.addEventListener('click',e=>{const b=e.target.closest('[data-world-season]');if(b)apply(b.dataset.worldSeason);});
 let saved='winter';try{saved=localStorage.getItem('crown-world-season')||saved;}catch{}apply(saved);
 return {get winter(){return current==='winter';}};
}
