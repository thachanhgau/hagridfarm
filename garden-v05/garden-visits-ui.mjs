// «Thăm vườn» of real members (owner decision 19/10/2026, server callable visitHagridGarden):
// from level 10 the Thăm vườn panel lists recent member gardens; «Ghé thăm» draws one in the
// tour mode (read only) and «Chăm giúp» takes 15 minutes off its growing crops, 3 gardens a day.
// Owner 01/11/2026: one grid of bare rows, gardens that can be helped first, «Thăm liên tục» walks
// them one after another from the banner (‹ ›), the host is told who helped, and a burning garden shows it.
import {el, button, closeOnBackdrop, num} from './ui-utils.mjs?v=27.1.43';
import {FIRE_SHEETS,fireTimeLeft} from './garden-fire.mjs?v=27.1.43';
import {runtimeImageUrl} from './runtime-image-url.mjs?v=27.1.43';
import {pixelIcon} from './pixel-icons.mjs?v=27.1.43';
import {sceneEvent} from './garden-events.mjs?v=27.1.43';
import {springPlace} from './spring-products.mjs?v=27.1.43';

export const VISIT_ART = Object.freeze({hearth: 'environment/visit/floo-hearth.png', ring: 'environment/visit/portal-ring.png'});

/** A member's garden in the shape the tour mode draws (garden-tour.mjs buildHonorGardenSnapshot).
 * The scene is the host's own choice (server decorations.scene), never the visitor's; a host who never picked one gets the defaults. */
export function buildVisitSnapshot(visit) {
  const name = visit.username || 'Thành viên', scene = visit.decorations?.scene;
  const gardenName = typeof visit.gardenName === 'string' ? visit.gardenName.trim() : '';
  return {
    tour: {id: 'visit:' + visit.uid, member: true, uid: visit.uid, ownerName: name, gardenName, level: visit.level, title: gardenName || ('Vườn của ' + name)},
    visit,
    state: visit.progression,
    decorations: visit.decorations,
    decorationRotations: visit.progression?.decorationRotations || {},
    creatureFacings: {},
    atmosphereMode: scene?.atmosphere || 'day',
    weatherMode: scene?.weather || 'clear',
    eventMode: sceneEvent(scene) || 'none',
    place: springPlace(scene?.place),
  };
}

const canHelp = v => !v.helped && v.growing > 0;
/** Helpable gardens first (most growing crops first), then the rest in the server's order. */
export function visitOrder(rows) {
  return rows.map((v, i) => [v, i]).sort(([a, i], [b, j]) => (canHelp(b) - canHelp(a)) || (canHelp(a) ? (b.growing - a.growing) : 0) || (i - j)).map(([v]) => v);
}

/** The next garden from `uid` in `queue` (dir 1 or -1), preferring one that can still be helped. */
export function nextVisit(queue, uid, dir = 1) {
  if (!queue.length) return null;
  const at = queue.findIndex(v => v.uid === uid);
  for (let step = 1; step <= queue.length; step += 1) {
    const v = queue[(at + dir * step + queue.length * step) % queue.length];
    if (v.uid !== uid && canHelp(v)) return v;
  }
  const v = queue[(at + dir + queue.length) % queue.length];
  return v && v.uid !== uid ? v : null;
}

// The frame runs on the cookie-less game host (media.hpvn-archive.net), where '/forum-images/…' is a 404 and Storage
// answers 403: archive avatars load only from the site's own /media with the member's cookie (lib/archiveMediaUrls.ts).
const SITE = (() => { try { return new URL(document.referrer).origin; } catch { return ''; } })();
const STORAGE = 'https://firebasestorage.googleapis.com/v0/b/hpvnn-archive.firebasestorage.app/o';
export function avatarSrc(url, site = SITE) {
  if (typeof url !== 'string' || !url) return '';
  if (url.startsWith(STORAGE + '/')) return site + '/media' + url.slice(STORAGE.length);
  if (!url.startsWith('/forum-images/avatars/')) return url;
  let path = url.slice(1);
  try { path = decodeURIComponent(path); } catch {}
  return `${site}/media/${encodeURIComponent('archive-media/v1/' + path)}?alt=media`;
}

