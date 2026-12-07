// «Cú nhờ việc» (owner plan 22/11/2026, Section 3; server visitHagridGarden {ask}, {tab:'asks'}, {hostUid, askId, qty}).
// A garden pins up to 2 requests a Vietnam day, «Cần N món X»; «Giúp» sends the items by the Tặng đồ owl.
// The tab «Nhờ giúp» shows the member's own requests first, then the gardens asking today, one cell each.
import {el, button, visualItemIcon, num} from './ui-utils.mjs?v=27.1.11';
import {sheet} from './garden-visits-ui.mjs?v=27.1.11';

export const ASK_LEVEL = 30;
const LINK = {order: 'Đơn hàng', hard: 'Đơn khó'};

/** «Cần 12 Cà rốt», plus «cho Đơn hàng» when the request is linked. */
export function askLine(ask, label = id => id) {
 return `Cần ${num(ask.qty)} ${label(ask.item)}` + (ask.link ? ` cho ${LINK[ask.link.kind] || 'đơn'}` : '');
}

/** The order a request for `item` is linked to: the open Đơn khó first, then the first undelivered Đơn hàng needing it. */
export function askLink(item, orders = {}) {
 if (orders.hard?.open?.items?.[item]) return {hard: true};
 const order = (orders.orders || []).find(o => !o.delivered && o.items?.[item]);
 return order ? {order: order.id} : {};
}

/** What a member can ask for: unlocked crops and the produce in Kho; items today's orders need come first. */
export function askChoices(inventory = {}, crops = [], orders = {}) {
 const need = new Set([...(orders.orders || []).filter(o => !o.delivered).flatMap(o => Object.keys(o.items || {})), ...Object.keys(orders.hard?.open?.items || {})]);
 const ids = [...crops.filter(id => Object.hasOwn(inventory, id)), ...Object.keys(inventory).filter(id => id.startsWith('produce_') && inventory[id] > 0)];
 return ids.map((item, i) => ({item, have: inventory[item] || 0, art: item, kind: item.startsWith('produce_') ? 'produce' : '', need: need.has(item), i}))
  .sort((a, b) => (b.need - a.need) || (a.i - b.i));
}

const guideRows = (head, list) => el('div', {class: 'soil-guide-table', role: 'table', style: `--cols:${head.length}`}, [
 el('div', {class: 'soil-guide-row is-head', role: 'row'}, head.map(text => el('span', {role: 'columnheader', text}))),
 ...list.map(cells => el('div', {class: 'soil-guide-row', role: 'row'}, cells.map((text, i) => el('span', {role: 'cell', 'data-label': head[i], text})))),
]);
// «Hướng dẫn» (player-guide rule 18/11/2026: full words); numbers from functions/games/garden-ask-core.js.
export function askGuide(rules = {}) {
 const r = {perDay: 2, qtyMax: 60, cup: 10, counted: 3, min: 5, ...rules};
 return guideRows(['Việc', 'Cách làm và kết quả'], [
  ['Ai dùng được', `Vườn từ cấp ${ASK_LEVEL} và đã thu hoạch ít nhất một lần. Người nhờ và người giúp đều phải đủ điều kiện này.`],
  ['Nhờ việc', `Mỗi ngày con ghim tối đa ${r.perDay} việc nhờ, mỗi việc từ 1 đến ${r.qtyMax} món nông sản hoặc sản vật. Món mà Đơn hàng hoặc Đơn khó hôm nay đang cần sẽ ghi kèm tên đơn.`],
  ['Giúp bạn vườn', 'Bấm «Giúp» rồi chọn số lượng. Cú mang món từ Kho của con sang hòm thư của bạn ấy, như khi Tặng đồ; bạn ấy bấm «Nhận» để cất vào Kho.'],
  ['Thư cảm ơn', 'Mỗi lần giúp, con nhận một lá thư cảm ơn trong Hòm thư cú.'],
  ['Điểm Cúp Nhà', `Lần giúp đầu tiên trong ngày cho mỗi bạn vườn được ${r.cup} điểm Cúp Nhà cho nhà của con, tối đa ${r.counted} bạn mỗi ngày, tức ${r.cup * r.counted} điểm. Lần giúp phải gửi ít nhất ${r.min} món, hoặc gửi đủ phần còn thiếu.`],
  ['Tim vàng', 'Mỗi lần giúp được tính như ở dòng trên còn cho thêm một tim vàng, kể cả khi con chưa chọn nhà. Tim vàng hiện trên thẻ vườn của con để bạn vườn cùng thấy, không đổi được thành quà.'],
  ['Không được tính', 'Giúp lại đúng người vừa tặng quà cho con trong ngày thì món vẫn được gửi nhưng không có điểm và không có tim vàng.'],
  ['Khi nào đóng', 'Việc nhờ đóng khi đã nhận đủ số món, hoặc lúc nửa đêm theo giờ Việt Nam. Việc đã ghim vẫn tính vào số lượt của ngày, kể cả khi đã xong.'],
 ]);
}

