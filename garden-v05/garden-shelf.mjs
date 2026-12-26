// Mở rộng 2 phần D «Kệ kỷ vật» (HPVN docs/garden/expansion-2-plan.md §5, server functions/games/garden-shelf-core.js,
// fence #77). The server gives the 2×1 shelf once at level 50 and owns the six slots (snapshot.shelf): each slot is
// something the garden already has — the Sổ cá tank, the Tượng ma lùm, a pumpkin cup, the «Bí rợ bự chảng» Floo
// frame, a species' «Ấn kỷ vật» tier. The game only draws them and sends {action:'shelf', slots}. Visiting shows the
// host's shelf (visit.shelf, no choices), read only.
import {el,closeOnBackdrop} from './ui-utils.mjs?v=27.1.30';
import {iconButton} from './pixel-icons.mjs?v=27.1.30';
import {DB} from './balance-data.mjs?v=27.1.30';
import {EVENT_PRODUCTS} from './special-products.mjs?v=27.1.30';
import {KEEPSAKE_ART} from './complete-object-art.mjs?v=27.1.30';
import {STORY_ART} from './story-keepsake-art.mjs?v=27.1.30';
import {BOOK_ART} from './book-art.mjs?v=27.1.30';
import {runtimeImageUrl} from './runtime-image-url.mjs?v=27.1.30';

export const SHELF_ID = 'ev_keepsake_shelf', SLOTS = 6;
export const FRAME_ICON = {file: 'decor-assets/native/shelf-frame-bi-ro.png', width: 28, height: 28, pivotX: 14, pivotY: 26, bounds: {x: 1, y: 1, w: 26, h: 26}};
// The six cubbies on the default (left-facing) art: [dx, dy] from the sprite pivot to the floor centre of each cubby,
// top row first; `box` is the room an item has (px, native). The right view is the art flopped, so dx turns over.
// Measured on ev_keepsake_shelf.png (128×96, pivot 64,88): cubbies about 22 px wide, 11 px high; the face rises a
// little to the right.
// CUBBIES are measured from this point of the shelf picture, not from its pivot (the pivot follows the measured base centre).
export const SHELF_FOOT = Object.freeze([64, 88]);
export const CUBBIES = Object.freeze([[-20, -22], [4, -22], [28, -23], [-20, -9], [4, -10], [28, -10]]);
export const CUBBY_BOX = Object.freeze({w: 18, h: 12});
export const SHELF_FILES = Object.freeze(['decor-assets/native/ev_keepsake_shelf.png', 'decor-assets/native/ev_keepsake_shelf_right.png', FRAME_ICON.file]);

const decorRow = id => EVENT_PRODUCTS.find(p => p.id === id);
const animal = species => DB.animals.find(a => a.id === species);
const TIER_NAMES = ['', 'bậc 1', 'bậc 2', 'bậc 3'];

/** The player's name for one slot {id, kind, species?, tier?}. */
export function slotLabel(slot) {
 if (!slot) return 'Ô trống';
 if (slot.kind === 'frame') return 'Khung Floo «Bí rợ bự chảng»';
 if (slot.kind === 'story' || slot.kind === 'book') return slot.label || slot.id;
 if (slot.kind === 'seal') return `Ấn kỷ vật ${animal(slot.species)?.label || slot.species} ${TIER_NAMES[slot.tier] || ''}`.trim();
 return decorRow(slot.id)?.label || slot.id;
}

/** The art of one slot: a decoration's own sprite (`decorAsset(id)`), the species' keepsake, or the frame badge. */
export function slotArt(slot, decorAsset = () => null) {
 if (!slot) return null;
 if (slot.kind === 'frame') return FRAME_ICON;
 if (slot.kind === 'seal') return KEEPSAKE_ART[slot.species] || null;
 if (slot.kind === 'story') return STORY_ART[slot.chapter] || null;
 if (slot.kind === 'book') return BOOK_ART[slot.book] || null;
 return decorAsset(slot.id);
}

