/**
 * Dedicated «Vườn Bí Rợ» sanctuary west of Hagrid's hut (6×6 bay: cols −11.5…−5.5 × rows 3.5…9.5).
 *
 * Uses bespoke HD 2× raster pixel-art landmarks (ceremonial stone-and-oak plinth, gnarled-oak lantern
 * archway, harvest wheelbarrow, and brass prize-weighing scale) paired with subtle flagstone stepping
 * stones and warm floating golden motes so «Bí rợ bự chảng» feels like a true special feature.
 */
import {densityOf, fillAt} from './device-pixels.mjs?v=27.1.11';
import {PUMPKIN_YARD} from './garden-growth.mjs?v=27.1.11';
import {PUMPKIN_YARD_ART, PUMPKIN_YARD_FILES} from './pumpkin-yard-art.mjs?v=27.1.11';

export {PUMPKIN_YARD_ART, PUMPKIN_YARD_FILES};

// Dedicated 2×2 giant pumpkin bed dead-centre in the 6×6 bay (cells −9…−8 × 6…7, centre −8.5, 6.5).
// Exact 2-cell symmetrical margin on north, south, east, and west sides.
export const PUMPKIN_BED = Object.freeze({col: -9, row: 6, cols: 2, rows: 2});
// The giant pumpkin sprites (160×120, pivotY 100) have their 56px soil diamond centred at y=90 (pivotY−10).
// Shifting their draw anchor by +10px centres their soil diamond pixel-for-pixel inside the plinth bed.
export const PUMPKIN_SPRITE_Y_OFFSET = 8;

const PALETTES = Object.freeze({
  clear: Object.freeze({
    stone: '#777044',
    stoneLight: '#b49a66',
    stoneDark: '#4a3c2c',
    woodDark: '#4a3c2c',
    woodLight: '#a57554',
    shadow: '#24483f',
    snow: '#e8f0ed',
    moss: '#3f6a45',
    leafWarm: '#ed8a45',
  }),
  rain: Object.freeze({
    stone: '#687486',
    stoneLight: '#a6b1ae',
    stoneDark: '#41465c',
    woodDark: '#24483f',
    woodLight: '#777044',
    shadow: '#142620',
    snow: '#e8f0ed',
    moss: '#687486',
    leafWarm: '#a6b1ae',
  }),
  autumn: Object.freeze({
    stone: '#777044',
    stoneLight: '#b49a66',
    stoneDark: '#4a3c2c',
    woodDark: '#4a3c2c',
    woodLight: '#a57554',
    shadow: '#4a3c2c',
    snow: '#e8f0ed',
    moss: '#5d6046',
    leafWarm: '#ed8a45',
  }),
  snow: Object.freeze({
    stone: '#687486',
    stoneLight: '#a6b1ae',
    stoneDark: '#41465c',
    woodDark: '#41465c',
    woodLight: '#a6b1ae',
    shadow: '#24483f',
    snow: '#e8f0ed',
    moss: '#777044',
    leafWarm: '#d6d8bf',
  }),
});

// Hand-laid stepping flagstones leading from Hagrid's cottage yard straight through the lantern archway to the plinth.
const ENTRY_STONES = Object.freeze([
  [-3.45, 7.45, 17],
  [-4.15, 7.32, 19],
  [-4.85, 7.20, 20],
  [-5.60, 7.05, 20],
  [-6.35, 6.90, 19],
  [-7.10, 6.75, 17],
]);

