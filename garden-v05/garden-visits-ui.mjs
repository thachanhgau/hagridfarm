// «Thăm vườn» of real members (owner decision 19/10/2026, server callable visitHagridGarden):
// from level 10 the Thăm vườn panel lists recent member gardens; «Ghé thăm» draws one in the
// tour mode (read only) and «Chăm giúp» takes 15 minutes off its growing crops, 3 gardens a day.
// Owner 01/11/2026: one grid of bare rows, gardens that can be helped first, «Thăm liên tục» walks
// them one after another from the banner (‹ ›), the host is told who helped, and a burning garden shows it.
import {el, button, closeOnBackdrop} from './ui-utils.mjs?v=26.44';
import {FIRE_SHEETS,fireTimeLeft} from './garden-fire.mjs?v=26.44';
import {runtimeImageUrl} from './runtime-image-url.mjs?v=26.44';
import {pixelIcon} from './pixel-icons.mjs?v=26.44';

export const VISIT_ART = Object.freeze({hearth: 'environment/visit/floo-hearth.png', ring: 'environment/visit/portal-ring.png'});

/** A member's garden in the shape the tour mode draws (garden-tour.mjs buildHonorGardenSnapshot).
 * The scene is the host's own choice (server decorations.scene), never the visitor's; a host who never picked one gets the defaults. */
