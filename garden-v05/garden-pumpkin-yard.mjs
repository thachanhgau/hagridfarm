/**
 * Dedicated «Vườn Bí Rợ» scenery west of Hagrid's hut (cols −10.5…−5.5 × rows 2.5…8.5).
 *
 * Paints the prepared giant-pumpkin soil bed, raised timber/stone border, warm straw mulch,
 * stepping-stone walk from Hagrid's cottage yard, and depth-sorted rustic entry gateposts with
 * warm amber lanterns so the weekly «Bí rợ bự chảng» feature owns a permanent landmark.
 */
import {densityOf, deviceLine, fillAt, snapRects} from './device-pixels.mjs?v=26.55';
import {drawRaisedPlotBorder} from './garden-cottage-details.mjs?v=26.55';
import {PUMPKIN_YARD} from './garden-growth.mjs?v=26.55';

// Dedicated 2×2 giant pumpkin bed centred in PUMPKIN_YARD (cells −9…−8 × 5…6).
export const PUMPKIN_BED = Object.freeze({col: -9, row: 5, cols: 2, rows: 2});

const PALETTES = Object.freeze({
  clear: Object.freeze({
    soilEdge: '#4a3c2c',
    soilDark: '#4a3c2c',
    soilMid: '#735044',
    soilLight: '#8b4a3f',
    mulch: '#b49a66',
    mulchWarm: '#e7ae73',
    stone: '#777044',
    stoneLight: '#b49a66',
    stoneDark: '#4a3c2c',
    woodDark: '#4a3c2c',
    wood: '#735044',
    woodLight: '#a57554',
    cap: '#e7ae73',
    iron: '#41465c',
    lantern: '#f5d69a',
    lanternCore: '#ffc36b',
    shadow: '#24483f',
    snow: '#e8f0ed',
    snowShadow: '#b7dee0',
  }),
  rain: Object.freeze({
    soilEdge: '#24483f',
    soilDark: '#4a3042',
    soilMid: '#4a3c2c',
    soilLight: '#735044',
    mulch: '#777044',
    mulchWarm: '#a6b1ae',
    stone: '#687486',
    stoneLight: '#a6b1ae',
    stoneDark: '#41465c',
    woodDark: '#24483f',
    wood: '#5d6046',
    woodLight: '#777044',
    cap: '#a6b1ae',
    iron: '#41465c',
    lantern: '#f5d69a',
    lanternCore: '#ffc36b',
    shadow: '#142620',
    snow: '#e8f0ed',
    snowShadow: '#a6b1ae',
  }),
  autumn: Object.freeze({
    soilEdge: '#4a3c2c',
    soilDark: '#4a3042',
    soilMid: '#735044',
    soilLight: '#a57554',
    mulch: '#c97952',
    mulchWarm: '#ed8a45',
    stone: '#777044',
    stoneLight: '#b49a66',
    stoneDark: '#4a3c2c',
    woodDark: '#4a3c2c',
    wood: '#735044',
    woodLight: '#a57554',
    cap: '#ed8a45',
    iron: '#41465c',
    lantern: '#f5d69a',
    lanternCore: '#ffc36b',
    shadow: '#4a3c2c',
    snow: '#e8f0ed',
    snowShadow: '#d6d8bf',
  }),
  snow: Object.freeze({
    soilEdge: '#41465c',
    soilDark: '#4a3c2c',
    soilMid: '#735044',
    soilLight: '#777044',
    mulch: '#b49a66',
    mulchWarm: '#d6d8bf',
    stone: '#687486',
    stoneLight: '#a6b1ae',
    stoneDark: '#41465c',
    woodDark: '#41465c',
    wood: '#735044',
    woodLight: '#a6b1ae',
    cap: '#d6d8bf',
    iron: '#41465c',
    lantern: '#f5d69a',
    lanternCore: '#ffc36b',
    shadow: '#24483f',
    snow: '#e8f0ed',
    snowShadow: '#b7dee0',
  }),
});

// Stepping stones curving from Hagrid's cottage yard into the pumpkin bay's open gateway.
const ENTRY_STONES = Object.freeze([
  [-3.35, 6.25, 16],
  [-4.10, 6.05, 18],
  [-4.85, 5.85, 19],
  [-5.60, 5.70, 20],
  [-6.35, 5.60, 18],
  [-7.05, 5.55, 16],
]);

