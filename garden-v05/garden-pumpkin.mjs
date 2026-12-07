// Mở rộng 2 phần B «Bí rợ bự chảng» (HPVN docs/garden/expansion-2-plan.md §3, server functions/games/garden-pumpkin-core.js).
// The server owns the week, every kilogram, the cracks, the board and the prizes; the game draws snapshot.pumpkin and
// sends {action:'pumpkin', care, item?, target?}. «Đuổi ma lùm» is Part A's throw on the gnome sitting on the patch.
import {el,num,closeOnBackdrop,itemDisplayName,visualItemIcon} from './ui-utils.mjs?v=27.1.11';
import {iconButton,pixelIcon} from './pixel-icons.mjs?v=27.1.11';
import {runtimeImageUrl} from './runtime-image-url.mjs?v=27.1.11';
import {PUMPKIN_BED} from './garden-pumpkin-yard.mjs?v=27.1.11';

const DAY = 86_400_000;
// Dedicated «Vườn Bí Rợ» bay west of Hagrid's hut (garden-growth PUMPKIN_BAY, cols −10.5…−5.5 × rows 2.5…8.5):
// permanent 2×2 giant pumpkin bed, always clear of plots, pens, Fang, Hagrid, and player decorations.
export const PUMPKIN_PATCH = PUMPKIN_BED;
/** This garden's giant pumpkin bed: permanently centred inside the dedicated Vườn Bí Rợ bay beside Hagrid's hut. */
export function pumpkinPatchFor() { return PUMPKIN_PATCH; }
export const CARE_LABEL = Object.freeze({water: 'Tưới', cover: 'Che sương', gnome: 'Đuổi ma lùm', feed: 'Bón'});
export const DAY_NAMES = Object.freeze(['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']);
const CUP_LABEL = ['Cúp vàng', 'Cúp bạc', 'Cúp đồng'];

