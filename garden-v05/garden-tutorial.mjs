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
export const RELEASE_ID='release-26-56';
// 26.56 Vườn Cây Cổ Thụ, Hầm ủ quả, Vườn Bí Rợ, 2 thẻ cấp 250, thư báo Thương hội; owner approved 28/11/2026.
export const RELEASE_LETTER=Object.freeze({
 paragraphs:Object.freeze([
  'Mấy bữa nay bác với mấy bạn gia tinh xắn tay áo sửa sang lại khắp vườn con. Có mấy món mới, bác kể con nghe.',
  {title:'Vườn Cây Cổ Thụ',text:'Cây ăn quả ở Bìa Rừng giờ cứ 18 giờ là ra quả, không phải chờ 72 giờ như trước. Có Ấn kỷ vật Que Xạo thì còn 16, 14 rồi 12 giờ. Cây hái càng nhiều lần càng lớn: Cây non cho 4 quả, hái đủ 3 lần thành Trưởng thành cho 6 quả, đủ 8 lần thành Sum suê cho 8 quả, đủ 16 lần thành Cổ thụ cho 10 quả.'},
  {title:'Trái Hoàng Kim',text:'Mỗi lần hái, cây có thể ra Trái Hoàng Kim: số quả của cây đó gấp đôi và con được thêm 1 Nước phép (mỗi lần hái nhiều nhất 2 lọ). Cây non có 10 phần trăm, Cổ thụ có tới 40 phần trăm. Quầy chợ giờ mua Táo 120 Galleon, Lê 135 Galleon, Mận 150 Galleon một quả.'},
  {title:'Rung cây hái lộc',text:'Mỗi ngày con rung cây được một lần. Mở «Rung cây hái lộc», canh vạch chạy vô ô sáng rồi bấm đủ 3 nhịp. Rung khéo nhất thì rơi 12 quả, cây đang lớn nhanh thêm 9 giờ, một cây chín liền, thêm 2 Nước phép và 1.200 điểm kinh nghiệm, mà cây nào cũng được tính thêm một lần hái để lên bậc. Rung trật hết vẫn rơi 2 quả, khỏi lo.'},
  {title:'Hầm ủ quả',text:'Quả dư thì đem ủ. Rượu Táo Ấm (4 Táo): mọi bé vui thêm 18 điểm tâm trạng, bé nào đang ốm khỏi liền. Mứt Lê Sương Mai (4 Lê): cây đang lớn ngoài ruộng rút 40 phần trăm thời gian còn lại, đất mỏi khỏe lại. Siro Mận Tím (4 Mận): bữa ăn của các bé, mẻ chế biến và cá dưới ao rút một nửa thời gian còn lại, thêm 500 điểm kinh nghiệm. Ba món này mỗi món ủ 2 lần một ngày.'},
  'Rượu Tam Quả Hoàng Kim (3 Táo, 3 Lê, 3 Mận) mỗi ngày ủ 1 lần: thửa ruộng nhiều cây đang lớn nhất chín ngay, cây ăn quả nhanh thêm 6 giờ, thêm 2 Nước phép, 1.500 điểm kinh nghiệm và 15 điểm Cúp Nhà.',
  {title:'Vườn Bí Rợ',text:'Trái bí bự chảng giờ có khu rào riêng phía tây chòi bác, có cổng vòm treo đèn lồng, xe cút kít chở bí với cái cân đồng. Từ cấp 30 con ra đó gieo bí. Con ma lùm cũng dời lên góc giàn bí, hết che mặt trái bí rồi.'},
  {title:'Hai thẻ đặc biệt từ cấp 250',text:'Cửa hàng, mục «Cao cấp», có hai món dùng 7 ngày. Thẻ buôn bán cao cấp giá 150.000 Galleon: Quầy chợ mua của con tới 1.000.000 Galleon một ngày cho mọi nông sản và sản vật, bỏ luôn giới hạn 100 món mỗi loại. Bùa chăm vườn huyền thoại giá 200.000 Galleon: mở nút «Gieo cả vườn» trên khay gieo, con chọn một hay nhiều loại hạt, bùa tự chia đều lên mọi thửa đang trống. Chưa có bùa thì bấm nút đó là mua được ngay tại chỗ. Thẻ còn hạn thì chưa mua thêm được, hết hạn rồi mua tiếp nghen.'},
  {title:'Thương hội',text:'Có ai mua hay đổi món con treo ở Thương hội là có thư báo trong Hòm thư cú và Thư Sấm trên Mạng Floo. Bán lấy Galleon thì con thấy luôn bảng nhận tiền Gringotts, số tiền đã trừ phí 20 phần trăm.'},
  {title:'Sửa sang khắp vườn',text:'Thanh menu, Cửa hàng, Quầy chợ, Lễ hội, Kho, Xây dựng, Thăm vườn, Thư cú, Sổ tay và Thương hội đều được làm lại cho gọn, dễ nhìn trên điện thoại. Hai khu mới cũng đổi theo mùa: tuyết phủ, lá thu, mưa, và lên đèn ban đêm.'},
 ]),
 postscript:'Tái bút: Rượu Táo Ấm là cho mấy bé uống, con đừng có lén nếm. Lần trước bác nếm thử một ngụm, Fang phải dắt bác về chòi đó.',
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
