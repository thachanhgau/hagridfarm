// «Tuần lễ của bác Hagrid» (plan 24/12/2026 §11; server functions/games/garden-week-core.js): the tab «Tuần này» of the
// mission dialog. The server owns the theme, every count, the answers and the chests; this draws snapshot.week and sends
// {action:'week', op, week, index|chest|item}. Loaded on the first snapshot that carries a week.
import {el, itemDisplayName, num, visualItemIcon} from './ui-utils.mjs?v=27.1.23';
import {iconButton, pixelIcon} from './pixel-icons.mjs?v=27.1.23';
import {runtimeImageUrl} from './runtime-image-url.mjs?v=27.1.23';
import {BOOK_ICONS} from './book-art.mjs?v=27.1.23';
import {CELLS, TRAITS, planState} from './greenhouse-rules.mjs?v=27.1.23';

const DAY = 86_400_000, VN = 7 * 3_600_000;
const DAY_NAMES = Object.freeze(['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']);
/** What hides in the garden in a «Săn tìm» week (theme id = species id; a thing has an icon of its own until it is drawn). */
const HIDDEN = Object.freeze({
 niffler: {name: 'Đào mỏ', unit: 'con', did: 'bắt'}, bowtruckle: {name: 'Que Xạo', unit: 'con', did: 'bắt'},
 luna: {name: 'đồ của Luna', unit: 'món', did: 'lượm', icon: 'letter'}, monsterbook: {name: 'Quái Thư', unit: 'cuốn', did: 'vuốt gáy', icon: 'book'},
});
const hiddenOf = id => HIDDEN[id] || {name: '', unit: 'con', did: 'bắt'};
/** The picture of a hidden thing on the map, 64 × 64 like a creature's; null for a creature. */
export const hiddenArt = id => HIDDEN[id]?.icon ? {file: `environment/week/hidden-${id}.png`, width: 64, height: 64, pivotX: 32, pivotY: 52} : null;
/** «một con Đào mỏ», «một món đồ của Luna». */
export const hiddenName = id => `${hiddenOf(id).unit} ${hiddenOf(id).name}`.trim();
/** A «Chọn một» week feeds something, except the lucky one. */
const feeds = id => id !== 'felix';
const plain = text => String(text || '').replace(/^\s*Con thân mến!\s*/, '').replace(/\s*—\s*Hagrid\s*$/, '');

/** The week's letter for showHagridLetter; once seven tasks are done its closing lines follow. */
export const weekLetter = view => ({greeting: 'Con thân mến!', mode: 'gift',
 letter: {paragraphs: [plain(view.letter), ...(view.closing ? [plain(view.closing)] : [])], signature: 'Hagrid'}});
export const closingLetter = closing => ({greeting: '', mode: 'gift', letter: {paragraphs: [plain(closing)], signature: 'Hagrid'}});

/** The one gift of a week's rule: {boost, spring}. */
const giftText = g => `${g.boost} Nước phép, ${g.spring} Nước suối thần`;
const nightReady = n => Boolean(n && !n.paid && n.nights >= n.goal);
/** Something to take now: a finished task, a chest, a finished hard task, the gift of «Ca đêm». */
export const weekReady = view => Boolean(view && ([...view.tasks, ...(view.hard || [])].some(t => t.done && !t.claimed) || view.chests.some(c => c.ready) || nightReady(view.night)));
/** The view belongs to an earlier VN day than `now`: a task or a new hiding place is waiting on the server. */
export const weekStale = (view, now) => Boolean(view && Math.floor((now - (view.endsAt - 7 * DAY)) / DAY) > view.day);

/** Where the day's creature hides: `spot` 0–11 is a cell of a 4 × 3 grid over the opened land, then the nearest free tile.
 * `problemAt(col, row)` is decorSpotProblem for 1×1 ('' = free). A garden with no free tile nearby still shows it at home. */
export function hiddenSpot(spot, stage, problemAt) {
 const home = {col: Math.round((spot % 4 + 0.5) / 4 * (stage.right - 2)), row: Math.round((Math.floor(spot / 4) + 0.5) / 3 * (stage.bottom - 2)) + 1};
 for (let ring = 0; ring <= 12; ring++) for (let dr = -ring; dr <= ring; dr++) for (let dc = -ring; dc <= ring; dc++) {
  if (Math.max(Math.abs(dc), Math.abs(dr)) === ring && !problemAt(home.col + dc, home.row + dr)) return {col: home.col + dc, row: home.row + dr};
 }
 return home;
}

