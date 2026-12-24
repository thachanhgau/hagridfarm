// Pictures of the greenhouse plants: one strip a crop (build-greenhouse-art.mjs), five 64 × 64 frames, the foot on y = 58.
import {el} from './ui-utils.mjs?v=27.1.23';
import {runtimeImageUrl} from './runtime-image-url.mjs?v=27.1.23';
import {BOOK_ICONS} from './book-art.mjs?v=27.1.23';

export const PLANT_FRAME = Object.freeze({seedling: 0, young: 1, grown: 2, ripe: 3, harvest: 4});
const DRAWN = new Set(['tentacula', 'bulb', 'geranium', 'daffodil', 'toadstool', 'asphodel', 'wormwood']);
/** The strip of a crop, or null while it has not been drawn (then its trait's icon stands in). */
export const plantStrip = id => DRAWN.has(id?.replace(/^gh_/, '')) ? `environment/greenhouse/plants/${id.slice(3)}.png` : null;
/** How far a plant has grown: `age` 0–1 of its hours. */
export const plantStage = age => age >= 1 ? PLANT_FRAME.ripe : Math.max(0, Math.floor(age * 3));
/** One frame as a node, `size` px square. */
export function plantImage({id, trait}, size, frame = PLANT_FRAME.ripe) {
 const file = plantStrip(id);
 return file ? el('span', {class: 'greenhouse-plant', 'aria-hidden': 'true', style: `width:${size}px;height:${size}px;background-image:url("${runtimeImageUrl(`./${file}`)}");background-size:${size * 5}px ${size}px;background-position:${-frame * size}px 0`})
  : el('img', {src: runtimeImageUrl(`./${BOOK_ICONS[trait]}`), alt: '', width: size, height: size, draggable: 'false'});
}
