// Vườn Cây Cổ Thụ modals: «Rung cây hái lộc» (3-beat server-timed rhythm mini-game) and «Hầm ủ quả bác Hagrid»
// (4 magical fruit brews: Rượu Táo Ấm, Mứt Lê Sương Mai, Siro Mận Tím, Rượu Tam Quả Hoàng Kim).
// Every outcome is computed server-side by garden-orchard-core; this module only drives smooth visuals and commands.
import {el, button, closeOnBackdrop, num, itemDisplayName, itemArtVisual} from './ui-utils.mjs?v=27.1.10';
import {pixelIcon} from './pixel-icons.mjs?v=27.1.10';
import {runtimeImageUrl} from './runtime-image-url.mjs?v=27.1.10';

const art = (key, size, fallback = 'orchard') => itemArtVisual(key, size) || pixelIcon(fallback, size >= 32 ? 2 : 1);

/** Triangle wave 0..1 matching server garden-orchard-core markerAt(tapMs). */
export function shakePos(token, t) {
 const phase = (((t % token.periodMs) + token.periodMs) % token.periodMs) / token.periodMs;
 return phase < 0.5 ? 2 * phase : 2 - 2 * phase;
}

const within = (pos, [a, b]) => pos >= a && pos <= b;
export const shakeBand = (token, pos) => (within(pos, token.sweet) ? 'sweet' : within(pos, token.zone) ? 'zone' : 'miss');

const BAND_LABEL = Object.freeze({sweet: 'Vàng rực! +2', zone: 'Trúng! +1', miss: 'Hụt'});
const RANK_TITLE = Object.freeze({
 perfect: 'Đại thu hoạch!',
 great: 'Rung cực chuẩn!',
 good: 'Rung khá lắm!',
 ok: 'Lộc nhẹ đầu ngày',
});

/**
 * «Rung cây hái lộc»: 3-beat rhythm mini-game.
 * `start()` resolves server token from {action:'orchard', kind:'shakeStart'}.
 * `shake(taps)` sends {action:'orchard', kind:'shake', taps} and resolves receipt.orchard.
 */
