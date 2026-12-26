// Màn chính cổ điển (bệ hạ chọn 25/12/2026): Floo ở dock, nút hay dùng bên phải và góc trái dưới; phần bị che, cỡ nút, số lần chạm.
// Phần đo cần Chrome và Playwright, thiếu thì bỏ qua. In số đo: DO=1 node --test main-screen.test.mjs · lưu ảnh: ANH=<thư mục>.
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {createRequire} from 'node:module';
import {existsSync, readFileSync, statSync} from 'node:fs';
import {join, normalize} from 'node:path';
import * as E from './progression-engine.mjs';

globalThis.document ??= {getElementById: () => null};
const {openLine} = await import('./main-screen-ui.mjs');
const root = normalize(join(import.meta.dirname, '..'));
const read = file => readFileSync(join(import.meta.dirname, file), 'utf8');

test('the next free row: a planted or resting cell closes a full row, not a one-seed row', () => {
 const plot = {slots: Array(9).fill(null), cooldowns: Array(9).fill(0)};
 plot.slots[1] = {species: 'pumpkin'}; plot.cooldowns[3] = 500;
 assert.equal(openLine(plot, 'horizontal', 3, 3, 100, E), 2);
 assert.equal(openLine(plot, 'horizontal', 3, 3, 900, E), 1, 'the soil has rested');
 assert.equal(openLine(plot, 'horizontal', 3, 1, 100, E), 0);
 assert.equal(openLine(plot, 'horizontal', 3, 3, 900, E, 2), 2, 'starts at the chosen row');
 assert.equal(openLine({slots: Array(9).fill({}), cooldowns: Array(9).fill(0)}, 'vertical', 3, 1, 0, E), -1);
});

test('the main screen sheet needs no !important', () => assert.ok(!read('main-screen.css').includes('!important')));

// ---- In a real browser ----
const module = process.env.PLAYWRIGHT_MODULE || '/Users/thachanh/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright';
const chromium = existsSync(module) ? createRequire(import.meta.url)(module).chromium : null;
const TYPES = {html: 'text/html', mjs: 'text/javascript', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2'};
const serve = () => new Promise(done => {
 const server = http.createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname), file = join(root, normalize(path));
  if (path === '/play') return res.writeHead(200, {'content-type': 'text/html;charset=utf-8'})
   .end(read('index.html').replace('<html lang="vi">', '<html lang="vi" data-wallet="fixture">').replace('<head>', '<head><base href="/garden-v05/">'));
  if (!file.startsWith(root) || !existsSync(file) || statSync(file).isDirectory()) return res.writeHead(404).end();
  return res.writeHead(200, {'content-type': TYPES[file.split('.').pop()] || 'application/octet-stream'}).end(readFileSync(file));
 }).listen(0, '127.0.0.1', () => done(server));
});

