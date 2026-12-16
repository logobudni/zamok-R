import {icon} from './ui-art.js';
// Picture-only games. Pointer dragging also supports touch; tap then tap is an accessible alternative.
export function dobbleCards(pool,index,count=4){const ordered=pool.map((_,j)=>pool[(j+index*5)%pool.length]);const a=ordered[0],others=ordered.slice(1);const cards=[[a,...others.slice(0,count-1)],[...others.slice(count-1,2*count-2),a]];return cards.map((card,k)=>{const shift=(index+k*2)%card.length;return [...card.slice(shift),...card.slice(0,shift)]});}
function shuffled(items,random=Math.random){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a;}
export function sudokuSolutions(values,limit=2){
 const board=[...values];let total=0;
 function visit(){let cell=-1,options=null;for(let i=0;i<16;i++){if(board[i]!==null)continue;const row=i>>2,col=i%4,used=new Set();for(let j=0;j<16;j++)if((j>>2)===row||j%4===col||(Math.floor(j/8)===Math.floor(row/2)&&Math.floor(j%4/2)===Math.floor(col/2)))used.add(board[j]);const next=[0,1,2,3].filter(n=>!used.has(n));if(!next.length)return;if(!options||next.length<options.length){cell=i;options=next;}}
 if(cell<0){total++;return}for(const n of options){board[cell]=n;visit();if(total>=limit)break}board[cell]=null;
 }visit();return total;
}
export function sudokuPuzzle(index=0,random=Math.random){
 const order=()=>shuffled([0,1],random).flatMap(b=>shuffled([0,1],random).map(n=>b*2+n)),rows=order(),cols=order(),digits=shuffled([0,1,2,3],random),transpose=random()<.5;
 const base=[0,1,2,3,2,3,0,1,1,0,3,2,3,2,1,0];
 const solution=Array.from({length:16},(_,i)=>{const r=rows[i>>2],c=cols[i%4];return digits[base[transpose?c*4+r:r*4+c]];});
 const holes=[],visible=[...solution],target=7+Math.floor(random()*3);
 for(const cell of shuffled(Array.from({length:16},(_,i)=>i),random)){
  const value=visible[cell];visible[cell]=null;
  if(new Set(visible.filter(n=>n!==null)).size===4&&sudokuSolutions(visible)===1)holes.push(cell);else visible[cell]=value;
  if(holes.length===target)break;
 }
 return {solution,holes};
}
export function sudokuRound(round,pool){if(!round.sudoku)round.sudoku={...sudokuPuzzle(),symbols:shuffled(pool).slice(0,4)};return round.sudoku;}

