// Mở rộng 2 phần C «Hồ sâu về đêm» (HPVN docs/garden/expansion-2-plan.md §4, server functions/games/garden-night-pond-core.js).
// The server owns the gifts and what is taken (snapshot.nightPond, two a night); the game draws the same schedule from
// the VN clock and sends {action:'nightPond', visit}. nightSchedule mirrors the server for the parity test
// (garden-night-pond.test.mjs). Visiting another garden shows its visitors (visit.nightPond, host: true), never a gift.
import {el,closeOnBackdrop} from './ui-utils.mjs?v=27.1.11';
import {iconButton} from './pixel-icons.mjs?v=27.1.11';

const MINUTE = 60_000, HOUR = 60 * MINUTE, DAY = 24 * HOUR, VN_OFFSET = 7 * HOUR;
const FIRST_HOUR = 19, NIGHT_HOURS = 10;
export const STAY_MIN = 90, GIFTS_PER_NIGHT = 2;
const SYNODIC_DAYS = 29.530588861;
// Full moon (Meeus, Astronomical Algorithms ch. 49, main terms: within a few minutes of the real one). The full-moon
// night is the one whose midnight (VN) is within half a day of it, so exactly one night of each lunar month.
const rad = deg => (deg * Math.PI) / 180;
function fullMoonAt(k) { // k = lunation from 06/01/2000 + 0.5
  const T = k / 1236.85, E = 1 - 0.002516 * T;
  const M = rad(2.5534 + 29.1053567 * k), Mp = rad(201.5643 + 385.81693528 * k), F = rad(160.7108 + 390.67050284 * k);
  const jde = 2451550.09766 + SYNODIC_DAYS * k + 0.00015437 * T * T
    - 0.40614 * Math.sin(Mp) + 0.17302 * E * Math.sin(M) + 0.01614 * Math.sin(2 * Mp) + 0.01043 * Math.sin(2 * F)
    + 0.00734 * E * Math.sin(Mp - M) - 0.00515 * E * Math.sin(Mp + M) + 0.00209 * E * E * Math.sin(2 * M)
    - 0.00111 * Math.sin(Mp - 2 * F) - 0.00057 * Math.sin(Mp + 2 * F) + 0.00056 * E * Math.sin(2 * Mp + M);
  return (jde - 2440587.5) * DAY;
}
export const VISITORS = Object.freeze({
 squid: Object.freeze({name: 'Mực khổng lồ', gift: '1 Cá nhỏ'}),
 merperson: Object.freeze({name: 'Người cá', gift: '2 nước tưới'}),
});

// FNV-1a 32-bit, same as the server.
function fnv(text) {
 let h = 0x811c9dc5;
 for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193) >>> 0;
 return h;
}

/** Same as the server: the VN date the night of `now` started on, or null between 05:00 and 19:00 VN. */
export function nightKeyAt(now) {
 const vn = new Date(now + VN_OFFSET), hour = vn.getUTCHours();
 if (hour >= FIRST_HOUR) return vn.toISOString().slice(0, 10);
 if (hour < FIRST_HOUR + NIGHT_HOURS - 24) return new Date(now + VN_OFFSET - DAY).toISOString().slice(0, 10);
 return null;
}
const nightStart = key => Date.parse(`${key}T00:00:00Z`) - VN_OFFSET + FIRST_HOUR * HOUR;
/** Same as the server: the night whose VN midnight is within half a day of the full moon. */
export function fullMoon(key) {
 const midnight = nightStart(key) + (24 - FIRST_HOUR) * HOUR;
 const k = Math.round((midnight / DAY + 2440587.5 - 2451550.09766) / SYNODIC_DAYS - 0.5) + 0.5;
 return [k - 1, k, k + 1].some(n => { const d = fullMoonAt(n) - midnight; return d >= -DAY / 2 && d < DAY / 2; });
}
/** Same as the server: [{id, kind, at, until}] in time order. */
export function nightSchedule(key) {
 const start = nightStart(key), half = (NIGHT_HOURS * 60) / 2, visits = [];
 const windows = {squid: [[0, half], [half, half]], merperson: fullMoon(key) ? [[0, half], [half, half]] : [[0, 2 * half]]};
 for (const [kind, list] of Object.entries(windows)) list.forEach(([from, length], slot) => {
  const id = `${kind}:${slot}`, at = start + (from + (fnv(`night:${key}:${id}`) % (length - STAY_MIN + 1))) * MINUTE;
  visits.push({id, kind, at, until: at + STAY_MIN * MINUTE});
 });
 return visits.sort((a, b) => a.at - b.at || a.id.localeCompare(b.id));
}

