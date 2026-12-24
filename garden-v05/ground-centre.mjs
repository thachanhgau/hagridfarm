// Centre of the ground a sprite stands on, read from its pixels (docs/grid-fit-guideline.md §6). Build time only.
// On a 2:1 grid the front edges of a base run along y + x/2 = const (right) and y − x/2 = const (left). The outline
// touches both; the middle of each touching stretch is the middle of that side, for a square, a strip or a round base.
// `slack` px off an edge still count as touching: posts of a gate or a fence are drawn a few px off the exact line.
export const edgeSlack = ([cols, rows]) => cols === rows ? 3 : 3 + 3 * Math.max(cols, rows);

/** `alpha(x, y)` 0–255 on a `w`×`h` canvas, `k` canvas pixels per world pixel → [x, y] in world pixels, or null when empty. */
export function groundCentre(alpha, w, h, footprint = [1, 1], k = 1) {
  const outline = [], slack = edgeSlack(footprint);
  for (let x = 0; x < w; x++) for (let y = h - 1; y >= 0; y--) if (alpha(x, y) > 128) {outline.push([(x + 0.5) / k, (y + 1) / k]); break;}
  if (!outline.length) return null;
  const along = sign => ([x, y]) => y + sign * x / 2, reach = sign => Math.max(...outline.map(along(sign)));
  const left = reach(-1), right = reach(1), corner = right - left; // x of the front corner, where both edges meet
  const middle = (sign, edge) => {
    const xs = outline.filter(p => along(sign)(p) >= edge - slack && sign * (p[0] - corner) >= -1).map(p => p[0]);
    return xs.length ? (Math.min(...xs) + Math.max(...xs)) / 2 : corner;
  };
  const u = left + middle(-1, left), v = right - middle(1, right);
  return [u - v, (u + v) / 2];
}