function dragPictures(board,drop){let selected=null,ghost=null,start=null,source=null;const clear=()=>{ghost?.remove();ghost=null;board.querySelectorAll('.is-picked').forEach(e=>e.classList.remove('is-picked'));selected=null;source=null;start=null};
 board.onpointerdown=e=>{const b=e.target.closest('[data-piece]');if(!b||b.disabled)return;clear();selected=b.dataset.piece;source=b;start={x:e.clientX,y:e.clientY};b.classList.add('is-picked');b.setPointerCapture(e.pointerId)};
 board.onpointercancel=clear;board.onpointermove=e=>{if(!start||!source)return;const scroll=board.closest('.modal-scroll');if(scroll){const r=scroll.getBoundingClientRect();if(e.clientY>r.bottom-35)scroll.scrollTop+=14;else if(e.clientY<r.top+35)scroll.scrollTop-=14;}if(!ghost&&Math.hypot(e.clientX-start.x,e.clientY-start.y)>7){ghost=source.cloneNode(true);ghost.className='picture-drag-ghost'+(source.classList.contains('multiple-pictures')?' multiple-pictures':'');ghost.removeAttribute('id');document.body.append(ghost)}if(ghost){ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px'}};
 board.onpointerup=e=>{if(!selected)return;const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-drop]');if(target){const value=selected;clear();drop(value,target)}else if(ghost)clear();else start=null};
 board.onclick=e=>{const target=e.target.closest('[data-drop]');if(target&&selected){const value=selected;clear();drop(value,target)}};
 board.onkeydown=e=>{if(e.key==='Escape')clear();if(e.key!=='Enter'&&e.key!==' ')return;const piece=e.target.closest('[data-piece]'),target=e.target.closest('[data-drop]');if(piece){e.preventDefault();clear();selected=piece.dataset.piece;piece.classList.add('is-picked')}else if(target&&selected){e.preventDefault();const value=selected;clear();drop(value,target)}};
}
const piece=(w,picture)=>`<button class="puzzle-piece" data-piece="${w.id}" aria-label="Взять картинку">${picture(w.id)}</button>`;
export function ticLayouts(pool){
 const begin=pool.filter(w=>w.position==='begin'),middle=pool.filter(w=>w.position==='middle');
 const ordered=begin.length&&middle.length?Array.from({length:Math.max(begin.length,middle.length)},(_,i)=>[begin[i],middle[i]]).flat().filter(Boolean):pool;
 return Array.from({length:3},(_,k)=>Array.from({length:9},(_,i)=>ordered[(k*8+i)%ordered.length]));
}
export function puzzleWords(mode,rounds,index,pool,count=4,layout=index%3){
 if(mode==='dobble')return [...new Map(dobbleCards(pool,index,count).flat().map(w=>[w.id,w])).values()];
 if(mode==='tictactoe')return ticLayouts(pool)[layout];
 if(mode==='syllables'||mode==='mine')return rounds[index].words;
 if(mode==='battle')return Array.from({length:10},(_,i)=>pool[(index*3+i)%pool.length]);
 return sudokuRound(rounds[index],pool).symbols;
}
export function dobblePosition(i,count){if(count===7&&i===6)return {x:50,y:50};const ringCount=count===7?6:count,angle=-Math.PI/2+i*Math.PI*2/ringCount;return {x:50+Math.cos(angle)*29,y:50+Math.sin(angle)*29};}
export function ticMark(state,id=0){if(!state)return '';const ring=state===2;return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="tic-enamel-${id}" x2=".8" y2="1"><stop stop-color="${ring?'#46c9b2':'#f37b88'}"/><stop offset=".5" stop-color="${ring?'#118772':'#b51c4b'}"/><stop offset="1" stop-color="${ring?'#074c48':'#701736'}"/></linearGradient></defs>${ring?`<circle cx="50" cy="50" r="29" fill="none" stroke="#896027" stroke-width="19"/><circle cx="50" cy="49" r="29" fill="none" stroke="#f1cd77" stroke-width="16"/><circle cx="50" cy="49" r="29" fill="none" stroke="url(#tic-enamel-${id})" stroke-width="10"/><path d="M29 34A28 28 0 0 1 61 24" fill="none" stroke="#fff6c9" stroke-width="2" stroke-linecap="round"/>`:`<path d="M27 27L73 73M73 27L27 73" fill="none" stroke="#896027" stroke-width="21" stroke-linecap="round"/><path d="M27 26L73 72M73 26L27 72" fill="none" stroke="#f1cd77" stroke-width="17" stroke-linecap="round"/><path d="M27 26L73 72M73 26L27 72" fill="none" stroke="url(#tic-enamel-${id})" stroke-width="11" stroke-linecap="round"/><path d="M28 24L43 39M72 24L57 39" stroke="#ffe0d1" stroke-width="2" stroke-linecap="round"/>`}</svg>`;}
export function mountPuzzle(board,mode,{rounds,index,pool,picture,done,hint,count=4,onCount,onTreasure,layout=index%3,onLayout}){
 board.onpointerdown=board.onpointermove=board.onpointerup=board.onclick=board.onkeydown=null;
 if(mode==='tictactoe'){
 board.innerHTML=`<div class="memory-settings" role="group" aria-label="Раскладка крестиков-ноликов">${[0,1,2].map(n=>`<button data-layout="${n}" aria-pressed="${layout===n}">Раскладка ${n+1}</button>`).join('')}</div><div class="tic-grid" role="group" aria-label="Крестики-нолики 3 на 3">${puzzleWords(mode,rounds,index,pool,count,layout).map((w,i)=>`<button data-tic="0" aria-label="Клетка ${i+1}: пусто">${picture(w.id)}<span class="tic-mark" aria-hidden="true"></span></button>`).join('')}</div>`;
 board.querySelectorAll('[data-layout]').forEach(b=>b.onclick=()=>onLayout?.(+b.dataset.layout));
 board.querySelectorAll('[data-tic]').forEach((b,i)=>b.onclick=()=>{const n=(+b.dataset.tic+1)%3;b.dataset.tic=String(n);b.querySelector('.tic-mark').innerHTML=ticMark(n,i);b.setAttribute('aria-label',`Клетка ${i+1}: ${['пусто','крестик','нолик'][n]}`);done()});return;
 }
 if(mode==='battle'){
 const labels=puzzleWords(mode,rounds,index,pool),treasures=new Set([1,7,13,19,20].map(n=>(n+index*3)%25));let found=0;
 board.innerHTML=`<p class="battle-score" role="status">Монеты: <span>0</span> из 5</p><div class="battle-grid"><div></div>${labels.slice(0,5).map(w=>`<div class="battle-label">${picture(w.id)}</div>`).join('')}${Array.from({length:5},(_,row)=>`<div class="battle-label">${picture(labels[row+5].id)}</div>${Array.from({length:5},(_,col)=>`<button data-sea="${row*5+col}" aria-label="Открыть клетку: строка ${row+1}, столбец ${col+1}"></button>`).join('')}`).join('')}</div>`;
 board.querySelectorAll('[data-sea]').forEach(b=>b.onclick=()=>{if(b.disabled)return;b.disabled=true;const treasure=treasures.has(+b.dataset.sea);b.classList.add(treasure?'sea-treasure':'sea-water');b.innerHTML=treasure?icon('coin','battle-coin'):'';b.setAttribute('aria-label',treasure?'Монетка найдена':'Пустая клетка');if(treasure){onTreasure?.(+b.dataset.sea);board.querySelector('.battle-score span').textContent=String(++found);if(found===5){board.querySelectorAll('[data-sea]').forEach(x=>x.disabled=true);done()}}});return;
 }
 if(mode==='dobble'){
 const cards=dobbleCards(pool,index,count),common=cards[0].find(w=>cards[1].some(v=>v.id===w.id)).id;
 board.innerHTML=`<div class="memory-settings" role="group" aria-label="Картинок на карточке">${[4,5,6,7].map(n=>`<button data-dobble="${n}" aria-pressed="${count===n}">${n}</button>`).join('')}</div><div class="dobble-cards" data-count="${count}">${cards.map((card,k)=>`<div class="dobble-card" aria-label="Карточка ${k+1}">${card.map((w,i)=>{const pos=dobblePosition(i,count);return `<button style="left:${pos.x}%;top:${pos.y}%" data-match="${w.id}" aria-label="Выбрать картинку">${picture(w.id)}</button>`}).join('')}</div>`).join('')}</div>`;
 board.querySelectorAll('[data-dobble]').forEach(b=>b.onclick=()=>onCount?.(+b.dataset.dobble));
 board.querySelectorAll('[data-match]').forEach(b=>b.onclick=()=>{if(b.dataset.match!==common){hint('Попробуй ещё: найди один и тот же предмет.');return}board.querySelectorAll('[data-match]').forEach(x=>{x.disabled=true;if(x.dataset.match===common)x.classList.add('matched')});done()});return;
 }
 if(mode==='syllables'||mode==='mine'){
 const words=rounds[index].words,ownerMode=mode==='mine',groups=ownerMode?['мой','моя','моё','мои']:[...new Set(words.map(w=>w.syllables))].sort((a,b)=>a-b);let placed=0;
 const title=n=>ownerMode?n:`${n} ${n===1?'слог':n<5?'слога':'слогов'}`;
 board.innerHTML=`<div class="sort-pool">${words.map(w=>`<button class="puzzle-piece ${w.copies>1?'multiple-pictures':''}" data-piece="${w.id}" aria-label="Взять картинку">${Array.from({length:w.copies||1},()=>picture(w.pictureId||w.id)).join('')}</button>`).join('')}</div><div class="syllable-groups ${ownerMode?'owner-groups':''}">${groups.map(n=>`<section class="syllable-group" data-drop="${n}" tabindex="0" role="button" aria-label="Группа: ${title(n)}"><h3>${title(n)}</h3><div class="sorted-pictures"></div></section>`).join('')}</div>`;
 dragPictures(board,(id,target)=>{const w=words.find(w=>w.id===id);if(!w||board.querySelector(`[data-piece="${id}"]`)?.disabled)return;const expected=ownerMode?w.owner:String(w.syllables);if(expected!==target.dataset.drop){hint(ownerMode?'Произнеси сочетание и попробуй другую группу.':'Произнеси слово по слогам и попробуй другую группу.');return}hint('');const b=board.querySelector(`[data-piece="${id}"]`);b.disabled=true;target.querySelector('.sorted-pictures').append(b);if(++placed===words.length)done()});return;
 }
 const {solution,holes,symbols}=sudokuRound(rounds[index],pool);let filled=0;const values=solution.map((n,i)=>holes.includes(i)?null:n);
 board.innerHTML=`<div class="picture-sudoku" role="group" aria-label="Судоку 4 на 4">${solution.map((n,i)=>holes.includes(i)?`<button class="sudoku-cell empty" data-drop="${i}" aria-label="Пустая клетка: строка ${Math.floor(i/4)+1}, столбец ${i%4+1}"></button>`:`<div class="sudoku-cell given">${picture(symbols[n].id)}</div>`).join('')}</div><div class="sudoku-pool">${symbols.map(w=>piece(w,picture)).join('')}</div>`;
 dragPictures(board,(id,target)=>{const cell=+target.dataset.drop;if(values[cell]!==null)return;const n=symbols.findIndex(w=>w.id===id);const row=Math.floor(cell/4),col=cell%4;const conflict=values.some((v,i)=>v===n&&(Math.floor(i/4)===row||i%4===col||(Math.floor(i/8)===Math.floor(row/2)&&Math.floor((i%4)/2)===Math.floor(col/2))));if(n<0||conflict||n!==solution[cell]){hint('Посмотри на строку, столбец и маленький квадрат. Попробуй другую картинку.');return}values[cell]=n;target.innerHTML=picture(id);target.classList.remove('empty');target.disabled=true;hint('');if(++filled===holes.length)done()});
}
