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
export const RELEASE_ID='release-26-55';
// 26.55 Người cá + Nàng tiên (docs/garden/merfolk-fairy-plan.md Phần 4), owner approved 24/11/2026.
export const RELEASE_LETTER=Object.freeze({
 paragraphs:Object.freeze([
  'Hồi giờ bác cứ thắc mắc sao hồ với bìa rừng nhà con rộng vậy mà vắng khách. Giờ thì có hai vị khách quý chịu về ở hẳn với con rồi đó.',
  {title:'Người cá',text:'Từ cấp 200, con xây Hồ rong (bậc hồ thứ hai) xong là mời được người cá về hồ, ở chung với Thủy quái và Ma da. Bé hay ngồi trên mỏm đá bờ hồ. Bé ăn «Quà của hồ» nấu từ 6 Cá nhỏ và 3 Tảo bạc, và để lại Ngọc trai hồ.'},
  {title:'Nàng tiên',text:'Từ cấp 250, con mời được nàng tiên về hàng cây ven rừng phía bắc vườn. Nàng không cần chuồng. Nàng ăn «Mật hoa» nấu từ 3 Cúc trắng và 3 Dâu tây, và để lại Bụi tiên. Vườn con có «Ươm vườn cây» thì nàng bay qua mấy gốc cây ăn quả chơi.'},
  {title:'Tài của hai bé',text:'Bé lớn rồi và thân với con tới gắn kết cấp 3 là có tài, mỗi ngày nhờ được một lượt. Người cá hát một khúc là cá chép dưới hồ lên lưới hết, Ruộng nước gặt xong, bỏ thẳng vô kho cho con. Nàng tiên rắc một nắm bụi tiên là cây đang lớn khắp vườn chín hết, con chỉ việc ra gặt.'},
  'Hai bé còn có tài lúc nào cũng có. Có người cá ở đó thì Thủy quái với Ma da lúc nào cũng vui, chẳng bao giờ ốm. Đêm nào nàng tiên cũng thắp đèn từ 6 giờ chiều tới 6 giờ sáng: mấy bé trên cạn giữ nguyên tâm trạng, ma lùm không dám mò vô cắn cây.',
  'Thân tới gắn kết cấp 5 và dạy đủ ba trò thì mỗi ngày nhờ được hai lượt, mà tài cũng lớn hơn. Người cá hát xong thì bé nào trong vườn đang ăn dở cũng ăn xong luôn. Nàng tiên rắc bụi thì cây ăn quả ở Bìa Rừng chín theo, thửa nào đất mệt cũng khỏe lại.',
  {title:'Vỏ sò hát và Giọt sương tiên',text:'Hết lượt trong ngày mà con còn muốn nhờ thì mua ở cửa hàng. Vỏ sò hát giá 2.500 Galleon, cho người cá hát thêm một lần. Giọt sương tiên giá 4.500 Galleon, cho nàng tiên rắc thêm một lần. Mỗi món dùng tối đa 2 lần mỗi ngày, trong kho giữ tối đa 10 món. Nút dùng hay mua nằm ngay trong thẻ kỹ năng ở «Chăm bé».'},
  'Bé nào đang buồn, đang ốm hay đi lạc thì không giúp được. Mà có bị từ chối thì món với Galleon của con vẫn còn nguyên, khỏi lo. Ngọc trai hồ với Bụi tiên thì không tặng hay treo lên Thương hội được đâu.',
  {title:'Sổ tay',text:'Sổ tay có thêm bài Người cá và Nàng tiên. Con bấm «Hướng dẫn» trong thẻ kỹ năng, mở tab «Cá và tiên» là thấy đủ bảng nghen.'},
 ]),
 postscript:'Tái bút: Người cá hát dưới nước thì hay, mà ngoi lên khỏi mặt nước là nghe rợn tóc gáy. Con cứ để bé hát dưới hồ nghen.',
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
