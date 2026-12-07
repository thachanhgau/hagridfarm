// Mở rộng 2 phần A «Dọn ma lùm» (HPVN docs/garden/expansion-2-plan.md §2, server functions/games/garden-gnome-core.js).
// The server owns the day's schedule, what is thrown, the water and «Sổ ma lùm»; the game draws snapshot.gnome and
// sends {action:'gnome', slot}. Where a gnome stands, the swing, the distance, the combo and the personal best are
// client-only and never sent. tossSchedule mirrors the server for the parity test (garden-gnome.test.mjs).
import {el,closeOnBackdrop} from './ui-utils.mjs?v=27.1.10';
import {iconButton} from './pixel-icons.mjs?v=27.1.10';
import {drawGnome,GNOME_FRAME} from './garden-duty-art.mjs?v=27.1.10';
import {runtimeImageUrl} from './runtime-image-url.mjs?v=27.1.10';

const HOUR = 3_600_000, VN_OFFSET = 7 * HOUR, FIRST_HOUR = 6, LAST_HOUR = 22;
export const TOSS_PER_DAY = 5;
export const GNOMES = Object.freeze({
 gnome_common: 'Ma lùm', gnome_hat: 'Ma lùm đội nón', gnome_beard: 'Ma lùm râu dài', gnome_noel: 'Ma lùm Noel',
 gnome_mud: 'Ma lùm bùn', gnome_sleepy: 'Ma lùm ngủ gật', gnome_gold: 'Ma lùm vàng',
});
export const RARE_GNOMES = Object.freeze(Object.keys(GNOMES).slice(1));

// FNV-1a 32-bit, same as the server.
export function fnv(text) {
 let h = 0x811c9dc5;
 for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193) >>> 0;
 return h;
}

/** Same as the server's tossSchedule: [{slot, at}], one gnome per equal window of 06:00–22:00 VN. */
export function tossSchedule(uid, dayKey) {
 const start = Date.parse(`${dayKey}T00:00:00Z`) - VN_OFFSET + FIRST_HOUR * HOUR;
 const windowMin = ((LAST_HOUR - FIRST_HOUR) * 60) / TOSS_PER_DAY;
 return Array.from({length: TOSS_PER_DAY}, (_, slot) => ({
  slot, at: start + Math.round((slot * windowMin + (fnv(`gnome:${uid}:${dayKey}:${slot}`) % Math.floor(windowMin))) * 60_000),
 }));
}

// Art (build-gnome-art.mjs, 80 × 80, feet at 40, 76). The scene falls back to drawGnome while a frame is missing.
export const gnomeFile = (id, frame) => `environment/gnomes/${id}/${frame}.png`;
export const GNOME_FILES = Object.keys(GNOMES).flatMap(id => ['wriggle-1', 'wriggle-2', 'fly', 'book'].map(f => gnomeFile(id, f)));
export const DUTY_FLY_FILE = 'environment/elves/ma-lum/flung.png';
export {drawGnome, GNOME_FRAME};

const vnDay = now => new Date(now + VN_OFFSET).toISOString().slice(0, 10);
/** True once the view's schedule is from an earlier VN day than `now` (the game re-reads the garden). */
export const gnomeViewStale = (view, now) => (view?.slots || []).some(s => s.at < Date.parse(`${vnDay(now)}T00:00:00Z`) - VN_OFFSET);

/** Gnomes up now: today's slots from the view that have popped up, are not thrown and are not in `skip` (held, flying). */
export function gnomeSpots(view, now, skip = new Set()) {
 const day = vnDay(now);
 if (gnomeViewStale(view, now)) return []; // yesterday's gnomes the server would refuse
 return (view?.slots || []).filter(s => !s.thrown && s.at <= now && !skip.has(s.slot))
  .map(s => ({key: `toss:${s.slot}`, slot: s.slot, id: s.rare || 'gnome_common', seed: fnv(`gnome-plot:${day}:${s.slot}`), base: fnv(`gnome-plot:${day}`)}));
}

/** Where a toss gnome stands among `cells` spots (two side corners per open plot): {cell, ring}. Depends only on the
 * day and slot, so throwing one never moves the others; distinct slots never share a (cell, ring). */
export function gnomeCell(spot, cells) {
 return {cell: (spot.base + spot.slot) % cells, ring: Math.floor(spot.slot / cells)};
}

