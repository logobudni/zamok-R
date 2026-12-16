import {words} from './speech-data.js?v=care-world-1';
import {differenceScenes,differenceDeck} from './difference-scenes.js?v=new-stories-1';
export function differenceRound(position,index){
 const deck=differenceDeck(position),id=deck[((index%deck.length)+deck.length)%deck.length],scene=differenceScenes[id];
 const changes=scene.changes||scene.regions.map((_,i)=>i),material=scene.material||[...new Set(scene.regions.map(r=>r.word))].map(id=>words.find(w=>w.id===id)).filter(Boolean);
 return {...scene,id,position,changes,items:material.filter(w=>position==='both'||w.position===position),background:`assets/differences/${id}-scene.png`,alternate:`assets/differences/${id}-changes.png`};
}
export function initDifferenceGame({closeModal}){
 const $=s=>document.querySelector(s),host=$('#differenceModal');let position='both',index=0,found=new Set(),solved=new Set(),round,onComplete=()=>{};
 const rectStyle=r=>`left:${r[0]*100}%;top:${r[1]*100}%;width:${r[2]*100}%;height:${r[3]*100}%`;
 function render(){
  const deck=differenceDeck(position);round=differenceRound(position,index);found=new Set();host.dataset.card=round.id;host.dataset.cardCount=String(deck.length);host.dataset.solvedCards=String(solved.size);
  $('#differenceScene').innerHTML=deck.map(id=>`<option value="${id}">${differenceScenes[id].title}</option>`).join('');$('#differenceScene').value=round.id;
  $('#differenceStep').textContent=`Карточка ${index+1} из ${deck.length}`;$('#differenceCount').textContent='Отличия: 0 из 5';$('#differenceNext').hidden=true;$('#differenceFinish').hidden=true;$('#differenceBoards').hidden=false;
  $('#differenceNext').textContent=solved.size===deck.length?'Завершить':'Следующая картинка';$('#differenceHint').textContent='Найди пять отличий и расскажи, что изменилось.';
  $('#differenceBoards').innerHTML=[0,1].map(side=>`<div class="difference-picture whole-scene" aria-label="${side?'Вторая':'Первая'} картина"><img class="difference-background" src="${round.background}" alt="${round.title}">${side?round.changes.map(n=>{const r=round.regions[n].box;return `<div class="difference-patch" style="${rectStyle(r)}"><img src="${round.alternate}" alt="" style="width:${100/r[2]}%;height:${100/r[3]}%;left:${-r[0]/r[2]*100}%;top:${-r[1]/r[3]*100}%"></div>`;}).join(''):''}${round.regions.map((r,n)=>`<button data-difference="${n}" style="${rectStyle(r.box)}" aria-label="Проверить деталь ${n+1}"></button>`).join('')}</div>`).join('');
  $('#differenceMaterialText').textContent=round.items.map(w=>w.name).join(' · ');$('#differencePositions').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.differencePosition===position)));
 }
 $('#differenceBoards').onclick=e=>{const b=e.target.closest('[data-difference]');if(!b)return;const n=+b.dataset.difference;if(!round.changes.includes(n)){$('#differenceHint').textContent='Здесь всё одинаково. Посмотри на другие детали.';return;}if(found.has(n))return;found.add(n);$('#differenceHint').textContent='Нашли! Расскажи, что изменилось.';host.querySelectorAll(`[data-difference="${n}"]`).forEach(x=>{x.classList.add('difference-found');x.disabled=true;});$('#differenceCount').textContent=`Отличия: ${found.size} из 5`;$('#differenceNext').hidden=found.size<5;if(found.size===5){solved.add(round.id);host.dataset.solvedCards=String(solved.size);$('#differenceNext').textContent=solved.size===differenceDeck(position).length?'Завершить':'Следующая картинка';}};
 $('#differenceNext').onclick=()=>{const deck=differenceDeck(position);if(solved.size===deck.length){$('#differenceBoards').hidden=true;$('#differenceNext').hidden=true;$('#differenceFinish').hidden=false;onComplete();}else{for(let offset=1;offset<=deck.length;offset++){const next=(index+offset)%deck.length;if(!solved.has(deck[next])){index=next;break;}}render();}};
 $('#differenceScene').onchange=e=>{index=differenceDeck(position).indexOf(e.target.value);render();};
 $('#differencePositions').onclick=e=>{const b=e.target.closest('[data-difference-position]');if(!b)return;position=b.dataset.differencePosition;index=0;solved.clear();render();};
 $('#differenceAgain').onclick=()=>{index=0;solved.clear();render();};$('#differenceBack').onclick=closeModal;$('#differenceDone').onclick=closeModal;
 return {open({position:p='both',onComplete:complete}={}){position=p;index=0;solved.clear();onComplete=complete||(()=>{});render();},close(){}};
}
