// «Nhà kính số ba» (plan 24/12/2026 §3; server functions/games/garden-greenhouse-core.js): a room of its own, opened from the
// greenhouse on the map. One canvas shows the whole room or one bed close up; under it the seed tray or the bed's state.
// Reads snapshot.greenhouse, sends {action:'greenhouse', op, …}. Loaded on the first tap.
import {closeOnBackdrop, duration, el, num} from './ui-utils.mjs?v=27.1.18';
import {iconButton, pixelIcon} from './pixel-icons.mjs?v=27.1.18';
import {runtimeImageUrl} from './runtime-image-url.mjs?v=27.1.18';
import {BOOK_ICONS, GREENHOUSE_ROOMS} from './book-art.mjs?v=27.1.18';
import {CELLS, TRAITS, happyCells, isBest, traitsNeeded} from './greenhouse-rules.mjs?v=27.1.18';

const BEDS = 6, HOUR = 3_600_000;
const low = text => text[0].toLowerCase() + text.slice(1);
// The room picture (hinh-e/README.md): cell (c, r) of the 13 × 9 floor, and where each 3 × 3 bed starts.
export const cellAt = (c, r) => [448 + (c - r) * 32, 180 + (c + r + 1) * 16];
export const bedStart = bed => [1 + 4 * (bed % 3), 1 + 4 * Math.floor(bed / 3)];
const cellOf = (bed, i) => { const [c, r] = bedStart(bed); return cellAt(c + i % 3, r + Math.floor(i / 3)); };
const ROOM = Object.freeze({x: 146, y: 95, w: 732, h: 450});
/** The part of the room the canvas shows: everything, or one bed with room for its plants. */
export const windowOf = bed => { if (bed === null) return ROOM; const [x, y] = cellOf(bed, 4); return {x: x - 128, y: y - 100, w: 256, h: 164}; };
/** Room pixel → {bed, cell} or null. */
export function hitRoom(x, y) {
 const a = (x - 448) / 32, b = (y - 180) / 16, c = Math.floor((a + b) / 2), r = Math.floor((b - a) / 2);
 for (let bed = 0; bed < BEDS; bed++) { const [c0, r0] = bedStart(bed); if (c >= c0 && c < c0 + 3 && r >= r0 && r < r0 + 3) return {bed, cell: (r - r0) * 3 + c - c0}; }
 return null;
}

/** Seeds a layout still needs: {crop: missing}. */
export function missingSeeds(plan, seeds) {
 const need = {};
 for (const id of plan) if (id) need[id] = (need[id] || 0) + 1;
 return Object.fromEntries(Object.entries(need).map(([id, n]) => [id, n - (seeds[id] || 0)]).filter(([, n]) => n > 0));
}
/** One line about a layout: what is still wrong, or that it is «Xuất sắc». `crops` = view.crops. */
export function planState(plan, crops) {
 const byId = new Map(crops.map(crop => [crop.id, crop])), traits = plan.map(id => byId.get(id)?.trait ?? null), open = crops.map(crop => crop.trait);
 if (!traits.some(Boolean)) return {best: false, happy: happyCells(traits), text: 'Chọn hạt rồi chạm vào ô đất'};
 const happy = happyCells(traits), sad = happy.indexOf(false), short = traitsNeeded(open) - new Set(traits.filter(Boolean)).size;
 return {best: isBest(traits, open), happy, text: sad >= 0 ? `${byId.get(plan[sad]).label}: ${low(TRAITS[traits[sad]].rule)}` : short > 0 ? `Thêm ${short} tính nết nữa để đạt Xuất sắc` : 'Xuất sắc'};
}
const ripeAt = (bed, now) => Boolean(bed) && bed.readyAt <= now;
/** Something to pick now. */
export const greenhouseReady = (view, now) => Boolean(view?.beds?.some(bed => ripeAt(bed, now)));

export const doorLetter = Object.freeze({greeting: 'Con thân mến!', mode: 'gift', letter: {signature: 'Hagrid', paragraphs: [
 'Con có thấy cánh cửa đề số ba ở cuối dãy nhà kính không? Giáo sư Sprout khóa nó kỹ lắm, vì cây trong đó đứa thì biết cắn, đứa thì biết quấn.',
 'Khi nào con lên cấp 500, bà sẽ tự tay đưa chìa khóa cho con.']}});
