// Người cá on her bank rock, Nàng tiên along the north tree line (HPVNN docs/garden/merfolk-fairy-plan.md §3).
// Geometry and motion items only: scene-renderer draws them.
import {MER_FAIRY_CREATURES,MER_FAIRY_SCENERY} from './mer-fairy-art.mjs?v=27.1.11';
import {SHORE_THICKETS} from './pond-woodland.mjs?v=27.1.11';
import {EDGE_LAYOUT} from './garden-growth.mjs?v=27.1.11';

// FARM_MOTION items (build-creature-motion does not list the two): left frames by default, right as the authored view.
// Atlas frames like every creature (single frames are not in the runtime WebP pack; hd-art-all maps the atlas to its
// 2× atlas from build-mer-fairy-hd-atlas). Durations as the other creatures.
const DURATIONS = {growth: [900, 900, 900, 900], idle: [600, 240, 180, 240], action: [320, 180, 240, 220], eat: [300, 420, 340, 820], care: [260, 620, 260, 820], night: [600, 240, 180, 240]};
const LABEL = {merfolk: 'Người cá', fairy: 'Nàng tiên'}, GROWTH = ['Con mới nở', 'Con nhỏ', 'Thiếu niên', 'Trưởng thành'];
function motionView(id, side) {
  const frames = MER_FAIRY_CREATURES[id].atlases[side].frames, clips = {};
  frames.forEach((f, i) => (clips[f.clip] ??= {frames: [], durations: DURATIONS[f.clip], loop: f.clip === 'idle' || f.clip === 'night'}).frames.push(i));
  return {id, kind: 'creature', label: LABEL[id], growth: GROWTH, frames: frames.map(({clip, sha256, ...f}) => f), clips};
}
export function addMerFairyMotion(motion) {
  if (!Array.isArray(motion?.items)) return;
  for (const id of Object.keys(MER_FAIRY_CREATURES)) if (!motion.items.some((i) => i.id === id))
    motion.items.push({...motionView(id, 'left'), rightCreatureMotion: {...motionView(id, 'right'), direction: 'right-authored'}});
}
// Loaded on first draw (scene-renderer deferredFiles): only gardens that have them fetch them.
export const MER_FAIRY_SCENE_FILES = Object.freeze([...Object.values(MER_FAIRY_CREATURES).flatMap((a) => [a.atlases.left.file, a.atlases.right.file]), ...Object.values(MER_FAIRY_SCENERY).map((s) => s.file)]);
addMerFairyMotion((typeof window === 'undefined' ? globalThis : window).FARM_MOTION);

// Pond water-ellipse units (drawPondLife: centre y − 32·footLift, radii 50k × 18k). The rock stands on the front-right
// bank: the night visitor «merperson» sits front-left (−0.88, 1.5), the col-20.5 path meets the middle, the paddies
// and «Góc nghỉ» are west.
export const MERFOLK_ROCK_SPOT = Object.freeze([-0.1, 1.32]);
export const MERFOLK_SWIM_SPOT = Object.freeze([0, -0.45]);
export const KELP_SPOT = Object.freeze([0.04, -0.12]);
export const ROCK_SEAT_LIFT = 26; // rock pivotY 52 − seat 26 (first opaque row at the centre column + 3, preview seat())
export const merfolkInWater = ({night = false, singing = false} = {}) => night || singing;

/** Swim slot at `clock` ms: drifts left and right across the back water, facing the way she swims. */
export function merfolkSwim(clock = 0) {
  const a = clock / 5200;
  return {u: MERFOLK_SWIM_SPOT[0] + 0.28 * Math.sin(a), v: MERFOLK_SWIM_SPOT[1], facing: Math.cos(a) >= 0 ? 'right' : 'default'};
}

/** Hover points [col, row, altitude px]: in front of the thickets behind the pond meadow, else above the north fence;
 *  the six orchard trees too once «Ươm vườn cây» stands. */
export function fairyRoute({pond = false, orchard = false} = {}) {
  const line = pond ? SHORE_THICKETS.slice(0, 5).map(([c, r]) => [c + 0.5, r + 1.3, 44]) : [3, 9, 15, 21, 27].map((c) => [c, -1.2, 40]);
  return orchard ? [...line, ...EDGE_LAYOUT.pits.map(([c, r]) => [c, r + 0.6, 58])] : line;
}

const HOVER = 3200, PER_TILE = 700;
// Screen x grows with col − row, so that sign is her facing.
const facingOf = (p, q) => (q[0] - q[1]) - (p[0] - p[1]) > 0 ? 'right' : 'default';
/** Where she is at `clock` ms: hovers HOVER ms at a point, then flies to the next on an arc. */
export function fairyAt(route, clock = 0) {
  const legs = route.map((p, i) => { const q = route[(i + 1) % route.length]; return {p, q, fly: Math.max(1, Math.hypot(q[0] - p[0], q[1] - p[1]) * PER_TILE)}; });
  const total = legs.reduce((s, l) => s + HOVER + l.fly, 0);
  let t = ((clock % total) + total) % total;
  for (const {p, q, fly} of legs) {
    if (t < HOVER) return {col: p[0], row: p[1], alt: p[2], facing: facingOf(p, q)};
    t -= HOVER;
    if (t < fly) {
      const f = t / fly, e = f * f * (3 - 2 * f), lerp = (i) => p[i] + (q[i] - p[i]) * e;
      return {col: lerp(0), row: lerp(1), alt: lerp(2) + Math.sin(f * Math.PI) * 18, facing: facingOf(p, q)};
    }
    t -= fly;
  }
  const p = route[0];
  return {col: p[0], row: p[1], alt: p[2], facing: 'default'};
}
