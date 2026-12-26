// Pictures of the greenhouse plants: one strip a crop (build-greenhouse-art.mjs), five 64 × 64 frames, the foot on y = 58.
import {el} from './ui-utils.mjs?v=27.1.31';
import {runtimeImageUrl} from './runtime-image-url.mjs?v=27.1.31';

export const PLANT_FRAME = Object.freeze({seedling: 0, young: 1, grown: 2, ripe: 3, harvest: 4});
export const plantStrip = id => `environment/greenhouse/plants/${id.slice(3)}.png`; // gh_tentacula → tentacula
/** How far a plant has grown: `age` 0–1 of its hours. */
export const plantStage = age => age >= 1 ? PLANT_FRAME.ripe : Math.max(0, Math.floor(age * 3));
/** One frame as a node, `size` px square. */
export const plantImage = ({id}, size, frame = PLANT_FRAME.ripe) => el('span', {class: 'greenhouse-plant', 'aria-hidden': 'true',
 style: `width:${size}px;height:${size}px;background-image:url("${runtimeImageUrl(`./${plantStrip(id)}`)}");background-size:${size * 5}px ${size}px;background-position:${-frame * size}px 0`});
