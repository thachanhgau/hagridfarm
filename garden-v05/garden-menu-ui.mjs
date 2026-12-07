import {el,button,num,closeOnBackdrop} from './ui-utils.mjs?v=27.1.11';
import {V24_ART,navIcon} from './v24-visuals.mjs?v=27.1.11';
import {pixelIcon,iconButton} from './pixel-icons.mjs?v=27.1.11';
import {GARDEN_STAGES} from './garden-growth.mjs?v=27.1.11';

export const GARDEN_NAME_MAX = 36;
const GARDEN_NAME_STRIP = /[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF<>]/g;
const NAME_IDEAS = Object.freeze([
 'Chòi Tuyết Bìa Rừng',
 'Vườn Thảo Dược Cổ',
 'Góc Bình Yên Rừng Cấm',
 'Trang Trại Bốn Mùa',
]);

export function cleanGardenName(value) {
 if (typeof value !== 'string') return '';
 const clean = value.replace(/\s+/g, ' ').replace(GARDEN_NAME_STRIP, '').replace(/\s+/g, ' ').trim();
 return [...clean].slice(0, GARDEN_NAME_MAX).join('').trim();
}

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

// Wizarding RPG hub menu: panoramic garden hero + custom garden name + showcase/rename quick bar + categorized cards.
export function renderGardenMenu(ctx, actions) {
 const weather = ctx.getWeather?.() || {id: 'clear', label: 'Trời quang'};
 const stage = ctx.getGardenStage?.() || null;
 const state = ctx.getState?.() || null;
 const level = Number(state?.level || 1);
 const totalStages = GARDEN_STAGES.length || 8;
 const customName = cleanGardenName(ctx.getGardenName?.() || '');
 const title = customName || (stage ? stage.name : 'Khu Vườn Hagrid');
 const subParts = [
  customName && stage ? stage.name : null,
  stage ? `Giai đoạn ${stage.id}/${totalStages}` : null,
  weather.label || 'Trời quang',
 ].filter(Boolean);
 const root = el('nav', {class: 'garden-menu', 'aria-label': 'Menu khu vườn'});

 const art = el('div', {class: 'garden-menu-art'}, [
  el('img', {src: V24_ART[weather.id] || V24_ART.clear, alt: '', decoding: 'async', 'aria-hidden': 'true'}),
  el('div', {class: 'garden-menu-hero-scrim', 'aria-hidden': 'true'}),
  el('div', {class: 'garden-menu-hero-bar'}, [
   el('span', {class: 'garden-menu-seal', 'aria-hidden': 'true'}, [pixelIcon('seal', 2)]),
   el('div', {class: 'garden-menu-hero-copy'}, [
    el('strong', {text: title}),
    el('small', {text: subParts.join(' · ')}),
   ]),
   el('span', {class: 'garden-menu-hero-lvl', text: `Cấp ${num(level)}`}),
  ]),
 ]);
 root.append(art);

 const quickBtns = [];
 if (actions.postcard) {
  quickBtns.push(el('button', {
   type: 'button',
   class: 'garden-menu-quick-btn is-showcase',
   'data-menu': 'postcard',
   'aria-label': 'Khoe vườn: chọn góc chụp yêu thích và chia sẻ lên Mạng Floo',
   onclick: actions.postcard,
  }, [
   el('span', {class: 'garden-menu-quick-ico', 'aria-hidden': 'true'}, [pixelIcon('scenery', 2)]),
   el('span', {class: 'garden-menu-quick-copy'}, [
    el('strong', {text: 'Khoe vườn'}),
    el('small', {text: 'Chọn góc chụp · Chia sẻ Floo'}),
   ]),
  ]));
 }
 if (actions.rename) {
  quickBtns.push(el('button', {
   type: 'button',
   class: 'garden-menu-quick-btn is-rename',
   'data-menu': 'rename',
   'aria-label': customName ? `Đổi tên vườn hiện tại: ${customName}` : 'Đặt tên riêng cho khu vườn của bạn',
   onclick: actions.rename,
  }, [
   el('span', {class: 'garden-menu-quick-ico', 'aria-hidden': 'true'}, [pixelIcon('quill', 2)]),
   el('span', {class: 'garden-menu-quick-copy'}, [
    el('strong', {text: customName ? 'Đổi tên vườn' : 'Đặt tên vườn'}),
    el('small', {text: customName ? `«${customName}»` : 'Tên riêng trên bưu thiếp & thăm vườn'}),
   ]),
  ]));
 }
 if (quickBtns.length) {
  root.append(el('div', {class: 'garden-menu-quick'}, quickBtns));
 }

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

/** Modal «Đặt tên khu vườn»: lets the owner set or reset a 1–36 char custom name for their garden. */
export function openGardenRenameDialog({currentName = '', stageName = 'Khu Vườn Hagrid', onSave}) {
 const initial = cleanGardenName(currentName);
 const input = el('input', {
  type: 'text',
  id: 'gardenRenameInput',
  class: 'rename-input',
  maxlength: String(GARDEN_NAME_MAX),
  autocomplete: 'off',
  placeholder: `Ví dụ: ${NAME_IDEAS[0]}`,
  value: initial,
 });
 const counter = el('span', {class: 'rename-counter', text: `${[...initial].length}/${GARDEN_NAME_MAX}`});
 const status = el('p', {class: 'rename-status', role: 'status', 'aria-live': 'polite'});
 const updateCount = () => { counter.textContent = `${[...input.value].length}/${GARDEN_NAME_MAX}`; };
 input.addEventListener('input', () => { status.textContent = ''; updateCount(); });

 let saving = false;
 const submit = async (nextRaw) => {
  if (saving) return;
  const cleaned = cleanGardenName(nextRaw);
  if ([...String(nextRaw || '').trim()].length > GARDEN_NAME_MAX) {
   status.textContent = `Tên khu vườn tối đa ${GARDEN_NAME_MAX} ký tự.`;
   return;
  }
  saving = true;
  saveBtn.disabled = true;
  resetBtn.disabled = true;
  saveBtn.textContent = 'Đang lưu…';
  status.textContent = '';
  try {
   const ok = await onSave?.(cleaned);
   if (ok !== false) dialog.close();
  } catch (e) {
   status.textContent = e?.message || 'Chưa lưu được tên khu vườn.';
  } finally {
   saving = false;
   saveBtn.disabled = false;
   resetBtn.disabled = !initial && !input.value.trim();
   saveBtn.textContent = 'Lưu tên vườn';
  }
 };

 const saveBtn = button('Lưu tên vườn', () => submit(input.value), {class: 'primary rename-save', type: 'submit'});
 const resetBtn = button('Về mặc định', () => submit(''), {class: 'rename-reset', type: 'button', disabled: !initial});
 const cancelBtn = button('Hủy', () => dialog.close(), {class: 'rename-cancel', type: 'button'});

 const ideas = el('div', {class: 'rename-ideas', role: 'group', 'aria-label': 'Gợi ý tên khu vườn'}, NAME_IDEAS.map(idea =>
  button(idea, () => { input.value = idea; updateCount(); input.focus(); }, {class: 'rename-idea-chip', type: 'button'}),
 ));

 const form = el('form', {class: 'rename-form'}, [
  el('div', {class: 'rename-field-head'}, [
   el('label', {for: 'gardenRenameInput', text: 'Tên khu vườn của bạn'}),
   counter,
  ]),
  input,
  el('small', {class: 'rename-hint', text: `Mặc định khi để trống: «${stageName}». Tên riêng sẽ hiện ở Menu, Bưu thiếp «Khoe vườn» và khi bạn bè ghé «Thăm vườn».`}),
  el('div', {class: 'rename-ideas-wrap'}, [el('small', {text: 'Gợi ý nhanh'}), ideas]),
  status,
  el('div', {class: 'rename-actions'}, [resetBtn, cancelBtn, saveBtn]),
 ]);
 form.addEventListener('submit', e => { e.preventDefault(); submit(input.value); });

 const dialog = el('dialog', {id: 'gardenRenameDialog', class: 'owl-letter rename-dialog', 'aria-labelledby': 'gardenRenameTitle'}, [
  el('div', {class: 'popover-heading'}, [
   el('h2', {id: 'gardenRenameTitle', text: 'Đặt tên khu vườn'}),
   iconButton('close', 'Đóng', () => dialog.close(), {class: 'gp-close'}),
  ]),
  form,
 ]);
 (document.getElementById('gameShell') || document.body).append(dialog);
 closeOnBackdrop(dialog);
 dialog.addEventListener('close', () => dialog.remove());
 dialog.showModal();
 input.focus();
 input.select();
}
