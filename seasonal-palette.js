import * as THREE from './vendor/three.module.js';
import {buildBauble} from './seasonal-models.js?v=creative-world-1';

// One transparent WebGL canvas renders the visible loose ornaments and the dragged ball.
export function createBaublePalette(host,textureFor){
 const canvas=document.createElement('canvas');canvas.className='bauble-palette-scene';canvas.setAttribute('aria-hidden','true');host.append(canvas);
 const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(33,1,.1,10),balls=new Map();
 camera.position.set(0,.08,1.4);camera.lookAt(0,.08,0);
 scene.add(new THREE.HemisphereLight('#fff8e6','#28464e',2.8));
 const light=new THREE.DirectionalLight('#fff2d6',3.3);light.position.set(-2,3,4);scene.add(light);
 let width=0,height=0;
 function clear(){for(const ball of balls.values()){scene.remove(ball);ball.traverse(o=>{o.geometry?.dispose();if(o.material&&!o.material.userData.sharedSeasonal)o.material.dispose();});}balls.clear();}
 return {
  setItems(items){clear();items.forEach((word,index)=>{const ball=buildBauble(scene,word,index,textureFor(word));ball.visible=false;balls.set(word.id,ball);});},
  draw(pool,ghost,time){
   canvas.hidden=false;if(width!==innerWidth||height!==innerHeight){width=innerWidth;height=innerHeight;renderer.setSize(width,height,false);}
   renderer.setScissorTest(false);renderer.clear();renderer.setScissorTest(true);
   const bounds=pool.getBoundingClientRect();
   function render(id,rect,opacity=1,dragging=false){
    const ball=balls.get(id);if(!ball)return;
    const size=Math.min(rect.width,rect.height)*.94,left=rect.left+(rect.width-size)/2,top=rect.top+(rect.height-size)/2;
    const x=Math.max(0,left,bounds.left),right=Math.min(width,left+size,bounds.right),y=dragging?Math.max(0,top):Math.max(0,top,bounds.top),bottom=dragging?Math.min(height,top+size):Math.min(height,top+size,bounds.bottom);
    const clipLeft=dragging?Math.max(0,left):x,clipRight=dragging?Math.min(width,left+size):right;
    if(clipRight<=clipLeft||bottom<=y)return;
    renderer.setViewport(left,height-top-size,size,size);renderer.setScissor(clipLeft,height-bottom,clipRight-clipLeft,bottom-y);
    ball.visible=true;ball.rotation.y=Math.sin(time*.6+rect.top*.003)*(dragging?.35:.15);ball.rotation.z=dragging?-.12:0;
    ball.traverse(o=>{if(o.isMesh&&!o.material.userData.sharedSeasonal){o.material.transparent=opacity<1;o.material.opacity=opacity;}});
    renderer.render(scene,camera);ball.visible=false;
   }
   for(const button of pool.querySelectorAll('[data-seasonal-item]'))render(button.dataset.seasonalItem,button.getBoundingClientRect(),button.disabled?.3:1);
   if(ghost)render(ghost.dataset.ballId,ghost.getBoundingClientRect(),1,true);
   renderer.setScissorTest(false);
  },
  hide(){canvas.hidden=true;},clear
 };
}
