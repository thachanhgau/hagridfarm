// «Gia tinh đón đông» (25.0 S7 part 1; server HPVNN functions/games/garden-xmas-core.js, fence #36). From the server's open
// day (2026: the release day, later years 01/12) an outdoor hearth stands behind Thửa 3 with ten vớ on its mantel (chapter 1,
// until 10/12: one opens a day, each asks the gia
// tinh a small crop delivery, the tenth gives the Lều gia tinh) and, after bác Hagrid's three letters, the dragon egg in
// its fire: one stoke a VN day, 21 hatch Norbert (S4 companion). The server keeps every count and cap; this module only
// draws `snapshot.xmas` and sends action `xmas`. mobile-game imports it once the server sends `xmas` (never before the
// open day), and its frames load the first time they are drawn (festival-lazy-art.test.mjs).
// Part 2 (chapters 2–5, server garden-xmas-chapters.js): «Trận ném tuyết» 11–17/12 (3 banh tuyết a day, House Cup
// points, nine earn the «Áo len bà Weasley» Floo frame), «Dạ vũ Noel» 18–31/12 (twelve ornaments for the house tree,
// whose size follows the house's share of the points), «Đêm Noel» 24–25/12 (feast at the hearth, bác Hagrid carries a
// tree, a present with a letter), «Pháo hoa Giao thừa» 31/12 (fireworks at night, the 2027 Floo frame).
import {el,num,button,closeOnBackdrop} from './ui-utils.mjs?v=27.1.41';
import {runtimeImageUrl} from './runtime-image-url.mjs?v=27.1.41';
import {fireworks} from './garden-friends.mjs?v=27.1.41';
import {decorOnGround, zoneRect} from './decor-placement-ui.mjs?v=27.1.41';
import {activeMap} from './garden-maps.mjs?v=27.1.41';
import {iconButton} from './pixel-icons.mjs?v=27.1.41';
import {showHagridLetter} from './hagrid-letter-ui.mjs?v=27.1.41';
import {festWorldObjects, openCrackerModal, openSnowballMinigame, renderFestSections, stampNoelPostcard} from './garden-xmas-fest-ui.mjs?v=27.1.41';

const file = (name) => `environment/xmas/${name}.png`;
export const XMAS_FILES = ['hearth', 'sock', 'sock-open', 'egg-0', 'egg-1', 'egg-2', 'egg-3', 'feast', 'carried-tree'].map(file);
export const TREE_FILES = [0, 1, 2, 3].map((n) => file(`house-tree-${n}`)); // panel only, loaded when it opens
// Đêm Noel: the elves' feast on the back strip left of the hearth (garden-xmas.test.mjs keeps it off every plot and the
// hearth; decor-placement-ui FEAST_GROUND keeps decorations off it), and the
// cut fir on bác Hagrid's shoulder (gardener at col -2, row 8; hand ~80 px above his feet).
export const FEAST_SPOT = [12, 0.4]; // row 0.4: every visitor and gia tinh stop lies in front of it
const FEAST = {width: 80, height: 56, pivotX: 40, pivotY: 52, bounds: {x: 0, y: 0, w: 0, h: 0}};
const GARDENER = [-2, 8], CARRIED = {width: 64, height: 48, pivotX: 8, pivotY: 40}, HAND = [10, -80];
export const HEARTH_SPOT = [16, 1.3]; // behind the gap between Thửa 3 and 4: the tall sprite hides no plot (garden-xmas.test.mjs)
export const HEARTH = {width: 112, height: 120, pivotX: 56, pivotY: 116, bounds: {x: 8, y: 4, w: 96, h: 114}};
// Where vớ and egg sit on hearth.png (Codex report docs/codex-briefs/xmas-hearth-s7-report.md).
export const MANTEL = {x0: 18, x1: 86, y: 58}, FIREBOX = [56, 104]; // Codex report: mantel face (12,48,92,60), egg pivot (56,104)
const SOCK = {width: 14, height: 20, pivotX: 7, pivotY: 1}, EGG = {width: 22, height: 26, pivotX: 11, pivotY: 25};
const CROPS = {pumpkin: 'Bí ngô', daisy: 'Cúc trắng', strawberry: 'Dâu tây'};
const GIFT = {water: 'Nước', boost: 'Suối thần'};