// The swing: angle swept around the gnome's spot while held. One turn (with a little slack) throws it.
// Calibration knobs: MIN_TURNS, the metres per turn and per rad/s, the cap.
export const SWING = Object.freeze({minTurns: 0.75, base: 4, perTurn: 5, perSpeed: 1.5, cap: 60, recentMs: 300, minRadius: 8});
export function createSwing(center, swing = SWING) {
 let last = null, total = 0;
 const trail = [];
 return {
  move(x, y, t) {
   const dx = x - center[0], dy = y - center[1];
   if (Math.hypot(dx, dy) < swing.minRadius) return;
   const a = Math.atan2(dy, dx);
   if (last !== null) {
    let d = a - last;
    if (d > Math.PI) d -= 2 * Math.PI; else if (d < -Math.PI) d += 2 * Math.PI;
    total += d;
    trail.push([t, d]);
   }
   last = a;
  },
  /** {turns, metres} at `t`; metres null when the swing is too short to throw. */
  release(t) {
   const turns = Math.abs(total) / (2 * Math.PI);
   const recent = Math.abs(trail.filter(([at]) => at >= t - swing.recentMs).reduce((sum, [, d]) => sum + d, 0));
   const speed = recent / (swing.recentMs / 1000);
   return {turns, metres: turns < swing.minTurns ? null : Math.min(swing.cap, Math.round(swing.base + turns * swing.perTurn + speed * swing.perSpeed))};
  },
 };
}

// Personal best and combo: this browser only (localStorage may throw or be empty in private windows).
const BEST_KEY = 'hagrid.gnome.best', COMBO_MS = 20_000;
export function readBest(store = globalThis.localStorage) { try { return Math.max(0, Number(store?.getItem(BEST_KEY)) || 0); } catch { return 0; } }
function writeBest(metres, store) { try { store?.setItem(BEST_KEY, String(metres)); } catch { /* private window */ } }
/** Records one throw: {metres, combo, best, record}. `memo` holds the last throw time and combo between calls. */
export function scoreThrow(metres, now, memo, store = globalThis.localStorage) {
 memo.combo = memo.at && now - memo.at <= COMBO_MS ? memo.combo + 1 : 1;
 memo.at = now;
 const before = readBest(store), record = metres > before;
 if (record) writeBest(metres, store);
 return {metres, combo: memo.combo, best: Math.max(before, metres), record};
}
export const throwText = ({metres, combo, record}) => `Ném xa ${metres} m${combo > 1 ? ` · combo ×${combo}` : ''}${record ? ' · kỷ lục mới' : ''}`;

/** A gnome receipt as a toast tail: water, the rare gnome recorded, the statue. */
export function gnomeReceiptText(receipt) {
 if (!receipt) return '';
 return [` · +${receipt.water} nước tưới`, receipt.rare && ` · Sổ ma lùm ghi thêm ${GNOMES[receipt.rare] || receipt.rare}`,
  receipt.gift && ' · đủ sáu loài, nhận Tượng ma lùm'].filter(Boolean).join('');
}

/** The arc from `from` over the fence to `to` at `k` in [0, 1]. */
export function arcPoint(from, to, k, peak) {
 return [Math.round(from[0] + (to[0] - from[0]) * k), Math.round(from[1] + (to[1] - from[1]) * k - Math.sin(k * Math.PI) * peak)];
}

