import * as THREE from './vendor/three.module.js';

// Original generated silhouettes, in pixels. UV framing trims only empty margins;
// geometry always uses the same aspect ratio, so embroidery is never stretched.
export const rugArt={
 runner:{size:[724,2172],bounds:[131,7,594,2159]},
 burgundy:{size:[1536,1024],bounds:[13,48,1523,956]},
 sapphire:{size:[1536,1024],bounds:[10,47,1526,972]},
 emerald:{size:[1536,1024],bounds:[14,13,1513,1006]},
 nursery:{size:[1254,1254],bounds:[0,0,1254,1254]},
 celestial:{size:[1254,1254],bounds:[0,0,1254,1254]},
 ivory:{size:[1536,1024],bounds:[12,87,1522,920]}
};
const textures=new Map();
export function rugDimensions(name,maxWidth,maxDepth){
 const b=rugArt[name].bounds,ratio=(b[2]-b[0])/(b[3]-b[1]);
 const width=Math.min(maxWidth,maxDepth*ratio);
 return {width,depth:width/ratio,ratio};
}
function rugTexture(name){
 if(textures.has(name))return textures.get(name);
 const a=rugArt[name],b=a.bounds;
 const texture=new THREE.Texture();
 texture.colorSpace=THREE.SRGBColorSpace;
 texture.generateMipmaps=true;texture.minFilter=THREE.LinearMipmapLinearFilter;
 texture.magFilter=THREE.LinearFilter;texture.anisotropy=8;
 texture.offset.set(b[0]/a.size[0],1-b[3]/a.size[1]);
 texture.repeat.set((b[2]-b[0])/a.size[0],(b[3]-b[1])/a.size[1]);
 textures.set(name,texture);
 // Non-browser geometry checks can construct the scene without an image decoder.
 if(document.createElementNS)new THREE.ImageLoader().load(new URL('./assets/rugs/'+name+'.png',import.meta.url).href,img=>{texture.image=img;texture.needsUpdate=true});
 return texture;
}
export function addWovenRug(parent,name,x,z,maxWidth,maxDepth,y=.565,layer=1){
 const {width,depth,ratio}=rugDimensions(name,maxWidth,maxDepth);
 const material=new THREE.MeshStandardMaterial({map:rugTexture(name),color:'#ffffff',roughness:1,
  alphaTest:.5,polygonOffset:true,polygonOffsetFactor:-1-layer,polygonOffsetUnits:-2-layer});
 const mesh=new THREE.Mesh(new THREE.PlaneGeometry(width,depth),material);
 mesh.name='Woven rug '+name;mesh.position.set(x,y,z);mesh.rotation.x=-Math.PI/2;
 mesh.castShadow=false;mesh.receiveShadow=true;
 mesh.userData.dynamic=true; // Preserve the cutout and shadow settings in scene batching.
 mesh.userData.rugArt={name,width,depth,ratio};parent.add(mesh);
 return mesh;
}
