// Coordinates are fractions of the complete, uncropped 1536 × 1024 illustration.
export const differenceScenes={
 begin:{title:'Мастерская в розовом саду',changes:[0,1,4,5,6],regions:[
  {word:'frame',label:'Рама окна',box:[.255,.32,.10,.08]},
  {word:'robot',label:'Пуговица робота',box:[.249,.577,.035,.057]},
  {word:'rose',label:'Роза в середине',box:[.410,.438,.116,.124]},
  {word:'lynx',label:'Шарф рыси',box:[.607,.51,.15,.19]},
  {word:'radio',label:'Ручка радио',box:[.042,.611,.124,.062]},
  {word:'rocket',label:'Нос ракеты',box:[.85,.174,.10,.11]},
  {word:'fish',label:'Полоска рыбы',box:[.843,.78,.058,.084]}
 ]},
 middle:{title:'Зимний двор фермы',changes:[0,2,3,4,6],regions:[
  {word:'cow',label:'Бант коровы',box:[.182,.365,.112,.19]},
  {word:'kangaroo',label:'Шарф кенгуру',box:[.584,.283,.108,.205]},
  {word:'feather',label:'Перо сороки',box:[.785,.151,.053,.092]},
  {word:'drum',label:'Палочка барабана',box:[.482,.617,.158,.09]},
  {word:'currant',label:'Кисть смородины',box:[.756,.612,.059,.127]},
  {word:'cow',label:'Окно рядом с коровой',box:[.08,.242,.062,.032]},
  {word:'corn',label:'Кукуруза в середине',box:[.263,.647,.044,.155]}
 ]},
 both:{title:'Музыка в замковом саду',changes:[0,1,2,4,5],regions:[
  {word:'pirate',label:'Лента на шляпе пирата',box:[.021,.151,.092,.146]},
  {word:'guitar',label:'Отверстие гитары',box:[.169,.38,.046,.082]},
  {word:'fish',label:'Украшение под рыбой',box:[.441,.666,.068,.084]},
  {word:'rose',label:'Белая роза',box:[.675,.274,.075,.088]},
  {word:'robot',label:'Антенна робота',box:[.863,.459,.039,.064]},
  {word:'corn',label:'Кукуруза в корзине',box:[.181,.719,.049,.128]},
  {word:'panther',label:'Ошейник пантеры',box:[.814,.332,.058,.05]}
 ]}
};
// Five independent, localized edits per new card. All other pixels use the original scene.
Object.assign(differenceScenes,{
 bakery:{title:'Утро в пекарне',positions:['begin','middle','both'],material:[
  {name:'Рама',position:'begin'},{name:'Рукавица',position:'begin'},
  {name:'Круассан',position:'middle'},{name:'Фартук',position:'middle'},{name:'Пирог',position:'middle'}
 ],regions:[
  {label:'Птичка у окна',box:[.045,.402,.102,.119]},
  {label:'Вышивка на фартуке',box:[.472,.450,.068,.087]},
  {label:'Рукавица у печи',box:[.699,.327,.088,.232]},
  {label:'Круассан в середине тарелки',box:[.363,.739,.139,.157]},
  {label:'Украшение пирога',box:[.695,.735,.087,.107]}
 ]},
 beach:{title:'День на пляже',positions:['begin','middle','both'],material:[
  {name:'Ракушка',position:'begin'},{name:'Рюкзак',position:'begin'},{name:'Ручка',position:'begin'},
  {name:'Ведро',position:'middle'},{name:'Краб',position:'middle'}
 ],regions:[
  {label:'Спиральная ракушка',box:[.048,.777,.128,.139]},
  {label:'Лопатка рядом с рюкзаком',box:[.886,.465,.079,.173]},
  {label:'Рисунок на кармане рюкзака',box:[.756,.452,.074,.092]},
  {label:'Ручка ведра',box:[.268,.495,.112,.104]},
  {label:'Вход в песочный замок',box:[.547,.588,.048,.077]}
 ]},
 studio:{title:'Мастерская художника',positions:['begin','middle','both'],material:[
  {name:'Рама',position:'begin'},{name:'Рисунок',position:'begin'},{name:'Рыжий кот',position:'begin'},
  {name:'Палитра',position:'middle'},{name:'Карандаш',position:'middle'},{name:'Картина',position:'middle'}
 ],regions:[
  {label:'Средняя кисточка',box:[.255,.216,.035,.215]},
  {label:'Краска на палитре',box:[.416,.453,.045,.053]},
  {label:'Небо на картине',box:[.709,.183,.105,.102]},
  {label:'Карандаш на полу',box:[.022,.790,.193,.132]},
  {label:'Глаза рыжего кота',box:[.859,.444,.054,.047]}
 ]}
});
export const differenceSceneOrder=['bakery','beach','studio','begin','middle','both'];
export function differenceDeck(position='both'){
 return differenceSceneOrder.filter(id=>position==='both'||differenceScenes[id].positions?.includes(position)||id===position);
}
