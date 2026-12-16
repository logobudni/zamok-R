import * as THREE from './vendor/three.module.js';

export const characterCatalog=[{"id": "girl", "name": "Девочка", "icon": "❀", "skins": [["Зимняя прогулка", "#8ea8d5", "#e7dff5", "#d8b274", "Пальто, вязаная шапка и рюкзак"], ["Принцесса роз", "#bc738c", "#f0d7bf", "#795649", "Платье, корона и мантия"], ["Лесная волшебница", "#4f9d99", "#e3c696", "#493c50", "Остроконечная шляпа, плащ и посох"]]}, {"id": "boy", "name": "Мальчик", "icon": "✦", "skins": [["Зимний исследователь", "#557a9b", "#e4b575", "#795342", "Пальто, рюкзак и дорожная сумка"], ["Королевский паж", "#aa6e52", "#e7d4b8", "#51413c", "Камзол, короткий плащ и берет с пером"], ["Ледяной принц", "#89b9c9", "#efe2cc", "#d0bfa5", "Корона, парадный сюртук и мантия"]]}, {"id": "cat", "name": "Кот", "icon": "♧", "skins": [["Кот-почтальон", "#d6a165", "#588f96", "#f1d9b2", "Фуражка, шарф и сумка с письмами"], ["Кот-король", "#ece7dc", "#b87d9d", "#ead1cc", "Корона, меховой воротник и мантия"], ["Кот-чародей", "#5e627e", "#a890c1", "#cec8dc", "Шляпа волшебника, плащ и посох"]]}, {"id": "dragon", "name": "Дракончик", "icon": "♜", "skins": [["Дракон-садовник", "#70b8a2", "#f0d7a4", "#bc94b2", "Соломенная шляпа, фартук и лейка"], ["Ледяной рыцарь", "#8faed2", "#e1eef0", "#b9a0d4", "Шлем, нагрудник, наплечники и щит"], ["Дракон-путешественник", "#d89570", "#f0dda0", "#9c91c5", "Лётные очки, шарф и рюкзак"]]}, {"id": "lizard", "name": "Ящер", "icon": "❧", "skins": [["Лесной следопыт", "#80a77b", "#e0ce9f", "#719a91", "Плащ, рюкзак и карта"], ["Ящер-изобретатель", "#729fbd", "#e7c984", "#a0b7cb", "Комбинезон, очки и пояс с инструментами"], ["Пустынный кочевник", "#bd9d71", "#e8d6ad", "#7ba8a1", "Тюрбан, накидка и дорожная фляга"]]}, {"id": "gnome", "name": "Гном", "icon": "♟", "skins": [["Мастер фонарей", "#639599", "#ab6170", "#d3c8b3", "Колпак, кожаный фартук и фонарь"], ["Королевский повар", "#e9e3d2", "#f4f2e8", "#cbc4b1", "Поварской колпак, китель и ложка"], ["Садовый гном", "#6e937b", "#c9a266", "#e3d0b1", "Соломенная шляпа, комбинезон и лопатка"]]}];
const materials=new Map();const geometries={sphere:new THREE.SphereGeometry(1,28,20),box:new THREE.BoxGeometry(1,1,1),cylinder:new THREE.CylinderGeometry(1,1,1,32),cone:new THREE.ConeGeometry(1,1,40)};
function material(c,metal=false){const key=c+metal;if(!materials.has(key))materials.set(key,new THREE.MeshStandardMaterial({color:c,roughness:metal?.35:.72,metalness:metal?.35:0}));return materials.get(key)}
function mesh(g,c,p,x,y,z,sx=1,sy=sx,sz=sx,metal=false){const m=new THREE.Mesh(g,material(c,metal));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=m.receiveShadow=true;p.add(m);return m}
const sphere=(p,c,x,y,z,rx,ry=rx,rz=rx)=>mesh(geometries.sphere,c,p,x,y,z,rx,ry,rz);
const softBoxes=new Map();
function softBox(w,h,d){const key=[w,h,d].join(',');if(softBoxes.has(key))return softBoxes.get(key);const r=Math.min(w,h,d)*.2,g=new THREE.BoxGeometry(1,1,1,6,6,6),a=g.attributes.position,b=g.attributes.normal,v=new THREE.Vector3(),q=new THREE.Vector3();for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);q.copy(v).clampScalar(-1/6,1/6);const n=v.clone().sub(q).normalize();a.setXYZ(i,q.x*(w-2*r)*3+n.x*r,q.y*(h-2*r)*3+n.y*r,q.z*(d-2*r)*3+n.z*r);b.setXYZ(i,n.x,n.y,n.z)}g.computeBoundingSphere();softBoxes.set(key,g);return g}
const box=(p,c,x,y,z,w,h,d)=>mesh(softBox(w,h,d),c,p,x,y,z,1,1,1);
const cone=(p,c,x,y,z,r,h)=>mesh(geometries.cone,c,p,x,y,z,r,h,r);
const cyl=(p,c,x,y,z,r,h)=>mesh(geometries.cylinder,c,p,x,y,z,r,h,r);
function group(p,x=0,y=0,z=0){const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g}
function curve(p,c,points,r){const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(v=>new THREE.Vector3(...v))),16,r,7,false);g.userData.transient=true;return mesh(g,c,p,0,0,0)}
function ring(p,c,x,y,z,r,t){const g=new THREE.TorusGeometry(r,t,8,28);g.userData.transient=true;return mesh(g,c,p,x,y,z)}
const ink='#293c4b',ivory='#fff3df',gold='#c6a05d';
function eye(rig,p,x,y,z,size=.075,iris='#598e91'){
 const g=group(p,x,y,z);sphere(g,'#fff9ee',0,0,0,size,size*1.22,size*.52);sphere(g,iris,0,-.004,size*.38,size*.65,size*.84,size*.35);sphere(g,ink,0,-.004,size*.63,size*.34,size*.55,size*.18);sphere(g,'#ffffff',-size*.19,size*.3,size*.82,size*.17);sphere(g,'#ffffff',size*.18,-size*.2,size*.81,size*.07);rig.eyes.push(g);return g;
}
function smile(p,y,z,w=.1){curve(p,'#9b655c',[[-w,y+.015,z],[0,y-.018,z+.015],[w,y+.015,z]],.012)}
function boot(p,x,color='#5b5157'){
 const g=group(p,x,.49,0);box(g,color,0,-.16,0,.18,.39,.2);sphere(g,color,0,-.37,.07,.14,.12,.23);box(g,'#443e47',0,-.445,.065,.25,.055,.34);box(g,'#c7aa7d',0,-.12,.112,.13,.11,.025);for(let y of [-.25,-.31])box(g,'#e1cfb1',0,y,.17,.1,.015,.025);return g;
}
function mittenArm(rig,p,x,coat,accent){const g=group(p,x,1.08,0);sphere(g,coat,0,-.16,0,.105,.25,.11);sphere(g,accent,0,-.37,.025,.11,.12,.12);ring(g,ivory,0,-.3,0,.087,.024).rotation.x=Math.PI/2;rig.arms.push(g);return g}
function scarf(rig,p,c,y=1.28){const r=ring(p,c,0,y,0,.245,.07);r.rotation.x=Math.PI/2;const tip=group(p,.17,y-.04,.24);box(tip,c,0,-.19,0,.12,.41,.055);for(let x of [-.04,0,.04])box(tip,ivory,x,-.42,0,.012,.07,.04);rig.scarves.push(tip)}
function badge(p,x,y,z){sphere(p,gold,x,y,z,.045,.052,.025);sphere(p,'#b9d8de',x,y,z+.025,.024,.03,.01)}
function human(rig,p,skin,boy){const [,coat,accent,hair]=skin;
 sphere(p,coat,0,.92,0,.3,.44,.24);const skirt=cone(p,coat,0,.7,0,boy?.28:.37,.55);sphere(p,ivory,0,.52,0,boy?.27:.34,.065,.24);
 box(p,accent,0,.96,.241,.035,.68,.025);for(let y of [.76,.95,1.13])sphere(p,gold,.045,y,.247,.025);
 for(let x of [-.18,.18]){box(p,accent,x,.81,.213,.13,.1,.025);box(p,ivory,x,.86,.216,.145,.025,.025)}badge(p,-.16,1.14,.213);
 for(let x of [-.14,.14])rig.legs.push(boot(p,x));for(let x of [-.33,.33])mittenArm(rig,p,x,coat,accent);
 const head=group(p,0,1.55,0);rig.head=head;sphere(head,'#e6bf9e',0,0,0,.255,.28,.24);sphere(head,hair,0,.075,-.04,.266,.255,.23);
 sphere(head,'#e6bf9e',0,-.015,.075,.237,.235,.208);for(let x of [-.256,.256])sphere(head,'#dcae92',x,-.025,.01,.055,.075,.055);
 eye(rig,head,-.09,.025,.266,.055);eye(rig,head,.09,.025,.266,.055);sphere(head,'#dca58d',0,-.045,.291,.038,.045,.036);smile(head,-.12,.263,.065);
 for(let x of [-.16,.16])sphere(head,'#dc9e93',x,-.067,.225,.045,.023,.013);
 for(let i=0;i<5;i++){const tuft=sphere(head,hair,-.17+i*.077,.17,.18,.065,.11,.07);tuft.rotation.z=(i-2)*.17}
 if(!boy){for(let sign of [-1,1]){const braid=group(head,sign*.23,-.08,-.035);for(let i=0;i<5;i++)sphere(braid,hair,Math.sin(i*2)*.025,-i*.09,0,.065,.07,.065);sphere(braid,accent,0,-.38,0,.07,.038,.07);rig.scarves.push(braid)}}
 if(rig.skinIndex===0){
 sphere(head,accent,0,.265,-.015,.28,.18,.25);const brim=ring(head,ivory,0,.21,0,.25,.045);brim.rotation.x=Math.PI/2;
 sphere(head,ivory,0,.46,0,.09);for(let i=0;i<12;i++){const a=i/12*Math.PI*2;curve(head,ivory,[[Math.cos(a)*.25,.25,Math.sin(a)*.225],[Math.cos(a)*.2,.35,Math.sin(a)*.18],[Math.cos(a)*.07,.42,Math.sin(a)*.06]],.008)}
 scarf(rig,p,accent);for(let x of [-.12,.12])box(p,accent,x,1.11,-.23,.035,.36,.04);
 }
}
function cat(rig,p,skin){const [,fur,coat,light]=skin;
 sphere(p,fur,0,.84,0,.29,.43,.24);sphere(p,light,0,.83,.2,.19,.28,.06);sphere(p,coat,0,1.02,-.1,.34,.3,.22);
 for(let x of [-.16,.16]){const leg=group(p,x,.47,0);sphere(leg,fur,0,-.15,0,.12,.27,.12);sphere(leg,fur,0,-.36,.1,.16,.12,.2);for(let dx of [-.06,0,.06])sphere(leg,light,dx,-.37,.255,.025,.04,.025);rig.legs.push(leg)}
 for(let x of [-.32,.32])mittenArm(rig,p,x,fur,light);
 const head=group(p,0,1.48,0);rig.head=head;sphere(head,fur,0,0,0,.35,.32,.28);
 for(let sign of [-1,1]){const ear=cone(head,fur,sign*.23,.3,-.015,.145,.38);ear.rotation.z=-sign*.17;const inner=cone(head,'#d5a2a0',sign*.235,.32,.065,.083,.25);inner.rotation.z=-sign*.17}
 eye(rig,head,-.125,.035,.258,.091,'#6da69e');eye(rig,head,.125,.035,.258,.091,'#6da69e');
 for(let x of [-.075,.075])sphere(head,light,x,-.095,.272,.105,.074,.07);sphere(head,'#c9858e',0,-.065,.339,.049,.036,.027);smile(head,-.15,.297,.06);
 for(let sign of [-1,1])for(let i=0;i<3;i++)curve(head,light,[[sign*.14,-.095,.3],[sign*.32,-.085+(i-1)*.025,.32],[sign*.48,-.055+(i-1)*.05,.28]],.007);
 for(let sign of [-1,1])curve(head,coat,[[sign*.23,.12,.19],[sign*.21,.19,.2],[sign*.14,.21,.23]],.014);
 if(rig.skinIndex===0)scarf(rig,p,coat,1.2);badge(p,0,1.09,.28);
 const tail=group(p,0,.65,-.15);curve(tail,fur,[[0,0,0],[.28,-.05,-.3],[.4,.15,-.55],[.23,.39,-.6]],.095);sphere(tail,light,.23,.39,-.6,.1);rig.tails.push(tail);
}
function dragon(rig,p,skin,lizard){const [,color,belly,accent]=skin;
 sphere(p,color,0,.85,0,lizard?.25:.35,.44,.27);sphere(p,belly,0,.82,.22,lizard?.17:.24,.31,.07);
 for(let i=0;i<4;i++)curve(p,accent,[[-.13,.62+i*.11,.271],[0,.6+i*.11,.3],[.13,.62+i*.11,.271]],.013);
 for(let x of [-.19,.19]){const leg=group(p,x,.5,0);sphere(leg,color,0,-.14,-.015,.14,.27,.14);sphere(leg,color,0,-.38,.13,.18,.12,.25);for(let dx of [-.09,0,.09])cone(leg,belly,dx,-.375,.345,.034,.1).rotation.x=Math.PI/2;rig.legs.push(leg)}
 for(let x of [-.34,.34]){const arm=group(p,x,1.02,0);sphere(arm,color,0,-.12,.025,.105,.22,.11);sphere(arm,belly,0,-.3,.07,.1,.08,.105);rig.arms.push(arm)}
 const head=group(p,0,1.49,.015);rig.head=head;sphere(head,color,0,0,0,lizard?.29:.33,.3,.28);sphere(head,color,0,-.09,.235,.255,.145,.24);sphere(head,belly,0,-.17,.23,.23,.06,.215);
 eye(rig,head,-.165,.075,.245,.079,lizard?'#c2a663':'#7b639e');eye(rig,head,.165,.075,.245,.079,lizard?'#c2a663':'#7b639e');
 for(let x of [-.105,.105])sphere(head,'#4e6f69',x,-.048,.443,.022,.015,.012);smile(head,-.19,.423,.12);
 for(let x of [-.22,.22])sphere(head,accent,x,-.075,.27,.035,.022,.02);
 if(lizard){for(let i=0;i<5;i++)sphere(head,accent,0,.23+Math.sin(i/4*Math.PI)*.14,.14-i*.1,.055,.13,.08);for(let i=0;i<8;i++){const a=i*.9;sphere(p,accent,Math.cos(a)*.24,.62+i*.065,Math.sin(a)*.21,.025)}}
 else {for(let x of [-.22,.22]){const horn=cone(head,belly,x,.27,-.11,.075,.3);horn.rotation.z=-Math.sign(x)*.25}for(let sign of [-1,1]){
  const wing=group(p,sign*.23,1.14,-.18);const sh=new THREE.Shape();sh.moveTo(0,0);sh.quadraticCurveTo(sign*.32,.56,sign*.64,.43);sh.lineTo(sign*.58,.07);sh.quadraticCurveTo(sign*.4,.26,sign*.25,-.13);sh.quadraticCurveTo(sign*.16,.07,0,-.12);sh.closePath();
  const geo=new THREE.ExtrudeGeometry(sh,{depth:.035,bevelEnabled:true,bevelSize:.018,bevelThickness:.018,bevelSegments:2});geo.userData.transient=true;mesh(geo,accent,wing,0,0,0);
  for(let end of [[sign*.64,.43,.02],[sign*.58,.07,.02],[sign*.25,-.13,.02]])curve(wing,belly,[[0,0,.04],[end[0]*.5,end[1]*.6+.1,.04],end],.019);rig.wings.push(wing);
 }}
 const tail=group(p,0,.64,-.15);curve(tail,color,[[0,0,0],[.15,-.14,-.3],[.27,-.3,-.65],[.16,-.25,-.96]],lizard?.075:.11);for(let i=0;i<5;i++)cone(tail,accent,.07+i*.035,-.03-i*.04,-.2-i*.13,.045,.14);rig.tails.push(tail);
 if(lizard&&rig.skinIndex===0){scarf(rig,p,accent,1.18);box(p,'#977655',.25,.8,-.13,.22,.3,.16);badge(p,.25,.83,-.025)}else{for(let y of [.7,.9,1.1])cone(p,accent,0,y,-.27,.065,.15).rotation.x=-.8;badge(p,0,1.16,.27)}
}
function gnome(rig,p,skin){const [,coat,hat,beard]=skin;
 sphere(p,coat,0,.83,0,.36,.43,.29);for(let x of [-.18,.18])rig.legs.push(boot(p,x,'#705a4c'));for(let x of [-.37,.37])mittenArm(rig,p,x,coat,'#c4ab85');
 const belt=ring(p,'#725b4f',0,.78,0,.31,.055);belt.rotation.x=Math.PI/2;box(p,gold,0,.78,.307,.14,.12,.035);box(p,coat,0,.78,.332,.075,.06,.016);
 for(let y of [.96,1.12])sphere(p,gold,0,y,.285,.032);box(p,'#95795c',.3,.72,.05,.2,.27,.15);
 const head=group(p,0,1.43,0);rig.head=head;sphere(head,'#dfb997',0,0,0,.29,.27,.25);
 for(let x of [-.29,.29])sphere(head,'#d5a88c',x,-.02,0,.07,.09,.06);
 eye(rig,head,-.09,.03,.245,.05,'#718f99');eye(rig,head,.09,.03,.245,.05,'#718f99');sphere(head,'#d9aa8d',0,-.025,.3,.085,.075,.075);
 for(let i=0;i<7;i++){const x=(i-3)*.07;sphere(head,beard,x,-.18-Math.cos(x*5)*.045,.2,.075,.18-Math.abs(x)*.25,.095)}
 for(let sign of [-1,1])curve(head,ivory,[[sign*.025,-.065,.3],[sign*.1,-.085,.325],[sign*.16,-.06,.28]],.035);
 if(rig.skinIndex===0){
 const cap=group(head,0,.14,-.035);const c=cone(cap,hat,0,.33,0,.34,.86);c.rotation.z=-.16;sphere(cap,hat,-.07,.68,0,.12,.16,.12);sphere(cap,ivory,-.1,.81,0,.075);
 const rim=ring(cap,hat,0,-.005,0,.3,.06);rim.rotation.x=Math.PI/2;badge(cap,.16,.15,.23);rig.scarves.push(cap);
 const lantern=group(p,-.45,.65,.1);box(lantern,gold,0,0,0,.16,.22,.14);sphere(lantern,'#ffe5ac',0,0,.075,.055,.08,.025);ring(lantern,gold,0,.17,0,.075,.014);
 }
}
// Costumes change the geometry, headwear and carried objects, not just the palette.
function cape(rig,p,c,edge,width=.78,length=.86){
 const g=group(p,0,1.26,-.32),sh=new THREE.Shape();sh.moveTo(-.17,0);sh.quadraticCurveTo(-.26,-length*.5,-width/2,-length);sh.quadraticCurveTo(0,-length-.08,width/2,-length);sh.quadraticCurveTo(.26,-length*.5,.17,0);sh.closePath();
 const geo=new THREE.ExtrudeGeometry(sh,{depth:.045,bevelEnabled:true,bevelSize:.015,bevelThickness:.015,bevelSegments:2});geo.userData.transient=true;mesh(geo,c,g,0,0,0);
 curve(g,edge,[[-width/2,-length,.055],[0,-length-.05,.055],[width/2,-length,.055]],.022);rig.scarves.push(g);return g;
}
function backpack(p,c,trim,roll=true){
 box(p,c,0,.98,-.36,.44,.53,.23);sphere(p,c,0,1.22,-.36,.22,.11,.14);box(p,trim,0,.88,-.49,.28,.2,.06);badge(p,0,.94,-.53);
 for(let x of [-.2,.2]){box(p,trim,x,1.03,.22,.045,.45,.04);curve(p,trim,[[x,.85,.2],[x,1.24,.15],[x,1.28,-.35]],.025)}
 if(roll){const blanket=cyl(p,trim,0,1.38,-.37,.11,.57);blanket.rotation.z=Math.PI/2;for(let x of [-.16,.16])box(p,gold,x,1.39,-.485,.035,.15,.025)}
}
function crown(p,y=.27,r=.26){const rim=ring(p,gold,0,y,0,r,.037);rim.rotation.x=Math.PI/2;for(let i=0;i<6;i++){const a=i/6*Math.PI*2;cone(p,gold,Math.cos(a)*r,y+.12,Math.sin(a)*r,.055,.22);sphere(p,'#a6d9df',Math.cos(a)*r,y+.24,Math.sin(a)*r,.027)}badge(p,0,y,.27)}
function wizardHat(p,c,accent){cyl(p,c,0,.23,0,.39,.055);const point=cone(p,c,-.045,.56,-.02,.285,.72);point.rotation.z=.12;const band=ring(p,accent,0,.31,0,.24,.035);band.rotation.x=Math.PI/2;sphere(p,gold,-.09,.92,-.02,.045);badge(p,.05,.38,.24)}
function strawHat(p,c){cyl(p,c,0,.26,0,.43,.045);sphere(p,c,0,.34,-.015,.29,.15,.26);const band=ring(p,'#8e7757',0,.32,0,.28,.025);band.rotation.x=Math.PI/2;for(let i=0;i<10;i++){let a=i/10*Math.PI*2;curve(p,'#d9bf85',[[Math.cos(a)*.2,.4,Math.sin(a)*.18],[Math.cos(a)*.29,.29,Math.sin(a)*.26],[Math.cos(a)*.4,.285,Math.sin(a)*.4]],.006)}}
function staff(p,c){cyl(p,'#8f7158',.47,1.12,.15,.026,1.5);sphere(p,c,.47,1.98,.15,.105,.14,.105);for(let dx of [-.075,.075])curve(p,gold,[[.47+dx,1.86,.15],[.47+dx*1.6,2.01,.15],[.47+dx,2.12,.15]],.018);ring(p,gold,.47,1.96,.15,.14,.018)}
function apron(p,c,trim,width=.43){box(p,c,0,.88,.292,width,.59,.065);sphere(p,c,0,1.16,.29,width/2,.1,.045);for(let x of [-width*.35,width*.35])box(p,trim,x,1.23,.245,.04,.22,.04);box(p,trim,0,.77,.334,width*.65,.16,.03);for(let x of [-.07,.07])box(p,gold,x,.78,.353,.014,.1,.012)}
function goggles(p){const band=ring(p,'#8a7057',0,.2,-.01,.3,.018);band.rotation.x=Math.PI/2;for(let x of [-.11,.11]){ring(p,gold,x,.2,.27,.09,.021);sphere(p,'#a5cfdb',x,.2,.274,.072,.072,.015)}box(p,gold,0,.2,.275,.055,.02,.025)}
function mailBag(p,c){curve(p,'#b89770',[[-.23,1.25,-.03],[0,1.04,.27],[.26,.68,.18]],.025);box(p,c,.29,.7,.08,.28,.31,.16);box(p,'#d6bd91',.29,.82,.16,.3,.1,.025);box(p,'#f3e8d0',.29,.95,.1,.19,.15,.02);curve(p,'#c6aa88',[[.2,1.01,.115],[.29,.95,.12],[.38,1.01,.115]],.008);badge(p,.29,.74,.18)}
function wateringCan(p,c){cyl(p,c,.48,.68,.12,.13,.22);ring(p,gold,.48,.88,.12,.12,.02);curve(p,c,[[.58,.65,.12],[.67,.75,.13],[.73,.85,.13]],.035);sphere(p,gold,.74,.87,.13,.06,.025,.06)}
function shield(p,c){sphere(p,gold,-.48,.9,.17,.22,.33,.06);sphere(p,c,-.48,.9,.225,.18,.28,.04);for(let a of [0,Math.PI/3,Math.PI*2/3]){const m=box(p,ivory,-.48,.9,.27,.022,.28,.02);m.rotation.z=a}sphere(p,gold,-.48,.9,.285,.04,.04,.015)}
function outfit(rig,p,id,index,skin){const [,main,accent]=skin,head=rig.head;rig.outfit=skin[0];
 if(id==='girl'){
  if(index===0){backpack(p,main,accent);box(p,ivory,0,.76,.277,.15,.035,.022)}
  if(index===1){cone(p,accent,0,.6,0,.44,.69);cone(p,main,0,.81,0,.39,.44);const hem=ring(p,gold,0,.31,0,.4,.022);hem.rotation.x=Math.PI/2;crown(head);cape(rig,p,main,ivory,.72,.88);for(let i=0;i<7;i++)sphere(p,ivory,(i-3)*.045,1.2,.247,.023);sphere(head,main,.26,.02,-.04,.09,.06,.07)}
  if(index===2){wizardHat(head,main,gold);cape(rig,p,main,accent,.85,.94);staff(p,'#b8a4d6');box(p,'#8d745c',-.3,.78,.08,.2,.29,.12);box(p,accent,-.3,.78,.15,.17,.25,.018);badge(p,-.3,.8,.17)}
 }else if(id==='boy'){
  if(index===0){backpack(p,'#8b8062',accent);mailBag(p,main)}
  if(index===1){box(p,accent,0,.95,.27,.42,.55,.055);box(p,main,0,.96,.31,.05,.5,.018);cape(rig,p,main,gold,.68,.72);sphere(head,main,0,.25,-.03,.31,.12,.27);curve(head,ivory,[[.17,.29,.04],[.23,.46,.04],[.19,.66,.02]],.025);badge(p,0,1.12,.323)}
  if(index===2){crown(head);cape(rig,p,main,ivory,.8,.94);cone(p,main,0,.69,0,.31,.73);for(let y of [.7,.85,1])sphere(p,gold,.06,y,.3,.025);box(p,accent,.18,1.18,.18,.2,.12,.05);sphere(p,'#a7d1dc',.18,1.18,.22,.045)}
 }else if(id==='cat'){
  if(index===0){mailBag(p,'#a6815c');sphere(head,accent,0,.32,-.05,.28,.09,.24);box(head,gold,0,.31,.2,.13,.05,.02)}
  if(index===1){crown(head,.3,.28);cape(rig,p,accent,ivory,.89,.93);const fur=ring(p,ivory,0,1.23,0,.27,.075);fur.rotation.x=Math.PI/2;box(p,gold,0,.95,.266,.17,.21,.03);badge(p,0,1.14,.3)}
  if(index===2){wizardHat(head,accent,gold);cape(rig,p,accent,main,.8,.86);staff(p,'#c6d9f0');for(let x of [-.12,.12])sphere(p,gold,x,1.02,.249,.025);badge(p,0,1.2,.29)}
 }else if(id==='dragon'){
  if(index===0){strawHat(head,'#c9ac71');apron(p,'#9b9f70',accent,.48);wateringCan(p,'#7caaa7');box(p,'#b39464',-.31,.78,.04,.2,.3,.15);sphere(p,main,-.31,.91,.12,.045)}
  if(index===1){sphere(p,'#a9bdcd',0,.91,.235,.29,.34,.12);sphere(p,accent,0,.92,.35,.17,.23,.035);for(let x of [-.34,.34])sphere(p,'#b9ccda',x,1.12,0,.15,.13,.16);sphere(head,'#a8bdce',0,.2,-.08,.345,.17,.24);box(head,gold,0,.21,.2,.51,.065,.09);shield(p,main);badge(p,0,1.03,.398)}
  if(index===2){goggles(head);scarf(rig,p,accent,1.25);backpack(p,'#977b5e',accent);curve(p,'#bca477',[[-.24,1.22,.12],[0,1,.29],[.25,.78,.19]],.028);badge(p,0,1,.32)}
 }else if(id==='lizard'){
  if(index===0){cape(rig,p,main,accent,.62,.75);backpack(p,'#a28e65',accent,false);box(p,'#e4d7b8',.42,.84,.12,.25,.3,.025);for(let y of [.76,.83,.9])box(p,'#899f83',.42,y,.14,.17,.012,.008)}
  if(index===1){apron(p,'#64819a',gold,.4);goggles(head);for(let x of [-.14,.14])box(p,'#6c8ea0',x,.55,0,.2,.26,.29);const belt=ring(p,'#a2825b',0,.73,0,.255,.035);belt.rotation.x=Math.PI/2;box(p,'#94734e',-.28,.74,0,.15,.21,.14);cyl(p,'#a8b7bd',-.31,.85,.12,.025,.28);const jaw=ring(p,'#a8b7bd',-.31,1.02,.12,.055,.018);box(p,'#c4b897',.28,.8,.12,.11,.07,.07)}
  if(index===2){sphere(head,accent,0,.24,-.02,.33,.14,.29);const wrap=ring(head,'#e8dcc2',0,.24,0,.3,.043);wrap.rotation.x=Math.PI/2;scarf(rig,p,'#e3cfaa',1.22);cape(rig,p,'#d1b78e',accent,.66,.8);sphere(p,accent,.29,.75,.05,.11,.17,.08);curve(p,'#a2835e',[[.25,1.22,0],[.28,1,.12],[.29,.84,.05]],.022)}
 }else if(id==='gnome'){
  if(index===0){apron(p,'#a48362',gold,.5);for(let x of [-.13,.13])box(p,'#796044',x,.8,.355,.11,.15,.025);cyl(p,'#b5bdbe',.25,1.14,.29,.02,.28);sphere(p,'#8d7151',.25,1.31,.29,.07,.035,.025)}
  if(index===1){apron(p,'#f3eee1',accent,.54);box(p,'#eae4d7',0,1.06,.29,.48,.26,.07);for(let x of [-.12,.12])for(let y of [1.01,1.12])sphere(p,'#747d86',x,y,.334,.022);cyl(head,'#f4f0e5',0,.3,-.03,.26,.29);for(let i=0;i<5;i++){const a=i/5*Math.PI*2;sphere(head,ivory,Math.cos(a)*.13,.48,Math.sin(a)*.12-.03,.15,.17,.14)}cyl(p,'#997451',-.44,.99,.14,.025,.59);sphere(p,'#bea17a',-.44,1.3,.14,.07,.1,.025);sphere(p,'#ded4bf',-.44,1.3,.159,.05,.075,.009)}
  if(index===2){strawHat(head,'#c9ad74');apron(p,'#78978a',gold,.51);backpack(p,'#a88b63',accent,false);cyl(p,'#997652',-.45,1.03,.13,.025,.95);sphere(p,'#92a7a5',-.45,.47,.13,.105,.14,.025);sphere(p,'#e1cda8',.34,.78,.15,.1,.13,.08)}
 }
}

