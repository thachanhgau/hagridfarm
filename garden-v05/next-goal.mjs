// «La bàn bác Hagrid» (owner 22/11/2026, guidance plan section 1): the one next thing to do, as a priority list over
// what the server snapshot already holds: 1 urgent (duty, fire) → 2 waiting rewards (chests, Hòm thư cú) → 3 story
// step (hook; section 2) → 4 today (todayRows) → 5 week (Cúp Nhà) → 6 growth (expansion, adoption, level; docs/core-design.md
// Phase 3). Without a snapshot (local play) only growth. nextExpansion/nextAdoption follow the bot in sim-progression.mjs.

export function nextExpansion(DB, state) {
 return DB.expansions.find((e) => !state.built.includes(e.id) && !state.construction.some((c) => c.id === e.id) && e.level <= state.level) || null;
}

export function nextAdoption(DB, state, capacity) {
 if (state.creatures.length >= capacity) return null;
 return DB.animals.find((a) => a.level <= state.level && !state.creatures.some((c) => c.species === a.id)) || null;
}

// What to gather first for `qty` of an item: a crop it is crafted from, or the item itself.
function firstMissing(DB, state, item, qty) {
 const have = state.inventory[item] || 0;
 if (have >= qty) return null;
 const recipe = DB.recipes.find((r) => r.output === item && r.level <= state.level && r.hours === 0) || DB.recipes.find((r) => r.output === item && r.level <= state.level);
 if (recipe) {
  const batches = Math.ceil((qty - have) / recipe.count);
  for (const [input, n] of Object.entries(recipe.inputs)) {
   const short = n * batches - (state.inventory[input] || 0);
   if (short > 0 && DB.crops.some((c) => c.id === input)) return {id: input, n: short, route: 'plant'};
  }
 }
 return {id: item, n: qty - have, route: recipe ? 'craft' : 'plant'};
}

const HOUR = 3600000, WILT_SOON = 2 * HOUR;
const creatureLabel = (E, id) => E.DB.animals.find((a) => a.id === id)?.label || id;
const task = (tier, label, route, icon, extra = {}) => ({need: null, target: {kind: 'task', id: route, icon}, label, route, tier, ...extra});

// 1 · What goes wrong if left: fire, a creature in the forest or sick, dead stumps, duty gnomes, ripe crops about to wilt.
function urgentGoal(E, snap, now) {
 if (snap.fire && snap.fire.until > now) return task('urgent', 'Vườn đang cháy', 'fire', 'campfire');
 const d = snap.duty;
 if (!d?.on || d.leave) return null;
 if (d.fled?.length) return task('urgent', 'Dụ ' + creatureLabel(E, d.fled[0].species) + ' về', 'duty', 'paw');
 if (d.sick?.length) return task('urgent', 'Chữa cho ' + creatureLabel(E, d.sick[0].species), 'duty', 'heart');
 if (d.wilted?.length) return task('urgent', 'Gặt ' + d.wilted.length + ' cây đang héo', 'harvest', 'harvest');
 if (d.gnomes?.length) return task('urgent', 'Đuổi ma lùm khỏi thửa', 'duty', 'plot');
 if (d.dead?.length) return task('urgent', 'Dọn gốc khô', 'duty', 'plot');
 if (d.clocks?.wilt > now && d.clocks.wilt - now < WILT_SOON) return task('urgent', 'Gặt trước khi héo', 'harvest', 'harvest', {until: d.clocks.wilt});
 return null;
}

// 2 · Something already won and waiting to be taken.
function rewardGoal(snap) {
 if (snap.daily?.chest?.ready) return task('reward', 'Mở Rương Cú Vàng', 'owl', 'chest');
 if (snap.daily?.bonusChest?.ready) return task('reward', 'Mở Rương Bác Hagrid', 'owl', 'chest');
 if (snap.stamps?.ready || snap.stamps?.lastWeek?.ready) return task('reward', 'Mở rương thẻ tem', 'stamps', 'chest'); // Section 4
 if (snap.giftsWaiting > 0) return task('reward', 'Quà chờ nhận · ' + snap.giftsWaiting, 'mail', 'envelope'); // escrow waits after the letter is read
 if (snap.mailUnread > 0) return task('reward', 'Hòm thư cú · ' + snap.mailUnread + ' thư', 'mail', 'envelope');
 return null;
}