// Authored placements for the HD sanctuary landmarks inside the 6×6 bay (clear of plinth, fence, Fang, and Hagrid).
export const PUMPKIN_YARD_SPOTS = Object.freeze({
  plinth: Object.freeze([-8.5, 6.5]),
  arch: Object.freeze([-4.95, 7.2]),
  wagon: Object.freeze([-10.25, 7.75]),
  scale: Object.freeze([-6.9, 4.25]),
  sign: Object.freeze([-7.75, 8.05]),
});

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
  const d = densityOf(ctx), p = 1 / d;
  const w = Math.max(8, Math.round(width * 0.65)), h = 4;
  const top = Math.round(baseline) - h, left = Math.round(x) - Math.floor(w / 2);
  if (d > 1) {
    fillAt(ctx, left + p, top, w - 2 * p, h, palette.stoneDark, d);
    fillAt(ctx, left, top + p, w, h - 2 * p, palette.stoneDark, d);
    fillAt(ctx, left + p, top + p, w - 2 * p, h - 2 * p, palette.stone, d);
    fillAt(ctx, left + 2 * p, top + p, w - 4 * p, p, weather === 'snow' ? palette.snow : palette.stoneLight, d);
  } else {
    fill(ctx, left, top, w, h, palette.stoneDark);
    fill(ctx, left + 1, top + 1, w - 2, h - 2, palette.stone);
    fill(ctx, left + 2, top + 1, w - 4, 1, weather === 'snow' ? palette.snow : palette.stoneLight);
  }
  if (weather === 'autumn' && variant % 2 === 0) fill(ctx, left + 2, top, 3, 2, palette.leafWarm);
}

/** Corners of the 2×2 giant pumpkin bed in renderer order (N, E, S, W). */
export function pumpkinBedCorners(iso, bed = PUMPKIN_BED) {
  const c0 = bed.col - 0.5, c1 = bed.col + bed.cols - 0.5;
  const r0 = bed.row - 0.5, r1 = bed.row + bed.rows - 0.5;
  return [iso(c0, r0), iso(c1, r0), iso(c1, r1), iso(c0, r1)].map(([x, y]) => [Math.round(x), Math.round(y)]);
}

// Measured underside of yard-arch.png (116×128, pivot 58,106) for seasonal rain drips, icicles & autumn leaves.
export const PUMPKIN_ARCH_EAVES = Object.freeze([
  [21, 59],
  [49, 58],
  [63, 44],
  [77, 43],
]);

// Outer corner spots inside the 6×6 bay for seasonal yard accents (clear of plinth, flagstones, wagon & scale).
const YARD_SEASON_SPOTS = Object.freeze([
  [-10.6, 4.4, 13],
  [-8.6, 4.1, 29],
  [-6.1, 5.2, 43],
  [-10.5, 8.9, 59],
  [-6.3, 8.7, 71],
]);

function drawYardSeasonAccent(ctx, x, y, seed, weather) {
  const d = densityOf(ctx), p = 1 / d;
  if (weather === 'autumn') {
    const colors = ['#ed8a45', '#e7ae73', '#a57554', '#8b4a3f'];
    for (let j = 0; j < 6; j += 1) {
      const dx = ((j * 11 + seed) % 23) - 11, dy = ((j * 7 + seed) % 11) - 5;
      if (d > 1) {
        fillAt(ctx, x + dx + p, y + dy, 4 - 2 * p, 2, colors[(j + seed) % colors.length], d);
        fillAt(ctx, x + dx, y + dy + p, 4, 2 - 2 * p, colors[(j + seed) % colors.length], d);
      } else {
        fill(ctx, x + dx, y + dy, 4, 2, colors[(j + seed) % colors.length]);
      }
    }
  } else if (weather === 'rain' && seed % 2 === 1) {
    const w = 11 + (seed % 5);
    if (d > 1) {
      for (let k = 0, t = -3; t < 3.5 - p / 2; k += 1, t = -3 + k * p) {
        const span = Math.max(3, w - Math.abs(t) * 2.5);
        fillAt(ctx, x - span, y + t, span * 2, p, '#24483f', d);
      }
      fillAt(ctx, x - w + 4, y - 1, Math.max(5, w - 2), p * 2, '#70a8b6', d);
    } else {
      for (let dy = -2; dy <= 2; dy += 2) {
        const span = Math.max(4, w - Math.abs(dy) * 3);
        fill(ctx, x - span, y + dy, span * 2, 2, '#24483f');
      }
      fill(ctx, x - w + 4, y - 1, Math.max(5, w - 2), 2, '#70a8b6');
    }
  }
}

