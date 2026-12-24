// «Nhà kính số ba»: the five traits, the same rules as the server's functions/games/garden-greenhouse-core.js (HPVNN
// functions/test/garden-greenhouse-rules.test.js compares the two), so a plant droops while the bed is still being laid out.
export const TRAITS = Object.freeze({
 cling: {name: 'Quấn', rule: 'Cần ít nhất 2 cây đứng cạnh'},
 hop: {name: 'Nảy', rule: 'Cần ít nhất 1 ô trống bên cạnh'},
 bite: {name: 'Cắn', rule: 'Không chịu đứng cạnh cây Hiền'},
 wail: {name: 'Kêu', rule: 'Không chịu đứng cạnh cây Kêu khác'},
 shy: {name: 'Hiền', rule: 'Cần đứng cạnh một cây Hiền khác'},
});
export const CELLS = 9;
const NEIGHBOURS = Array.from({length: CELLS}, (_, i) => [i >= 3 && i - 3, i < 6 && i + 3, i % 3 > 0 && i - 1, i % 3 < 2 && i + 1].filter(Number.isInteger));
const CONTENT = {
 cling: near => near.filter(Boolean).length >= 2,
 hop: near => near.includes(null),
 bite: near => !near.includes('shy'),
 wail: near => !near.includes('wail'),
 shy: near => near.includes('shy'),
};
/** `traits`: nine trait keys or null → content or not a cell, null where empty. */
export const happyCells = traits => traits.map((trait, i) => trait && CONTENT[trait](NEIGHBOURS[i].map(n => traits[n])));
/** Traits «Xuất sắc» asks for: three, or all of them while the open crops have fewer. */
export const traitsNeeded = open => Math.min(3, new Set(open).size);
export const isBest = (traits, open) => !happyCells(traits).includes(false) && new Set(traits.filter(Boolean)).size >= traitsNeeded(open);