// The emulator's QA clock (server GARDEN_QA_NIGHT_MINUTES, sent as view.qaShift); 0 in production.
const shifted = (view, now) => now + (Number.isFinite(view?.qaShift) ? view.qaShift : 0);
/** Visitors at the pond now: [{id, kind, at, until}], without the ones this account was gifted tonight. */
export function visitorsHere(view, realNow, skip = new Set()) {
 if (!view) return [];
 const now = shifted(view, realNow);
 const key = nightKeyAt(now);
 if (!key) return [];
 const taken = new Set(!view.host && view.night === key ? (view.visits || []).filter(v => v.taken).map(v => v.id) : []);
 return nightSchedule(key).filter(v => v.at <= now && now < v.until && !taken.has(v.id) && !skip.has(v.id));
}
/** Gifts left tonight for this account (the view's count, reset when the night changes). */
// giftsLeft takes the real clock (it applies view.qaShift itself), like visitorsHere.
export const giftsLeft = (view, now) => Math.max(0, (view?.perNight || GIFTS_PER_NIGHT) - (view?.night === nightKeyAt(shifted(view, now)) ? view?.taken || 0 : 0));

// Art (build-night-pond-art.mjs). The scene draws the code fallback below while a frame is missing.
export const nightFile = frame => `environment/night-pond/${frame}.png`;
export const NIGHT_FRAMES = Object.freeze(['squid-rise', 'squid-sink', 'ripple', 'merperson-sit', 'merperson-sing', 'merperson-rise']);
export const NIGHT_FILES = NIGHT_FRAMES.map(nightFile);
export const NIGHT_FRAME = Object.freeze({width: 96, height: 96, pivotX: 48, pivotY: 80});
/** The frame a visit shows at `tick` ms: the squid rises, sinks, leaves a ripple; the merperson sits and sings on the
 * rock, and on the full moon's second visit rises from the water. Every frame carries its own water ellipse. */
export function visitorFrame({id, kind}, tick) {
 const phase = Math.floor(tick / 1400);
 if (kind === 'squid') return ['squid-rise', 'squid-sink', 'ripple'][phase % 3];
 return id === 'merperson:1' ? 'merperson-rise' : phase % 2 ? 'merperson-sing' : 'merperson-sit';
}

/** Code fallback, feet (water line) at x, y. */
export function drawVisitor(ctx, kind, x, y, tick = 0) {
 const px = (c, l, t, w, h) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x + l), Math.round(y + t), w, h); };
 ctx.save();
 ctx.globalAlpha = 0.7;
 ctx.strokeStyle = '#B7DEE0'; ctx.lineWidth = 2;
 const r = 14 + ((tick / 90) % 10);
 ctx.beginPath(); ctx.ellipse(Math.round(x), Math.round(y), r, r / 2, 0, 0, Math.PI * 2); ctx.stroke();
 ctx.globalAlpha = 1;
 if (kind === 'squid') {
  const lift = Math.floor(tick / 1400) % 2 ? 10 : 22;
  for (const [dx, sway] of [[-8, -1], [8, 1]]) for (let i = 0; i < lift; i += 3) px(i < lift - 6 ? '#6961A6' : '#B378FF', dx + sway * Math.round(Math.sin((i + tick / 200) / 5) * 3), -i - 3, 5, 3);
 } else {
  px('#24483F', -9, -6, 18, 6); // tail in the water
  px('#5D6046', -6, -22, 12, 16); // body
  px('#71934B', -5, -32, 10, 10); // head
  px('#142620', -7, -34, 14, 5); px('#142620', -8, -30, 3, 14); // hair
  if (Math.floor(tick / 1400) % 2) px('#E8F0ED', 6, -42 - ((tick / 120) % 8), 3, 3); // a note
 }
 ctx.restore();
}

/** The gift line of a receipt. */
export function nightReceiptText(receipt) {
 if (!receipt) return '';
 const who = VISITORS[receipt.kind]?.name || 'Khách hồ';
 const gift = receipt.gift?.item ? `+${receipt.gift.amount} Cá nhỏ` : `+${receipt.gift?.water || 0} nước tưới`;
 return `${who} tặng ${gift} · đêm nay đã nhận ${receipt.taken}/${GIFTS_PER_NIGHT} quà.`;
}