// An overlay drawn at the hearth's own spot, shifted by its pivot so it lands at (x, y) on hearth.png.
const overlay = (id, xy, frame, name, [x, y]) => ({kind: 'elf', id, still: true, xy, flip: false,
  asset: {...frame, file: file(name), pivotX: HEARTH.pivotX - x + frame.pivotX, pivotY: HEARTH.pivotY - y + frame.pivotY, bounds: {x: 0, y: 0, w: 0, h: 0}}});

let thrown = null; // {target, start}: the last banh tuyết, drawn as an arc for THROW_MS
const THROW_MS = 900;
const snowball = (from, to, k) => {
  const x = Math.round(from[0] + (to[0] - from[0]) * k), y = Math.round(from[1] + (to[1] - from[1]) * k - Math.sin(k * Math.PI) * 40);
  return {kind: 'fx', xy: [x, y + 300], draw: (ctx) => { ctx.fillStyle = '#E8F0ED'; ctx.fillRect(x - 2, y - 2, 4, 4); ctx.fillStyle = '#B7DEE0'; ctx.fillRect(x, y, 2, 2); }};
};

/** Pháo hoa Giao thừa: from 18:00 VN on the day the server sends `newYear`, whatever scene the member saved. The renderer
 * draws them after the night tint so they stay bright. */
export function newYearFireworks(iso, view, {clock = 0, now = Date.now()} = {}) {
  if (!view?.newYear || view.hearth === false || clock <= 0 || new Date(now + 7 * 3600000).getUTCHours() < 18) return [];
  const [x, y] = iso(...activeMap().hearth);
  return [-90, 0, 90].map((dx, i) => fireworks([Math.round(x) + dx, Math.round(y) - 40 * (i % 2)], clock, i)).filter(Boolean);
}

/** The hearth goes into `elves` (picked like a gia tinh, id 'xmas-hearth'); returns the vớ and egg drawn over it, and
 * by date the Đêm Noel feast and carried tree and a thrown banh tuyết. */
export function hearthObjects(iso, view, elves = [], {clock = 0, decorations = null, visitSnowman = null} = {}) {
  if (!view || view.hearth === false) return [];
  const [x, y] = iso(...activeMap().hearth), xy = [Math.round(x), Math.round(y)];
  elves.push({kind: 'elf', id: 'xmas-hearth', still: true, xy, flip: false, asset: {...HEARTH, file: file('hearth')}});
  const socks = view.chapter?.socks ?? [];
  const step = (MANTEL.x1 - MANTEL.x0) / 9;
  const out = socks.map((s, i) => overlay(`xmas-sock-${s.n}`, xy, SOCK, s.opened ? 'sock-open' : 'sock', [Math.round(MANTEL.x0 + i * step), MANTEL.y + (i % 2) * 3]));
  if (view.egg && !view.egg.hatched) out.push(overlay('xmas-egg', xy, EGG, `egg-${view.egg.stage}`, FIREBOX));
  if (view.eve) {
    const [fx, fy] = iso(...activeMap().feast), [gx, gy] = iso(...GARDENER);
    // A piece placed there before the ground was kept free wins: no feast drawn over it.
    if (!decorOnGround(zoneRect('zone:feast'), decorations)) out.push({kind: 'elf', id: 'xmas-feast', still: true, xy: [Math.round(fx), Math.round(fy)], flip: false, asset: {...FEAST, file: file('feast')}});
    out.push({kind: 'elf', id: 'xmas-carried-tree', still: true, xy: [Math.round(gx), Math.round(gy) + 1], flip: false,
      asset: {...CARRIED, file: file('carried-tree'), pivotX: CARRIED.pivotX - HAND[0], pivotY: CARRIED.pivotY - HAND[1], bounds: {x: 0, y: 0, w: 0, h: 0}}});
  }
  if (view.fest || visitSnowman) out.push(...festWorldObjects(iso, view, elves, {clock, decorations, visitSnowman}));
  if (thrown && clock > 0) {
    const k = (clock - thrown.start) / THROW_MS, target = elves.find((o) => o.id === thrown.target);
    if (k >= 1) thrown = null;
    else if (k >= 0) out.push(snowball([xy[0], xy[1] - 60], target ? [target.xy[0], target.xy[1] - 40] : [xy[0] - 160, xy[1] - 120], k));
  }
  return out;
}

