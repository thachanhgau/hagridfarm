import {el,button,closeOnBackdrop} from './ui-utils.mjs?v=27.1.25';
import {iconButton} from './pixel-icons.mjs?v=27.1.25';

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
  el('small', {class: 'rename-hint', text: `Mặc định khi để trống: «${stageName}». Tên riêng sẽ hiện ở Hồ sơ, Bưu thiếp «Khoe vườn» và khi bạn bè ghé «Thăm vườn».`}),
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
