// «Sổ tay bác Hagrid» (owner decision 18/10/2026): after the first-three-minutes tutorial,
// one short lesson at a time walks a player through every action, from level 1 to Bìa Rừng
// (owner 21/11/2026 «làm lại sổ tay theo những update mới»: lessons past level 20 added).
// A lesson's card shows only within CARD_WINDOW levels of it, so a long-standing garden is not
// walked back through old lessons; the «Sổ tay» panel lists every lesson.
// A lesson opens at its level, shows only when it can be acted on, lights the button to
// press (first visible selector wins) and finishes from the real game fact or event, so a
// player who already did it is never asked. «Đã hiểu» always finishes it too.
// With a wallet the finished ids live on the server (garden.tutorial.guide, action guideDone).

const L = (id, level, title, line, targets, done, when = null) => Object.freeze({id, level, title, line, targets: Object.freeze(targets), done, when});

export const GUIDE = Object.freeze([
  L('care', 1, 'Chăm cây', 'Chạm hàng cây đang lớn rồi bấm Chăm cây: chín sớm 1/4 thời gian, mỗi ngày 3 lượt.',
    ['#cropCareButton'], f => f.ev.has('care'), f => f.growing),
  L('owl-claim', 1, 'Thư cú', 'Làm xong việc cú giao thì mở thư cú nhận quà nhé!',
    ['#owlMailButton', '#menuButton'], f => f.ev.has('claimQuest'), f => f.questReady),
  L('chest', 1, 'Rương Cú Vàng', 'Xong cả ba việc cú giao, mở Rương Cú Vàng lấy Nước phép!',
    ['#owlMailButton', '#menuButton'], f => f.ev.has('claimChest'), f => f.chestReady),
  L('shop', 1, 'Cửa hàng', 'Sắp hết hạt hay nước thì ghé Cửa hàng mua thêm.',
    ['#shopButton', '#suppliesButton'], f => f.ev.has('buy'), f => f.connected && f.lowSupplies),
  L('mix', 2, 'Gieo xen', 'Cúc trắng mở rồi! Mỗi thửa trồng được tới ba loại cây.',
    ['#seedTray [data-id="daisy"]', '#sowTool'], f => f.planted('daisy')),
  L('decor', 3, 'Trang trí', 'Mở Thêm › Khung cảnh xem đồ mới cho vườn nhé con.',
    ['#sceneryButton', '#menuButton'], f => f.ev.has('panel:scenery') || f.decorated),
  L('roadmap', 4, 'Lộ trình', 'Bấm vào cấp của con để xem đường lên cấp và quà sắp mở.',
    ['#levelButton'], f => f.ev.has('panel:profile') || f.ev.has('panel:roadmap')),
  L('build-intro', 5, 'Xây dựng', 'Nông sản để dành mở thửa, mở chuồng. Xem ở nút Xây dựng.',
    ['#buildTool'], f => f.ev.has('mode:build')),
  L('boost', 6, 'Nước phép', 'Chạm hàng đang lớn, bấm Nước phép: cả hàng lớn nhanh hơn.',
    ['#boostButton'], f => f.ev.has('boost'), f => f.growing && f.boost > 0),
  // Section 4: the stamp card, from any level (same frame as Công trình chung).
  L('stamps', 6, 'Thẻ tem cú', 'Ngày nào làm việc trong vườn cũng được một tem; đủ 5 tem trong tuần là mở rương tuần, không cần liên tục.',
    ['#nextGoal'], f => f.ev.has('works') || f.stampsClaimed, f => f.connected),
  L('pattern', 7, 'Gieo lại theo mẫu', 'Gặt xong, «Gieo lại» trồng lại đúng mẫu cũ của thửa.',
    ['#replantButton', '#sowTool'], f => f.ev.has('replant')),
  L('craft', 9, 'Bàn thức ăn', 'Đem bí ngô làm Khẩu phần Bí ngô ở Bàn thức ăn.',
    ['#craftTool'], f => f.has('puff_feed') || f.ev.has('craft')),
  L('pen', 10, 'Mở chuồng', 'Chuồng đầu tiên miễn phí! Vào Xây dựng mở chuồng nào.',
    ['#buildTool'], f => f.built('pen_1') || f.building('pen_1')),
  L('adopt', 10, 'Đón quái lùng nhùng', 'Chuồng xong rồi, đón quái lùng nhùng về nuôi thôi!',
    ['#adoptButton', '#petAdoptTab', '#creatureTool'], f => f.creatures > 0, f => f.built('pen_1')),
  L('feed', 10, 'Cho ăn', 'Chạm con thú viền vàng là cho ăn; đủ bữa nó lớn và cho sản phẩm.',
    ['.pet-card[data-phase=hungry]', '#creatureTool'], f => f.fed, f => f.creatures > 0),
  L('claim-animal', 10, 'Thu sản phẩm', 'Ăn xong rồi! Chạm con thú để nhận quà.',
    ['.pet-card[data-phase=ready]', '#creatureTool'], f => f.ev.has('claimAnimals'), f => f.mealReady),
  L('pet', 10, 'Vuốt ve', 'Vuốt ve mỗi ngày cho sinh vật thân với con hơn; con đang ăn thì bữa xong sớm hơn.',
    ['#petButton', '.pet-card[data-phase=eating]', '#creatureTool'], f => f.ev.has('pet'), f => f.creatures > 0),
  L('tricks', 10, 'Chăm bé', 'Bấm Chăm bé để chơi, chải lông và dạy trò; bé vui từ 80 trở lên thì cho thêm sản phẩm.',
    ['#moodButton', '.pet-card[data-phase=eating]', '#creatureTool'], f => f.ev.has('tendCreature'), f => f.connected && f.creatures > 0),
  L('visit', 10, 'Thăm vườn', 'Mở Thêm, chọn Thăm vườn: mỗi ngày «Chăm giúp» bạn bè 3 lần, cây của bạn chín sớm 15 phút.',
    ['#menuButton'], f => f.ev.has('panel:tour'), f => f.connected),
  L('mailbox', 10, 'Hòm thư cú', 'Thêm › Thăm vườn › Hòm thư cú giữ thư, lời nhắn và quà bạn bè gửi; quà phải bấm Nhận mới vào Kho.',
    ['#menuButton'], f => f.ev.has('panel:mail'), f => f.connected),
  // Section 5 (22/11/2026): the day's visitor and «Sổ khách quý», from the visit level.
  L('guests', 10, 'Khách quý ghé vườn', 'Mỗi ngày một người bạn của bác Hagrid ghé vườn con hai tiếng; chạm vào khách để ghi một trang Sổ khách quý, đủ bốn trang một bộ thì được khung Floo.',
    ['#nextGoal'], f => f.ev.has('guest'), f => f.connected && f.guests),
  L('plot4', 12, 'Thửa thứ tư', 'Đủ bí ngô với yến mạch là mở được thửa thứ tư!',
    ['#buildTool'], f => f.built('plot_4') || f.building('plot_4')),
  L('fruit', 13, 'Khẩu phần trái cây', 'Bàn thức ăn có món mới: Khẩu phần trái cây.',
    ['#craftTool'], f => f.has('puff_fruit') || f.ev.has('craft:puff_fruit')),
  L('cake', 14, 'Bánh Bí ngô', 'Bánh Bí ngô để dành cho quái lùng nhùng đó con.',
    ['#craftTool'], f => f.has('puff_cake') || f.ev.has('craft:puff_cake')),
  L('gnome', 15, 'Ma lùm', 'Mỗi ngày 5 con ma lùm ló ra trong vườn; bấm vào ném nó qua rào, mỗi con được 1 Nước.',
    [], f => f.ev.has('gnome'), f => f.gnomeUp),
  L('orders', 15, 'Đơn hàng', 'Thêm › Việc Hagrid có 3 đơn mỗi ngày; giao đủ hàng được XP và 1 Nước phép.',
    ['#menuButton'], f => f.ev.has('deliverOrder'), f => f.connected),
  L('today', 15, 'Hôm nay', 'Mục tiêu gần chỉ việc nên làm trước; giữ ngón tay trên nó để xem việc hôm nay: thư cú, đơn hàng, ma lùm.',
    ['#nextGoal'], f => f.ev.has('today'), f => f.connected),
  L('dittany', 16, 'Bạch tiễn', 'Bạch tiễn mở rồi, gieo thử một hàng đi con!',
    ['#seedTray [data-id="dittany"]', '#sowTool'], f => f.planted('dittany')),
  L('insects', 17, 'Hộp côn trùng', 'Hộp côn trùng nuôi mồi cho Que Xạo; chờ xong thì nhận.',
    ['#craftTool'], f => f.has('insects') || f.ev.has('craft:insects')),
  L('bowtruckle', 18, 'Đón Que Xạo', 'Que Xạo tới rồi! Nhớ làm sẵn khẩu phần cành lá.',
    ['#adoptButton', '#petAdoptTab', '#creatureTool'], f => f.hasCreature('bowtruckle')),
  L('cup', 20, 'Cúp Nhà', 'Gặt cây, xong việc cú giao và giao đơn đều cộng điểm Cúp Nhà cho Nhà của con mỗi tuần. Từ 04/01, Nhà thắng tuần chia nhau 20.000 Galleons.',
    ['#menuButton'], f => f.ev.has('panel:work'), f => f.connected),
  L('level20', 20, 'Cấp 20', 'Cây, bữa ăn và chế biến vẫn nhanh gấp đôi, mãi mãi; Nước phép và Chăm cây còn rút thêm.',
    [], () => false),
  L('skills', 20, 'Tài năng sinh vật', 'Sinh vật lớn và gắn kết cấp 3 thì có tài năng giúp vườn; dùng ở Chăm bé.',
    ['#moodButton', '.pet-card[data-phase=eating]', '#creatureTool'], f => f.ev.has('skill'), f => f.skillReady),
  L('market', 25, 'Quầy chợ', 'Cửa hàng › Quầy chợ mua hết nông sản con gặt. Mỗi tuần 700 nông sản với 100 sản vật đầu được giá ngon, phần sau rẻ hơn; bán món đắt trước nghe con.',
    ['#shopButton', '#suppliesButton'], f => f.sold, f => f.connected),
  // Section 4 (22/11/2026): the weekly shared project (the stamp card's lesson sits at level 6).
  L('works', 30, 'Công trình chung', 'Mỗi tuần bác Hagrid giao cả diễn đàn một công trình; góp sản vật từ Kho cho ba mốc chung, đủ phần của mình thì nhận món trang trí giữ mãi.',
    ['#nextGoal'], f => f.ev.has('works'), f => f.connected && f.works),
  L('pumpkin', 30, 'Bí rợ bự chảng', 'Mỗi tuần một hạt bí ở khu Vườn Bí Rợ riêng cạnh chòi bác Hagrid; ngày nào cũng chăm, 20 giờ Chủ nhật cân bí lấy giải.',
    [], f => f.ev.has('pumpkin') || f.pumpkin, f => f.connected),
  L('gift', 30, 'Tặng đồ', 'Ghé vườn bạn rồi bấm Tặng đồ: món rời Kho ngay, bạn nhận ở Hòm thư cú.',
    ['#menuButton'], f => f.ev.has('gift'), f => f.connected),
  L('ask', 30, 'Cú nhờ việc', 'Thăm vườn › Nhờ giúp: mỗi ngày ghim tối đa 2 việc nhờ; giúp bạn vườn được thư cảm ơn, điểm Cúp Nhà và tim vàng.',
    ['#menuButton'], f => f.ev.has('ask'), f => f.connected),
  L('trade', 30, 'Thương hội', 'Thêm › Thương hội: treo món đổi món hoặc bán lấy Galleons; Thương hội giữ hộ món tới khi có người nhận.',
    ['#menuButton'], f => f.ev.has('panel:trade'), f => f.connected),
  L('story', 30, 'Truyện vườn', 'Từ cấp 30 bác Hagrid gửi thư từng chương: làm đủ ba việc, nhận quà và một kỷ vật bày lên Kệ kỷ vật.',
    ['#missionButton', '#menuButton'], f => f.ev.has('claimMission'), f => f.connected),
  // Added 26/12/2026 (owner approved the wording). The week opens 04/01/2027, so its card waits for the server's `week`.
  L('week', 30, 'Tuần lễ của bác Hagrid', 'Từ 04/01, mỗi tuần một chủ đề, bảy việc; xem ở Nhiệm vụ › Tuần này.',
    ['#missionButton', '#menuButton'], f => f.ev.has('week'), f => f.week),
  L('day-weather', 30, 'Thời tiết trong ngày', 'Ngày hạn gieo tốn 2 Nước; sau ngày mưa thửa trống mọc cỏ, nhổ được 1 Nước.',
    [], f => f.ev.has('grass'), f => f.dayWeather),
  L('tidy', 30, 'Bày gọn', 'Bố trí › Bày gọn xếp lại cả vườn; xem trước rồi mới đổi, trả về như cũ được.',
    ['#decorDockTidy', '#buildTool'], f => f.tidied, f => f.connected),
  L('shelf', 50, 'Kệ kỷ vật', 'Bác tặng Kệ kỷ vật: bày bể cá, tượng ma lùm, cúp bí và Ấn kỷ vật cho khách xem.',
    ['#sceneryButton', '#menuButton'], f => f.ev.has('shelf'), f => f.connected),
  L('keepsake', 50, 'Ấn kỷ vật', 'Đủ 5, 15 rồi 40 kỷ vật của một loài thì Ấn kỷ vật lên bậc, tài năng loài đó mạnh hơn.',
    ['#levelButton'], () => false, f => f.connected),
  L('tan-suc', 101, 'Bậc Tận Sức', 'Qua cấp 100 là bậc Tận Sức, cấp mới hiện dần trong Lộ trình tới cấp 10.000.',
    ['#levelButton'], f => f.ev.has('panel:roadmap')),
  L('duty', 130, 'Trách nhiệm', 'Cây chín quá 1 ngày sẽ héo, quá 2 ngày chết khô; vắng vườn 1 ngày là ma lùm vào ăn.',
    ['#dutyChip', '#dutyButton', '#menuButton'], f => f.ev.has('duty'), f => f.connected),
  L('leave', 130, 'Nhờ bác trông vườn', 'Đi xa thì nhắn bác Hagrid trông vườn, mỗi tháng tối đa 7 ngày.',
    ['#dutyChip', '#dutyButton', '#menuButton'], () => false, f => f.connected),
  L('pond', 130, 'Ao cá', 'Xây Ao cá ở Xây dựng, thả cá giống ở Hồ nuôi; cá lớn thì «Kéo lưới».',
    ['#pondTool', '#buildTool'], f => f.built('pond_1') || f.ev.has('pond'), f => f.connected),
  L('night-pond', 130, 'Khách đêm', 'Từ 19 giờ tới 5 giờ sáng, Mực khổng lồ và Người cá ghé ao; bấm vào để nhận quà.',
    [], f => f.ev.has('nightPond'), f => f.connected && f.built('pond_1')),
  L('homes', 130, 'Dời chuồng', 'Xây dựng › Bố trí cho đổi chỗ đứng của từng sinh vật và cất hết đồ trang trí một lần.',
    ['#buildTool'], f => f.ev.has('setCreatureHomes') || f.ev.has('storeAllDecorations'), f => f.connected),
  L('rotation', 160, 'Luân canh', 'Một thửa gặt liền 3 vụ cùng họ cây thì đất mệt, thu ít dần; trồng họ khác là đất khỏe lại.',
    ['#plotsButton', '#menuButton'], () => false, f => f.connected),
  L('fertilize', 160, 'Bón phân', 'Thửa đang mệt có nút «Bón phân trăng»: tốn 1 Phân bón trăng của Bê trăng, mỗi thửa một lần mỗi ngày.',
    ['#plotsButton', '#menuButton'], f => f.ev.has('fertilize'), f => f.connected),
  L('hard-order', 160, 'Đơn khó', 'Việc bác Hagrid có thêm Đơn khó mỗi ngày: chọn 1 tới 3 sao, giao trong 48 giờ lấy dấu thử thách.',
    ['#menuButton'], f => f.ev.has('challenge'), f => f.connected),
  L('favourite', 160, 'Khẩu vị', 'Mỗi ngày mỗi loài thích một loại cây; làm khẩu phần bằng cây đó thì bé vui hơn.',
    ['#craftTool'], () => false, f => f.connected && f.creatures > 0),
  L('weather', 200, 'Tuần thời tiết', 'Mỗi tháng một tuần sương giá, mưa hoặc nắng hạn, báo trước; trồng cây hợp trời thì thu gấp đôi.',
    [], () => false, f => f.connected),
  L('store-building', 200, 'Cất thửa, chuồng', 'Thửa trống, chuồng thừa và nhà kính cất được ở Bố trí để lấy đất trang trí.',
    ['#buildTool'], f => f.ev.has('storeBuilding'), f => f.connected),
  L('milestone', 200, 'Thử thách mốc', 'Cấp 200, 250 tới 450 có thử thách trong Việc bác Hagrid; thắng được huy hiệu và sao trên khung Floo.',
    ['#menuButton'], f => f.ev.has('challenge'), f => f.connected),
  // Người cá 200 / Nàng tiên 250 (docs/garden/merfolk-fairy-plan.md, owner 24/11/2026).
  L('merfolk', 200, 'Người cá', 'Xây Hồ rong rồi mời người cá về hồ. Bé lớn và gắn kết cấp 3 thì hát «Khúc hát dưới hồ»: cả hồ gặt ngay; Thủy quái, Ma da luôn vui.',
    ['#adoptButton', '#petAdoptTab', '#creatureTool', '#buildTool'], f => f.hasCreature('merfolk'), f => f.connected),
  L('fairy', 250, 'Nàng tiên', 'Mời nàng tiên về hàng cây ven rừng. Bé lớn và gắn kết cấp 3 thì rắc «Bụi tiên»: cả vườn chín ngay; hết lượt thì dùng Giọt sương tiên.',
    ['#adoptButton', '#petAdoptTab', '#creatureTool'], f => f.hasCreature('fairy'), f => f.connected),
  L('edge', 260, 'Bìa Rừng', 'Bác nhờ ba việc ở Bìa Rừng: phát lối mòn, rào bãi chăn, ươm vườn cây.',
    ['#orchardTool', '#menuButton'], f => f.built('edge_1'), f => f.connected),
  L('orchard', 260, 'Vườn Cây Cổ Thụ', 'Trồng cây non vào hố: 18 giờ ra quả, lớn dần lên Bậc 4 Cổ thụ (10 quả/vụ, Trái Hoàng Kim ×2). Mỗi ngày bấm «Rung» hái lộc & dùng «Ủ quả» pha rượu phép!',
    ['#orchardTool', '#menuButton'], f => f.ev.has('orchard'), f => f.connected && f.built('edge_3')),
  L('greenhouse', 500, 'Nhà kính số ba', 'Chạm nhà kính trong vườn để trồng cây lạ; xếp đúng tính nết thì cây tốt nhất.',
    [], f => f.ev.has('greenhouse'), f => f.greenhouse),
  L('book', 500, 'Sổ Việc Rừng Cấm', 'Nhiệm vụ › Sổ Việc: chín việc một chương, xong thì mở trang vàng.',
    ['#missionButton', '#menuButton'], f => f.ev.has('book'), f => f.book),
]);