// «Dạ vũ Noel» ornaments, drawn by code on house-tree-N.png at pins inside its foliage triangle (Codex report
// docs/codex-briefs/xmas-s7-part2-report.md): [apexX, apexY, baseY, baseLeft, baseRight].
export const FOLIAGE = [[48, 117, 135, 36, 59], [48, 77, 134, 24, 72], [48, 42, 134, 18, 78], [48, 27, 134, 13, 83]];
// Twelve pins as (fraction down the foliage, fraction across its width there), spread so none touch.
const PINS = [[.18, 0], [.34, -.5], [.34, .5], [.5, -.7], [.5, 0], [.5, .7], [.66, -.45], [.66, .45], [.8, -.8], [.8, 0], [.8, .8], [.92, -.3]];
export function ornamentPin(stage, n) {
  const [ax, ay, by, bl, br] = FOLIAGE[stage] ?? FOLIAGE[0], [u, v] = PINS[(n - 1) % PINS.length];
  const y = ay + (by - ay) * u, half = (br - bl) / 2 * u;
  return [Math.round(ax + v * half), Math.round(y)];
}
// [pixels as [dx, dy, w, h, colour]]: small enough for the sapling, readable at 2×.
const ORNAMENT_ART = {
  star: [[-1, -2, 3, 5, '#FFC36B'], [-2, -1, 5, 3, '#FFC36B'], [0, 0, 1, 1, '#F5D69A']],
  tinsel: [[-3, 0, 7, 1, '#D6D8BF'], [-2, 1, 2, 1, '#A6B1AE'], [1, 1, 2, 1, '#A6B1AE']],
  mistletoe: [[-2, -1, 2, 2, '#71934B'], [1, -1, 2, 2, '#71934B'], [0, 0, 1, 1, '#E8F0ED']],
  bell: [[-1, -2, 3, 3, '#D6D8BF'], [-2, 0, 5, 1, '#A6B1AE'], [0, 1, 1, 1, '#FFC36B']],
  candle: [[0, -3, 1, 1, '#FFC36B'], [-1, -2, 3, 4, '#F5D69A']],
  cracker: [[-3, -1, 7, 2, '#C75B4B'], [-1, -1, 3, 2, '#FFC36B']],
  fairy: [[-1, -1, 3, 3, '#E07A9E'], [0, 0, 1, 1, '#F5D69A'], [-2, -2, 1, 1, '#B7DEE0'], [2, -2, 1, 1, '#B7DEE0']],
  candy: [[0, -2, 2, 5, '#E8F0ED'], [0, -1, 2, 1, '#C75B4B'], [0, 1, 2, 1, '#C75B4B'], [2, -2, 1, 2, '#C75B4B']],
  wreath: [[-2, -2, 5, 1, '#3F6A45'], [-2, 2, 5, 1, '#3F6A45'], [-2, -1, 1, 3, '#3F6A45'], [2, -1, 1, 3, '#3F6A45'], [0, -2, 1, 1, '#C75B4B']],
  sweater: [[-2, -2, 5, 4, '#C75B4B'], [-3, -2, 1, 2, '#C75B4B'], [3, -2, 1, 2, '#C75B4B'], [0, -1, 1, 2, '#FFC36B']],
  bauble: [[-1, -2, 3, 1, '#C75B4B'], [-2, -1, 5, 3, '#C75B4B'], [-1, 2, 3, 1, '#C75B4B'], [-1, -1, 1, 1, '#F5D69A']],
  angel: [[-1, -2, 3, 2, '#B0BD67'], [-2, 0, 5, 3, '#E8F0ED'], [-3, -1, 1, 2, '#D6D8BF'], [3, -1, 1, 2, '#D6D8BF']],
};
function drawOrnament(ctx, id, [x, y]) {
  ctx.fillStyle = '#231F2E';
  for (const [dx, dy, w, h] of ORNAMENT_ART[id] ?? []) ctx.fillRect(x + dx - 1, y + dy - 1, w + 2, h + 2);
  for (const [dx, dy, w, h, c] of ORNAMENT_ART[id] ?? []) { ctx.fillStyle = c; ctx.fillRect(x + dx, y + dy, w, h); }
}
/** The member's house tree at its stage with the ornaments they hung, as a 96×160 canvas shown at 2×. */
function treeCanvas(stage, ornaments) {
  const canvas = el('canvas', {class: 'xmas-tree', width: '96', height: '160', role: 'img', style: 'width:192px;height:320px;image-rendering:pixelated;display:block;margin:0 auto 8px',
    'aria-label': `Cây thông nhà, bậc ${stage + 1}/4, ${ornaments.filter((o) => o.hung).length} món trang trí`});
  const img = new Image();
  let tries = 0;
  img.onerror = () => { if (++tries < 3) setTimeout(() => { img.src = runtimeImageUrl(TREE_FILES[stage] ?? TREE_FILES[0]); }, 3000); else canvas.hidden = true; };
  img.onload = () => {
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, 0, 0);
    for (const o of ornaments) if (o.hung) drawOrnament(ctx, o.id, ornamentPin(stage, o.n));
  };
  img.src = runtimeImageUrl(TREE_FILES[stage] ?? TREE_FILES[0]);
  return canvas;
}

