# Mer-fairy 03 redraw report

Generated with the built-in imagegen tool on 2026-11-24. Two initial candidates per subject; kelp A received one additional imagegen repair for edge haze. All five generated outputs are preserved under `docs/codex-briefs/mer-fairy-art/`. Every generation prompt, original generated file, master destination and tool reference is recorded in `prompts-03.json` there.

| id | master | size | candidate kept and why | verdict |
|---|---|---|---|---|
| merfolk_feed | `garden-v05/masters-items/mer-fairy/merfolk_feed-v2.png` | 1024×1024 RGBA PNG | B: light cream-pink open scallop dish; two separate silver-white fish with blue-grey backs, individual heads, eyes and tails; bright tied kelp bundle. Clearer separation and margins than A. | good at master scale; native 40 px reading requires Claude's reduction check |
| kelp-garden | `garden-v05/environment/pond/masters/kelp-garden-v2.png` | 1024×1024 RGBA PNG | A repaired: broad connected silver-green/teal ribbons, five asymmetrically placed pads with pale flowers, touching ripple arcs, no mussels, pearls or eye pair. Approximately 2.14:1 visible footprint. B rejected for halo, implied water fill and ring-like layout; original A had soft edge haze. | good composition at master scale; residual partial alpha noted below |

## Verification and limits

- Inspected the existing pond, pond-nook, kappa feed and old kelp master; inspected both saved masters after placement. Selected kelp has no water body, rim or shore, and no paired shell forms. Icon has a light interior and large fish silhouettes.
- Actual generated sizes were not reliably 1024 square despite the prompts. `place-03.swift` only archives candidates and scales/centers the selected whole image using nearest-neighbour sampling into transparent 1024×1024 canvases. No painting, quantization, alpha thresholding or native reduction was performed. Generated alpha is preserved through placement.
- Icon: 545,966 fully transparent pixels; 501,960 partial-alpha pixels; 650 opaque pixels. Visible bounds at alpha ≥128: x22–1000, y189–901.
- Kelp: 729,562 fully transparent pixels; 318,552 partial-alpha pixels; 462 opaque pixels. Visible bounds at alpha ≥128: x18–998, y301–758.
- Both backgrounds have real transparency. The generator retained partial-alpha pixels across much of the artwork, plus some fine edge noise; these are not strict binary-alpha masters. The repaired kelp has no broad visible glow in the inspected master, but perfect hard-edge opacity is not claimed. No code cleanup was used to conceal this limit.
- No native-size frames or previews were written. Readability at 40 px / 160×86 and appearance over the actual dark pond remain for Claude's reduction and integration pass.
- No refusals or usage-limit errors. No builder/importer, commit, push or deploy. No files that existed at task start were edited by this run. Concurrent changes appeared in `garden-v05/runtime-image-url.mjs` and `garden-v05/runtime-webp-manifest.json`; they were left untouched.

## Candidate archive

- `mer-fairy-art/merfolk_feed-v2-a.png` — rejected A.
- `mer-fairy-art/merfolk_feed-v2-b.png` — selected B, original generated size.
- `mer-fairy-art/kelp-garden-v2-a.png` — original A before repair.
- `mer-fairy-art/kelp-garden-v2-b.png` — rejected B.
- `mer-fairy-art/kelp-garden-v2-a-repaired.png` — selected repaired A, original generated size.

Completion: 2/2 requested master files, 2/2 initial candidate pairs, 5/5 prompts logged, report saved. Native reduction and integration remain outside this brief.
