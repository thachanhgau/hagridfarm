// Owner 18/11/2026: the player guide «Ấn kỷ vật · Dùng ngay · Đất mệt», full words, no abbreviations, one frame,
// one segmented row, rows as separate cells. «Đất mệt» numbers mirror HPVN functions/games/garden-soil-core.js (HPVN
// test garden-soil-guide.test.js keeps them equal); «Ấn kỷ vật» and «Dùng ngay» rows come from the server view
// (snapshot.keepsakes, garden-keepsake-core), so their numbers live on the server only.
import {el,closeOnBackdrop,itemDisplayName,num} from './ui-utils.mjs?v=27.1.36';
import {iconButton} from './pixel-icons.mjs?v=27.1.36';
import {DB} from './balance-data.mjs?v=27.1.36';
import {STORE_CATALOG} from './garden-store-catalog.mjs?v=27.1.36';

export const SOIL_GUIDE = Object.freeze({level: 160, cellsPerRun: 9, tiredFrom: 3, step: 25, floor: 50});

const rows = (head, list, mine = () => -1) => el('div', {class: 'soil-guide-table' + (head.length > 2 ? ' is-wide' : ''), role: 'table', style: `--cols:${head.length}`}, [
 el('div', {class: 'soil-guide-row is-head', role: 'row'}, head.map(text => el('span', {role: 'columnheader', text}))),
 ...list.map((cells, r) => el('div', {class: 'soil-guide-row' + (mine(r) >= 0 ? ' is-mine' : ''), role: 'row'},
  cells.map((text, i) => el('span', {role: 'cell', 'data-label': head[i], text, class: i === mine(r) ? 'is-tier' : ''})))),
]);

function soilTab() {
 const g = SOIL_GUIDE;
 return [
  el('p', {text: `Từ cấp ${g.level}, một thửa đất trồng liên tiếp cùng một họ cây sẽ mệt dần. Cứ ${g.cellsPerRun} ô thu hoạch được tính là một vụ.`}),
  rows(['Vụ liên tiếp cùng họ cây', 'Sản lượng mỗi ô'], [
   ['Vụ thứ nhất và vụ thứ hai', '100%'],
   ['Vụ thứ ba', `${100 - g.step}%`],
   ['Từ vụ thứ tư trở đi', `${g.floor}% (mức thấp nhất)`],
  ]),
  rows(['Cách làm đất hồi lại', 'Kết quả'], [
   ['Trồng một họ cây khác (lá, củ, hoa, thảo dược, quả)', 'Đất tính lại từ đầu ngay ở lần thu hoạch đó'],
   ['Bón Phân bón trăng đóng gói (1 gói)', `Lùi lại một vụ (${g.cellsPerRun} ô thu hoạch), mỗi thửa một lần mỗi ngày, tính theo giờ Việt Nam`],
   ['Kỹ năng «Xới đất» của Nhím quậy', 'Mọi thửa đất mệt tính lại từ đầu'],
  ]),
  el('p', {text: `Nhãn «Thu −${g.step}%» trên hạt giống cho biết: nếu gieo kín thửa bằng hạt đó, những ô thu hoạch cuối sẽ bị giảm bao nhiêu.`}),
  el('p', {text: 'Cây khác loài nhưng cùng họ vẫn tính chung một chuỗi. Khi Bác Hagrid trông vườn giúp, đất không mệt. Nút «Bón phân trăng» chỉ hiện ở thửa đang mệt. Ấn kỷ vật của Nhím quậy và Bê trăng làm đất hồi nhanh hơn.'}),
 ];
}