export const keyLetter = Object.freeze({greeting: 'Chào con,', mode: 'gift', letter: {signature: 'Giáo sư Sprout', paragraphs: [
 'Đây là chìa khóa nhà kính số ba. Cây trong này mỗi đứa một tính nết, nên con phải lựa chỗ cho từng đứa đứng. Đứa nào cụp lá là nó chưa chịu chỗ đó.',
 'Cô xới sẵn cho con luống đầu tiên rồi. Xếp chưa khéo thì con vẫn thu đủ cây, chỉ là chưa được điểm Xuất sắc.']}});

export const GREENHOUSE_GUIDE = Object.freeze([
 ['Khi nào có', 'Nhà kính số ba mở ở cấp 500. Luống thứ hai mở ở cấp 550, luống thứ ba ở cấp 650.'],
 ['Gieo và gặt', 'Mỗi luống có 9 ô, gieo một lần cả luống và gặt một lần cả luống. Cây lớn trong 12 hoặc 24 giờ. Không cần tưới, cây chín đứng chờ con chứ không héo.'],
 ...Object.values(TRAITS).map(({name, rule}) => [`Cây ${name}`, `${rule}.`]),
 ['Đứng cạnh', 'Là ô ở trên, dưới, bên trái hoặc bên phải, trong cùng một luống.'],
 ['Xuất sắc', 'Mọi cây trong luống đều chịu chỗ và luống có từ 3 tính nết. Lúc con mới mở được cây của 2 tính nết thì chỉ cần 2. Hạng được chấm lúc gieo.'],
 ['Mẫu cây', 'Gặt luống Xuất sắc thì được thêm 1 mẫu của mỗi loài trong luống. Mẫu dán vào Sổ mẫu.'],
 ['Cây đã gặt', 'Cây nằm trong kho của nhà kính, để giao cho Sổ Việc Rừng Cấm. Không bán, không tặng và không đổi được.'],
 ['Điểm kinh nghiệm', 'Mỗi ngày nhà kính cho nhiều nhất 21.500 điểm kinh nghiệm. Quá số đó con vẫn gặt đủ cây.'],
]);

/** receipt.greenhouse as a toast. */
export function greenhouseReceiptText(r, view) {
 const label = id => view?.crops?.find(crop => crop.id === id)?.label || id;
 if (r?.op === 'openBed') return `Đã mở luống ${r.bed + 1}.`;
 if (r?.op === 'sow') return r.best ? 'Đã gieo. Luống này đạt hạng Xuất sắc.' : 'Đã gieo cả luống.';
 if (r?.op === 'harvest') return `Đã gặt ${num(Object.values(r.items || {}).reduce((a, b) => a + b, 0))} cây, +${num(r.xp)} điểm kinh nghiệm${r.fresh?.length ? `, ${r.fresh.length} mẫu mới` : ''}.`;
 if (r?.op === 'buySeeds') return `Đã mua ${r.qty} hạt ${label(r.crop)}.`;
 return '';
}

const images = new Map();
function picture(file, done) {
 let image = images.get(file);
 if (!image) { image = new Image(); images.set(file, image); image.src = runtimeImageUrl(`./${file}`); }
 if (!image.complete) image.addEventListener('load', done, {once: true});
 return image.complete && image.naturalWidth ? image : null;
}
const traitImage = (trait, size) => el('img', {src: runtimeImageUrl(`./${BOOK_ICONS[trait]}`), alt: '', width: size, height: size, draggable: 'false'});

