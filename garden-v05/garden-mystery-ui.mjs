// «Ai vặn cổ gà của bác Hagrid?» (owner 30/12/2026; server functions/games/garden-mystery-core.js, snapshot.mystery).
// The server counts the garden work behind each clue, says when one is ready and judges the answers. This draws what the
// story leaves in the garden (the henhouse, a clue to pick up, the rooster, Ginny, the spiders) and «Sổ điều tra».
// Loaded once a snapshot carries the story.
import {el, closeOnBackdrop} from './ui-utils.mjs?v=27.1.35';
import {iconButton, pixelIcon} from './pixel-icons.mjs?v=27.1.35';
import {clearStops, elfPose} from './garden-elves.mjs?v=27.1.35';
import {guestSpot} from './garden-guests.mjs?v=27.1.35';
import {friendFile} from './garden-friends.mjs?v=27.1.35';
import {MYSTERY_SCENE, mysteryPicture} from './mystery-art.mjs?v=27.1.35';

const GINNY_ASKS = 2; // from chapter 3 on it is Ginny who stands there when the question comes
const GINNY_CLUES = ['ginny', 'lamp']; // the clues that are a meeting with her

/** What the story puts in the garden now; null before level 10. */
export function mysteryScene(view) {
  if (!view || view.opensAt) return null;
  const {ch, over, open, found, clue} = view, asks = Boolean(view.ask), ready = clue?.ready === true, meets = ready && GINNY_CLUES.includes(clue.id);
  return {
    away: view.away, news: !over && (!open || asks),
    rooster: over || (ch === 2 && open && found === 0),
    spiders: ch === 2 && open && found >= 2,
    ginny: meets || (asks && ch >= GINNY_ASKS), meets,
    clue: ready && !meets ? found : null,
  };
}

// Everything stands on free grass by the cottage; whatever the player builds there first keeps its place. The henhouse
// stands beside bác Hagrid, in front of the day's visitor (Buckbeak hid it and took its taps), or by the steps when that ground is taken.
const COOP = {col: -2, row: 6, cols: 2, rows: 2}, COOP_FRONT = {...COOP, col: 1, row: 6}, one = (col, row) => ({col, row, cols: 1, rows: 1});
// Clues lie in the row by the south fence, where nothing stands in front of them.
const CLUE_HOMES = [[4, 8], [6, 8], [-1, 8], [8, 8]];
/** Where the story's things stand. `problemAt(col, row, size)`: '' when a size × size piece may stand there. */
export function mysterySpots(scene, problemAt, taken = []) {
  const used = [...taken], find = home => guestSpot((c, r) => problemAt(c, r, home.cols), used, home);
  const keep = spot => { if (spot) used.push(spot); return spot; }, at = home => { const spot = keep(find(home)); return spot && [spot.col, spot.row]; };
  const west = find(COOP), coop = keep(west?.col === COOP.col && west.row === COOP.row ? west : find(COOP_FRONT));
  return {
    coop,
    rooster: scene.rooster ? [at(one(0, 8)), at(one(-1, 8))].filter(Boolean) : [], // in a phone's first view
    ginny: scene.ginny ? at(one(0, 8)) : null,
    clue: scene.clue === null ? null : at(one(...CLUE_HOMES[scene.clue])),
  };
}