// 3 · «Truyện vườn bác Hagrid» (section 2): the first undone step of the open story chapter, routed to the place that
// moves it (the step `key` from missionsView); a chapter with every step done sends the member to «Nhiệm vụ» to claim it.
const BED_CROPS = ['silverkelp', 'gillyweed', 'fluxweed']; // garden-pond-core BED_CROPS (snapshot.pond.bedCrops when there is a pond)
function storyRoute(step, snap) {
 const k = step.key || '';
 if (k === 'gnome') return ['gnome', 'hand_feed'];
 if (k.startsWith('pumpkin_')) return ['pumpkin', 'care'];
 if (['order', 'hard', 'won'].includes(k)) return ['orders', 'work'];
 const beds = snap.pond?.bedCrops || BED_CROPS;
 if (['stock', 'fish', 'night'].includes(k) || (k.startsWith('plant_') && beds.includes(k.slice(6)))) return ['pond', 'rod'];
 if (k === 'fruit') return ['orchard', 'orchard'];
 if (k === 'gift' || k === 'help') return ['visits', 'guest_hagrid'];
 if (k === 'trade') return ['trade', 'coin'];
 if (k === 'built') return ['build', 'build'];
 if (['creature', 'bond', 'pet', 'feed', 'claimAnimals'].includes(k)) return ['creature', 'paw'];
 if (k.startsWith('craft')) return ['craft', 'craft'];
 return ['plant', 'sow'];
}
export function storyGoal(E, state, snap) {
 const m = snap?.missions?.current;
 if (!m?.letter || !m.open) return null;
 if (m.claimable) return task('story', 'Nhận quà · ' + m.title, 'missions', 'book');
 const step = m.steps.find((s) => !s.done);
 if (!step) return null;
 const [route, icon] = storyRoute(step, snap);
 return task('story', step.label, route, icon, {count: {n: Math.min(step.current, step.target), m: step.target}, ...(route === 'creature' ? {creature: step.id} : {})});
}

// «Ai vặn cổ gà của bác Hagrid?» (snapshot.mystery): something waits in the notebook, a letter, a clue on the grass or the question.
function mysteryGoal(snap) {
 const m = snap.mystery;
 if (!m || m.opensAt || m.over) return null;
 if (!m.open) return task('story', m.chapter.title, 'mystery', 'envelope');
 if (m.ask) return task('story', 'Trả lời bác Hagrid', 'mystery', 'quill');
 return m.clue?.ready ? task('story', 'Con Fang tìm ra dấu mới', 'mystery', 'paw') : null;
}

const enough = (inv, items) => Object.entries(items).every(([id, n]) => (inv[id] || 0) >= n);

/**
 * 4 · The «Hôm nay» card: one row per daily the garden has unlocked, in chip order.
 * {id, label, n, m, done, route, icon}; `due` marks a row that can move right now (Ma lùm only when one is up).
 */
export function todayRows(snap, now = Date.now()) {
 if (!snap) return [];
 const rows = [], inv = snap.garden?.progression?.inventory || {};
 const quests = snap.daily?.quests || [];
 // Section 5: today's «Khách quý» leads while it is in the garden (two hours); before and after it only sits on the card.
 const gv = snap.guests?.today;
 if (gv) rows.push({id: 'guests', label: 'Khách quý', n: gv.met ? 1 : 0, m: 1, done: gv.met, route: 'guests', icon: 'book', due: now >= gv.from && now < gv.until});
 const my = snap.mystery;
 if (my && !my.opensAt && !my.over) rows.push({id: 'mystery', label: 'Sổ điều tra', n: my.found, m: my.total, done: Boolean(my.clue?.tomorrow), route: 'mystery', icon: 'quill', due: my.clue?.awake !== false});
 if (quests.length) {
  const n = quests.filter((q) => q.progress >= q.target).length;
  rows.push({id: 'owl', label: 'Thư cú', n, m: quests.length, done: n >= quests.length, route: 'owl', icon: 'letter'});
 }
 const orders = snap.orders?.orders || [];
 if (orders.length) {
  const n = orders.filter((o) => o.delivered).length;
  rows.push({id: 'orders', label: 'Đơn hàng', n, m: orders.length, done: n >= orders.length, route: 'orders', icon: 'work', ready: orders.some((o) => !o.delivered && enough(inv, o.items))});
 }
 const pk = snap.pumpkin;
 if (pk && !pk.weighed) {
  const n = pk.pumpkin ? pk.pumpkin.today.length : 0, m = pk.pumpkin ? pk.cares?.length || 4 : 1; // not sown this week: one step
  rows.push({id: 'pumpkin', label: pk.pumpkin ? 'Chăm Bí rợ' : 'Trồng Bí rợ', n, m, done: Boolean(pk.pumpkin?.cracked) || n >= m, route: 'pumpkin', icon: 'care'});
 }
 const g = snap.gnome;
 if (g?.slots?.length) {
  const n = g.slots.filter((s) => s.thrown).length;
  rows.push({id: 'gnome', label: 'Ma lùm', n, m: g.slots.length, done: n >= g.slots.length, route: 'gnome', icon: 'hand_feed', due: g.slots.some((s) => !s.thrown && s.at <= now)});
 }
 if (snap.pond?.tier) {
  const n = snap.pond.cast?.today ? 1 : 0;
  rows.push({id: 'pond', label: 'Câu cá', n, m: 1, done: n === 1, route: 'pond', icon: 'rod'});
 }
 const hard = snap.orders?.hard;
 if (hard) { // neither open nor offered = taken today
  const n = hard.open || hard.offer ? 0 : 1;
  rows.push({id: 'hard', label: 'Đơn khó', n, m: 1, done: n === 1, route: 'orders', icon: 'star', ready: hard.open ? enough(inv, hard.open.items) : Boolean(hard.offer)});
 }
 // Section 4: this week's own goal in «Công trình chung» (ready when Kho holds an item the open tier still lacks), then the
 // stamp card (card only: any garden action stamps the day, so it never drives the chip).
 const w = snap.works;
 if (w?.mine) {
  const open = w.tier < w.tiers.length ? w.tiers[w.tier].items.filter((i) => i.got < i.need) : w.tiers.flatMap((t) => t.items);
  rows.push({id: 'works', label: 'Công trình chung', n: Math.min(w.mine.given, w.mine.goal), m: w.mine.goal, done: w.mine.decor, route: 'works', icon: 'work', ready: open.some((i) => (inv[i.item] || 0) > 0)});
 }
 const st = snap.stamps;
 if (st) rows.push({id: 'stamps', label: 'Thẻ tem cú', n: Math.min(st.count, st.need), m: st.need, done: st.claimed || st.count >= st.need, route: 'stamps', icon: 'chest', due: false});
 return rows;
}

