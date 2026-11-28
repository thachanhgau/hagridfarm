/**
 * «Vườn Cây Cổ Thụ» seasonal sanctuary composition: grounded archway gateway straddling
 * the cobble road, flagstone harvest & cider terrace set cleanly off the road bricks,
 * and 4-season ground/canopy accents strictly inside the approved PALETTE.
 */
import {densityOf, fillAt} from './device-pixels.mjs?v=26.55';
import {EDGE_SCENERY} from './edge-art.mjs?v=26.55';
import {worldPhase} from './garden-seasonal-world.mjs?v=26.55';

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

const PALETTES = Object.freeze({
  clear: Object.freeze({
    stone: '#777044',
    stoneLight: '#b49a66',
    stoneDark: '#4a3c2c',
    shadow: '#24483f',
    snow: '#e8f0ed',
    snowShade: '#b7dee0',
    accentA: '#f5d69a',
    accentB: '#e07a9e',
  }),
  rain: Object.freeze({
    stone: '#687486',
    stoneLight: '#a6b1ae',
    stoneDark: '#41465c',
    shadow: '#142620',
    snow: '#e8f0ed',
    snowShade: '#70a8b6',
    accentA: '#70a8b6',
    accentB: '#b7dee0',
  }),
  autumn: Object.freeze({
    stone: '#777044',
    stoneLight: '#b49a66',
    stoneDark: '#4a3c2c',
    shadow: '#4a3c2c',
    snow: '#e8f0ed',
    snowShade: '#b7dee0',
    accentA: '#ed8a45',
    accentB: '#e7ae73',
  }),
  snow: Object.freeze({
    stone: '#687486',
    stoneLight: '#a6b1ae',
    stoneDark: '#41465c',
    shadow: '#41465c',
    snow: '#e8f0ed',
    snowShade: '#b7dee0',
    accentA: '#e8f0ed',
    accentB: '#b7dee0',
  }),
});

// Hand-laid flagstones forming the archway thresholds, harvest basket apron, and cider press apron (clear of cobble road).
const ORCHARD_STONES = Object.freeze([
  // Archway pillar thresholds (flanking cobble road row 15.5..16.5)
  [35.75, 16.82, 18],
  [36.05, 15.02, 18],
  // Harvest basket & ladder flagstone apron + stepping stones to road
  [38.45, 14.55, 19],
  [39.05, 14.42, 22],
  [39.62, 14.55, 18],
  [38.95, 15.08, 17],
  // Cider barrel & fruit press flagstone apron + stepping stones to road
  [41.42, 14.52, 20],
  [42.08, 14.42, 24],
  [42.74, 14.55, 20],
  [41.78, 15.06, 17],
  [42.45, 15.06, 16],
  // Short stepping stones inviting visitors from the road into the orchard meadow
  [37.9, 17.15, 16],
  [37.9, 17.85, 15],
  [40.9, 17.15, 16],
]);

// Border spots around the orchard for seasonal ground drifts/leaves/puddles (all clear of the 6 tree mulch pits).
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

function paletteFor(weatherMode) {
  return Object.prototype.hasOwnProperty.call(PALETTES, weatherMode) ? PALETTES[weatherMode] : PALETTES.clear;
}

function fill(ctx, x, y, w, h, color) {
  const d = densityOf(ctx);
  if (d > 1) return fillAt(ctx, x, y, w, h, color, d);
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
}

function drawStone(ctx, x, baseline, width, palette, variant, weather) {
  const w = Math.max(10, Math.round(width)), h = 7;
  const top = Math.round(baseline) - h, left = Math.round(x) - Math.floor(w / 2);
  fill(ctx, left - 2, baseline - 2, w + 4, 3, palette.stoneDark);
  fill(ctx, left + 3, top, w - 6, 2, palette.stoneLight);
  fill(ctx, left, top + 2, w, 2, palette.stone);
  fill(ctx, left - 1, top + 4, w + 2, 1, palette.stone);
  fill(ctx, left + 3, baseline - 2, w - 7, 2, palette.stoneDark);
  if (weather === 'snow') fill(ctx, left + 2 + (variant % 3) * 2, top - 1, Math.min(8, w - 4), 2, palette.snow);
  else if (weather === 'autumn') fill(ctx, left + (variant * 5) % Math.max(4, w - 4), top - 1, 3, 2, palette.accentA);
  else if (weather === 'rain' && variant % 2 === 0) fill(ctx, left + 4, top + 2, Math.max(4, w - 8), 1, palette.accentA);
}

function drawSeasonalAccent(ctx, x, y, seed, weather, clock, palette) {
  if (weather === 'clear') {
    if (seed % 2) return;
    fill(ctx, x - 3, y, 6, 2, '#3f6a45');
    fill(ctx, x - 2, y - 2, 2, 2, seed % 4 === 0 ? palette.accentB : palette.accentA);
    fill(ctx, x + 2, y - 1, 2, 2, '#b0bd67');
  } else if (weather === 'autumn') {
    const colors = ['#ed8a45', '#e7ae73', '#a57554', '#8b4a3f'];
    for (let j = 0; j < 7; j += 1) {
      const dx = ((j * 13 + seed) % 29) - 14, dy = ((j * 7 + seed) % 13) - 6;
      fill(ctx, x + dx, y + dy, 4 + (j % 2), 2, colors[(j + seed) % colors.length]);
    }
  } else if (weather === 'rain') {
    if (seed % 2) return;
    const w = 13 + (seed % 7), phase = worldPhase(clock + (clock > 0 ? seed * 17 : 0), 1440);
    for (let dy = -3; dy <= 3; dy += 2) {
      const span = Math.max(4, w - Math.abs(dy) * 3);
      fill(ctx, x - span, y + dy, span * 2, 2, '#24483f');
    }
    fill(ctx, x - w + 5, y - 2, Math.max(6, w - 2), 2, '#70a8b6');
    const r = 3 + phase * 2;
    fill(ctx, x - r, y - 1, r * 2, 1, '#a6b1ae');
  } else if (weather === 'snow') {
    const w = 14 + (seed % 6);
    for (let dy = -4; dy <= 3; dy += 2) {
      const span = Math.max(4, w - Math.abs(dy) * 2);
      fill(ctx, x - span, y + dy, span * 2, 2, dy >= 2 ? palette.snowShade : palette.snow);
    }
  }
}

/** Paint the flagstone harvest aprons, stepping stones, and 4-season accents for Vườn Cây Cổ Thụ. */
export function drawOrchardSanctuaryGround(ctx, {iso, weatherMode = 'clear', clock = 0} = {}) {
  if (!ctx || typeof ctx.fillRect !== 'function' || typeof iso !== 'function') {
    return Object.freeze({stones: 0, weatherMode: 'clear'});
  }
  const mode = Object.prototype.hasOwnProperty.call(PALETTES, weatherMode) ? weatherMode : 'clear';
  const palette = paletteFor(mode);
  ctx.save?.();
  ctx.imageSmoothingEnabled = false;
  for (let i = 0; i < ORCHARD_STONES.length; i += 1) {
    const [col, row, size] = ORCHARD_STONES[i];
    const [sx, sy] = iso(col, row);
    drawStone(ctx, sx, Math.round(sy) + 3, size, palette, i + 1, mode);
  }
  for (const [col, row, seed] of SEASONAL_SPOTS) {
    const [ax, ay] = iso(col, row);
    drawSeasonalAccent(ctx, Math.round(ax), Math.round(ay), seed, mode, clock, palette);
  }
  ctx.restore?.();
  return Object.freeze({stones: ORCHARD_STONES.length, weatherMode: mode});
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
