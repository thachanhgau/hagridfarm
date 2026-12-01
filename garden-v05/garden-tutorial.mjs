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
export const RELEASE_ID='release-27-0';
// 27.0 = V27 + V27.1 + V27.2 + 01/12 fixes in one letter; owner approved 01/12/2026.
export const RELEASE_LETTER=Object.freeze({
 paragraphs:Object.freeze([
  'Tháng 12 tới rồi, vườn con cũng đón Giáng Sinh. Bác kể con nghe từng món mới.',
  {title:'Lò sưởi Giáng Sinh',text:'Chạm vào lò sưởi trong vườn là thấy lịch Giáng Sinh, chia làm năm chặng từ đầu tháng tới đêm Giao thừa. Chặng nào đang mở thì sáng lên, con làm theo là có quà.'},
  {title:'Người Tuyết và đống tuyết',text:'Suốt tháng 12, mỗi ngày con đắp Người Tuyết cạnh lò sưởi một lần, được 6 bình nước và 5 điểm Cúp Nhà. Đắp đủ lượt thì Người Tuyết lớn thêm một bậc, cao nhất bậc 5, mỗi lần lớn được thêm một quả Pháo Nổ. Bạn bè ghé vườn cũng đắp phụ được, mỗi ngày tối đa ba bạn. Ngoài vườn mỗi ngày còn có ba đống tuyết lấp lánh. Chạm vào để nhặt Bông tuyết, nhặt đủ ba đống thì được thêm một quả Pháo Nổ.'},
  {title:'Pháo Nổ Phù Thủy',text:'Mở bảng Lò sưởi để giật Pháo Nổ, mỗi ngày ba quả. Quả nào cũng có quà bất ngờ: nước, Nước phép, Nước suối thần, Vớ len cho gia tinh, hoặc cả đàn thú vui hẳn lên. Hết Pháo Nổ thì đổi 3 Bông tuyết lấy một quả.'},
  {title:'Ném tuyết và bắt Ma Lùm',text:'Từ 11 tới 17/12 là trận ném tuyết, mỗi ngày ném ba banh. Canh chấm trắng chạy vô vùng vàng ở giữa rồi bấm «Ném ngay!». Trúng hồng tâm thì được thêm 3 điểm Cúp Nhà và một Pháo Nổ. Từ 18 tới 25/12, Ma Lùm đội mũ Noel lẻn vô vườn rình bàn tiệc. Mỗi ngày con bắt nó được một lần, được bí ngô, cúc, dâu và một Pháo Nổ.'},
  {title:'Đêm Noel tới Giao thừa',text:'Đêm 24 và 25/12 bác để quà bí mật ở lò sưởi. Từ đêm Noel, con bấm «Chụp bưu thiếp» để làm Bưu thiếp Mùa Đông Rừng Cấm của vườn mình. Từ 26 tới 30/12, mỗi ngày con treo một Điều Ước 2027 lên lò sưởi, treo đủ năm điều thì được 2 Nước suối thần. Tối 31/12, từ 6 giờ, chạm lên bầu trời vườn để bắn pháo hoa màu Nhà con.'},
  {title:'Gia tinh',text:'Giỏ đan của Hermione giờ đan một lần được tới năm cái Vớ hoặc Nón len. Bỏ Vớ và Nón vào hộp trong bảng Gia tinh là gia tinh làm việc cho con: một Vớ là một công, một Nón là hai công. Bảng Gia tinh có thêm việc đặc biệt, như Ca Trực Đêm 12 giờ, trong 12 giờ đó gia tinh làm được nhiều việc hơn.'},
  {title:'Nhờ thú làm việc',text:'Bấm «Nhờ thú nhanh» để nhờ hết các bé đang rảnh trong một lần, khỏi bấm từng bé. Bật «Tự phụ việc khi vắng ≥ 2 giờ» thì con đi vắng từ hai giờ trở lên, các bé tự làm giúp. Về tới, mở nhật ký là biết bé nào đã làm gì.'},
  {title:'Kỹ năng lên bậc',text:'Kỹ năng của các bé giờ có tới Bậc 4, bậc càng cao giúp càng nhiều. Bậc 3 mở khi con tới cấp 500 và thân với bé tới gắn bó cấp 6, hoặc khi con tới cấp 1.000. Bậc 4 mở ở cấp 1.000 với gắn bó cấp 9. Norbert nở rồi cũng có kỹ năng riêng: phun hơi ấm cho mẻ chế biến và Giỏ đan xong sớm hơn.'},
  {title:'Từ cấp 500',text:'Con lên cấp 500 là mở khu mới tên Kỷ Nguyên Tận Sức. Mỗi tuần có Hợp đồng của Đại Sảnh Đường và Bộ Pháp Thuật: giao nông sản theo ba chặng, xong được Nước suối thần, Nón len, điểm Cúp Nhà và ba khung Floo riêng. Lò Ủ Tinh Chất dùng nông sản để ủ thuốc, giúp lên cấp nhanh hơn hoặc làm vườn chạy nhanh hơn. Đơn khó có thêm loại 4 và 5 sao. Truyện vườn có thêm Hồi 5, kéo dài từ cấp 520 tới cấp 2.000.'},
  {title:'Bày đồ không đè nhau',text:'Đặt đồ trang trí mà vướng món khác thì thanh đặt đồ ghi rõ món nào đang cản. Bấm «Chỗ trống» để món đồ tự tìm chỗ trống gần nhất. Trong khay Trang trí, món nào đang đè lên món khác sẽ được báo, con bấm «Tự dời chỗ trống» hoặc «Cất vào kho».'},
  {title:'Đặt tên và khoe vườn',text:'Mở menu «Khu vườn» để đặt tên riêng cho vườn. Muốn khoe thì bấm «Khoe vườn», tự chọn góc con thích rồi chụp.'},
  {title:'Vườn thi Giáng Sinh',text:'Ở vườn thi trang trí Giáng Sinh, bãi đất sau vườn sát mép hồ giờ bày đồ được. Mặt hồ thì vẫn để trống.'},
  {title:'Sửa lỗi',text:'Sửa lỗi nhiệm vụ «Giao đơn hàng» không đếm Đơn khó. Đơn khó con đã giao trong lúc làm nhiệm vụ giờ cũng được tính. Sửa lỗi vườn đứng mãi ở chữ «Đang nối ví…». Thẻ thử thách «Sinh vật vui 3 ngày liền» giờ ghi tên bé nào chưa đủ vui, hoặc báo hôm nay đã được tính. Menu «Khu vườn», bảng Gia tinh, khu Bí rợ và Sổ ma lùm được làm lại cho gọn, dễ nhìn trên điện thoại.'},
 ]),
 postscript:'Tái bút: Fang cứ đòi bác đặt tên vườn là «Vườn của Fang». Bác chưa chịu đâu.',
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
