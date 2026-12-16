// Coordinates are fractions of the complete, uncropped 1536 × 1024 illustration.
export const differenceScenes={
 begin:{title:'Мастерская в розовом саду',regions:[
  {word:'frame',label:'Рама окна',box:[.255,.32,.10,.08]},
  {word:'robot',label:'Пуговица робота',box:[.249,.577,.035,.057]},
  {word:'rose',label:'Роза в середине',box:[.410,.438,.116,.124]},
  {word:'lynx',label:'Шарф рыси',box:[.607,.51,.15,.19]},
  {word:'radio',label:'Ручка радио',box:[.042,.611,.124,.062]},
  {word:'rocket',label:'Нос ракеты',box:[.85,.174,.10,.11]},
  {word:'fish',label:'Полоска рыбы',box:[.843,.78,.058,.084]}
 ]},
 middle:{title:'Зимний двор фермы',regions:[
  {word:'cow',label:'Бант коровы',box:[.182,.365,.112,.19]},
  {word:'kangaroo',label:'Шарф кенгуру',box:[.584,.283,.108,.205]},
  {word:'feather',label:'Перо сороки',box:[.785,.151,.053,.092]},
  {word:'drum',label:'Палочка барабана',box:[.482,.617,.158,.09]},
  {word:'currant',label:'Кисть смородины',box:[.756,.612,.059,.127]},
  {word:'cow',label:'Окно рядом с коровой',box:[.08,.242,.062,.032]},
  {word:'corn',label:'Кукуруза в середине',box:[.263,.647,.044,.155]}
 ]},
 both:{title:'Музыка в замковом саду',regions:[
  {word:'pirate',label:'Лента на шляпе пирата',box:[.021,.151,.092,.146]},
  {word:'guitar',label:'Отверстие гитары',box:[.169,.38,.046,.082]},
  {word:'fish',label:'Украшение под рыбой',box:[.441,.666,.068,.084]},
  {word:'rose',label:'Белая роза',box:[.675,.274,.075,.088]},
  {word:'robot',label:'Антенна робота',box:[.863,.459,.039,.064]},
  {word:'corn',label:'Кукуруза в корзине',box:[.181,.719,.049,.128]},
  {word:'panther',label:'Ошейник пантеры',box:[.814,.332,.058,.05]}
 ]}
};
// Ten distinct combinations, five subtle details in every horizontal pair.
export const differenceSets=[[0,1,2,3,4],[0,2,3,5,6],[1,2,4,5,6],[0,1,3,4,6],[0,2,3,4,5],[1,2,3,5,6],[0,1,2,4,6],[0,1,4,5,6],[1,3,4,5,6],[0,2,4,5,6]];
