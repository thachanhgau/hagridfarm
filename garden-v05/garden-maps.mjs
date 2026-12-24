// The one table of where the garden's fields, pens, paths and festival props stand (Đại tu Đợt 4 «Đất gọn», 24/12/2026).
// `classic` is the garden every old save has; `l` is «Chữ L», the layout the owner chose on 24/12/2026
// (docs/plans/2026-12-24-hagrid-dai-tu/bo-cuc). A save names its map in `layout.map`; a save without it is classic, so
// nobody's garden moves until they press «Bày gọn». No imports: the server keeps the same file (functions/games).
// Fields are 3×3 cells from their first cell [col, row]; pens are 5×3 from their north-west ground corner.
const row3 = (col, row) => [[col, row], [col + 3, row], [col + 6, row]];
const deepFreeze = value => { if (value && typeof value === 'object') { Object.values(value).forEach(deepFreeze); Object.freeze(value); } return value; };

export const GARDEN_MAPS = deepFreeze({
  classic: {
    plots: [[2, 3], [9, 3], [15, 3], [22, 3], [2, 10], [9, 10], [15, 10], [22, 10], [2, 16], [9, 16], [15, 16], [22, 16], [10, 29], [19, 29], [5, 29], [24, 29], [0, 29], [29, 29]],
    pens: [[27.5, 0.5], [27.5, 4.5], [27.5, 8.5], [27.5, 12.5], [27.5, 16.5], [27.5, 20.5]],
    extensionPens: [[27.5, 24.5], [21.5, 20.5], [21.5, 24.5]],
    pondOpenings: [[6.5, 8.5], [19.5, 21.5]],
    hearth: [16, 1.3], feast: [12, 0.4], snowman: [19, 1],
    future: null,
  },
  l: {
    // Six beds of three fields, two free cells between beds, all against the north fence.
    plots: [...row3(8, 1), ...row3(19, 1), ...row3(8, 6), ...row3(19, 6), ...row3(8, 11), ...row3(19, 11)],
    pens: [[28.5, 0.5], [28.5, 4.5], [28.5, 8.5], [28.5, 12.5], [28.5, 16.5], [28.5, 20.5]],
    extensionPens: [[28.5, 24.5], [28.5, 28.5], [21.5, 14.5]],
    pondOpenings: [[6, 8], [16.5, 18.5]],
    // Beside the cottage, off the beds and off the 6-cell lawn in front of them.
    hearth: [6, 1], feast: [6, 3], snowman: [4, 2],
    future: {c0: 21.5, c1: 26.5, r0: 18.5, r1: 21.5}, // kept free for a building still to come
  },
});

export const mapIdOf = layout => (Object.hasOwn(GARDEN_MAPS, layout?.map ?? '') ? layout.map : 'classic');
/** The table of the garden on screen (scene.layoutMap, set by the renderer from the save's layout). */
export const activeMap = (scene = globalThis.FARM_SCENE) => GARDEN_MAPS[mapIdOf({map: scene?.layoutMap})];

/** «Chữ L» paths: cottage → front of the beds → lane between beds and pens → south gate. Until the land reaches past
 * row 14 (level 24) the front path runs on row 6, so a small garden has a path too. */
export function lPaths(bottom = 33.5) {
  return bottom < 14.5 ? [[[0, 6], [28, 6]], [[28, 2], [28, 6]]] : [[[0, 5], [0, 14], [28, 14]], [[28, 2], [28, 33], [16, 33]]];
}
export const L_POND_PATHS = deepFreeze([[[7, 0], [7, -5.5]], [[17.5, 14], [17.5, -3.5]]]);
export const L_EDGE_PATH = deepFreeze([[28, 16], [44.5, 16]]);

export const plotGround = ([col, row]) => ({c0: col - 0.5, c1: col + 2.5, r0: row - 0.5, r1: row + 2.5});
export const penGround = ([col, row]) => ({c0: col, c1: col + 5, r0: row, r1: row + 3});