export function createOrchardShakeModal({host, getOrchard, start, shake, serverNow, onBeat}) {
 const heading = el('h2', {id: 'orchardShakeTitle', text: 'Rung cây hái lộc'});
 const close = button('', () => dialog.close(), {class: 'gp-close', 'aria-label': 'Đóng'});
 close.append(pixelIcon('close', 2));
 const subtitle = el('p', {class: 'orchard-modal-sub', text: 'Chạm đúng vùng xanh hoặc tâm vàng 3 nhịp liên tiếp để hái lộc, rút giờ chín và tăng bậc Cổ thụ.'});
 const pips = [0, 1, 2].map(i => el('span', {class: 'shake-pip', 'aria-label': `Nhịp ${i + 1}`}));
 const beatFeedback = el('span', {class: 'shake-feedback', role: 'status'});
 const pipRow = el('div', {class: 'shake-pips'}, [...pips, beatFeedback]);

 const treeImg = el('img', {class: 'shake-tree-img', alt: '', width: 128, height: 144});
 const drops = el('div', {class: 'shake-drops', 'aria-hidden': 'true'});
 const stage = el('div', {class: 'shake-stage'}, [treeImg, drops]);

 const marker = el('span', {class: 'cast-marker'});
 const zone = el('span', {class: 'cast-zone'}), sweet = el('span', {class: 'cast-sweet'});
 const bar = el('div', {class: 'cast-bar shake-bar', role: 'img', 'aria-label': 'Thanh nhịp rung cây'}, [zone, sweet, marker]);
 const result = el('div', {class: 'shake-result', role: 'status'});
 const tap = button('Rung nhịp 1/3', undefined, {class: 'primary shake-tap', id: 'orchardShakeTap'});

 const dialog = el('dialog', {id: 'orchardShakeDialog', class: 'owl-letter orchard-modal orchard-shake-modal', 'aria-labelledby': 'orchardShakeTitle'},
  [el('div', {class: 'popover-heading'}, [heading, close]), subtitle, pipRow, stage, bar, result, tap]);
 host.append(dialog);
 closeOnBackdrop(dialog);

 let token = null, frame = 0, taps = [], busy = false, done = false, fruitKinds = ['apple', 'pear', 'plum'];
 const pct = v => `${(v * 100).toFixed(2)}%`;

 dialog.addEventListener('close', () => {cancelAnimationFrame(frame); token = null; taps = []; busy = false; done = false;});

 function spawnBurst(band) {
  const count = band === 'sweet' ? 7 : band === 'zone' ? 4 : 2;
  stage.classList.remove('is-shaking', 'is-golden');
  void stage.offsetWidth;
  stage.classList.add('is-shaking');
  if (band === 'sweet') stage.classList.add('is-golden');
  for (let i = 0; i < count; i++) {
   const kind = fruitKinds[(taps.length + i) % fruitKinds.length];
   const node = el('span', {class: 'shake-drop' + (band === 'sweet' ? ' is-gold' : '')}, [art(kind, 24, 'fruit')]);
   node.style.setProperty('--dx', `${Math.round((Math.random() - 0.5) * 120)}px`);
   node.style.setProperty('--delay', `${i * 45}ms`);
   drops.append(node);
   setTimeout(() => node.remove(), 900);
  }
 }

 function loop() {
  if (!token || done) return;
  const pos = shakePos(token, serverNow() - token.at);
  marker.style.left = pct(pos);
  bar.dataset.band = shakeBand(token, pos);
  frame = requestAnimationFrame(loop);
 }

 async function open() {
  const orchard = getOrchard?.();
  const planted = (orchard?.trees || []).filter(Boolean);
  fruitKinds = [...new Set(planted.map(t => t.kind))];
  if (!fruitKinds.length) fruitKinds = ['apple'];
  treeImg.src = runtimeImageUrl(`environment/edge/tree-${fruitKinds[0]}-2.png`);
  taps = []; busy = false; done = false;
  drops.replaceChildren();
  result.replaceChildren();
  beatFeedback.textContent = '';
  beatFeedback.dataset.band = '';
  pips.forEach(p => {p.className = 'shake-pip'; p.textContent = '';});
  bar.dataset.band = '';
  tap.textContent = 'Đang chuẩn bị...';
  tap.disabled = true;
  if (!dialog.open) dialog.showModal();
  token = await start();
  if (!token || !dialog.open) {token = null; if (dialog.open) dialog.close(); return;}
  zone.style.left = pct(token.zone[0]); zone.style.width = pct(token.zone[1] - token.zone[0]);
  sweet.style.left = pct(token.sweet[0]); sweet.style.width = pct(token.sweet[1] - token.sweet[0]);
  tap.textContent = 'Rung nhịp 1/3';
  tap.disabled = false;
  tap.onclick = strike;
  loop();
 }

 async function strike() {
  if (!token || busy || done) return;
  const elapsed = Math.max(220, Math.round(serverNow() - token.at));
  const lastTap = taps[taps.length - 1] || 0;
  const ms = Math.max(elapsed, lastTap + 200);
  const pos = shakePos(token, ms);
  const band = shakeBand(token, pos);
  const idx = taps.length;
  taps.push(ms);
  pips[idx].classList.add('is-' + band);
  pips[idx].textContent = band === 'sweet' ? '★' : band === 'zone' ? '✓' : '·';
  beatFeedback.textContent = BAND_LABEL[band];
  beatFeedback.dataset.band = band;
  spawnBurst(band);
  onBeat?.(band);
  if (taps.length < (token.beats || 3)) {
   tap.textContent = `Rung nhịp ${taps.length + 1}/${token.beats || 3}`;
   return;
  }
  done = true; busy = true; tap.disabled = true; cancelAnimationFrame(frame);
  tap.textContent = 'Đang nhặt lộc...';
  const r = await shake(taps);
  busy = false;
  if (!r) {
   done = false; taps = [];
   pips.forEach(p => {p.className = 'shake-pip'; p.textContent = '';});
   tap.textContent = 'Thử lại';
   tap.disabled = false;
   loop();
   return;
  }
  const chips = [];
  for (const [id, n] of Object.entries(r.items || {})) {
   if (n > 0) chips.push(el('span', {class: 'reward-chip', title: itemDisplayName(id, id)}, [art(id, 20, 'fruit'), el('b', {text: '+' + num(n)})]));
  }
  if (r.cutHours) chips.push(el('span', {class: 'reward-chip'}, [pixelIcon('clock', 1), el('b', {text: `-${r.cutHours}g cây`})]));
  if (r.ripenedSpot !== null && r.ripenedSpot !== undefined) chips.push(el('span', {class: 'reward-chip is-gold'}, [pixelIcon('star', 1), el('b', {text: `Chín ngay hố ${r.ripenedSpot + 1}`})]));
  if (r.boost) chips.push(el('span', {class: 'reward-chip is-gold'}, [art('gentle_growth', 20, 'boost'), el('b', {text: `+${num(r.boost)} Nước phép`})]));
  if (r.xp) chips.push(el('span', {class: 'reward-chip'}, [pixelIcon('xp', 1), el('b', {text: `+${num(r.xp)} XP`})]));
  for (const up of r.tieredUp || []) {
   chips.push(el('span', {class: 'reward-chip is-gold'}, [pixelIcon('star', 1), el('b', {text: `Hố ${up.spot + 1} lên ${up.label}!`})]));
  }
  result.replaceChildren(
   el('strong', {class: 'shake-rank' + (r.rank === 'perfect' ? ' is-perfect' : ''), text: `${RANK_TITLE[r.rank] || 'Hoàn tất'} · ${r.score}/6 điểm`}),
   el('div', {class: 'shake-chips'}, chips),
  );
  tap.textContent = 'Đóng';
  tap.disabled = false;
  tap.onclick = () => dialog.close();
 }

 return {open, dialog};
}

