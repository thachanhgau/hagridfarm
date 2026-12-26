// V27.2 «Mùa Đông Rừng Cấm 2026» Client UI & Pixel Sprites:
// 5-stage Noel timeline, Snowman 4 Houses (world + panel + friend pats), 3 Snowdrifts,
// Snowball Aiming Mini-Game, Wizard Cracker Pull Modal, Santa Gnome, 5 Wishes 2027, Noel 2026 Postcard.
import {el, button, closeOnBackdrop} from './ui-utils.mjs?v=27.1.28';
import {decorOnGround, zoneRect} from './decor-placement-ui.mjs?v=27.1.28';
import {activeMap} from './garden-maps.mjs?v=27.1.28';
import {iconButton} from './pixel-icons.mjs?v=27.1.28';

export const SNOWMAN_SPOT = Object.freeze([19, 1]);
export const SNOWDRIFT_SPOTS = Object.freeze([[8, 2], [11.5, 2], [14, 2]]);
export const SANTA_GNOME_SPOT = Object.freeze([10, 1.5]);

export const SCARF_PALETTES = Object.freeze({
  gryffindor: Object.freeze(['#B83B32', '#F2C14E']),
  slytherin: Object.freeze(['#2D7A4D', '#D6E4DC']),
  ravenclaw: Object.freeze(['#3569B2', '#D4A857']),
  hufflepuff: Object.freeze(['#E2B84A', '#3B322C']),
  default: Object.freeze(['#C75B4B', '#F5D69A']),
});

const HOUSE_LABELS = Object.freeze({
  gryffindor: 'Gryffindor', slytherin: 'Slytherin', ravenclaw: 'Ravenclaw', hufflepuff: 'Hufflepuff',
});

/** Pure pixel-art Snowman renderer (5 growth stages, House scarf, optional clock sparkle). */
export function drawSnowmanSprite(ctx, x, y, {stage = 1, house = null, clock = 0, scale = 1} = {}) {
  const s = scale;
  const px = (dx, dy, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x + dx * s), Math.round(y + dy * s), Math.round(w * s), Math.round(h * s));
  };
  const [c1, c2] = SCARF_PALETTES[house] || SCARF_PALETTES.default;
  const bob = clock > 0 ? Math.round(Math.sin(clock / 480) * 1) : 0;

  // Ground shadow
  px(-14, -3, 28, 6, 'rgba(18, 28, 36, 0.34)');
  // Stage 1+: base snowball
  px(-12, -16, 24, 14, '#231F2E');
  px(-11, -15, 22, 12, '#DDE9EA');
  px(-9, -14, 16, 9, '#F3F8F9');
  px(5, -13, 5, 8, '#B8D0D4');

  if (stage === 1) {
    // Cute starter mound with two pebble dots & little snow tuft
    px(-4, -12, 2, 2, '#231F2E');
    px(2, -12, 2, 2, '#231F2E');
    px(-2, -19, 4, 4, '#F3F8F9');
    return;
  }

  // Stage 2+: middle torso + head + carrot nose + coal eyes
  px(-10, -28 + bob, 20, 13, '#231F2E');
  px(-9, -27 + bob, 18, 11, '#E6F1F2');
  px(-7, -26 + bob, 12, 8, '#FFFFFF');
  px(-1, -24 + bob, 2, 2, '#231F2E');
  px(-1, -19 + bob, 2, 2, '#231F2E');

  px(-8, -40 + bob, 16, 13, '#231F2E');
  px(-7, -39 + bob, 14, 11, '#ECF5F6');
  px(-5, -38 + bob, 9, 8, '#FFFFFF');
  // Eyes + carrot nose
  px(-4, -35 + bob, 2, 2, '#231F2E');
  px(2, -35 + bob, 2, 2, '#231F2E');
  px(0, -33 + bob, 5, 2, '#E87A35');
  px(4, -33 + bob, 2, 1, '#C75B4B');

  if (stage >= 3) {
    // House-colored scarf + twig arms
    px(-8, -28 + bob, 16, 4, c1);
    px(-5, -28 + bob, 3, 4, c2);
    px(2, -28 + bob, 3, 4, c2);
    px(3, -24 + bob, 4, 7, c1);
    px(3, -21 + bob, 4, 2, c2);
    // Twig arms
    px(-15, -25 + bob, 6, 2, '#6E4A2E');
    px(-17, -27 + bob, 2, 2, '#6E4A2E');
    px(9, -25 + bob, 6, 2, '#6E4A2E');
    px(15, -27 + bob, 2, 2, '#6E4A2E');
  }

  if (stage >= 4) {
    // Wizard top-hat with House ribbon
    px(-10, -42 + bob, 20, 3, '#231F2E');
    px(-7, -51 + bob, 14, 9, '#231F2E');
    px(-6, -50 + bob, 12, 7, '#343045');
    px(-6, -44 + bob, 12, 2, c1);
    px(-1, -44 + bob, 3, 2, c2);
  }

  if (stage >= 5) {
    // Stage 5: glowing lantern in right twig hand + twinkling gold stars
    const glow = clock > 0 ? 0.65 + 0.35 * Math.sin(clock / 260) : 0.9;
    px(15, -23 + bob, 5, 7, '#231F2E');
    px(16, -22 + bob, 3, 5, glow > 0.78 ? '#FFF0B8' : '#FFC36B');
    px(-14, -46 + bob, 2, 2, '#FFE59E');
    px(13, -44 + bob, 2, 2, '#B7DEE0');
  }
}

