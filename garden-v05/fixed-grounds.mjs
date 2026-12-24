// The one table of ground under everything the garden itself puts down: cottage, greenhouse, ponds, festival gateways, the week's
// works, visitors (Đại tu Đợt 3, 24/12/2026). Drawing order, placement, festival props and the audits all read it, so a size is
// never written twice. Sizes are whole cells [rows, cols], the smallest that hold what the machine measured on the picture
// (audit-overlaps.mjs, `measured`); overlap.test.mjs fails when a picture outgrows its row here.
// `lift`: cells the ground's centre lies up the screen from the point the thing is placed at (0 = placed by its centre).
export const FIXED_GROUNDS = Object.freeze({
  hut: {size: [4, 4], lift: 0.5},
  herbology_greenhouse: {size: [3, 2]},
  gardener_friend: {size: [1, 1]}, fang: {size: [1, 1]}, owl_post: {size: [1, 1]},
  pond: {size: [3, 2], lift: 1}, // the small decorative one; the dug pond's ground is a balance number (default-decor pondFootprint)
  'pond-thicket': {size: [3, 3], lift: 0.5}, 'pond-nook': {size: [4, 4], lift: 1},
  'hero-yule': {size: [2, 2]}, 'hero-halloween': {size: [1, 4]}, 'hero-herbology': {size: [2, 2]},
  works: {size: [2, 2]}, guest: {size: [2, 2]},
});
export function fixedGround(id, col, row) {
  const {size: [rows, cols], lift = 0} = FIXED_GROUNDS[id] ?? {size: [1, 1]};
  return {c0: col - lift - cols / 2, c1: col - lift + cols / 2, r0: row - lift - rows / 2, r1: row - lift + rows / 2};
}
