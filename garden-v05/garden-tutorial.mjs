// First three minutes with Hagrid (docs/core-design.md section 6). No guide pages:
// Hagrid's welcome letter, then the scene points (glowing plot, shaking crop, hungry
// Puffskein) and Hagrid says one short line per step. Steps advance from real game
// facts, so a player who acts out of order is never stuck.
export const TUTORIAL_KEY = 'hagrid-tutorial-v1';
export const TUTORIAL_STEPS = Object.freeze(['letter', 'intro', 'plant', 'grow', 'harvest', 'feed', 'owl', 'done']);
// A replay walks the same lines on a timer and performs no game action.
export const REPLAY_STEPS = Object.freeze(['intro', 'plant', 'grow', 'harvest', 'feed', 'owl']);
export const REPLAY_STEP_MS = 3200;

// Hagrid's welcome letter, in Lý Lan's voice for him: "bác" for himself, "con" for the
// reader, "<tên> thân mến!" to open, signed plain "Hagrid". The seeds he mentions are the
// server's starter supplies (qa-v19/HANDOFF-V24.9.md) and local play's free supplies.
export const HAGRID_LETTER = Object.freeze({
  paragraphs: Object.freeze([
    'Bác mừng quá vì con đã tới!',
    'Bác giao cho con mảnh vườn nhỏ cạnh căn chòi của bác. Ở đây con gieo hạt, đợi cây chín thì gặt, rồi đem nuôi mấy sinh vật huyền bí từ bìa Rừng Cấm. Vườn càng xanh, bạn nhỏ ghé càng đông.',
    'Bác để sẵn ba hạt bí ngô với ít nước ngoài hiên rồi. Ra vườn đi con, bác chỉ cho!',
  ]),
  postscript: 'Tái bút: Đừng sợ con Fang, nó hiền khô à.',
  signature: 'Hagrid',
});
// Season 2 (26.0): bác Hagrid's letter that opens «Tài năng sinh vật», once (mobile-game keeps the seen flag in the host prefs).
export const SEASON_LETTER=Object.freeze({
 paragraphs:Object.freeze([
  'Có chuyện hay lắm con ơi! Mấy bé con nuôi bấy lâu nay giờ biết giúp vườn rồi đó.',
  'Bé nào lớn rồi mà thân với con từ cấp 3 trở lên là có tài riêng: quái lùng nhùng gặt giùm, đào mỏ đào được nước, Bằng-Mã chở nước về… Thân tới cấp 5 và dạy đủ ba trò thì bé giúp giỏi gấp đôi.',
  'Bé chỉ giúp khi vui, không ốm, không đi rông. Mở «Chăm bé» là thấy tài của từng đứa. Bé nào có ngôi sao trên bảng chuồng là đang chờ con nhờ đó.',
 ]),
 postscript:'Tái bút: Con thủy quái dưới hồ giờ làm chúa cả đáy hồ, đừng để nó nắm tay con nghen.',
 signature:'Hagrid',
});
// Release note (owner rule 22/11/2026: every release, a letter from bác Hagrid, approved by the owner before it ships).
// Shown once per account: its id goes into the server's «Sổ tay» done list (guideDone), where a newer release id replaces it.
// A {title, text} paragraph opens with its title on its own line. Small releases: one paragraph «cập nhật và sửa lỗi».
export const RELEASE_ID='release-27-1';
// 27.1 = Mua nhanh, Vượt ngay, Thửa đất, chuồng thú, Lò sưởi card, dialog frames; owner approved 01/12/2026.
export const RELEASE_LETTER=Object.freeze({
 paragraphs:Object.freeze([
  'Vườn con vừa được bác sửa sang thêm. Lần này có hai cách tiêu Galleons mới, và mấy bảng được làm lại cho dễ nhìn.',
  {title:'Mua nhanh ở bảng Chế biến',text:'Cạnh nút «Làm» giờ có nút «Mua». Bấm một lần là hiện giá, bấm lần nữa là món về kho liền, không cần nguyên liệu, khỏi phải chờ. Mỗi mẻ từ 50.000 tới 100.000 Galleons, món mở ở cấp càng cao thì càng đắt. Món mua kiểu này không cho XP và không tính vào nhiệm vụ.'},
  {title:'Vượt ngay nhiệm vụ',text:'Nhiệm vụ đang làm mà bị kẹt thì bấm «Vượt ngay», bấm lần nữa để xác nhận. Nhiệm vụ thường giá 50.000 Galleons, nhiệm vụ nhiều bước 75.000, nhiệm vụ từ cấp 30 trở lên 100.000. Con vẫn nhận đủ quà như khi tự làm xong.'},
  {title:'Bảng Thửa đất',text:'Mỗi thửa giờ vẽ thành chín ô nhỏ, ô nào chín, ô nào đang lớn, ô nào héo nhìn là thấy. Trên đầu bảng có «Gặt tất cả». Mỗi thửa có nút «Gieo lại» để trồng lại đúng mẫu cũ. Muốn dọn hàng thì bấm «Nhổ hàng» rồi bấm xác nhận, nhổ rồi thì không hoàn hạt.'},
  {title:'Sắp xếp chuồng thú',text:'Bấm «Sắp xếp chuồng thú» để đổi chỗ các bé. Chạm một bé rồi chạm ô bất kỳ là bé chuyển sang đó, ô có bé khác thì hai bé đổi chỗ cho nhau. Lỡ tay thì bấm «Hoàn tác», xong thì bấm «Lưu sắp xếp».'},
  {title:'Lò sưởi Giáng Sinh',text:'Mở bảng Sự kiện là thấy ngay thẻ Lò sưởi đang chạy. Bảng Lò sưởi cũng gọn hơn: năm chặng nằm trên một hàng, chạm chặng nào thì xem chặng đó.'},
  {title:'Khung mới',text:'Hơn ba mươi bảng trong vườn giờ cùng một kiểu khung màu đồng và xanh thông cho dễ nhìn.'},
  {title:'Sửa lỗi',text:'Sửa lỗi bảng Kỷ Nguyên Tận Sức (từ cấp 500) bị lệch khung. Sửa lỗi thẻ gắn bó của các bé bị xô chữ. Nút đang khóa không còn bị tô tím, tiêu đề bảng không còn bị mờ.'},
 ]),
 postscript:'Tái bút: Fang cứ đòi bấm «Vượt ngay» cho khỏi phải đi tắm. Làm gì có nhiệm vụ đó, Fang.',
 signature:'Hagrid',
});
const PLACEHOLDER_NAMES = new Set(['', 'Người làm vườn', 'Thành viên thử nghiệm', 'Xem thử · không lưu']);
export function letterGreeting(name) {
  const clean = String(name ?? '').trim();
  return (PLACEHOLDER_NAMES.has(clean) ? 'Con' : clean) + ' thân mến!';
}
export const TUTORIAL_PLOT = 0;

