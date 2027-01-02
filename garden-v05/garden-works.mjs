// «Công trình chung» + «Thẻ tem cú» (owner plan 22/11/2026, Section 4; server functions/games/garden-works-core.js).
// The server owns the week, the totals, every goal, the board and the chest; the game draws snapshot.works (on a read
// and after a gift) and snapshot.stamps, and sends {action:'works', op:'give', item, qty} or {op:'chest'}.
// One frame, one segmented row: «Công trình» | «Ghi công» | «Thẻ tem» | «Hướng dẫn».
import {el, closeOnBackdrop, itemDisplayName, num, visualItemIcon} from './ui-utils.mjs?v=27.1.43';
import {iconButton, pixelIcon} from './pixel-icons.mjs?v=27.1.43';
import {activeMap} from './garden-maps.mjs?v=27.1.43';
import {WIZARD_LAYOUT} from './wizard-scenery.mjs?v=27.1.43';

const DAY = 86_400_000;
export const DAY_NAMES = Object.freeze(['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']);
// Three finished parts stand on free 2×2 spots on the grass round the hut (hut col 2 row 3; the Bí rợ patch is 3–4 × 8–9).
export const WORKS_HOMES = Object.freeze([{col: 5, row: 3}, {col: 5, row: 6}, {col: 0, row: 7}].map(h => Object.freeze({...h, cols: 2, rows: 2})));
export const WORKS_FRAME = Object.freeze({width: 160, height: 144, pivotX: 80, pivotY: 112});
export const partFile = (project, i) => `environment/works/${project}-${i + 1}.png`;
/** Files of the finished parts, without those put away (`away`: their indexes, see worksAwayOf). */
export const worksFiles = (project, tier, away = []) => Array.from({length: Math.min(3, tier || 0)}, (_, i) => partFile(project, i)).filter((_, i) => !away.includes(i));
/** Owner 02/01/2027: a finished part can be put away. The device keeps `<project>-<part>`; this gives the indexes of one project. */
export const worksAwayOf = (project, list = []) => [0, 1, 2].filter(i => list.includes(`${project}-${i + 1}`));

// A part is about 120 × 110 native px on screen: a spot whose drawn box meets Hagrid, Fang or the owl post is refused, so it
// never stands cramped right behind or in front of them (owner review 22/11). X = (c − r)·32, Y = (c + r)·16.
const SCENERY_BOXES = Object.values(WIZARD_LAYOUT).filter(w => w.id !== 'greenhouse').map(w => {
 const x = (w.col - w.row) * 32, y = (w.col + w.row) * 16, b = w.bounds;
 return [x + b.left, y + b.top, x + b.right, y + b.bottom];
});
/** True when a part with its foot at (footCol, footRow) would cover them. */
export function worksByScenery(footCol, footRow) {
 const x = (footCol - footRow) * 32, y = (footCol + footRow - 1) * 16;
 return SCENERY_BOXES.some(([l, t, r, b]) => x - 64 < r && l < x + 64 && y - 104 < b && t < y + 20);
}

/** The spots for `n` parts: each home, else the nearest free 2×2 (rings out to 12 tiles) that no other part or `taken` holds.
 * `problemAt(footCol, footRow)` is decorSpotProblem for a 2×2 item ('' = free); its foot is one cell south-east.
 * Never falls back onto an occupied home over a player's decoration. A part put away (`away`) takes no spot. */
export function worksSpots(n, problemAt, taken = [], away = []) {
 const out = [], clash = (a, b) => a.col < b.col + b.cols && b.col < a.col + a.cols && a.row < b.row + b.rows && b.row < a.row + a.rows;
 const homes = activeMap().stand?.works.map(([col, row]) => ({...WORKS_HOMES[0], col, row})) ?? WORKS_HOMES;
 for (const home of homes.slice(0, n).filter((_, i) => !away.includes(i))) {
  let spot = null;
  for (let ring = 0; ring <= 12 && !spot; ring++) for (let dr = -ring; dr <= ring && !spot; dr++) for (let dc = -ring; dc <= ring && !spot; dc++) {
   if (Math.max(Math.abs(dc), Math.abs(dr)) !== ring) continue;
   const at = {...home, col: home.col + dc, row: home.row + dr};
   if (![...out, ...taken].some(o => clash(o, at)) && !problemAt(at.col + 1, at.row + 1)) spot = at;
  }
  if (spot) out.push(spot);
 }
 return out;
}