export function drawSnowdriftSprite(ctx, x, y, slot = 0, clock = 0) {
  const px = (dx, dy, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x + dx), Math.round(y + dy), w, h); };
  px(-12, -4, 24, 6, 'rgba(20, 32, 42, 0.28)');
  px(-11, -11, 22, 9, '#231F2E');
  px(-10, -10, 20, 7, '#D7E8EB');
  px(-8, -12, 14, 6, '#F4FAFA');
  px(-5, -13, 8, 3, '#FFFFFF');
  const tw = clock > 0 ? Math.floor((clock / 320 + slot) % 3) : 0;
  px(tw === 0 ? -6 : tw === 1 ? 3 : -1, -16 - tw, 3, 3, '#FFE59E');
  px(tw === 1 ? -7 : 5, -13, 2, 2, '#B7DEE0');
}

export function drawSantaGnomeSprite(ctx, x, y, clock = 0) {
  const hop = clock > 0 ? Math.round(Math.abs(Math.sin(clock / 260)) * -4) : 0;
  const px = (dx, dy, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x + dx), Math.round(y + dy + hop), w, h); };
  ctx.fillStyle = 'rgba(20, 24, 30, 0.34)';
  ctx.fillRect(Math.round(x - 10), Math.round(y - 3), 20, 5);
  // Body (potato-shaped gnome)
  px(-7, -18, 14, 16, '#231F2E');
  px(-6, -17, 12, 14, '#B58463');
  px(-4, -14, 2, 2, '#231F2E');
  px(2, -14, 2, 2, '#231F2E');
  px(-2, -11, 4, 2, '#6E3B2B');
  // Santa hat!
  px(-8, -21, 16, 4, '#FFFFFF');
  px(-6, -28, 12, 7, '#C73B3B');
  px(-3, -32, 7, 4, '#C73B3B');
  px(4, -31, 4, 4, '#FFFFFF');
  // Stolen golden tart!
  px(6, -13, 6, 4, '#E8A848');
  px(7, -14, 4, 2, '#FFF0B8');
}

