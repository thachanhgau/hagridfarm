// «Hôm nay» (La bàn bác Hagrid, section 1): a long-press on the goal chip lists today's dailies as cells,
// n/m with a bar, done rows faded; a tap on a row goes where that daily is played.
import {el} from './ui-utils.mjs?v=27.1.11';
import {pixelIcon} from './pixel-icons.mjs?v=27.1.11';
import {sheet} from './garden-visits-ui.mjs?v=27.1.11';
import {todayRows} from './next-goal.mjs?v=27.1.11';

export function openToday({snapshot, now, follow}) {
 const rows = todayRows(snapshot, now);
 if (!rows.length) return false;
 const {dialog, body} = sheet('todayTitle', 'Hôm nay');
 dialog.classList.add('today-sheet');
 body.replaceChildren(el('ul', {class: 'today-list'}, rows.map((r) => el('li', {}, [
  el('button', {type: 'button', class: 'today-cell' + (r.done ? ' is-done' : ''), 'data-today': r.id, 'aria-label': `${r.label} ${r.n}/${r.m}`,
   onclick: () => { dialog.close(); follow(r.route); }}, [
   pixelIcon(r.done ? 'check' : r.icon, 2),
   el('strong', {text: r.label}),
   el('b', {text: `${r.n}/${r.m}`}),
   el('span', {class: 'today-bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(r.m), 'aria-valuenow': String(r.n)}, [el('i', {style: `width:${Math.round(Math.min(1, r.n / r.m) * 100)}%`})]),
  ]),
 ]))));
 return true;
}
