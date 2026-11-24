// 2× atlases for Người cá / Nàng tiên, laid out as their native atlases (atlasRect × 2), so the scene draws one file per
// side like every creature (single frames are not in the runtime WebP pack). hd-art-all maps native atlas → this file.
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {MER_FAIRY_CREATURES} from './mer-fairy-art.mjs';
const root = path.dirname(fileURLToPath(import.meta.url)), require = createRequire(import.meta.url);
const sharp = require(process.env.SHARP_MODULE || '/Users/thachanh/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
export const hdAtlasFile = (species, side) => `decor-assets/hd-mer-fairy/${species}/${side}-atlas.png`;
if (process.argv[1] === fileURLToPath(import.meta.url)) for (const [species, art] of Object.entries(MER_FAIRY_CREATURES)) for (const side of ['left', 'right']) {
  const rects = art.atlases[side].frames.map((f) => f.atlasRect);
  const width = Math.max(...rects.map((r) => r.x + r.w)) * 2, height = Math.max(...rects.map((r) => r.y + r.h)) * 2;
  const composite = art.hd[side].map((f, i) => ({input: path.join(root, f.file), left: rects[i].x * 2, top: rects[i].y * 2}));
  await sharp({create: {width, height, channels: 4, background: {r: 0, g: 0, b: 0, alpha: 0}}}).composite(composite).png({compressionLevel: 9}).toFile(path.join(root, hdAtlasFile(species, side)));
  console.log(hdAtlasFile(species, side), width, height);
}