const BREW_ICON = Object.freeze({
 apple_cider: 'apple',
 pear_jam: 'pear',
 plum_syrup: 'plum',
 golden_feast: 'spring_water',
});

export function brewResultText(r) {
 if (!r) return 'Đã ủ quả phép thành công!';
 const parts = [`Đã ủ ${r.label}:`];
 if (r.cheered) parts.push(`+${r.cheered} sinh vật vui hơn (+18)`);
 if (r.cured) parts.push('chữa khỏi 1 bé đang ốm');
 if (r.crops) parts.push(`đẩy nhanh ${num(r.crops)} ô cây (-40%)`);
 if (r.soil) parts.push(`hồi phục ${num(r.soil)} thửa đất mỏi`);
 if (r.meals) parts.push(`đẩy nhanh ${num(r.meals)} bữa ăn`);
 if (r.crafts) parts.push(`đẩy nhanh ${num(r.crafts)} mẻ chế biến`);
 if (r.fishLots) parts.push(`đẩy nhanh ${num(r.fishLots)} lô cá`);
 if (r.ripenedPlot !== null && r.ripenedPlot !== undefined) parts.push(`chín ngay Thửa ${r.ripenedPlot + 1}`);
 if (r.treesSped) parts.push(`rút 6g cho ${num(r.treesSped)} cây ăn quả`);
 if (r.boost) parts.push(`+${num(r.boost)} Nước phép`);
 if (r.xp) parts.push(`+${num(r.xp)} XP`);
 if (r.cup) parts.push(`+${num(r.cup)} điểm Cúp Nhà`);
 return parts.join(' · ') + '.';
}

/**
 * «Hầm ủ quả bác Hagrid»: 4 magical orchard fruit brews.
 */
