// The painted atlas is original artwork. Text remains separate for crisp, accessible labels.
const cells={crown:[0,0],map:[1,0],avatar:[2,0],book:[3,0],coin:[0,1],speaker:[1,1],help:[2,1],stairs:[3,1],door:[0,2],camera:[1,2],plus:[2,2],minus:[3,2],close:[0,3],speech:[1,3],palette:[2,3],flower:[3,3]};
export function icon(name,extra=''){const [x,y]=cells[name]||cells.book;return `<span class="painted-icon ${extra}" style="--ix:${x*100/3}%;--iy:${y*100/3}%" aria-hidden="true"></span>`}
export function roomIcon(name){return /сад/.test(name)?'flower':/лестнич|галере/i.test(name)?'stairs':/Библиотек/.test(name)?'book':/башня/.test(name)?'stairs':/Обсерватор|балкон/.test(name)?'camera':/спальн|Детск/.test(name)?'avatar':/Трон/.test(name)?'crown':'door'}
export function taskIcon(mode){return {syllables:'book',plural:'speech',count:'coin',dobble:'camera',mine:'avatar',sudoku:'book',chain:'speech',kind:'flower',battle:'coin',tictactoe:'crown'}[mode]||'book'}