/** Facts a lesson reads. `ev` holds this session's events: actions, 'craft:<recipe>', 'panel:<name>', 'mode:<mode>'. */
export function guideFacts({E, state, now, snapshot = null, connected = false, ev = new Set()}) {
  const slots = (state.plots || []).flatMap(plot => plot?.slots || []).filter(Boolean);
  const daily = snapshot?.daily;
  const supplies = snapshot?.garden?.supplies;
  const decorations = snapshot?.garden?.decorations;
  const creatures = state.creatures || [];
  return {
    ev, connected,
    growing: slots.some(entry => entry.type === 'crop' && !E.growth(entry, now).mature),
    questReady: Boolean(daily?.quests?.some(q => !q.claimed && q.progress >= q.target)),
    chestReady: Boolean(daily?.chest?.ready),
    lowSupplies: Boolean(supplies) && (supplies.water < 3 || Object.values(supplies.seeds || {}).reduce((a, b) => a + b, 0) < 3),
    boost: supplies?.boost ?? 0,
    decorated: Boolean(decorations?.placements?.some(Boolean)),
    creatures: creatures.length,
    fed: creatures.some(c => c.meal || c.mealsCompleted > 0),
    mealReady: creatures.some(c => c.meal && c.meal.readyAt <= now),
    planted: species => slots.some(entry => entry.species === species) || (state.inventory?.[species] || 0) > 0,
    has: id => (state.inventory?.[id] || 0) > 0,
    built: id => (state.built || []).includes(id),
    building: id => (state.construction || []).some(job => job.id === id),
    hasCreature: id => creatures.some(c => c.species === id),
    sold: (snapshot?.market?.earned ?? 0) > 0,
    gnomeUp: Boolean(snapshot?.gnome?.slots?.some(g => !g.thrown && g.at <= now)),
    pumpkin: Boolean(snapshot?.pumpkin?.pumpkin),
    skillReady: Boolean(snapshot?.skills?.creatures?.some(c => c.rank > 0)),
    stampsClaimed: Boolean(snapshot?.stamps?.claimed || snapshot?.stamps?.lastWeek?.claimed), works: Boolean(snapshot?.works), guests: Boolean(snapshot?.guests), // Section 5; Section 4
    week: Boolean(snapshot?.week), dayWeather: Boolean(snapshot?.dayWeather?.today), tidied: (state.layout?.map ?? 'classic') !== 'classic',
    greenhouse: Boolean(snapshot?.greenhouse?.beds), book: Boolean(snapshot?.book),
  };
}

/** A lesson's card shows from its level until CARD_WINDOW levels later (level 1 → 20, as before 21/11/2026). */
export const CARD_WINDOW = 20;
const inWindow = (lesson, level) => lesson.level <= level && level < lesson.level + CARD_WINDOW;

/** Lessons in the card window whose fact is already true: finish them without showing. */
export function guideAutoDone(level, facts, done) {
  return GUIDE.filter(lesson => inWindow(lesson, level) && !done.has(lesson.id) && lesson.done(facts)).map(lesson => lesson.id);
}

/** The lesson to show now: lowest level first, in the card window, not done, and actionable. */
export function nextLesson(level, facts, done) {
  return GUIDE.find(lesson => inWindow(lesson, level) && !done.has(lesson.id) && !lesson.done(facts) && (!lesson.when || lesson.when(facts))) || null;
}