const giftText = (gift) => Object.entries(gift).map(([k, v]) => `+${v} ${GIFT[k] || k}`).join(' · ');
export const sockTask = (s) => `Nộp ${s.qty} ${CROPS[s.crop] || s.crop}: ${s.label}`;
const NAMES = {harry: 'Harry', ron: 'Ron', hermione: 'Hermione', ginny: 'Ginny'};
/** What hanging one really adds: the member's room under the Cúp Nhà day cap, nothing without a house. Hanging stays allowed. */
export const ornamentPoints = (yule, cup) => (yule.house ? (cup?.dailyCap == null ? yule.cup : Math.max(0, Math.min(yule.cup, cup.dailyCap - (cup?.today ?? 0)))) : 0);
/** Why an ornament cannot be hung now ('' when it can). */
export function ornamentLock(o, yule, stock = {}) {
  if (o.hung) return 'Đã treo';
  if (!o.unlocked) return `Mở ${17 + o.n}/12`;
  if (yule.today >= yule.cap) return 'Mai treo tiếp';
  return (stock[o.crop] || 0) >= o.qty ? '' : `Thiếu ${CROPS[o.crop] || o.crop}`;
}
/** The house tree to draw. An action reply has no board or stage: the last read's stand in (`yule.read`, garden-emulator-client),
 * with the member's own points since then; every four ornaments hung make a stage at least, as the server's treeStage. */
export function treeNow(yule) {
  const {read, house} = yule, hung = yule.ornaments.filter((o) => o.hung).length;
  return {
    ...yule,
    stage: Math.max(yule.stage ?? read?.stage ?? 0, Math.floor(hung / 4)),
    board: yule.board ?? read?.board.map((b) => (b.house === house ? {...b, points: b.points + yule.points - read.points} : b)).sort((a, b) => b.points - a.points),
  };
}
/** Why a vớ cannot open now ('' when it can). */
export function sockLock(s, chapter, stock = {}) {
  if (s.opened) return 'Đã mở';
  if (!chapter.open) return 'Hết hạn';
  if (!s.unlocked) return `Mở ${s.opens}`;
  if (chapter.today >= chapter.cap) return 'Mai mở tiếp';
  return (stock[s.crop] || 0) >= s.qty ? '' : `Thiếu ${CROPS[s.crop] || s.crop}`;
}

