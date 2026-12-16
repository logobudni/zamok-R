export const jigsawScenes=[
 {id:'lynx',position:'begin',title:'Рыжая рысь у ручья',words:['рыжая рысь','ручей','рыба','ромашка']},
 {id:'robot',position:'begin',title:'Робот запускает ракету',words:['робот','ракета','радуга']},
 {id:'unicorn',position:'middle',title:'Единорог ест кукурузу',words:['единорог','кукуруза','гора']},
 {id:'ants',position:'middle',title:'Муравьи несут смородину в муравейник',words:['муравьи','смородина','муравейник','нора']},
 {id:'caramel',position:'middle',title:'Карамельная гора',words:['карамель','гора','мороженое']}
].map(s=>({...s,image:`assets/jigsaws/${s.id}.jpg`}));
export const jigsawSizes={6:[3,2],12:[4,3],20:[5,4]};
export function shuffledPieces(ids,seed=Math.random()*0xffffffff){const a=[...ids];let n=seed>>>0;for(let i=a.length-1;i>0;i--){n=(Math.imul(n,1664525)+1013904223)>>>0;const j=n%(i+1);[a[i],a[j]]=[a[j],a[i]];}if(a.length>1&&a.every((x,i)=>x===ids[i]))[a[0],a[1]]=[a[1],a[0]];return a;}
export function jigsawGeometry(count){
 const size=jigsawSizes[count];if(!size)throw new Error('Unsupported puzzle size');const [cols,rows]=size,w=cols*100,h=w*2/3,cw=w/cols,ch=h/rows,pad=Math.min(cw,ch)*.26;
 const horizontal=(r,c)=>(r+c)%2?1:-1,vertical=(r,c)=>(r*3+c)%2?1:-1;
 function edge(x,y,dx,dy,tab){const length=Math.hypot(dx,dy),nx=dy/length,ny=-dx/length,d=Math.min(cw,ch)*tab;const point=(s,n)=>`${(x+dx*s+nx*d*n).toFixed(4)} ${(y+dy*s+ny*d*n).toFixed(4)}`;if(!tab)return `L${point(1,0)}`;return `L${point(.36,0)}C${point(.43,0)} ${point(.43,.03)} ${point(.40,.08)}C${point(.30,.30)} ${point(.70,.30)} ${point(.60,.08)}C${point(.57,.03)} ${point(.57,0)} ${point(.64,0)}L${point(1,0)}`;}
 const pieces=Array.from({length:count},(_,id)=>{const r=Math.floor(id/cols),c=id%cols,x=c*cw,y=r*ch,edges=[r?-horizontal(r-1,c):0,c<cols-1?vertical(r,c):0,r<rows-1?horizontal(r,c):0,c?-vertical(r,c-1):0];const path=`M${x} ${y}${edge(x,y,cw,0,edges[0])}${edge(x+cw,y,0,ch,edges[1])}${edge(x+cw,y+ch,-cw,0,edges[2])}${edge(x,y+ch,0,-ch,edges[3])}Z`;return {id,r,c,x,y,w:cw,h:ch,pad,edges,path};});return {cols,rows,width:w,height:h,pieces};
}
export function placeJigsawPiece(placed,pieceId,slotId,count){if(!Number.isInteger(pieceId)||pieceId<0||pieceId>=count||pieceId!==slotId||placed.has(pieceId))return false;placed.add(pieceId);return true;}
