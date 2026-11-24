# Mer-fairy 01 — creature masters

Generated with the built-in image tool. All three masters are delivered; two pass the visual review, and the fairy remains a **redo** against the strict night-halo rule. No generation refusals occurred.

Paths below are relative to this worktree.

| id | master path | size | candidate kept and why | verdict |
| --- | --- | --- | --- | --- |
| merfolk | `garden-v05/creature-motion-assets/masters/refresh-20261124/merfolk.png` | 1122×1402, 4×5 | **B**, with targeted repair. Better growth progression, clearly covering shell sleeves/bodice, graceful golden hair and cleaner final dive silhouette than A. Repair adds the care hand cue, shortens baby curls and clarifies silver food. | **good** |
| merfolk-submerged | `garden-v05/creature-motion-assets/masters/submerged-20261124/merfolk.png` | 1774×887, 4×2 | Single A2 sheet, generated using kept A1 and submerged Kappa references. Matches adult identity; readable thin waterline, complete swimming fin tip and expressive singing pose. | **good** |
| fairy | `garden-v05/creature-motion-assets/masters/refresh-20261124/fairy.png` | 1122×1683, 4×6 | **B**, with pose/transparency and color repairs. Clearer four-wing cycle and compact silhouette than A. Final has aqua-lilac day wings, golden night wings, three halo stars, and fingertip cue only in care pose 1. | **redo** — night rings retain partially transparent pixels and shading instead of strictly solid flat pixel rings; action dust also has small gaps rather than remaining fully connected to her hand. |

## Verification and limits

- **3/3** canvases have exact requested dimensions and RGBA transparency; **52/52** cells contain sprites entirely inside their equal destination cells, with clear transparent gutters.
- Visually reviewed all poses against dark aubergine and light cream backgrounds. Golden mermaid hair and pale fin/ripples remain readable; reviewed the supplied dark pond reference. No runtime, native-size sprite or in-game verification was performed.
- Mermaid seating is placed at 83% of cell height. Growth placement targets baby/child/young/adult heights of 0.4/0.6/0.8/1 relative to the adult. Adult poses use one common scale per sheet. Fairy ordinary poses anchor at 75%; night halos extend below the dangling feet.
- The generated source rows were uneven. Source crop boundaries were adjusted to avoid carrying neighboring heads/rings into cells. Submerged swimming needed a wider source crop to retain its whole fin. Exact placement arguments are saved on selected entries in the prompt manifest.
- Cropping uses alpha >128 only to locate each crop rectangle; original RGBA pixels inside the rectangle are retained. Resizing uses nearest-neighbour only. No painting, palette quantising, alpha thresholding of retained pixels or procedural replacement art was used.
- The initial fairy preview displayed hidden background RGB. Direct alpha inspection and compositing confirmed transparent background pixels; the apparent painted backdrop is not an opaque layer in the delivered canvas. Remaining halo shading/partial alpha is a separate, visible strict-spec failure, so the fairy is not marked good.
- Repairing the fairy halo and attached action dust requires a further image-tool edit/redraw before treating this as approved final art. The best current B is preserved at the requested master path, rather than being silently described as compliant.

## Art provenance

- All **8/8** generation/edit prompts, original image-tool output paths, reference files, selection flags and selected placement parameters: `docs/codex-briefs/mer-fairy-art/prompts-creatures.json`.
- Crop/place script: `docs/codex-briefs/mer-fairy-art/place-creature-masters.py` (Pillow; available interpreter in this session: `/usr/local/bin/python3`).
- Rejected candidates: `docs/codex-briefs/mer-fairy-art/merfolk-rejected-a.png` and `docs/codex-briefs/mer-fairy-art/fairy-rejected-a.png`.
- No native frames were written. No builder/importer, commit, push or deployment was run. No tracked source files were edited. Concurrent work belonging to brief 02 or Claude was left alone.

Refused items: **none**.