/** The hearth panel: the ten vớ, bác Hagrid's letters, the egg's fire, and V27.2 Noel chain. `act` sends action `xmas` and resolves {ok, receipt}. */
export function createXmasCare({getSnapshot, act, notify, onAudio = null, onPostcard = null}) {
  const body = el('div', {class: 'elf-care-body xmas-body'});
  const dialog = el('dialog', {id: 'xmasCare', class: 'owl-letter elf-care xmas-care', 'aria-labelledby': 'xmasCareTitle'}, [
    el('div', {class: 'popover-heading'}, [el('h2', {id: 'xmasCareTitle', text: 'Lò sưởi Giáng sinh'}), iconButton('close', 'Đóng', () => dialog.close(), {class: 'gp-close'})]),
    body,
  ]);
  (document.getElementById('gameShell') || document.body).append(dialog);
  closeOnBackdrop(dialog);
  const send = async (fields, after) => {
    const res = await act({action: 'xmas', ...fields});
    if (res?.ok && res.receipt?.xmas) after?.(res.receipt.xmas);
    render();
    return res?.receipt?.xmas || null;
  };

  function render() {
    const snap = getSnapshot(), view = snap?.xmas, stock = snap?.garden?.progression?.inventory || {};
    if (!view) { body.replaceChildren(); if (dialog.open) dialog.close(); return; }
    const rows = [];
    const secHead = (title, badge = '', tone = '') => el('div', {class: 'xmas-sec-head'}, [
      el('span', {text: title}),
      ...(badge ? [el('b', {class: `xmas-pill${tone ? ` ${tone}` : ''}`, text: badge})] : []),
    ]);
    const actBtn = (label, fn, {ready = false, disabled = false, ariaLabel = ''} = {}) => button(label, fn, {
      class: `xmas-act-btn${ready ? ' primary' : ''}`,
      disabled,
      ...(ariaLabel ? {'aria-label': ariaLabel} : {}),
    });
    const rowCard = (title, {pill = '', pillTone = '', sub = '', act: btn = null, attrs = {}} = {}) => el('div', {class: 'xmas-card', ...attrs}, [
      el('div', {class: 'xmas-card-main'}, [
        el('div', {class: 'xmas-card-title'}, [
          el('strong', {text: title}),
          ...(pill ? [el('span', {class: `xmas-pill${pillTone ? ` ${pillTone}` : ''}`, text: pill})] : []),
        ]),
        ...(sub ? [el('small', {class: 'xmas-sub', text: sub})] : []),
      ]),
      ...(btn ? [btn] : []),
    ]);
    const shortLock = (text) => (text === 'Mai mở tiếp' ? 'Mai mở' : text === 'Mai treo tiếp' ? 'Mai treo' : text);

    if (view.fest) {
      rows.push(...renderFestSections(view, {
        send,
        notify,
        onSnowballMinigame: (snow) => openSnowballMinigame({
          targets: snow.targets,
          names: NAMES,
          onThrow: async ({target, bullseye}) => {
            await send({kind: 'snowball', target, ...(bullseye ? {bullseye: true} : {})}, (r) => {
              thrown = {target, start: performance.now()};
              onAudio?.(r.bullseye ? 'cracker' : 'snow');
              notify(`${r.bullseye ? 'Trúng tâm! ' : ''}${r.line} · +${r.cup} điểm Cúp${r.crackerEarned ? ' · +1 Pháo Nổ!' : ''}${r.sweater ? ' · Nhận khung Áo len bà Weasley!' : ''}`);
            });
          },
        }),
        onCrackerPull: (crackers) => openCrackerModal({
          crackers,
          onPull: async () => {
            const res = await send({kind: 'cracker'}, (r) => {
              onAudio?.('cracker');
              notify(`${r.prize.title}: ${r.prize.line}`);
            });
            return res;
          },
        }),
        onNoelPostcard: () => {
          const src = document.getElementById('world');
          const stamped = stampNoelPostcard(src, {
            house: view.fest?.snowman?.house || snap?.houseCup?.house || null,
            playerName: snap?.profile?.username || 'Chủ vườn',
            year: 2026,
          });
          onAudio?.('owl');
          if (onPostcard) onPostcard(stamped);
          else notify('Đã tạo Bưu thiếp Mùa Đông Rừng Cấm 2026!');
        },
      }));
    }
    if (view.newYear) {
      const N = view.newYear;
      rows.push(rowCard('Pháo hoa Giao thừa', {
        pill: `Khung ${N.year}`,
        pillTone: 'is-gold',
        act: actBtn(N.claimed ? 'Đã nhận' : 'Nhận khung', () => send({kind: 'newyear'}, (r) => notify(`Đã nhận khung Pháo hoa ${r.year}: đeo trong Khung Floo.`)),
          {ready: !N.claimed && N.ready, disabled: N.claimed || !N.ready, ariaLabel: `Nhận khung Pháo hoa ${N.year}`}),
      }));
    }
    if (view.eve) {
      const E = view.eve;
      rows.push(rowCard('Quà Đêm Noel', {
        pill: giftText(E.gift),
        pillTone: 'is-gold',
        act: actBtn(E.claimed ? 'Đã nhận' : 'Nhận quà', () => send({kind: 'eve'}, (r) => {
          notify(`Quà Đêm Noel: ${giftText(r.gift)}`);
          showHagridLetter({greeting: r.letter.greeting, mode: 'gift', letter: r.letter});
        }), {ready: !E.claimed, disabled: E.claimed, ariaLabel: 'Nhận quà Đêm Noel'}),
      }));
    }
    if (view.yule) {
      const Y = treeNow(view.yule);
      rows.push(secHead('Dạ vũ Noel', Y.house
        ? `${Y.houseLabel} · ${num(Y.points)}đ${Y.points >= Y.championMin ? '' : `/${Y.championMin}`}`
        : 'Cần cấp 20 & Nhà', Y.house ? 'is-gold' : ''));
      if (Y.house) rows.push(treeCanvas(Y.stage, Y.ornaments));
      if (Y.board) rows.push(el('ol', {class: 'xmas-board'}, Y.board.map((b) => el('li', b.house === Y.house ? {'aria-current': 'true'} : {}, [el('span', {text: b.label}), el('b', {text: num(b.points)})]))));
      const todoOrn = Y.ornaments.filter((o) => !o.hung);
      const hungOrn = Y.ornaments.filter((o) => o.hung);
      rows.push(secHead('Món cây thông', `${hungOrn.length}/${Y.ornaments.length} · Hôm nay ${Y.today}/${Y.cap}`, hungOrn.length === Y.ornaments.length ? 'is-done' : ''));
      const points = ornamentPoints(Y, snap?.houseCup);
      for (const o of todoOrn) {
        const lock = ornamentLock(o, Y, stock);
        rows.push(rowCard(`#${o.n} ${o.label}`, {
          pill: o.unlocked && points ? `+${points}đ` : '',
          pillTone: 'is-gold',
          sub: o.unlocked ? `Nộp ${o.qty} ${CROPS[o.crop] || o.crop}` : 'Chưa mở khóa',
          act: actBtn(lock ? shortLock(lock) : 'Treo', () => send({kind: 'ornament', n: o.n}, () => notify(`Đã treo ${o.label} lên cây thông nhà.`)),
            {ready: !lock, disabled: Boolean(lock), ariaLabel: `Treo ${o.label}`}),
        }));
      }
      if (hungOrn.length) {
        rows.push(el('details', {class: 'xmas-done-fold'}, [
          el('summary', {}, [
            el('span', {text: `Đã treo ${hungOrn.length}/${Y.ornaments.length} món`}),
            el('b', {class: 'xmas-pill is-done', text: 'Xem'}),
          ]),
          el('div', {class: 'xmas-done-grid'}, hungOrn.map((o) => el('span', {class: 'xmas-done-chip', text: `#${o.n} ${o.label}`}))),
        ]));
      }
    }
    if (view.snow) {
      const S = view.snow, full = S.today >= S.cap;
      rows.push(secHead('Trận ném tuyết', `${S.today}/${S.cap} · ${S.sweater ? 'Áo len ✓' : `${Math.min(S.throws, S.sweaterAt)}/${S.sweaterAt} Áo len`}`, S.sweater ? 'is-done' : 'is-gold'));
      rows.push(el('div', {class: 'xmas-snow-grid'}, S.targets.map((id) => actBtn(full ? 'Mai ném' : NAMES[id] || id, () => send({kind: 'snowball', target: id}, (r) => {
        thrown = {target: id, start: performance.now()};
        notify(`${r.line}${r.sweater ? ' · Nhận khung Áo len bà Weasley!' : ''}`);
      }), {ready: !full, disabled: full, ariaLabel: `Ném banh tuyết vào ${NAMES[id] || id}`}))));
    }
    const ch = view.chapter;
    if (ch && !ch.open) {
      const done = ch.socks.filter((s) => s.opened).length;
      rows.push(secHead('10 Chiếc Vớ', `${done}/10${ch.tent ? ' · Lều ✓' : ''}`, ch.tent ? 'is-done' : ''));
    }
    if (ch?.open) {
      const todoSocks = ch.socks.filter((s) => !s.opened);
      const openedSocks = ch.socks.filter((s) => s.opened);
      rows.push(secHead('10 Chiếc Vớ', `${openedSocks.length}/10 · Hôm nay ${ch.today}/${ch.cap}${ch.tent ? ' · Lều ✓' : ''}`, ch.tent ? 'is-done' : 'is-gold'));
      for (const s of todoSocks) {
        const lock = sockLock(s, ch, stock);
        rows.push(rowCard(`Vớ ${s.n}`, {
          pill: `${giftText(s.gift)}${s.n === 10 ? ' · Lều' : ''}`,
          pillTone: 'is-gold',
          sub: s.unlocked ? `${s.qty} ${CROPS[s.crop] || s.crop} · ${s.label}` : 'Chưa mở khóa',
          attrs: {'data-xmas-sock': String(s.n)},
          act: actBtn(lock ? shortLock(lock) : 'Mở vớ', () => send({kind: 'sock', n: s.n}, (r) => {
            notify(`Vớ ${r.n}: ${giftText(r.gift)}`);
            if (r.letter) showHagridLetter({greeting: r.letter.greeting, mode: 'gift', letter: r.letter});
          }), {ready: !lock, disabled: Boolean(lock), ariaLabel: `Mở vớ ${s.n}`}),
        }));
      }
      if (openedSocks.length) {
        rows.push(el('details', {class: 'xmas-done-fold'}, [
          el('summary', {}, [
            el('span', {text: `Đã mở ${openedSocks.length}/10 chiếc vớ${ch.tent ? ' · Đã nhận Lều gia tinh' : ''}`}),
            el('b', {class: 'xmas-pill is-done', text: 'Chi tiết'}),
          ]),
          el('div', {class: 'xmas-done-grid'}, openedSocks.map((s) => el('span', {class: 'xmas-done-chip', 'data-xmas-sock': String(s.n), text: `Vớ ${s.n} · ${giftText(s.gift)}`}))),
        ]));
      }
    }
    const L = view.letters;
    if (L.read < L.total || !view.egg?.hatched) {
      rows.push(rowCard('Thư bác Hagrid', {
        pill: `${L.read}/${L.total}`,
        pillTone: L.ready ? 'is-gold' : L.read >= L.total ? 'is-done' : '',
        sub: L.read >= L.total ? 'Trứng rồng trong lò sưởi' : L.ready ? 'Cú vừa tới' : 'Mai cú tới tiếp',
        act: actBtn(L.ready ? 'Nhận thư' : 'Đọc lại', () => {
          if (!L.ready) { const last = L.texts[L.read - 1]; if (last) showHagridLetter({greeting: last.greeting, mode: 'gift', letter: last}); return; }
          send({kind: 'letter'}, (r) => showHagridLetter({greeting: r.letter.greeting, mode: 'gift', letter: r.letter}));
        }, {ready: L.ready, disabled: !L.ready && L.read === 0, ariaLabel: 'Đọc thư bác Hagrid'}),
      }));
    }
    const egg = view.egg;
    if (egg) {
      const pct = Math.min(100, Math.round((egg.stokes / Math.max(1, egg.need)) * 100));
      rows.push(el('div', {class: 'xmas-card'}, [
        el('div', {class: 'xmas-card-main'}, [
          el('div', {class: 'xmas-card-title'}, [
            el('strong', {text: egg.hatched ? 'Norbert đã nở' : 'Trứng rồng'}),
            el('span', {class: `xmas-pill${egg.hatched ? ' is-done' : ' is-gold'}`, text: `${egg.stokes}/${egg.need} ngày`}),
          ]),
          el('div', {class: 'xmas-bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(egg.need), 'aria-valuenow': String(egg.stokes)}, [
            el('i', {style: `width:${pct}%`}),
          ]),
        ]),
        ...(egg.hatched ? [] : [actBtn(egg.stokedToday ? 'Mai ủ' : 'Ủ lửa', () => send({kind: 'stoke'}, (r) => notify(r.hatched ? 'Trứng nở rồi! Norbert lạch bạch ra khỏi lò sưởi.' : `Đã ủ lửa · ${r.stokes}/${egg.need} ngày`)),
          {ready: !egg.stokedToday, disabled: egg.stokedToday, ariaLabel: 'Ủ lửa cho trứng rồng'})]),
      ]));
    }
    body.replaceChildren(...rows);
  }
  return {open() { render(); if (getSnapshot()?.xmas) dialog.showModal(); }, sync() { if (dialog.open) render(); }};
}