// Buttons on screen, how much of the garden they cover, the smallest one, and every overflow or overlap.
const measure = () => {
 const tray = e => e.closest('.sow-seeds, .pet-care-tools'), name = e => e.id || e.dataset.id || e.textContent;
 const shown = [...document.querySelectorAll('button')].map(e => [e, e.getBoundingClientRect()]).filter(([e, r]) => {
  const k = tray(e)?.getBoundingClientRect();
  return r.width > 1 && r.right > 0 && r.bottom > 0 && r.left < innerWidth && r.top < innerHeight && e.checkVisibility({visibilityProperty: true}) && (!k || r.left < k.right - 1 && r.right > k.left + 1);
 });
 let covered = 0, points = 0;
 for (let y = 2; y < innerHeight; y += 4) for (let x = 2; x < innerWidth; x += 4) { points++; if (!document.elementFromPoint(x, y)?.closest('#cameraViewport')) covered++; }
 const faults = [];
 for (const [e, r] of shown) {
  if (Math.min(r.width, r.height) < 43.9) faults.push(`nhỏ ${name(e)} ${Math.round(r.width)}×${Math.round(r.height)}`);
  if (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1) faults.push(`tràn chữ ${name(e)}`);
  if (tray(e)) continue;
  if (r.left < 0 || r.right > innerWidth + .5 || r.bottom > innerHeight + .5) faults.push(`ra ngoài ${name(e)}`);
  for (const [f, q] of shown) if (e !== f && !tray(f) && r.left < q.right - 1 && q.left < r.right - 1 && r.top < q.bottom - 1 && q.top < r.bottom - 1) faults.push(`đè ${name(e)} / ${name(f)}`);
 }
 return {nut: shown.length, che: +(covered / points * 100).toFixed(1), nhoNhat: Math.min(...shown.map(([, r]) => Math.round(Math.min(r.width, r.height)))), loi: [...new Set(faults)]};
};
// Every old job and where it is now (docs/plans/2026-12-24-hagrid-dai-tu/giao-dien/README.md, HPVNN): taps from the resting screen.
const JOBS = {
 'một chạm': [[], '#levelButton #suppliesButton #nextGoal #sowTool #harvestTool #creatureTool #craftTool #buildTool #menuButton #shopButton #inventoryButton #missionButton #eventButton #owlMailButton #pondTool #orchardTool'],
 'Vườn': [['#menuButton'], '#plotsButton #elvesButton #skillsButton #workButton #dutyButton #endgameButton #sceneryButton #renameButton'],
 'Bạn bè': [['#menuButton', '[data-tab=friends]'], '#tourButton #postcardButton #tradeButton'],
 'Khác': [['#menuButton', '[data-tab=other]'], '#zoomOut #homeCamera #zoomIn #guideButton #settingsButton'],
 'Gieo': [['#sowTool'], '[data-id=pumpkin] #replantButton #seedOptionsButton #plantButton #fillPlotButton #plantAllButton'],
 'Cách gieo': [['#sowTool', '#seedOptionsButton'], '#directionButtons>button #lineButtons>button #sowCountButtons>button'],
};
const TRAYS = {creatureTool: 'creatureDock', craftTool: 'craftDock', buildTool: 'buildDock', pondTool: 'pondDock', orchardTool: 'orchardDock'};