function initial(name) {
  return el('span', {class: 'visit-avatar', 'aria-hidden': 'true', text: (name || '?').trim().charAt(0).toUpperCase()});
}

export function avatar(name, url) {
  const src = avatarSrc(url);
  return src ? el('img', {class: 'visit-avatar', src, alt: '', onerror: e => e.target.replaceWith(initial(name))}) : initial(name);
}

const art = file => `url("${runtimeImageUrl(file)}")`;
const STATUS0 = v => v.fire ? ['is-fire', 'Đang cháy'] : v.helped ? ['is-helped', 'Đã giúp'] : v.growing > 0 ? ['can-help', `${v.growing} cây đang lớn`] : ['', 'Chưa có cây'];
/** A tile's state and status line; the ♥ count rides along when the garden has any (owner 21/11/2026). */
export function tileStatus(v) {
  const [state, text] = STATUS0(v);
  return [state, v.likes > 0 ? `${text} · ♥ ${v.likes}` : text];
}
const STATUS = tileStatus;

/** One garden as a Floo portal in its own cell: avatar in a vine ring, level on the ring, ♥ chip on the corner,
 * status as a chip; tap to fly there. */
export function portalTile(v, onVisit, {state: forcedState, text: forcedText} = {}) {
  const [state, text] = forcedState !== undefined ? [forcedState, forcedText] : STATUS0(v);
  return el('button', {type: 'button', class: `visit-tile ${state}`, role: 'listitem', onclick: onVisit, 'data-visit': v.uid, 'aria-label': `${v.username || 'Thành viên'}, cấp ${v.level}, ${text}${v.likes ? `, ${v.likes} tim` : ''}`}, [
    el('span', {class: 'visit-portal'}, [
      avatar(v.initialOf || v.username, v.avatarUrl),
      el('img', {class: 'visit-ring', src: VISIT_ART.ring, alt: '', onerror: e => e.target.remove()}),
      v.fire ? el('span', {class: 'visit-flame', 'aria-hidden': 'true'}) : null,
      el('span', {class: 'visit-level', text: String(v.level)}),
      v.likes > 0 ? el('span', {class: 'visit-heart', 'aria-hidden': 'true'}, [pixelIcon('heart', 1), el('b', {text: String(v.likes)})]) : null,
      goldHeartChip(v.goldHearts),
    ]),
    el('strong', {class: 'visit-tile-name', text: v.username || 'Thành viên'}),
    v.gardenName ? el('small', {class: 'visit-tile-garden', text: v.gardenName}) : null,
    el('small', {class: 'visit-status', text}),
  ].filter(Boolean));
}

let lastTab = 'recent'; // the panel re-renders after a wallet write (a «Giúp»); it reopens on the tab the member was on
export const VISIT_TABS = Object.freeze([['recent', 'Gần đây'], ['friends', 'Bạn vườn'], ['visitors', 'Ai ghé tôi'], ['liked', 'Nhiều tim']]);
const EMPTY = {recent: 'Chưa có vườn nào khác.', friends: 'Chưa có bạn vườn.', visitors: 'Chưa ai ghé vườn con.', liked: 'Chưa vườn nào được thả tim.', search: 'Không thấy thành viên này.'};

const KIND_ICON = {help: 'care', note: 'quill', like: 'heart', 'fire-out': 'water', visit: 'floo', gift: 'chest', thanks: 'heart_gold', trade: 'shop'};