let championShown = false;
/** A one-line nudge after a server reply: a letter is waiting, a vớ can open, the fire wants stoking ('' when none). */
export function xmasNudge(view, now = Date.now()) {
  if (!view) return '';
  // Inside HPVN localStorage forgets on every visit (index.html), so the news runs on 1–3 January only, not all month.
  if (view.champion?.won && !championShown && new Date(now + 7 * 3600000).getUTCDate() <= 3) {
    championShown = true;
    return `🏆 Nhà ${view.champion.houseLabel} thắng Dạ vũ Noel! Cây thông nhà vô địch đã vào kho đồ trang trí.`;
  }
  if (view.newYear && !view.newYear.claimed && view.newYear.ready) return `🎆 Giao thừa: nhận khung Pháo hoa ${view.newYear.year} ở lò sưởi.`;
  if (view.eve && !view.eve.claimed) return '🎁 Quà Đêm Noel của bác Hagrid đang chờ ở lò sưởi.';
  if (view.yule && view.yule.today < view.yule.cap && view.yule.ornaments.some((o) => o.unlocked && !o.hung)) return '🎄 Có món trang trí mới cho cây thông nhà.';
  if (view.snow && view.snow.today < view.snow.cap) return `❄ Trận ném tuyết: còn ${view.snow.cap - view.snow.today} banh tuyết hôm nay.`;
  if (view.letters.ready) return '🦉 Thư của bác Hagrid vừa tới: chạm lò sưởi để đọc.';
  if (view.chapter?.open && view.chapter.today < view.chapter.cap && view.chapter.socks.some((s) => s.unlocked && !s.opened)) return '🧦 Có vớ mới trên lò sưởi.';
  if (view.egg && !view.egg.hatched && !view.egg.stokedToday) return '🔥 Trứng rồng cần ủ lửa hôm nay.';
  if (view.fest?.santaGnome?.open && !view.fest.santaGnome.caughtToday) return '🎅 Ma Lùm Mũ Noel đang rình gần bàn tiệc! Chạm bắt ngay để nhận Pháo Nổ.';
  if (view.fest?.wishes?.open && !view.fest.wishes.todayDone && view.fest.wishes.picked.length < view.fest.wishes.total) return '🌟 Đừng quên treo 1 Điều Ước 2027 hôm nay ở Lò sưởi.';
  if (view.fest?.snowman && !view.fest.snowman.pattedToday) return '⛄ Đắp tuyết cho Người Tuyết 4 Nhà bên cạnh Lò sưởi hôm nay nhé!';
  if (view.fest?.drifts && view.fest.drifts.today < view.fest.drifts.cap) return `❄ Có ${view.fest.drifts.cap - view.fest.drifts.today} đống tuyết lấp lánh ngoài vườn để gom Bông tuyết!`;
  return '';
}