/** The week's own goal as a cell line: «Phần của con 90/150». */
export const mineLine = mine => `Phần của con ${num(Math.min(mine.given, mine.goal))}/${num(mine.goal)}`;
const daysLeft = (endsAt, now) => Math.max(1, Math.ceil((endsAt - now) / DAY));
const bar = (n, m) => el('span', {class: 'today-bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(m), 'aria-valuenow': String(Math.min(n, m))},
 [el('i', {style: `width:${Math.round(Math.min(1, m ? n / m : 0) * 100)}%`})]);

const rows = (head, list) => el('div', {class: 'soil-guide-table', role: 'table', style: `--cols:${head.length}`}, [
 el('div', {class: 'soil-guide-row is-head', role: 'row'}, head.map(text => el('span', {role: 'columnheader', text}))),
 ...list.map(cells => el('div', {class: 'soil-guide-row', role: 'row'}, cells.map((text, i) => el('span', {role: 'cell', 'data-label': head[i], text})))),
]);

/** «Cất» takes a finished part off this player's map, «Bày» stands it again. */
function stowButton(tier, i, ctx) {
 const away = ctx.away().includes(i);
 return el('button', {type: 'button', class: 'works-give works-stow', text: away ? 'Bày' : 'Cất', 'aria-label': `${away ? 'Bày' : 'Cất'} ${tier.part}`, onclick: () => ctx.stow(i, !away)});
}

/** One tier cell: title, status, and one line per item; the open tier's items carry «Góp» while Kho has some. */
function tierCell(view, tier, i, ctx) {
 const done = i < view.tier, open = i === view.tier;
 const got = tier.items.reduce((s, it) => s + it.got * it.points, 0), need = tier.items.reduce((s, it) => s + it.need * it.points, 0);
 const lines = tier.items.map(it => {
  const have = ctx.inventory()[it.item] || 0, left = it.need - it.got, picking = ctx.picking === it.item;
  const give = open && left > 0 && have > 0;
  return el('div', {class: 'works-item' + (it.got >= it.need ? ' is-done' : '')}, [
   visualItemIcon(ctx.items, it.item, {size: 32}),
   el('span', {class: 'works-item-name', text: itemDisplayName(it.item, it.item)}),
   el('b', {text: `${num(it.got)}/${num(it.need)}`}),
   give ? el('button', {type: 'button', class: 'works-give' + (picking ? ' is-open' : ''), text: 'Góp', 'aria-expanded': String(picking), onclick: () => ctx.pick(picking ? null : it.item)}) : el('span'),
   ...(picking ? [el('div', {class: 'works-qty'}, [...new Set([10, 50, Math.min(have, left)])].filter(q => q > 0 && q <= Math.min(have, left)).sort((a, b) => a - b)
    .map(q => el('button', {type: 'button', text: q === Math.min(have, left) ? `Tất cả ${num(q)}` : num(q), onclick: e => { e.currentTarget.disabled = true; ctx.give(it.item, q); }})))] : []),
  ]);
 });
 return el('li', {class: 'works-cell' + (done ? ' is-done' : open ? ' is-open' : ' is-locked'), 'data-tier': String(i + 1)}, [
  el('div', {class: 'works-cell-head'}, [el('strong', {text: `Mốc ${i + 1} · ${tier.part}`}), el('small', {text: done ? 'Xong' : `${Math.floor(Math.min(1, got / need) * 100)}%`}), ...(done && ctx.stow ? [stowButton(tier, i, ctx)] : [])]),
  bar(got, need), ...lines,
 ]);
}

/** After the third tier: any project item still counts for the member's own goal and the board. */
function extraCell(view, ctx) {
 const items = [...new Set(view.tiers.flatMap(t => t.items.map(i => i.item)))].filter(id => (ctx.inventory()[id] || 0) > 0);
 if (!items.length) return null;
 return el('li', {class: 'works-cell is-open'}, [el('div', {class: 'works-cell-head'}, [el('strong', {text: 'Góp thêm'})]),
  ...items.map(id => { const have = ctx.inventory()[id], picking = ctx.picking === id; return el('div', {class: 'works-item'}, [
   visualItemIcon(ctx.items, id, {size: 32}), el('span', {class: 'works-item-name', text: itemDisplayName(id, id)}), el('b', {text: num(have)}),
   el('button', {type: 'button', class: 'works-give' + (picking ? ' is-open' : ''), text: 'Góp', onclick: () => ctx.pick(picking ? null : id)}),
   ...(picking ? [el('div', {class: 'works-qty'}, [...new Set([10, 50, have])].filter(q => q <= have).sort((a, b) => a - b)
    .map(q => el('button', {type: 'button', text: q === have ? `Tất cả ${num(q)}` : num(q), onclick: e => { e.currentTarget.disabled = true; ctx.give(id, q); }})))] : []),
  ]); })]);
}

function projectTab(view, ctx) {
 if (!view) return [el('small', {class: 'pond-label', text: 'Đang mở công trình…'})];
 const mine = view.mine;
 return [
  el('div', {class: 'works-head'}, [el('small', {text: `Còn ${daysLeft(view.endsAt, ctx.now())} ngày`}),
   iconButton('letter', 'Đọc thư bác Hagrid', ctx.letter, {text: 'Thư', class: 'works-letter'})]),
  el('ul', {class: 'works-list'}, [
   el('li', {class: 'works-cell works-mine' + (mine.decor ? ' is-done' : '')}, [
    el('div', {class: 'works-cell-head'}, [el('strong', {text: mineLine(mine)}), el('small', {text: mine.decor ? 'Đã nhận' : view.project.decorLabel})]), bar(mine.given, mine.goal),
   ]),
   ...view.tiers.map((t, i) => tierCell(view, t, i, ctx)),
   ...(view.tier >= view.tiers.length ? [extraCell(view, ctx)].filter(Boolean) : []),
  ]),
 ];
}

function boardTab(view) {
 if (!view) return [];
 const cell = r => el('li', {class: 'pumpkin-row' + (r.rank <= 3 ? ` is-podium is-rank-${r.rank}` : '') + (r.me ? ' is-me' : '')}, [
  el('b', {class: 'pumpkin-rank', text: String(r.rank)}), el('span', {class: 'pumpkin-name', text: r.name || 'Phù thủy'}), el('span', {text: `${num(r.n)} điểm`})]);
 return [el('p', {class: 'pumpkin-board-head', text: `${num(view.donors)} người góp`}),
  ...(view.board.length ? [el('ol', {class: 'pumpkin-board'}, view.board.map(cell))] : []),
  ...(view.me ? [el('ol', {class: 'pumpkin-board is-mine'}, [cell(view.me)])] : [])];
}

function stampTab(stamps, ctx) {
 if (!stamps) return [];
 const today = Math.floor((ctx.now() + 7 * 3_600_000) / DAY) - Math.floor((Date.parse(stamps.week) + 0) / DAY);
 const reward = [`${num(stamps.reward.water)} Nước`, `${num(stamps.reward.boost)} Nước phép`, stamps.reward.spring ? `${stamps.reward.spring} Nước suối thần` : ''].filter(Boolean).join(' · ');
 const chest = card => el('button', {type: 'button', class: 'primary works-chest', text: card.week === stamps.week ? 'Mở rương tuần này' : 'Mở rương tuần trước', onclick: e => { e.currentTarget.disabled = true; ctx.chest(); }});
 return [
  el('div', {class: 'works-stamps', 'aria-label': 'Bảy ngày trong tuần'}, stamps.days.map((on, i) =>
   el('span', {class: 'works-stamp' + (on ? ' is-on' : '') + (i === today ? ' is-today' : '')}, [on ? pixelIcon('check', 2) : el('i'), el('small', {text: DAY_NAMES[i]})]))),
  el('div', {class: 'works-cell-head works-stamp-count'}, [el('strong', {text: `${stamps.count}/${stamps.need} tem`}), el('small', {text: stamps.claimed ? 'Đã mở rương' : reward})]),
  bar(stamps.count, stamps.need),
  ...[stamps.lastWeek, stamps].filter(c => c.ready).slice(0, 1).map(chest),
 ];
}

function guideTab(view, stamps) {
 const level = view?.unlockLevel || 30;
 return [
  el('h3', {class: 'works-guide-title', text: 'Công trình chung'}),
  rows(['Việc', 'Cách làm và kết quả'], [
   ['Khi nào có', `Từ cấp ${level}. Mỗi tuần từ 0 giờ thứ Hai tới 23 giờ 59 Chủ nhật giờ Việt Nam, bác Hagrid gửi cả diễn đàn một công trình. Bốn công trình thay phiên nhau theo tuần.`],
   ['Góp', 'Bấm «Góp» cạnh một món của mốc đang mở để góp nông sản hoặc sản vật từ Kho. Món đã góp mất hẳn. Mỗi mốc chỉ nhận đủ số nó cần.'],
   ['Ba mốc chung', 'Cả diễn đàn góp chung. Mốc trước đủ thì mốc sau mới mở. Đạt mốc nào thì phần đó của công trình hiện trên bãi cỏ cạnh chòi bác Hagrid trong mọi khu vườn tới hết tuần.'],
   ['Cất và bày', 'Không thích để ngoài vườn thì bấm «Cất» ở mốc đã xong. Bấm «Bày» để dựng lại. Chỉ đổi trên máy con đang chơi.'],
   ['Phần của con', 'Mỗi món có điểm: một nông sản được số điểm bằng số giờ nó lớn, một sản vật thu từ sinh vật được 4 điểm. Mức của con theo cấp vườn, từ 60 tới 300 điểm.'],
   ['Phần thưởng', 'Đủ mức của con thì nhận món trang trí của công trình tuần đó, giữ mãi. Món này không tặng được và không bán được ở Thương hội. Nếu đã có món đó thì nhận 2 Nước phép.'],
   ['Sau mốc ba', 'Khi đủ cả ba mốc, con vẫn góp thêm được các món của công trình để đủ mức của mình và lên Bảng ghi công.'],
   ['Bảng ghi công', 'Xếp người góp nhiều điểm nhất tuần đó; bằng điểm thì ai đạt số điểm đó trước đứng trên.'],
  ]),
  el('h3', {class: 'works-guide-title', text: 'Thẻ tem cú'}),
  rows(['Việc', 'Cách làm và kết quả'], [
   ['Nhận tem', 'Mỗi ngày giờ Việt Nam, lần đầu con làm bất cứ việc gì trong khu vườn của mình, thẻ được đóng một con tem. Mỗi ngày một tem.'],
   ['Mở rương tuần', `Đủ ${stamps?.need || 5} tem trong bảy ngày từ thứ Hai tới Chủ nhật thì mở được rương tuần. Không cần chơi liên tục; bỏ một ngày không mất tem đã có.`],
   ['Trong rương', `${num(stamps?.reward?.water ?? 60)} Nước, ${num(stamps?.reward?.boost ?? 3)} Nước phép và 1 Nước suối thần (từ cấp 30).`],
   ['Quên mở', 'Rương của tuần trước vẫn mở được trong tuần kế tiếp. Mỗi tuần chỉ một rương.'],
  ]),
 ];
}

/** opts: {view() → snapshot.works, stamps() → snapshot.stamps, items, inventory() → Kho counts, send(command) → Promise<{ok}>,
 * letter(), now() → server millis, away() → indexes of the parts put away, stow(index, on)}. Opens the frame on `tab` ('project' | 'board' | 'stamps' | 'guide'). */
export function openWorks(opts, tab = 'project') {
 const content = el('div', {class: 'soil-guide-body works-body'});
 const seg = el('div', {class: 'creature-seg soil-guide-seg', role: 'tablist', 'aria-label': 'Công trình chung'});
 let current = tab, picking = null;
 const ctx = {
  items: opts.items, inventory: opts.inventory, now: opts.now, letter: () => opts.letter?.(),
  get picking() { return picking; },
  pick: id => { picking = id; show(current); },
  give: (item, qty) => opts.send({op: 'give', item, qty}).then(() => { picking = null; show(current); }),
  chest: () => opts.send({op: 'chest'}).then(() => show(current)),
  away: () => opts.away?.() ?? [], stow: opts.stow && ((i, on) => { opts.stow(i, on); show(current); }),
 };
 const show = id => {
  current = id;
  content.replaceChildren(...(id === 'board' ? boardTab(opts.view()) : id === 'stamps' ? stampTab(opts.stamps(), ctx) : id === 'guide' ? guideTab(opts.view(), opts.stamps()) : projectTab(opts.view(), ctx)));
  for (const b of seg.children) b.setAttribute('aria-selected', String(b.dataset.tab === id));
 };
 const tabs = [['project', 'Công trình'], ['board', 'Ghi công'], ['stamps', 'Thẻ tem'], ['guide', 'Hướng dẫn']].filter(([id]) => opts.view() || id === 'stamps' || id === 'guide');
 for (const [id, text] of tabs) seg.append(el('button', {type: 'button', role: 'tab', 'data-tab': id, text, onclick: () => { picking = null; show(id); }}));
 const dialog = el('dialog', {class: 'owl-letter soil-guide pumpkin-guide works-guide is-wide', 'aria-labelledby': 'worksTitle'}, [
  el('div', {class: 'popover-heading'}, [el('h2', {id: 'worksTitle', text: opts.view()?.project?.title || 'Thẻ tem cú'}), iconButton('close', 'Đóng', () => dialog.close(), {class: 'gp-close'})]),
  seg, content,
 ]);
 show(tabs.some(([id]) => id === tab) ? tab : tabs[0][0]);
 (document.getElementById('gameShell') || document.body).append(dialog);
 closeOnBackdrop(dialog);
 dialog.addEventListener('close', () => dialog.remove());
 dialog.showModal();
 return {refresh: () => dialog.open && show(current)};
}

/** The week's letter for showHagridLetter (hagrid-letter-ui). */
/** snapshot.lastWorks, the Monday after a project nobody makes up: the kitchen elves' praise, or a scolding that says what
 * was missing. */
export const elvesLetter = (last, nameOf = id => itemDisplayName(id, id)) => ({greeting: last.greeting, mode: 'gift', letter: {signature: last.signature,
 paragraphs: [...last.paragraphs, ...(last.missing.length ? [`Còn thiếu: ${last.missing.map(({item, n}) => `${num(n)} ${nameOf(item)}`).join(', ')}.`] : [])]}});
export const worksLetter = view => ({greeting: 'Con thân mến!', mode: 'gift',
 letter: {paragraphs: [view.project.letter.replace(/^Con thân mến!\s*/, '').replace(/\s*— Hagrid$/, '')], signature: 'Hagrid'}});

/** receipt.works as a toast: a gift (what went in, a tier reached, the decor or Nước phép), or the chest. */
export function worksReceiptText(r, label = id => itemDisplayName(id, id)) {
 if (!r) return '';
 if (r.op === 'chest') return [`Mở rương tuần · ${num(r.water)} Nước`, `${num(r.boost)} Nước phép`, r.spring ? `${r.spring} Nước suối thần` : ''].filter(Boolean).join(' · ');
 return [`Đã góp ${num(r.qty)} ${label(r.item)} · ${num(Math.min(r.given, r.goal))}/${num(r.goal)} điểm`, r.reached && `Xong mốc «${r.reached}»`,
  r.reward?.decor && `Nhận «${r.reward.label}»`, r.reward?.boost && `+${r.reward.boost} Nước phép`].filter(Boolean).join(' · ');
}
