import {el,button,num} from './ui-utils.mjs?v=27.0';
import {V24_ART,navIcon} from './v24-visuals.mjs?v=27.0';
import {pixelIcon} from './pixel-icons.mjs?v=27.0';

const GROUPS = [
 {
  title: 'Chăm sóc & Công việc',
  items: [
   ['work', 'Việc bác Hagrid', 'Đơn hàng · Thử thách', 'work', 'warm'],
   ['elves', 'Gia tinh', 'Ca trực · Quầy đổi', 'elves', 'emerald'],
   ['skills', 'Nhờ thú', 'Quyền năng · Tự làm', 'skills', 'emerald'],
  ],
 },
 {
  title: 'Giao lưu & Sự kiện',
  items: [
   ['tour', 'Thăm vườn', 'Chăm giúp · Tặng quà', 'tour', 'emerald'],
   ['trade', 'Thương hội', 'Trao đổi nông sản', 'trade', 'warm'],
   ['events', 'Lễ hội', 'Mùa lễ · Đổi thưởng', 'events', 'warm'],
  ],
 },
 {
  title: 'Hành trình & Hệ thống',
  items: [
   ['profile', 'Hồ sơ', 'Danh hiệu · Kỷ vật', 'profile', 'slate'],
   ['endgame', 'Tận Sức 500+', 'Hợp đồng · Tinh chất', 'endgame', 'gold'],
   ['guide', 'Sổ tay', 'Hướng dẫn vườn', 'guide', 'slate'],
   ['settings', 'Cài đặt', 'Âm thanh · Hiển thị', 'settings', 'slate'],
   ['acp', 'ACP', 'Quản trị sự kiện', 'acp', 'slate'],
  ],
 },
];

// Wizarding RPG hub menu: panoramic garden hero + live level/stage readout + categorized engraved brass cards.
export function renderGardenMenu(ctx, actions) {
 const weather = ctx.getWeather?.() || {id: 'clear', label: 'Trời quang'};
 const stage = ctx.getGardenStage?.() || null;
 const state = ctx.getState?.() || null;
 const level = Number(state?.level || 1);
 const root = el('nav', {class: 'garden-menu', 'aria-label': 'Menu khu vườn'});

 const art = el('div', {class: 'garden-menu-art'}, [
  el('img', {src: V24_ART[weather.id] || V24_ART.clear, alt: '', decoding: 'async', 'aria-hidden': 'true'}),
  el('div', {class: 'garden-menu-hero-scrim', 'aria-hidden': 'true'}),
  el('div', {class: 'garden-menu-hero-bar'}, [
   el('span', {class: 'garden-menu-seal', 'aria-hidden': 'true'}, [pixelIcon('seal', 2)]),
   el('div', {class: 'garden-menu-hero-copy'}, [
    el('strong', {text: stage ? stage.name : 'Khu Vườn Hagrid'}),
    el('small', {text: `${stage ? `Giai đoạn ${stage.id}/6 · ` : ''}${weather.label || 'Trời quang'}`}),
   ]),
   el('span', {class: 'garden-menu-hero-lvl', text: `Cấp ${num(level)}`}),
  ]),
 ]);
 root.append(art);

 for (const group of GROUPS) {
  const available = group.items.filter(([id]) => Boolean(actions[id]));
  if (!available.length) continue;
  const cards = available.map(([id, label, sub, glyph, tone]) => {
   const medal = el('span', {class: 'garden-menu-medal', 'aria-hidden': 'true'});
   medal.append(navIcon(glyph));
   const b = button('', actions[id], {
    class: `garden-menu-node is-tone-${tone}`,
    'data-menu': id,
    'aria-label': `${label}: ${sub}`,
   });
   b.append(
    medal,
    el('span', {class: 'garden-menu-copy'}, [
     el('span', {class: 'garden-menu-label', text: label}),
     el('small', {class: 'garden-menu-sub', text: sub}),
    ]),
   );
   return b;
  });
  root.append(el('section', {class: 'garden-menu-section', 'aria-label': group.title}, [
   el('div', {class: 'garden-menu-sec-head'}, [el('span', {text: group.title})]),
   el('div', {class: 'garden-menu-grid'}, cards),
  ]));
 }
 return root;
}
