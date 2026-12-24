// «Sổ Việc Rừng Cấm» (plan 24/12/2026 §4; server functions/games/garden-book-core.js): the tab «Sổ Việc» of the mission
// dialog. The server owns every count, price and text; this draws snapshot.book and sends {action:'book', op, task|chapter}.
// Loaded on the first snapshot that carries a book. The server's `swap` is drop + take in one: the tab has the two buttons.
import {el, itemDisplayName, num, visualItemIcon} from './ui-utils.mjs?v=27.1.18';
import {iconButton, pixelIcon} from './pixel-icons.mjs?v=27.1.18';
import {runtimeImageUrl} from './runtime-image-url.mjs?v=27.1.18';
import {BOOK_ART, BOOK_ICONS} from './book-art.mjs?v=27.1.18';

const CHAPTERS = 5, PER_CHAPTER = 10, ARM_MS = 6000;
const SIZES = Object.freeze({nhe: 'Nhẹ', vua: 'Vừa', nang: 'Nặng'});
const plain = text => String(text || '').replace(/^\s*Con thân mến!\s*/, '').replace(/\s*—\s*Hagrid\s*$/, '');
export const bookImage = (id, size) => el('img', {src: runtimeImageUrl(`./${BOOK_ICONS[id]}`), alt: '', width: size, height: size, draggable: 'false'});

export const chapterLetter = chapter => ({greeting: 'Con thân mến!', mode: 'gift', letter: {paragraphs: [plain(chapter.letter)], signature: 'Hagrid'}});
/** The closing scene; the last chapter of a book leaves its keepsake on the letter. */
export function sceneLetter(done) {
 const book = done.book, art = book && BOOK_ART[book.id];
 return {greeting: '', mode: 'gift', letter: {paragraphs: [done.scene, ...(book ? [book.keepsake.note] : [])], signature: 'Hagrid',
  ...(book ? {keepsake: {src: art ? runtimeImageUrl(`./${art.file}`) : null, label: book.keepsake.name}} : {})}};
}

/** Something to hand in now. */
export const bookReady = view => Boolean(view?.chapter && (view.chapter.tasks.some(t => t.ready) || view.chapter.gold.ready));
/** Chapters of a book that can be read again: they close in order, ten tasks each. */
export const chaptersToRead = book => Array.from({length: Math.min(CHAPTERS, Math.floor(book.done / PER_CHAPTER))}, (_, c) => `${book.id}.${c + 1}`);

