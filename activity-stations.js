// Each marker belongs to its furnishing and opens exactly one activity.
export function activityStations({scale,places,points,shelves}){
 const stations=points.map(p=>({...p,x:p.x+(p.task==='count'?1.9:0),y:3.1}));
 stations.push({task:'ladder',...places[6],y:3.1});
 const shelf=shelves[0];
 stations.push({task:'jigsaw',x:-8+6/scale,z:-8.5-2.7/scale,floor:1,y:2.7},
  {task:'books',...shelf,floor:0,y:3.5},
  {task:'plants',x:22,z:-6.6,floor:0,y:2.6},
  {task:'menu',x:8+6.6/scale,z:-1.5+5/scale,floor:0,y:2.9},
  {task:'globe',x:8+7/scale,z:-8.5-4.4/scale,floor:0,y:4.7},
  {task:'tree',x:7,z:17.25,floor:0,y:3.2},
  {task:'firewood',x:-7,z:16,floor:0,y:3.5},
  {task:'coloring',x:-10.5,z:-6.6,floor:1,y:2.6},
  {task:'race',x:27.5,z:24,floor:0,y:3.1},
  {task:'fortress',x:-17.1,z:10.4,floor:0,y:2.8},
  {task:'differences',x:-8,z:-21.5,floor:0,y:3.0},
  {task:'rink',x:0,z:31,floor:0,y:3.0});
 return stations;
}