test('the main screen stays light at 375, 360 and 1280 px', {skip: !chromium && 'no Playwright here', timeout: 170_000}, async () => {
 const server = await serve(), browser = await chromium.launch({channel: 'chrome'}), url = `http://127.0.0.1:${server.address().port}/play?wallet=emulator&qa=1&level=510&simulate=1&missions=1&duty=1`;
 try {
  await Promise.all([[375, 812], [360, 732], [1280, 800]].map(async ([width, height]) => {
   const phone = width < 600, page = await browser.newPage({viewport: {width, height}, deviceScaleFactor: phone ? 2 : 1}), errors = [];
   page.setDefaultTimeout(20_000); page.on('pageerror', e => errors.push(e.message));
   // Letters open over everything, and a modal makes the rest inert: not here.
   await page.addInitScript(() => { const open = HTMLDialogElement.prototype.showModal; HTMLDialogElement.prototype.showModal = function () { if (!this.classList.contains('hagrid-letter')) open.call(this); }; });
   await page.goto(url); await page.waitForFunction(() => window.__HAGRID_GARDEN_QA__?.getSnapshot?.().loaded, null, {timeout: 90_000});
   // Toasts and lessons only pass by. HPVN adds its ☰ and, on phones, the Floo button.
   await page.addStyleTag({content: '#toast,.guide-card,.tutorial-bubble,.emulator-badge{display:none!important}'});
   await page.evaluate(floo => {
    document.body.classList.add('in-host'); document.getElementById('flooTool').hidden = !floo;
    const menu = document.createElement('button'); menu.id = 'hpvnMenu'; menu.textContent = '☰'; menu.style.cssText = 'position:fixed;top:60px;left:8px;width:44px;height:44px;z-index:9;font-size:20px'; document.body.append(menu);
   }, phone);
   const seen = sel => page.evaluate(s => Boolean(document.querySelector(s)?.checkVisibility()), sel);
   // Three pages share one machine: wait for frames, not for a clock, until the camera stands still.
   const still = () => page.evaluate(async () => {
    const read = () => document.getElementById('cameraViewport').dataset.camera, frames = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r))));
    for (let last = null; last !== read();) { last = read(); await frames(); }
   });
   const look = async (name, most, cover) => {
    await page.waitForTimeout(400);
    const d = await page.evaluate(measure), at = `${width}×${height} ${name}`;
    if (process.env.DO) console.log(at, JSON.stringify(d));
    if (process.env.ANH) await page.screenshot({path: join(process.env.ANH, `${width}-${name}.png`)});
    assert.deepEqual(d.loi, [], at); assert.ok(d.nhoNhat >= 44, at);
    if (most) assert.ok(d.nut <= most, `${at}: ${d.nut} nút`);
    if (cover) assert.ok(d.che < cover, `${at}: che ${d.che}%`);
   };
   const rest = () => page.evaluate(() => { document.getElementById('seedOptions').close(); if (document.body.dataset.slot === 'more') document.getElementById('closeMore').click(); else document.querySelector('.tray-done').click(); });
   await look('ngam', 19, 25);
   assert.deepEqual(await page.evaluate(() => {
    const at = id => document.getElementById(id).getBoundingClientRect(), dock = at('mainBar').top;
    return {phai: ['shopButton', 'inventoryButton', 'missionButton', 'eventButton', 'owlMailButton'].every(id => innerWidth - at(id).right < 20 && at(id).bottom < dock), ho: ['pondTool', 'orchardTool'].every(id => (innerWidth < 900 ? at(id).left < 20 && at(id).top > innerHeight / 2 : innerWidth - at(id).right < 20 && at(id).bottom <= at('owlMailButton').top) && at(id).bottom < dock), floo: document.getElementById('flooTool').closest('nav').id};
   }), {phai: true, ho: true, floo: 'mainBar'}, `${width}: chỗ các nút`);
   for (const [group, [taps, jobs]] of Object.entries(JOBS)) {
    for (const tap of taps) await page.click(tap);
    for (const job of jobs.split(' ')) assert.ok(await seen(job), `${width}: ${job} sau ${taps.length + 1} chạm (${group})`);
    if (taps[0] === '#menuButton') await look(group, 16, 40);
    if (group === 'Gieo') await look('gieo', phone ? 12 : 24, 25);
    await rest();
   }
   // Every other tray opens in the same place, and «Xong» folds it.
   for (const [tool, dock] of Object.entries(TRAYS)) {
    if (!await seen('#' + tool)) await page.click('#menuButton');
    await page.click('#' + tool); assert.ok(await seen('#' + dock) && !await seen('#mainBar'), `${width}: ${tool}`);
    if (tool === 'creatureTool') {
     // One tap feeds a hungry pet; one whose món thích is not cooked yet opens its dishes, and «Nấu & cho ăn» does both. The tray keeps its height.
     await look('nuoi', 40, 40);
     const tray = () => page.evaluate(() => ({cao: Math.round(document.getElementById('playDock').getBoundingClientRect().height), doi: document.querySelectorAll('.pet-card:not([hidden]):is([data-phase=hungry],[data-phase=ready])').length, dong: ['petFoot', 'petDetail'].find(id => document.getElementById(id).checkVisibility())}));
     const before = await tray(); assert.ok(before.doi > 1 && before.dong === 'petFoot', JSON.stringify(before));
     await page.evaluate(() => [...document.querySelectorAll('.pet-card:not([hidden]):is([data-phase=hungry],[data-phase=ready])')].slice(0, 2).forEach(tile => tile.click())); // the second waits for the first
     const eating = n => page.waitForFunction(k => document.querySelectorAll('.pet-card:not([hidden])[data-phase=eating]').length >= k, n);
     await eating(1); await page.waitForSelector('.pet-dish.is-loved');
     assert.ok(!/[a-z]_|insects/.test(await page.getAttribute('.pet-dish.is-loved', 'aria-label')), `${width}: tên nguyên liệu tiếng Việt`);
     await page.click('#petCook:enabled'); await eating(2);
     await look('nuoi mot con', 40, 40);
     const after = await tray(); assert.deepEqual([after.cao, after.dong], [before.cao, 'petDetail'], `${width}: hàng dưới đàn thú`); assert.ok(after.doi < before.doi, `${width}: chạm là cho ăn`);
    }
    await page.click('#trayDone'); assert.ok(await seen('#mainBar') && !await seen('#playDock'), `${width}: Xong ${tool}`);
   }
   // Sow a plot row by row: the tray moves on by itself and folds when the plot is full; a tap on a growing row brings its care.
   await page.click('#sowTool');
   const [plot, row] = await page.evaluate(() => [parseInt(document.getElementById('plotLabel').textContent, 10) - 1, Number(document.getElementById('seedOptionsButton').title.at(-1)) - 1]);
   for (let i = 0; i < 3 && await seen('#plantButton'); i++) { await page.click('#plantButton'); await page.waitForTimeout(500); }
   assert.ok(await seen('#mainBar'), `${width}: khay gieo tự thu`);
   await still();
   const [x, y] = await page.evaluate(([p, r]) => window.__HAGRID_GARDEN_QA__.rowPoint(p, r * 3 + 1), [plot, row]);
   await page.mouse.click(x, y); await page.waitForTimeout(500);
   for (const job of ['#cropCareButton', '#boostButton', '#springButton']) assert.ok(await seen(job), `${width}: ${job} sau khi chạm hàng đang lớn`);
   assert.ok(!await seen('#seedTray'), `${width}: hàng đang lớn không hiện hạt`);
   await look('cham', 12, 25);
   assert.deepEqual(errors, [], `${width}`);
   await page.close();
  }));
 } finally { await browser.close(); server.close(); }
});

