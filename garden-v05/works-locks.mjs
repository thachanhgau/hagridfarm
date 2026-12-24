// «Công trình chung» coordinate locks (docs/grid-fit-guideline.md §4.1, 22/11/2026). Each master cell is 512 × 512 on a
// 1024 × 1024 sheet. A cell holds the native canvas at a fixed scale K, with the footprint centre on the canvas pivot,
// so the importer cuts a fixed rectangle and divides by K. It never crops to the ink or fits it inside a box.
// Projection: column (32,16), row (-32,16), height (0,-1) native px (garden-grid ISO_TILE). Boxes are in tiles from the
// footprint centre (c, r) and native px of height (h).
// No plinth (owner 22/11: a hard square base under every piece looks stiff): objects stand on the grass, and their own
// solid blocks carry the axes. `measure` marks ground blocks whose front base edges are long enough to measure on the
// exported raster ('L' = the +r face edge, 'R' = the +c face edge; tolerance 1 native px). Posts, rails and gates are
// too thin for that and are checked against the axis overlay instead.
import {ISO_TILE} from './garden-grid.mjs';

export const CELL = 512;
export const PART = Object.freeze({k: 3, tiles: 2, w: 160, h: 144, pivotX: 80, pivotY: 112, centre: [256, 380]});
export const DECOR = Object.freeze({k: 4, tiles: 1, w: 64, h: 96, pivotX: 32, pivotY: 80, centre: [256, 380]});
/** A thing lying in the garden for the «Săn tìm» weeks (garden-week-ui.mjs hiddenArt). */
export const HIDDEN = Object.freeze({k: 4, tiles: 1, w: 64, h: 64, pivotX: 32, pivotY: 52, centre: [256, 380]});
const post = (c, r, half, h1, h0 = 0) => ({box: [c - half, c + half, r - half, r + half, h0, h1]});

// [label, spec, boxes]; a box is [c0, c1, r0, r1, h0, h1]. «free» marks shapes the artist may round over the block.
export const LOCKS = Object.freeze({
 hut: [
  ['Giàn giáo gỗ', PART, [...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => post(a * 0.6, b * 0.6, 0.06, 72)),
   {box: [-0.66, 0.66, -0.66, 0.66, 32, 36]}, {box: [-0.66, 0.66, -0.66, 0.66, 66, 70]}]],
  ['Chồng ván lợp mái', PART, [{box: [-0.7, 0.7, -0.55, -0.35, 0, 8]}, {box: [-0.7, 0.7, 0.35, 0.55, 0, 8], measure: 'L'},
   {box: [-0.62, 0.15, -0.6, 0.6, 8, 28]}, {box: [0.22, 0.7, -0.5, 0.5, 8, 30], free: true}]],
  ['Lò nướng ngoài trời', PART, [{box: [-0.6, 0.6, -0.6, 0.6, 0, 20], measure: 'LR'}, {box: [-0.5, 0.5, -0.5, 0.5, 20, 54], free: true},
   {box: [-0.46, -0.24, -0.46, -0.24, 54, 76]}]],
  ['Mô hình chòi bác Hagrid', DECOR, [{box: [-0.3, 0.3, -0.3, 0.3, 0, 22], free: true}, {box: [-0.34, 0.34, -0.34, 0.34, 22, 42], free: true}]],
 ],
 buckbeak: [
  ['Bàn tiệc dài', PART, [{box: [-0.66, -0.56, -0.3, 0.3, 0, 24]}, {box: [0.56, 0.66, -0.3, 0.3, 0, 24], measure: 'R'}, {box: [-0.8, 0.8, -0.36, 0.36, 24, 28]}]],
  ['Cổng hoa', PART, [post(0, -0.66, 0.1, 80), post(0, 0.66, 0.1, 80), {box: [-0.13, 0.13, -0.82, 0.82, 80, 88]}]],
  ['Bánh bí ngô khổng lồ', PART, [{box: [-0.75, 0.75, -0.75, 0.75, 0, 4], free: true}, {box: [-0.6, 0.6, -0.6, 0.6, 4, 20], free: true}]],
  ['Tượng Buckbeak nhỏ', DECOR, [{box: [-0.26, 0.26, -0.26, 0.26, 0, 6], free: true}, {box: [-0.22, 0.22, -0.14, 0.14, 6, 54], free: true}]],
 ],
 owl: [
  ['Cột gỗ cho cú đậu', PART, [post(-0.4, 0.35, 0.07, 84), {box: [-0.8, -0.02, 0.29, 0.41, 78, 84]},
   post(0.35, -0.4, 0.07, 60), {box: [0.29, 0.41, -0.8, -0.02, 54, 60]}]],
  ['Ổ rơm', PART, [{box: [-0.55, 0.55, -0.55, 0.55, 0, 24], measure: 'LR'}, {box: [-0.62, 0.62, -0.62, 0.62, 24, 48], free: true}]],
  ['Mái chuồng cú', PART, [post(0, 0, 0.08, 52), {box: [-0.42, 0.42, -0.36, 0.36, 52, 82]}, {box: [-0.48, 0.48, -0.44, 0.44, 82, 96], free: true}]],
  ['Chuồng cú nhỏ', DECOR, [post(0, 0, 0.06, 38), {box: [-0.24, 0.24, -0.2, 0.2, 38, 58]}, {box: [-0.28, 0.28, -0.25, 0.25, 58, 66], free: true}]],
 ],
 fence: [
  ['Đống cọc rào', PART, [{box: [-0.72, 0.5, -0.55, 0.25, 0, 26], free: true}, {box: [0.3, 0.7, 0.35, 0.7, 0, 9], free: true}]],
  ['Cổng gỗ mới', PART, [post(0, -0.73, 0.13, 74), post(0, 0.73, 0.13, 74), {box: [-0.04, 0.04, -0.6, 0.6, 6, 58]}]],
  ['Đèn lồng treo rào', PART, [post(-0.75, 0, 0.1, 80), post(0.75, 0, 0.1, 80),
   {box: [-0.86, 0.86, -0.06, 0.06, 70, 78]}, {box: [-0.86, 0.86, -0.05, 0.05, 22, 28]}]],
  ['Đèn lồng bác Hagrid', DECOR, [post(0, 0, 0.07, 64), {box: [-0.07, 0.36, -0.05, 0.05, 56, 61]}, {box: [0.2, 0.36, -0.08, 0.08, 32, 52], free: true}]],
 ],
});

