// The one table of where the garden's fields, pens, paths and festival props stand (Đại tu Đợt 4 «Đất gọn», 24/12/2026).
// `classic` is the garden every old save has; `l` is «Chữ L», the layout the owner chose on 24/12/2026
// (docs/plans/2026-12-24-hagrid-dai-tu/bo-cuc). A save names its map in `layout.map`; a save without it is classic, so
// nobody's garden moves until they press «Bày gọn». No imports: the server keeps the same file (functions/games).
// Fields are 3×3 cells from their first cell [col, row]; pens are 5×3 from their north-west ground corner.
const row3 = (col, row) => [[col, row], [col + 3, row], [col + 6, row]];
const deepFreeze = value => { if (value && typeof value === 'object') { Object.values(value).forEach(deepFreeze); Object.freeze(value); } return value; };

// The order members meet them; `keepsake:<id>` and `decoration-<level>` are the saved ids.
export const KEEPSAKE_ORDER = Object.freeze(['puffskein', 'bowtruckle', 'niffler', 'mooncalf', 'kneazle', 'diricawl', 'fwooper', 'hippogriff', 'thestral', 'unicorn', 'three-headed-dog', 'dragon', 'crup', 'grindylow', 'knarl', 'merfolk', 'salamander', 'kappa', 'fairy', 'porlock']);
/** «Chữ L»: where the 29 level gifts, the 20 statues and the small pond stand until the member moves them, each on land its own
 * level has opened. Gifts are 2 cells wide and 1 deep (decoration-35 is 1×1), given by `[col, row]` as a placed piece. */
function lHomes() {
  const at = {'scene:pond': [15.5, 19],
    'decoration-3': [3, 2.5], 'decoration-19': [5, 2.5], 'decoration-15': [3, 4.5], 'decoration-11': [5, 4.5], 'decoration-7': [7, 4.5], 'decoration-23': [-4, 5.5], // by the cottage
    'decoration-27': [3, 11.5], 'decoration-30': [7, 11.5], 'decoration-31': [3, 13.5], 'decoration-35': [6, 13], 'decoration-39': [-1, 10.5], 'decoration-43': [-1, 12.5]}; // south end of the lawn
  [46, 47, 51, 55, 59, 63, 67, 71].forEach((n, i) => { at[`decoration-${n}`] = [3 * i, 15.5]; }); // a border along the front path
  [75, 80, 81, 83, 87, 91, 95, 98, 99].forEach((n, i) => { at[`decoration-${n}`] = [6 + 3 * (i % 3), 17.5 + 2 * Math.floor(i / 3)]; });
  KEEPSAKE_ORDER.forEach((id, i) => { at[`keepsake:${id}`] = [2 * (i % 3) - 2, 17 + 2 * Math.floor(i / 3)]; }); // the statue court by the west fence
  return at;
}
/** A statue's «Chữ L» spot at this chapter of the garden: before its court is on opened land it waits on the lawn, then in the gaps of the border. */
export function lKeepsakeAt(species, stageLevel = 110) {
  const i = KEEPSAKE_ORDER.indexOf(species);
  if (stageLevel >= 100 || (stageLevel >= 72 && i < 9)) return GARDEN_MAPS.l.homes[`keepsake:${species}`];
  return stageLevel < 24 ? [2 + 2 * i, 8] : [1 + 3 * (i < 8 ? i : i - 9), 15];
}

