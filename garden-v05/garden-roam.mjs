// «Thả rông 1 giờ» on the map (plan 24/12/2026 §12.3, owner: hop with the art there is, no new frames). A creature let out hops
// along the garden's paths; when the hour is over it waits on the path nearest its pen; past the Vietnamese midnight it hides
// until a tap brings it home. Where it stands comes from the clock alone, so a reload changes nothing.
const VN = 7 * 3_600_000, DAY = 86_400_000, STEP_MS = 560;
const SPEED = 0.55 / 1000; // tiles a millisecond
const vnDay = ms => Math.floor((ms + VN) / DAY);

/** 'walk' until the hour is over, then 'wait', from the next Vietnamese day 'hide'; null when it is home. */
export const roamPhase = (until, now) => (!Number.isFinite(until) ? null : now < until ? 'walk' : vnDay(now) > vnDay(until) ? 'hide' : 'wait');

const lengthOf = path => path.slice(1).reduce((sum, [c, r], i) => sum + Math.hypot(c - path[i][0], r - path[i][1]), 0);

/** The paths long enough for a walk, each cut where it leaves the opened land. */
export function walkable(paths, {right = Infinity, bottom = Infinity} = {}) {
 const inside = ([c, r]) => c <= right && r <= bottom;
 return paths.map(path => {
  const out = [];
  for (const [i, point] of path.entries()) {
   if (inside(point)) { out.push(point); continue; }
   if (i && inside(path[i - 1])) out.push([Math.min(point[0], right), Math.min(point[1], bottom)]); // every path runs along an axis
   break;
  }
  return out;
 }).filter(path => lengthOf(path) >= 8);
}

/** The point `at` tiles along `path`, and which way it runs there. */
function along(path, at) {
 for (let i = 1; i < path.length; i++) {
  const [a, b] = [path[i - 1], path[i]], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (at <= len || i === path.length - 1) { const k = len ? Math.min(1, at / len) : 0; return {col: a[0] + (b[0] - a[0]) * k, row: a[1] + (b[1] - a[1]) * k, dc: b[0] - a[0], dr: b[1] - a[1]}; }
  at -= len;
 }
 return {col: path[0][0], row: path[0][1], dc: 0, dr: 0};
}

/** The spot on any path nearest to `home` [col, row]. */
export function gateOf(paths, [col, row]) {
 let best = null;
 for (const path of paths) for (let i = 1; i < path.length; i++) {
  const [a, b] = [path[i - 1], path[i]], dc = b[0] - a[0], dr = b[1] - a[1], len = dc * dc + dr * dr;
  const k = len ? Math.max(0, Math.min(1, ((col - a[0]) * dc + (row - a[1]) * dr) / len)) : 0, at = [a[0] + dc * k, a[1] + dr * k], far = Math.hypot(at[0] - col, at[1] - row);
  if (!best || far < best.far) best = {far, col: at[0], row: at[1]};
 }
 return best && {col: best.col, row: best.row};
}

/** {col, row, hop, right} of a creature out for its walk: there and back on one path, two hops a second. `still` = reduced motion. */
export function roamSpot({paths, home, until, now, index = 0, still = false}) {
 const phase = roamPhase(until, now);
 if (!phase || !paths.length) return null;
 if (phase !== 'walk' || still) return {...gateOf(paths, home), hop: 0, right: false};
 const path = paths[index % paths.length], length = lengthOf(path), t = now * SPEED + index * 7.3, turn = t % (2 * length), back = turn > length;
 const p = along(path, back ? 2 * length - turn : turn), screen = (p.dc - p.dr) * (back ? -1 : 1);
 return {col: p.col, row: p.row, hop: -Math.round(Math.abs(Math.sin(now / STEP_MS * Math.PI)) * 6), right: screen > 0};
}