function sealTab(view) {
 const [a, b, c] = view.tiers, animals = DB.animals.filter(x => view.species[x.id]);
 return [
  el('p', {text: `Mỗi sinh vật trưởng thành cho một sản vật sau mỗi bữa ăn. Trong «Bộ sưu tập», cứ 5 sản vật cùng loài đổi được 1 kỷ vật. Khi số kỷ vật của một loài đạt mốc, Ấn kỷ vật của loài đó lên bậc và có hiệu lực ngay, không mất đi. Kỷ vật đã đổi không thể đổi ngược lại thành sản vật, không bán và không tặng được.`}),
  rows(['Bậc', 'Số kỷ vật cần có', 'Tương đương số sản vật'], [[a, 1], [b, 2], [c, 3]].map(([n, t]) => [`Bậc ${t}`, `${n} kỷ vật`, `${n * 5} sản vật`])),
  rows(['Sinh vật', 'Sản vật', 'Bậc 1', 'Bậc 2', 'Bậc 3'], animals.map(x => [x.label, x.produce, ...view.species[x.id].cells]),
   r => (view.species[animals[r].id].tier ? view.species[animals[r].id].tier + 1 : -1)),
  el('p', {text: 'Dòng tô đậm là bậc con đang có.'}),
 ];
}

function useTab(view) {
 const name = id => DB.animals.find(x => 'produce_' + x.id === id)?.produce || id;
 return [
  el('p', {text: 'Một số sản vật dùng được ngay để xử lý việc trong vườn. Mỗi lần dùng sẽ trừ sản vật trong kho. Lượt dùng tính lại lúc 0 giờ theo giờ Việt Nam.'}),
  rows(['Sản vật', 'Số lượng mỗi lần', 'Tác dụng', 'Khi nào dùng được', 'Giới hạn'], view.useNow.map(u => [name(u.item), u.amount, u.effect, u.when, u.limit])),
 ];
}

// Người cá / Nàng tiên (docs/garden/merfolk-fairy-plan.md §3–§4.5); skill numbers mirror HPVN garden-skill-core.
function merTab() {
 const pair = ['merfolk', 'fairy'].map(id => DB.animals.find(x => x.id === id)).filter(Boolean);
 const meal = x => {const r = DB.recipes.find(r => r.output === x.feed); return `${r.label}: ${Object.entries(r.inputs).map(([id, n]) => `${n} ${itemDisplayName(id)}`).join(' và ')} làm ra ${r.count} phần`;};
 const home = {merfolk: 'Ở chung hồ với Thủy quái và Ma da, hay ngồi trên mỏm đá bờ hồ. Con phải xây Hồ rong (bậc hồ thứ hai) trước đã', fairy: 'Ở hàng cây ven rừng phía bắc vườn, khỏi cần chuồng. Con có «Ươm vườn cây» thì nàng bay qua mấy gốc cây ăn quả chơi'};
 const items = ['singing_shell', 'fairy_dew'].map(id => STORE_CATALOG.find(i => i.id === id)).filter(Boolean);
 return [
  el('p', {text: 'Hai bé này quý lắm đó con, tài giỏi nhất vườn luôn. Con mời về ở mục Sinh vật nghen, tụi nó không chiếm chỗ trong chuồng đâu.'}),
  rows(['Sinh vật', 'Mở ở cấp', 'Chỗ ở', 'Bữa ăn', 'Sản vật'], pair.map(x => [x.label, `Cấp ${x.level}`, home[x.id], meal(x), x.produce])),
  rows(['Kỹ năng', 'Bậc 1', 'Bậc 2'], [
   ['Khúc hát dưới hồ (Người cá, con bấm thì bé hát)', 'Cá chép dưới hồ lên lưới hết, Ruộng nước gặt xong, bỏ thẳng vô kho. Hồ có đục cũng trong lại liền. Riêng cá vàng thì vẫn phải chờ đủ giờ', 'Thêm nữa: bé nào trong vườn đang ăn dở cũng ăn xong luôn'],
   ['Vua của hồ (Người cá, lúc nào cũng có)', 'Thủy quái với Ma da lúc nào cũng vui, chẳng bao giờ ốm', 'Thêm nữa: hai đứa nó ăn mau gấp đôi'],
   ['Bụi tiên (Nàng tiên, con bấm thì nàng rắc)', 'Cây đang lớn khắp vườn chín hết, con chỉ việc ra gặt', 'Thêm nữa: cây ăn quả ở Bìa Rừng chín theo, thửa nào đất mệt cũng khỏe lại'],
   ['Đèn tiên (Nàng tiên, đêm nào cũng thắp từ 18 giờ tới 6 giờ sáng, giờ Việt Nam)', 'Mấy bé trên cạn giữ nguyên tâm trạng cả đêm, ma lùm không dám mò vô cắn cây', 'Thêm nữa: đúng 18 giờ, bé nào đang buồn được nàng dỗ lên 70 tâm trạng'],
  ]),
  rows(['Bậc kỹ năng', 'Điều kiện', 'Lượt mỗi ngày'], [
   ['Bậc 1', 'Bé lớn rồi và thân với con tới gắn kết cấp 3', '1 lượt'],
   ['Bậc 2', 'Gắn bó cấp 5 và con dạy đủ ba trò', '2 lượt'],
   ['Bậc 3 · Tinh thông', 'Vườn của con lên tới cấp 1.000', '3 lượt'],
  ]),
  rows(['Món mua bằng Galleon', 'Tác dụng', 'Giá', 'Dùng mỗi ngày', 'Giữ trong kho tối đa'], items.map(i => [i.label, i.id === 'fairy_dew' ? 'Nàng tiên rắc Bụi tiên thêm một lần trong ngày' : 'Người cá hát thêm một lần trong ngày, hát đúng theo bậc của bé', `${num(i.price)} Galleon`, `${i.usesPerDay} lần`, `${i.stockCap} món`])),
  el('p', {text: 'Hết lượt rồi thì con mở «Chăm bé», trong thẻ kỹ năng có nút dùng hay mua thêm món. Bé nào đang buồn (dưới 50 tâm trạng), đang ốm hay đi lạc thì không giúp được, món cũng không dùng được. Mà có bị từ chối thì món với Galleon của con vẫn còn nguyên, khỏi lo. Lượt tính lại lúc 0 giờ, giờ Việt Nam. Ngọc trai hồ với Bụi tiên thì không gửi qua Tặng đồ hay Thương hội được đâu. Gặt xong muốn gieo lại thì con vẫn mua hạt như thường nghen.'}),
 ];
}

