import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
// Every picture named by hand in the picture windows must exist: a missing one shows as an empty square.
test('hình gọi tên trong ba cửa sổ đều có tệp',()=>{
 const src=['bag-ui.mjs','garden-elves-ui.mjs','garden-endgame-ui.mjs'].map(f=>readFileSync(new URL(f,import.meta.url),'utf8')).join('\n');
 const icons=readFileSync(new URL('pixel-icons.mjs',import.meta.url),'utf8');
 const px=[...src.matchAll(/['"]px:([a-z-]+)['"]/g),...src.matchAll(/pixelIcon\('([a-z-]+)'/g)].map(m=>m[1]);
 const elf=[...src.matchAll(/['"](?:elf:)?((?:dobby|winky|kitchen-[ab]|ma-lum)\/[a-z0-9-]+)['"]/g)].map(m=>m[1]);
 assert.ok(px.length>5&&elf.length>5);
 for(const id of new Set(px))assert.match(icons,new RegExp(`(^|[\\s,{'"])${id}['"]?\\s*:`,'m'),`thiếu hình ${id}`);
 for(const id of new Set(elf))assert.ok(readFileSync(new URL(`environment/elves/${id}.png`,import.meta.url)).length>0,id);
});
// Every window that folds its cards must name its list, or two windows would reopen each other's card.
test('mỗi danh sách gấp có một tên riêng',()=>{
 const names=['progression-panels.mjs','garden-store-ui.mjs','garden-skills-quick-ui.mjs','garden-achievements.mjs'].flatMap(f=>[...readFileSync(new URL(f,import.meta.url),'utf8').matchAll(/foldCards\(\w+, ?["'](\w+)["']\)/g)].map(m=>m[1]));
 assert.deepEqual([...names].sort(),['achievements','collection','craft','layout','market','skills','store']);
});
