import * as THREE from './vendor/three.module.js';
export function addPlateMeal(k,parent,x,y,z,variant=0){
 const {M,orb,cyl,tube}=k,g=new THREE.Group();g.name='Prepared meal '+variant;g.position.set(x,y,z);parent.add(g);
 const roast=M('#a65425'),potato=M('#efc667'),leaf=M('#43943b'),carrot=M('#ed7b25'),tomato=M('#d94738');
 if(variant%3===0){orb(roast,0,.085,0,.21,[1.15,.45,.75],g);for(const s of [-1,1]){orb(roast,s*.17,.09,.04,.08,[.8,.65,1.3],g);cyl(M('#f7e6be'),s*.2,.1,.13,.025,.13,g)}for(const dx of [-.18,.08,.2])orb(potato,dx,.06,-.2,.085,[1,.65,1],g)}
 else if(variant%3===1){orb(M('#d6a35c'),0,.07,0,.22,[1.1,.35,.8],g);for(let i=0;i<4;i++){const a=i*1.7;orb(carrot,Math.cos(a)*.23,.06,Math.sin(a)*.18,.08,[1,.5,.5],g)}}
 else{orb(M('#deb467'),-.06,.06,0,.22,[1,.35,.8],g);orb(roast,.13,.09,.07,.13,[1,.6,1],g);for(let i=0;i<4;i++)orb(leaf,-.2+i*.1,.05,-.2,.065,[1,.3,1],g)}
 for(let i=0;i<3;i++)orb(leaf,-.21+i*.075,.04,.18,.07,[1.1,.2,.6],g);orb(tomato,.18,.065,-.14,.065,[1,.65,1],g);
 g.userData.preparedMeal=true;return g;
}
export function addKitchenSupplies(k,back,island,side){
 const {root,M,wood,gold,cream,add,box,orb,cyl,group,tube,ring,rounded,bowl}=k;
 const copper=M('#bb723a',{metalness:.6,roughness:.34}),iron=M('#303e40'),green=M('#398e42');
 function jar(x,y,z,color,parent=root){cyl(M(color),x,y+.22,z,.18,.42,parent);cyl(wood,x,y+.46,z,.19,.07,parent);box(cream,x,y+.22,z+.175,.2,.14,.012,parent)}
 function loaf(x,y,z,p=root){orb(M('#c8893f'),x,y+.13,z,.3,[1.4,.5,.8],p);for(let i=-1;i<=1;i++)tube([[x+i*.16-.045,y+.24,z-.12],[x+i*.16+.045,y+.26,z+.12]],.016,M('#f0c77c'),p)}
 for(const [i,x] of [-2,-1.25,-.5,.3].entries())jar(x,back.top,0,['#d9b866','#d58e50','#c3a46b','#91a451'][i],back.g);
 for(let i=0;i<3;i++)loaf(-1.5+i*.8,side.top,0,side.g);
 const produce=group(back.g.position.x+1.45,back.g.position.z);produce.position.y=back.top;rounded(wood,0,.12,0,1.6,.24,.8,.08,produce);
 for(let i=0;i<10;i++){const x=(i%5-2)*.24,z=Math.floor(i/5)*.24-.12;orb(M(i%2?'#e08a22':'#be4332'),x,.3,z,.16,[1,1,1],produce);tube([[x,.4,z],[x+.03,.53,z]],.02,green,produce)}
 const board=group(-3.05,.05);board.position.y=2.25;rounded(wood,0,.045,0,1.5,.09,.9,.13,board);cyl(wood,.82,.045,0,.16,.09,board);for(let i=0;i<3;i++){const c=add(new THREE.ConeGeometry(.09,.5,12),M('#ec872a'),-.35+i*.25,.15,.1,board);c.rotation.z=Math.PI/2;tube([[-.62+i*.25,.18,.1],[-.8+i*.25,.24,.1]],.025,green,board)}box(iron,.3,.2,-.18,.05,.22,.46,board);box(wood,.3,.2,-.48,.065,.09,.2,board);
 // Two wall shelves and a hanging rail sit along the east wall, away from doors.
 const rack=group(10.3,-5.7,-Math.PI/2);for(const y of [2.4,3.5]){rounded(wood,0,y,0,4.2,.13,.75,.05,rack);for(let i=0;i<5;i++)jar(-1.6+i*.8,y+.07,0,['#c7ab61','#9aa66b','#c5834b','#af5544','#e0c989'][i],rack)}
 tube([[-2,4.7,.1],[2,4.7,.1]],.045,gold,rack);for(const x of [-1.6,1.6]){for(const y of [2.4,3.5]){tube([[x,y-.55,-.7],[x,y-.07,.28],[x,y-.07,-.7]],.04,wood,rack);}tube([[x,4.7,-.7],[x,4.7,.1]],.045,gold,rack);}
 for(let i=0;i<5;i++){const x=-1.6+i*.8;tube([[x,4.7,.1],[x,4.45,.16]],.025,gold,rack);tube([[x,4.5,.18],[x,3.96,.18]],.04,wood,rack);if(i<2){const pan=add(new THREE.CylinderGeometry(.24,.22,.1,18),i?iron:copper,x,3.7,.18,rack);pan.rotation.x=Math.PI/2;}else if(i===2)orb(copper,x,3.75,.18,.21,[1,1,.4],rack);else if(i===3){for(let j=-1;j<=1;j++)tube([[x+j*.08,4.0,.18],[x+j*.08,3.6,.18]],.018,iron,rack)}else orb(wood,x,3.74,.18,.19,[.7,1,.3],rack);}
 const pot=group(-4.7,.7);pot.position.y=2.25;cyl(copper,0,.25,0,.36,.48,pot);cyl(copper,0,.5,0,.39,.07,pot);orb(wood,0,.6,0,.07,[1,1,1],pot);for(const x of [-.45,.45]){const r=add(new THREE.TorusGeometry(.13,.035,6,16),iron,x,.28,0,pot);r.rotation.y=Math.PI/2}
 const basket=group(7.5,8.7);basket.position.y=side.top;rounded(wood,1.8,.12,0,1.25,.25,.7,.08,basket);for(let i=0;i<5;i++)orb(M(i%2?'#67a241':'#d99c36'),1.4+i*.2,.35,(i%2)*.15,.16,[1,1,1],basket);
 root.userData.kitchenSupplies={jars:14,loaves:3,fruit:15,hangingUtensils:5,copperPot:true,cuttingBoard:true};
}