const addDays = (dayKey, n) => new Date(Date.parse(`${dayKey}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10);
export const kgText = kg => `${(Math.round(Number(kg) * 10) / 10).toLocaleString('vi-VN')} kg`;
/** Animal produce the player holds: [[id, n]] (server takes only produce_*, never shop goods). */
export const feedChoices = inventory => Object.entries(inventory || {}).filter(([id, n]) => id.startsWith('produce_') && n > 0);

/** Pure mapping of snapshot.pumpkin to what the tray shows (pumpkin.test.mjs). null below level 30. */
export function pumpkinTray(view, dayKey, inventory = {}) {
 if (!view) return null;
 const p = view.pumpkin, claim = view.claimWeek || null;
 const status = !p ? (view.weighed ? 'waiting' : 'plant') : view.weighed ? 'weighed' : p.cracked ? 'cracked' : 'growing';
 const feeds = feedChoices(inventory);
 const actions = Object.keys(CARE_LABEL).map(care => {
  const done = Boolean(p?.today?.includes(care));
  const reason = status !== 'growing' ? (status === 'cracked' ? 'Bí đã nứt' : status === 'weighed' ? 'Đã cân' : 'Chưa gieo')
   : done ? 'Xong hôm nay' : care === 'feed' && !feeds.length ? 'Chưa có sản phẩm thú' : '';
  return {care, label: CARE_LABEL[care], done, ready: !reason, reason};
 });
 const dots = DAY_NAMES.map((name, i) => {
  const day = addDays(view.week, i), n = p?.days?.[day] || 0;
  const state = day > dayKey || !p || day < p.plantDay || (day === p.plantDay && !n && day < dayKey) ? 'empty' : n ? 'done' : day === dayKey ? 'today' : 'miss';
  return {day, name, n, state};
 });
 return {status, kg: p?.kg ?? null, cracked: Boolean(p?.cracked), actions, dots, claim, feeds, weighAt: view.weighAt};
}

// Art hook: environment/pumpkin/stage-1..4.png and cracked.png (not drawn yet); the scene falls back to drawPumpkin.
export const PUMPKIN_FRAME = Object.freeze({width: 160, height: 120, pivotX: 80, pivotY: 100});
export const pumpkinStage = kg => (kg < 80 ? 1 : kg < 140 ? 2 : kg < 220 ? 3 : 4);
export const pumpkinFile = (kg, cracked) => `environment/pumpkin/${kg === null ? 'patch' : cracked ? 'cracked' : `stage-${pumpkinStage(kg)}`}.png`;
export const PUMPKIN_FILES = [1, 2, 3, 4].map(s => `environment/pumpkin/stage-${s}.png`).concat('environment/pumpkin/cracked.png', 'environment/pumpkin/patch.png');

/** Code-drawn pumpkin with its feet at (x, y); radius grows with the weight, a dark zig-zag when cracked.
 * kg null = this week's patch not sown yet: a dug mound with a sprout. */
export function drawPumpkin(ctx, x, y, kg, cracked = false) {
 if (kg === null) {
  ctx.save(); ctx.fillStyle = '#735044';
  ctx.beginPath(); ctx.ellipse(x, y - 4, 26, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3F6A45'; ctx.fillRect(x - 2, y - 18, 4, 12);
  ctx.beginPath(); ctx.ellipse(x + 6, y - 18, 7, 4, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  return;
 }
 const r = Math.round(14 + Math.min(34, Math.sqrt(Math.max(0, kg)) * 2)), h = Math.round(r * 0.72);
 ctx.save();
 ctx.fillStyle = 'rgba(40,30,10,.25)';
 ctx.beginPath(); ctx.ellipse(x, y, r * 1.1, h * 0.35, 0, 0, Math.PI * 2); ctx.fill();
 for (const [dx, k, c] of [[-0.55, 0.62, '#C75B4B'], [0.55, 0.62, '#C75B4B'], [-0.25, 0.75, '#ED8A45'], [0.25, 0.75, '#ED8A45'], [0, 0.6, '#FFC36B']]) {
  ctx.fillStyle = c;
  ctx.beginPath(); ctx.ellipse(x + dx * r, y - h, r * k, h, 0, 0, Math.PI * 2); ctx.fill();
 }
 ctx.fillStyle = '#3F6A45';
 ctx.fillRect(x - 3, y - h * 2 - 6, 6, 9);
 if (cracked) {
  ctx.strokeStyle = '#4A3042'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x - r * 0.3, y - h * 1.7);
  for (let i = 1; i <= 4; i++) ctx.lineTo(x - r * 0.3 + (i % 2 ? 6 : -2) + i * 3, y - h * 1.7 + i * h * 0.28);
  ctx.stroke();
 }
 ctx.restore();
}

const rows = (head, list, cls = '') => el('div', {class: 'soil-guide-table' + cls, role: 'table', style: `--cols:${head.length}`}, [
 el('div', {class: 'soil-guide-row is-head', role: 'row'}, head.map(text => el('span', {role: 'columnheader', text}))),
 ...list.map(cells => el('div', {class: 'soil-guide-row', role: 'row'}, cells.map((text, i) => el('span', {role: 'cell', 'data-label': head[i], text})))),
]);

const STATUS_TEXT = {
 plant: 'Tuần này chưa gieo bí. Hạt bí miễn phí, mỗi tuần một hạt.',
 waiting: 'Đã cân bí tuần này. Thứ Hai gieo hạt mới.',
 growing: 'Mỗi ngày làm mỗi việc một lần cho bí nặng thêm.',
 cracked: 'Bí đã nứt vì bỏ hai ngày liền; cân đứng yên tới hết tuần.',
 weighed: 'Đã cân bí. Cân này lên «Bảng cân bí».',
};

const CARE_ICON = Object.freeze({water: 'water', cover: 'weather', gnome: 'care', feed: 'chest'});
const PODIUM_CUPS = Object.freeze([
 'decor-assets/native/ev_pumpkin_cup_gold.png',
 'decor-assets/native/ev_pumpkin_cup_silver.png',
 'decor-assets/native/ev_pumpkin_cup_bronze.png',
]);

function careTab(tray, ctx) {
 const stageTag = tray.kg === null ? 'Chưa gieo' : tray.cracked ? 'Bí đã nứt' : tray.status === 'weighed' ? 'Đã cân tuần' : `Cỡ ${pumpkinStage(tray.kg)}/4`;
 const sprite = el('img', {
  class: 'pumpkin-hero-art',
  src: runtimeImageUrl(pumpkinFile(tray.kg, tray.cracked)),
  alt: '',
  decoding: 'async',
  'aria-hidden': 'true',
 });
 const out = [el('div', {class: 'pumpkin-head pumpkin-hero'}, [
  el('div', {class: 'pumpkin-hero-top'}, [
   el('div', {class: 'pumpkin-hero-stage'}, [sprite]),
   el('div', {class: 'pumpkin-hero-copy'}, [
    el('div', {class: 'pumpkin-hero-title-row'}, [
     el('strong', {class: 'pumpkin-kg', text: tray.kg === null ? 'Chưa có bí' : kgText(tray.kg)}),
     el('span', {class: `pumpkin-stage-pill is-${tray.status}`, text: stageTag}),
    ]),
    el('small', {class: 'pond-label', text: STATUS_TEXT[tray.status]}),
   ]),
  ]),
  el('div', {class: 'pumpkin-dots', 'aria-label': 'Bảy ngày trong tuần'}, tray.dots.map(d =>
   el('span', {class: `pumpkin-dot is-${d.state}`, title: `${d.name} · ${d.n} việc`}, [el('i'), el('small', {text: d.name})]))),
 ])];
 if (tray.claim) out.push(el('button', {type: 'button', class: 'primary pumpkin-claim', text: 'Nhận thưởng tuần đã cân', onclick: () => ctx.send({care: 'claim'})}));
 const fr = ctx.frame('hagrid-bi-ro');
 if (fr?.unlocked) out.push(iconButton(fr.worn ? 'close' : 'check', `${fr.worn ? 'Tháo' : 'Đeo'} ${fr.label} trên Mạng Floo`, () => ctx.wear('hagrid-bi-ro', !fr.worn),
  {text: fr.worn ? 'Tháo khung Floo' : 'Đeo khung Floo', class: fr.worn ? 'pumpkin-frame' : 'primary pumpkin-frame'}));
 if (tray.status === 'plant') out.push(el('button', {type: 'button', class: 'primary pumpkin-plant', text: 'Gieo hạt bí miễn phí', onclick: () => ctx.send({care: 'plant'})}));
 if (tray.kg !== null) out.push(el('div', {class: 'pumpkin-actions'}, tray.actions.map(a => el('button', {
  type: 'button', class: `pumpkin-action is-care-${a.care}` + (a.done ? ' is-done' : ''), disabled: !a.ready,
  onclick: () => a.care === 'feed' ? ctx.pickFeed() : a.care === 'gnome' ? ctx.gnome() : ctx.send({care: a.care}),
 }, [
  el('span', {class: 'pumpkin-action-icon', 'aria-hidden': 'true'}, [pixelIcon(CARE_ICON[a.care] || 'care', 2)]),
  el('span', {class: 'pumpkin-action-copy'}, [
   el('strong', {text: a.label}),
   el('small', {text: a.reason || (a.care === 'feed' ? '+10–16 kg' : '+6–10 kg')}),
  ]),
  el('span', {class: `pumpkin-action-badge${a.done ? ' is-done' : ''}`, text: a.done ? 'Xong' : a.care === 'feed' ? 'Chọn' : 'Làm'}),
 ]))));
 return out;
}

function feedTab(tray, ctx) {
 const header = el('div', {class: 'pumpkin-feed-bar'}, [
  el('button', {type: 'button', class: 'pumpkin-back-btn', text: '← Quay lại', onclick: () => ctx.backToCare()}),
  el('div', {class: 'pumpkin-feed-hint'}, [
   el('strong', {text: 'Chọn sản phẩm thú để bón bí'}),
   el('small', {text: 'Tốn 1 món · tăng thêm 10–16 kg cho bí rợ hôm nay'}),
  ]),
 ]);
 const tiles = tray.feeds.map(([id, n]) => {
  const iconNode = ctx.items ? visualItemIcon(ctx.items, id, {size: 36, kind: 'produce'}) : pixelIcon('chest', 2);
  return el('button', {type: 'button', class: 'pumpkin-feed', onclick: () => ctx.send({care: 'feed', item: id})}, [
   el('span', {class: 'pumpkin-feed-icon', 'aria-hidden': 'true'}, [iconNode]),
   el('span', {class: 'pumpkin-feed-copy'}, [
    el('strong', {text: itemDisplayName(id, id)}),
    el('small', {text: '+10–16 kg'}),
   ]),
   el('span', {class: 'pumpkin-feed-qty', text: `×${num(n)}`}),
  ]);
 });
 return [header, el('div', {class: 'pumpkin-feeds'}, tiles)];
}

/** cheer(row, button): this week's board before the weigh-in, every row but your own, once a day per row (server). */
function boardTab(board, which, acp, cheerRow, weeksBar) {
 const cheer = which === 'this' && !board?.weighed ? cheerRow : null;
 if (!board) return [weeksBar, el('p', {class: 'pumpkin-board-empty', text: 'Đang mở Bảng cân bí…'})];
 if (board.error) return [weeksBar, el('p', {class: 'pumpkin-board-empty', text: board.error})];
 const head = el('div', {class: 'pumpkin-board-toolbar'}, [
  weeksBar,
  el('div', {class: 'pumpkin-board-summary'}, [
   el('span', {class: 'pumpkin-summary-pill is-num', text: `${num(board.total || 0)} trái bí`}),
   el('span', {class: `pumpkin-summary-pill${board.weighed ? ' is-gold' : ' is-live'}`, text: board.weighed ? 'Đã chốt cân' : 'Đang thi đấu'}),
  ]),
 ]);
 const actionFor = r => {
  const isMe = r.uid === board.me?.uid;
  if (isMe) return el('span', {class: 'pumpkin-me-tag', text: 'Của bạn'});
  if (!cheer) return el('span', {class: 'pumpkin-act-empty', 'aria-hidden': 'true'});
  return r.cheered
   ? el('span', {class: 'pumpkin-cheered', text: 'Đã cổ vũ'})
   : el('button', {type: 'button', class: 'pumpkin-cheer', text: 'Cổ vũ', onclick: e => cheer(r, e.currentTarget)});
 };
 const podiumRows = (board.rows || []).filter(r => r.rank >= 1 && r.rank <= 3);
 const restRows = (board.rows || []).filter(r => r.rank > 3);

 const podium = podiumRows.length ? [el('section', {class: 'pumpkin-stage', 'aria-label': 'Ba hạng đầu bảng cân bí'}, [
  el('div', {class: 'pumpkin-podium', role: 'list'}, podiumRows.map(r => (
   el('article', {class: `pumpkin-pod is-rank-${r.rank}${r.uid === board.me?.uid ? ' is-me' : ''}`, role: 'listitem'}, [
    el('div', {class: 'pumpkin-pod-crest'}, [
     el('img', {class: 'pumpkin-pod-cup', src: runtimeImageUrl(PODIUM_CUPS[r.rank - 1]), alt: CUP_LABEL[r.rank - 1], decoding: 'async'}),
     el('span', {class: 'pumpkin-pod-seal', text: String(r.rank)}),
    ]),
    el('strong', {class: 'pumpkin-pod-name', text: r.name || 'Phù thủy'}),
    el('div', {class: 'pumpkin-pod-kg', text: kgText(r.kg) + (r.cracked ? ' · nứt' : '')}),
    el('small', {class: 'pumpkin-pod-cheers', text: `${num(r.cheers || 0)} cổ vũ`}),
    el('div', {class: 'pumpkin-pod-acts'}, [
     actionFor(r),
     ...(acp ? [el('button', {type: 'button', class: 'pumpkin-hide', text: 'Ẩn', onclick: () => acp.hide(board.week, r.uid)})] : []),
    ]),
   ])
  ))),
 ])] : [];

 const cell = r => el('li', {class: 'pumpkin-row' + (r.rank <= 3 ? ` is-podium is-rank-${r.rank}` : '') + (r.uid === board.me?.uid ? ' is-me' : '')}, [
  el('b', {class: 'pumpkin-rank', text: `#${r.rank}`}),
  el('span', {class: 'pumpkin-name', text: r.name || 'Phù thủy'}),
  el('span', {class: 'pumpkin-row-kg', text: kgText(r.kg) + (r.cracked ? ' · nứt' : '')}),
  el('small', {class: 'pumpkin-row-cheers', text: `${num(r.cheers || 0)} cổ vũ`}),
  el('span', {class: 'pumpkin-row-acts'}, [
   actionFor(r),
   ...(acp ? [el('button', {type: 'button', class: 'pumpkin-hide', text: 'Ẩn', onclick: () => acp.hide(board.week, r.uid)})] : []),
  ]),
 ]);
 const list = restRows.length ? [el('ol', {class: 'pumpkin-board'}, restRows.map(cell))]
  : !podiumRows.length ? [el('p', {class: 'pumpkin-board-empty', text: 'Chưa có trái bí nào lên bảng tuần này.'})] : [];
 const mine = board.me && !board.rows?.some(r => r.uid === board.me.uid) ? [el('ol', {class: 'pumpkin-board is-mine'}, [cell(board.me)])] : [];
 // ACP: the week's hidden rows (server `withHidden`, HPH only). A row hidden before the weigh-in cannot come back after it.
 const hiddenRow = r => el('li', {class: 'pumpkin-row is-hidden'}, [
  el('b', {class: 'pumpkin-rank', text: '–'}), el('span', {class: 'pumpkin-name', text: r.name || 'Phù thủy'}),
  el('span', {class: 'pumpkin-row-kg', text: kgText(r.kg) + (r.cracked ? ' · nứt' : '')}),
  el('small', {class: 'pumpkin-row-cheers', text: 'Đã ẩn'}),
  el('span', {class: 'pumpkin-row-acts'}, [
   r.canShow ? el('button', {type: 'button', class: 'pumpkin-hide is-show', text: 'Hiện lại', onclick: () => acp.show(board.week, r.uid)})
    : el('small', {text: 'Đã cân'}),
  ]),
 ]);
 const hidden = acp && board.hidden?.length ? [el('p', {class: 'pumpkin-board-head', text: `Đã ẩn · ${board.hidden.length} dòng`}), el('ol', {class: 'pumpkin-board is-hidden'}, board.hidden.map(hiddenRow))] : [];
 return [head, ...podium, ...list, ...mine, ...hidden];
}

