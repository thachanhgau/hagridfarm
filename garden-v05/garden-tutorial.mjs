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
export const RELEASE_ID='release-26-53';
export const RELEASE_LETTER=Object.freeze({
 paragraphs:Object.freeze([
  'Mấy tuần nay bác bận tối mắt, vì khu vườn của con vừa có thêm cả đống thứ mới. Bác viết hết ra đây cho con khỏi bỡ ngỡ nghen.',
  {title:'La bàn của bác',text:'Cái nút tròn ở góc trên bên trái giờ là la bàn. Nó luôn chỉ việc cần làm nhất lúc này: cây sắp héo, quà đang chờ nhận, chương truyện đang dở, việc trong ngày. Con chạm vào là nó dẫn con tới đúng chỗ. Con nhấn giữ thì mở thẻ «Hôm nay», xem hết việc trong ngày, việc nào xong rồi thì mờ đi.'},
  {title:'Truyện vườn bác Hagrid',text:'Từ cấp 30, bác gửi con từng chương truyện, cả thảy 26 chương, đi tới tận cấp 500. Mỗi chương mở bằng một lá thư của bác và có ba việc làm trong vườn. Làm xong thì con nhận 6 Nước phép, từ 3 tới 5 Nước suối thần và 9 hạt giống, rồi một nhân vật ghé vườn và để lại kỷ vật bày lên Kệ kỷ vật. Vườn nào đã lên cấp cao rồi cũng chơi đủ từ chương đầu tiên, lần lượt từng chương.'},
  {title:'Thăm vườn và Hòm thư cú',text:'Bảng Thăm vườn được làm lại cho gọn. Ngay đầu bảng là Hòm thư cú của con. Ai ghé vườn, chăm giúp, dập lửa giúp, thả tim, để lại lời nhắn hay gửi quà, cú đều mang thư về. Thư được xếp theo từng ngày, và mỗi ngày có một tin báo trên Mạng Floo.'},
  'Khi ghé vườn bạn, mỗi ngày con được để lại một lời nhắn, tối đa 120 ký tự, và thả một trái tim. Lời nhắn mới nhất hiện trong Sổ lưu bút của khu vườn đó cho khách sau cùng đọc.',
  'Con tìm được vườn bạn theo tên. Các thẻ Gần đây, Bạn vườn, Ai ghé tôi, Nhiều tim và Nhờ giúp giúp con biết ai hay qua lại và ai đang cần giúp.',
  {title:'Tặng đồ',text:'Từ cấp 30, khi con đã gặt vụ nông sản đầu tiên, con tặng bạn được món có trong Kho hoặc hạt giống. Quà nằm trong Hòm thư cú tới khi bạn bấm «Nhận», không bao giờ mất.'},
  {title:'Thương hội',text:'Con treo món lên Chợ để đổi lấy món khác, hoặc bán lấy Galleons. Đổi đồ thì không mất phí. Bán thì Thương hội giữ phí 20 phần trăm giá bán. Mỗi người treo cùng lúc tối đa 20 món, món treo không hết hạn và gỡ xuống lúc nào cũng được. Kỷ vật Truyện vườn, đồ của Công trình chung và trang Sổ khách quý thì gắn với vườn của con, không treo được và không tặng được.'},
  {title:'Cú nhờ việc',text:'Mỗi ngày con nhờ được hai việc, ví dụ «Cần 10 Dâu tây cho Đơn hàng». Bạn vườn thấy việc của con trong thẻ «Nhờ giúp» và gửi đồ qua. Người giúp được bác viết thư cảm ơn, được tim vàng, và nếu giúp từ 5 món trở lên thì được 10 điểm Cúp Nhà, tối đa 30 điểm mỗi ngày.'},
  {title:'Công trình chung',text:'Mỗi tuần bác rủ cả xóm làm chung một công trình, như sửa hàng rào bìa rừng hay dựng lại chòi sau bão. Ai cũng góp nông sản và sản vật trong Kho. Đủ mỗi mốc là một phần công trình hiện ra cạnh chòi trong vườn của mọi người, chạm vào là mở bảng công trình. Con góp đủ phần của con thì nhận một món trang trí giữ mãi. Bảng «Ghi công» ghi tên những người góp nhiều nhất.'},
  {title:'Thẻ tem cú',text:'Ngày nào con chăm vườn thì được đóng một con tem. Đủ 5 trong 7 ngày của tuần, không cần liền nhau, con mở được rương tuần: 60 Nước, 3 Nước phép, và từ cấp 30 có thêm 1 Nước suối thần.'},
  {title:'Khách quý ghé vườn',text:'Từ cấp 10, mỗi ngày có một vị khách ghé vườn con chừng hai tiếng, vào khoảng từ 6 giờ sáng tới 9 giờ tối: Hedwig, Fang, Buckbeak, Neville hoặc Luna. Con chạm vào khách để xem một cảnh nhỏ và ghi một trang vào Sổ khách quý. Gặp khách ở vườn bạn thì mỗi ngày được ghi thêm một trang. Sổ có 24 trang, đủ mỗi bộ 4 trang là con có một khung Floo mới.'},
  {title:'Sổ tay',text:'Sổ tay có thêm bài cho mọi thứ mới ở trên, mở dần theo cấp của con. Mấy câu báo khi biểu diễn cũng được bác viết lại cho ngắn gọn.'},
  'Bác sửa thêm vài lỗi nhỏ cho vườn chạy êm hơn. Có gì chưa rõ thì con mở Sổ tay hay bấm «Hướng dẫn» trong từng bảng nghen.',
 ]),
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