/** «Tim vàng» (Cú nhờ việc, 22/11/2026): a helper's count on the garden card, show-off only. Null at 0. */
export function goldHeartChip(n) {
  return n > 0 ? el('span', {class: 'visit-gold', role: 'img', 'aria-label': `${n} tim vàng`, title: `${n} tim vàng`}, [pixelIcon('heart_gold', 1), el('b', {text: String(n)})]) : null;
}
/** The owl mail block inside the Floo hero: count, the latest senders, the newest note; tap opens «Hòm thư cú». */
function mailBlock(unread, recent, openMail, gifts = 0) {
  const note = recent.find(m => m.kind === 'note' && m.text);
  const people = [...new Map(recent.map(m => [m.name, m])).values()].slice(0, 3);
  return el('button', {type: 'button', class: 'visit-mail' + (unread || gifts ? ' has-unread' : ''), 'data-open-mail': 'true', onclick: openMail, 'aria-label': ['Hòm thư cú', unread && `${unread} thư mới`, gifts && `${gifts} quà chờ nhận`].filter(Boolean).join(', ')}, [
    el('span', {class: 'visit-mail-owl'}, [pixelIcon('owl', 3), unread || gifts ? el('b', {class: 'visit-mail-badge', text: String(unread || gifts)}) : null]),
    el('span', {class: 'visit-mail-copy'}, [
      el('strong', {text: 'Hòm thư cú'}),
      el('small', {text: [unread && `${unread} thư mới`, gifts && `${gifts} quà chờ nhận`].filter(Boolean).join(' · ') || (recent.length ? 'Không có thư mới' : 'Chưa có thư')}),
      note ? el('q', {class: 'visit-mail-quote', text: `${note.name}: ${note.text}`}) : null,
    ]),
    people.length ? el('span', {class: 'visit-stack', 'aria-hidden': 'true'}, people.map(m => avatar(m.name, m.avatarUrl))) : null,
  ]);
}

/** Panel section: «Hòm thư cú», then (from the visit level) the Floo hearth (helps left, gardens waiting, «Bay Floo»),
 * today's helpers, one segmented row Gần đây · Bạn vườn · Ai ghé tôi · Nhiều tim, a name search and the portal grid.
 * `load(data)` calls the visit callable with {tab} or {q}. */
