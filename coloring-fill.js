// Regions are derived from the unpainted drawing, never from the chosen colors.
// Closing small gaps stops a broken ink contour from joining adjacent objects.
function morph(input, width, height, radius, dilate) {
 const horizontal=new Uint8Array(input.length), output=new Uint8Array(input.length), span=radius*2+1;
 for(let y=0;y<height;y++){
  const row=y*width;let sum=0;
  for(let x=0;x<=radius&&x<width;x++)sum+=input[row+x];
  for(let x=0;x<width;x++){
   horizontal[row+x]=dilate?Number(sum>0):Number(sum===span);
   if(x-radius>=0)sum-=input[row+x-radius];
   if(x+radius+1<width)sum+=input[row+x+radius+1];
  }
 }
 for(let x=0;x<width;x++){
  let sum=0;for(let y=0;y<=radius&&y<height;y++)sum+=horizontal[y*width+x];
  for(let y=0;y<height;y++){
   output[y*width+x]=dilate?Number(sum>0):Number(sum===span);
   if(y-radius>=0)sum-=horizontal[(y-radius)*width+x];
   if(y+radius+1<height)sum+=horizontal[(y+radius+1)*width+x];
  }
 }
 return output;
}
export function createColoringRegions(data,width,height,{gapRadius=3}={}) {
 const size=width*height, ink=new Uint8Array(size);
 for(let p=0;p<size;p++)ink[p]=Number((data[p*4]+data[p*4+1]+data[p*4+2])/3<210);
 const radius=Math.max(0,Math.round(gapRadius));
 const closed=radius?morph(morph(ink,width,height,radius,true),width,height,radius,false):ink;
 const labels=new Uint32Array(size),queue=new Uint32Array(size);let count=0;
 for(let start=0;start<size;start++){
  if(ink[start]||closed[start]||labels[start])continue;
  const id=++count;let head=0,tail=1;queue[0]=start;labels[start]=id;
  while(head<tail){
   const p=queue[head++],x=p%width;
   if(x>0)visit(p-1);if(x+1<width)visit(p+1);if(p>=width)visit(p-width);if(p+width<size)visit(p+width);
  }
  function visit(p){if(!ink[p]&&!closed[p]&&!labels[p]){labels[p]=id;queue[tail++]=p;}}
 }
 // Extend the region colors underneath the antialiased ink. Keeping the original
 // line luminance gives smooth edges without the old unpainted white fringe.
 const owners=new Uint32Array(labels);let head=0,tail=0;
 for(let p=0;p<size;p++)if(labels[p]){
  const x=p%width;
  if((x>0&&!labels[p-1])||(x+1<width&&!labels[p+1])||(p>=width&&!labels[p-width])||(p+width<size&&!labels[p+width]))queue[tail++]=p;
 }
 while(head<tail){
  const p=queue[head++],x=p%width,id=owners[p];
  if(x>0)spread(p-1,id);if(x+1<width)spread(p+1,id);if(p>=width)spread(p-width,id);if(p+width<size)spread(p+width,id);
 }
 function spread(p,id){if(!owners[p]){owners[p]=id;queue[tail++]=p;}}
 return {width,height,labels,owners,count};
}
export function coloringRegionAt(regions,x,y){
 x=Math.floor(x);y=Math.floor(y);
 return x>=0&&y>=0&&x<regions.width&&y<regions.height?regions.labels[y*regions.width+x]:0;
}
export function renderColoring(original,regions,colors,output=new Uint8ClampedArray(original.length)){
 for(let p=0;p<regions.owners.length;p++){
  const at=p*4,color=colors.get(regions.owners[p]);
  for(let c=0;c<3;c++)output[at+c]=color?Math.round((original[at+c]>245?255:original[at+c])*color[c]/255):original[at+c];
  output[at+3]=255;
 }
 return output;
}