const GINNY = {width: 80, height: 80, pivotX: 40, pivotY: 76, bounds: {x: 11, y: 8, w: 58, h: 69}, file: friendFile('ginny', 'idle')};
const PAW = ['..##.##..', '..##.##..', '##.....##', '##.###.##', '..#####..', '..#####..', '...###...'];
const CALL = ['...###...', '...###...', '...###...', '....#....', '....#....', '.........', '...###...'];
/** A parchment tag that bobs over something to tap; drawn over everything, so a crowded garden cannot hide it. */
const tag = ([x, y], lift, clock, glyph) => ({kind: 'fx', xy: [x, y + 300], draw: ctx => {
  const left = x - 13, top = y - lift - 22 + Math.round(2 * Math.sin(clock / 260)), box = (color, dx, dy, w, h) => { ctx.fillStyle = color; ctx.fillRect(left + dx, top + dy, w, h); };
  box('#231F2E', 1, 0, 24, 22); box('#231F2E', 0, 1, 26, 20); box('#231F2E', 9, 22, 8, 2); box('#231F2E', 11, 24, 4, 2);
  box('#F5D69A', 2, 2, 22, 18); box('#F5D69A', 11, 20, 4, 3);
  glyph.forEach((line, r) => [...line].forEach((c, i) => { if (c === '#') box('#8B4A3F', 4 + i * 2, 4 + r * 2, 2, 2); }));
}});
/** Eight spiders in a file along the west fence, off to the Forest. */
function spiders(iso, clock) {
  const [ax, ay] = iso(-4.6, 0), [bx, by] = iso(-4.6, 9);
  return {kind: 'fx', xy: [ax, ay], draw: ctx => {
    ctx.fillStyle = '#231F2E';
    for (let i = 0; i < 8; i++) {
      const k = (clock / 14000 + i * 0.045) % 1, x = Math.round(ax + (bx - ax) * k), y = Math.round(ay + (by - ay) * k), step = Math.floor(clock / 140 + i) % 2;
      ctx.fillRect(x - 2, y - 2, 4, 3); ctx.fillRect(x - 4, y - 1 - step, 2, 1); ctx.fillRect(x + 2, y - 2 + step, 2, 1); ctx.fillRect(x - 3, y + 1, 1, 1 + step); ctx.fillRect(x + 2, y + 1, 1, 2 - step);
    }
  }};
}

/** The scene's things, drawn and picked like gia tinh (ids `mystery-*`); returns the tags and spiders. */
export function mysteryObjects(iso, scene, spots, elves, {clock = 0, night = false, cheering = {}, blocked = []} = {}) {
  const at = (col, row) => iso(col, row).map(Math.round), fx = [];
  const stand = (id, [col, row], asset, extra = {}) => { const xy = at(col, row); elves.push({kind: 'elf', id: `mystery-${id}`, still: true, feet: [col, row], xy, flip: false, asset, ...extra}); return xy; };
  if (spots.coop) {
    const {col, row} = spots.coop, xy = stand('coop', [col + 0.5, row + 0.5], MYSTERY_SCENE.henhouse, {cellA: [col - 0.5, row - 0.5], cellB: [col + 1.5, row + 1.5]});
    if (scene.news && !spots.ginny) fx.push(tag(xy, 58, clock, CALL));
  }
  if (scene.rooster && spots.rooster.length) {
    const [a, b = a] = spots.rooster, stops = clearStops([[...a, 'peck', 3400], [...b, 'idle', 2200], [...b, 'crow', 1500], [...b, 'peck', 2600]], blocked) ?? [[...a, 'idle', 1]];
    let [col, row, pose, flip] = night ? [...a, 'sleep', false] : elfPose('rooster', clock, stops);
    if (cheering['mystery-rooster']) pose = 'crow';
    stand('rooster', [col, row], MYSTERY_SCENE[`rooster-${pose}`], {flip, sayLift: 40});
  }
  if (spots.ginny) { // she is in one place at a time: today's visit of hers waits
    const visit = elves.findIndex(e => e.id === 'ginny');
    if (visit >= 0) elves.splice(visit, 1);
    const xy = stand('ginny', spots.ginny, GINNY);
    fx.push(tag(xy, 74, clock, CALL));
  }
  if (spots.clue) { const xy = stand('clue', spots.clue, MYSTERY_SCENE.notebook, {big: true}); fx.push(tag(xy, 26, clock, PAW)); }
  if (scene.spiders && clock > 0) fx.push(spiders(iso, clock));
  return fx;
}

const img = (id, size, cls = 'mystery-art') => el('img', {src: mysteryPicture(id), alt: '', width: size, height: size, draggable: 'false', class: cls});
const GIFTS = {water: ['water', 'Nước tưới'], boost: ['boost', 'Nước phép'], spring: ['pond', 'Nước suối thần']};
/** {water: 3} and the chapter's House Cup points as chips. */
export const giftChips = (gift = {}, cup = 0) => el('div', {class: 'guest-scene-foot mystery-gifts'}, [
  ...Object.entries(gift).map(([id, n]) => el('span', {class: 'guest-page-chip'}, [pixelIcon(GIFTS[id][0], 1), el('span', {text: `${n} ${GIFTS[id][1]}`})])),
  cup ? el('span', {class: 'guest-page-chip'}, [pixelIcon('trophy', 1), el('span', {text: `${cup} điểm Cúp Nhà`})]) : null]);
/** The chapter's letter, as showHagridLetter takes it. */
export const mysteryLetter = ({from, letter}) => ({greeting: 'Con thân mến!', mode: 'gift', letter: {paragraphs: letter, signature: from === 'Bác Hagrid' ? 'Hagrid' : from}});

