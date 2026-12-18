import {createColoringRegions,coloringRegionAt,renderColoring} from './coloring-fill.js?v=closed-regions-1';
const scenes=[['robot','Робот и ракета','Робот, ракета, розы.'],['unicorn','Новогодний единорог','Корона, кукуруза, единорог.'],['animals-v2','Праздник в саду','Рысь, корова, сорока, гора, корона.'],['ocean','Подводный мир','Черепаха, краб, кораллы, ракушка, рыбы.'],['farm','На ферме','Трактор, фермер, морковь, забор.'],['bakery','Кондитерская','Повар, торт, крем, круассаны, ягоды.']];
const colors=[['Красный','#e45058'],['Оранжевый','#f29c38'],['Жёлтый','#f5d652'],['Зелёный','#54a878'],['Голубой','#70c6e8'],['Синий','#476caf'],['Фиолетовый','#9c79c3'],['Розовый','#eba2be'],['Коричневый','#996c4e'],['Серый','#9aa8ad'],['Белый','#ffffff'],['Чёрный','#29333b']];
export function initColoringGame({closeModal}){
 const $=s=>document.querySelector(s),canvas=$('#coloringCanvas'),ctx=canvas.getContext('2d',{willReadFrequently:true}),drafts=new Map(),painted=new Set();
 let current=0,selected=0,original,regions,output,regionColors=new Map(),history=[],ready=false,serial=0,complete=()=>{},cursor=[.5,.5],active=false;
 $('#coloringPalette').innerHTML=colors.map(([name,color],i)=>`<button data-paint-color="${i}" style="--swatch:${color}" aria-label="${name}" aria-pressed="${i===0}"></button>`).join('');
 $('#coloringScenes').innerHTML=scenes.map(([id,name],i)=>`<button data-coloring-scene="${i}" title="${name}" aria-label="${name}" aria-pressed="${i===0}"><img src="assets/coloring/${id}.png" alt=""></button>`).join('');
 function status(s){$('#coloringHint').textContent=s;}
 function controls(){$('#coloringUndo').disabled=!ready||!history.length;$('#coloringSave').disabled=!ready;$('#coloringReset').disabled=!ready;}
 function keep(){if(ready)drafts.set(current,new Map(regionColors));}
 function remember(){history.push(new Map(regionColors));if(history.length>40)history.shift();}
 function render(){renderColoring(original.data,regions,regionColors,output.data);ctx.putImageData(output,0,0);keep();controls();}
 function choose(n){
  keep();current=n;ready=false;history=[];controls();const version=++serial,image=new Image();status('Загружаем раскраску…');$('#coloringMaterialText').textContent=scenes[n][2];$('#coloringCursor').hidden=true;
  $('#coloringScenes').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.coloringScene===n)));
  image.onload=()=>{
   if(version!==serial||!active)return;
   canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
   ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0);
   original=ctx.getImageData(0,0,canvas.width,canvas.height);
   regions=createColoringRegions(original.data,canvas.width,canvas.height,{gapRadius:Math.max(2,Math.round(canvas.width/400))});
   regionColors=new Map(drafts.get(n)||[]);output=ctx.createImageData(canvas.width,canvas.height);ready=true;render();
   status('Выбери цвет и нажми внутри контура.');canvas.setAttribute('aria-label',scenes[n][1]+'. Стрелки — переместить указатель, Enter — залить.');
  };
  image.onerror=()=>{if(version===serial&&active)status('Не удалось загрузить рисунок. Выбери его ещё раз.');};image.src=`assets/coloring/${scenes[n][0]}.png`;
 }
 function fill(x,y){
  if(!ready)return;const id=coloringRegionAt(regions,x,y),hex=colors[selected][1],rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),previous=regionColors.get(id)||[255,255,255];
  if(!id||rgb.every((v,i)=>v===previous[i])){status('Нажми внутри области или выбери другой цвет.');return;}
  remember();regionColors.set(id,rgb);render();painted.add(current);status('Готово! Можно выбрать другой цвет.');if(painted.size===scenes.length)complete();
 }
 canvas.onclick=e=>{const r=canvas.getBoundingClientRect();fill((e.clientX-r.left)/r.width*canvas.width,(e.clientY-r.top)/r.height*canvas.height);};
 canvas.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' '].includes(e.key))return;e.preventDefault();const step=e.shiftKey?.01:.04;if(e.key==='ArrowLeft')cursor[0]-=step;if(e.key==='ArrowRight')cursor[0]+=step;if(e.key==='ArrowUp')cursor[1]-=step;if(e.key==='ArrowDown')cursor[1]+=step;cursor=cursor.map(n=>Math.max(0,Math.min(.999,n)));const indicator=$('#coloringCursor');indicator.hidden=false;indicator.style.left=cursor[0]*100+'%';indicator.style.top=cursor[1]*100+'%';if(e.key==='Enter'||e.key===' ')fill(cursor[0]*canvas.width,cursor[1]*canvas.height);};canvas.onblur=()=>$('#coloringCursor').hidden=true;
 $('#coloringPalette').onclick=e=>{const b=e.target.closest('[data-paint-color]');if(!b)return;selected=+b.dataset.paintColor;$('#coloringPalette').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));};
 $('#coloringScenes').onclick=e=>{const b=e.target.closest('[data-coloring-scene]');if(b)choose(+b.dataset.coloringScene);};
 $('#coloringUndo').onclick=()=>{if(ready&&history.length){regionColors=history.pop();render();status('Последний цвет отменён.');}};
 $('#coloringReset').onclick=()=>{if(!ready||!regionColors.size)return;remember();regionColors.clear();render();status('Раскраску можно начать заново.');};
 $('#coloringSave').onclick=()=>{if(!ready)return;const a=document.createElement('a');a.download='raskraska-'+scenes[current][0]+'.png';a.href=canvas.toDataURL('image/png');a.click();};
 $('#coloringBack').onclick=closeModal;
 return {open({onComplete}={}){active=true;complete=onComplete||(()=>{});if(!ready)choose(current);else controls();},close(){keep();active=false;++serial;}};
}