/** `tab`: 'seal' | 'use' | 'soil' | 'mer'; `view`: snapshot.keepsakes (null offline: only «Đất mệt»). */
export function openSoilGuide(tab = 'soil', view = null) {
 const tabs = [['seal', 'Ấn kỷ vật'], ['use', 'Dùng ngay'], ['soil', 'Đất mệt'], ['mer', 'Cá và tiên']].filter(([id]) => view || id === 'soil');
 if (!tabs.some(([id]) => id === tab)) tab = 'soil';
 const content = el('div', {class: 'soil-guide-body'});
 const seg = el('div', {class: 'creature-seg soil-guide-seg', role: 'tablist', 'aria-label': 'Hướng dẫn'});
 const show = id => {
  tab = id;
  content.replaceChildren(...({seal: () => sealTab(view), use: () => useTab(view), soil: soilTab, mer: merTab})[id]());
  for (const b of seg.children) b.setAttribute('aria-selected', String(b.dataset.tab === id));
 };
 for (const [id, text] of tabs) seg.append(el('button', {type: 'button', role: 'tab', 'data-tab': id, text, onclick: () => show(id)}));
 const dialog = el('dialog', {class: 'owl-letter soil-guide' + (view ? ' is-wide' : ''), 'aria-labelledby': 'soilGuideTitle'}, [
  el('div', {class: 'popover-heading'}, [el('h2', {id: 'soilGuideTitle', text: view ? 'Hướng dẫn' : 'Hướng dẫn: Đất mệt'}), iconButton('close', 'Đóng', () => dialog.close(), {class: 'gp-close'})]),
  ...(tabs.length > 1 ? [seg] : []),
  content,
 ]);
 show(tab);
 (document.getElementById('gameShell') || document.body).append(dialog);
 closeOnBackdrop(dialog);
 dialog.addEventListener('close', () => dialog.remove());
 dialog.showModal();
}
