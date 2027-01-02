// «Khách quý ghé vườn» (owner plan 22/11/2026, Section 5; server functions/games/garden-guests-core.js).
// The server picks the visitor and its two hours (snapshot.guests.today; a visit carries visit.guest while it is there),
// records the pages and owns every limit. The game draws the visitor near the hut, shows a small scene on a tap and sends
// {action:'guest'} (own garden) or visitHagridGarden {hostUid, guest:true} (a friend's garden).
// «Sổ khách quý»: one frame, one segmented row «Sổ khách» | «Hướng dẫn»; each set is a cream cell.
import {el, closeOnBackdrop, num} from './ui-utils.mjs?v=27.1.40';
import {iconButton, pixelIcon} from './pixel-icons.mjs?v=27.1.40';
import {GUEST_ART} from './guest-art.mjs?v=27.1.40';

export const PAGES_PER_SET = 4;
export const FRIEND_SET = 5;
// The page lines, in the server's page order (set × 4 + n). Lý Lan wording: Kẻ Lý Sự, Mimbulus mimbletonia, bông tai củ
// cải, nút chai bia bơ (HP5–HP6).
export const SETS = Object.freeze([
 {id: 'hedwig', title: 'Hedwig mang thư', art: 'hedwig', pages: ['Hedwig đậu trên gốc cây, ngậm lá thư có dấu xi đỏ.', 'Hedwig rỉa lông, chờ con đọc xong thư mới chịu bay.', 'Hedwig mổ nhẹ ngón tay con, xin một miếng bánh quy.', 'Hedwig xòe cánh trắng muốt bay một vòng quanh vườn.']},
 {id: 'fang', title: 'Fang đuổi ma lùm', art: 'fang', pages: ['Fang sủa vang, rượt một con ma lùm chạy vòng quanh thửa rau.', 'Fang chảy nước miếng lên giày con rồi vẫy đuôi rối rít.', 'Fang ngậm về một chiếc ủng cũ của bác Hagrid.', 'Fang nằm phơi bụng trên cỏ, ngáy khò khò.']},
 {id: 'buckbeak', title: 'Buckbeak chờ con cúi chào', art: 'buckbeak', pages: ['Con cúi chào, Buckbeak gập gối cúi chào lại.', 'Buckbeak cho con vuốt bộ lông xám trên cổ.', 'Buckbeak gõ móng xuống đất, đòi một con chồn sương.', 'Buckbeak xòe đôi cánh lớn, hong nắng bên chòi.']},
 {id: 'neville', title: 'Neville tìm cây lạ', art: 'neville', pages: ['Neville khoe chậu Mimbulus mimbletonia, cây co thắt nhè nhẹ.', 'Neville quỳ xuống xem đất, gật gù khen thửa rau của con.', 'Neville xin con một hạt giống lạ để mang về trường.', 'Neville vấp phải cái bình tưới, cười ngượng rồi giúp con tưới cây.']},
 {id: 'luna', title: 'Luna ngồi bờ hồ', art: 'luna', pages: ['Luna ngồi bờ hồ, đọc tờ Kẻ Lý Sự lộn ngược.', 'Luna đeo đôi bông tai củ cải, ngân nga một bài hát lạ.', 'Luna tặng con một xâu chuỗi nút chai bia bơ.', 'Luna ngước nhìn trời rất lâu, bảo con mây hôm nay biết nói.']},
 {id: 'friend', title: 'Khách ở vườn bạn', art: 'gate', pages: ['Con ghé vườn bạn đúng lúc khách quý tới chơi.', 'Khách quý vẫy tay chào con bên kia hàng rào vườn bạn.', 'Con và bạn cùng ngồi nghe khách quý kể chuyện ở chòi.', 'Khách quý nhắn con mai ghé vườn bạn nữa nhé.']},
].map(s => Object.freeze({...s, pages: Object.freeze(s.pages)})));
export const PAGE_COUNT = SETS.length * PAGES_PER_SET;
export const GUEST_NAMES = Object.freeze({hedwig: 'Hedwig', fang: 'Fang', buckbeak: 'Buckbeak', neville: 'Neville', luna: 'Luna'});
export const GUEST_FILES = Object.freeze(Object.values(GUEST_ART).map(a => a.file));
const setOf = who => SETS.findIndex(s => s.id === who);
export const pageLine = page => SETS[Math.floor(page / PAGES_PER_SET)]?.pages[page % PAGES_PER_SET] || '';

