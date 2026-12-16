// Fit picture groups to the actual stage, rather than a fixed desktop pixel size.
export function pictureGrid(count,width,height,gap=12){
 let best={columns:1,rows:Math.max(1,count),size:0};
 for(let columns=1;columns<=count;columns++){const rows=Math.ceil(count/columns),size=Math.min((width-gap*(columns-1))/columns,(height-gap*(rows-1))/rows);if(size>best.size)best={columns,rows,size};}
 return best;
}
export function initActivitySpace(){
 const board=document.querySelector('#speechBoard');if(!board)return;let frame=0;
 function fit(){frame=0;for(const groups of board.querySelectorAll('.syllable-groups'))groups.style.setProperty('--group-count',groups.children.length);for(const group of board.querySelectorAll('.transform-picture,.count-pictures,.chain-cards,.chain-slots,.chain-pool,.sort-pool,.sorted-pictures')){group.classList.add('fit-pictures');const n=group.children.length,r=group.getBoundingClientRect();if(!n||r.width<1||r.height<1)continue;const gap=parseFloat(getComputedStyle(group).gap)||12,{columns,rows,size}=pictureGrid(n,r.width,r.height,gap);group.style.setProperty('--fit-cols',columns);group.style.setProperty('--fit-rows',rows);group.style.setProperty('--fit-cell',Math.floor(size)+'px');}}
 const schedule=()=>{if(!frame)frame=requestAnimationFrame(fit);};new ResizeObserver(schedule).observe(board);
 new MutationObserver(changes=>{if(changes.some(c=>c.type==='childList'||c.attributeName==='class'&&!c.target.classList.contains('fit-pictures')))schedule();}).observe(board,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
 schedule();
}