export function createOrchardBrewModal({host, getOrchard, getInventory, brew}) {
 const heading = el('h2', {id: 'orchardBrewTitle', text: 'Hầm ủ quả bác Hagrid'});
 const close = button('', () => dialog.close(), {class: 'gp-close', 'aria-label': 'Đóng'});
 close.append(pixelIcon('close', 2));
 const stockBar = el('div', {class: 'brew-stock-bar'});
 const notice = el('div', {class: 'brew-notice', role: 'status', hidden: true});
 const list = el('div', {class: 'brew-list'});
 const dialog = el('dialog', {id: 'orchardBrewDialog', class: 'owl-letter orchard-modal orchard-brew-modal', 'aria-labelledby': 'orchardBrewTitle'},
  [el('div', {class: 'popover-heading'}, [heading, close]), stockBar, notice, list]);
 host.append(dialog);
 closeOnBackdrop(dialog);

 let busy = false;

 function render(statusMsg = null, isError = false) {
  const orchard = getOrchard?.(), inv = getInventory?.() || {};
  const fruits = ['apple', 'pear', 'plum'];
  stockBar.replaceChildren(
   ...fruits.map(id => el('span', {class: 'brew-pantry-chip'}, [art(id, 22, 'fruit'), el('span', {text: itemDisplayName(id, id)}), el('b', {text: num(inv[id] || 0)})])),
   ...(orchard?.stats?.goldenCount ? [el('span', {class: 'brew-pantry-chip is-gold', title: 'Tổng số lần hái được Trái Hoàng Kim'}, [pixelIcon('star', 1), el('b', {text: `${num(orchard.stats.goldenCount)} Hoàng Kim`})])] : []),
  );
  if (statusMsg) {
   notice.hidden = false;
   notice.textContent = statusMsg;
   notice.classList.toggle('is-error', isError);
  } else {
   notice.hidden = true;
   notice.textContent = '';
  }
  const brews = orchard?.brews || [];
  list.replaceChildren(...brews.map(b => {
   const left = Math.max(0, b.cap - (b.used || 0));
   const enough = Object.entries(b.cost || {}).every(([id, need]) => (inv[id] || 0) >= need);
   const costs = Object.entries(b.cost || {}).map(([id, need]) => {
    const have = inv[id] || 0;
    return el('span', {class: 'brew-cost-chip' + (have < need ? ' is-short' : '')}, [art(id, 18, 'fruit'), el('b', {text: `${num(have)}/${num(need)}`})]);
   });
   const go = button(left <= 0 ? 'Hết lượt' : busy ? 'Đang ủ...' : 'Ủ & dùng', async () => {
    if (busy || left <= 0 || !enough) return;
    busy = true; render();
    try {
     const res = await brew(b.id);
     busy = false;
     if (res?.ok) render(brewResultText(res.receipt?.orchard), false);
     else render(res?.error || 'Chưa thể ủ lúc này.', true);
    } catch (err) {
     busy = false;
     render(err?.message || 'Chưa thể ủ lúc này.', true);
    }
   }, {class: 'primary brew-go', disabled: busy || left <= 0 || !enough});
   return el('div', {class: 'brew-card' + (b.id === 'golden_feast' ? ' is-feast' : '')}, [
    el('div', {class: 'brew-card-icon', 'aria-hidden': 'true'}, [art(BREW_ICON[b.id] || 'apple', 40, 'fruit')]),
    el('div', {class: 'brew-card-body'}, [
     el('div', {class: 'brew-card-head'}, [
      el('strong', {text: b.label}),
      el('span', {class: 'brew-cap' + (left <= 0 ? ' is-done' : ''), text: `${b.used || 0}/${b.cap} hôm nay`}),
     ]),
     el('p', {class: 'brew-summary', text: b.summary}),
     el('div', {class: 'brew-card-foot'}, [el('div', {class: 'brew-costs'}, costs), go]),
    ]),
   ]);
  }));
 }

 function open() {
  render();
  if (!dialog.open) dialog.showModal();
 }

 return {open, render, dialog};
}