/** What to draw in the scene: {who, file, frame} for the visitor in this garden now, or null. */
export function guestSprite(who, bowed = false) {
 const art = GUEST_ART[who === 'buckbeak' && bowed ? 'buckbeak-bow' : who];
 if (!art) return null;
 const {file, width, height, pivotX, pivotY, bounds} = art;
 return {who, file, frame: {width, height, pivotX, pivotY, bounds}};
}

// The visitor stands on a free 2×2 of grass near the hut (the hut is col 2 row 3; the Công trình chung parts take
// 5,3 / 5,6 / 0,7, the Bí rợ patch 3–4 × 8–9). `problemAt(footCol, footRow)` is decorSpotProblem for a 2×2 ('' = free).
export const GUEST_HOME = Object.freeze({col: -1, row: 5, cols: 2, rows: 2});
/** With the henhouse of garden-mystery-ui on that ground: right behind it, in sight over its roof (−4, 2 is behind the hut). */
export const GUEST_BEHIND = Object.freeze({...GUEST_HOME, col: -4, row: 4});
/** The free ground nearest `home`; a piece's foot is its middle cell. */
export function guestSpot(problemAt, taken = [], home = GUEST_HOME) {
 const clash = (a, b) => a.col < b.col + b.cols && b.col < a.col + a.cols && a.row < b.row + b.rows && b.row < a.row + a.rows;
 for (let ring = 0; ring <= 12; ring++) for (let dr = -ring; dr <= ring; dr++) for (let dc = -ring; dc <= ring; dc++) {
  if (Math.max(Math.abs(dc), Math.abs(dr)) !== ring) continue;
  const at = {...home, col: home.col + dc, row: home.row + dr};
  if (!taken.some(o => clash(o, at)) && !problemAt(at.col + (home.cols >> 1), at.row + (home.rows >> 1))) return at;
 }
 return null;
}

/** Whether the own visitor is in now (server window, server clock). */
export const guestHere = (view, now) => Boolean(view?.today && now >= view.today.from && now < view.today.until);
const hourOf = millis => new Date(millis + 7 * 3_600_000).getUTCHours();
export const hoursText = today => `${hourOf(today.from)} giờ tới ${hourOf(today.until)} giờ`;

const art = (id, size) => { const a = GUEST_ART[id]; return el('img', {src: a.hd, alt: '', width: a.width * size, height: a.height * size, draggable: 'false', class: 'guest-art'}); };

/** The small scene. opts: {who, meet() → Promise<{page, framed} | null>, met (already today: no call), pages (the book, for
 * the line shown then), book()}. Buckbeak first waits for «Cúi chào». Records on open (or after the bow) through `meet`; a refusal leaves just the scene. */
export function openGuestScene({who, meet, met = false, pages = [], book}) {
 const set = SETS[setOf(who)], i0 = setOf(who) * PAGES_PER_SET, seen = pages.filter(p => p >= i0 && p < i0 + PAGES_PER_SET), figure = el('div', {class: 'guest-scene-art'}, [art(who, 2)]);
 const line = el('p', {class: 'guest-scene-line'}), foot = el('div', {class: 'guest-scene-foot'});
 const dialog = el('dialog', {class: 'owl-letter guest-scene', 'aria-labelledby': 'guestTitle'}, [
  el('div', {class: 'popover-heading'}, [el('h2', {id: 'guestTitle', text: set.title}), iconButton('close', 'Đóng', () => dialog.close(), {class: 'gp-close'})]),
  figure, line, foot,
 ]);
 const bookButton = () => iconButton('book', 'Sổ khách quý', () => { dialog.close(); book?.(); }, {text: 'Sổ khách quý', class: 'guest-book-button'});
 const show = r => {
  const page = r?.page ?? null;
  line.textContent = pageLine(page ?? (seen.length ? Math.max(...seen) : i0));
  foot.replaceChildren(...(page !== null ? [el('span', {class: 'guest-page-chip'}, [pixelIcon('quill', 1), el('span', {text: `Trang ${num(page + 1)}/${PAGE_COUNT}`})])] : []),
   ...(r?.framed ? [el('span', {class: 'guest-page-chip is-frame'}, [pixelIcon('floo', 1), el('span', {text: 'Khung Floo mới'})])] : []), bookButton());
 };
 const record = () => (met ? Promise.resolve(null) : Promise.resolve(meet()).catch(() => null)).then(show);
 if (who === 'buckbeak' && !met) {
  line.textContent = '';
  foot.replaceChildren(el('button', {type: 'button', class: 'primary guest-bow', text: 'Cúi chào', onclick: e => {
   e.currentTarget.disabled = true; figure.replaceChildren(art('buckbeak-bow', 2)); record();
  }}));
 } else record();
 (document.getElementById('gameShell') || document.body).append(dialog);
 closeOnBackdrop(dialog);
 dialog.addEventListener('close', () => dialog.remove());
 dialog.showModal();
 return dialog;
}

