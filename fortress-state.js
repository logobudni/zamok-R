export const FORT={x:-21,z:7,columns:12,rows:10,levels:6,step:.55,height:.95,base:.24};
export const ICE_COLORS=['#79d7ef','#b3a5ed','#81d6b1','#f0b5d4','#f2d18a','#8eb9f2'];
export const fortressKey=b=>b.x+','+b.z+','+b.level;
export function fortressState(words,saved=[]){
 const ids=new Set(words.map(w=>w.id)),blocks=new Map(),history=[];
 function valid(b){return b&&Number.isInteger(b.x)&&b.x>=0&&b.x<FORT.columns&&Number.isInteger(b.z)&&b.z>=0&&b.z<FORT.rows&&Number.isInteger(b.level)&&b.level>=0&&b.level<FORT.levels&&Number.isInteger(b.color)&&b.color>=0&&b.color<ICE_COLORS.length&&(b.word===null||ids.has(b.word));}
 function canAttach(b){return b.level===0||[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].some(([x,z,l])=>blocks.has(fortressKey({x:b.x+x,z:b.z+z,level:b.level+l})));}
 function add(b,record=true){if(!valid(b)||blocks.has(fortressKey(b))||(record&&!canAttach(b)))return false;const copy={x:b.x,z:b.z,level:b.level,color:b.color,word:b.word};blocks.set(fortressKey(copy),copy);if(record)history.push({type:'add',block:copy});return true;}
 for(const b of (Array.isArray(saved)?saved:[]).slice(0,720).sort((a,b)=>(a?.level||0)-(b?.level||0)))add(b,false);
 return {blocks,add,canAttach,remove(b){const key=fortressKey(b),old=blocks.get(key);if(!old)return false;blocks.delete(key);history.push({type:'remove',block:old});return true;},removeWithAbove(b){if(!blocks.has(fortressKey(b)))return false;const before=[...blocks.values()];for(const [key,old] of blocks)if(old.x===b.x&&old.z===b.z&&old.level>=b.level)blocks.delete(key);history.push({type:'snapshot',before});return true;},clear(){if(!blocks.size)return false;history.push({type:'snapshot',before:[...blocks.values()]});blocks.clear();return true;},undo(){const op=history.pop();if(!op)return false;if(op.type==='snapshot'){blocks.clear();for(const b of op.before)blocks.set(fortressKey(b),b);}else if(op.type==='add')blocks.delete(fortressKey(op.block));else add(op.block,false);return true;},get canUndo(){return history.length>0;},serialize(){return [...blocks.values()];}};
}