export const GARDEN_MAPS = deepFreeze({
  classic: {
    plots: [[2, 3], [9, 3], [15, 3], [22, 3], [2, 10], [9, 10], [15, 10], [22, 10], [2, 16], [9, 16], [15, 16], [22, 16], [10, 29], [19, 29], [5, 29], [24, 29], [0, 29], [29, 29]],
    pens: [[27.5, 0.5], [27.5, 4.5], [27.5, 8.5], [27.5, 12.5], [27.5, 16.5], [27.5, 20.5]],
    extensionPens: [[27.5, 24.5], [21.5, 20.5], [21.5, 24.5]],
    pondOpenings: [[6.5, 8.5], [19.5, 21.5]],
    hearth: [16, 1.3], feast: [12, 0.4], snowman: [19, 1],
    future: null, homes: {}, // classic homes stay where they were: default-decor.mjs, server garden-spatial-zones.json
  },
  l: {
    // Six beds of three fields, two free cells between beds, all against the north fence.
    plots: [...row3(8, 1), ...row3(19, 1), ...row3(8, 6), ...row3(19, 6), ...row3(8, 11), ...row3(19, 11)],
    pens: [[28.5, 0.5], [28.5, 4.5], [28.5, 8.5], [28.5, 12.5], [28.5, 16.5], [28.5, 20.5]],
    extensionPens: [[28.5, 24.5], [28.5, 28.5], [21.5, 14.5]],
    pondOpenings: [[6, 8], [16.5, 18.5]],
    // Between the greenhouse and the first bed, off the lawn beside the cottage.
    hearth: [6, 1], feast: [7, 3], snowman: [4, 0],
    future: {c0: 21.5, c1: 26.5, r0: 18.5, r1: 21.5}, // kept free for a building still to come
    homes: lHomes(),
    // Who stands where: gia tinh and the visitors keep to the lawn between the cottage and the first bed.
    stand: {
      elves: {
        dobby: {stops: [[2.5, 7.5, 'idle', 2600], [4, 7.5, 'water', 3200], [5.5, 7.5, 'sweep', 3600], [4, 7.5, 'carry', 0]], sleep: [2.5, 7.5]},
        winky: {stops: [[6.8, 5.2, 'idle', 2400], [6.8, 6.8, 'water', 3200, true], [6.8, 6, 'carry', 0]], sleep: [6.8, 5.2]},
        'kitchen-a': {stops: [[2.5, 5.2, 'sweep', 3600], [4, 5.2, 'idle', 2200], [4, 6, 'carry', 0], [2.5, 6, 'walk-1', 0]], sleep: [2.5, 5.2]},
        'kitchen-b': {stops: [[5.5, 5.2, 'idle', 2400], [5.5, 6.3, 'water', 3000], [5.5, 5.8, 'sweep', 3200]], sleep: [5.5, 5.2]},
      },
      friends: [-5, 8], // added to every stop of garden-friends.mjs
      works: [[18, 18], [18, 21], [15, 21]], heroes: [[10.5, 24.5], [19.5, 24.5], [4.5, 8.5]],
      drifts: [[2.5, 10], [4.5, 10], [6.5, 10]], santa: [5.5, 8.8],
    },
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

/** Which bed of three (1–6) a «Chữ L» field lies in. */
export const bedOf = plot => Math.floor(GARDEN_MAPS.l.plots.findIndex(([c, r]) => c === plot.col && r === plot.row) / 3) + 1;

export const plotGround = ([col, row]) => ({c0: col - 0.5, c1: col + 2.5, r0: row - 0.5, r1: row + 2.5});
export const penGround = ([col, row]) => ({c0: col, c1: col + 5, r0: row, r1: row + 3});
const onMap = new WeakMap();
/** The authored scene with its fields, pens and small pond where map `id` has them (a classic garden is the scene itself). Pure, kept per scene. */
export function sceneOnMap(scene, id) {
  if (!scene || id === 'classic' || !Object.hasOwn(GARDEN_MAPS, id)) return scene;
  const kept = onMap.get(scene) ?? new Map(), M = GARDEN_MAPS[id];
  if (!kept.has(id)) kept.set(id, {...scene,
    plots: (scene.plots ?? []).map((plot, i) => movedTo(plot, M.plots[i])),
    pens: (scene.pens ?? []).map(pen => movedTo(pen, penSpot(M, pen.id))),
    objects: (scene.objects ?? []).map(o => movedTo(o, M.homes['scene:' + o.id])),
  });
  onMap.set(scene, kept);
  return kept.get(id);
}
const penSpot = (M, id) => (String(id).startsWith('pen_ext_') ? M.extensionPens[id.slice(8) - 1] : M.pens[id.slice(4) - 1]);
function movedTo(o, to) {
  if (!to) return o;
  const dc = to[0] - o.col, dr = to[1] - o.row, go = ([c, r]) => [c + dc, r + dr];
  return {...o, col: to[0], row: to[1], ...(o.spots && {spots: o.spots.map(go)}),
    ...(o.positions && {positions: Object.fromEntries(Object.entries(o.positions).map(([k, at]) => [k, Array.isArray(at) ? go(at) : at]))})};
}
