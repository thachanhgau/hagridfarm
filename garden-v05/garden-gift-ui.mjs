// «Tặng đồ» (owner 21/11/2026, server visitHagridGarden {hostUid, gift:{item, qty}, note} and {claimGift: seq}):
// any Kho item goes to another member by owl; the server takes it from the sender's Kho and holds it until «Nhận».
// From garden level 30 with a first harvest, both sides (the server checks; the game only hides the button below 30).
import {el, button, closeOnBackdrop, visualItemIcon, itemDisplayName, num} from './ui-utils.mjs?v=27.1.11';
import {pixelIcon} from './pixel-icons.mjs?v=27.1.11';

export const GIFT_LEVEL = 30;
const NOTE_MAX = 120;

/** «Hạt bí ngô», «Bí ngô», «Khẩu phần …»: the name of a gift item id (`seed:<crop>` is a seed bag). */
export function giftLabel(item, labels = {}) {
  const id = String(item || '');
  if (id.startsWith('seed:') || id.startsWith('seed_')) return 'Hạt ' + (labels[id.slice(5)] || id.slice(5)).toLowerCase();
  if (id.startsWith('keepsake_')) return 'Ấn kỷ vật ' + (labels[id.slice(9)] || id.slice(9));
  return labels[id] || itemDisplayName(id, id);
}

/** Every Kho item the member holds, as {item, have, art, kind}: seed bags first, then the barn. */
export function giftChoices(inventory = {}, seeds = {}) {
  const rows = [];
  for (const [id, n] of Object.entries(seeds || {})) if (n > 0) rows.push({item: 'seed:' + id, have: n, art: 'seed_' + id, kind: 'seed'});
  for (const [id, n] of Object.entries(inventory || {})) if (n > 0) rows.push({item: id, have: n, art: id, kind: id.startsWith('produce_') ? 'produce' : ''});
  return rows;
}

/** A quantity typed or stepped, kept within 1…have. */
export function clampQty(value, have) {
  const n = Math.floor(Number(value));
  return Number.isFinite(n) ? Math.min(Math.max(n, 1), Math.max(have, 1)) : 1;
}

/** The sheet: item cells, then quantity, an optional note and «Gửi quà». `send({item, qty, note})` resolves when the
 * server took the item (or throws its refusal); the sheet then closes. */
export function openGiftSheet({toName, choices, items, labels, send}) {
  const dialog = el('dialog', {class: 'owl-letter soil-guide visit-sheet gift-sheet', 'aria-labelledby': 'giftTitle'});
  const status = el('p', {class: 'visit-sheet-status', role: 'status', 'aria-live': 'polite'});
  let pick = null, qty = 1;
  const grid = el('ul', {class: 'gift-grid', role: 'listbox', 'aria-label': 'Chọn món quà'});
  const qtyInput = el('input', {type: 'number', class: 'gift-qty-input', min: '1', step: '1', value: '1', inputmode: 'numeric', 'aria-label': 'Số lượng'});
  const note = el('input', {type: 'text', class: 'visit-search gift-note', maxlength: String(NOTE_MAX), placeholder: 'Lời nhắn (không bắt buộc)', 'aria-label': 'Lời nhắn kèm quà', autocomplete: 'off'});
  const go = button('Gửi quà', async () => {
    if (!pick) return;
    go.disabled = true;
    try { await send({item: pick.item, qty, note: note.value.trim()}); dialog.close(); }
    catch (e) { status.textContent = e.message || 'Chưa gửi được quà.'; go.disabled = false; }
  }, {class: 'primary', disabled: true, 'data-gift-send': 'true'});
  const setQty = v => { qty = clampQty(v, pick?.have || 1); qtyInput.value = String(qty); go.textContent = pick ? `Gửi ${num(qty)} ${giftLabel(pick.item, labels)}` : 'Gửi quà'; };
  const step = (d, text) => button(text, () => setQty(qty + d), {class: 'gift-step', 'aria-label': d > 0 ? 'Thêm một' : 'Bớt một'});
  qtyInput.addEventListener('change', () => setQty(qtyInput.value));
  const select = (row, cell) => {
    pick = row;
    for (const c of grid.children) c.setAttribute('aria-selected', String(c === cell));
    qtyInput.max = String(row.have);
    go.disabled = false;
    setQty(Math.min(qty, row.have));
  };
  grid.append(...choices.map(row => {
    const cell = el('li', {class: 'gift-cell', role: 'option', tabindex: '0', 'aria-selected': 'false', 'data-gift-item': row.item}, [
      visualItemIcon(items, row.art, {size: 44, kind: row.kind}),
      el('strong', {text: giftLabel(row.item, labels)}),
      el('small', {text: '×' + num(row.have)}),
    ]);
    cell.addEventListener('click', () => select(row, cell));
    cell.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(row, cell); } });
    return cell;
  }));
  dialog.append(
    el('div', {class: 'popover-heading'}, [el('h2', {id: 'giftTitle', text: `Tặng đồ · ${toName}`}), closeButton(() => dialog.close())]),
    el('div', {class: 'visit-sheet-body'}, choices.length ? [
      grid,
      el('div', {class: 'gift-qty'}, [step(-1, '−'), qtyInput, step(1, '+'), button('Tất cả', () => setQty(pick?.have || 1), {class: 'gift-step gift-all'})]),
      note, go,
    ] : [el('p', {class: 'meta', text: 'Kho đang trống.'})]),
    status,
  );
  (document.getElementById('gameShell') || document.body).append(dialog);
  closeOnBackdrop(dialog);
  dialog.addEventListener('close', () => dialog.remove());
  dialog.showModal();
  return dialog;
}

function closeButton(onclick) {
  const b = button('', onclick, {class: 'gp-close', 'aria-label': 'Đóng', title: 'Đóng'});
  b.append(pixelIcon('close'));
  return b;
}
