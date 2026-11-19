# Codex — «Dọn ma lùm»: 7 ma lùm ném + «Tượng ma lùm» (19/11/2026)

You are Codex in the Hagrid Farm repo (worktree `hagrid-exp2-a-gnome`). **Art only**: masters, an importer, native +
HD frames. Do not change game logic (`mobile-game.mjs`, `scene-renderer.mjs`, `special-products.mjs`, `garden-*.mjs`
UI files), do not touch any other item's record in `hd-art.mjs` / `decor-assets-manifest.json`, do not commit.
Claude Code (Anthropic) writes the game rules and checks your work after you.

## Style (same as the HD creatures, e.g. Kneazle and Unicorn)

- Look at `garden-v05/decor-assets/hd/fb4913ae6d9cbe79a66546e9-atlas.webp` (Kneazle HD atlas) and
  `garden-v05/decor-assets/hd/e60b041a6e30a9586bc68e13-atlas.webp` (Unicorn HD atlas) and pass one as the image
  reference: soft painted pixel art, warm light from the upper left, **no thick black outline** (a thin selective edge
  in the subject's own darkest colour, never pure black, never white), transparent background.
- The ma lùm (garden gnome in Harry Potter 2, Vietnamese Lý Lan wording): small, leathery, bald knobbly head like a
  potato, short legs, big feet, cheeky face. Shape reference: `garden-v05/environment/duty/masters/ma-lum.png`
  (keep the potato head and body; drop its heavy black outline and the pumpkin it holds).
- Pipeline like the winter 100 items / rare fish: ImageGen master → Lanczos HD in its own colours (**no palette
  snap, no quantise**) → native rebuilt from the HD with Lanczos and binary alpha (≥128). Copy the approach of
  `garden-v05/build-rare-fish-art.mjs`.

## What to draw — 7 gnomes, 4 frames each

| id | look |
|---|---|
| `gnome_common` | plain ma lùm, brown-tan skin |
| `gnome_hat` «Ma lùm đội nón» | wears a floppy pointed red cloth hat |
| `gnome_beard` «Ma lùm râu dài» | long white beard down to its feet |
| `gnome_noel` «Ma lùm Noel» | red Christmas cap with white fur trim and pompom, tiny red scarf |
| `gnome_mud` «Ma lùm bùn» | covered in dark wet mud splashes, a few drips |
| `gnome_sleepy` «Ma lùm ngủ gật» | eyes shut, droopy, a small striped nightcap |
| `gnome_gold` «Ma lùm vàng» | whole body shiny gold with soft highlights (rarest) |

Frames per gnome (one 2 × 2 sheet per gnome, one image generation per sheet, same gnome in all four cells):
1. `wriggle-1` standing half out of the soil, arms up, wriggling
2. `wriggle-2` same, leaning the other way, mouth open (two frames loop as a wriggle)
3. `fly` tumbling through the air, limbs flailing, no ground
4. `book` front-facing portrait standing on nothing, for the «Sổ ma lùm» list

Export each frame to `garden-v05/environment/gnomes/<id>/<frame>.png`, **80 × 80 native, feet at (40, 76)**
(same frame as `GNOME_FRAME` in `garden-v05/garden-duty-art.mjs`), the gnome's visible body about 34–44 px tall;
register each in `HD_ART` (density 2, 160 × 160 HD webp under `decor-assets/hd/`).

## The gift decor — `ev_gnome_statue` «Tượng ma lùm», 1 × 1

Grey-green weathered stone statue of a ma lùm standing hands on hips on a small square plinth, a little moss.
Two facings `default` and `right` (mirror is fine if it reads right). Native **64 × 96**, pivot (32, 80), like
`sp_xmas_invisibility_cloak` in `decor-assets-manifest.json`. Add one manifest record shaped like `ev_fish_tank`'s
(kind decor, collection event, label «Tượng ma lùm», group «Sổ ma lùm», storeItem false, rotatable, footprint
[1,1], artRevision `authored-gnome-20261119`), plus HD entries. Do **not** edit `special-products.mjs` (Claude adds the
`EVENT_ROWS` line).

## Files

- Masters + `provenance.json` (sha256 of each master) under `garden-v05/masters-items/gnomes/`.
- Importer `garden-v05/build-gnome-art.mjs` that only writes the files above and only these records (re-runnable).
- A small test `garden-v05/gnome-art.test.mjs` (every frame exists, 80 × 80, has alpha, HD registered; statue
  64 × 96 both facings).
- Run `node --test garden-v05/gnome-art.test.mjs garden-v05/festival-lazy-art.test.mjs garden-v05/rare-fish-art.test.mjs`
  (festival-lazy-art lists event decor ids; if it fails only because `ev_gnome_statue` is new, say so in the
  report, Claude updates it).
- A preview contact sheet `docs/codex-briefs/gnome-toss-01-preview.png` (all 28 frames + statue, enlarged) and a
  short report `docs/codex-briefs/gnome-toss-01-report.md`: files made/changed, test output.