export function renderMemberVisits({level, visitLevel = 10, load, onVisit, helpers = [], mailUnread = 0, mailRecent = [], giftsWaiting = 0, openMail = null, asks = null}) {
  const root = el('section', {class: 'member-visits'});
  root.style.setProperty('--hearth', art(VISIT_ART.hearth));
  root.style.setProperty('--flame', art(FIRE_SHEETS.small.file));
  const mail = openMail ? mailBlock(mailUnread, mailRecent, openMail, giftsWaiting) : null;
  if (level < visitLevel) {
    root.append(el('div', {class: 'visit-hero is-locked'}, [mail, el('div', {class: 'visit-hero-copy'}, [el('b', {text: `Cấp ${visitLevel}`}), el('span', {text: 'mở Thăm vườn'})])]));
    return root;
  }
  const side = el('div', {class: 'visit-hero-side'}, [el('div', {class: 'visit-hero-copy'}, [el('b', {text: '…'}), el('span', {text: 'lượt chăm giúp'})])]);
  const hero = el('div', {class: 'visit-hero'}, [mail, side]);
  root.append(hero);
  if (helpers.length) {
    const names = [...new Map(helpers.map(h => [h.name, h])).values()];
    root.append(el('div', {class: 'visit-helpers'}, [
      el('span', {class: 'visit-stack', 'aria-hidden': 'true'}, names.slice(0, 4).map(h => avatar(h.name))),
      el('span', {class: 'visit-name'}, [el('strong', {text: helperNames(helpers)}), el('small', {text: 'chăm giúp hôm nay'})]),
      el('b', {class: 'visit-bonus', text: `+${helpers.length * 15} phút`}),
    ]));
  }
  let tab = 'recent', timer = 0, ticket = 0;
  const seg = el('div', {class: 'creature-seg visit-seg', role: 'tablist', 'aria-label': 'Danh sách vườn'});
  const search = el('input', {type: 'search', class: 'visit-search', placeholder: 'Tìm tên thành viên', 'aria-label': 'Tìm vườn theo tên thành viên', maxlength: '40', autocomplete: 'off', enterkeyhint: 'search'});
  const grid = el('div', {class: 'visit-grid', role: 'list'});
  const ghosts = () => Array.from({length: 6}, () => el('span', {class: 'visit-tile is-ghost', 'aria-hidden': 'true'}, [el('span', {class: 'visit-portal'})]));
  const show = data => {
    const mine = ++ticket;
    grid.setAttribute('aria-busy', 'true');
    grid.replaceChildren(...ghosts());
    load(data).then(res => {
      if (mine !== ticket) return; // a newer tab or search answered first
      const rows = visitOrder(res?.visits || []), waiting = rows.filter(canHelp), left = res.helpsLeft ?? 0;
      const go = waiting.length && left > 0;
      side.replaceChildren(
        el('div', {class: 'visit-hero-copy'}, [el('b', {text: String(left)}), el('span', {text: 'lượt chăm giúp'}), el('small', {text: `${waiting.length} vườn đang chờ`})]),
        button(go ? 'Bay Floo' : left > 0 ? 'Chưa vườn nào cần' : 'Hết lượt hôm nay', () => onVisit(waiting[0].uid, rows), {class: 'primary visit-hero-go', disabled: !go, 'data-visit-run': 'true'}),
      );
      grid.removeAttribute('aria-busy');
      grid.classList.toggle('is-asks', data.tab === 'asks');
      if (data.tab === 'asks' && asks) { grid.replaceChildren(...asks(res, () => show(data))); return; } // «Nhờ giúp» (garden-ask-ui)
      const shown = data.tab === 'liked' ? [...rows].sort((a, b) => (b.likes || 0) - (a.likes || 0)) : rows;
      grid.replaceChildren(...(shown.length ? shown.map(v => portalTile(v, () => onVisit(v.uid, shown))) : [el('p', {class: 'meta', text: EMPTY[data.q ? 'search' : data.tab]})]));
    }).catch(e => { if (mine === ticket) { grid.removeAttribute('aria-busy'); grid.replaceChildren(el('p', {class: 'meta', text: e.message || 'Chưa tải được danh sách vườn.'})); } });
  };
  const pick = id => {
    tab = id; lastTab = id; search.value = '';
    for (const b of seg.children) b.setAttribute('aria-selected', String(b.dataset.tab === id));
    show({tab});
  };
  for (const [id, text] of asks ? [...VISIT_TABS, ['asks', 'Nhờ giúp']] : VISIT_TABS) seg.append(el('button', {type: 'button', role: 'tab', 'data-tab': id, text, onclick: () => pick(id)}));
  search.addEventListener('input', () => {
    clearTimeout(timer);
    const q = search.value.trim();
    timer = setTimeout(() => {
      if (q.length >= 2) { for (const b of seg.children) b.setAttribute('aria-selected', 'false'); show({q}); }
      else if (!q) pick(tab);
    }, 350);
  });
  root.append(el('div', {class: 'visit-filter'}, [seg, search]), grid);
  pick(lastTab === 'asks' && !asks ? 'recent' : lastTab);
  return root;
}

/** Minutes, hours or days since `at`. */
export function timeAgo(at, now = Date.now()) {
  const m = Math.max(0, Math.floor((now - at) / 60_000));
  if (m < 1) return 'vừa xong';
  if (m < 60) return `${m} phút trước`;
  if (m < 1440) return `${Math.floor(m / 60)} giờ trước`;
  return `${Math.floor(m / 1440)} ngày trước`;
}

/** What one letter says after the sender's name; `label(item)` names a gift (garden-gift-ui giftLabel). */
export function mailLine(m, label = id => id) {
  switch (m.kind) {
    case 'gift': return m.ask ? `gửi ${m.qty} ${label(m.item)} giúp việc con nhờ` : `tặng ${m.qty} ${label(m.item)}`;
    case 'thanks': return `cảm ơn con đã gửi ${m.qty} ${label(m.item)}` + (m.cup > 0 ? ` · +${m.cup} điểm Cúp Nhà` : '') + (m.heart ? ' · một tim vàng' : '');
    case 'help': return 'chăm giúp vườn · cây chín sớm 15 phút';
    case 'note': return `nhắn: «${m.text || ''}»`;
    case 'like': return 'thả tim vườn con';
    case 'fire-out': return m.price ? `dập lửa giúp · ${m.price} G` : 'dập lửa giúp';
    case 'trade': {
      const fmt = goods => Object.entries(goods || {}).map(([id, n]) => `${num(n)} ${label(id)}`).join(', ');
      return m.tradeKind === 'sale'
        ? `mua ${m.summary || fmt(m.give)} ở Thương hội · nhận ${num(m.received || 0)} G`
        : `đổi ${m.wantSummary || fmt(m.want)} lấy ${m.summary || fmt(m.give)} ở Thương hội`;
    }
    default: return 'ghé xem vườn';
  }
}