/** World entities for V27.2 Noel chain. Only appends when `view.fest` or `visitSnowman` is present (preserves legacy tests). */
export function festWorldObjects(iso, view, elves = [], {clock = 0, decorations = null, visitSnowman = null} = {}) {
  const fest = view?.fest || null;
  const snowman = fest?.snowman || visitSnowman || null;
  if (!fest && !snowman) return [];
  const out = [], M = activeMap(), snowmanGround = zoneRect('zone:snowman'), santa = M.stand?.santa ?? SANTA_GNOME_SPOT;

  if (snowman && !decorOnGround(snowmanGround, decorations)) {
    const [sx, sy] = iso(...M.snowman).map(Math.round);
    const entry = {
      kind: 'elf',
      id: 'xmas-snowman',
      still: true,
      xy: [sx, sy],
      flip: false,
      ground: snowmanGround,
      asset: {width: 44, height: 60, pivotX: 22, pivotY: 54, bounds: {x: 2, y: 2, w: 40, h: 54}, file: ''},
      draw: (ctx) => drawSnowmanSprite(ctx, sx, sy, {stage: snowman.stage, house: snowman.house, clock}),
    };
    elves.push(entry);
  }

  if (fest?.drifts?.remainingSlots?.length) {
    for (const slot of fest.drifts.remainingSlots) {
      const spot = (M.stand?.drifts ?? SNOWDRIFT_SPOTS)[slot];
      if (!spot) continue;
      const [dx, dy] = iso(...spot).map(Math.round);
      elves.push({
        kind: 'elf',
        id: `xmas-drift-${slot}`,
        still: true,
        xy: [dx, dy],
        flip: false,
        ground: {c0: spot[0] - 0.35, c1: spot[0] + 0.35, r0: spot[1] - 0.35, r1: spot[1] + 0.35},
        asset: {width: 28, height: 26, pivotX: 14, pivotY: 20, bounds: {x: 0, y: 0, w: 28, h: 24}, file: ''},
        draw: (ctx) => drawSnowdriftSprite(ctx, dx, dy, slot, clock),
      });
    }
  }

  if (fest?.santaGnome?.open && !fest.santaGnome.caughtToday) {
    const [gx, gy] = iso(...santa).map(Math.round);
    elves.push({
      kind: 'elf',
      id: 'xmas-santa-gnome',
      still: true,
      xy: [gx, gy],
      flip: false,
      ground: {c0: santa[0] - 0.4, c1: santa[0] + 0.4, r0: santa[1] - 0.4, r1: santa[1] + 0.4},
      asset: {width: 30, height: 38, pivotX: 15, pivotY: 34, bounds: {x: 0, y: 0, w: 30, h: 36}, file: ''},
      draw: (ctx) => drawSantaGnomeSprite(ctx, gx, gy, clock),
    });
  }
  return out;
}

// ---- Snowball Aiming Mini-Game (Stage 2: 11–17/12) ----
export const BULLSEYE_RANGE = Object.freeze([0.38, 0.62]);
export function snowballAimPosition(elapsedMs, periodMs = 1500) {
  const phase = ((elapsedMs % periodMs) + periodMs) % periodMs / periodMs;
  return phase <= 0.5 ? phase * 2 : (1 - phase) * 2;
}
export function isSnowballBullseye(pos) {
  return pos >= BULLSEYE_RANGE[0] && pos <= BULLSEYE_RANGE[1];
}

export function openSnowballMinigame({targets = ['harry', 'ron', 'hermione', 'ginny'], names = {}, onThrow}) {
  let picked = targets[0] || 'harry';
  let pos = 0;
  let running = true;
  let rafId = 0;
  const startedAt = performance.now();

  const targetBar = el('div', {class: 'xmas-aim-targets'});
  const marker = el('div', {class: 'xmas-aim-marker'});
  const track = el('div', {class: 'xmas-aim-track', role: 'img', 'aria-label': 'Thanh canh tâm ném tuyết'}, [
    el('div', {class: 'xmas-aim-sweet'}),
    marker,
  ]);
  const status = el('p', {class: 'xmas-mini-note', text: 'Canh chấm trắng vào vùng vàng: +8 điểm Cúp & +1 Pháo nổ.'});

  const throwBtn = button('Ném ngay', async () => {
    if (!running) return;
    running = false;
    cancelAnimationFrame(rafId);
    const hit = isSnowballBullseye(pos);
    throwBtn.disabled = true;
    status.textContent = hit ? 'Trúng hồng tâm!' : 'Banh tuyết đang bay…';
    try {
      await onThrow({target: picked, bullseye: hit});
    } finally {
      dialog.close();
    }
  }, {class: 'primary xmas-aim-fire'});

  const renderTargets = () => {
    targetBar.replaceChildren(...targets.map((id) => button(names[id] || id, () => {
      picked = id;
      renderTargets();
    }, {class: 'v27-tab', 'aria-pressed': String(picked === id)})));
  };
  renderTargets();

  const dialog = el('dialog', {id: 'xmasSnowballGame', class: 'owl-letter elf-care xmas-mini-dialog', 'aria-labelledby': 'xmasSnowballTitle'}, [
    el('div', {class: 'popover-heading'}, [
      el('h2', {id: 'xmasSnowballTitle', text: 'Canh tâm Ném Tuyết'}),
      iconButton('close', 'Đóng', () => dialog.close(), {class: 'gp-close'}),
    ]),
    targetBar,
    track,
    status,
    el('div', {class: 'gp-actions'}, [throwBtn]),
  ]);
  (document.getElementById('gameShell') || document.body).append(dialog);
  closeOnBackdrop(dialog);

  const tick = (now) => {
    if (!running || !dialog.open) return;
    pos = snowballAimPosition(now - startedAt);
    marker.style.left = `${Math.round(pos * 100)}%`;
    rafId = requestAnimationFrame(tick);
  };
  dialog.addEventListener('close', () => {
    running = false;
    cancelAnimationFrame(rafId);
    dialog.remove();
  }, {once: true});
  dialog.showModal();
  rafId = requestAnimationFrame(tick);
}