function guideTab(view) {
 const level = view?.unlockLevel || 30;
 return [rows(['Việc', 'Cách làm và kết quả'], [
  ['Khi nào có', `Từ cấp ${level}. Mỗi tuần từ 0 giờ thứ Hai tới 20 giờ Chủ nhật giờ Việt Nam có khu Vườn Bí Rợ riêng cạnh chòi bác Hagrid; gieo miễn phí một hạt mỗi tuần, bí nặng 40 kg lúc gieo.`],
  ['Tưới', 'Mỗi ngày một lần, tốn 1 nước tưới thường, bí nặng thêm 6 tới 10 kg.'],
  ['Che sương', 'Mỗi ngày một lần, không tốn gì, bí nặng thêm 6 tới 10 kg.'],
  ['Đuổi ma lùm', 'Mỗi ngày có một con ma lùm lảng vảng cạnh bồn bí. Giữ nó, kéo tay quay một vòng rồi thả như khi dọn ma lùm; bí nặng thêm 6 tới 10 kg.'],
  ['Bón', 'Mỗi ngày một lần, tốn 1 sản phẩm thu từ thú (không nhận đồ mua ở tiệm), bí nặng thêm 10 tới 16 kg.'],
  ['Bỏ ngày', 'Bỏ trọn một ngày không chăm thì bí sụt một phần mười cân. Bỏ hai ngày liền thì bí nứt và cân đứng yên tới hết tuần.'],
  ['Cân bí', '20 giờ Chủ nhật cân bí, cân đóng băng. Bảng cân bí chung toàn diễn đàn; bằng cân thì ai đạt cân đó sớm hơn đứng trên. Cần cấp vườn 30 và tài khoản đủ tuổi.'],
  ['Phần thưởng', 'Sau giờ cân, mở hộp bí và bấm «Nhận thưởng tuần đã cân»: ai có bí nhận số trái bí ngô bằng cân chia 50 (tối đa 8). Hạng nhất, nhì, ba nhận thêm cúp vàng, bạc, đồng của tuần và khung Floo «Bí rợ bự chảng» (một lần). Nút thưởng còn tới giờ cân tuần sau.'],
  ['Khung Floo', 'Đã có khung thì bấm «Đeo khung Floo» ngay trong hộp bí để đeo trên Mạng Floo; bấm lại để tháo.'],
  ['Cổ vũ', 'Bấm «Cổ vũ» khi ghé vườn bạn hoặc ngay trên Bảng cân bí tuần này, mỗi trái bí một lần mỗi ngày. Cổ vũ chỉ đếm lượt, không cộng cân.'],
 ])];
}