function openDialog(cls, title, children) {
  const dialog = el('dialog', {class: `owl-letter ${cls}`, 'aria-label': title}, [
    el('div', {class: 'popover-heading'}, [el('h2', {text: title}), iconButton('close', 'Đóng', () => dialog.close(), {class: 'gp-close'})]), ...children]);
  (document.getElementById('gameShell') || document.body).append(dialog);
  closeOnBackdrop(dialog);
  dialog.addEventListener('close', () => dialog.remove());
  dialog.showModal();
  return dialog;
}

/** A clue just picked up: receipt.mystery of `look`. */
export function showClue({clue, found, total, gift}, openBook) {
  const dialog = openDialog('guest-scene mystery-found', clue.name, [
    el('div', {class: 'guest-scene-art'}, [img(clue.id, 112)]), el('p', {class: 'guest-scene-line', text: clue.text}), giftChips(gift),
    iconButton('book', 'Sổ điều tra', () => { dialog.close(); openBook(); }, {text: found === total ? 'Đủ dấu rồi, trả lời thôi' : `Cất vào sổ (${found}/${total})`, class: 'primary mystery-wide'})]);
  return dialog;
}

const ASK_ART = ['henhouse', 'shoe', 'crow', 'tea', 'box']; // the picture beside each chapter's question
const read = new Map(); // closed chapters, kept for this visit

/**
 * «Sổ điều tra». ctx: {view() → snapshot.mystery, act(command) → receipt.mystery | null, letter(options), go(route),
 * toClue() → true when the clue lies in the garden and the camera went there}.
 */
