// «Tuần lễ của bác Hagrid» (plan 24/12/2026 §11; server functions/games/garden-week-core.js): the tab «Tuần này» of the
// mission dialog. The server owns the theme, every count, the answers and the chests; this draws snapshot.week and sends
// {action:'week', op, week, index|chest|item}. Loaded on the first snapshot that carries a week.
import {el, itemDisplayName, num, visualItemIcon} from './ui-utils.mjs?v=27.1.16';
import {iconButton, pixelIcon} from './pixel-icons.mjs?v=27.1.16';
import {runtimeImageUrl} from './runtime-image-url.mjs?v=27.1.16';

const DAY = 86_400_000;
const DAY_NAMES = Object.freeze(['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']);
/** What hides in the garden in a «Săn tìm» week (theme id = species id). */
export const HIDDEN_NAMES = Object.freeze({niffler: 'Đào mỏ', bowtruckle: 'Que Xạo'});
const plain = text => String(text || '').replace(/^\s*Con thân mến!\s*/, '').replace(/\s*—\s*Hagrid\s*$/, '');

/** The week's letter for showHagridLetter; once seven tasks are done its closing lines follow. */
export const weekLetter = view => ({greeting: 'Con thân mến!', mode: 'gift',
 letter: {paragraphs: [plain(view.letter), ...(view.closing ? [plain(view.closing)] : [])], signature: 'Hagrid'}});
export const closingLetter = closing => ({greeting: '', mode: 'gift', letter: {paragraphs: [plain(closing)], signature: 'Hagrid'}});

/** Something to take now: a finished task, a chest, a finished hard task. */
export const weekReady = view => Boolean(view && ([...view.tasks, ...(view.hard || [])].some(t => t.done && !t.claimed) || view.chests.some(c => c.ready)));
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

/** The week's own rule: foods to choose, the creature to look for, the two crops, the shared project or the visits. */
function ruleCell(view, ctx) {
 const line = (icons, title, small, action) => el('div', {class: 'works-cell week-rule'}, [
  el('span', {class: 'week-rule-art'}, icons), el('span', {class: 'week-rule-copy'}, [el('strong', {text: title}), small ? el('small', {text: small}) : null]), action]);
 const food = (id, size) => visualItemIcon(ctx.items, id, {size});
 if (view.rule === 'pick') {
  const have = ctx.inventory(), answers = view.result?.answers;
  return el('div', {class: 'works-cell'}, [
   el('div', {class: 'works-cell-head'}, [el('strong', {text: 'Bữa hôm nay'}), el('small', {text: view.result ? `Đúng ${view.result.right}/7` : view.today ? itemDisplayName(view.today, view.today) : 'Chọn một món'})]),
   view.today ? null : el('div', {class: 'week-foods'}, view.picks.map(p => el('button', {type: 'button', class: 'week-food', disabled: (have[p.item] || 0) < p.n,
    'aria-label': `Cho ăn ${p.n} ${itemDisplayName(p.item, p.item)}`, onclick: () => ctx.act({op: 'pick', item: p.item})},
    [food(p.item, 32), el('strong', {text: itemDisplayName(p.item, p.item)}), el('small', {text: `${num(have[p.item] || 0)}/${p.n}`})]))),
   el('div', {class: 'works-stamps week-days'}, DAY_NAMES.map((name, day) => {
    const item = view.picked[day];
    return el('span', {class: 'works-stamp' + (answers && answers[day] === item ? ' is-on' : '') + (day === view.day ? ' is-today' : '')}, [item ? food(item, 24) : el('i'), el('small', {text: name})]);
   })),
  ]);
 }
 if (view.rule === 'find') {
  const name = HIDDEN_NAMES[view.id];
  return line([ctx.creature(view.id, 40)], `Đã bắt ${view.found} con`, view.spot === null ? 'Hôm nay xong rồi' : 'Hôm nay còn một con',
   view.spot === null ? null : iconButton('map', `Đi tìm ${name}`, () => ctx.go('hidden'), {text: 'Đi tìm'}));
 }
 if (view.rule === 'crops') return line(view.crops.map(id => food(id, 36)), names(view.crops), 'Gặt được gấp đôi nông sản', iconButton('sow', 'Gieo hạt', () => ctx.go('plant', view.crops[0]), {text: 'Gieo'}));
 if (view.rule === 'team') return line([pixelIcon('paw', 2)], 'Mỗi lượt chăm giúp tính hai', `Hôm nay còn ${view.helpsLeft} vườn`, iconButton('arrow', 'Đi thăm vườn', () => ctx.go('visits'), {text: 'Đi thăm'}));
 const works = ctx.works();
 return line([pixelIcon('build', 2)], works?.project?.title || 'Công trình chung', works ? `Mốc ${Math.min(works.tier + 1, works.tiers.length)}/${works.tiers.length}` : '', iconButton('arrow', 'Góp cho công trình', () => ctx.go('works'), {text: 'Góp'}));
}