const bar = (got, qty) => el('span', {class: 'gp-meter ask-meter', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(qty), 'aria-valuenow': String(got)}, [el('span', {style: `width:${Math.min(100, Math.round(got / qty * 100))}%`})]);

/** One request as a cell: item art, «Cần N món X», n/m with a bar, and the action on the right. */
function askCell(ask, {items, label, who = null, action = null}) {
 return el('li', {class: 'visit-mail-cell ask-cell' + (ask.done ? ' is-done' : ''), 'data-ask': ask.id + (who ? ':' + who.uid : '')}, [
  visualItemIcon(items, ask.item, {size: 36, kind: ask.item.startsWith('produce_') ? 'produce' : ''}),
  el('span', {class: 'visit-mail-copy'}, [
   who ? el('span', {class: 'visit-mail-head'}, [el('strong', {text: who.username || 'Thành viên'}), el('small', {text: `cấp ${who.level}`})]) : null,
   el('span', {class: 'ask-line', text: askLine(ask, label)}),
   el('span', {class: 'ask-count'}, [bar(ask.got, ask.qty), el('small', {text: `${num(ask.got)}/${num(ask.qty)}`})]),
  ]),
  el('span', {class: 'visit-mail-actions'}, [action]),
 ]);
}

/** The «Nhờ giúp» tab body for a {tab:'asks'} reply: my requests (+ «Nhờ việc», «Hướng dẫn»), then gardens asking today.
 * `post()` opens the request sheet; `help(row, ask)` the help sheet; `have(item)` is the member's Kho count. */
export function renderAskTab(res, {items, label, have = () => 0, post, help, guide}) {
 const mine = res?.asks || [], left = res?.asksLeft ?? 0, rows = res?.visits || [];
 const head = el('div', {class: 'ask-head'}, [
  el('strong', {text: 'Việc con nhờ'}), el('small', {text: `còn ${left} lượt hôm nay`}),
  button('Hướng dẫn', () => guide(res?.askRules), {class: 'ask-guide-btn', 'data-ask-guide': 'true'}),
  button('Nhờ việc', post, {class: 'primary', disabled: left < 1, 'data-ask-post': 'true'}),
 ]);
 const others = rows.flatMap(row => row.asks.map(ask => {
  const n = have(ask.item);
  return askCell(ask, {items, label, who: row, action: button(n > 0 ? 'Giúp' : 'Kho chưa có', () => help(row, ask), {class: n > 0 ? 'primary' : '', disabled: n < 1, 'data-ask-help': `${row.uid}:${ask.id}`})});
 }));
 return [
  el('section', {class: 'ask-block'}, [head, mine.length ? el('ul', {class: 'visit-mail-list'}, mine.map(ask => askCell(ask, {items, label, action: ask.done ? el('b', {class: 'visit-mail-got', text: 'Đủ rồi'}) : null}))) : null]),
  el('section', {class: 'ask-block'}, [
   el('div', {class: 'ask-head'}, [el('strong', {text: 'Bạn vườn đang nhờ'})]),
   others.length ? el('ul', {class: 'visit-mail-list'}, others) : el('p', {class: 'meta', text: 'Hôm nay chưa ai nhờ việc.'}),
  ]),
 ];
}