// Bốn lỗi bệ hạ gửi 25/12/2026: thanh dưới mất khi mở Floo, bảng đặt đồ xô lệch, «Gieo cả vườn» nhảy lên đầu, Kỳ nhông lửa bỏ chuồng.
test('on a phone: the dock stays under Floo, the placing bar is even, the sow list stays put, pets stay home and take their tap', {skip: !chromium && 'no Playwright here', timeout: 120_000}, async () => {
 const server = await serve(), browser = await chromium.launch({channel: 'chrome'});
 try {
  const page = await browser.newPage({viewport: {width: 375, height: 812}, deviceScaleFactor: 2, hasTouch: true}), errors = [], shot = name => process.env.ANH && page.screenshot({path: join(process.env.ANH, `loi-${name}.png`)});
  page.setDefaultTimeout(20_000); page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => { const open = HTMLDialogElement.prototype.showModal; HTMLDialogElement.prototype.showModal = function () { if (!this.classList.contains('hagrid-letter')) open.call(this); }; });
  await page.goto(`http://127.0.0.1:${server.address().port}/play?wallet=emulator&qa=1&level=510&simulate=1&host=1&charm=1`);
  await page.waitForFunction(() => window.__HAGRID_GARDEN_QA__?.getSnapshot?.().loaded, null, {timeout: 90_000});
  await page.addStyleTag({content: '#toast,.guide-card,.tutorial-bubble,.emulator-badge{display:none!important}'});
  const dockOnTop = () => page.evaluate(() => { const r = document.getElementById('flooTool').getBoundingClientRect(); return Boolean(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest('#flooTool')); });

  // Floo: «Khoe» closes its window; a window that opens by itself waits until Floo shuts.
  await page.waitForFunction(() => !document.getElementById('flooTool').hidden);
  await page.evaluate(() => window.__HAGRID_GARDEN_QA__.openPostcard());
  assert.equal(await dockOnTop(), false, 'bưu thiếp đang che thanh dưới');
  await page.click('[data-postcard-floo]');
  await page.waitForFunction(() => document.getElementById('panel').hidden);
  assert.ok(await dockOnTop(), 'thanh dưới còn khi Floo mở');
  await page.evaluate(() => { const d = document.createElement('dialog'); d.id = 'tuMo'; d.textContent = 'Thư'; document.body.append(d); d.showModal(); });
  assert.ok(await dockOnTop(), 'thư tự mở chờ Floo đóng'); await shot('floo');
  await page.click('#flooTool');
  await page.waitForFunction(() => document.getElementById('tuMo').open);
  await page.evaluate(() => document.getElementById('tuMo').remove());

  const home = async () => { await page.evaluate(() => window.__HAGRID_GARDEN_QA__.showActor('salamander')); await page.waitForTimeout(900); return page.evaluate(() => document.getElementById('cameraViewport').dataset.camera); }, pen = await home();

  // The placing bar: two rows of four, every button the same size, nothing spilling out.
  const bar = () => page.evaluate(() => { const box = document.querySelector('.decor-bar').getBoundingClientRect(), list = [...document.querySelectorAll('.decor-bar-grid button')].map(b => { const r = b.getBoundingClientRect(); return {x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), tran: b.scrollWidth > b.clientWidth + 1}; });
   return {hang: [...new Set(list.map(b => b.y))].length, cot: [...new Set(list.map(b => b.x))].length, co: [...new Set(list.map(b => b.w))].length, nut: list.length, nho: Math.min(...list.map(b => Math.min(b.w, b.h))), tran: list.some(b => b.tran), cao: Math.round(box.height), day: innerHeight - box.bottom >= 0}; });
  for (const id of ['decor_pumpkin_lantern', 'sp_norbert_egg']) {
   await page.evaluate(item => window.__HAGRID_GARDEN_QA__.openDecorPlacement(item), id); await page.waitForTimeout(500);
   const d = await bar(); if (process.env.DO) console.log(id, JSON.stringify(d)); await shot('dat-' + id);
   assert.deepEqual([d.hang, d.cot, d.co, d.nut, d.tran, d.day], [2, 4, 1, 8, false, true], id); assert.ok(d.nho >= 44 && d.cao < 190, id);
   if (id === 'sp_norbert_egg') { await page.click('.decor-bar-apply'); await page.waitForSelector('.decor-bar', {state: 'detached'}); } else await page.click('.decor-bar-close');
  }

  // The fire piece is in the garden: the salamander is still in its own pen, and a tap on it opens it.
  assert.equal(await home(), pen, 'Kỳ nhông lửa vẫn ở chuồng của mình'); await shot('ky-nhong');
  const [x, y] = await page.evaluate(() => window.__HAGRID_GARDEN_QA__.actorPoint('salamander'));
  await page.mouse.click(x, y); await page.waitForTimeout(500);
  assert.equal(await page.evaluate(() => document.querySelector('.pet-card[aria-pressed=true]')?.dataset.id || document.body.dataset.slot), 'salamander'); await shot('ky-nhong-cham');
  await page.evaluate(() => document.querySelector('.tray-done')?.click());

  // A wide purse (long balance) never cuts the goal chip's words in half: they go, and come back with the room.
  const purse = async (width, tight) => { await page.evaluate(w => { document.getElementById('suppliesButton').style.minWidth = w; }, width); await page.waitForFunction(on => { const c = document.getElementById('nextGoal'); return c.classList.contains('is-tight') === on && c.scrollWidth <= c.clientWidth && c.offsetWidth >= 44; }, tight, {timeout: 5000}); };
  await purse('', false); await purse('250px', true); await purse('', false);

  // A tapped piece offers «Dời» and «Cất» beside it (owner 26/12/2026): both on the screen, a tap elsewhere closes them.
  const lampAt = () => page.evaluate(() => window.__HAGRID_GARDEN_QA__.decorPoint('decor_pumpkin_lantern'));
  const tapLamp = async (dx = 0, dy = 0) => { await page.evaluate(d => window.__HAGRID_GARDEN_QA__.showDecor('decor_pumpkin_lantern', ...d), [dx, dy]); await page.waitForTimeout(400); const at = await lampAt(); await page.mouse.click(...at); await page.waitForSelector('#decorMenu', {timeout: 4000}); return at; };
  const shut = async () => { await page.mouse.move(180, 200); await page.mouse.down(); await page.mouse.move(150, 180, {steps: 3}); await page.mouse.up(); await page.waitForSelector('#decorMenu', {state: 'detached', timeout: 4000}); };
  for (const [name, dx, dy] of [['giữa', 0, 0], ['mép phải', -110, 0], ['mép trái', 110, 0], ['đáy', 0, -170]]) {
   const at = await tapLamp(dx, dy), m = await page.evaluate(() => { const r = document.getElementById('decorMenu').getBoundingClientRect(), bar = document.getElementById('mainBar').getBoundingClientRect(); return {x: r.x, y: r.y, r: r.right, b: r.bottom, w: innerWidth, bar: bar.top, nut: [...document.querySelectorAll('#decorMenu button')].map(b => [b.textContent.normalize('NFC'), Math.min(b.offsetWidth, b.offsetHeight) >= 44])}; });
   if (process.env.DO) console.log(name, JSON.stringify([at, m])); await shot('doi-cat-' + name);
   assert.deepEqual(m.nut, [['Dời', true], ['Cất', true]]);
   assert.ok(m.x >= 0 && m.r <= m.w && m.y >= 0 && m.b <= m.bar, name + ': trong màn, trên thanh dưới');
   assert.ok(m.x < at[0] + 40 && m.r > at[0] - 40 && Math.min(Math.abs(m.y - at[1]), Math.abs(m.b - at[1])) < 160, name + ': sát món');
   await shut();
  }
  await tapLamp(); await page.click('#decorMenu button:first-of-type'); await page.waitForSelector('.decor-bar'); await page.click('.decor-bar-close');
  await page.evaluate(() => document.querySelector('.tray-done')?.click());
  await tapLamp(); await page.click('#decorMenu button:last-of-type');
  await page.waitForFunction(() => !window.__HAGRID_GARDEN_QA__.decorPoint('decor_pumpkin_lantern'), null, {timeout: 4000});

  // «Gieo cả vườn»: picking the last crop leaves the list where it is.
  await page.click('#sowTool'); await page.click('#plantAllButton');
  await page.waitForSelector('.sow-all-grid');
  const last = '.sow-crop-tile:last-of-type', list = () => page.evaluate(() => { const g = document.querySelector('.sow-all-grid'); return {cuon: Math.round(g.scrollTop), dinh: Math.round(g.getBoundingClientRect().top)}; });
  await page.evaluate(() => { const g = document.querySelector('.sow-all-grid'); g.scrollTop = g.scrollHeight; });
  const before = await list(); assert.ok(before.cuon > 100, 'danh sách cuộn được');
  await page.click(last);
  for (const n of [2, 3, 4, 5]) await page.click(`.sow-crop-tile:nth-last-of-type(${n})`);
  const after = await list(); if (process.env.DO) console.log('gieo cả vườn', before, after); await shot('gieo');
  assert.deepEqual(after, before, 'chọn năm cây cuối: danh sách và cả bảng đứng yên');
  assert.deepEqual(errors, []);
 } finally { await browser.close(); server.close(); }
});