/** The tab's nodes. ctx: {items, inventory() → Kho, works() → snapshot.works, level, now, creature(id, size) → node,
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

/** Rows for «Hướng dẫn» (full words; numbers from garden-week-core). */
export const WEEK_GUIDE = Object.freeze([
 ['Khi nào có', 'Từ cấp 30. Mỗi tuần từ 0 giờ thứ Hai tới 23 giờ 59 Chủ nhật giờ Việt Nam là một chủ đề của bác Hagrid.'],
 ['Bảy việc', 'Mỗi ngày mở thêm một việc. Việc đã mở làm được tới hết Chủ nhật. Chỉ tính phần con làm sau khi việc đó mở. Việc giao hàng trừ nông sản trong Kho lúc bấm «Giao».'],
 ['Ba rương', 'Xong 3 việc mở rương đầu: 2 Nước phép. Xong 5 việc mở rương thứ hai: 6 hạt giống cấp cao nhất con đã mở. Xong 7 việc mở rương thứ ba: món trang trí của tuần, nếu đã có thì nhận 2 Nước phép.'],
 ['Hết tuần', 'Rương chưa mở lúc 0 giờ thứ Hai thì mất. Tuần mới bắt đầu lại từ đầu.'],
 ['Chọn món', 'Tuần chọn món: mỗi ngày cho ăn một trong ba món, mất 3 món đó trong Kho. Mỗi ngày có một món đúng. Chủ nhật cho ăn xong thì hiện đáp án cả tuần. Đúng từ 4 ngày được thêm 1 Nước phép.'],
 ['Đi tìm', 'Tuần đi tìm: mỗi ngày có một con trốn trong khu vườn. Bấm vào nó để bắt. Con chưa bắt trong ngày thì hôm sau đi chỗ khác.'],
 ['Cây của tuần', 'Tuần cây của giáo sư Sprout: hai cây được gọi tên cho gấp đôi nông sản. Trùng với thời tiết tốt thì vẫn chỉ gấp đôi. Điểm kinh nghiệm không đổi.'],
 ['Góp chung', 'Tuần góp chung: Công trình chung đổi sang công trình của chủ đề. Từ 20 giờ thứ Bảy, phần còn thiếu bác Hagrid bù cho đủ. Riêng đơn của bếp Hogwarts thì không ai bù: sáng thứ Hai gia tinh gửi thư khen nếu đủ, thư chê nếu thiếu.'],
 ['Chăm giúp', 'Tuần chăm giúp: mỗi lượt chăm giúp tính hai. Mỗi vườn tính một lần, tối đa 3 vườn mỗi ngày.'],
 ['Việc khó', 'Từ cấp 500 có thêm ba việc khó, mở từ thứ Hai. Xong cả ba thì nhận một dấu sáp vàng, giữ mãi.'],
]);

/** receipt.week as a toast. */
export function weekReceiptText(r, view) {
 if (!r) return '';
 if (r.op === 'claimChest') return `Mở rương: ${r.reward.label}`;
 if (r.op === 'claimHard') return r.seal ? 'Đủ ba việc khó. Con nhận một dấu sáp vàng.' : 'Xong một việc khó.';
 if (r.op === 'find') return `Bắt được con ${HIDDEN_NAMES[view?.id] || 'vật'} rồi. Đã bắt ${view?.found ?? 1} con.`;
 if (r.op === 'pick') return r.result ? `Cả tuần đúng ${r.result.right}/7 ngày${r.boost ? ', nhận thêm 1 Nước phép' : ''}.` : `Đã cho ăn ${itemDisplayName(r.item, r.item)}.`;
 return `Xong việc thứ ${r.index + 1}. Đã xong ${r.tasks}/7 việc.`;
}