const bar = (n, m) => el('span', {class: 'today-bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(m), 'aria-valuenow': String(n)},
 [el('i', {style: `width:${Math.round(Math.min(1, n / m) * 100)}%`})]);
const names = ids => ids.map(id => itemDisplayName(id, id)).join(', ');

function taskRow(task, claim) {
 const act = task.done && !task.claimed;
 return el('li', {class: 'works-cell week-task' + (task.claimed ? ' is-done' : act ? ' is-ready' : '')}, [
  el('span', {class: 'week-task-label', text: task.label}),
  act ? iconButton('check', `${task.kind === 'deliver' ? 'Giao' : 'Xong'}: ${task.label}`, claim, {text: task.kind === 'deliver' ? 'Giao' : 'Xong', class: 'primary'})
   : task.claimed ? el('span', {class: 'week-task-done', 'aria-label': 'Đã xong'}, [pixelIcon('check', 2)])
   : el('b', {text: `${num(task.current)}/${num(task.target)}`}),
  task.claimed || act ? null : bar(task.current, task.target),
 ]);
}

function chestCell(chest, claim) {
 const art = chest.decor ? el('img', {src: runtimeImageUrl(`./decor-assets/native/${chest.decor}.png`), alt: '', draggable: 'false'})
  : pixelIcon(chest.boost ? 'boost' : 'seed', 2);
 const inner = [el('span', {class: 'week-chest-art'}, [art]), el('strong', {text: chest.label}),
  el('small', {text: chest.claimed ? 'Đã mở' : chest.ready ? 'Mở' : `${chest.at} việc`})];
 return chest.ready ? el('button', {type: 'button', class: 'week-chest primary', 'aria-label': `Mở rương ${chest.at} việc: ${chest.label}`, onclick: claim}, inner)
  : el('div', {class: 'week-chest' + (chest.claimed ? ' is-done' : '')}, inner);
}

const cellHead = (title, small) => el('div', {class: 'works-cell-head'}, [el('strong', {text: title}), el('small', {text: small})]);
const clock = at => { const t = new Date(at + VN); return `${t.getUTCHours()}:${String(t.getUTCMinutes()).padStart(2, '0')}`; };
const vnDayOf = at => Math.floor((at + VN) / DAY);
/** Three foods out of Kho, a button each. `why(food)` = a word when it may not be chosen now. */
function foodRow(foods, ctx, verb, op, why = () => '') {
 const have = ctx.inventory();
 return el('div', {class: 'week-foods'}, foods.map(p => el('button', {type: 'button', class: 'week-food', disabled: Boolean(why(p)) || (have[p.item] || 0) < p.n,
  'aria-label': `${verb} ${p.n} ${itemDisplayName(p.item, p.item)}`, onclick: () => ctx.act({op, item: p.item})},
 [visualItemIcon(ctx.items, p.item, {size: 32}), el('strong', {text: itemDisplayName(p.item, p.item)}), el('small', {text: why(p) || `${num(have[p.item] || 0)}/${p.n}`})])));
}

/** «Nuôi lớn»: how far it has grown, then today's meal or the hour of the next one. */
function growCell(view, ctx) {
 const g = view.grow, next = g.nextAt > ctx.now ? g.nextAt : 0;
 const wait = next >= view.endsAt ? 'Tuần này ăn đủ rồi' : `${vnDayOf(next) > vnDayOf(ctx.now) ? 'Mai ăn' : 'Ăn'} tiếp từ ${clock(next)}`;
 return el('div', {class: 'works-cell'}, [cellHead(g.name, `Bữa ${g.meals}/${g.goal}`), el('p', {class: 'week-stage', text: g.text}), bar(Math.min(g.meals, g.goal), g.goal),
  next ? el('small', {class: 'week-wait', text: wait}) : foodRow(g.foods, ctx, 'Cho ăn', 'grow', p => p.item === g.last ? 'Vừa ăn' : '')]);
}

/** «Xếp luống»: the layout being tried, kept while the dialog redraws; a new day starts empty. */
const laid = {key: '', cells: [], pick: null};
function bedCell(view, ctx, line) {
 const b = view.bed, key = `${view.week}:${view.day}`, plant = id => b.tray.find(p => p.id === id);
 const art = (id, size) => el('img', {src: runtimeImageUrl(`./${BOOK_ICONS[plant(id).trait]}`), alt: '', width: size, height: size, draggable: 'false'});
 if (b.today !== null) return line([pixelIcon(b.today ? 'star' : 'check', 2)], b.today ? 'Khay hôm nay Xuất sắc' : 'Đã xếp khay hôm nay', `Xuất sắc ${b.best}/${b.goal}`);
 if (laid.key !== key) Object.assign(laid, {key, cells: Array(CELLS).fill(null), pick: b.tray[0].id});
 const box = el('div', {class: 'works-cell week-bed'}), left = id => plant(id).n - laid.cells.filter(x => x === id).length;
 const tap = i => {
  if (laid.cells[i]) { laid.pick = laid.cells[i]; laid.cells[i] = null; } else if (left(laid.pick)) laid.cells[i] = laid.pick;
  if (!left(laid.pick)) laid.pick = b.tray.find(p => left(p.id))?.id ?? laid.pick;
  draw();
 };
 const draw = () => {
  const state = planState(laid.cells, b.tray), rest = b.tray.reduce((n, p) => n + left(p.id), 0), empty = !laid.cells.some(Boolean);
  const say = empty ? 'Chọn cây rồi chạm vào ô' : state.best && rest ? `Còn ${rest} cây` : state.text;
  box.replaceChildren(cellHead('Khay hôm nay', `Xuất sắc ${b.best}/${b.goal}`),
   el('div', {class: 'week-bed-cells', role: 'group', 'aria-label': 'Luống ba hàng ba ô'}, laid.cells.map((id, i) => el('button', {type: 'button', class: 'week-bed-cell' + (state.happy[i] === false ? ' is-sad' : ''),
    'aria-label': `Ô ${i + 1}: ${id ? plant(id).label : 'trống'}`, onclick: () => tap(i)}, id ? [art(id, 64)] : []))),
   el('p', {class: 'week-stage', role: 'status', text: say}),
   el('div', {class: 'greenhouse-tray', role: 'radiogroup', 'aria-label': 'Cây trong khay'}, b.tray.map(p => el('button', {type: 'button', role: 'radio', class: 'week-food greenhouse-seed', 'aria-checked': String(laid.pick === p.id), disabled: !left(p.id),
    'aria-label': `${p.label}, còn ${left(p.id)} cây. ${TRAITS[p.trait].rule}`, onclick: () => { laid.pick = p.id; draw(); }}, [art(p.id, 40), el('strong', {text: p.label}), el('small', {text: `${left(p.id)} cây`})]))),
   el('div', {class: 'greenhouse-acts'}, [empty ? null : iconButton('replay', 'Xếp lại từ đầu', () => { laid.key = ''; box.replaceWith(bedCell(view, ctx, line)); }, {text: 'Xếp lại'}),
    rest ? null : iconButton('check', state.best ? 'Nộp khay Xuất sắc' : 'Nộp khay chưa Xuất sắc', () => ctx.act({op: 'bed', cells: [...laid.cells]}), {text: state.best ? 'Nộp khay' : 'Nộp luôn', class: state.best ? 'primary' : ''})]));
 };
 draw();
 return box;
}

/** «Đua nhà»: what this member gave, the four houses (they come with a read) and what pays points. */
const WORTH = Object.freeze({gnome: 'Ném ma lùm', harvest: 'Gặt cây', craft: 'Chế biến', order: 'Đơn hàng', hard: 'Đơn khó'});
/** A hard order is an order too: its row shows both together. */
const worthOf = (worth, key) => worth[key] + (key === 'hard' ? worth.order || 0 : 0);
function raceCell(view, ctx) {
 const r = view.race, board = ctx.race()?.board || [], top = board[0]?.points || 0, house = r.house || ctx.house();
 return el('div', {class: 'works-cell'}, [cellHead(house ? `Con góp ${num(r.n)} điểm` : 'Chọn Nhà trong hồ sơ Mạng Floo', house ? `Hôm nay ${r.today}/${r.perDay}` : ''),
  board.length ? el('ol', {class: 'week-houses'}, board.map(row => el('li', {'data-house': row.house, class: row.house === house ? 'is-mine' : ''}, [el('strong', {text: row.label}), bar(row.points, top || 1), el('b', {text: num(row.points)})]))) : null,
  el('div', {class: 'week-worth'}, Object.keys(r.worth).map(key => el('span', {}, [el('small', {text: WORTH[key]}), el('b', {text: `+${worthOf(r.worth, key)}`})])))]);
}
/** The Monday after a race, for a member who scored: who won, and the gift. */
export function raceLetter(race) {
 const label = house => race.board.find(row => row.house === house)?.label || '', won = race.winners.includes(race.house);
 return {greeting: 'Con thân mến!', mode: 'gift', letter: {signature: 'Hagrid', paragraphs: [
  `Nhà ${race.winners.map(label).join(' và nhà ')} thắng cuộc đua tuần rồi.`,
  race.gift ? `Con góp ${num(race.n)} điểm. Bác gởi con ${giftText(race.gift)}.` : won ? `Con góp ${num(race.n)} điểm.` : `Con góp ${num(race.n)} điểm cho nhà ${label(race.house)}. Lần sau ráng nghen.`]}};
}

/** The week's own rule: foods to choose, the creature to look for, the two crops, the shared project, the visits, or one of the
 * four cells above. */
function ruleCell(view, ctx) {
 const line = (icons, title, small, action) => el('div', {class: 'works-cell week-rule'}, [
  el('span', {class: 'week-rule-art'}, icons), el('span', {class: 'week-rule-copy'}, [el('strong', {text: title}), small ? el('small', {text: small}) : null]), action]);
 const food = (id, size) => visualItemIcon(ctx.items, id, {size});
 if (view.rule === 'pick') {
  const answers = view.result?.answers;
  return el('div', {class: 'works-cell'}, [
   cellHead(feeds(view.id) ? 'Bữa hôm nay' : 'Linh tính hôm nay', view.result ? `Đúng ${view.result.right}/7` : view.today ? itemDisplayName(view.today, view.today) : 'Chọn một món'),
   view.today ? null : foodRow(view.picks, ctx, feeds(view.id) ? 'Cho ăn' : 'Chọn', 'pick'),
   el('div', {class: 'works-stamps week-days'}, DAY_NAMES.map((name, day) => {
    const item = view.picked[day];
    return el('span', {class: 'works-stamp' + (answers && answers[day] === item ? ' is-on' : '') + (day === view.day ? ' is-today' : '')}, [item ? food(item, 24) : el('i'), el('small', {text: name})]);
   })),
  ]);
 }
 if (view.rule === 'find') {
  const {unit, did, icon} = hiddenOf(view.id);
  return line([icon ? pixelIcon(icon, 2) : ctx.creature(view.id, 40)], `Đã ${did} ${view.found} ${unit}`, view.spot === null ? 'Hôm nay xong rồi' : `Hôm nay còn một ${unit}`,
   view.spot === null ? null : iconButton('map', `Đi tìm ${hiddenName(view.id)}`, () => ctx.go('hidden'), {text: 'Đi tìm'}));
 }
 if (view.rule === 'crops') return line(view.crops.map(id => food(id, 36)), names(view.crops), 'Gặt được gấp đôi nông sản', iconButton('sow', 'Gieo hạt', () => ctx.go('plant', view.crops[0]), {text: 'Gieo'}));
 if (view.rule === 'team') return line([pixelIcon('paw', 2)], 'Mỗi lượt chăm giúp tính hai', `Hôm nay còn ${view.helpsLeft} vườn`, iconButton('arrow', 'Đi thăm vườn', () => ctx.go('visits'), {text: 'Đi thăm'}));
 if (view.rule === 'grow') return growCell(view, ctx);
 if (view.rule === 'bed') return bedCell(view, ctx, line);
 if (view.rule === 'race') return raceCell(view, ctx);
 if (view.rule === 'night') {
  const {from, to, nights, goal, paid} = view.night, hour = new Date(ctx.now + VN).getUTCHours(), on = hour >= from || hour < to;
  return line([pixelIcon('clock', 2)], on ? `Ca đêm tới ${to}:00` : `Ca đêm từ ${from}:00`, paid ? 'Đã nhận quà' : `Làm vườn ${Math.min(nights, goal)}/${goal} đêm`,
   nightReady(view.night) ? iconButton('check', 'Nhận quà ca đêm', () => ctx.act({op: 'night'}), {text: 'Nhận', class: 'primary'}) : null);
 }
 const works = ctx.works();
 return line([pixelIcon('build', 2)], works?.project?.title || 'Công trình chung', works ? `Mốc ${Math.min(works.tier + 1, works.tiers.length)}/${works.tiers.length}` : '', iconButton('arrow', 'Góp cho công trình', () => ctx.go('works'), {text: 'Góp'}));
}

/** The tab's nodes. ctx: {items, inventory() → Kho, works() → snapshot.works, race() → snapshot.weekRace, house() → the member's, level, now, creature(id, size) → node,
 * letter(options), act(command) → Promise<{ok, receipt}>, go(route, id)}. */
export function weekTab(view, ctx) {
 const locked = view.tasks.map((t, i) => ({...t, day: i})).filter(t => t.opensAt), left = Math.max(1, Math.ceil((view.endsAt - ctx.now) / DAY));
 const claim = command => () => ctx.act(command);
 return [el('section', {class: 'week-card'}, [
  el('div', {class: 'works-head'}, [el('strong', {text: view.title}), el('small', {text: `Còn ${left} ngày`}), iconButton('letter', 'Đọc thư bác Hagrid', () => ctx.letter(weekLetter(view)), {text: 'Thư', class: 'works-letter'})]),
  ruleCell(view, ctx),
  el('ul', {class: 'works-list'}, view.tasks.map((t, i) => t.opensAt ? null : taskRow(t, claim({op: 'claimTask', index: i}))).filter(Boolean)),
  locked.length ? el('div', {class: 'works-stamps week-locked', style: `grid-template-columns:repeat(${locked.length},minmax(0,1fr))`},
   locked.map(t => el('span', {class: 'works-stamp', 'aria-label': `Việc ${t.day + 1} mở ${DAY_NAMES[t.day]}`}, [pixelIcon('lock', 1), el('small', {text: DAY_NAMES[t.day]})]))) : null,
  el('div', {class: 'week-chests'}, view.chests.map(c => chestCell(c, claim({op: 'claimChest', chest: c.at})))),
  ...(view.hard ? [el('div', {class: 'works-cell-head week-hard-head'}, [el('strong', {text: 'Việc khó'}), el('small', {text: `Dấu sáp ${view.seals}/${view.album}`})]),
   el('ul', {class: 'works-list'}, view.hard.map((t, i) => taskRow(t, claim({op: 'claimHard', index: i}))))] : []),
  el('div', {class: 'week-links'}, [['works', 'Công trình chung'], ['pumpkin', 'Bí rợ'], ...(ctx.level >= 500 ? [['contracts', 'Hợp đồng tuần']] : [])]
   .map(([route, text]) => el('button', {type: 'button', text, onclick: () => ctx.go(route)}))),
 ])];
}

/** Rows for «Hướng dẫn»: short, and only this week's own rule (numbers from garden-week-core). */
const RULE_GUIDE = Object.freeze({
 pick: ['Chọn món', 'Mỗi ngày cho ăn 3 món trong Kho.'],
 find: ['Đi tìm', 'Mỗi ngày một con trốn trong vườn. Bấm vào nó để bắt.'],
 crops: ['Cây của tuần', 'Hai cây này gặt được gấp đôi.'],
 team: ['Chăm giúp', 'Mỗi lượt tính hai, tối đa 3 vườn mỗi ngày.'],
 works: ['Góp chung', 'Góp vào Công trình chung, tới hết Chủ nhật.'],
});
/** The later rules carry their numbers in the view. */
const RULE_ROWS = Object.freeze({
 night: v => [['Ca đêm', `Từ ${v.night.from}:00 tới ${v.night.to}:00, việc của tuần tính gấp đôi.`], ['Quà', `Làm vườn đủ ${v.night.goal} đêm: ${giftText(v.gift)}.`]],
 grow: v => [['Cho ăn', `Mỗi ngày ${v.grow.perDay} bữa, cách nhau ${v.grow.gap / 3_600_000} giờ.`], ['Đổi món', 'Bữa sau phải khác bữa trước.'], ['Lớn đủ', `${v.grow.goal} bữa: ${giftText(v.gift)}.`]],
 bed: v => [['Xếp khay', 'Mỗi ngày một khay, nộp một lần.'], ...Object.values(TRAITS).map(t => [`Cây ${t.name}`, `${t.rule}.`]), ['Xuất sắc', 'Cây nào cũng chịu chỗ, có 3 tính nết.'], ['Quà', `${v.bed.goal} khay Xuất sắc: ${giftText(v.gift)}.`]],
 race: v => [['Điểm', `Mỗi ngày nhiều nhất ${v.race.perDay} điểm.`], ['Nhà', `Tính ${v.race.top} người cao điểm nhất.`], ['Nhà thắng', `Ai góp từ ${v.race.min} điểm: ${giftText(v.gift)}.`]],
 pick: v => [feeds(v.id) ? RULE_GUIDE.pick : ['Linh tính', 'Mỗi ngày chọn một món trong Kho.'], ['Quà', `Đúng ${v.goal} ngày: ${giftText(v.gift)}.`]],
 find: v => [HIDDEN[v.id]?.icon ? ['Đi tìm', `Mỗi ngày một ${hiddenOf(v.id).unit} nằm trong vườn. Bấm vào để ${hiddenOf(v.id).did}.`] : RULE_GUIDE.find, ['Quà', `Tìm được ${v.goal} ngày: ${giftText(v.gift)}.`]],
});
export const weekGuide = view => [
 ['Bảy việc', 'Mỗi ngày mở một việc, làm tới hết Chủ nhật. Món giao lấy trong Kho.'],
 ...(RULE_ROWS[view.rule]?.(view) ?? [RULE_GUIDE[view.rule]]),
 ['Ba rương', '3 việc: 10 Nước phép. 5 việc: 24 hạt giống. 7 việc: món trang trí, 4 Nước suối thần.'],
 ['Hết tuần', 'Rương chưa mở thì mất.'],
 ['Việc khó', 'Từ cấp 500. Xong cả ba: một dấu sáp vàng.'],
];

/** receipt.week as a toast. */
export function weekReceiptText(r, view) {
 if (!r) return '';
 if (r.op === 'claimChest') return `Mở rương: ${r.reward.label}`;
 if (r.op === 'claimHard') return r.seal ? 'Đủ ba việc khó. Con nhận một dấu sáp vàng.' : 'Xong một việc khó.';
 if (r.op === 'find') { const {name, unit, did, icon} = hiddenOf(view?.id), n = `Đã ${did} ${view?.found ?? 1} ${unit}.`; return (icon ? n : `Bắt được con ${name || 'vật'} rồi. ${n}`) + (r.gift ? ` Con nhận ${giftText(r.gift)}.` : ''); }
 if (r.op === 'night') return `Đủ ca đêm. Con nhận ${giftText(r.gift)}.`;
 if (r.op === 'grow') return r.gift ? `${view.grow.name} lớn rồi. Con nhận ${giftText(r.gift)}.` : `${view.grow.name} đã ăn ${itemDisplayName(r.item, r.item)}.`;
 if (r.op === 'bed') return !r.best ? `${r.happy}/${r.plants} cây chịu chỗ.` : r.gift ? `Khay Xuất sắc. Con nhận ${giftText(r.gift)}.` : 'Khay Xuất sắc.';
 if (r.op === 'pick') return r.result ? `Cả tuần đúng ${r.result.right}/7 ngày${r.gift ? `. Con nhận ${giftText(r.gift)}` : ''}.` : `${feeds(view?.id) ? 'Đã cho ăn' : 'Đã chọn'} ${itemDisplayName(r.item, r.item)}.`;
 return `Xong việc thứ ${r.index + 1}. Đã xong ${r.tasks}/7 việc.`;
}
