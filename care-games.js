import {mountCakeGame} from './cake-game.js?v=centered-png-1';
import {mountCleaningGame} from './cleaning-game.js?v=graphics-8';
import * as THREE from './vendor/three.module.js';
import {words} from './speech-data.js?v=cake-kitchen-2';
import {mountFarmGame} from './farm-game.js?v=animal-names-1';
const shuffle=list=>{const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const food=[{id:'grass',name:'Трава',color:'#65a264',shape:'grass'},{id:'hay',name:'Сено',color:'#d2aa4c',shape:'hay'},{id:'carrot',name:'Морковь',color:'#ed8e44',shape:'carrot'},{id:'oats',name:'Овёс',color:'#b88d51',shape:'oats'}];
function foodArt(id){const paths={grass:'<path d="M16 48Q9 21 13 12Q28 25 27 48M28 48Q21 15 34 5Q39 29 35 48M36 48Q40 20 53 16Q52 36 44 48"/>',hay:'<rect x="8" y="16" width="48" height="32" rx="8"/><path d="M20 17v30M44 17v30M9 29h46M9 37h46" fill="none" stroke="#856133" stroke-width="2"/>',carrot:'<path d="M18 20Q35 10 43 26L21 55Q13 59 14 49Z"/><path d="M32 17L29 3M35 17L45 5M35 17L54 13" fill="none" stroke="#4b8c55" stroke-width="5" stroke-linecap="round"/>',oats:'<path d="M32 56V10" fill="none" stroke="#86623e" stroke-width="3"/><ellipse cx="25" cy="16" rx="5" ry="10" transform="rotate(-35 25 16)"/><ellipse cx="39" cy="25" rx="5" ry="10" transform="rotate(35 39 25)"/><ellipse cx="25" cy="35" rx="5" ry="10" transform="rotate(-35 25 35)"/><ellipse cx="39" cy="44" rx="5" ry="10" transform="rotate(35 39 44)"/>'};return `<svg viewBox="0 0 64 64" aria-hidden="true" fill="${food.find(f=>f.id===id).color}">${paths[id]}</svg>`;}
export function initCareGames({closeModal,onPlace}){
 const $=s=>document.querySelector(s),host=$('#careModal'),stage=$('#careStage'),tools=$('#careTools');
 let kind='',position='both',generation=0,timers=new Set(),frame=0,cleanup=()=>{},complete=()=>{},rewarded=false,memoryPairs=6,cleanIndex=0,cleaned=new Set();
 const status=s=>$('#careStatus').textContent=s;
 function later(fn,ms){const g=generation,id=setTimeout(()=>{timers.delete(id);if(g===generation&&!host.hidden)fn();},ms);timers.add(id);}
 function stop(){generation++;timers.forEach(clearTimeout);timers.clear();cancelAnimationFrame(frame);frame=0;cleanup();cleanup=()=>{};}
 function win(message){status(message);if(!rewarded){rewarded=true;complete();}onPlace?.();}
 function reset(){stop();$('#careNext').hidden=true;if(kind==='memory')memory();if(kind==='cleaning')cleaning();if(kind==='farm')farm();if(kind==='cake')cake();}
 function memory(){
  const pool=shuffle(words.filter(w=>position==='both'||w.position===position)).slice(0,memoryPairs),deck=shuffle(pool.flatMap(w=>[w,w]));let open=[],matched=new Set(),locked=false,moves=0;
  $('#carePrompt').textContent='Открой две карточки. Найди одинаковые картинки и назови их.';
  tools.innerHTML=`<div class="care-choice" role="group" aria-label="Количество пар">${[4,6,8].map(n=>`<button data-pairs="${n}" aria-pressed="${memoryPairs===n}">${n} ${n===4?'пары':'пар'}</button>`).join('')}</div><strong id="memoryCount">0 из ${memoryPairs} пар · ходов: 0</strong>`;
  tools.querySelectorAll('[data-pairs]').forEach(b=>b.onclick=()=>{memoryPairs=+b.dataset.pairs;reset();});
  stage.className='care-stage memory-stage';stage.innerHTML=`<div class="memory-grid" style="--memory-columns:4;--memory-rows:${memoryPairs/2}">${deck.map((w,i)=>`<button class="memory-card" data-card="${i}" aria-label="Закрытая карточка ${i+1}" aria-pressed="false"><span class="memory-back">✦</span><span class="memory-face"><img src="assets/speech/${w.position}/${w.id}.png" alt="" draggable="false"></span></button>`).join('')}</div>`;
  status('Все картинки спрятаны. Начинай с любой карточки.');
  stage.onclick=e=>{const b=e.target.closest('[data-card]');if(!b||locked||matched.has(+b.dataset.card)||open.includes(+b.dataset.card))return;const i=+b.dataset.card;b.classList.add('is-open');b.setAttribute('aria-label',deck[i].name);b.setAttribute('aria-pressed','true');open.push(i);if(open.length!==2)return;locked=true;moves++;$('#memoryCount').textContent=`${matched.size/2} из ${memoryPairs} пар · ходов: ${moves}`;
   if(deck[open[0]].id===deck[open[1]].id){open.forEach(i=>{matched.add(i);const card=stage.querySelector(`[data-card="${i}"]`);card.classList.add('is-matched');card.setAttribute('aria-disabled','true');});open=[];locked=false;onPlace?.();$('#memoryCount').textContent=`${matched.size/2} из ${memoryPairs} пар · ходов: ${moves}`;if(matched.size===deck.length)win('Все пары найдены! Можно сыграть ещё раз.');else status('Есть пара! Найди следующую.');}
   else{status('Разные картинки. Запомни, где они лежат.');later(()=>{open.forEach(i=>{const c=stage.querySelector(`[data-card="${i}"]`);c.classList.remove('is-open');c.setAttribute('aria-label',`Закрытая карточка ${i+1}`);c.setAttribute('aria-pressed','false');});open=[];locked=false;status('Попробуй другую пару.');},950);}
  };
  cleanup=()=>{stage.onclick=null;};
 }
 const things=[['crown','Корона',[[31,45],[45,54],[62,44],[55,69],[35,66]]],['shirt','Рубашка',[[37,32],[56,34],[45,50],[34,68],[58,69]]],['robot','Робот',[[38,29],[59,29],[41,48],[58,54],[44,71]]],['racket','Ракетка',[[40,27],[54,33],[43,43],[54,52],[43,70]]],['box','Коробка',[[32,40],[52,37],[65,51],[41,60],[56,72]]],['camera','Камера',[[32,41],[49,39],[62,48],[36,61],[55,65]]]];
 function cleaning(){
  $('#carePrompt').textContent='Поверни предмет и очисти его со всех сторон.';
  const [id,name]=things[cleanIndex];
  tools.innerHTML=`<div class="care-choice cleaning-picker" role="group" aria-label="Выбор вещи">${things.map(([id,n],i)=>`<button data-thing="${i}" aria-pressed="${cleanIndex===i}">${n}${cleaned.has(i)?' ✓':''}</button>`).join('')}</div><strong id="cleanCount"></strong>`;
  tools.querySelectorAll('[data-thing]').forEach(b=>b.onclick=()=>{cleanIndex=+b.dataset.thing;reset();});
  cleanup=mountCleaningGame({stage,id,name,onProgress:percent=>{$('#cleanCount').textContent=`Чистота: ${percent}% · вещей ${cleaned.size} из ${things.length}`;},onComplete:()=>{
   cleaned.add(cleanIndex);$('#careNext').hidden=false;$('#careNext').textContent=cleanIndex===things.length-1?'Первая вещь':'Следующая вещь';
   tools.querySelector(`[data-thing="${cleanIndex}"]`).textContent=name+' ✓';$('#cleanCount').textContent=`Чистота: 100% · вещей ${cleaned.size} из ${things.length}`;
   if(cleaned.size===things.length)win('Все вещи сияют чистотой!');else{status(`${name} — теперь без пятен! Выбери следующую вещь.`);onPlace?.();}
  }});
  $('#careNext').onclick=()=>{cleanIndex=(cleanIndex+1)%things.length;reset();};status('Стирай грязь курсором или нажимай на пятна. Стрелками можно поворачивать вещь.');
 }

 function cake(){cleanup=mountCakeGame({stage,onComplete:win});}
 function farm(){
  $('#carePrompt').textContent='Перетащи угощение к животному. Заходи в разные загоны, чтобы накормить всех!';
  cleanup=mountFarmGame({stage,tools,food,foodArt,status,onComplete:win});
 }
 $('#careBack').onclick=closeModal;$('#careReset').onclick=reset;
 return {open(options={}){kind=options.kind;host.dataset.careKind=kind;position=options.position||'both';complete=options.onComplete||(()=>{});rewarded=false;cleanIndex=0;cleaned=new Set();$('#careTitle').textContent={memory:'Мемори',cleaning:'Мастерская чистоты',farm:'Накорми животных',cake:'Создай свой торт'}[kind];$('#careRoom').textContent={memory:'Музыкальная гостиная · найди пары',cleaning:'Ванная · волшебная уборка',farm:'Экоферма · рядом с конюшней',cake:'Королевская кухня · кондитерская'}[kind];reset();},close:stop};
}