/** One frame, one segmented row: «Chăm bí» | «Bảng cân bí» | «Hướng dẫn».
 * opts: {view, dayKey, inventory, claim(command) → Promise<{ok}>, board(data) → Promise, cheer(uid) → Promise<{ok, receipt}>, admin (HPH: «Ẩn» per board row, «Đã ẩn» list with «Hiện lại»), gnome(), onDone()} */
export function openPumpkin(opts, tab = 'care') {
 const content = el('div', {class: 'soil-guide-body pumpkin-body'});
 const seg = el('div', {class: 'creature-seg soil-guide-seg', role: 'tablist', 'aria-label': 'Bí rợ bự chảng'});
 const boards = {};
 let current = tab, which = 'this', feeding = false;
 const ctx = {
  items: opts.items || null,
  send: command => opts.claim({action: 'pumpkin', ...command}).then(r => { feeding = false; if (r?.ok) { opts.onDone?.(r); opts.view = opts.getView?.() ?? opts.view; } show(current); }),
  pickFeed: () => { feeding = true; show('care'); },
  backToCare: () => { feeding = false; show('care'); },
  gnome: () => { dialog.close(); opts.gnome?.(); },
  // Khung Floo «Bí rợ bự chảng», worn right where it is won (opts.frame {state(key), wear(key, on)}).
  frame: key => opts.frame?.state(key) ?? null,
  wear: (key, on) => opts.frame.wear(key, on).then(() => show(current)),
 };
 const loadBoard = w => {
  if (boards[w]) return;
  boards[w] = null;
  opts.board({week: w, ...(opts.admin ? {withHidden: true} : {})}).then(b => { boards[w] = b; }, e => { boards[w] = {error: e?.message || 'Không mở được Bảng cân bí.'}; }).finally(() => current === 'board' && show('board'));
 };
 // ACP: the server checks shout_admins and audits; the board reloads, the row moves to «Đã ẩn» or back.
 const acpSet = (week, uid, hidden) => opts.board({mode: 'hide', week, uid, hidden}).then(() => { delete boards[which]; show('board'); },
  e => { boards[which] = {error: e?.message || (hidden ? 'Không ẩn được dòng.' : 'Không hiện lại được dòng.')}; show('board'); });
 const acp = opts.admin ? {hide: (week, uid) => acpSet(week, uid, true), show: (week, uid) => acpSet(week, uid, false)} : null;
 // «Cổ vũ» from the board: the same garden action as a visit's (pumpkin cheer {target}); the row updates in place.
 const cheerRow = (r, button) => {
  button.disabled = true;
  opts.cheer(r.uid).then(res => { if (res?.ok) { r.cheered = true; r.cheers = res.receipt?.pumpkin?.cheers ?? (r.cheers || 0) + 1; } if (current === 'board') show('board'); });
 };
 const show = id => {
  current = id;
  const tray = pumpkinTray(opts.view, opts.dayKey, opts.inventory?.() ?? {});
  if (id === 'board') {
   loadBoard(which);
   const weeks = el('div', {class: 'creature-seg pumpkin-weeks', role: 'tablist', 'aria-label': 'Chọn tuần'}, [['this', 'Tuần này'], ['last', 'Tuần trước']].map(([w, text]) =>
    el('button', {type: 'button', role: 'tab', 'aria-selected': String(w === which), text, onclick: () => { which = w; show('board'); }})));
   content.replaceChildren(...boardTab(boards[which], which, acp, opts.cheer && cheerRow, weeks));
  } else content.replaceChildren(...(id === 'guide' ? guideTab(opts.view) : !tray ? [] : feeding ? feedTab(tray, ctx) : careTab(tray, ctx)));
  for (const b of seg.children) b.setAttribute('aria-selected', String(b.dataset.tab === id));
 };
 for (const [id, text] of [['care', 'Chăm bí'], ['board', 'Bảng cân bí'], ['guide', 'Hướng dẫn']]) seg.append(el('button', {type: 'button', role: 'tab', 'data-tab': id, text, onclick: () => { feeding = false; show(id); }}));
 const dialog = el('dialog', {class: 'owl-letter soil-guide pumpkin-guide is-wide', 'aria-labelledby': 'pumpkinTitle'}, [
  el('div', {class: 'popover-heading'}, [el('h2', {id: 'pumpkinTitle', text: 'Bí rợ bự chảng'}), iconButton('close', 'Đóng', () => dialog.close(), {class: 'gp-close'})]),
  seg, content,
 ]);
 show(tab);
 (document.getElementById('gameShell') || document.body).append(dialog);
 closeOnBackdrop(dialog);
 dialog.addEventListener('close', () => dialog.remove());
 dialog.showModal();
}

/** receipt.pumpkin as a toast: a care's gain, a cheer, or the week's prize (pumpkins, cup, frame). */
export function pumpkinReceiptText(r) {
 if (!r) return '';
 if (r.care === 'plant') return `Đã gieo hạt bí · ${kgText(r.kg)}`;
 if (r.care === 'cheer') return `Đã cổ vũ · bí có ${r.cheers} lượt cổ vũ`;
 if (r.care) return `${CARE_LABEL[r.care] || r.care} · +${kgText(r.gain)} · bí nặng ${kgText(r.kg)}`;
 return [`Hạng ${r.rank} · ${kgText(r.kg)}`, r.pumpkins && `+${r.pumpkins} trái bí ngô`, r.cup && CUP_LABEL[r.rank - 1], r.frame && 'khung Floo «Bí rợ bự chảng»']
  .filter(Boolean).join(' · ');
}