function batchParts(root){
 for(const child of [...root.children])if(child.isGroup)batchParts(child);
 const bins=new Map();for(const child of [...root.children])if(child.isMesh){child.updateMatrix();const g=child.geometry.index?child.geometry.toNonIndexed():child.geometry.clone();g.applyMatrix4(child.matrix);let bin=bins.get(child.material);if(!bin){bin=[];bins.set(child.material,bin)}bin.push(g);root.remove(child);if(child.geometry.userData.transient)child.geometry.dispose()}
 for(const [m,gs] of bins){const size=gs.reduce((n,g)=>n+g.attributes.position.array.length,0),positions=new Float32Array(size),normals=new Float32Array(size);let offset=0;for(const g of gs){positions.set(g.attributes.position.array,offset);normals.set(g.attributes.normal.array,offset);offset+=g.attributes.position.array.length;g.dispose()}const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));geometry.setAttribute('normal',new THREE.BufferAttribute(normals,3));geometry.userData.transient=true;const mesh=new THREE.Mesh(geometry,m);mesh.castShadow=mesh.receiveShadow=true;root.add(mesh)}
}
export function createCharacter(id='girl',skinIndex=0){const definition=characterCatalog.find(c=>c.id===id)||characterCatalog[0],skin=definition.skins[skinIndex]||definition.skins[0],root=new THREE.Group();const rig={root,legs:[],arms:[],eyes:[],tails:[],wings:[],scarves:[],head:null,skinIndex};if(id==='cat')cat(rig,root,skin);else if(id==='dragon'||id==='lizard')dragon(rig,root,skin,id==='lizard');else if(id==='gnome')gnome(rig,root,skin);else human(rig,root,skin,id==='boy');outfit(rig,root,id,skinIndex,skin);batchParts(root);return rig}
export function disposeCharacter(rig){rig?.root.traverse(o=>{if(o.isMesh&&o.geometry.userData.transient)o.geometry.dispose()})}
export function animateCharacter(rig,time,walking=false){if(!rig)return;if(rig.head){rig.head.rotation.z=Math.sin(time*1.5)*.025;rig.head.rotation.y=Math.sin(time*.7)*.035}const blink=time%5.3,open=blink<.14?.15:1;rig.eyes.forEach(e=>e.scale.y=open);rig.tails.forEach((g,i)=>g.rotation.y=Math.sin(time*2.2+i)*.22);rig.wings.forEach((g,i)=>g.rotation.y=Math.sin(time*(walking?6:2.1)+i*.5)*.15);rig.scarves.forEach((g,i)=>g.rotation.z=Math.sin(time*2+i)*.035);rig.arms.forEach((g,i)=>g.rotation.x=walking?Math.sin(time*9+i*Math.PI)*.28:Math.sin(time*1.6+i)*.035)}
