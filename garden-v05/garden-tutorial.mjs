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
export const RELEASE_ID='release-27-1-34';
// This letter: one market cap a week, cheaper seeds and pass, whole-garden skills, House Cup and pumpkin prizes, and the story
// «Ai vặn cổ gà của bác Hagrid?» (its own letter, approved 30/12/2026, never went out alone). DRAFT until the owner approves it.
export const RELEASE_LETTER=Object.freeze({
 paragraphs:Object.freeze([
  'Bác tính lại chuyện mua bán trong vườn rồi con ơi. Chuồng gà của bác cũng có chuyện, bác cần con giúp một tay.',
  {title:'Quầy chợ',text:'Quầy tính tiền theo tuần, mỗi tuần trả tối đa 42.000 Galleons. 700 nông sản với 100 sản vật bán trước được giá ngon, phần sau còn 1 Galleon một món, trái cây 2 Galleons, bán bao nhiêu cũng được. Trái cây với món con trồng tới Thạo nghề, Bậc thầy rẻ hơn hồi trước, nên bán món đắt trước nghe con.'},
  {title:'Hạt giống và Bùa chăm vườn huyền thoại',text:'Gói hạt nào cũng còn 1 Galleon. Bùa để gieo cả vườn còn 5.000 Galleons cho bảy ngày.'},
  {title:'Que Xạo, Bê trăng, Nhím quậy',text:'Nhờ một lượt là giúp cả vườn, không còn một hai thửa.'},
  {title:'Cúp Nhà và Bí rợ bự chảng',text:'Từ tuần 04/01, Nhà thắng mỗi tuần chia nhau 20.000 Galleons theo điểm, mỗi người tối đa 4.000 Galleons. Ba trái bí nặng nhất tuần được thêm 7, 4, 2 ngày Bùa chăm vườn huyền thoại.'},
  {title:'Ai vặn cổ gà của bác Hagrid?',text:'Truyện mới, năm chương, mở từ cấp 10. Con chạm vào chuồng gà cạnh chòi để đọc lá thư đầu.'},
 ]),
 postscript:'Tái bút: Fang không có ăn vụng gà đâu. Bác hỏi nó rồi.',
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