/** «Hôm nay», «Hôm qua» or the date (Vietnam time) a letter came. */
export function dayLabel(at, now = Date.now()) {
  const key = t => new Date(t + 7 * 3_600_000).toISOString().slice(0, 10);
  if (key(at) === key(now)) return 'Hôm nay';
  if (key(at) === key(now - 86_400_000)) return 'Hôm qua';
  const [, m, d] = key(at).split('-');
  return `${Number(d)}/${Number(m)}`;
}

/** Avatar with the letter's kind as a small pixel badge on its corner. */
function mailAvatar(m) {
  return el('span', {class: 'visit-mail-face'}, [avatar(m.name, m.avatarUrl), KIND_ICON[m.kind] ? el('span', {class: 'visit-mail-kind is-' + m.kind}, [pixelIcon(KIND_ICON[m.kind], 1)]) : null]);
}

export function sheet(id, title, onClose) {
  const body = el('div', {class: 'visit-sheet-body'});
  const status = el('p', {class: 'visit-sheet-status', role: 'status', 'aria-live': 'polite'});
  const dialog = el('dialog', {class: 'owl-letter soil-guide visit-sheet', 'aria-labelledby': id}, [
    el('div', {class: 'popover-heading'}, [el('h2', {id, text: title}), iconButton('close', 'Đóng', () => dialog.close(), {class: 'gp-close'})]),
    body, status,
  ]);
  (document.getElementById('gameShell') || document.body).append(dialog);
  closeOnBackdrop(dialog);
  dialog.addEventListener('close', () => { dialog.remove(); onClose?.(); });
  dialog.showModal();
  return {dialog, body, status};
}

/** «Hòm thư cú»: every letter as its own cell, newest first; «Ghé lại» flies there, notes can be deleted.
 * `call(data)` is the visit callable; opening it marks the mail read. */
