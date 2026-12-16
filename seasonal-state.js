export function selectTreeWords(pool,random=Math.random){const result=[...pool];for(let i=result.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[result[i],result[j]]=[result[j],result[i]];}return result;}
export function createSeasonalSession(items,{target=items.length}={}){
 const placed=new Map(),allowed=new Set(items.map(x=>x.id));
 return {items,placed,get complete(){return placed.size>=target},
  place(id,point,minimumDistance=0){if(!allowed.has(id)||placed.has(id)||!point||![point.x,point.y,point.z].every(Number.isFinite))return false;if([...placed.values()].some(p=>Math.hypot(p.x-point.x,p.y-point.y,p.z-point.z)<minimumDistance))return false;placed.set(id,{...point});return true;},
  remove(id){return placed.delete(id)},clear(){placed.clear()}
 };
}