// Each line stays within eight words.
export const TUTORIAL_LINES = Object.freeze({
  intro: 'Chào con! Vườn này của con đấy.',
  plant: 'Bấm nút sáng, gieo bí ngô nào!',
  grow: 'Nước phép đây, lớn nhanh nào!',
  harvest: 'Chín rồi! Gặt về kho thôi.',
  feed: 'Quái lùng nhùng đói rồi, cho ăn nhé!',
  owl: 'Thư cú tới! Mỗi ngày một lá.',
});

// Puffskein unlocks at level 10, so the first feed is Hagrid's own pet visiting:
// it never joins state.creatures and the approved balance stays untouched.
export const TUTORIAL_GUEST = Object.freeze({species: 'puffskein', col: 1.2, row: 7});

/** True only for an untouched new garden; everyone else skips the tutorial. */
export function tutorialEligible(state) {
  if (!state || state.level !== 1 || state.xp !== 0) return false;
  if ((state.creatures || []).length) return false;
  return !(state.plots || []).some((plot) => (plot?.slots || []).some(Boolean));
}

/**
 * Where a session starts: a saved step resumes, an untouched garden opens Hagrid's letter,
 * everyone else is done. With a wallet only a garden the server has never changed
 * (revision 0) counts as new, so an existing account never sees the tutorial again.
 */
export function tutorialStart(state, {saved = null, connected = false} = {}) {
  if (saved) return saved;
  if (!tutorialEligible(state) || (connected && state.revision !== 0)) return 'done';
  return 'letter';
}

export function loadTutorial(storage) {
  try {
    const step = JSON.parse(storage?.getItem?.(TUTORIAL_KEY) || 'null')?.step;
    return TUTORIAL_STEPS.includes(step) ? step : null;
  } catch {
    return null;
  }
}

export function saveTutorial(storage, step) {
  try {
    storage?.setItem?.(TUTORIAL_KEY, JSON.stringify({step}));
  } catch {}
  return step;
}

/** Facts come from the live state: {planted, mature, harvested} for TUTORIAL_PLOT. */
export function advanceTutorial(step, facts = {}) {
  if (step === 'plant' && facts.planted) return facts.mature ? 'harvest' : 'grow';
  if (step === 'grow' && facts.mature) return 'harvest';
  if ((step === 'plant' || step === 'grow' || step === 'harvest') && facts.harvested) return 'feed';
  return step;
}
