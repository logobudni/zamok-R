// The front doors welcome a new visitor, then close after the threshold is clear.
export function createEntranceDoorController(leaves){
 let visited=false,open=1,target=1;
 return {
  get open(){return open},get moving(){return Math.abs(open-target)>.005},
  update({x,z,floor,inside,forwardZ=0},dt){
   if(inside)visited=true;
   const aligned=floor===0&&Math.abs(x)<2.6;
   const onThreshold=aligned&&Math.abs(z-2.42)<.7;
   const approachingOutside=aligned&&z>=2.42&&z<5.3;
   const approachingExit=aligned&&z<2.42&&z>-.5&&forwardZ>.05;
   target=!visited||onThreshold||approachingOutside||approachingExit?1:0;
   open+=(target-open)*(1-Math.exp(-4.5*dt));
   if(Math.abs(target-open)<.001)open=target;
   leaves.forEach((leaf,i)=>leaf.rotation.y=(i===0?-1:1)*open*1.35);
   return open===0?'closed':open===1?'open':target?'opening':'closing';
  }
 };
}