// Row → chip: skip done rows and Ma lùm with none up yet; an order the Kho cannot fill waits behind the rest.
function todayGoal(snap, now) {
 const open = todayRows(snap, now).filter((r) => !r.done && r.due !== false);
 const row = open.find((r) => r.ready !== false) || open[0];
 return row ? task('today', row.label, row.route, row.icon, {count: {n: row.n, m: row.m}}) : null;
}

// 5 · Cúp Nhà this week: how far the member's house is behind the one above it (the board rides on a read only).
export function cupGoal(snap, board = snap?.houseCup?.board) {
 const cup = snap?.houseCup, level = snap?.garden?.progression?.level || 0;
 if (!cup?.house || !board?.length || level < (cup.unlockLevel || 0)) return null;
 const at = board.findIndex((row) => row.house === cup.house);
 if (at <= 0) return null;
 const gap = board[at - 1].points - board[at].points;
 return gap > 0 ? task('week', 'Cúp Nhà · kém ' + board[at - 1].label + ' ' + gap + ' điểm', 'cup', 'trophy') : null;
}

/**
 * {need: {id, n, route} | null, target: {kind, id}, label, route, tier, count?}
 * `need` is what is still missing (shown as icon + count); `route` says where a tap goes;
 * `tier` is the priority rung (urgent, reward, story, today, week, grow).
 */
export function nextGoal(E, state, snap = null, now = Date.now(), board) {
 if (snap) {
  const goal = urgentGoal(E, snap, now) || rewardGoal(snap) || mysteryGoal(snap) || storyGoal(E, state, snap, now) || todayGoal(snap, now) || cupGoal(snap, board);
  if (goal) return goal;
 }
 const grow = growthGoal(E, state);
 return grow && {...grow, tier: 'grow'};
}

function growthGoal(E, state) {
 const {DB} = E;
 // Past 90% of a level the ring looks full (the last few % are hundreds of XP at higher levels):
 // the level goes first so the chip says how much XP is left (owner report 20/10/2026).
 const row = E.levelRow(state.level);
 if (state.level < E.MAX_LEVEL && state.xp - row.totalXP >= row.xpToNext * 0.9) return levelGoal(E, state);
 const exp = nextExpansion(DB, state);
 if (exp) {
  const label = exp.kind === 'pen' ? 'Mở chuồng' : 'Mở thửa';
  // The first crop of its cost still short (Galleons are the wallet's, not the garden's).
  const short = Object.entries(exp.cropCost).find(([id, n]) => (state.inventory[id] || 0) < n);
  const need = short ? {id: short[0], n: short[1] - (state.inventory[short[0]] || 0), route: 'plant'} : null;
  return {need, target: {kind: exp.kind, id: exp.id}, label, route: need ? need.route : 'build'};
 }
 const animal = nextAdoption(DB, state, E.housingCapacity(state));
 if (animal) {
  const portions = animal.id === 'puffskein' ? 0 : animal.mealPortions * 3;
  const need = portions ? firstMissing(DB, state, animal.feed, portions) : null;
  return {need, target: {kind: 'creature', id: animal.id}, label: 'Đón ' + animal.label, route: need ? need.route : 'creature'};
 }
 if (state.level >= E.MAX_LEVEL) return null;
 return levelGoal(E, state);
}

function levelGoal(E, state) {
 const {DB} = E, info = E.levelInfo(state), next = state.level + 1;
 const unlock = DB.crops.find((c) => c.level === next) || DB.animals.find((a) => a.level === next);
 const text = String(E.levelRow(next).unlock || '').split(';')[0].trim();
 return {
  need: {id: 'xp', n: Math.max(0, info.xpToNext - info.xpInLevel), route: 'plant'},
  target: {kind: unlock ? (DB.crops.includes(unlock) ? 'crop' : 'creature') : 'level', id: unlock?.id || 'level', level: next},
  label: next > E.TAN_SUC_LEVEL ? text : 'Cấp ' + next + (text ? ' · ' + text : ''),
  route: 'plant',
 };
}
