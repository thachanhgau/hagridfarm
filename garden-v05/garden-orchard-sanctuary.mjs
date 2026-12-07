/**
 * «Vườn Cây Cổ Thụ» seasonal sanctuary composition: grounded archway gateway straddling
 * the cobble road, roadside harvest & cider landmarks set cleanly off the road bricks,
 * and fine HD-stepped seasonal ground/canopy details strictly inside the approved PALETTE.
 */
import {densityOf, fillAt} from './device-pixels.mjs?v=27.1.10';
import {EDGE_SCENERY} from './edge-art.mjs?v=27.1.10';
import {worldPhase} from './garden-seasonal-world.mjs?v=27.1.10';

export const ORCHARD_SPOTS = Object.freeze({
  arch: Object.freeze([35.9, 15.9]),
  basket: Object.freeze([39.0, 14.35]),
  press: Object.freeze([42.1, 14.35]),
});

// Measured underside of orchard-arch.png (124×132, pivot 62,115) for seasonal rain drips, icicles & falling leaves.
export const ORCHARD_ARCH_EAVES = Object.freeze([
  [44, 41],
  [54, 36],
  [67, 29],
  [77, 36],
]);

// Outer orchard border spots for fine HD seasonal accents (all clear of the 6 tree mulch pits & cobble road).
const SEASONAL_SPOTS = Object.freeze([
  [34.5, 18.2, 11],
  [34.4, 21.8, 19],
  [34.5, 24.1, 23],
  [37.8, 24.5, 37],
  [41.0, 24.5, 41],
  [43.8, 17.7, 53],
  [44.2, 20.9, 67],
  [43.9, 24.2, 79],
  [37.4, 14.4, 97],
]);

function drawHdLeaves(ctx, x, y, seed, d) {
  const p = 1 / d;
  const colors = ['#a57554', '#ed8a45', '#8b4a3f', '#e7ae73'];
  const veins = ['#735044', '#c97952', '#4a3042', '#c97952'];
  for (let j = 0; j < 8; j += 1) {
    const dx = ((j * 17 + seed) % 37) - 18, dy = ((j * 11 + seed) % 15) - 7, w = 4 + (j % 2);
    const lx = x + dx, ly = y + dy;
    if (d > 1) {
      fillAt(ctx, lx + p, ly, w - 2 * p, 2, colors[j % 4], d);
      fillAt(ctx, lx, ly + p, w, 2 - 2 * p, colors[j % 4], d);
      fillAt(ctx, lx + 1 + p, ly - 1, 2, 3, colors[j % 4], d);
      fillAt(ctx, lx + p, ly + 1, w - 2 * p, p, veins[j % 4], d);
    } else {
      ctx.fillStyle = colors[j % 4];
      ctx.fillRect(Math.round(lx), Math.round(ly), w, 2);
      ctx.fillRect(Math.round(lx + 1), Math.round(ly - 1), 2, 3);
    }
  }
}

function drawHdRainPuddle(ctx, x, y, seed, clock, d) {
  const w = 13 + (seed % 7), phase = worldPhase(clock + (clock > 0 ? seed * 17 : 0), 1440);
  if (d > 1) {
    const p = 1 / d;
    for (let k = 0, t = -4; t < 5 - p / 2; k += 1, t = -4 + k * p) {
      const h = Math.max(2, w - Math.abs(t) * 2.4);
      fillAt(ctx, x - h, y + t, h * 2, p, '#24483f', d);
    }
    fillAt(ctx, x - w + 5, y - 2, Math.max(6, w - 1), p * 2, '#70a8b6', d);
    const r = 3 + phase * 2;
    fillAt(ctx, x - r, y - 1, r * 2, p, '#a6b1ae', d);
  } else {
    ctx.fillStyle = '#24483f';
    for (let dy = -3; dy <= 3; dy += 2) {
      const span = Math.max(4, w - Math.abs(dy) * 3);
      ctx.fillRect(Math.round(x - span), Math.round(y + dy), span * 2, 2);
    }
    ctx.fillStyle = '#70a8b6';
    ctx.fillRect(Math.round(x - w + 5), Math.round(y - 2), Math.max(6, w - 2), 2);
    ctx.fillStyle = '#a6b1ae';
    const r = 3 + phase * 2;
    ctx.fillRect(Math.round(x - r), Math.round(y - 1), r * 2, 1);
  }
}

/** Paint subtle HD-stepped seasonal accents around Vườn Cây Cổ Thụ borders (leaves in autumn, puddles in rain). */
export function drawOrchardSanctuaryGround(ctx, {iso, weatherMode = 'clear', clock = 0} = {}) {
  if (!ctx || typeof ctx.fillRect !== 'function' || typeof iso !== 'function') {
    return Object.freeze({accents: 0, weatherMode: 'clear'});
  }
  const mode = ['clear', 'autumn', 'rain', 'snow'].includes(weatherMode) ? weatherMode : 'clear';
  if (mode !== 'autumn' && mode !== 'rain') return Object.freeze({accents: 0, weatherMode: mode});
  const d = densityOf(ctx);
  let accents = 0;
  ctx.save?.();
  ctx.imageSmoothingEnabled = false;
  for (const [col, row, seed] of SEASONAL_SPOTS) {
    const [ax, ay] = iso(col, row);
    if (mode === 'autumn') {
      drawHdLeaves(ctx, Math.round(ax), Math.round(ay), seed, d);
      accents += 1;
    } else if (mode === 'rain' && seed % 2 === 1) {
      drawHdRainPuddle(ctx, Math.round(ax), Math.round(ay), seed, clock, d);
      accents += 1;
    }
  }
  ctx.restore?.();
  return Object.freeze({accents, weatherMode: mode});
}

