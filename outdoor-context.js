// Outdoor activities belong to their actual areas, rather than the whole courtyard.
export function isAtRink({x,z},rink){return Math.abs(x-rink.x)<=rink.w/2+.5&&z>=rink.z-rink.d/2-2&&z<=rink.z+rink.d/2+.5;}
export function outdoorTaskAt(position,{rink,race,scale,stations,winter}){
 if(isAtRink(position,rink))return 'rink';
 if(Math.abs(position.x-race.x)<=16.5/scale+.6&&Math.abs(position.z-race.z)<=6/scale+1)return 'race';
 if(position.x>=-26&&position.x<=-16&&position.z>=2&&position.z<=12)return 'fortress';
 let best=null,distance=4;
 for(const {a,p} of stations){if(p.floor!==0||a.room!=='Двор замка'||(a.id==='tree'&&!winter))continue;const d=Math.hypot(position.x-p.x,position.z-p.z);if(d<distance){distance=d;best=a.id;}}
 return best;
}
