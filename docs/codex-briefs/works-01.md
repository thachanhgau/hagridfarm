# Codex brief — «Công trình chung» project parts and decor (22/11/2026)

You are Codex in the Hagrid Farm repo. You only draw masters; Claude Code keys, cuts and shrinks them itself
(`garden-v05/build-works-art.mjs`). Follow `docs/art-bible.md` (palette, light from the top-left, thin dark
subject-colour edges, never pure black or white). Do not edit any code, manifest or other file.

## What they are for

Every week bác Hagrid gives the whole forum one shared project. As members reach a tier, one more part of the project
appears on the grass beside Hagrid's hut in every garden (`garden-v05/environment/hut.png` is the hut: match its wood,
stone and thatch). A member who gives enough also keeps a small decor piece forever.

## Camera and footprint (mandatory)

- The garden is a 2:1 isometric grid: one tile is a diamond 64 px wide × 32 px tall at native size, its edges run along
  the axes (32, 16) and (−32, 16); vertical is straight up. Open `docs/codex-briefs/works-guide.png`: each cell shows the
  footprint the object must stand on (cells 1–3: a 2 × 2-tile diamond; cell 4: a 1 × 1-tile diamond).
- Draw each object standing on that diamond: its base edges (feet, posts, table legs, plinth, gate posts) follow the
  diamond's edges, the object stays inside the diamond's width, the lowest point of its base touches the diamond's
  bottom corner area. No perspective vanishing point, no front-facing flat elevation.
- Native sizes after the cut: a part is at most 128 px wide × 128 px tall; a decor piece at most 56 px wide × 72 px tall.
  So keep the forms chunky and readable; no thin detail that vanishes when shrunk.

## Style

- Soft, richly painted pixel art like `garden-v05/environment/hut.png`, the pumpkin patch
  (`garden-v05/environment/pumpkin/stage-4.png`) and the event statues (`garden-v05/decor-assets/native/ev_gnome_statue.png`):
  warm upper-left light, chunky forms, thin selective dark edges.
- **Background: one flat solid pure magenta `#FF00FF` over the whole sheet**, edge to edge (Claude keys it out). Do not
  draw the guide diamond, grid lines, cell borders or labels. No gradient, glow, haze, floor, grass patch or cast shadow on
  the background; any light stays inside the object's silhouette. No magenta or hot pink inside the objects.
- No text, letters or numbers. No people. Animals only where listed (as carved wood or a figure, never a live animal).

## Sheets

Four PNGs, each 1024 × 1024, a 2 × 2 grid of 512 × 512 cells in the same places as the guide; order: top-left, top-right,
bottom-left, bottom-right. The object sits where the guide's diamond is (lower half of the cell), ≥ 32 px empty margin
to every cell edge. Save to `garden-v05/masters-items/works/works-<hut|buckbeak|owl|fence>.png`.

**hut** — «Dựng lại chòi sau bão» (rebuilding the hut after a storm)
1. «Giàn giáo gỗ»: a rough timber scaffold, two levels of planks on four posts, a ladder leaning on it, a coil of rope.
2. «Chồng ván lợp mái»: neat stacks of new wooden roof shingles and a bundle of fresh thatch, tied with twine, on two logs.
3. «Lò nướng ngoài trời»: a squat round stone-and-clay outdoor oven with a short chimney, a small fire glowing in its mouth.
4. decor «Mô hình chòi bác Hagrid»: a tiny model of Hagrid's round stone hut with its thatched cone roof, on a wooden plank base.

**buckbeak** — «Tiệc mừng Buckbeak» (a party for Buckbeak the hippogriff)
1. «Bàn tiệc dài»: a long rustic trestle table along the diamond's long axis, a white cloth, bowls of strawberries, jugs, plates.
2. «Cổng hoa»: a wooden garden arch wound with white daisies and green clover garlands, standing on the diamond.
3. «Bánh bí ngô khổng lồ»: a giant pumpkin pie / cake on a big wooden board, golden crust, cream swirls, lettuce leaves around.
4. decor «Tượng Buckbeak nhỏ»: a small carved wooden figure of a hippogriff (eagle head and wings, horse body) bowing, on a round wooden base.

**owl** — «Chuồng cú cho Hedwig» (an owl house for Hedwig)
1. «Cột gỗ cho cú đậu»: two tall wooden perch posts with cross-bars for owls to sit, set in a small pile of stones.
2. «Ổ rơm»: a big round woven straw nest basket on a low wooden stand, oat stalks and dry pods sticking out.
3. «Mái chuồng cú»: a little wooden owl house on a sturdy post, a slanted shingle roof, a round door hole, a perch stick.
4. decor «Chuồng cú nhỏ»: a tiny wooden owl box on a short post with a straw tuft at its door, on a round base.

**fence** — «Sửa hàng rào bìa rừng» (mending the fence at the forest edge)
1. «Đống cọc rào»: a stack of sharpened wooden fence stakes and a mallet, a coil of rope.
2. «Cổng gỗ mới»: a sturdy new wooden farm gate between two thick posts, slightly open, iron hinges.
3. «Đèn lồng treo rào»: three iron lanterns hanging from a short stretch of new wooden fence, warm light inside the glass.
4. decor «Đèn lồng bác Hagrid»: one old iron lantern hanging from a short hooked wooden post, warm light inside, on a round base.

When all four sheets are saved, write a short line per sheet to your last message (file, what is in each cell). Stop.