const GNOME_STATUE_FILE = 'decor-assets/native/ev_gnome_statue.png';
const GNOME_LORE = Object.freeze({
 gnome_hat: {
  tier: 'Hiếm',
  blurb: 'Đội chiếc mũ nhọn màu đỏ sờn mép, rất khoái chui lên từ luống bí rợ rồi chạy lạch bạch quanh hàng rào.',
  clue: 'Thường rúc gần luống đất — nghe bảo nó đội một chiếc mũ chóp đỏ dễ nhận ra từ xa.',
  how: 'Xuất hiện ngẫu nhiên khi ném 5 ma lùm mỗi ngày (06:00–22:00 giờ VN), mỗi lượt có 10% ghi sổ loài hiếm chưa gặp.',
 },
 gnome_beard: {
  tier: 'Hiếm',
  blurb: 'Sở hữu bộ râu trắng dày cộm lấm tấm đất vườn, hay đứng im giả vờ làm hòn đá cuội dưới gốc cây.',
  clue: 'Bác Hagrid kể có lão ma lùm râu rậm dài chấm đất, hay nấp sát mép luống.',
  how: 'Xuất hiện ngẫu nhiên khi ném 5 ma lùm mỗi ngày (06:00–22:00 giờ VN), không trùng loài đã có trong sổ.',
 },
 gnome_noel: {
  tier: 'Hiếm',
  blurb: 'Đội mũ ông già Noel đỏ trắng quanh năm suốt tháng, cực kỳ thích nhòm trộm ánh lửa từ chòi bác Hagrid.',
  clue: 'Dù trời nắng hay tuyết rơi, nó vẫn đội chiếc mũ bông tròn đặc trưng của mùa lễ hội.',
  how: 'Xuất hiện ngẫu nhiên khi ném 5 ma lùm mỗi ngày (06:00–22:00 giờ VN), gặp quanh năm không cần chờ tháng 12.',
 },
 gnome_mud: {
  tier: 'Hiếm',
  blurb: 'Mình mẩy lấm lem bùn ướt từ đầu đến chân, cứ nghe tiếng tưới nước là lại trồi lên nghịch ngợm.',
  clue: 'Thích lăn lộn dưới rãnh đất ẩm sau mỗi lần tưới cây — để ý dáng người dính đầy bùn đất.',
  how: 'Xuất hiện ngẫu nhiên khi ném 5 ma lùm mỗi ngày (06:00–22:00 giờ VN), mỗi lượt +1 nước tưới thường.',
 },
 gnome_sleepy: {
  tier: 'Rất hiếm',
  blurb: 'Đội mũ ngủ sọc xám lúc nào cũng gà gật, nhiều khi bị tóm xoay vòng bay qua rào rồi vẫn còn ngái ngủ.',
  clue: 'Hiếm gặp hơn bình thường — đầu gục xuống cùng chiếc mũ ngủ buông dài một bên.',
  how: 'Tỉ lệ gặp thấp hơn các loài thường khi ném 5 ma lùm mỗi ngày (06:00–22:00 giờ VN).',
 },
 gnome_gold: {
  tier: 'Siêu hiếm',
  blurb: 'Loài ma lùm hiếm nhất trong cả khu vườn, toàn thân óng ánh sắc vàng như bước ra từ hầm Gringotts.',
  clue: 'Loài siêu hiếm nhất trong Sổ ma lùm — tỏa ánh vàng rực khi chui lên luống cây.',
  how: 'Trọng số thấp nhất trong 6 loài hiếm; sưu tầm các loài khác trước sẽ giúp tỉ lệ ra Ma lùm vàng tăng dần.',
 },
});

