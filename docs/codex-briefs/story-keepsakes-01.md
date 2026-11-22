# Codex brief — «Truyện vườn bác Hagrid» keepsakes (22/11/2026)

You are Codex in the Hagrid Farm repo. You only draw masters; Claude Code cuts and shrinks them itself
(`garden-v05/build-story-keepsake-art.mjs`). Follow `docs/art-bible.md` (palette, light from the top-left, thin dark
subject-colour edges, never pure black or white).

## What they are for

Each of the 26 story chapters ends with one keepsake Hagrid leaves the member. It shows (a) about 56 × 56 px on a
parchment card when the chapter closes and (b) very small (about 18 × 12 px) in a cubby of the wooden «Kệ kỷ vật»
shelf. So every keepsake must be **one single small object** with a bold, simple, instantly readable silhouette, seen
from the slight isometric 2:1 garden camera, standing or lying on nothing (no plinth, no floor, no table).

## Style

- Soft richly painted pixel art like the garden's keepsake statues (`garden-v05/native-complete-objects/keepsake_*`)
  and the Kneazle atlas: warm upper-left light, chunky readable forms, thin selective dark edges `#231F2E`-ish.
- **Background: one flat solid pure magenta `#FF00FF` over the whole sheet**, edge to edge and between the cells
  (Claude keys it out). No gradient, vignette, haze, halo, glow, floor or cast shadow on the background: any light
  (candle, flame, sheen) stays inside the object's own silhouette. Crisp object edge against the magenta.
  Use no magenta or hot pink inside the objects.
- No text, letters, numbers, people or faces of characters (a creature part is fine, a creature is not).

## Sheets

Each 1536 × 1024 PNG, a 3 × 2 grid of 512 × 512 cells, the object centred in its cell, filling about 70 % of the cell,
≥ 48 px empty margin to the cell edge. Order: row 1 left → right, then row 2. Save to
`garden-v05/masters-items/story-keepsakes/story-keepsakes-<a|b|c|d|e>.png`.

**a**
1. s01 «Vòng cổ của Fang»: a thick worn brown leather dog collar, curled in a ring, a brass buckle and a little round brass tag.
2. s02 «Sợi dây nịt buộc sách»: a shaggy furry green-brown book (The Monster Book) lying closed, strapped shut with a brown leather belt and buckle.
3. s03 «Vòng cỏ dưới trăng»: a small ring-shaped wreath of silvery moonlit grass and tiny pale flowers, a little crescent moon charm hanging from it.
4. s04 «Đèn bí rợ mặt cười»: a carved orange jack-o'-lantern with a lopsided crooked grin, warm candle glow inside the eyes and mouth.
5. s05 «Chuông nhỏ của mèo đốm»: a tiny round silver cat bell on a short red ribbon tied in a bow.
6. s06 «Lông chim ẩn hiện»: one fluffy pale grey-blue Diricawl feather, its tip fading into a few tiny sparkles (half vanished).

**b**
1. s07 «Dĩa bánh đá»: a chipped plain ceramic plate with three lumpy hard rock cakes, a sprig of mint on top.
2. s08 «Cây non của Grawp»: a whole young sapling pulled out with bare roots and a clump of soil still hanging on, a few green leaves.
3. s09 «Lông vũ của Buckbeak»: one large stiff hippogriff flight feather, storm-grey with a lighter rim.
4. s10 «Chậu Mimbulus mimbletonia»: a small clay pot holding a grey-green cactus-like plant covered in round boils.
5. s11 «Túm lông đuôi vong mã»: a small tuft of coarse jet-dark thestral tail hair tied with a twine knot (dark slate, never pure black).
6. s12 «Sợi lông kỳ lân»: one long glowing silver-white unicorn hair loosely coiled, a faint pearly sheen.

**c**
1. s13 «Ống sáo gỗ của bác Hagrid»: a rough hand-carved wooden flute/recorder with finger holes.
2. s14 «Vỏ trứng Hắc long Na Uy»: a broken half of a big black-green dragon egg shell, jagged rim, speckled.
3. s15 «Cần câu tre của bác Hagrid»: a short bamboo fishing rod with a little reel of line wound around it and a cork float (lying diagonally).
4. s16 «Bể kính nhỏ của thầy Lupin»: a small empty glass tank with a wooden rim and a bit of green water weed inside.
5. s17 «Nhánh Lửa Gubraithian»: a short wooden branch whose tip burns with a bright everlasting orange-gold flame.
6. s18 «Bịch trà túi lọc của bác Hagrid»: a soggy crumpled paper bag of tea bags, a few tea-bag tags and strings hanging out.

**d**
1. s19 «Vảy đỏ của kỳ nhông lửa»: one glossy red-orange salamander scale, shield-shaped, glowing ember edge.
2. s20 «Cây đèn đi rừng của bác Hagrid»: an old iron forest lantern with a ring handle, warm light inside its glass.
3. s21 «Mũi tên của nhân mã»: one centaur arrow stuck point-down at an angle, wooden shaft, grey fletching.
4. s22 «Ấm trà của bác Hagrid»: a huge chunky copper kettle with a dented lid, a wisp of steam.
5. s23 «Hòn đá khắc của người cá»: a small smooth flat grey-green river stone carved with a simple wavy fish-and-trident pattern.
6. s24 «Cành thông Noel của bác Hagrid»: a short fir branch hung with a tiny red apple, a pear and a plum.

**e**
1. s25 «Cuốn sách bọc da đầy hình»: a thick brown leather-bound photo album, slightly open, a few photo corners sticking out.
2. s26 «Chìa khóa vườn của bác Hagrid»: one big old iron key with an ornate round bow and a short loop of twine.
3–6. leave empty.

Make one candidate of each sheet with your image tool; if a candidate is clearly off-brief (wrong count, an object
missing, background not flat magenta, glow on the background), make one more and keep the better. Copy the kept PNG
byte for byte into the masters folder.
A first try (22/11, 18:17) drew sheet b well but on a dark glowing background: keep that look for the objects. Write the prompts to
`garden-v05/masters-items/story-keepsakes/prompts.json`.
Do not resize, write native frames or previews, or run builders.

Hard rules: no commit/push/deploy; do not edit `.mjs`, CSS, `functions/` or HPVNN; if image generation or usage is
unavailable, stop and say so — never fake art with code. Report in `docs/codex-briefs/story-keepsakes-01-report.md`.
