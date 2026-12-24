// Màn chính gọn (đại tu 24/12/2026, Đợt 5, phương án A): số nút, phần bị che, cỡ nút và số lần chạm bệ hạ đã duyệt.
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
 const tray = e => e.closest('.sow-seeds'), name = e => e.id || e.dataset.id || e.textContent;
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
 'một chạm': [[], '#levelButton #suppliesButton #nextGoal #sowTool #harvestTool #creatureTool #craftTool #buildTool'],
 'Thêm': [['#menuButton'], '#pondTool #orchardTool #plotsButton #inventoryButton #shopButton #tradeButton #elvesButton #skillsButton #missionButton #workButton #dutyButton #owlMailButton #eventButton #tourButton #postcardButton #endgameButton #sceneryButton #renameButton #guideButton #settingsButton #acpButton #zoomOut #homeCamera #zoomIn'],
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
   await look('ngam', 12, 25);
   for (const [group, [taps, jobs]] of Object.entries(JOBS)) {
    for (const tap of taps) await page.click(tap);
    for (const job of jobs.split(' ')) assert.ok(await seen(job), `${width}: ${job} sau ${taps.length + 1} chạm (${group})`);
    if (group === 'Thêm') await look('them');
    if (group === 'Gieo') await look('gieo', phone ? 12 : 24, 25);
    await rest();
   }
   // Every other tray opens in the same place, and «Xong» folds it.
   for (const [tool, dock] of Object.entries(TRAYS)) {
    if (!await seen('#' + tool)) await page.click('#menuButton');
    await page.click('#' + tool); assert.ok(await seen('#' + dock) && !await seen('#mainBar'), `${width}: ${tool}`);
    if (tool === 'creatureTool') {
     // The two pet tabs once shrank to a few pixels behind the buttons beside them.
     if (process.env.ANH) await page.screenshot({path: join(process.env.ANH, `${width}-nuoi.png`)});
     assert.deepEqual(await page.evaluate(() => {
      const top = document.querySelector('.pet-top').getBoundingClientRect(), boxes = [...document.querySelectorAll('.pet-top button, #petHousing')].filter(e => e.checkVisibility()).map(e => [e, e.getBoundingClientRect()]);
      return boxes.filter(([e, r]) => r.width < 40 || e.scrollWidth > e.clientWidth + 1 && e.tagName === 'BUTTON' || r.left < top.left - 1 || r.right > top.right + 1
       || boxes.some(([f, q]) => f !== e && r.left < q.right - 1 && q.left < r.right - 1 && r.top < q.bottom - 1 && q.top < r.bottom - 1)).map(([e]) => e.textContent);
     }), [], `${width}: hàng đầu khay Nuôi`);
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