/** Paint the flagstone stepping walk & seasonal yard accents into Vườn Bí Rợ (the plinth itself is HD raster). */
export function drawPumpkinYardGround(ctx, {iso, weatherMode = 'clear'} = {}) {
  if (!ctx || typeof ctx.fillRect !== 'function' || typeof iso !== 'function') {
    return Object.freeze({stones: 0, corners: []});
  }
  const mode = Object.prototype.hasOwnProperty.call(PALETTES, weatherMode) ? weatherMode : 'clear';
  const palette = paletteFor(mode);
  const corners = pumpkinBedCorners(iso);

  ctx.save?.();
  ctx.imageSmoothingEnabled = false;
  for (let i = 0; i < ENTRY_STONES.length; i += 1) {
    const [col, row, size] = ENTRY_STONES[i];
    const [sx, sy] = iso(col, row);
    drawStone(ctx, sx, Math.round(sy) + 3, size, palette, i + 1, mode);
  }
  for (const [col, row, seed] of YARD_SEASON_SPOTS) {
    const [ax, ay] = iso(col, row);
    drawYardSeasonAccent(ctx, Math.round(ax), Math.round(ay), seed, mode);
  }
  ctx.restore?.();
  return Object.freeze({stones: ENTRY_STONES.length, corners, yard: PUMPKIN_YARD});
}

/** Subtle season-tuned magical motes drifting above the giant pumpkin sanctuary so it reads as alive in all seasons. */
export function drawPumpkinSparkles(ctx, x, y, clock = 0, weatherMode = 'clear') {
  if (!ctx || !clock) return;
  const pair = weatherMode === 'snow'
    ? ['#ffc36b', '#b7dee0']
    : weatherMode === 'autumn'
      ? ['#ed8a45', '#ffc36b']
      : weatherMode === 'rain'
        ? ['#b7dee0', '#f5d69a']
        : ['#ffc36b', '#f5d69a'];
  ctx.save?.();
  for (let i = 0; i < 6; i += 1) {
    const phase = (clock / 1900 + i * 0.618) % 1;
    const angle = i * 1.15 + clock / 2600;
    const sx = Math.round(x + Math.cos(angle) * (24 + (i % 3) * 14));
    const sy = Math.round(y - 12 - phase * 58 + Math.sin(angle * 2) * 4);
    const alpha = Math.sin(phase * Math.PI) * 0.72;
    if (alpha <= 0.08) continue;
    ctx.globalAlpha = Number(alpha.toFixed(2));
    ctx.fillStyle = pair[i % 2];
    const size = i % 3 === 0 ? 3 : 2;
    ctx.fillRect(sx, sy, size, size);
  }
  ctx.restore?.();
}

/** Depth-sorted landmarks for Vườn Bí Rợ: entrance archway, harvest wheelbarrow, and brass prize-weighing scale. */
export function pumpkinYardObjects(iso) {
  const objects = [];
  const [ax, ay] = iso(...PUMPKIN_YARD_SPOTS.arch).map(Math.round);
  objects.push({
    kind: 'asset',
    type: 'pumpkin-arch',
    id: 'pumpkin-arch',
    species: 'pumpkin-arch',
    asset: {...PUMPKIN_YARD_ART.arch, seasonalKind: 'landmark'},
    cellA: [-5.05, 6.05],
    cellB: [-4.85, 8.3],
    xy: [ax, ay],
  });
  const [wx, wy] = iso(...PUMPKIN_YARD_SPOTS.wagon).map(Math.round);
  objects.push({
    kind: 'asset',
    type: 'pumpkin-prop',
    id: 'pumpkin-wagon',
    species: 'pumpkin-wagon',
    asset: {...PUMPKIN_YARD_ART.wagon, seasonalKind: 'landmark'},
    feet: PUMPKIN_YARD_SPOTS.wagon,
    xy: [wx, wy],
  });
  const [scx, scy] = iso(...PUMPKIN_YARD_SPOTS.scale).map(Math.round);
  objects.push({
    kind: 'asset',
    type: 'pumpkin-prop',
    id: 'pumpkin-scale',
    species: 'pumpkin-scale',
    asset: {...PUMPKIN_YARD_ART.scale, seasonalKind: 'landmark'},
    feet: PUMPKIN_YARD_SPOTS.scale,
    xy: [scx, scy],
  });
  return objects;
}
