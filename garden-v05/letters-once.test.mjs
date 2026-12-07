// Owner 07/12/2026 «xuất hiện suốt»: bác Hagrid's Season 2 letter and the «N thư mới» line came back on every visit or
// every new browser. The letter's seen mark goes in the account's guide list; the mail line waits for more unread.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const src = fs.readFileSync(new URL('./mobile-game.mjs', import.meta.url), 'utf8');

test('season letter is marked on the account and skipped once the account has seen it', () => {
  const body = src.slice(src.indexOf('function seasonLetter(){'), src.indexOf('function seasonLetter(){') + 900);
  assert.match(body, /guideDoneSet\(\)\.has\(SEASON_GUIDE_ID\)/);
  assert.match(body, /markGuide\(SEASON_GUIDE_ID\);setTimeout\(\(\)=>showHagridLetter/);
  assert.match(src, /const SEASON_GUIDE_ID='[a-z0-9-]{1,32}'/); // server GUIDE_LESSON_ID pattern
});

test('the unread mail line is told only when the count grows, and the shell keeps the count', () => {
  assert.match(src, /DEVICE_PREFS=\[[^\]]*MAIL_TOLD_KEY\]/);
  assert.match(src, /if\(mailTold\|\|n<=told\)return;/);
});

test('the contest garden (no guide marks kept) never opens the release or season letter', () => {
  assert.match(src, /function seasonLetter\(\)\{\n if\(contest\|\|/);
  assert.match(src, /if\(contest\|\|!connected\|\|!walletReady\|\|activeTourSnapshot\|\|\(state\?\.level\|\|1\)<5\|\|guideDoneSet\(\)\.has\(RELEASE_ID\)\)return;/);
});
