// «Nhà kính số ba»: the five traits, the same rules as the server's functions/games/garden-greenhouse-core.js (HPVNN
// functions/test/garden-greenhouse-rules.test.js compares the two), so a plant droops while the bed is still being laid out.
export const TRAITS = Object.freeze({
 cling: {name: 'Quấn', rule: 'Cần 2 cây kế bên'},
 hop: {name: 'Nảy', rule: 'Cần 1 ô trống kế bên'},
 bite: {name: 'Cắn', rule: 'Tránh cây Hiền'},
 wail: {name: 'Kêu', rule: 'Tránh cây Kêu khác'},
 shy: {name: 'Hiền', rule: 'Cần 1 cây Hiền kế bên'},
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

const low = text => text[0].toLowerCase() + text.slice(1);
/** One line about a layout: what is still wrong, or that it is «Xuất sắc». `crops` = view.crops. */
export function planState(plan, crops) {
 const byId = new Map(crops.map(crop => [crop.id, crop])), traits = plan.map(id => byId.get(id)?.trait ?? null), open = crops.map(crop => crop.trait);
 if (!traits.some(Boolean)) return {best: false, happy: happyCells(traits), text: 'Chọn hạt rồi chạm vào ô đất'};
 const happy = happyCells(traits), sad = happy.indexOf(false), short = traitsNeeded(open) - new Set(traits.filter(Boolean)).size;
 return {best: isBest(traits, open), happy, text: sad >= 0 ? `${byId.get(plan[sad]).label}: ${low(TRAITS[traits[sad]].rule)}` : short > 0 ? `Thêm ${short} tính nết nữa` : 'Xuất sắc'};
}
