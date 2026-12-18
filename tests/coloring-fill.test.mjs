import {test} from 'node:test';
import assert from 'node:assert/strict';
import readPNG from './read-coloring-png.cjs';
import {createColoringRegions,coloringRegionAt,renderColoring} from '../coloring-fill.js';
const pixel=(data,width,x,y)=>Array.from(data.slice((y*width+x)*4,(y*width+x)*4+3));
function fixture(gap=0){
 const width=60,height=50,data=new Uint8ClampedArray(width*height*4).fill(255);
 const put=(x,y,v=0)=>{for(let c=0;c<3;c++)data[(y*width+x)*4+c]=v;};
 for(let x=10;x<=45;x++){put(x,10);put(x,40);}for(let y=10;y<=40;y++){put(10,y);put(45,y);}
 for(let y=20;y<20+gap;y++)put(10,y,255);
 return{width,height,data,put};
}
test('small contour gaps do not join an object to its surroundings',()=>{
 for(const gap of [0,1,2,3,4]){
  const f=fixture(gap),r=createColoringRegions(f.data,f.width,f.height,{gapRadius:3});
  assert.notEqual(coloringRegionAt(r,20,20),coloringRegionAt(r,3,20),`gap ${gap}`);
 }
});
test('recoloring adjacent regions with identical colors remains independent',()=>{
 const f=fixture(),r=createColoringRegions(f.data,f.width,f.height),inside=coloringRegionAt(r,20,20),outside=coloringRegionAt(r,3,20);
 const colors=new Map([[inside,[200,20,40]],[outside,[200,20,40]]]);renderColoring(f.data,r,colors);
 colors.set(inside,[20,80,200]);const out=renderColoring(f.data,r,colors);
 assert.deepEqual(pixel(out,f.width,20,20),[20,80,200]);assert.deepEqual(pixel(out,f.width,3,20),[200,20,40]);
 assert.equal(coloringRegionAt(r,-1,20),0);assert.equal(coloringRegionAt(r,10,15),0);
});
test('fill reaches antialiased edge pixels while retaining black ink',()=>{
 const f=fixture();f.put(11,20,225);const r=createColoringRegions(f.data,f.width,f.height),id=coloringRegionAt(r,20,20);
 const out=renderColoring(f.data,r,new Map([[id,[80,160,240]]]));
 assert.deepEqual(pixel(out,f.width,11,20),[71,141,212]);assert.deepEqual(pixel(out,f.width,10,20),[0,0,0]);
 assert.deepEqual(pixel(renderColoring(f.data,r,new Map()),f.width,11,20),[225,225,225]);
});
test('lynx sclerae are separate from its face and can be recolored independently',()=>{
 const f=readPNG(new URL('../assets/coloring/animals-v2.png',import.meta.url));const r=createColoringRegions(f.data,f.width,f.height);
 const eyeL=coloringRegionAt(r,315,715),eyeR=coloringRegionAt(r,407,687),face=coloringRegionAt(r,368,740);
 assert.ok(eyeL&&eyeR&&face);assert.equal(new Set([eyeL,eyeR,face]).size,3);
 const painted=renderColoring(f.data,r,new Map([[face,[240,150,60]]]));
 assert.deepEqual(pixel(painted,f.width,315,715),pixel(f.data,f.width,315,715));assert.deepEqual(pixel(painted,f.width,407,687),pixel(f.data,f.width,407,687));
 assert.deepEqual(pixel(painted,f.width,368,740),[240,150,60]);
});
test('all six native resolution pages have usable regions and no uncovered white pixels',()=>{
 for(const name of ['robot','unicorn','animals-v2','ocean','farm','bakery']){
  const f=readPNG(new URL(`../assets/coloring/${name}.png`,import.meta.url)),r=createColoringRegions(f.data,f.width,f.height);
  assert.equal(f.width,1254);assert.ok(r.count>50,name);
  for(let p=0;p<r.owners.length;p++)if(f.data[p*4]>210)assert.ok(r.owners[p],`${name} pixel ${p}`);
 }
});