const rows = (head, list) => el('div', {class: 'soil-guide-table', role: 'table', style: `--cols:${head.length}`}, [
 el('div', {class: 'soil-guide-row is-head', role: 'row'}, head.map(text => el('span', {role: 'columnheader', text}))),
 ...list.map(cells => el('div', {class: 'soil-guide-row', role: 'row'}, cells.map((text, i) => el('span', {role: 'cell', 'data-label': head[i], text})))),
]);

function guideTab() {
 return [rows(['Việc', 'Cách làm và kết quả'], [
  ['Khách tới', 'Mỗi ngày giờ Việt Nam, một người bạn của bác Hagrid ghé vườn con vào một giờ do máy chủ chọn, trong khoảng từ 6 giờ sáng tới 9 giờ tối, và ở lại hai tiếng. Khách có thể là Hedwig, Fang, Buckbeak, Neville hoặc Luna. Mở từ cấp 10.'],
  ['Gặp khách', 'Chạm vào khách đang đứng trong vườn để xem một cảnh nhỏ. Lần gặp đầu tiên mỗi ngày ghi một trang mới vào Sổ khách quý.'],
  ['Buckbeak', 'Buckbeak chờ con cúi chào trước. Bấm «Cúi chào», nó cúi chào lại, rồi trang mới được ghi.'],
  ['Vườn bạn bè', 'Gặp khách đang ghé vườn một người bạn cũng ghi được trang, nhưng mỗi ngày chỉ một trang dù con ghé bao nhiêu vườn. Bốn trang đầu vào bộ «Khách ở vườn bạn», sau đó vào bộ của chính vị khách đó.'],
  ['Sổ khách quý', `Sổ có ${PAGE_COUNT} trang, chia sáu bộ, mỗi bộ bốn trang: một bộ cho mỗi vị khách và một bộ cho khách gặp ở vườn bạn.`],
  ['Khung Floo', 'Đủ bốn trang của một bộ thì nhận khung Floo của bộ đó. Chạm vào bộ đó rồi bấm «Đeo khung» để đeo trên Mạng Floo.'],
  ['Phần thưởng', 'Trang và khung chỉ để trưng bày: không đổi ra Galleons, kinh nghiệm hay đồ vật, không tặng được và không bán được ở Thương hội.'],
 ])];
}