// ---- Wizard Cracker Interactive Pull Modal ----
function drawCrackerCanvas(canvas, split = 0) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = false;
  const cx = 72, cy = 28, sep = Math.round(split * 22);
  // Left half
  ctx.fillStyle = '#231F2E'; ctx.fillRect(cx - 46 - sep, cy - 11, 46, 22);
  ctx.fillStyle = '#C7453C'; ctx.fillRect(cx - 44 - sep, cy - 9, 42, 18);
  ctx.fillStyle = '#F2C14E'; ctx.fillRect(cx - 34 - sep, cy - 9, 5, 18);
  ctx.fillRect(cx - 14 - sep, cy - 9, 5, 18);
  // Right half
  ctx.fillStyle = '#231F2E'; ctx.fillRect(cx + sep, cy - 11, 46, 22);
  ctx.fillStyle = '#C7453C'; ctx.fillRect(cx + 2 + sep, cy - 9, 42, 18);
  ctx.fillStyle = '#F2C14E'; ctx.fillRect(cx + 9 + sep, cy - 9, 5, 18);
  ctx.fillRect(cx + 29 + sep, cy - 9, 5, 18);
  // Confetti burst when split
  if (split > 0.05) {
    const colors = ['#FFE59E', '#68B888', '#B7DEE0', '#E07A9E', '#FFFFFF'];
    for (let i = 0; i < 14; i += 1) {
      const a = (Math.PI * 2 * i) / 14;
      const r = 8 + split * 26;
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r * 0.7), 4, 4);
    }
  }
}

export function openCrackerModal({crackers, onPull}) {
  const canvas = el('canvas', {width: '144', height: '56', class: 'xmas-cracker-canvas', role: 'img', 'aria-label': 'Pháo Nổ Phù Thủy'});
  drawCrackerCanvas(canvas, 0);
  const resultBox = el('div', {class: 'xmas-cracker-result', hidden: true});
  const canPull = crackers.pulledToday < crackers.cap && (crackers.count > 0 || crackers.flakes >= crackers.flakeCost);
  const costNote = crackers.count > 0 ? `${crackers.count} pháo` : `Đổi ${crackers.flakeCost} bông (có ${crackers.flakes})`;
  const pullBtn = button(crackers.pulledToday >= crackers.cap ? 'Đủ 3/3 hôm nay' : 'Giật pháo', async () => {
    pullBtn.disabled = true;
    const t0 = performance.now();
    const anim = (now) => {
      const k = Math.min(1, (now - t0) / 360);
      drawCrackerCanvas(canvas, k);
      if (k < 1) requestAnimationFrame(anim);
    };
    requestAnimationFrame(anim);
    const res = await onPull();
    if (res?.prize) {
      resultBox.hidden = false;
      resultBox.replaceChildren(
        el('strong', {text: res.prize.title}),
        el('p', {text: res.prize.line}),
      );
    }
  }, {class: canPull ? 'primary' : '', disabled: !canPull});

  const dialog = el('dialog', {id: 'xmasCrackerDialog', class: 'owl-letter elf-care xmas-mini-dialog', 'aria-labelledby': 'xmasCrackerTitle'}, [
    el('div', {class: 'popover-heading'}, [
      el('h2', {id: 'xmasCrackerTitle', text: 'Pháo Nổ Phù Thủy'}),
      iconButton('close', 'Đóng', () => dialog.close(), {class: 'gp-close'}),
    ]),
    canvas,
    el('div', {class: 'xmas-chips is-center'}, [
      el('span', {class: 'xmas-pill is-gold', text: costNote}),
      el('span', {class: 'xmas-pill', text: `Hôm nay ${crackers.pulledToday}/${crackers.cap}`}),
    ]),
    resultBox,
    el('div', {class: 'gp-actions'}, [pullBtn]),
  ]);
  (document.getElementById('gameShell') || document.body).append(dialog);
  closeOnBackdrop(dialog);
  dialog.addEventListener('close', () => dialog.remove(), {once: true});
  dialog.showModal();
}

