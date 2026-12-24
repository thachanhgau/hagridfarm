// How whole the free ground of a sample garden is (Đại tu Đợt 4 «Đất gọn»): node garden-v05/audit-free-land.mjs [--map]
// A free cell is one a 1×1 piece may stand on (evaluateDecorSpot) off the paths. The six largest free rectangles, taken one
// after the other, are the usable ground; what is left over is crumbs. Gate: garden-maps.test.mjs.
import {pathToFileURL} from 'node:url';
import {fullState} from './audit-overlaps.mjs';
import {evaluateDecorSpot} from './garden-spatial-registry.mjs';
import {GARDEN_STAGES, gardenStage, stageContains} from './garden-growth.mjs';
import {GARDEN_PATHS} from './garden-landscape.mjs';
import {lPaths, sceneOnMap} from './garden-maps.mjs';

/** The garden of `level` with every field, pen, gift and statue of that level where it first stands, and nothing bought. The land
 * counted is the fenced field, without the lake shore or the forest strip. */
export function freeLand(mapId, level) {
  const kept = globalThis.FARM_SCENE, map = {...sceneOnMap(kept, mapId), layoutMap: mapId};
  globalThis.FARM_SCENE = map;
  try {
    const state = fullState(level, mapId === 'classic' ? null : mapId), stage = gardenStage(state, map), field = GARDEN_STAGES.filter(s => s.level <= level).at(-1);
    const paths = (mapId === 'l' ? lPaths(field.bottom) : GARDEN_PATHS).flatMap(p => p.slice(1).map((b, i) => [p[i], b]));
    const onPath = (c, r) => paths.some(([a, b]) => c >= Math.min(a[0], b[0]) - 0.5 && c <= Math.max(a[0], b[0]) + 0.5 && r >= Math.min(a[1], b[1]) - 0.5 && r <= Math.max(a[1], b[1]) + 0.5);
    const rows = [];
    let land = 0;
    for (let r = -1; r <= field.bottom; r++) {
      const row = [];
      for (let c = -5; c <= field.right; c++) {
        const inside = stageContains(field, c, r);
        if (inside) land++;
        row.push(inside ? (onPath(c, r) ? 'p' : evaluateDecorSpot(c, r, {map, stage, state, decorations: {}, itemId: 'audit', footprint: [1, 1]}).ok ? '.' : '#') : ' ');
      }
      rows.push(row);
    }
    const free = rows.flat().filter(v => v === '.').length, blocks = [];
    for (let n = 1; n <= 6; n++) {
      let best = null;
      const h = rows.map(row => row.map(() => 0));
      rows.forEach((row, r) => row.forEach((v, c) => { h[r][c] = v === '.' ? (r ? h[r - 1][c] : 0) + 1 : 0; }));
      rows.forEach((row, r) => row.forEach((_, c) => {
        for (let low = h[r][c], w = 1; low > 0; w++, low = Math.min(low, h[r][c - w + 1] ?? 0)) if (!best || w * low > best.area) best = {area: w * low, w, h: low, c: c - w + 1, r: r - low + 1};
      }));
      if (!best) break;
      for (let r = best.r; r < best.r + best.h; r++) for (let c = best.c; c < best.c + best.w; c++) rows[r][c] = String(n);
      blocks.push({w: best.w, h: best.h, col: best.c - 5, row: best.r - 1});
    }
    const whole = blocks.reduce((s, b) => s + b.w * b.h, 0);
    return {land, free, blocks, crumbs: 1 - whole / free, rows};
  } finally { globalThis.FARM_SCENE = kept; }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) for (const level of [48, 110, 330]) for (const id of ['classic', 'l']) {
  const {land, free, blocks, crumbs, rows} = freeLand(id, level);
  console.log(`${id} cấp ${level}: đất ${land}, trống ${free}, vụn ${Math.round(crumbs * 100)}%, sáu khoảng ${blocks.map(b => `${b.w}×${b.h}`).join(' ')}`);
  if (process.argv.includes('--map') && id === 'l') console.log(rows.map((r, i) => String(i - 1).padStart(3) + ' ' + r.join('')).join('\n'));
}