// «Tuần lễ của bác Hagrid» (plan 24/12/2026 §11): the two themed projects (three parts each) and the eight weekly pieces.
export const WEEK_LOCKS = Object.freeze({
 tet: [
  ['Hoa chưng trước chòi', PART, [{box: [-0.7, -0.1, -0.3, 0.3, 0, 22], free: true}, {box: [-0.78, -0.02, -0.38, 0.38, 22, 74], free: true},
   {box: [0.2, 0.68, -0.22, 0.28, 0, 16], free: true}, {box: [0.14, 0.74, -0.28, 0.34, 16, 42], free: true}]],
  ['Nồi bánh luộc qua đêm', PART, [{box: [-0.5, 0.36, -0.5, 0.5, 0, 14], free: true}, {box: [-0.54, 0.4, -0.54, 0.54, 14, 60], free: true},
   {box: [0.52, 0.8, -0.6, 0.6, 0, 16], measure: 'R'}]],
  ['Mâm cỗ dài hết sân', PART, [{box: [-0.3, 0.3, -0.66, -0.56, 0, 24]}, {box: [-0.3, 0.3, 0.56, 0.66, 0, 24], measure: 'L'}, {box: [-0.36, 0.36, -0.8, 0.8, 24, 28]},
   {box: [-0.32, 0.32, -0.74, 0.74, 28, 44], free: true}]],
  ['Chậu mai trước chòi', DECOR, [{box: [-0.24, 0.24, -0.24, 0.24, 0, 18], free: true}, {box: [-0.4, 0.4, -0.4, 0.4, 18, 66], free: true}]],
 ],
 appeal: [
  ['Chồng sách luật', PART, [{box: [-0.7, 0, -0.5, 0.3, 0, 14], measure: 'L'}, {box: [-0.66, -0.04, -0.46, 0.26, 14, 28]}, {box: [-0.62, -0.02, -0.48, 0.22, 28, 40]},
   {box: [0.2, 0.72, -0.1, 0.56, 0, 12], measure: 'LR'}, {box: [0.24, 0.68, -0.06, 0.5, 12, 24]}]],
  ['Cuộn giấy ghi chứng cứ', PART, [{box: [-0.52, 0.52, -0.42, 0.42, 0, 22], measure: 'LR'}, {box: [-0.46, 0.46, -0.36, 0.36, 22, 62], free: true}]],
  ['Bài cãi trước Ủy ban', PART, [{box: [-0.34, 0.34, -0.34, 0.34, 0, 8], measure: 'LR'}, {box: [-0.14, 0.14, -0.14, 0.14, 8, 46]}, {box: [-0.44, 0.44, -0.34, 0.34, 46, 66], free: true}]],
  ['Bàn hồ sơ của Buckbeak', DECOR, [{box: [-0.4, -0.32, -0.22, 0.22, 0, 20]}, {box: [0.32, 0.4, -0.22, 0.22, 0, 20]}, {box: [-0.43, 0.43, -0.27, 0.27, 20, 24]},
   {box: [-0.38, 0.38, -0.22, 0.22, 24, 46], free: true}]],
 ],
 kitchen: [
  ['Rổ dâu làm bánh', PART, [{box: [-0.62, 0.62, -0.45, 0.45, 0, 22], measure: 'LR'}, {box: [-0.58, 0.58, -0.41, 0.41, 22, 44], free: true}]],
  ['Vạc cháo buổi sáng', PART, [{box: [-0.56, 0.56, -0.56, 0.56, 0, 12], measure: 'LR'}, {box: [-0.46, 0.46, -0.46, 0.46, 12, 62], free: true}]],
  ['Bàn bí và rau', PART, [{box: [-0.7, -0.6, -0.32, 0.32, 0, 24]}, {box: [0.6, 0.7, -0.32, 0.32, 0, 24], measure: 'R'}, {box: [-0.78, 0.78, -0.38, 0.38, 24, 28]},
   {box: [-0.7, 0.7, -0.32, 0.32, 28, 54], free: true}]],
  ['Bàn trà của gia tinh', DECOR, [{box: [-0.3, 0.3, -0.3, 0.3, 0, 18], measure: 'LR'}, {box: [-0.34, 0.34, -0.34, 0.34, 18, 22]}, {box: [-0.26, 0.26, -0.26, 0.26, 22, 44], free: true}]],
 ],
 pieces1: [
  ['Thùng nhu trùng', DECOR, [{box: [-0.36, 0.36, -0.36, 0.36, 0, 20], measure: 'LR'}, {box: [-0.34, 0.34, -0.34, 0.34, 20, 36], free: true}]],
  ['Ụ đất của Đào mỏ', DECOR, [{box: [-0.42, 0.42, -0.42, 0.42, 0, 16], free: true}, {box: [-0.18, 0.18, -0.18, 0.18, 16, 42], free: true}]],
  ['Giá mũ bịt tai', DECOR, [post(-0.36, -0.12, 0.05, 58), post(0.36, -0.12, 0.05, 58), {box: [-0.41, 0.41, -0.16, -0.08, 52, 58]}, {box: [-0.36, 0.36, -0.15, -0.09, 26, 30]},
   {box: [-0.16, 0.18, 0.1, 0.42, 0, 32], free: true}]],
  ['Thùng thiệp Tình nhân', DECOR, [post(0, 0, 0.07, 26), {box: [-0.28, 0.28, -0.2, 0.2, 26, 52]}, {box: [-0.34, 0.34, -0.26, 0.26, 52, 66], free: true}]],
 ],
 pieces2: [
  ['Hộp ngủ đông của Quái Tôm', DECOR, [{box: [-0.42, 0.42, -0.3, 0.3, 0, 18], measure: 'LR'}, {box: [-0.4, 0.4, -0.28, 0.28, 18, 34], free: true}]],
  ['Gốc cây Que Xạo', DECOR, [{box: [-0.32, 0.32, -0.32, 0.32, 0, 28], free: true}, {box: [-0.24, 0.24, -0.24, 0.24, 28, 62], free: true}]],
 ],
 // Weeks 10–26 (docs/codex-briefs/week-04.md), one 1 × 1 piece per week in calendar order, then the two hidden things.
 w10: [
  ['Chiếc ủng của ma lùm', DECOR, [{box: [-0.14, 0.4, -0.2, 0.2, 0, 14], free: true}, {box: [-0.24, 0.16, -0.2, 0.2, 14, 40], free: true}, {box: [-0.2, 0.12, -0.16, 0.16, 40, 62], free: true}]],
  ['Ổ rơm của kỳ lân con', DECOR, [{box: [-0.44, 0.44, -0.44, 0.44, 0, 14], free: true}, {box: [-0.32, 0.32, -0.32, 0.32, 14, 44], free: true}]],
  ['Chậu Bắp Cải Tàu có xích', DECOR, [{box: [-0.28, 0.28, -0.28, 0.28, 0, 24], free: true}, {box: [-0.38, 0.38, -0.38, 0.38, 24, 60], free: true}]],
  ['Bàn thi Thảo Dược', DECOR, [{box: [-0.42, -0.34, -0.26, 0.26, 0, 18]}, {box: [0.34, 0.42, -0.26, 0.26, 0, 18], measure: 'R'}, {box: [-0.46, 0.46, -0.31, 0.31, 18, 22]},
   {box: [-0.4, 0.4, -0.25, 0.25, 22, 50], free: true}]],
 ],
 w14: [
  ['Đống lửa xem sao', DECOR, [{box: [-0.38, 0.38, -0.38, 0.38, 0, 10], free: true}, {box: [-0.22, 0.22, -0.22, 0.22, 10, 36], free: true}, {box: [-0.18, 0.18, -0.18, 0.18, 40, 68], free: true}]],
  ['Gốc thông Grawp nhổ', DECOR, [{box: [-0.44, 0.44, -0.3, 0.3, 0, 26], free: true}, {box: [-0.16, 0.36, -0.2, 0.2, 26, 54], free: true}]],
  ['Vạc Phúc Lạc Dược', DECOR, [{box: [-0.36, 0.36, -0.36, 0.36, 0, 38], free: true}, {box: [-0.26, 0.26, -0.26, 0.26, 38, 58], free: true}]],
  ['Chồng báo Kẻ Lý Sự', DECOR, [{box: [-0.38, 0.38, -0.3, 0.3, 0, 12], measure: 'LR'}, {box: [-0.35, 0.35, -0.28, 0.28, 12, 22]}, {box: [-0.37, 0.37, -0.27, 0.27, 22, 30]},
   {box: [-0.24, 0.24, -0.18, 0.18, 30, 50], free: true}]],
 ],
 w18: [
  ['Khúc giậu có đèn', DECOR, [{box: [-0.46, 0.46, -0.16, 0.16, 0, 54], free: true}, {box: [0.02, 0.26, 0.16, 0.38, 20, 46], free: true}]],
  ['Lồng sắt nhốt Quái Thư', DECOR, [{box: [-0.38, 0.38, -0.34, 0.34, 0, 6], measure: 'LR'}, {box: [-0.3, 0.3, -0.26, 0.26, 6, 40], free: true}, {box: [-0.38, 0.38, -0.34, 0.34, 44, 49]}]],
  ['Bồn tắm quả trứng vàng', DECOR, [{box: [-0.42, 0.42, -0.42, 0.42, 0, 22], free: true}, {box: [-0.3, 0.3, -0.3, 0.3, 22, 50], free: true}]],
  ['Bàn trà bánh đá', DECOR, [{box: [-0.24, 0.24, -0.4, -0.32, 0, 18]}, {box: [-0.24, 0.24, 0.32, 0.4, 0, 18], measure: 'L'}, {box: [-0.3, 0.3, -0.45, 0.45, 18, 22]},
   {box: [-0.24, 0.24, -0.4, 0.4, 22, 46], free: true}]],
 ],
 w22: [
  ['Gốc Bẫy-Lèo', DECOR, [{box: [-0.4, 0.24, -0.4, 0.24, 0, 30], free: true}, {box: [-0.34, 0.18, -0.34, 0.18, 30, 60], free: true}, {box: [0.16, 0.44, 0.16, 0.44, 0, 9], free: true}]],
  ['Cổng hoa đám cưới', DECOR, [post(-0.38, 0, 0.05, 44), post(0.38, 0, 0.05, 44), {box: [-0.45, 0.45, -0.07, 0.07, 44, 50]}, {box: [-0.2, 0.2, -0.12, 0.12, 50, 66], free: true}]],
  ['Khay tro của Fawkes', DECOR, [{box: [-0.36, 0.36, -0.36, 0.36, 0, 8], measure: 'LR'}, post(0, -0.28, 0.04, 58, 8), {box: [-0.26, 0.26, -0.32, -0.24, 54, 59]}, {box: [-0.22, 0.22, -0.12, 0.28, 8, 30], free: true}]],
  ['Lều cổ động viên Quidditch', DECOR, [{box: [-0.4, 0.4, -0.38, 0.38, 0, 20], free: true}, {box: [-0.34, 0.34, -0.32, 0.32, 20, 48], free: true}, {box: [-0.04, 0.24, -0.04, 0.04, 48, 70], free: true}]],
 ],
 w26: [
  ['Bàn ăn ngoài vườn Hang Sóc', DECOR, [{box: [-0.42, -0.34, -0.22, 0.22, 0, 18]}, {box: [0.34, 0.42, -0.22, 0.22, 0, 18], measure: 'R'}, {box: [-0.47, 0.47, -0.28, 0.28, 18, 22]},
   {box: [-0.4, 0.4, -0.2, 0.2, 22, 48], free: true}]],
  ['Tờ Kẻ Lý Sự cuộn lại', HIDDEN, [{box: [-0.42, 0.42, -0.14, 0.14, 0, 16], free: true}]],
  ['Quái Thư đang bò', HIDDEN, [{box: [-0.36, 0.36, -0.26, 0.26, 0, 20], free: true}]],
 ],
 // «Cỏ sau mưa» and the duty gnome's weeds (docs/codex-briefs/grass.md): two shapes of one tuft.
 grass: [
  ['Bụi cỏ, dáng một', HIDDEN, [{box: [-0.3, 0.3, -0.2, 0.2, 0, 18], free: true}]],
  ['Bụi cỏ, dáng hai', HIDDEN, [{box: [-0.34, 0.34, -0.2, 0.2, 0, 13], free: true}]],
 ],
});