/** 1-tap Noel 2026 Postcard stamper: wraps the live garden canvas in a festive House-colored frame. */
export function stampNoelPostcard(sourceCanvas, {house = null, playerName = 'Chủ vườn', year = 2026} = {}) {
  const out = document.createElement('canvas');
  out.width = 960;
  out.height = 600;
  const ctx = out.getContext('2d');
  const [c1, c2] = SCARF_PALETTES[house] || SCARF_PALETTES.default;
  ctx.fillStyle = '#10211C';
  ctx.fillRect(0, 0, out.width, out.height);
  if (sourceCanvas) {
    ctx.drawImage(sourceCanvas, 24, 24, out.width - 48, out.height - 96);
  }
  // Festive border + corner holly
  ctx.strokeStyle = c2;
  ctx.lineWidth = 6;
  ctx.strokeRect(16, 16, out.width - 32, out.height - 32);
  ctx.strokeStyle = c1;
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, out.width - 48, out.height - 96);
  // Snowflakes along top
  ctx.fillStyle = '#FFFFFF';
  for (let i = 0; i < 18; i += 1) {
    ctx.fillRect(42 + i * 52, 34 + (i % 3) * 7, 4, 4);
  }
  // Footer ribbon
  ctx.fillStyle = '#142A23';
  ctx.fillRect(24, out.height - 68, out.width - 48, 44);
  ctx.fillStyle = '#FFE59E';
  ctx.font = 'bold 22px serif';
  ctx.textAlign = 'left';
  ctx.fillText(`❄ Mùa Đông Rừng Cấm ${year} · Khu Vườn ${playerName}`, 40, out.height - 38);
  ctx.fillStyle = c2;
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${HOUSE_LABELS[house] || 'HPVN'} · hpvn-archive.net`, out.width - 40, out.height - 39);
  return out;
}

function snowmanPreviewCanvas(snowman) {
  const canvas = el('canvas', {
    width: '64', height: '72', class: 'xmas-snowman-preview', role: 'img',
    'aria-label': `Người Tuyết bậc ${snowman.stage}/${snowman.maxStage}`,
  });
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    drawSnowmanSprite(ctx, 32, 64, {stage: snowman.stage, house: snowman.house, clock: 0, scale: 1});
  }
  return canvas;
}

const SHORT_DATES = Object.freeze({1: '→10/12', 2: '11–17', 3: '18–25', 4: '24–25', 5: '26–31'});

/** Builds compact, mobile-first V27.2 Noel Chain sections for the Hearth dialog. */
export function renderFestSections(view, {send, notify, onSnowballMinigame, onCrackerPull, onNoelPostcard}) {
  const fest = view?.fest;
  if (!fest) return [];
  const rows = [];

  // 1. Compact 5-Stage Horizontal Stepper + 1-line active summary (zero orphan grid holes)
  if (Array.isArray(fest.timeline) && fest.timeline.length) {
    let pickedId = (fest.timeline.find((s) => s.state === 'active') || fest.timeline[0]).id;
    const stepButtons = [];
    const detailBar = el('div', {class: 'xmas-step-bar'});
    const syncStep = () => {
      const cur = fest.timeline.find((s) => s.id === pickedId) || fest.timeline[0];
      for (const btn of stepButtons) btn.setAttribute('aria-pressed', String(Number(btn.dataset.step) === pickedId));
      detailBar.replaceChildren(
        el('div', {class: 'xmas-step-copy'}, [
          el('strong', {text: `Chặng ${cur.id} · ${cur.title}`}),
          el('small', {text: cur.note}),
        ]),
        el('span', {class: `xmas-pill is-state-${cur.state}`, text: cur.dates}),
      );
    };
    for (const step of fest.timeline) {
      const btn = el('button', {
        type: 'button',
        class: `xmas-step-node is-${step.state}`,
        'data-step': String(step.id),
        'aria-pressed': String(step.id === pickedId),
        onclick: () => { pickedId = step.id; syncStep(); },
      }, [
        el('b', {text: step.state === 'done' ? '✓' : String(step.id)}),
        el('small', {text: SHORT_DATES[step.id] || step.dates}),
      ]);
      stepButtons.push(btn);
    }
    syncStep();
    rows.push(el('section', {class: 'xmas-journey', 'aria-label': 'Hành trình Giáng sinh 5 chặng'}, [
      el('div', {class: 'xmas-stepper', role: 'group', 'aria-label': 'Chọn chặng'}, stepButtons),
      detailBar,
    ]));
  }

  // 2. Compact Người Tuyết 4 Nhà card
  const sm = fest.snowman;
  if (sm) {
    const houseName = HOUSE_LABELS[sm.house] || 'HPVN';
    const pct = sm.nextAt ? Math.min(100, Math.round((sm.pats / Math.max(1, sm.nextAt)) * 100)) : 100;
    rows.push(el('section', {class: 'xmas-card xmas-snowman-card'}, [
      el('div', {class: 'xmas-snowman-stage', 'aria-hidden': 'true'}, [snowmanPreviewCanvas(sm)]),
      el('div', {class: 'xmas-card-main'}, [
        el('div', {class: 'xmas-card-title'}, [
          el('strong', {text: `Người Tuyết ${houseName}`}),
          el('span', {class: 'xmas-pill is-gold', text: `Bậc ${sm.stage}/${sm.maxStage}`}),
        ]),
        el('div', {class: 'xmas-bar', 'aria-hidden': 'true'}, [el('i', {style: `width:${pct}%`})]),
        el('div', {class: 'xmas-chips'}, [
          el('span', {class: 'xmas-pill', text: sm.nextAt ? `Đắp ${sm.pats}/${sm.nextAt}` : 'Tối đa'}),
          el('span', {class: 'xmas-pill', text: `Bạn phụ ${sm.friendPatsToday}/${sm.friendCap}`}),
        ]),
      ]),
      button(sm.pattedToday ? 'Mai đắp' : 'Đắp tuyết', () => send({kind: 'snowman'}, (r) => {
        notify(`Đắp Người Tuyết bậc ${r.stage}/5 · +${r.gift.water} nước · +${r.cup} điểm Cúp${r.crackerEarned ? ' · +1 Pháo nổ' : ''}`);
      }), {class: `xmas-act-btn${sm.pattedToday ? '' : ' primary'}`, disabled: sm.pattedToday}),
    ]));
  }

  // 3. Compact Pháo Nổ Phù Thủy card
  const cr = fest.crackers;
  const dr = fest.drifts;
  if (cr && dr) {
    const canPull = cr.pulledToday < cr.cap && (cr.count > 0 || cr.flakes >= cr.flakeCost);
    rows.push(el('section', {class: 'xmas-card xmas-cracker-card'}, [
      el('div', {class: 'xmas-card-main'}, [
        el('div', {class: 'xmas-card-title'}, [
          el('strong', {text: 'Pháo Nổ Phù Thủy'}),
          ...(cr.hatActive ? [el('span', {class: 'xmas-pill is-gold', text: 'Vương miện'})] : []),
        ]),
        el('div', {class: 'xmas-chips'}, [
          el('span', {class: `xmas-pill${cr.count > 0 ? ' is-gold' : ''}`, text: `${cr.count} pháo`}),
          el('span', {class: 'xmas-pill', text: `${cr.flakes} bông`}),
          el('span', {class: 'xmas-pill', text: `Đống ${dr.today}/${dr.cap}`}),
          el('span', {class: 'xmas-pill', text: `Giật ${cr.pulledToday}/${cr.cap}`}),
        ]),
      ]),
      button(cr.pulledToday >= cr.cap ? 'Đủ 3/3' : canPull ? 'Giật pháo' : 'Hết pháo', () => onCrackerPull?.(cr), {
        class: `xmas-act-btn${canPull ? ' primary' : ''}`,
        disabled: !canPull,
      }),
    ]));
  }

  // 4. Stage 2 Snowball Aiming Mini-Game launcher
  if (view.snow && view.snow.today < view.snow.cap && onSnowballMinigame) {
    rows.push(el('section', {class: 'xmas-card xmas-aim-card'}, [
      el('div', {class: 'xmas-card-main'}, [
        el('div', {class: 'xmas-card-title'}, [
          el('strong', {text: 'Ném Tuyết Canh Tâm'}),
          el('span', {class: 'xmas-pill is-gold', text: '+8 Cúp · +1 Pháo'}),
        ]),
        el('div', {class: 'xmas-chips'}, [
          el('span', {class: 'xmas-pill', text: `Trúng tâm: ${fest.bullseyes || 0}`}),
        ]),
      ]),
      button('Canh tâm', () => onSnowballMinigame(view.snow), {class: 'xmas-act-btn primary'}),
    ]));
  }

  // 5. Stage 3 Santa Gnome (18–25/12)
  if (fest.santaGnome?.open) {
    const done = Boolean(fest.santaGnome.caughtToday);
    rows.push(el('section', {class: 'xmas-card'}, [
      el('div', {class: 'xmas-card-main'}, [
        el('div', {class: 'xmas-card-title'}, [
          el('strong', {text: 'Ma Lùm Noel'}),
          el('span', {class: `xmas-pill${done ? ' is-done' : ' is-gold'}`, text: done ? 'Đã bắt' : '+1 Pháo · Nông sản'}),
        ]),
      ]),
      button(done ? 'Đã bắt' : 'Bắt ngay', () => send({kind: 'santaGnome'}, (r) => {
        notify(`Bắt gọn Ma Lùm Noel · +4 Bí, +4 Cúc, +3 Dâu, +1 Pháo & +${r.cup} Cúp`);
      }), {class: `xmas-act-btn${done ? '' : ' primary'}`, disabled: done}),
    ]));
  }

  // 6. Stage 5 «5 Điều Ước 2027» (26–30/12)
  if (fest.wishes?.open) {
    const W = fest.wishes;
    rows.push(el('section', {class: 'xmas-wishes-box'}, [
      el('div', {class: 'xmas-sec-head'}, [
        el('span', {text: '5 Điều Ước 2027'}),
        el('b', {class: `xmas-pill${W.badge ? ' is-done' : ' is-gold'}`, text: W.badge ? 'Đủ 5/5 · ✓' : `${W.picked.length}/${W.total} · +2 Suối thần`}),
      ]),
      el('div', {class: 'xmas-wishes-grid'}, W.choices.map((w) => (
        el('div', {class: `xmas-wish-card${w.done ? ' is-done' : ''}`}, [
          el('div', {class: 'xmas-card-main'}, [
            el('strong', {text: w.label}),
            el('small', {text: w.text}),
          ]),
          button(w.done ? 'Đã treo' : W.todayDone ? 'Mai treo' : 'Treo', () => send({kind: 'wish', wishId: w.id}, (r) => {
            notify(`Đã treo «${r.label}» (${r.total}/${r.need})${r.completedAll ? ' · +2 Nước suối thần!' : ''}`);
          }), {class: `xmas-act-btn${w.done || W.todayDone ? '' : ' primary'}`, disabled: w.done || W.todayDone}),
        ])
      ))),
    ]));
  }

  // 7. Stage 4 & 5: 1-tap Noel 2026 Postcard
  if ((view.eve || view.newYear) && onNoelPostcard) {
    rows.push(el('section', {class: 'xmas-card'}, [
      el('div', {class: 'xmas-card-main'}, [
        el('div', {class: 'xmas-card-title'}, [
          el('strong', {text: 'Bưu thiếp Noel 2026'}),
          ...(view.newYear ? [el('span', {class: 'xmas-pill is-gold', text: '31/12 chạm trời bắn pháo hoa'})] : []),
        ]),
      ]),
      button('Chụp', () => onNoelPostcard(), {class: 'xmas-act-btn primary'}),
    ]));
  }

  return rows;
}