export function openMailbox({call, onVisit = null, onRead = null, now = () => Date.now(), giftLabel = id => id, onGift = null, onClaimed = null}) {
  const {dialog, body, status} = sheet('visitMailTitle', 'Hòm thư cú');
  body.replaceChildren(el('p', {class: 'meta', text: 'Đang mở hòm thư…'}));
  let fresh = null; // letters not opened before this visit to the mailbox: the first `unreadBefore`
  const render = res => {
    const mail = res?.mail || [];
    if (fresh === null) fresh = new Set(mail.slice(0, res?.unreadBefore || 0).map(m => m.seq));
    const groups = [];
    for (const m of mail) {
      const label = dayLabel(m.at, now());
      if (groups.at(-1)?.label !== label) groups.push({label, rows: []});
      groups.at(-1).rows.push(m);
    }
    const cell = m => el('li', {class: 'visit-mail-cell is-' + m.kind + (fresh.has(m.seq) ? ' is-new' : ''), 'data-mail': m.seq}, [
      mailAvatar(m),
      el('span', {class: 'visit-mail-copy'}, [
        el('span', {class: 'visit-mail-head'}, [el('strong', {text: m.name || 'Thành viên'}), fresh.has(m.seq) ? el('b', {class: 'visit-mail-new', text: 'mới'}) : null, el('small', {text: timeAgo(m.at, now())})]),
        m.kind === 'note' ? el('q', {class: 'visit-bubble', text: m.text || ''}) : el('span', {text: mailLine(m, giftLabel)}),
        m.kind === 'gift' && m.text ? el('q', {class: 'visit-bubble', text: m.text}) : null,
      ]),
      el('span', {class: 'visit-mail-actions'}, m.kind === 'gift' ? [
        m.claimed ? el('b', {class: 'visit-mail-got', text: 'Đã nhận'}) : button('Nhận', () => claim(m), {class: 'primary', 'data-mail-claim': m.seq}),
        m.claimed && onGift ? button('Tặng lại', () => { dialog.close(); onGift(m.uid, m.name); }, {'data-mail-gift': m.uid}) : null,
        m.claimed ? button('Xoá', () => remove(m.seq), {class: 'visit-mail-delete', 'data-mail-delete': m.seq}) : null,
      ] : [
        onVisit ? button('Ghé lại', () => { dialog.close(); onVisit(m.uid); }, {'data-mail-visit': m.uid}) : null,
        m.kind === 'note' ? button('Xoá', () => remove(m.seq), {class: 'visit-mail-delete', 'data-mail-delete': m.seq}) : null,
      ]),
    ]);
    body.replaceChildren(
      el('div', {class: 'visit-mail-summary'}, [
        el('span', {}, [pixelIcon('envelope', 1), el('b', {text: String(mail.length)}), ' thư']),
        el('span', {}, [pixelIcon('heart', 1), el('b', {text: String(res?.likes || 0)}), ' tim']),
        res?.goldHearts > 0 ? el('span', {}, [pixelIcon('heart_gold', 1), el('b', {text: String(res.goldHearts)}), ' tim vàng']) : null,
        el('span', {}, [pixelIcon('quill', 1), el('b', {text: String(mail.filter(m => m.kind === 'note').length)}), ' lời nhắn']),
        el('span', {}, [pixelIcon('chest', 1), el('b', {text: String(mail.filter(m => m.kind === 'gift' && !m.claimed).length)}), ' quà chờ nhận']),
      ]),
      ...(mail.length ? groups.map(g => el('section', {class: 'visit-mail-day'}, [el('h3', {text: g.label}), el('ul', {class: 'visit-mail-list'}, g.rows.map(cell))]))
        : [el('p', {class: 'meta', text: 'Hòm thư đang trống.'})]),
    );
  };
  async function claim(m) {
    try { const res = await call({claimGift: m.seq}); render(res); status.textContent = `Đã nhận ${res.gift.qty} ${giftLabel(res.gift.item)} vào Kho.`; onClaimed?.(res); }
    catch (e) { status.textContent = e.message; }
  }
  async function remove(seq) {
    try { render(await call({deleteMail: seq})); status.textContent = 'Đã xoá lời nhắn.'; } catch (e) { status.textContent = e.message; }
  }
  call({mail: true}).then(res => { render(res); onRead?.(res); }).catch(e => { body.replaceChildren(); status.textContent = e.message || 'Chưa mở được hòm thư.'; });
  return dialog;
}

/** «Sổ lưu bút» of the garden being visited: the newest notes, then one box to leave today's note.
 * `send(text)` resolves to the new visit (or throws the server's refusal). */
export function openGuestbook({visit, send, now = () => Date.now(), max = 120}) {
  const name = visit.username || 'Thành viên';
  const {body, status} = sheet('visitGuestTitle', `Sổ lưu bút · ${name}`);
  const render = v => {
    const notes = v.guestbook || [];
    const box = el('textarea', {class: 'visit-note-input', maxlength: String(max), rows: '2', placeholder: v.noted ? 'Hôm nay con đã nhắn rồi' : 'Để lại lời nhắn', 'aria-label': 'Lời nhắn', disabled: v.noted});
    const count = el('small', {class: 'visit-note-count', text: `0/${max}`});
    const go = button('Gửi', async () => {
      const text = box.value.trim();
      if (!text) { status.textContent = 'Lời nhắn đang trống.'; return; }
      go.disabled = true;
      try { const next = await send(text); status.textContent = 'Đã để lại lời nhắn.'; render(next); } catch (e) { status.textContent = e.message; go.disabled = false; }
    }, {class: 'primary', disabled: v.noted, 'data-send-note': 'true'});
    box.addEventListener('input', () => { count.textContent = `${[...box.value].length}/${max}`; });
    body.replaceChildren(
      notes.length ? el('ul', {class: 'visit-mail-list'}, notes.map(n => el('li', {class: 'visit-mail-cell is-note'}, [
        mailAvatar({...n, kind: 'note'}),
        el('span', {class: 'visit-mail-copy'}, [
          el('span', {class: 'visit-mail-head'}, [el('strong', {text: n.name || 'Thành viên'}), el('small', {text: timeAgo(n.at, now())})]),
          el('q', {class: 'visit-bubble', text: n.text}),
        ]),
      ]))) : el('p', {class: 'meta', text: 'Chưa ai để lại lời nhắn.'}),
      el('div', {class: 'visit-note-form'}, [box, el('div', {class: 'visit-note-row'}, [count, go])]),
    );
  };
  render(visit);
}

