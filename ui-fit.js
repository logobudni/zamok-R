// Fit labels to the painted interior, excluding transparent margins and scrollwork.
export function initUIFit(){
 const selector='.primary,.menu-primary,.menu-secondary,.pill,.speech-go,.speech-home,.map-grid button,.room-task,.interact,.speech-launcher,.position-options button,.speech-tools button,.coin-wallet';
 const originals=new WeakMap(),fitted=new WeakMap(),observed=new WeakSet();let scheduled=false,revision=0;
 function reset(el){if(!originals.has(el))originals.set(el,[el.style.getPropertyValue('font-size'),el.style.getPropertyPriority('font-size')]);const [v,p]=originals.get(el);if(v)el.style.setProperty('font-size',v,p);else el.style.removeProperty('font-size');}
 function fit(button){
  if(!button.getClientRects().length||button.closest('[hidden]'))return;
  const width=button.getBoundingClientRect().width;
  if(button.matches('.speech-launcher')&&width<80)return;
  const key=button.textContent+'|'+Math.round(width*10)+'|'+revision;
  if(fitted.get(button)===key)return;fitted.set(button,key);
  const plain=button.id==='speechNext';
  if(!plain&&!button.matches('.coin-wallet'))button.style.height=(width*341/1024)+'px';
  button.style.setProperty('--plaque-width',width+'px');button.dataset.plaqueFit='true';
  const walker=document.createTreeWalker(button,NodeFilter.SHOW_TEXT),nodes=[];
  while(walker.nextNode()){const n=walker.currentNode;if(n.textContent.trim()&&!n.parentElement.closest('kbd,[aria-hidden="true"]')&&n.parentElement.getClientRects().length&&getComputedStyle(n.parentElement).display!=='none')nodes.push(n);}
  const parents=[...new Set([button,...nodes.map(n=>n.parentElement)])];parents.forEach(reset);
  const sizes=parents.map(el=>parseFloat(getComputedStyle(el).fontSize));
  const bounds=()=>{const r=button.getBoundingClientRect(),c=getComputedStyle(button);return {left:r.left+parseFloat(c.paddingLeft),right:r.right-parseFloat(c.paddingRight),top:r.top+parseFloat(c.paddingTop),bottom:r.bottom-parseFloat(c.paddingBottom)};};
  const fits=()=>{const s=bounds();return nodes.every(n=>{const range=document.createRange();range.selectNodeContents(n);return [...range.getClientRects()].every(r=>!r.width||(r.left>=s.left-.5&&r.right<=s.right+.5&&r.top>=s.top-.5&&r.bottom<=s.bottom+.5));});};
  for(let step=0;step<=24;step++){
   if(step){const scale=1-step*.025;parents.forEach((el,i)=>el.style.setProperty('font-size',sizes[i]*scale+'px','important'));}
   if(fits()){button.dataset.textFit='ok';return;}
  }
  button.dataset.textFit='check';
 }
 function schedule(){if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;document.querySelectorAll(selector).forEach(el=>{if(!observed.has(el)){observer.observe(el);observed.add(el);}fit(el);});});}
 const observer=new ResizeObserver(schedule);
 new MutationObserver(records=>{if(records.some(r=>r.type==='attributes'||r.type==='characterData'||r.addedNodes.length))schedule();}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden','class']});
 document.fonts.ready.then(()=>{revision++;schedule();});document.fonts.addEventListener('loadingdone',()=>{revision++;schedule();});addEventListener('resize',()=>{revision++;schedule();});schedule();
}