function bookTab(view, selectedId, onSelect) {
 const caught = new Set(view?.book?.caught || []), all = view?.book?.all || RARE_GNOMES;
 const caughtCount = all.filter(id => caught.has(id)).length;
 const perDay = view?.perDay || TOSS_PER_DAY;
 const today = (view?.slots || []).filter(s => s.thrown).length;
 const now = Date.now();
 const upNow = gnomeSpots(view, now).length;
 const best = readBest();
 const pct = Math.min(100, Math.round((today / Math.max(1, perDay)) * 100));
 const complete = caughtCount >= all.length;

 const kpis = el('div', {class: 'gnome-kpi-grid'}, [
  el('div', {class: 'gnome-kpi is-today'}, [
   el('small', {text: 'Dọn hôm nay'}),
   el('strong', {text: `${today} / ${perDay} con`}),
   el('div', {class: 'gnome-kpi-bar', 'aria-hidden': 'true'}, [el('i', {style: `width:${pct}%`})]),
   el('span', {text: upNow > 0 ? `${upNow} con đang ló lên vườn` : today >= perDay ? 'Đã dọn sạch hôm nay' : '+1 nước tưới mỗi con'}),
  ]),
  el('div', {class: 'gnome-kpi is-best'}, [
   el('small', {text: 'Kỷ lục ném xa'}),
   el('strong', {text: best ? `${best} m` : 'Chưa có'}),
   el('span', {text: 'Lưu cục bộ trên máy này'}),
  ]),
  el('div', {class: `gnome-kpi is-dex${complete ? ' is-complete' : ''}`}, [
   el('small', {text: 'Sổ ma lùm'}),
   el('strong', {text: `${caughtCount} / ${all.length} loài`}),
   el('span', {text: complete ? 'Đủ bộ · đã mở Tượng ma lùm' : `Còn ${all.length - caughtCount} loài hiếm`}),
  ]),
 ]);

 const cards = el('div', {class: 'gnome-dex-grid', role: 'list', 'aria-label': 'Sáu loài ma lùm hiếm'}, all.map((id, idx) => {
  const has = caught.has(id), isGold = id === 'gnome_gold', active = selectedId === id;
  const info = GNOME_LORE[id] || {tier: 'Hiếm'};
  const name = has ? (GNOMES[id] || id) : 'Chưa gặp';
  const tag = has ? (isGold ? 'Siêu hiếm' : 'Đã ghi sổ') : info.tier;
  return el('button', {
   type: 'button',
   class: `gnome-card${has ? ' is-caught' : ' is-locked'}${isGold ? ' is-gold' : ''}`,
   role: 'listitem',
   'aria-pressed': String(active),
   'aria-label': `${name} · bấm để xem chi tiết`,
   onclick: () => onSelect(active ? null : id),
  }, [
   el('span', {class: 'gnome-card-num', text: `#${idx + 1}`}),
   el('div', {class: 'gnome-portrait'}, [
    el('img', {
     class: 'gnome-sprite',
     src: runtimeImageUrl(gnomeFile(id, 'book')),
     alt: has ? name : '',
     width: 80,
     height: 80,
     decoding: 'async',
    }),
   ]),
   el('strong', {class: 'gnome-card-name', text: name}),
   el('span', {class: `gnome-card-tag${has ? ' is-caught' : ''}${isGold ? ' is-gold' : ''}`, text: tag}),
  ]);
 }));

 let detail = null;
 if (selectedId && all.includes(selectedId)) {
  const has = caught.has(selectedId), isGold = selectedId === 'gnome_gold';
  const idx = all.indexOf(selectedId) + 1;
  const info = GNOME_LORE[selectedId] || {tier: 'Hiếm', blurb: 'Một loài ma lùm hiếm trong vườn bác Hagrid.', clue: 'Cứ chăm dọn ma lùm mỗi ngày để gặp loài này.', how: 'Xuất hiện ngẫu nhiên khi ném 5 ma lùm mỗi ngày.'};
  detail = el('section', {class: `gnome-detail-card${has ? ' is-caught' : ' is-locked'}${isGold ? ' is-gold' : ''}`, 'aria-live': 'polite'}, [
   el('div', {class: 'gnome-detail-stage', 'aria-hidden': 'true'}, [
    el('img', {
     class: 'gnome-detail-sprite',
     src: runtimeImageUrl(gnomeFile(selectedId, 'book')),
     alt: '',
     width: 80,
     height: 80,
     decoding: 'async',
    }),
   ]),
   el('div', {class: 'gnome-detail-copy'}, [
    el('div', {class: 'gnome-detail-head'}, [
     el('strong', {text: has ? (GNOMES[selectedId] || selectedId) : `Loài bí ẩn #${idx}`}),
     el('span', {class: `gnome-card-tag${has ? ' is-caught' : ''}${isGold ? ' is-gold' : ''}`, text: info.tier}),
     el('span', {class: `gnome-status-pill${has ? ' is-caught' : ''}`, text: has ? 'Đã ghi sổ' : 'Chưa gặp'}),
     el('button', {type: 'button', class: 'gnome-detail-close', 'aria-label': 'Thu gọn ghi chép', text: '×', onclick: () => onSelect(null)}),
    ]),
    el('p', {class: 'gnome-detail-desc', text: has ? info.blurb : info.clue}),
    el('small', {class: 'gnome-detail-how', text: `Cách gặp: ${info.how}`}),
   ]),
  ]);
 } else {
  detail = el('p', {class: 'gnome-inspect-hint', text: 'Chạm vào bất kỳ ô ma lùm nào phía trên để xem ghi chép và cách gặp.'});
 }

 const reward = el('div', {class: `gnome-reward-card${complete ? ' is-unlocked' : ''}`}, [
  el('div', {class: 'gnome-reward-stage', 'aria-hidden': 'true'}, [
   el('img', {class: 'gnome-statue-art', src: runtimeImageUrl(GNOME_STATUE_FILE), alt: '', width: 64, height: 96, decoding: 'async'}),
  ]),
  el('div', {class: 'gnome-reward-copy'}, [
   el('div', {class: 'gnome-reward-head'}, [
    el('strong', {text: 'Tượng ma lùm'}),
    el('span', {class: `gnome-reward-pill${complete ? ' is-done' : ''}`, text: complete ? 'Đã mở khóa' : `Đủ ${all.length}/${all.length} loài`}),
   ]),
   el('p', {text: 'Đồ trang trí kỷ niệm (1×1 ô, xoay 2 hướng) — tự tặng một lần vào Kho khi sưu tầm đủ cả sáu loài hiếm.'}),
  ]),
 ]);

 return [
  kpis,
  el('div', {class: 'gnome-sec-head'}, [
   el('span', {text: 'Bộ sưu tập ma lùm hiếm'}),
   el('small', {class: 'gnome-sec-tip', text: 'Chạm để xem chi tiết'}),
   el('b', {class: 'gnome-sec-badge', text: `${caughtCount}/${all.length}`}),
  ]),
  cards,
  detail,
  reward,
 ];
}