export function helperNames(helpers) {
  const names = [...new Set(helpers.map(h => h.name))];
  return names.length <= 2 ? names.join(' và ') : `${names.slice(0, 2).join(', ')} và ${names.length - 2} người khác`;
}

/** Helpers the host has not been told about yet (newer than `seenAt`), and the toast line for them. */
export function newHelpers(helpers = [], seenAt = 0) {
  const fresh = helpers.filter(h => h.at > seenAt);
  if (!fresh.length) return null;
  const minutes = fresh.length * 15;
  return {text: `🤝 ${helperNames(fresh)} đã chăm giúp vườn con · cây chín sớm ${minutes} phút`, seenAt: Math.max(...fresh.map(h => h.at))};
}

/** The run as a strip of avatars: tap one to fly there; ✓ helped, flame ring burning, glow can still be helped. */
function visitStrip(queue, current, onJump) {
  const strip = el('div', {class: 'visit-strip', role: 'group', 'aria-label': 'Các vườn trong lượt thăm'}, queue.map(v => {
    const state = v.uid === current ? ' is-current' : v.fire ? ' is-fire' : v.helped ? ' is-helped' : canHelp(v) ? ' can-help' : '';
    return el('button', {type: 'button', class: 'visit-dot' + state, onclick: () => v.uid !== current && onJump(v.uid),
      'aria-label': v.username || 'Thành viên', 'aria-current': v.uid === current ? 'true' : 'false', 'data-visit-dot': v.uid}, [avatar(v.initialOf || v.username, v.avatarUrl)]);
  }));
  queueMicrotask(() => strip.querySelector('.is-current')?.scrollIntoView?.({inline: 'center', block: 'nearest'}));
  return strip;
}

/** The step the collapsed card offers: help here, else fly on, else go home. */
export function quickVisitStep({visit, helpsLeft = 0, many = false}) {
  if (!(visit.helped || helpsLeft < 1 || visit.hostHelpsLeft < 1)) return 'help';
  return many ? 'next' : 'home';
}

/** A pill with a pixel icon and a short count (♥, Sổ lưu bút). */
function chip(icon, text, onclick, attrs = {}) {
  const b = button('', onclick, {...attrs, class: 'visit-chip ' + (attrs.class || '')});
  b.append(pixelIcon(icon), el('span', {text}));
  return b;
}

/** The visit card (owner 21/11/2026 «làm lại giao diện này»): three rows on every width.
 *  1 · who (avatar, level badge, name, helps left, run position) and ♥ · Sổ lưu bút (+ Floo, ⌄ on phones)
 *  2 · ‹ the run as small coins ›
 *  3 · Chăm giúp, the fire buttons, Về vườn.
 * Phones dock it at the bottom; collapsed it keeps row 1 with the next step. */
