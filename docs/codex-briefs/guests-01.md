# Codex brief — «Khách quý ghé vườn» visitors (22/11/2026)

You are Codex in the Hagrid Farm repo. You only draw masters; Claude Code keys, cuts and shrinks them itself
(`garden-v05/build-guest-art.mjs`). Follow `docs/art-bible.md` (palette, light from the top-left, thin dark
subject-colour edges, never pure black or white). Do not edit any code, manifest or other file.

## What they are for

Once a day a famous friend of bác Hagrid visits the member's garden for two hours and stands on the grass near the hut.
The member taps them to see a small scene. They stand in the same garden as Hagrid himself
(`garden-v05/decor-assets/masters/gardener_friend.png`) and his owl post (`garden-v05/decor-assets/masters/owl_post.png`):
match that look exactly — the same soft, richly painted pixel art, chunky readable shapes, warm upper-left light, thin
selective dark edges, the same isometric three-quarter view (body turned towards the viewer's lower-left).

## Size (mandatory)

Native sizes after the cut (Claude shrinks the cell by about 6×): Hedwig at most 44 px tall; Fang at most 48 px wide ×
44 px tall; Buckbeak at most 80 px wide × 76 px tall; Neville and Luna at most 40 px wide × 72 px tall (children, clearly
smaller than Hagrid, who is 91 px tall). So keep forms chunky and big-headed; no thin detail that vanishes when shrunk.
Each figure stands with its feet on the ground at the bottom-centre of its cell area; no ground patch.

## Style rules

- **Background: one flat solid pure magenta `#FF00FF` over the whole sheet**, edge to edge (Claude keys it out). No grid
  lines, cell borders, labels, gradient, glow, haze, floor, grass, cast shadow. No magenta or hot pink inside the figures.
- No text, letters or numbers anywhere (also not on the letter, the book or the magazine).

## Sheets

Two PNGs, each 1024 × 1024, a 2 × 2 grid of 512 × 512 cells; order: top-left, top-right, bottom-left, bottom-right.
Each subject sits in the lower two thirds of its cell, ≥ 40 px empty margin to every cell edge.
Save to `garden-v05/masters-items/guests/guests-a.png` and `guests-b.png`.

**guests-a**
1. Hedwig: a snowy white owl with a few dark flecks and amber eyes, standing on a short tree stump, a sealed letter
   (cream envelope, red wax seal) held in her beak.
2. Fang: Hagrid's huge black boarhound, loose jowls, big paws, ears flapping, running happily to the left as if chasing
   something, tongue out.
3. Buckbeak: a proud hippogriff standing — storm-grey eagle head and front with fierce orange eyes and a hooked beak,
   grey feathered wings folded, grey horse body, tail and hind legs behind. Head held high.
4. Buckbeak bowing: the same hippogriff in the same pose and place, but bowing — front knees bent down to the ground,
   head and beak lowered, wings a little open. Same size and colours as cell 3.

**guests-b**
1. Neville: a round-faced schoolboy with short brown hair, in a black school robe with a red-and-gold striped scarf,
   holding up a small clay pot with a grey-green knobbly cactus-like magic plant in both hands, smiling shyly.
2. Luna: a dreamy schoolgirl with long straggly pale-blond hair, wide pale eyes, orange radish earrings, a necklace of
   butterbeer corks, a wand tucked behind her ear, black school robe with a blue-and-bronze scarf, holding a rolled
   magazine (no letters), looking up dreamily.
3. A small wooden garden gate (two posts and a little swinging gate), a cream letter with a red wax seal tucked in it.
4. An open thick old guest book with cream pages and a red leather cover, a white feather quill lying across it.

When both sheets are saved, write a short line per sheet to your last message (file, what is in each cell). Stop.