/** Depth-sorted landmarks + subtle weather/time-tuned lantern glints for Vườn Cây Cổ Thụ. */
export function orchardSanctuaryObjects(iso, {weatherMode = 'clear', atmosphereMode = 'day', clock = 0} = {}) {
  const out = [];
  const cozy = atmosphereMode !== 'day' || weatherMode === 'snow' || weatherMode === 'rain';
  const specs = [
    ['orchard-arch', ORCHARD_SPOTS.arch, {cellA: [35.7, 15.0], cellB: [36.1, 16.8]}, [[-14, -66], [19, -71]]],
    ['orchard-basket', ORCHARD_SPOTS.basket, {feet: ORCHARD_SPOTS.basket}, [[25, -24]]],
    ['orchard-press', ORCHARD_SPOTS.press, {feet: ORCHARD_SPOTS.press}, []],
  ];
  for (const [id, spot, anchor, lanterns] of specs) {
    const spec = EDGE_SCENERY[id];
    if (!spec) continue;
    const xy = iso(...spot).map(Math.round);
    const asset = {file: spec.file, width: spec.width, height: spec.height, pivotX: spec.pivotX, pivotY: spec.pivotY, seasonalKind: 'landmark'};
    out.push({kind: 'asset', type: 'prop', id, species: id, asset, ...anchor, xy});
    if (lanterns.length && (clock > 0 || cozy)) {
      out.push({kind: 'fx', id: `${id}-glow`, xy: [xy[0], xy[1] + 2], draw: (ctx) => {
        const pulse = clock > 0 ? 0.5 + 0.5 * Math.sin(clock / 460 + spot[0]) : 0.75;
        ctx.save?.();
        for (const [dx, dy] of lanterns) {
          const lx = Math.round(xy[0] + dx), ly = Math.round(xy[1] + dy);
          ctx.globalAlpha = Number(((cozy ? 0.34 : 0.16) + pulse * (cozy ? 0.18 : 0.08)).toFixed(2));
          ctx.fillStyle = '#FFC36B';
          ctx.fillRect(lx - 3, ly - 3, 6, 6);
          ctx.globalAlpha = Number(((cozy ? 0.75 : 0.42) + pulse * 0.2).toFixed(2));
          ctx.fillStyle = '#F5D69A';
          ctx.fillRect(lx - 1, ly - 1, 2, 2);
        }
        ctx.restore?.();
      }});
    }
  }
  return out;
}

/** Weather-aware ambient sparkles / autumn leaves / frost glints + Tier 4 Cổ thụ golden crown star. */
export function drawOrchardTreeFx(ctx, xy, {tier = 1, stage = 0, index = 0, clock = 0, weatherMode = 'clear'} = {}) {
  ctx.save?.();
  if (clock > 0) {
    const count = tier >= 4 ? 5 : stage === 2 ? 4 : 3;
    const pair = weatherMode === 'autumn'
      ? ['#ED8A45', '#FFC36B']
      : weatherMode === 'snow'
        ? ['#B7DEE0', '#F5D69A']
        : weatherMode === 'rain'
          ? ['#B7DEE0', '#FFC36B']
          : ['#F5D69A', '#FFC36B'];
    for (let k = 0; k < count; k += 1) {
      const phase = (clock / 1800 + index * 0.37 + k * 0.24) % 1;
      const ang = k * 1.4 + clock / 2200 + index;
      const fall = weatherMode === 'autumn';
      const sx = Math.round(xy[0] + Math.cos(ang) * (20 + (k % 3) * 11));
      const sy = Math.round(xy[1] - (fall ? 88 - phase * 58 : 32 + phase * 58) + Math.sin(ang * 2) * 3);
      const a = Math.sin(phase * Math.PI) * 0.8;
      if (a <= 0.1) continue;
      ctx.globalAlpha = Number(a.toFixed(2));
      ctx.fillStyle = pair[k % 2];
      const s = k === 0 && tier >= 4 ? 3 : 2;
      ctx.fillRect(sx, sy, s, s);
    }
  }
  if (tier >= 4) {
    const bob = clock ? Math.round(Math.sin(clock / 650 + index) * 2) : 0;
    const cx = Math.round(xy[0]), cy = Math.round(xy[1] - 98 + bob);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#231F2E'; ctx.fillRect(cx - 5, cy - 3, 10, 6); ctx.fillRect(cx - 3, cy - 5, 6, 10);
    ctx.fillStyle = '#FFC36B'; ctx.fillRect(cx - 3, cy - 1, 6, 2); ctx.fillRect(cx - 1, cy - 3, 2, 6);
    ctx.fillStyle = '#F5D69A'; ctx.fillRect(cx - 1, cy - 1, 2, 2);
  }
  ctx.restore?.();
}
