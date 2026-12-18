// PNG decoding only, used to test the actual shipped artwork.
const fs=require('node:fs'),zlib=require('node:zlib');
module.exports=function readPNG(file){
 const buf=fs.readFileSync(file);let offset=8,parts=[],w,h,type,depth;
 while(offset<buf.length){const size=buf.readUInt32BE(offset),kind=buf.toString('ascii',offset+4,offset+8),data=buf.subarray(offset+8,offset+8+size);if(kind==='IHDR'){w=data.readUInt32BE(0);h=data.readUInt32BE(4);depth=data[8];type=data[9];}if(kind==='IDAT')parts.push(data);offset+=size+12;}
 if(depth!==8||![2,6].includes(type))throw Error('PNG unsupported '+file+' '+type+' '+depth);
 const channels=type===6?4:3,stride=w*channels,raw=zlib.inflateSync(Buffer.concat(parts)),rgba=Buffer.alloc(w*h*4);let previous=Buffer.alloc(stride),pos=0;
 function paeth(a,b,c){const p=a+b-c,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-c);return pa<=pb&&pa<=pc?a:pb<=pc?b:c;}
 for(let y=0;y<h;y++){
  const filter=raw[pos++],row=Buffer.alloc(stride);
  for(let i=0;i<stride;i++){const a=i>=channels?row[i-channels]:0,b=previous[i],c=i>=channels?previous[i-channels]:0;row[i]=(raw[pos++]+(filter===0?0:filter===1?a:filter===2?b:filter===3?Math.floor((a+b)/2):paeth(a,b,c)))&255;}
  for(let x=0;x<w;x++){for(let c=0;c<3;c++)rgba[(y*w+x)*4+c]=row[x*channels+c];rgba[(y*w+x)*4+3]=channels===4?row[x*4+3]:255;}previous=row;
 }
 return {data:new Uint8ClampedArray(rgba),width:w,height:h};
};
