# Codex — «Bí rợ bự chảng»: bí 4 cỡ + nứt + ô trống, 3 cúp tuần, huy hiệu Floo (19/11/2026)

You are Codex in the Hagrid Farm repo (worktree `hagrid-exp2-b-pumpkin`). **Art only**: masters, an importer, native +
HD frames. Do not change game logic (`mobile-game.mjs`, `scene-renderer.mjs`, `special-products.mjs`, `garden-*.mjs`
UI files), do not touch any other item's record in `hd-art.mjs` / `decor-assets-manifest.json`, do not commit.
Claude Code (Anthropic) writes the game rules and checks your work after you.
`garden-v05/special-products.mjs` has an uncommitted edit by Claude (three cup rows) — leave it as it is.

## Style (same as the HD creatures, e.g. Kneazle and Unicorn, and the gnome pack done today)

- Look at `garden-v05/decor-assets/hd/fb4913ae6d9cbe79a66546e9-atlas.webp` (Kneazle HD atlas) and pass it as the image
  reference: soft painted pixel art, warm light from the upper left, **no thick black outline** (a thin selective edge
  in the subject's own darkest colour, never pure black, never white), transparent background.
- Pipeline exactly like `garden-v05/build-gnome-art.mjs` (copy it): ImageGen master → Lanczos HD in its own colours
  (**no palette snap, no quantise**) → native rebuilt from the decoded HD with Lanczos and binary alpha (≥128).

## 1. The giant pumpkin on its 2 × 2 patch — 6 frames

Isometric 2:1 view like the garden crops. A patch of dark tilled soil (a rounded isometric diamond about 120 × 56 px
native, its centre at the pivot) with a thick green vine and a few big leaves. One image generation for a 3 × 2 sheet
(same patch and lighting in all six cells), then crop:

| file | look |
|---|---|
| `patch` | empty tilled patch, a small sprout and two seed leaves, no pumpkin |
| `stage-1` | small orange pumpkin (≈ 30 px wide native) on the vine |
| `stage-2` | medium pumpkin (≈ 54 px wide), ribbed |
| `stage-3` | big pumpkin (≈ 80 px wide), deep ribs, a curly tendril |
| `stage-4` | huge prize pumpkin (≈ 110 px wide, nearly filling the patch, ≤ 92 px tall), glossy, slightly squashed by its own weight |
| `cracked` | the stage-3 pumpkin with a long dark split down one side, a little dull and greyish, the vine wilted |

Export each to `garden-v05/environment/pumpkin/<file>.png`, **160 × 120 native, ground centre at (80, 100)**
(= `PUMPKIN_FRAME` in `garden-v05/garden-pumpkin.mjs`); nothing may leave the frame. Register each in `HD_ART`
(density 2, 320 × 240 HD webp under `decor-assets/hd/`), the same way the gnome frames are registered.

## 2. Three weekly cups — decor, 1 × 1

`ev_pumpkin_cup_gold` «Cúp vàng bí rợ», `ev_pumpkin_cup_silver` «Cúp bạc bí rợ», `ev_pumpkin_cup_bronze`
«Cúp đồng bí rợ»: a two-handled trophy cup on a short dark wooden plinth, the cup body shaped like a ribbed pumpkin
with a little curled stem on the lid; gold / silver / bronze metal with soft highlights. One 3-cell sheet (one
generation, same cup in three metals). Two facings `default` and `right` (mirror is fine). Native **64 × 96**, pivot
(32, 80), like `ev_gnome_statue`. Add three manifest records shaped exactly like `ev_gnome_statue`'s (kind decor,
collection event, labels above, group «Bí rợ bự chảng», storeItem false, rotatable, footprint [1,1], artRevision
`authored-pumpkin-20261119`), plus atlas + HD entries like the statue. Do **not** edit `special-products.mjs`.

## 3. Floo badge «Bí rợ bự chảng» — 28 × 28

A tiny pixel badge (for the forum chat frame `hagrid-bi-ro`, worn on the top edge of a message bubble): a round
orange pumpkin with a green stem and leaf on a small gold ribbon rosette. Must read at 28 × 28. Look at
`docs/codex-briefs/ref-badge-cup-tan-suc.webp` (an existing badge, 28 × 28) for size and style.
Export `docs/codex-briefs/pumpkin-01-badge-bi-ro.webp` (28 × 28, lossless, transparent) and a 112 × 112 preview
`docs/codex-briefs/pumpkin-01-badge-bi-ro@4x.png` (nearest-neighbour). Claude copies it into the forum repo.

## Files

- Masters + `provenance.json` (sha256 of each master, prompts) under `garden-v05/masters-items/pumpkin/`.
- Importer `garden-v05/build-pumpkin-art.mjs` that only writes the files above and only these records (re-runnable).
- A small test `garden-v05/pumpkin-art.test.mjs` (6 frames exist, 160 × 120, alpha, nothing touches the frame edge,
  HD registered; 3 cups 64 × 96 both facings, manifest records).
- Run `node --test garden-v05/pumpkin-art.test.mjs garden-v05/gnome-art.test.mjs garden-v05/garden-pumpkin.test.mjs`.
- A preview contact sheet `docs/codex-briefs/pumpkin-01-preview.png` (6 pumpkin frames + 3 cups × 2 facings + badge,
  enlarged, light and dark backgrounds) and a short report `docs/codex-briefs/pumpkin-01-report.md`: files
  made/changed, test output.