function bookTab(view, ctx) {
 const pages = new Set(view?.pages || []);
 if (ctx.open !== null) {
  const s = SETS[ctx.open], i0 = ctx.open * PAGES_PER_SET;
  const key = `hagrid-khach-${ctx.open + 1}`, fr = ctx.frame(key);
  const wear = fr?.unlocked ? iconButton(fr.worn ? 'close' : 'check', `${fr.worn ? 'Tháo' : 'Đeo'} ${fr.label} trên Mạng Floo`, () => ctx.wear(key, !fr.worn),
   {text: fr.worn ? 'Tháo khung Floo' : 'Đeo khung Floo', class: fr.worn ? 'guest-frame' : 'primary guest-frame'}) : null;
  return [el('div', {class: 'guest-book-head'}, [iconButton('arrow', 'Về Sổ khách', () => ctx.pick(null), {text: 'Sổ khách', class: 'guest-back'}), el('strong', {text: s.title})]), wear,
   el('ul', {class: 'guest-pages'}, s.pages.map((text, n) => el('li', {class: 'guest-page' + (pages.has(i0 + n) ? '' : ' is-empty')}, [
    el('b', {text: `Trang ${i0 + n + 1}`}), el('span', {text: pages.has(i0 + n) ? text : 'Chưa gặp'})])))];
 }
 const today = view?.today, here = guestHere(view, ctx.now());
 return [
  ...(today ? [el('div', {class: 'guest-today'}, [el('strong', {text: here || today.met ? `Hôm nay: ${GUEST_NAMES[today.who]}` : 'Khách hôm nay'}),
   el('small', {text: today.met ? 'Đã gặp' : here ? 'Đang ở vườn' : ctx.now() < today.from ? hoursText(today) : 'Đã về'})])] : []),
  el('div', {class: 'guest-book-count'}, [el('strong', {text: `${num(pages.size)}/${PAGE_COUNT} trang`}), el('small', {text: view?.friendMet ? 'Vườn bạn: đã ghi hôm nay' : 'Vườn bạn: chưa ghi hôm nay'})]),
  el('ul', {class: 'guest-sets'}, SETS.map((s, i) => {
   const have = s.pages.filter((_, n) => pages.has(i * PAGES_PER_SET + n)).length;
   return el('li', {}, [el('button', {type: 'button', class: 'guest-set' + (have >= PAGES_PER_SET ? ' is-full' : have ? '' : ' is-empty'), onclick: () => ctx.pick(i), 'aria-label': `${s.title} ${have}/${PAGES_PER_SET}`}, [
    art(s.art, 0.75), el('strong', {text: s.title}), el('b', {text: `${have}/${PAGES_PER_SET}`}),
    el('span', {class: 'guest-dots'}, s.pages.map((_, n) => el('i', {class: pages.has(i * PAGES_PER_SET + n) ? 'is-on' : ''}))),
    have >= PAGES_PER_SET ? el('small', {text: ctx.frame(`hagrid-khach-${i + 1}`)?.worn ? 'Đang đeo khung' : 'Khung Floo'}) : el('span'),
   ])]);
  })),
 ];
}

/** «Sổ khách quý». opts: {view() → snapshot.guests, now() → server millis, frame?: {state(key), wear(key, on)}}. */
export function openGuestBook(opts, tab = 'book') {
 const content = el('div', {class: 'soil-guide-body guest-book-body'});
 const seg = el('div', {class: 'creature-seg soil-guide-seg', role: 'tablist', 'aria-label': 'Sổ khách quý'});
 let current = tab, open = null;
 const ctx = {now: opts.now, get open() { return open; }, pick: i => { open = i; show(current); },
  // A full set's Khung Floo, worn from its page (opts.frame {state(key), wear(key, on)}).
  frame: key => opts.frame?.state(key) ?? null, wear: (key, on) => opts.frame.wear(key, on).then(() => show(current))};
 const show = id => {
  current = id;
  content.replaceChildren(...(id === 'guide' ? guideTab() : bookTab(opts.view(), ctx)));
  for (const b of seg.children) b.setAttribute('aria-selected', String(b.dataset.tab === id));
 };
 for (const [id, text] of [['book', 'Sổ khách'], ['guide', 'Hướng dẫn']]) seg.append(el('button', {type: 'button', role: 'tab', 'data-tab': id, text, onclick: () => { open = null; show(id); }}));
 const dialog = el('dialog', {class: 'owl-letter soil-guide guest-book', 'aria-labelledby': 'guestBookTitle'}, [
  el('div', {class: 'popover-heading'}, [el('h2', {id: 'guestBookTitle', text: 'Sổ khách quý'}), iconButton('close', 'Đóng', () => dialog.close(), {class: 'gp-close'})]),
  seg, content,
 ]);
 show(tab);
 (document.getElementById('gameShell') || document.body).append(dialog);
 closeOnBackdrop(dialog);
 dialog.addEventListener('close', () => dialog.remove());
 dialog.showModal();
 return {refresh: () => dialog.open && show(current)};
}

/** A meet's toast: «Trang 5/24 · Khung Floo mới», or nothing when no page was left for this visitor. */
export const guestReceiptText = r => (r && r.page !== null && r.page !== undefined ? [`Sổ khách quý · trang ${num(r.page + 1)}/${PAGE_COUNT}`, r.framed && 'Khung Floo mới'].filter(Boolean).join(' · ') : '');
