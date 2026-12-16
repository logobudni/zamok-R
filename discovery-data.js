export const libraryBooks=[
 ['mermaid','Русая русалка','begin'],['shirt','Роскошная рубашка','begin'],['robot','Разумный робот','begin'],['rose','Розовая роза','begin'],['lynx','Рыжая рысь','begin'],['fish','Радужная рыба','begin'],['fisherman','Радостный рыбак','begin'],['fishing','Ранняя рыбалка','begin'],['market','Рыбный рынок','begin'],['ore','Рубиновая руда','begin'],['pirate','Вороватый пират','middle'],['drummer','Хмурый барабанщик','middle'],['cow','Серая корова','middle'],['dress','Дорогой сарафан','middle'],['caramel','Карамельная гора','middle']
].map(([id,name,position])=>({id,name,position,image:`assets/books/${id}.jpg`}));
export const plantCards=[
 ['chamomile','Ромашка','Цветок с белыми лепестками и жёлтой серединкой.'],['willow','Ракита','Дерево с длинными узкими листьями.'],['romulea','Ромулея','Небольшое растение с яркими цветками и узкими листьями.'],['ranunculus','Ранункулюс','Садовый лютик с пышными многослойными цветками.'],['raphia','Рафия','Пальма с длинными перистыми листьями.'],['arugula','Руккола','Растение с резными зелёными листьями.'],['rhodocactus','Родокактус','Листовой кактус с колючками и розовыми цветками.'],['hornwort','Роголистник','Водное растение с тонкими ветвистыми листьями.'],['rue','Рута','Растение с сизо-зелёными листьями и жёлтыми цветками.'],['ravenea','Равенея','Пальма с раскидистой кроной.'],['rambutan','Рамбутан','Тропическое дерево с красными мохнатыми плодами.'],['ruellia','Руэллия','Растение с лиловыми цветками, похожими на воронки.']
].map(([id,name,description])=>({id,name,description,position:'begin',image:`assets/plants/${id}.jpg`}));
plantCards.push(...[
 ['peas','Горох'],['currant','Смородина'],['fern','Папоротник'],['corn','Кукуруза'],['cloudberry','Морошка'],['caragana','Карагана'],['sakura','Сакура'],['amaranth','Амарант'],['aralia','Аралия'],['monstera','Монстера'],['guarana','Гуарана']
].map(([id,name])=>({id,name,position:'middle',image:`assets/plants/${id}.jpg`})));
export const menuDishes=[
 ['crayfish','Раки','begin'],['fish-soup','Рыбный суп','begin'],['doughnuts','Румяные пончики','begin'],['fish-vegetables','Рыба с овощами','begin'],['ratatouille','Рататуй','begin'],['stew','Рагу из рыбы','begin'],['cheeses','Сыры','middle'],['dried-apricots','Курага','middle'],['currant-mousse','Смородиновый мусс','middle'],['berry-icecream','Ягодное мороженое','middle'],['pie','Пирог с курагой','middle'],['corn-porridge','Кукурузная каша','middle']
].map(([id,name,position])=>({id,name,position,image:`assets/menu/${id}.jpg`}));
export const globeCountries=[
 ['RUS','Россия','begin',90,61],['ROU','Румыния','begin',25,46],['RWA','Руанда','begin',30,-2],
 ['IRN','Иран','middle',54,32],['IRQ','Ирак','middle',44,33],['PER','Перу','middle',-75,-10],['BDI','Бурунди','middle',30,-3.3],['PRY','Парагвай','middle',-58,-23],['MAR','Марокко','middle',-7,32],['CMR','Камерун','middle',12,6],['BLR','Беларусь','middle',28,54],['NIC','Никарагуа','middle',-85,13],['HND','Гондурас','middle',-86,15],['URY','Уругвай','middle',-56,-33],['SAU','Саудовская Аравия','middle',45,24],['ARE','Объединённые Арабские Эмираты','middle',54,24]
].map(([id,name,position,lon,lat])=>({id,name,position,lon,lat}));
export const discoveryCatalog={books:libraryBooks,plants:plantCards,menu:menuDishes,globe:globeCountries};