/** Where each slot's item stands on a shelf drawn at pivot (x, y): [{slot, x, y, scale, art}]. */
export function slotPlaces(view, x, y, facing = 'default', decorAsset) {
 const flip = facing === 'right' ? -1 : 1;
 return (view?.slots || []).slice(0, SLOTS).map((slot, i) => {
  if (!slot) return null;
  const art = slotArt(slot, decorAsset), b = art?.bounds || {w: art?.width || 1, h: art?.height || 1};
  const scale = Math.min(1, CUBBY_BOX.w / b.w, CUBBY_BOX.h / b.h);
  return {slot, art, scale, x: Math.round(x + flip * CUBBIES[i][0]), y: Math.round(y + CUBBIES[i][1])};
 }).filter(Boolean);
}

// Code drawing while the art loads (or if it is missing): a plank box with six dark cubbies, and a token per item.
export function drawShelfFallback(context, x, y, facing = 'default') {
 const f = facing === 'right' ? -1 : 1;
 context.save();
 context.translate(x, y);
 context.scale(f, 1);
 context.fillStyle = '#735044';
 context.fillRect(-36, -40, 76, 36);
 context.fillStyle = '#A57554';
 context.fillRect(-38, -44, 80, 5);
 context.fillStyle = '#231F2E';
 for (const [dx, dy] of CUBBIES) context.fillRect(dx - 10, dy - 11, 20, 11);
 context.fillStyle = '#4A3C2C';
 context.fillRect(-34, -4, 6, 4);
 context.fillRect(32, -4, 6, 4);
 context.restore();
}

const TOKEN = {decor: '#B49A66', frame: '#ED8A45', seal: '#70A8B6', story: '#C75B4B', book: '#C75B4B'};
export function drawSlotFallback(context, place) {
 context.save();
 context.fillStyle = TOKEN[place.slot.kind] || '#B49A66';
 context.beginPath();
 context.arc(place.x, place.y - 5, 4, 0, Math.PI * 2);
 context.fill();
 context.restore();
}

/** Tier pips under a keepsake: one gold dot per tier. */
export function drawTierPips(context, place) {
 if (place.slot.kind !== 'seal') return;
 context.save();
 context.fillStyle = '#F5D69A';
 for (let i = 0; i < place.slot.tier; i += 1) context.fillRect(place.x - 4 * place.slot.tier / 2 + i * 4, place.y - 2, 3, 2);
 context.restore();
}

/** Toast after a save. */
export function shelfReceiptText(slots) {
 const n = (slots || []).filter(Boolean).length;
 return n ? `Kệ kỷ vật đang bày ${n}/${SLOTS} món` : 'Kệ kỷ vật đã dọn trống';
}

const rows = (head, list) => el('div', {class: 'soil-guide-table', role: 'table', style: `--cols:${head.length}`}, [
 el('div', {class: 'soil-guide-row is-head', role: 'row'}, head.map(text => el('span', {role: 'columnheader', text}))),
 ...list.map(cells => el('div', {class: 'soil-guide-row', role: 'row'}, cells.map((text, i) => el('span', {role: 'cell', 'data-label': head[i], text})))),
]);

function artImage(slot, decorAsset) {
 const art = slotArt(slot, decorAsset);
 return art ? el('img', {src: runtimeImageUrl(art.file), alt: '', class: 'shelf-slot-art', loading: 'lazy'}) : el('span', {class: 'shelf-slot-art is-empty'});
}

function cell(slot, i, {decorAsset, picked, onclick}) {
 const attrs = {type: 'button', class: `shelf-slot${slot ? '' : ' is-empty'}${picked ? ' is-picked' : ''}`, 'aria-label': `Ô ${i + 1}: ${slotLabel(slot)}`};
 const body = [artImage(slot, decorAsset), el('span', {class: 'shelf-slot-name', text: slotLabel(slot)})];
 return onclick ? el('button', {...attrs, onclick}, body) : el('div', {class: attrs.class}, body);
}