function guideTab(view) {
 const level = view?.unlockLevel || 15, perDay = view?.perDay || TOSS_PER_DAY;
 const entries = [
  ['Khi nào có', `Từ cấp ${level}, mỗi ngày ${perDay} con chui lên ruộng từ 6 giờ sáng tới 10 giờ tối giờ Việt Nam, ở lại tới hết ngày.`],
  ['Cách ném', 'Giữ con ma lùm, kéo tay quay quanh chỗ nó đứng rồi thả. Đủ một vòng thì nó bay qua hàng rào; chưa đủ thì rơi lại chỗ cũ.'],
  ['Quãng ném', 'Quay nhiều vòng, nhanh thì ném xa hơn; ném con kế tiếp trong 20 giây thì chuỗi tăng một. Kỷ lục chỉ lưu ở trình duyệt này, không xếp hạng.'],
  ['Phần thưởng', `Mỗi con được 1 nước tưới thường, tối đa ${perDay} nước mỗi ngày.`],
  ['Sổ ma lùm', 'Mỗi lần ném có thể gặp một ma lùm hiếm chưa có (vàng hiếm nhất). Sổ chỉ để sưu tầm; đủ sáu loài nhận một lần Tượng ma lùm.'],
  ['Ma lùm phá ruộng', 'Từ cấp 130, ma lùm trong việc của bác Hagrid cũng ném như vậy. Ma lùm dọn chơi không cắn cây, chó đuôi nĩa không ăn.'],
 ];
 return [
  el('div', {class: 'gnome-guide-list'}, entries.map(([title, desc]) =>
   el('article', {class: 'gnome-guide-item'}, [
    el('strong', {text: title}),
    el('p', {text: desc}),
   ]),
  )),
 ];
}

/** «Sổ ma lùm» and «Hướng dẫn» in one frame, one segmented row. `view` = snapshot.gnome. */
export function openGnomeBook(view, tab = 'book') {
 const content = el('div', {class: 'soil-guide-body'});
 const seg = el('div', {class: 'creature-seg soil-guide-seg', role: 'tablist', 'aria-label': 'Dọn ma lùm'});
 const all = view?.book?.all || RARE_GNOMES;
 const caught = view?.book?.caught || [];
 let current = tab, selectedId = caught.find(id => all.includes(id)) || all[0] || null;
 const select = id => { selectedId = id; if (current === 'book') show('book'); };
 const show = id => {
  current = id;
  content.replaceChildren(...(id === 'guide' ? guideTab(view) : bookTab(view, selectedId, select)));
  for (const b of seg.children) b.setAttribute('aria-selected', String(b.dataset.tab === id));
 };
 for (const [id, text] of [['book', 'Sổ ma lùm'], ['guide', 'Hướng dẫn']]) seg.append(el('button', {type: 'button', role: 'tab', 'data-tab': id, text, onclick: () => show(id)}));
 const dialog = el('dialog', {class: 'owl-letter soil-guide gnome-guide is-wide', 'aria-labelledby': 'gnomeGuideTitle'}, [
  el('div', {class: 'popover-heading'}, [el('h2', {id: 'gnomeGuideTitle', text: 'Dọn ma lùm'}), iconButton('close', 'Đóng', () => dialog.close(), {class: 'gp-close'})]),
  seg, content,
 ]);
 show(tab);
 (document.getElementById('gameShell') || document.body).append(dialog);
 closeOnBackdrop(dialog);
 dialog.addEventListener('close', () => dialog.remove());
 dialog.showModal();
}