export function buildVisitSnapshot(visit) {
  const name = visit.username || 'Thành viên', scene = visit.decorations?.scene;
  return {
    tour: {id: 'visit:' + visit.uid, member: true, uid: visit.uid, ownerName: name, level: visit.level, title: 'Vườn của ' + name},
    visit,
    state: visit.progression,
    decorations: visit.decorations,
    decorationRotations: visit.progression?.decorationRotations || {},
    creatureFacings: {},
    atmosphereMode: scene?.atmosphere || 'day',
    weatherMode: scene?.weather || 'clear',
    eventMode: scene?.event || null,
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

function avatar(name, url) {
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

/** One garden as a Floo portal: the member's avatar in a vine ring, level on the ring, tap to fly there. */
export function portalTile(v, onVisit, {state: forcedState, text: forcedText} = {}) {
  const [state, text] = forcedState !== undefined ? [forcedState, forcedText] : STATUS(v);
  return el('button', {type: 'button', class: `visit-tile ${state}`, role: 'listitem', onclick: onVisit, 'data-visit': v.uid, 'aria-label': `${v.username || 'Thành viên'}, cấp ${v.level}, ${text}`}, [
    el('span', {class: 'visit-portal'}, [
      avatar(v.initialOf || v.username, v.avatarUrl),
      el('img', {class: 'visit-ring', src: VISIT_ART.ring, alt: '', onerror: e => e.target.remove()}),
      v.fire ? el('span', {class: 'visit-flame', 'aria-hidden': 'true'}) : null,
      el('span', {class: 'visit-level', text: String(v.level)}),
    ]),
    el('strong', {class: 'visit-tile-name', text: v.username || 'Thành viên'}),
    el('small', {class: 'visit-status', text}),
  ]);
}

export const VISIT_TABS = Object.freeze([['recent', 'Gần đây'], ['friends', 'Bạn vườn'], ['visitors', 'Ai ghé tôi'], ['liked', 'Nhiều tim']]);
const EMPTY = {recent: 'Chưa có vườn nào khác.', friends: 'Chưa có bạn vườn.', visitors: 'Chưa ai ghé vườn con.', liked: 'Chưa vườn nào được thả tim.', search: 'Không thấy thành viên này.'};

/** «Hòm thư cú» row: opens the mailbox, the badge counts letters not opened yet. Shown at every level. */
function mailRow(unread, openMail) {
  return el('button', {type: 'button', class: 'visit-mail-row', 'data-open-mail': 'true', onclick: openMail, 'aria-label': unread ? `Hòm thư cú, ${unread} thư mới` : 'Hòm thư cú'}, [
    pixelIcon('envelope'),
    el('strong', {text: 'Hòm thư cú'}),
    el('small', {text: unread ? `${unread} thư mới` : 'Ai ghé, ai chăm, lời nhắn'}),
    unread ? el('b', {class: 'visit-mail-badge', text: String(unread)}) : null,
  ]);
}

/** Panel section: «Hòm thư cú», then (from the visit level) the Floo hearth (helps left, gardens waiting, «Bay Floo»),
 * today's helpers, one segmented row Gần đây · Bạn vườn · Ai ghé tôi · Nhiều tim, a name search and the portal grid.
 * `load(data)` calls the visit callable with {tab} or {q}. */
export function renderMemberVisits({level, visitLevel = 10, load, onVisit, helpers = [], mailUnread = 0, openMail = null}) {
  const root = el('section', {class: 'member-visits'});
  root.style.setProperty('--hearth', art(VISIT_ART.hearth));
  root.style.setProperty('--flame', art(FIRE_SHEETS.small.file));
  if (openMail) root.append(mailRow(mailUnread, openMail));
  if (level < visitLevel) {
    root.append(el('div', {class: 'visit-hero is-locked'}, [el('div', {class: 'visit-hero-copy'}, [el('b', {text: `Cấp ${visitLevel}`}), el('span', {text: 'mở Thăm vườn'})])]));
    return root;
  }
  const hero = el('div', {class: 'visit-hero'}, [el('div', {class: 'visit-hero-copy'}, [el('b', {text: '…'}), el('span', {text: 'lượt chăm giúp'})])]);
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
      hero.replaceChildren(
        el('div', {class: 'visit-hero-copy'}, [el('b', {text: String(left)}), el('span', {text: 'lượt chăm giúp'}), el('small', {text: `${waiting.length} vườn đang chờ`})]),
        button(go ? 'Bay Floo' : left > 0 ? 'Chưa vườn nào cần' : 'Hết lượt hôm nay', () => onVisit(waiting[0].uid, rows), {class: 'primary visit-hero-go', disabled: !go, 'data-visit-run': 'true'}),
      );
      grid.removeAttribute('aria-busy');
      const shown = data.tab === 'liked' ? [...rows].sort((a, b) => (b.likes || 0) - (a.likes || 0)) : rows;
      grid.replaceChildren(...(shown.length ? shown.map(v => portalTile(v, () => onVisit(v.uid, shown))) : [el('p', {class: 'meta', text: EMPTY[data.q ? 'search' : data.tab]})]));
    }).catch(e => { if (mine === ticket) { grid.removeAttribute('aria-busy'); grid.replaceChildren(el('p', {class: 'meta', text: e.message || 'Chưa tải được danh sách vườn.'})); } });
  };
  const pick = id => {
    tab = id; search.value = '';
    for (const b of seg.children) b.setAttribute('aria-selected', String(b.dataset.tab === id));
    show({tab});
  };
  for (const [id, text] of VISIT_TABS) seg.append(el('button', {type: 'button', role: 'tab', 'data-tab': id, text, onclick: () => pick(id)}));
  search.addEventListener('input', () => {
    clearTimeout(timer);
    const q = search.value.trim();
    timer = setTimeout(() => {
      if (q.length >= 2) { for (const b of seg.children) b.setAttribute('aria-selected', 'false'); show({q}); }
      else if (!q) pick(tab);
    }, 350);
  });
  root.append(seg, search, grid);
  pick('recent');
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

/** What one letter says after the sender's name. */
export function mailLine(m) {
  switch (m.kind) {
    case 'help': return 'chăm giúp vườn · cây chín sớm 15 phút';
    case 'note': return `nhắn: «${m.text || ''}»`;
    case 'like': return 'thả tim vườn con';
    case 'fire-out': return m.price ? `dập lửa giúp · ${m.price} G` : 'dập lửa giúp';
    default: return 'ghé xem vườn';
  }
}

function sheet(id, title, onClose) {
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
export function openMailbox({call, onVisit = null, onRead = null, now = () => Date.now()}) {
  const {dialog, body, status} = sheet('visitMailTitle', 'Hòm thư cú');
  body.replaceChildren(el('p', {class: 'meta', text: 'Đang mở hòm thư…'}));
  const render = res => {
    const mail = res?.mail || [];
    body.replaceChildren(
      el('small', {class: 'visit-mail-count', text: `${mail.length} thư · ♥ ${res?.likes || 0} tim`}),
      mail.length ? el('ul', {class: 'visit-mail-list'}, mail.map(m => el('li', {class: 'visit-mail-cell' + (m.kind === 'note' ? ' is-note' : ''), 'data-mail': m.seq}, [
        avatar(m.name, m.avatarUrl),
        el('span', {class: 'visit-mail-copy'}, [el('strong', {text: m.name || 'Thành viên'}), el('span', {text: mailLine(m)}), el('small', {text: timeAgo(m.at, now())})]),
        el('span', {class: 'visit-mail-actions'}, [
          onVisit ? button('Ghé lại', () => { dialog.close(); onVisit(m.uid); }, {'data-mail-visit': m.uid}) : null,
          m.kind === 'note' ? button('Xoá', () => remove(m.seq), {'data-mail-delete': m.seq}) : null,
        ]),
      ]))) : el('p', {class: 'meta', text: 'Hòm thư đang trống.'}),
    );
  };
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
        avatar(n.name, n.avatarUrl),
        el('span', {class: 'visit-mail-copy'}, [el('strong', {text: n.name || 'Thành viên'}), el('span', {text: n.text}), el('small', {text: timeAgo(n.at, now())})]),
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

/** The banner while visiting a member: who, where in the run, the avatar strip, and ‹ Chăm giúp › Về vườn.
 * Phones (≤960px, owner 01/11/2026) dock it at the bottom under the thumb; collapsed it keeps one row there
 * (who, the next step, Floo, ⌃). `onFloo` when the shell docks Floo into the game (no bubble over the card). */
export function visitBannerParts({tour, visit, helpsLeft = 0, queue = [], onHelp, onMove, onJump, onHome, onLike, onGuestbook, fireButtons = [], collapsed = false, onToggle, onFloo, now = Date.now()}) {
  const at = queue.findIndex(v => v.uid === tour.uid);
  const fire = visit.fire && visit.fire.until > now ? visit.fire : null;
  const sub = [`Cấp ${tour.level}`, `còn ${helpsLeft} lượt`, at >= 0 && queue.length > 1 ? `${at + 1}/${queue.length}` : null, fire ? `🔥 cháy ${fireTimeLeft(fire.until, now)}` : null].filter(Boolean).join(' · ');
  const many = queue.length > 1;
  const quick = {help: ['Chăm giúp', onHelp], next: ['Vườn tiếp ›', () => onMove(1)], home: ['Về vườn', onHome]}[quickVisitStep({visit, helpsLeft, many})];
  return [
    avatar(tour.initialOf || tour.ownerName, visit.avatarUrl),
    el('div', {class: 'tour-banner-copy'}, [el('strong', {text: tour.ownerName}), el('small', {class: 'visit-sub', text: sub})]),
    el('div', {class: 'visit-tools'}, [
      button(quick[0], quick[1], {class: 'primary visit-quick', 'data-banner-quick-visit': 'true'}),
      onFloo ? iconButton('floo', 'Mạng Floo', onFloo, {class: 'visit-icon visit-floo'}) : null,
      onToggle ? iconButton('chevron', collapsed ? 'Mở khung thăm vườn' : 'Thu gọn khung thăm vườn', onToggle, {class: 'visit-icon visit-toggle', 'aria-expanded': String(!collapsed)}) : null,
    ]),
    many && onJump ? visitStrip(queue, tour.uid, onJump) : null,
    // ♥ and «Sổ lưu bút» share the fire row (one row under the strip; owner 21/11/2026).
    (social => social.length ? el('div', {class: 'visit-fire-row'}, social) : null)([
      onLike ? button(`♥ ${visit.likes || 0}`, onLike, {class: 'visit-like' + (visit.liked ? ' is-liked' : ''), disabled: Boolean(visit.liked), 'aria-pressed': String(Boolean(visit.liked)), 'aria-label': visit.liked ? `Đã thả tim · ${visit.likes || 0} tim` : `Thả tim vườn · ${visit.likes || 0} tim`, 'data-banner-like': tour.uid}) : null,
      onGuestbook ? button(`Sổ lưu bút${visit.guestbook?.length ? ` (${visit.guestbook.length})` : ''}`, onGuestbook, {class: 'visit-guestbook', 'data-banner-guestbook': tour.uid}) : null,
      ...fireButtons,
    ].filter(Boolean)),
    el('div', {class: 'tour-banner-actions'}, [
      many ? button('‹', () => onMove(-1), {class: 'visit-step', 'aria-label': 'Vườn trước', 'data-banner-prev-visit': 'true'}) : null,
      button(visit.helped ? 'Đã giúp' : 'Chăm giúp', onHelp, {class: visit.helped ? '' : 'primary', disabled: visit.helped || helpsLeft < 1 || visit.hostHelpsLeft < 1, 'data-banner-help-visit': tour.uid}),
      many ? button('Vườn tiếp ›', () => onMove(1), {class: visit.helped || helpsLeft < 1 ? 'primary' : '', 'data-banner-next-visit': 'true'}) : null,
      button('Về vườn', onHome, {'data-banner-stop-tour': 'true'}),
    ]),
  ].filter(Boolean); // replaceChildren prints a null as «null» (the «nullnull» line under the host's name)
}

function iconButton(name, label, onclick, attrs) {
  const b = button('', onclick, {...attrs, 'aria-label': label, title: label});
  b.append(pixelIcon(name));
  return b;
}