export function visitBannerParts({tour, visit, helpsLeft = 0, queue = [], onHelp, onMove, onJump, onHome, onLike, onGuestbook, onGift = null, onAsk = null, askText = a => `Cần ${a.qty} ${a.item}`, fireButtons = [], collapsed = false, onToggle, onFloo, now = Date.now()}) {
  const at = queue.findIndex(v => v.uid === tour.uid);
  const fire = visit.fire && visit.fire.until > now ? visit.fire : null;
  const many = queue.length > 1;
  const sub = [tour.gardenName ? `Vườn của ${tour.ownerName}` : null, `còn ${helpsLeft} lượt chăm`, at >= 0 && many ? `vườn ${at + 1}/${queue.length}` : null, fire ? `🔥 cháy ${fireTimeLeft(fire.until, now)}` : null].filter(Boolean).join(' · ');
  const quick = {help: ['Chăm giúp', onHelp], next: ['Vườn tiếp ›', () => onMove(1)], home: ['Về vườn', onHome]}[quickVisitStep({visit, helpsLeft, many})];
  const canHelp = !(visit.helped || helpsLeft < 1 || visit.hostHelpsLeft < 1);
  const notes = visit.guestbook?.length || 0;
  return [
    el('span', {class: 'visit-who'}, [avatar(tour.initialOf || tour.ownerName, visit.avatarUrl), el('b', {class: 'visit-who-level', text: String(tour.level)})]),
    el('div', {class: 'tour-banner-copy'}, [el('strong', {text: tour.gardenName || tour.ownerName}), el('small', {class: 'visit-sub', text: sub})]),
    el('div', {class: 'visit-tools'}, [
      button(quick[0], quick[1], {class: 'primary visit-quick', 'data-banner-quick-visit': 'true'}),
      onLike ? chip(visit.liked ? 'heart' : 'heart_empty', String(visit.likes || 0), onLike, {class: 'visit-like' + (visit.liked ? ' is-liked' : ''), disabled: Boolean(visit.liked), 'aria-pressed': String(Boolean(visit.liked)), 'aria-label': visit.liked ? `Đã thả tim · ${visit.likes || 0} tim` : `Thả tim vườn · ${visit.likes || 0} tim`, 'data-banner-like': tour.uid}) : null,
      onGuestbook ? chip('quill', notes ? `Sổ lưu bút · ${notes}` : 'Sổ lưu bút', onGuestbook, {class: 'visit-guestbook' + (visit.noted ? ' is-noted' : ''), 'aria-label': `Sổ lưu bút, ${notes} lời nhắn`, 'data-banner-guestbook': tour.uid}) : null,
      goldHeartChip(visit.goldHearts),
      onFloo ? iconButton('floo', 'Mạng Floo', onFloo, {class: 'visit-icon visit-floo'}) : null,
      onToggle ? iconButton('chevron', collapsed ? 'Mở khung thăm vườn' : 'Thu gọn khung thăm vườn', onToggle, {class: 'visit-icon visit-toggle', 'aria-expanded': String(!collapsed)}) : null,
    ]),
    many && onJump ? el('div', {class: 'visit-run'}, [
      button('‹', () => onMove(-1), {class: 'visit-step', 'aria-label': 'Vườn trước', 'data-banner-prev-visit': 'true'}),
      visitStrip(queue, tour.uid, onJump),
      button('›', () => onMove(1), {class: 'visit-step' + (canHelp ? '' : ' primary'), 'aria-label': 'Vườn tiếp', 'data-banner-next-visit': 'true'}),
    ]) : null,
    // «Cú nhờ việc»: the host's open requests of today, one line each with «Giúp».
    onAsk && visit.asks?.length ? el('div', {class: 'visit-asks'}, visit.asks.map(a => el('span', {class: 'visit-ask', 'data-banner-ask': a.id}, [
      el('span', {class: 'visit-ask-text', text: `${askText(a)} · ${a.got}/${a.qty}`}),
      button('Giúp', () => onAsk(a), {class: 'primary visit-ask-help', 'data-banner-ask-help': a.id}),
    ]))) : null,
    el('div', {class: 'tour-banner-actions'}, [
      button(visit.helped ? 'Đã giúp' : 'Chăm giúp', onHelp, {class: 'visit-help' + (canHelp ? ' primary' : ''), disabled: !canHelp, 'data-banner-help-visit': tour.uid}),
      onGift ? button('Tặng đồ', onGift, {class: 'visit-gift', 'data-banner-gift': tour.uid}) : null,
      ...fireButtons,
      button('Về vườn', onHome, {class: 'visit-home-btn', 'data-banner-stop-tour': 'true'}),
    ]),
  ].filter(Boolean); // replaceChildren prints a null as «null» (the «nullnull» line under the host's name)
}

function iconButton(name, label, onclick, attrs) {
  const b = button('', onclick, {...attrs, 'aria-label': label, title: label});
  b.append(pixelIcon(name));
  return b;
}