function shelfTab(view, state, opts) {
 const {readonly, decorAsset} = opts;
 const grid = el('div', {class: 'shelf-grid', role: 'list'}, state.slots.map((slot, i) => cell(slot, i, {decorAsset, picked: state.pick === i,
  onclick: readonly ? null : () => { state.pick = state.pick === i ? null : i; opts.rerender(); }})));
 if (readonly || state.pick === null) return [grid];
 const used = new Set(state.slots.map(s => s?.id).filter(Boolean));
 const current = state.slots[state.pick];
 const options = [null, ...(view.choices || []).filter(c => c.id === current?.id || !used.has(c.id))];
 const choose = async choice => {
  const next = state.slots.map(s => s?.id ?? null);
  next[state.pick] = choice?.id ?? null;
  const saved = await opts.save(next);
  if (!saved) return;
  state.slots = saved;
  state.pick = null;
  opts.rerender();
 };
 return [grid, el('h3', {class: 'shelf-pick-title', text: `Bày vào ô ${state.pick + 1}`}),
  el('div', {class: 'shelf-choices', role: 'list'}, options.map(choice => el('button', {type: 'button', class: `shelf-slot is-choice${choice ? '' : ' is-empty'}${choice?.id === current?.id ? ' is-picked' : ''}`,
   onclick: () => choose(choice)}, [artImage(choice, decorAsset), el('span', {class: 'shelf-slot-name', text: choice ? slotLabel(choice) : 'Để trống'})])))];
}

function guideTab(view) {
 return [rows(['Việc', 'Cách làm và kết quả'], [
  ['Nhận kệ', `Khi khu vườn đạt cấp ${view?.unlockLevel || 50}, Bác Hagrid tặng một Kệ kỷ vật (một lần, không bán). Kệ nằm trong mục Trang trí, đặt và xoay như đồ trang trí thường.`],
  ['Bày đồ', 'Chạm vào kệ đã đặt trong vườn, chọn một ô rồi chọn món muốn bày. Kệ có sáu ô, mỗi món chỉ bày một ô.'],
  ['Đồ bày được', 'Chỉ những thứ khu vườn đã có: Bể cá sáu loài, Tượng ma lùm, các Cúp bí rợ, khung Floo «Bí rợ bự chảng», Ấn kỷ vật của từng loài sinh vật đã lên bậc (kể cả Thủy quái), và kỷ vật của mỗi chương Truyện vườn bác Hagrid đã xong.'],
  ['Ấn kỷ vật', 'Ô bày Ấn kỷ vật luôn hiện bậc cao nhất loài đó đang có; khi Ấn lên bậc, kệ tự đổi theo.'],
  ['Không đổi gì khác', 'Bày lên kệ không tốn, không tạo thêm đồ, không cho điểm kinh nghiệm. Đồ trang trí đang đặt ngoài vườn vẫn ở nguyên chỗ.'],
  ['Đi thăm vườn', 'Bạn bè sang thăm thấy kệ và những món đang bày, nhưng không đổi được.'],
 ])];
}

/**
 * «Kệ» and «Hướng dẫn» in one frame, one segmented row. `view` = snapshot.shelf (own) or visit.shelf (readonly);
 * `save(slots)` sends the action and resolves the server's slots (after a refusal: the re-read ones, so the dialog
 * never keeps a stale row), or null.
 */
export function openShelf(view, {readonly = false, title = 'Kệ kỷ vật', decorAsset = () => null, save = async () => null, tab = 'shelf'} = {}) {
 const state = {slots: (view?.slots || []).slice(0, SLOTS).concat(Array(SLOTS).fill(null)).slice(0, SLOTS), pick: null};
 const content = el('div', {class: 'soil-guide-body'});
 const seg = el('div', {class: 'creature-seg soil-guide-seg', role: 'tablist', 'aria-label': 'Kệ kỷ vật'});
 let current = tab;
 const opts = {readonly, decorAsset, save, rerender: () => show(current)};
 const show = id => {
  current = id;
  content.replaceChildren(...(id === 'guide' ? guideTab(view) : shelfTab(view, state, opts)));
  for (const b of seg.children) b.setAttribute('aria-selected', String(b.dataset.tab === id));
 };
 for (const [id, text] of [['shelf', 'Kệ'], ['guide', 'Hướng dẫn']]) seg.append(el('button', {type: 'button', role: 'tab', 'data-tab': id, text, onclick: () => show(id)}));
 const dialog = el('dialog', {class: 'owl-letter soil-guide shelf-dialog is-wide', 'aria-labelledby': 'shelfTitle'}, [
  el('div', {class: 'popover-heading'}, [el('h2', {id: 'shelfTitle', text: title}), iconButton('close', 'Đóng', () => dialog.close(), {class: 'gp-close'})]),
  seg, content,
 ]);
 show(tab);
 (document.getElementById('gameShell') || document.body).append(dialog);
 closeOnBackdrop(dialog);
 dialog.addEventListener('close', () => dialog.remove());
 dialog.showModal();
 return dialog;
}