const hhmm = at => new Date(at + VN_OFFSET).toISOString().slice(11, 16);
const rows = (head, list) => el('div', {class: 'soil-guide-table', role: 'table', style: `--cols:${head.length}`}, [
 el('div', {class: 'soil-guide-row is-head', role: 'row'}, head.map(text => el('span', {role: 'columnheader', text}))),
 ...list.map(cells => el('div', {class: 'soil-guide-row', role: 'row'}, cells.map((text, i) => el('span', {role: 'cell', 'data-label': head[i], text})))),
]);

function tonightTab(view, realNow) {
 const now = shifted(view, realNow);
 const key = nightKeyAt(now) ?? new Date(now + VN_OFFSET).toISOString().slice(0, 10);
 const taken = new Set(!view?.host && view?.night === key ? (view.visits || []).filter(v => v.taken).map(v => v.id) : []);
 const state = v => taken.has(v.id) ? 'Đã nhận quà' : now >= v.until ? 'Đã về' : now >= v.at ? 'Đang ở hồ' : 'Chưa tới';
 return [rows(['Khách', 'Giờ ghé', 'Quà', 'Lúc này'], nightSchedule(key).map(v => [VISITORS[v.kind].name, `${hhmm(v.at)} – ${hhmm(v.until)}`, view?.host ? 'Chỉ ở vườn của chủ' : VISITORS[v.kind].gift, state(v)])),
  rows(['Đêm', 'Quà còn nhận'], [[fullMoon(key) ? 'Trăng tròn: người cá ghé hai lần' : 'Đêm thường', view?.host ? 'Không có quà khi đi thăm' : `${giftsLeft(view, realNow)}/${view?.perNight || GIFTS_PER_NIGHT}`]])];
}

function guideTab(view) {
 const level = view?.unlockLevel || 130, per = view?.perNight || GIFTS_PER_NIGHT;
 return [rows(['Việc', 'Cách làm và kết quả'], [
  ['Khi nào có', `Vườn đã đào hồ (từ cấp ${level}): khách ghé từ 7 giờ tối tới 5 giờ sáng giờ Việt Nam, mỗi lượt ở lại ${STAY_MIN} phút, cùng giờ ở mọi vườn.`],
  ['Mực khổng lồ', 'Hai lượt mỗi đêm, một trước và một sau nửa đêm. Chạm vòi mực: 1 Cá nhỏ.'],
  ['Người cá', 'Một lượt mỗi đêm, đêm trăng tròn hai lượt. Chạm người cá: 2 nước tưới thường.'],
  ['Giới hạn quà', `Tối đa ${per} món quà mỗi đêm cho mỗi tài khoản, mỗi lượt ghé tặng một lần.`],
  ['Đi thăm vườn', 'Vườn bạn bè vẫn thấy khách, nhưng chỉ chủ vườn nhận quà.'],
  ['Chỉ ghé thăm', 'Không nuôi, không bán, không có kỷ vật, không cho điểm kinh nghiệm.'],
 ])];
}

/** «Đêm nay» and «Hướng dẫn» in one frame, one segmented row. `view` = snapshot.nightPond or the host's. */
export function openNightPond(view, now, tab = 'tonight') {
 const content = el('div', {class: 'soil-guide-body'});
 const seg = el('div', {class: 'creature-seg soil-guide-seg', role: 'tablist', 'aria-label': 'Hồ sâu về đêm'});
 const show = id => {
  content.replaceChildren(...(id === 'guide' ? guideTab(view) : tonightTab(view, now)));
  for (const b of seg.children) b.setAttribute('aria-selected', String(b.dataset.tab === id));
 };
 for (const [id, text] of [['tonight', 'Đêm nay'], ['guide', 'Hướng dẫn']]) seg.append(el('button', {type: 'button', role: 'tab', 'data-tab': id, text, onclick: () => show(id)}));
 const dialog = el('dialog', {class: 'owl-letter soil-guide night-pond-guide is-wide', 'aria-labelledby': 'nightPondTitle'}, [
  el('div', {class: 'popover-heading'}, [el('h2', {id: 'nightPondTitle', text: 'Hồ sâu về đêm'}), iconButton('close', 'Đóng', () => dialog.close(), {class: 'gp-close'})]),
  seg, content,
 ]);
 show(tab);
 (document.getElementById('gameShell') || document.body).append(dialog);
 closeOnBackdrop(dialog);
 dialog.addEventListener('close', () => dialog.remove());
 dialog.showModal();
}
