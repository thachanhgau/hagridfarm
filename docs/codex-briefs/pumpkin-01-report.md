# Pumpkin 01 art report

Completed art exports using the built-in ImageGen tool. No commit, push, deployment or game-logic edits.

## Files made or changed

- `garden-v05/masters-items/pumpkin/`: three transparent PNG masters (`pumpkin-sheet.png`, `cups-sheet.png`, `badge.png`), `provenance.json` with SHA-256 hashes and all generation/refinement prompts, and `export-receipt.json` with native/HD hashes and bounds.
- `garden-v05/build-pumpkin-art.mjs`: re-runnable importer copied from the gnome pipeline. Master → Lanczos own-colour density-2 WebP → decoded-HD Lanczos native → binary alpha at 128. No palette snap or quantisation.
- `garden-v05/environment/pumpkin/{patch,stage-1,stage-2,stage-3,stage-4,cracked}.png`: six 160×120 frames; pivot metadata (80,100).
- `garden-v05/decor-assets/native/ev_pumpkin_cup_{gold,silver,bronze}{,_right,_atlas}.png`: six 64×96 cup facings at pivot (32,80), plus three 128×96 atlases. Right facings mirror the master.
- `garden-v05/decor-assets/hd/`: 15 content-addressed WebP files: six 320×240 pumpkin frames, six 128×192 cup facings, three 256×192 cup atlases.
- `garden-v05/hd-art.mjs`: only the 15 corresponding registrations.
- `garden-v05/decor-assets-manifest.json`: only the three requested cup records, using the exact statue record structure and requested labels/group/revision.
- `garden-v05/pumpkin-art.test.mjs`: provenance, frame dimensions, binary alpha, safe frame edges, pivots, decoded-HD equality, soil bounds, manifest/atlas consistency and lossless badge/nearest preview checks.
- `docs/codex-briefs/pumpkin-01-badge-bi-ro.webp`: transparent lossless 28×28 badge.
- `docs/codex-briefs/pumpkin-01-badge-bi-ro@4x.png`: exact nearest-neighbour 112×112 preview.
- `docs/codex-briefs/pumpkin-01-preview.png`: all 13 assets enlarged on both light and dark backgrounds.
- `docs/codex-briefs/pumpkin-01-report.md`: this report.

## Geometry decision

The brief combines a soil diamond about 120×56, ground centre y=100, frame height 120, and no clipping. These cannot all hold: the lower soil tip would be y=128. With no answer to the optional clarification during work, the export preserves the 160×120 frame and declared pivot (80,100), and raises the full soil patch so its lower tip is y=118 (soil centre approximately y=90). This is an explicit deviation from placing the visual soil centre at the pivot; no geometry or game files were changed.

## Verification

Reviewed the final contact sheet on both backgrounds. The six pumpkin growth/damage states are distinct; the cracked fruit has its dark split and wilted vine. ImageGen refinements corrected fruit scale and removed a generated background haze; final masters retain real transparency. All sprites fit inside their frames.

Scope audit compared parsed manifest/HD records against HEAD: all unrelated records unchanged. The existing uncommitted `special-products.mjs` diff was byte-compared with the pre-task capture and is unchanged. Pre-existing brief/reference/handoff files were left alone. `git diff --check` passed.

Required command:

```sh
node --test garden-v05/pumpkin-art.test.mjs garden-v05/gnome-art.test.mjs garden-v05/garden-pumpkin.test.mjs
```

Final output:

```text
✔ below level 30 there is no tray (0.385458ms)
✔ not sown: plant, no care actions ready (1.039709ms)
✔ growing: done today, feed needs animal produce, seven day dots (0.477333ms)
✔ cracked and weighed lock every care; a claimable week shows the prize button (0.093583ms)
✔ sprite hook and receipt text (9.273083ms)
✔ eight ImageGen masters are hash-pinned; all 28 gnome and two statue frames use registered HD (82.661375ms)
✔ statue is one rotatable event gift with correct atlas, pivot and footprint (10.487459ms)
✔ three built-in ImageGen masters are hash-pinned (4.365333ms)
✔ six pumpkin and six cup frames: dimensions, alpha, safe edges, pivots and decoded-HD pipeline (38.129417ms)
✔ three event cup records match statue structure, atlas crops and HD atlas registrations (30.370459ms)
✔ transparent lossless 28px badge and exact nearest-neighbour 4x preview (1.73825ms)
ℹ tests 11
ℹ suites 0
ℹ pass 11
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 159.4345
```

Importer repeatability: a second sequential run is checked against SHA-256 hashes of every task output; result recorded below. An earlier intermediate test overlapped an unfinished import and failed a hash check; the final test above ran after the completed import.

Art-only verification; runtime integration and Claude review remain outside this brief.

## Export bounds

| Native frame | Bounds x,y,w,h |
|---|---|
| `environment/pumpkin/patch.png` | 20,62,120,56 |
| `environment/pumpkin/stage-1.png` | 20,51,120,67 |
| `environment/pumpkin/stage-2.png` | 20,46,120,72 |
| `environment/pumpkin/stage-3.png` | 20,34,120,84 |
| `environment/pumpkin/stage-4.png` | 20,25,120,93 |
| `environment/pumpkin/cracked.png` | 20,36,120,82 |
| `decor-assets/native/ev_pumpkin_cup_gold.png` | 7,25,50,55 |
| `decor-assets/native/ev_pumpkin_cup_gold_right.png` | 7,25,50,55 |
| `decor-assets/native/ev_pumpkin_cup_silver.png` | 7,25,50,55 |
| `decor-assets/native/ev_pumpkin_cup_silver_right.png` | 7,25,50,55 |
| `decor-assets/native/ev_pumpkin_cup_bronze.png` | 7,25,50,55 |
| `decor-assets/native/ev_pumpkin_cup_bronze_right.png` | 7,25,50,55 |

Sequential importer rerun: all 42 existing task files byte-identical (SHA-256).