// Partial low timber rails & twin lantern gateposts at the threshold (col −5.5),
// inset slightly off the outer corner posts and leaving a generous 3-cell doorway (rows 4.0…7.0).
const GATE_RAILS = Object.freeze([
  Object.freeze({id: 'pumpkin-rail:north', a: [-5.5, 2.75], b: [-5.5, 4.0]}),
  Object.freeze({id: 'pumpkin-rail:south', a: [-5.5, 7.0], b: [-5.5, 8.25]}),
]);
const GATE_POSTS = Object.freeze([
  Object.freeze({id: 'pumpkin-gate:north', col: -5.5, row: 4.0}),
  Object.freeze({id: 'pumpkin-gate:south', col: -5.5, row: 7.0}),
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

function line(ctx, a, b, color, width = 2) {
  const d = densityOf(ctx);
  if (d > 1) return deviceLine(ctx, a, b, color, width, d);
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
  const half = Math.floor(width / 2);
  ctx.fillStyle = color;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    ctx.fillRect(Math.round(a[0] + (b[0] - a[0]) * t) - half, Math.round(a[1] + (b[1] - a[1]) * t) - half, width, width);
  }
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
  else if (weather === 'autumn') fill(ctx, left + (variant * 5) % Math.max(4, w - 4), top - 2, 3, 2, palette.mulchWarm);
}

/** Corners of the 2×2 giant pumpkin bed in renderer order (N, E, S, W). */
export function pumpkinBedCorners(iso, bed = PUMPKIN_BED) {
  const c0 = bed.col - 0.5, c1 = bed.col + bed.cols - 0.5;
  const r0 = bed.row - 0.5, r1 = bed.row + bed.rows - 0.5;
  return [iso(c0, r0), iso(c1, r0), iso(c1, r1), iso(c0, r1)].map(([x, y]) => [Math.round(x), Math.round(y)]);
}

/** Paint the prepared pumpkin bed, golden straw mulch, raised border, and stepping-stone entry. */
export function drawPumpkinYardGround(ctx, {iso, weatherMode = 'clear'} = {}) {
  if (!ctx || typeof ctx.fillRect !== 'function' || typeof iso !== 'function') {
    return Object.freeze({stones: 0, corners: []});
  }
  const mode = Object.prototype.hasOwnProperty.call(PALETTES, weatherMode) ? weatherMode : 'clear';
  const palette = paletteFor(mode);
  const corners = pumpkinBedCorners(iso);
  const [north, east, south, west] = corners;
  const cx = Math.round((north[0] + south[0]) / 2);
  const cy = Math.round((north[1] + south[1]) / 2);

  ctx.save?.();
  ctx.imageSmoothingEnabled = false;

  // Soft beaten-earth clearing halo beneath the raised giant-pumpkin bed.
  if (typeof ctx.beginPath === 'function' && typeof ctx.fill === 'function') {
    ctx.beginPath();
    ctx.moveTo(north[0], north[1] - 5);
    ctx.lineTo(east[0] + 10, east[1]);
    ctx.lineTo(south[0], south[1] + 5);
    ctx.lineTo(west[0] - 10, west[1]);
    ctx.closePath();
    ctx.fillStyle = palette.soilEdge;
    ctx.fill();

    // Rich tilled soil diamond for the giant pumpkin.
    ctx.beginPath();
    ctx.moveTo(north[0], north[1]);
    ctx.lineTo(east[0], east[1]);
    ctx.lineTo(south[0], south[1]);
    ctx.lineTo(west[0], west[1]);
    ctx.closePath();
    ctx.fillStyle = palette.soilMid;
    ctx.fill();
  }

  // Subtle tilled furrows & golden straw mulch flecks inside the bed diamond.
  for (let row = -3; row <= 3; row += 1) {
    const dy = row * 7;
    const span = Math.max(10, Math.round((1 - Math.abs(dy) / 34) * 56));
    fill(ctx, cx - span, cy + dy, span * 2, 2, row % 2 === 0 ? palette.soilDark : palette.soilLight);
  }
  for (const [dx, dy, w, warm] of [[-24, -4, 7, true], [18, -8, 6, false], [-10, 10, 8, false], [26, 6, 7, true], [-32, 4, 5, false], [4, -14, 6, true], [12, 14, 5, false]]) {
    fill(ctx, cx + dx, cy + dy, w, 2, warm ? palette.mulchWarm : palette.mulch);
  }

  // Raised timber/stone border around the bed (same craft as crop plots).
  drawRaisedPlotBorder(ctx, corners, {weatherMode: mode, index: 2});

  // Stepping stones leading from Hagrid's cottage yard into Vườn Bí Rợ.
  for (let i = 0; i < ENTRY_STONES.length; i += 1) {
    const [col, row, size] = ENTRY_STONES[i];
    const [sx, sy] = iso(col, row);
    drawStone(ctx, sx, Math.round(sy) + 3, size, palette, i + 1, mode);
  }

  // Tiny decorative harvest pumpkins tucked in the north & west corners of the bay.
  const drawMiniPumpkin = (col, row, big = true) => {
    const [mx, my] = iso(col, row).map(Math.round);
    const rx = big ? 7 : 5, ry = big ? 5 : 4;
    fill(ctx, mx - rx - 1, my - 1, rx * 2 + 2, 3, palette.shadow);
    fill(ctx, mx - rx, my - ry * 2, rx * 2, ry * 2, '#c75b4b');
    fill(ctx, mx - rx + 2, my - ry * 2 + 1, rx * 2 - 4, ry * 2 - 2, '#ed8a45');
    fill(ctx, mx - 2, my - ry * 2 + 1, 4, ry * 2 - 2, '#ffc36b');
    fill(ctx, mx - 1, my - ry * 2 - 3, 2, 4, '#3f6a45');
    if (mode === 'snow') fill(ctx, mx - rx + 2, my - ry * 2 - 1, rx * 2 - 4, 2, palette.snow);
  };
  drawMiniPumpkin(-6.7, 3.4, true);
  drawMiniPumpkin(-7.2, 3.6, false);
  drawMiniPumpkin(-9.6, 7.3, false);

  ctx.restore?.();
  return Object.freeze({stones: ENTRY_STONES.length, corners, yard: PUMPKIN_YARD});
}

function drawEntryRail(ctx, a, b, palette, weather) {
  const d = densityOf(ctx);
  if (d > 1) ctx = snapRects(ctx, d);
  line(ctx, [a[0], a[1] + 2], [b[0], b[1] + 2], palette.shadow, 5);
  for (const h of [10, 20]) {
    line(ctx, [a[0], a[1] - h], [b[0], b[1] - h], palette.woodDark, 5);
    line(ctx, [a[0], a[1] - h - 1], [b[0], b[1] - h - 1], palette.woodLight, 2);
  }
  if (weather === 'snow') line(ctx, [a[0], a[1] - 22], [b[0], b[1] - 22], palette.snow, 2);
}

function drawLanternGatepost(ctx, x, y, palette, weather) {
  const d = densityOf(ctx);
  if (d > 1) ctx = snapRects(ctx, d);
  const px = Math.round(x), py = Math.round(y);
  // Ground shadow + sturdy oak post.
  fill(ctx, px - 6, py - 1, 13, 4, palette.shadow);
  fill(ctx, px - 5, py - 38, 10, 39, palette.woodDark);
  fill(ctx, px - 3, py - 36, 6, 35, palette.wood);
  fill(ctx, px - 3, py - 35, 2, 33, palette.woodLight);
  fill(ctx, px - 6, py - 40, 12, 3, palette.cap);
  // Small iron bracket + warm lantern box on top.
  fill(ctx, px - 2, py - 44, 4, 4, palette.iron);
  fill(ctx, px - 5, py - 56, 10, 12, palette.woodDark);
  fill(ctx, px - 3, py - 54, 6, 8, palette.lanternCore);
  fill(ctx, px - 2, py - 53, 3, 6, palette.lantern);
  fill(ctx, px - 6, py - 58, 12, 3, palette.iron);
  fill(ctx, px - 6, py - 45, 12, 2, palette.iron);
  if (weather === 'snow') fill(ctx, px - 5, py - 60, 10, 2, palette.snow);
}

/** Depth-sorted threshold rails and twin lantern gateposts framing the entrance to Vườn Bí Rợ. */
export function pumpkinYardObjects(iso, weatherMode = 'clear') {
  const palette = paletteFor(weatherMode);
  const objects = [];
  for (const rail of GATE_RAILS) {
    const pa = iso(...rail.a), pb = iso(...rail.b);
    objects.push({
      kind: 'pumpkin-rail',
      id: rail.id,
      cellA: rail.a,
      cellB: rail.b,
      xy: [Math.round((pa[0] + pb[0]) / 2), Math.round(Math.max(pa[1], pb[1]))],
      draw: (ctx) => drawEntryRail(ctx, pa, pb, palette, weatherMode),
    });
  }
  for (const post of GATE_POSTS) {
    const [x, y] = iso(post.col, post.row).map(Math.round);
    objects.push({
      kind: 'pumpkin-post',
      id: post.id,
      feet: [post.col, post.row],
      xy: [x, y],
      draw: (ctx) => drawLanternGatepost(ctx, x, y, palette, weatherMode),
    });
  }
  return objects;
}