const bar = step => el('div', {class: 'book-step' + (step.done ? ' is-done' : '')}, [
 el('span', {class: 'today-bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(step.target), 'aria-valuenow': String(step.current)}, [el('i', {style: `width:${Math.round(Math.min(1, step.current / step.target) * 100)}%`})]),
 el('b', {text: `${num(step.current)}/${num(step.target)}`})]);
const deliverRow = (step, ctx) => el('div', {class: 'book-deliver'}, step.deliver.map(row => el('span', {class: 'book-item' + (row.have >= row.need ? ' is-done' : '')},
 [ctx.greenhouseIcon(row.id, 28) || visualItemIcon(ctx.items, row.id, {size: 28}), el('span', {text: ctx.greenhouseLabel(row.id) || itemDisplayName(row.id, row.id)}), el('b', {text: `${num(row.have)}/${num(row.need)}`})])));
const stepsOf = (steps, ctx) => steps.flatMap((step, i) => [i ? el('small', {class: 'book-or', text: 'hoặc'}) : null, step.deliver ? deliverRow(step, ctx) : bar(step)]);

let armed = null, armTimer = null;
/** Two taps for anything that costs Galleons or loses progress; the first tap turns the button into the question. */
function twice(key, label, ask, run, ctx, disabled = false) {
 const on = armed === key;
 return el('button', {type: 'button', class: 'book-small' + (on ? ' is-armed' : ''), text: on ? ask : label, disabled, onclick: () => {
  clearTimeout(armTimer);
  if (!on) { armed = key; armTimer = setTimeout(() => { armed = null; ctx.redraw(); }, ARM_MS); ctx.redraw(); return; }
  armed = null; run();
 }});
}

function taskCell(task, view, ctx) {
 const act = command => ctx.act({...command, task: task.i}), active = task.state === 'active', full = view.active >= view.slots;
 const head = el('div', {class: 'book-task-copy'}, [el('strong', {text: task.title}), task.line && task.state !== 'done' ? el('small', {text: task.line}) : null]);
 if (task.state === 'done') return el('li', {class: 'works-cell book-task is-done'}, [head, el('span', {class: 'week-task-done', 'aria-label': 'Đã xong'}, [pixelIcon('check', 2)])]);
 const foot = el('div', {class: 'book-foot'}, [el('small', {class: 'book-size', text: SIZES[task.size] || ''}), ctx.gifts(task.reward)]);
 if (!active) return el('li', {class: 'works-cell book-task'}, [head,
  iconButton('quill', full ? `Đang giữ đủ ${view.slots} việc` : `Nhận việc: ${task.title}`, full ? null : () => act({op: 'take'}), {text: 'Nhận', disabled: full}), foot]);
 const deliver = task.steps.find(step => step.deliver && step.done), counted = task.steps.some(step => !step.deliver && step.done), cost = view.swapCost;
 const poor = price => Number.isFinite(ctx.spendable) && ctx.spendable < price;
 return el('li', {class: `works-cell book-task is-active${task.ready ? ' is-ready' : ''}`}, [head,
  task.ready ? iconButton('check', `${deliver && !counted ? 'Giao' : 'Xong'}: ${task.title}`, () => act({op: deliver && !counted ? 'deliver' : 'claim'}), {text: deliver && !counted ? 'Giao' : 'Xong', class: 'primary'}) : null,
  el('div', {class: 'book-steps'}, stepsOf(task.steps, ctx)), foot,
  task.ready ? null : el('div', {class: 'book-tools'}, [
   task.kind === 'nhakinh' ? el('button', {type: 'button', class: 'book-small', text: 'Tới nhà kính', onclick: () => ctx.openGreenhouse()}) : null,
   twice(`drop${task.i}`, 'Bỏ việc', cost ? `Bỏ, trả ${num(cost)} G` : 'Bỏ và mất tiến độ', () => act({op: 'drop'}), ctx, poor(cost)),
   view.help.used ? null : twice(`help${task.i}`, 'Nhờ bác Hagrid', `Trả ${num(view.help.cost)} G`, () => act({op: 'help'}), ctx, poor(view.help.cost)),
  ])]);
}

function goldCell(view, ctx) {
 const {gold, reward, tasks} = view.chapter, left = tasks.filter(t => t.state !== 'done').length, book = view.book, last = view.chapter.id.endsWith(`.${CHAPTERS}`);
 return el('section', {class: `works-cell book-gold${gold.ready ? ' is-ready' : ''}`}, [
  el('div', {class: 'book-gold-head'}, [bookImage('gold', 48), el('div', {class: 'book-task-copy'}, [el('small', {text: left ? `Trang vàng, còn ${left} việc nữa` : 'Trang vàng'}), el('strong', {text: gold.title}), gold.line ? el('small', {text: gold.line}) : null])]),
  ...stepsOf(gold.steps, ctx),
  el('div', {class: 'book-foot'}, [ctx.gifts({...reward, label: `${reward.label}, +20 điểm Cúp Nhà`}, true),
   last ? el('span', {class: 'mission-gift'}, [el('img', {src: runtimeImageUrl(`./decor-assets/native/${book.decor.id}.png`), alt: '', draggable: 'false'}), el('span', {text: book.decor.name})]) : null]),
  gold.ready ? iconButton('chest', `Giao trang vàng: ${gold.title}`, () => ctx.act({op: 'gold'}), {text: 'Giao', class: 'primary'}) : null,
 ]);
}

let reading = null; // the book whose finished chapters are open for reading
const shelf = (view, ctx) => el('div', {class: 'works-stamps book-shelf', style: `grid-template-columns:repeat(${view.books.length},minmax(0,1fr))`}, view.books.map(book => {
 const read = chaptersToRead(book), total = CHAPTERS * PER_CHAPTER, inner = [bookImage(book.done >= total ? 'gold' : book.done || view.book?.id === book.id ? 'seal' : 'book', 32), el('strong', {text: `Quyển ${book.id}`}), el('small', {text: ctx.level < book.level ? `Cấp ${book.level}` : `${book.done}/${total}`})];
 return read.length ? el('button', {type: 'button', class: 'works-stamp' + (reading === book.id ? ' is-today' : ''), 'aria-expanded': String(reading === book.id), 'aria-label': `Đọc lại quyển ${book.id}: ${book.title}`, onclick: () => { reading = reading === book.id ? null : book.id; ctx.redraw(); }}, inner)
  : el('div', {class: 'works-stamp' + (book.done || view.book?.id === book.id ? '' : ' is-locked')}, inner);
}));

/** The tab's nodes. ctx: {items, level, spendable, act(command), letter(options), gifts(reward, cup), greenhouseIcon(id, size), greenhouseLabel(id), openGreenhouse(), redraw()}. */
export function bookTab(view, ctx) {
 if (!view.books) return [el('section', {class: 'works-cell book-door'}, [bookImage('book', 64), el('strong', {text: 'Sổ Việc Rừng Cấm'}), el('small', {text: `Mở ở cấp ${view.opensAt}`})])];
 const {book, chapter} = view, open = view.books.find(b => b.id === reading), read = open ? chaptersToRead(open) : [];
 const order = {active: 0, open: 1, done: 2};
 return [el('section', {class: 'week-card book-card'}, [
  chapter ? el('div', {class: 'works-head'}, [el('div', {class: 'book-task-copy'}, [el('small', {text: `Quyển ${book.id}, ${book.title}`}), el('strong', {text: chapter.title})]),
   iconButton('letter', 'Đọc thư bác Hagrid', () => ctx.letter(chapterLetter(chapter)), {text: 'Thư', class: 'works-letter'})])
   : el('div', {class: 'works-head'}, [el('strong', {text: view.opensAt ? `Quyển ${book.id}, ${book.title}` : 'Con làm xong mọi quyển đã ra'}), el('small', {text: view.opensAt ? `Mở ở cấp ${view.opensAt}` : 'Chờ quyển mới'})]),
  shelf(view, ctx),
  read.length ? el('div', {class: 'book-read'}, read.map(id => iconButton('book', `Đọc lại chương ${id}`, () => ctx.act({op: 'read', chapter: id}), {text: `Chương ${id}`}))) : null,
  ...(chapter ? [
   el('div', {class: 'works-cell-head'}, [el('strong', {text: `Đang làm ${view.active}/${view.slots} việc`}), el('small', {text: `Xong ${chapter.tasks.filter(t => t.state === 'done').length}/${chapter.tasks.length}`})]),
   el('ul', {class: 'works-list'}, [...chapter.tasks].sort((a, b) => order[a.state] - order[b.state] || a.i - b.i).map(task => taskCell(task, view, ctx))),
   goldCell(view, ctx)] : []),
 ])];
}

/** receipt.book as a toast. */
export function bookReceiptText(r) {
 if (!r) return '';
 if (r.op === 'take') return 'Đã nhận việc.';
 if (r.op === 'drop' || r.op === 'swap') return 'Đã bỏ việc.';
 if (r.op === 'gold') return r.book ? `Xong quyển ${r.book.id}: ${r.book.decor.name}` : `Xong chương ${r.chapter}: ${r.reward.label}`;
 return r.reward ? `Xong việc: ${r.reward.label}` : '';
}

/** Rows for «Hướng dẫn» (full words; numbers from garden-book-core). */
export const BOOK_GUIDE = Object.freeze([
 ['Khi nào có', 'Quyển 1 mở ở cấp 500. Cứ thêm 50 cấp thì mở thêm một quyển. Khu vườn đã vượt cấp vẫn bắt đầu từ quyển 1.'],
 ['Một chương', 'Mỗi quyển có 5 chương, mỗi chương có 9 việc và một trang vàng. Con chọn việc nào làm trước cũng được, giữ cùng lúc nhiều nhất 3 việc.'],
 ['Tính từ lúc nhận', 'Chỉ tính phần con làm sau khi bấm «Nhận». Việc giao hàng trừ nông sản trong Kho lúc bấm «Giao». Việc bày trí thì dời chỗ một món cũng tính.'],
 ['Bỏ việc', 'Bỏ việc thì mất tiến độ của việc đó. Lần đầu trong ngày miễn phí, từ lần thứ hai tốn 10.000 Galleons. Ngày tính theo giờ Việt Nam.'],
 ['Nhờ bác Hagrid', 'Mỗi ngày một lần, trả 50.000 Galleons thì bác Hagrid làm xong giúp một việc con đang giữ. Con vẫn nhận đủ quà. Trang vàng thì con phải tự làm.'],
 ['Trang vàng', 'Xong 9 việc thì trang vàng mở. Giao đủ món là xong chương và chương sau mở ngay. Quà là 1 Nước suối thần và 20 điểm Cúp Nhà.'],
 ['Xong một quyển', 'Con nhận thêm 3 Nước suối thần, một món trang trí lớn chỉ có ở quyển đó và một kỷ vật để bày lên Kệ kỷ vật.'],
 ['Đọc lại', 'Bấm vào quyển đã có chương xong để đọc lại thư và đoạn kết của từng chương.'],
]);
