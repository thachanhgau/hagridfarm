// Renders the «Công trình chung» coordinate-lock sheets (works-locks.mjs) for Codex: one 1024 × 1024 sheet per project,
// 2 × 2 cells, flat magenta, the solid block-ins at their exact master pixels (docs/codex-briefs/works-02.md).
import fs from 'node:fs/promises';
import {createRequire} from 'node:module';
import {CELL, LOCKS, WEEK_LOCKS, boxFaces} from './works-locks.mjs';

const sharp = createRequire(import.meta.url)(process.env.SHARP_MODULE || '/Users/thachanh/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
const TONE = {top: '#D6D8BF', left: '#A6B1AE', right: '#687486'}, FREE = {top: '#E7D9C0', left: '#CDBFA6', right: '#A89C86'};
const poly = (pts, fill, dashed) => `<polygon points="${pts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}" fill="${fill}" stroke="#231F2E" stroke-width="2"${dashed ? ' stroke-dasharray="8 6"' : ''} stroke-linejoin="round"/>`;
const WEEK = process.argv[2] === 'week', SHEETS = WEEK ? WEEK_LOCKS : LOCKS; // `node build-works-locks.mjs week`: «Tuần lễ của bác Hagrid»
for (const [project, cells] of Object.entries(SHEETS)) {
 const shapes = [];
 cells.forEach(([, spec, boxes], i) => {
  const cell = [(i % 2) * CELL, Math.floor(i / 2) * CELL];
  // Far boxes first (smaller c + r), lower before higher.
  for (const b of [...boxes].sort((a, z) => (a.box[0] + a.box[1] + a.box[2] + a.box[3]) - (z.box[0] + z.box[1] + z.box[2] + z.box[3]) || a.box[4] - z.box[4]))
   for (const f of boxFaces(spec, cell, b.box)) shapes.push(poly(f.pts, (b.free ? FREE : TONE)[f.tone], b.free));
 });
 const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${CELL * 2}" height="${CELL * 2}"><rect width="100%" height="100%" fill="#FF00FF"/>${shapes.join('')}</svg>`;
 await fs.writeFile(new URL(`../docs/codex-briefs/${project === 'grass' ? 'grass' : !WEEK ? 'works-02' : /^w\d/.test(project) ? 'week-04' : 'week-01'}-lock-${project}.png`, import.meta.url), await sharp(Buffer.from(svg)).png().toBuffer());
}
console.log('Wrote', Object.keys(SHEETS).length, 'lock sheets');