/** Master-pixel point of (c, r) tiles from the footprint centre and h native px up, in a cell at (left, top). */
export function project(spec, [left, top], c, r, h) {
 const {k, centre: [cx, cy]} = spec, hx = ISO_TILE.width / 2, hy = ISO_TILE.height / 2;
 return [left + cx + (c - r) * hx * k, top + cy + (c + r) * hy * k - h * k];
}
/** The native canvas inside the cell, in master px: what the importer cuts. */
export const canvasRect = spec => ({left: spec.centre[0] - spec.pivotX * spec.k, top: spec.centre[1] - spec.pivotY * spec.k, width: spec.w * spec.k, height: spec.h * spec.k});
/** Native front base edges to measure: [{side, a, b}] with a left of b, from the boxes marked `measure`. */
export function measuredEdges(spec, boxes) {
 const p = (c, r) => [spec.pivotX + (c - r) * ISO_TILE.width / 2, spec.pivotY + (c + r) * ISO_TILE.height / 2], out = [];
 for (const {box: [c0, c1, r0, r1], measure = ''} of boxes) {
  if (measure.includes('L')) out.push({side: 'L', a: p(c0, r1), b: p(c1, r1)});
  if (measure.includes('R')) out.push({side: 'R', a: p(c1, r1), b: p(c1, r0)});
 }
 return out;
}

// Visible faces of a box (viewer looks from +c/+r): top, the +r face (left, mid tone), the +c face (right, dark tone).
export function boxFaces(spec, cell, [c0, c1, r0, r1, h0, h1]) {
 const P = (c, r, h) => project(spec, cell, c, r, h);
 return [
  {tone: 'top', pts: [P(c0, r0, h1), P(c1, r0, h1), P(c1, r1, h1), P(c0, r1, h1)]},
  {tone: 'left', pts: [P(c0, r1, h0), P(c1, r1, h0), P(c1, r1, h1), P(c0, r1, h1)]},
  {tone: 'right', pts: [P(c1, r0, h0), P(c1, r1, h0), P(c1, r1, h1), P(c1, r0, h1)]},
 ];
}