export function openNotebook(ctx) {
  const seg = el('div', {class: 'creature-seg soil-guide-seg', role: 'tablist', 'aria-label': 'Chương'}), body = el('div', {class: 'soil-guide-body mystery-body'});
  const now = () => ctx.view(), last = () => now().chapters.length - 1;
  let page = Math.min(now().ch, last()), clueAt = null, pointed = null, said = null, busy = false, won = null;
  const act = command => { if (busy) return Promise.resolve(null); busy = true; return ctx.act(command).finally(() => { busy = false; }); };
  const cell = (cls, children) => el('section', {class: `mystery-cell ${cls}`}, children);
  const wide = (icon, text, run) => iconButton(icon, text, run, {text, class: 'primary mystery-wide'});

  const head = c => el('div', {class: 'mystery-head'}, [el('div', {}, [el('small', {text: c.when}), el('strong', {text: c.title})]),
    iconButton('letter', 'Đọc lại thư', () => ctx.letter(mysteryLetter(c)), {text: 'Thư', class: 'works-letter'})]);
  const clueRow = (clues, total) => el('div', {class: 'mystery-clues'}, Array.from({length: total}, (_, i) => {
    const clue = clues[i];
    if (!clue) return el('span', {class: 'mystery-clue is-empty', 'aria-label': 'Chưa tìm ra'}, [pixelIcon('paw', 2)]);
    return el('button', {type: 'button', class: 'mystery-clue', 'aria-pressed': String(clueAt === i), 'aria-label': clue.name, onclick: () => { clueAt = clueAt === i ? null : i; draw(); }}, [img(clue.id, 56)]);
  }));
  const clueText = clue => clue && cell('', [el('strong', {text: clue.name}), el('p', {text: clue.text})]);

  /** From level 500 a clue asks for a full garden's work: how far it is. */
  const meter = ({n, of}) => el('div', {class: 'mystery-meter', role: 'progressbar', 'aria-label': 'Việc cho dấu này', 'aria-valuemin': '0', 'aria-valuenow': String(n), 'aria-valuemax': String(of)}, [
    el('div', {class: 'gp-meter'}, [el('span', {style: `width:${Math.round(100 * n / of)}%`})]), el('b', {text: `${n}/${of}`})]);

  function hunt(view) {
    const {clue} = view;
    if (clue.ready) return cell('is-ready', [el('strong', {text: 'Con Fang tìm ra dấu mới!'}), wide('paw', 'Tới coi', async () => {
      if (ctx.toClue()) { dialog.close(); return; }
      const found = await act({op: 'look'}); // no free grass left for it: picked up from here
      if (found) { dialog.close(); ctx.found(found); }
    })]);
    if (clue.tomorrow) return cell('', [el('strong', {text: 'Hôm nay đủ hai dấu rồi'}), el('p', {text: 'Mai con Fang dò tiếp.'})]);
    return cell('', [el('p', {text: clue.hint}), clue.count ? meter(clue.count) : null,
      clue.night && !clue.awake ? el('small', {text: 'Chờ tới 18 giờ.'}) : clue.warm && !clue.count ? el('small', {text: 'Con Fang hửi thấy rồi, làm thêm chút nữa.'}) : null,
      pointed === clue.id ? wide('arrow', clue.where, () => { dialog.close(); ctx.go(clue.route); })
        : iconButton('paw', 'Nhờ con Fang chỉ chỗ', () => { pointed = clue.id; draw(); }, {text: 'Nhờ con Fang chỉ chỗ', class: 'mystery-wide'})]);
  }

  async function choose(view, pick) {
    const c = page, r = await act({op: 'answer', pick});
    if (!r) return;
    if (!r.right) said = r.text;
    else {
      read.set(c, {...view.chapter, chapter: c + 1, ask: view.ask.text, picked: view.ask.options[pick], text: r.text});
      said = null; clueAt = null; won = r;
    }
    draw(true);
  }
  const question = (text, children) => cell('mystery-ask', [el('div', {class: 'mystery-ask-head'}, [img(ASK_ART[page], 56), el('strong', {text})]), ...children]);
  const ask = view => question(view.ask.text, [
    said ? el('p', {role: 'status', text: said}) : null,
    ...view.ask.options.map((text, i) => el('button', {type: 'button', class: 'mystery-option', text, disabled: view.ask.missed.includes(i), onclick: () => choose(view, i)}))]);

  function closed(c) {
    const done = won?.chapter === page + 1 ? won : null;
    return [head(c), clueRow(c.clues, c.clues.length), clueText(c.clues[clueAt]),
      question(c.ask, [el('b', {text: c.picked}), el('p', {text: c.text}), done ? giftChips(done.gift, done.cup) : null]),
      done && !done.over ? wide('letter', 'Chương sau', () => turn(page + 1)) : null];
  }
  let loading = false;
  /** Fetches the closed chapter on show; another call on its way makes the server say no, so it asks up to three times. */
  async function load() {
    if (loading) return;
    loading = true;
    for (let tries = 0; dialog.open && page < now().ch && !read.has(page); tries++) {
      if (tries === 3) { dialog.close(); break; }
      if (tries) await new Promise(resolve => setTimeout(resolve, 900));
      const r = await act({op: 'read', chapter: page + 1});
      if (r) { read.set(r.chapter - 1, r); tries = -1; }
    }
    loading = false;
    if (dialog.open) draw();
  }
  function content() {
    const view = now();
    if (page < view.ch) {
      const c = read.get(page);
      if (c) return closed(c);
      load();
      return [el('p', {class: 'mystery-wait', text: 'Đang lật sổ…'})];
    }
    if (!view.open) return [cell('mystery-sealed', [img('henhouse', 112), el('small', {text: view.chapter.when}), el('strong', {text: view.chapter.title}),
      wide('envelope', view.chapter.from === 'Bác Hagrid' ? 'Mở thư bác Hagrid' : `Mở thư ${view.chapter.from.toLowerCase().replace('sprout', 'Sprout')}`, async () => {
        const letter = mysteryLetter(view.chapter);
        if (await act({op: 'open'})) { draw(true); ctx.letter(letter); }
      })])];
    return [head(view.chapter), clueRow(view.chapter.clues, view.total), clueText(view.chapter.clues[clueAt]), view.ask ? ask(view) : hunt(view)];
  }
  function draw(top = false) {
    const view = now();
    if (!view || view.opensAt) { dialog.close(); return; }
    seg.replaceChildren(...view.chapters.map((title, i) => el('button', {type: 'button', role: 'tab', 'aria-selected': String(i === page), 'aria-label': title ? `Chương ${i + 1}: ${title}` : `Chương ${i + 1}, chưa mở`, text: String(i + 1), disabled: !title, onclick: () => turn(i)})));
    body.replaceChildren(...content().filter(Boolean));
    if (top) body.scrollTop = 0;
  }
  function turn(to) { page = to; clueAt = null; said = null; draw(true); }
  const dialog = openDialog('soil-guide mystery-book', 'Sổ điều tra', [seg, body]);
  draw();
  return {dialog, refresh: () => dialog.open && draw()};
}