/** «Nhờ việc»: item cells, a quantity, «Nhờ». `send({item, qty, ...link})` resolves when the server pinned it. */
export function openAskSheet({choices, items, label, max = 60, orders = {}, send}) {
 const {dialog, body, status} = sheet('askTitle', 'Nhờ việc');
 let pick = null, qty = 10;
 const grid = el('ul', {class: 'gift-grid', role: 'listbox', 'aria-label': 'Chọn món cần nhờ'});
 const qtyInput = el('input', {type: 'number', class: 'gift-qty-input', min: '1', max: String(max), step: '1', value: String(qty), inputmode: 'numeric', 'aria-label': 'Số lượng'});
 const go = button('Nhờ', async () => {
  if (!pick) return;
  go.disabled = true;
  try { await send({item: pick.item, qty, ...askLink(pick.item, orders)}); dialog.close(); }
  catch (e) { status.textContent = e.message || 'Chưa nhờ được.'; go.disabled = false; }
 }, {class: 'primary', disabled: true, 'data-ask-send': 'true'});
 const setQty = v => { const n = Math.floor(Number(v)); qty = Number.isFinite(n) ? Math.min(Math.max(n, 1), max) : 1; qtyInput.value = String(qty); if (pick) go.textContent = askLine({item: pick.item, qty, ...(askLink(pick.item, orders).order ? {link: {kind: 'order'}} : askLink(pick.item, orders).hard ? {link: {kind: 'hard'}} : {})}, label); };
 const step = (d, text) => button(text, () => setQty(qty + d), {class: 'gift-step', 'aria-label': d > 0 ? 'Thêm năm' : 'Bớt năm'});
 qtyInput.addEventListener('change', () => setQty(qtyInput.value));
 grid.append(...choices.map(row => {
  const cell = el('li', {class: 'gift-cell', role: 'option', tabindex: '0', 'aria-selected': 'false', 'data-ask-item': row.item}, [
   visualItemIcon(items, row.art, {size: 44, kind: row.kind}),
   el('strong', {text: label(row.item)}),
   el('small', {text: row.need ? 'đơn đang cần' : '×' + num(row.have)}),
  ]);
  const select = () => { pick = row; for (const c of grid.children) c.setAttribute('aria-selected', String(c === cell)); go.disabled = false; setQty(qty); };
  cell.addEventListener('click', select);
  cell.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(); } });
  return cell;
 }));
 body.replaceChildren(...(choices.length ? [grid, el('div', {class: 'gift-qty'}, [step(-5, '−'), qtyInput, step(5, '+')]), go] : [el('p', {class: 'meta', text: 'Chưa có món nào để nhờ.'})]));
 return dialog;
}

/** «Giúp»: how many of the asked item go, up to what is missing and what Kho holds. `send(qty)` resolves on success. */
export function openHelpSheet({name, ask, have, items, label, send}) {
 const {dialog, body, status} = sheet('askHelpTitle', `Giúp · ${name}`);
 const top = Math.max(1, Math.min(have, ask.qty - ask.got));
 let qty = top;
 const qtyInput = el('input', {type: 'number', class: 'gift-qty-input', min: '1', max: String(top), step: '1', value: String(qty), inputmode: 'numeric', 'aria-label': 'Số lượng'});
 const go = button('', async () => {
  go.disabled = true;
  try { await send(qty); dialog.close(); } catch (e) { status.textContent = e.message || 'Chưa giúp được.'; go.disabled = false; }
 }, {class: 'primary', 'data-ask-give': 'true'});
 const setQty = v => { const n = Math.floor(Number(v)); qty = Number.isFinite(n) ? Math.min(Math.max(n, 1), top) : 1; qtyInput.value = String(qty); go.textContent = `Gửi ${num(qty)} ${label(ask.item)}`; };
 const step = (d, text) => button(text, () => setQty(qty + d), {class: 'gift-step', 'aria-label': d > 0 ? 'Thêm một' : 'Bớt một'});
 qtyInput.addEventListener('change', () => setQty(qtyInput.value));
 setQty(qty);
 body.replaceChildren(
  el('ul', {class: 'visit-mail-list'}, [askCell(ask, {items, label, action: el('small', {class: 'ask-have', text: `Kho ×${num(have)}`})})]),
  el('div', {class: 'gift-qty'}, [step(-1, '−'), qtyInput, step(1, '+'), button('Tất cả', () => setQty(top), {class: 'gift-step gift-all'})]),
  go,
 );
 return dialog;
}

/** The guide sheet. */
export function openAskGuide(rules) {
 const {body} = sheet('askGuideTitle', 'Hướng dẫn · Cú nhờ việc');
 body.replaceChildren(askGuide(rules));
}

/** The thank-you toast after a help. */
export function helpToast(help, name, label = id => id) {
 const extra = help.cup > 0 ? ` · +${help.cup} điểm Cúp Nhà · tim vàng ${help.goldHearts}` : help.heart ? ` · tim vàng ${help.goldHearts}` : '';
 return `Đã gửi ${num(help.sent)} ${label(help.item)} cho ${name}${extra}`;
}