/** opts: {view() → snapshot.greenhouse, now(), night(), spendable(), send(command) → Promise<{ok, receipt}>, letter(options), memory: {get(key), set(key, value)}}. */
export function openGreenhouse(opts, tab = 'beds') {
 let bed = null, crop = null, plan = Array(CELLS).fill(null), busy = false;
 const canvas = el('canvas', {class: 'greenhouse-room', role: 'img', 'aria-label': 'Nhà kính số ba'}), panel = el('div', {class: 'greenhouse-panel'}), body = el('div', {class: 'greenhouse-body'});
 const cropOf = id => opts.view()?.crops?.find(row => row.id === id);
 const lastKey = i => `greenhouse-bed-${i}`;

 function paint() {
  const view = opts.view(), now = opts.now(), win = windowOf(bed), g = canvas.getContext('2d');
  canvas.width = win.w; canvas.height = win.h; g.imageSmoothingEnabled = false; g.translate(-win.x, -win.y);
  const room = picture(GREENHOUSE_ROOMS[opts.night() ? 'night' : 'day'], paint);
  if (room) g.drawImage(room, 0, 0);
  const diamond = (x, y, k, fill, stroke) => { g.beginPath(); g.moveTo(x, y - 16 * k); g.lineTo(x + 32 * k, y); g.lineTo(x, y + 16 * k); g.lineTo(x - 32 * k, y); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = bed === null ? 3 : 1.5; g.stroke(); } };
  const beds = view?.beds || [], open = beds.length;
  for (let i = 0; i < BEDS; i++) {
   const centre = cellOf(i, 4), row = beds[i];
   if (i >= open) { diamond(...centre, 3, '#231F2E99', bed === null && i === view?.nextBed?.bed ? '#F5D69A' : null); continue; }
   if (bed === null && ripeAt(row, now)) diamond(...centre, 3, null, '#F5D69A');
   const planning = i === bed && !row, ids = planning ? plan : row ? row.cells.map(cell => cell?.crop ?? null) : Array(CELLS).fill(null);
   const happy = planning ? planState(plan, view.crops).happy : row?.cells.map(cell => cell?.happy ?? null) || [];
   ids.forEach((id, n) => {
    const [x, y] = cellOf(i, n);
    if (!id) { if (planning) diamond(x, y, 0.92, null, crop ? '#F5D69A88' : '#F5D69A44'); return; }
    const trait = cropOf(id)?.trait, art = trait && picture(BOOK_ICONS[trait], paint); if (!art) return;
    const age = planning ? 1 : Math.min(1, (now - row.at) / Math.max(HOUR, row.cells[n].readyAt - row.at)), k = age >= 1 ? 1 : age > 1 / 3 ? 0.75 : 0.5;
    g.save(); g.translate(x, y + 6); if (happy[n] === false) { g.globalAlpha = 0.75; g.rotate(0.35); g.scale(1, 0.72); } // a plant that dislikes its place droops
    g.scale(k, k); g.drawImage(art, -32, -52); g.restore();
   });
  }
 }

 async function send(command) {
  if (busy) return null; busy = true;
  try { return await opts.send(command); } finally { busy = false; if (dialog.open) render(); }
 }
 const back = () => iconButton('arrow', 'Xem cả nhà kính', () => { bed = null; render(); }, {text: 'Cả nhà kính', class: 'greenhouse-back'});
 const go = i => { bed = i; plan = Array(CELLS).fill(null); crop = opts.view().crops.find(row => opts.view().seeds[row.id])?.id || opts.view().crops[0]?.id || null; render(); };

 function roomPanel(view) {
  if (!view.beds) return [el('div', {class: 'works-cell greenhouse-line'}, [el('strong', {text: `Mở ở cấp ${view.opensAt}`}), iconButton('letter', 'Đọc thư bác Hagrid', () => opts.letter(doorLetter), {text: 'Thư'})])];
  if (!view.beds.length) return [el('div', {class: 'works-cell greenhouse-line'}, [el('strong', {text: 'Giáo sư Sprout đợi con ở cửa'}), iconButton('letter', 'Đọc thư giáo sư Sprout', () => opts.letter(keyLetter), {text: 'Thư'})]),
   iconButton('lock', 'Nhận chìa khóa nhà kính', () => send({op: 'openBed', bed: 0}), {text: 'Nhận chìa khóa', class: 'primary'})];
  const now = opts.now(), ripe = view.beds.map((row, i) => ripeAt(row, now) ? i : -1).filter(i => i >= 0), next = view.nextBed;
  return [
   ripe.length ? iconButton('harvest', `Gặt ${ripe.length} luống`, async () => { for (const i of ripe) if (!(await send({op: 'harvest', bed: i}))?.ok) break; }, {text: ripe.length > 1 ? `Gặt ${ripe.length} luống` : 'Gặt', class: 'primary'}) : null,
   el('ul', {class: 'works-list greenhouse-beds'}, view.beds.map((row, i) => el('li', {}, [el('button', {type: 'button', class: 'works-cell greenhouse-line', onclick: () => go(i)}, [
    el('strong', {text: `Luống ${i + 1}`}), el('small', {text: !row ? 'Đang trống' : ripeAt(row, now) ? 'Gặt được rồi' : `Còn ${duration(row.readyAt - now)}`}), row ? el('b', {class: row.best ? 'is-best' : '', text: row.best ? 'Xuất sắc' : 'Xoàng'}) : null])]))),
   next ? nextBedCell(next) : null,
  ];
 }
 function nextBedCell(next) {
  const level = opts.level(), poor = opts.spendable() < next.cost;
  return el('div', {class: 'works-cell greenhouse-line'}, [el('strong', {text: `Luống ${next.bed + 1}`}), level < next.level ? el('small', {text: `Mở ở cấp ${next.level}`})
   : iconButton('lock', `Mở luống ${next.bed + 1}, ${num(next.cost)} Galleons`, poor ? null : () => send({op: 'openBed', bed: next.bed}), {text: poor ? `Thiếu G, cần ${num(next.cost)} G` : `Mở, ${num(next.cost)} G`, disabled: poor})]);
 }
 function bedPanel(view) {
  const row = view.beds[bed], now = opts.now();
  if (row) return [el('div', {class: 'works-cell greenhouse-line'}, [el('strong', {text: `Luống ${bed + 1}`}), el('small', {text: ripeAt(row, now) ? 'Gặt được rồi' : `Còn ${duration(row.readyAt - now)}`}), el('b', {class: row.best ? 'is-best' : '', text: row.best ? 'Xuất sắc' : 'Xoàng'})]),
   ripeAt(row, now) ? iconButton('harvest', `Gặt luống ${bed + 1}`, () => send({op: 'harvest', bed}), {text: 'Gặt', class: 'primary'}) : null, back()];
  const state = planState(plan, view.crops), missing = missingSeeds(plan, view.seeds), short = Object.values(missing).reduce((a, b) => a + b, 0), cost = short * view.seedCost, poor = opts.spendable() < cost;
  const last = opts.memory.get(lastKey(bed)), laid = plan.some(Boolean), reuse = !laid && Array.isArray(last) && last.length === CELLS && last.every(id => id === null || cropOf(id)) ? last : null;
  const buy = async () => { for (const [id, qty] of Object.entries(missing)) if (!(await send({op: 'buySeeds', crop: id, qty}))?.ok) break; };
  const sow = async () => { const cells = [...plan], at = bed, res = await send({op: 'sow', bed: at, cells}); if (res?.ok) { opts.memory.set(lastKey(at), cells); plan = Array(CELLS).fill(null); render(); } };
  return [
   el('div', {class: `works-cell greenhouse-line${state.best ? ' is-ready' : ''}`, role: 'status'}, [el('span', {text: !laid && cropOf(crop) ? `Cây ${TRAITS[cropOf(crop).trait].name}, lớn trong ${cropOf(crop).hours} giờ. ${TRAITS[cropOf(crop).trait].rule}` : state.text})]),
   el('div', {class: 'greenhouse-tray', role: 'radiogroup', 'aria-label': 'Hạt giống'}, view.crops.map(row => el('button', {type: 'button', role: 'radio', class: 'week-food greenhouse-seed', 'aria-checked': String(crop === row.id), 'aria-label': `${row.label}, cây ${TRAITS[row.trait].name}, ${row.hours} giờ, còn ${view.seeds[row.id] || 0} hạt`, onclick: () => { crop = row.id; render(); }},
    [traitImage(row.trait, 40), el('strong', {text: row.label}), el('small', {text: `${num(view.seeds[row.id] || 0)} hạt`})]))),
   el('div', {class: 'greenhouse-acts'}, [back(),
    laid ? iconButton('close', 'Xóa hết cây đang đặt', () => { plan = Array(CELLS).fill(null); render(); }, {text: 'Xếp lại'}) : reuse ? iconButton('sow', 'Xếp như vụ trước', () => { plan = [...reuse]; render(); }, {text: 'Như vụ trước'}) : null,
    short ? iconButton('seed', `Mua ${short} hạt, ${num(cost)} Galleons`, poor ? null : buy, {text: poor ? `Thiếu G, cần ${num(cost)} G` : `Mua ${short} hạt, ${num(cost)} G`, class: 'primary', disabled: poor})
     : laid ? iconButton('sow', 'Gieo cả luống', sow, {text: 'Gieo', class: 'primary'}) : null]),
  ];
 }
 const album = view => el('ul', {class: 'works-list'}, [...(view.crops || []).map(row => el('li', {class: 'works-cell greenhouse-sample'}, [traitImage(row.trait, 48),
   el('div', {class: 'book-task-copy'}, [el('strong', {text: row.label}), el('small', {text: `${TRAITS[row.trait].name}: ${low(TRAITS[row.trait].rule)}`})]),
   el('div', {class: 'greenhouse-counts'}, [el('span', {text: `Mẫu ${num(view.album[row.id] || 0)}`}), el('span', {text: `Trong kho ${num(view.stock[row.id] || 0)}`})])])),
  ...(view.nextCrop ? [el('li', {class: 'works-cell greenhouse-sample is-locked'}, [pixelIcon('lock', 2), el('div', {class: 'book-task-copy'}, [el('strong', {text: view.nextCrop.label}), el('small', {text: `Mở ở cấp ${view.nextCrop.level}`})])])] : [])]);
 const guide = () => el('div', {class: 'soil-guide-table', role: 'table', style: '--cols:2'}, GREENHOUSE_GUIDE.map(cells => el('div', {class: 'soil-guide-row', role: 'row'}, cells.map(text => el('span', {role: 'cell', text})))));

 function render() {
  const view = opts.view(); if (!view) return dialog.close();
  if (bed !== null && !(bed < (view.beds?.length ?? 0))) bed = null;
  for (const b of seg.children) { b.hidden = b.dataset.tab === 'album' && !view.beds?.length; b.setAttribute('aria-selected', String(b.dataset.tab === tab)); }
  if (tab === 'beds') { panel.replaceChildren(...(bed === null ? roomPanel(view) : bedPanel(view)).filter(Boolean)); body.replaceChildren(canvas, panel); paint(); }
  else body.replaceChildren(tab === 'album' ? album(view) : guide());
 }
 canvas.addEventListener('click', e => {
  const view = opts.view(), box = canvas.getBoundingClientRect(), win = windowOf(bed), hit = hitRoom(win.x + (e.clientX - box.left) / box.width * win.w, win.y + (e.clientY - box.top) / box.height * win.h);
  if (!hit || !view?.beds) return;
  if (bed === null) { if (hit.bed < view.beds.length) go(hit.bed); return; }
  if (hit.bed !== bed || view.beds[bed] || !crop) return;
  plan[hit.cell] = plan[hit.cell] === crop ? null : crop; render();
 });
 const seg = el('div', {class: 'soil-guide-seg', role: 'tablist', 'aria-label': 'Nhà kính số ba'}, [['beds', 'Luống'], ['album', 'Sổ mẫu'], ['guide', 'Hướng dẫn']].map(([id, text]) => el('button', {type: 'button', role: 'tab', 'data-tab': id, text, onclick: () => { tab = id; render(); }})));
 const dialog = el('dialog', {class: 'owl-letter soil-guide pumpkin-guide greenhouse-dialog is-wide', 'aria-labelledby': 'greenhouseTitle'}, [
  el('div', {class: 'popover-heading'}, [el('h2', {id: 'greenhouseTitle', text: 'Nhà kính số ba'}), iconButton('close', 'Đóng', () => dialog.close(), {class: 'gp-close'})]), seg, body]);
 (document.getElementById('gameShell') || document.body).append(dialog);
 closeOnBackdrop(dialog);
 const clock = setInterval(() => { if (tab === 'beds' && !busy && !plan.some(Boolean)) render(); }, 30_000);
 dialog.addEventListener('close', () => { clearInterval(clock); dialog.remove(); });
 dialog.showModal(); render();
 const view = opts.view();
 if (view?.beds && !view.beds.length && !opts.memory.get('greenhouse-letter')) { opts.memory.set('greenhouse-letter', true); opts.letter(keyLetter); }
 return {close: () => dialog.close(), render, state: () => ({bed, crop, plan: [...plan], tab})};
}
