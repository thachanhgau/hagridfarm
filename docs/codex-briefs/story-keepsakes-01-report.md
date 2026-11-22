# Story keepsakes 01 — generation report (22 November 2026)

5/5 master PNG sheets saved, containing all 26/26 keepsakes in the requested row-major order. Built-in `image_gen` was used. Each sheet received one initial candidate and one retry; candidate 2 was retained for every sheet. **The strict art acceptance is not fully passed:** all outputs retain near-magenta background variation, and sheet d has two margin exceptions.

Only the five master PNGs, `prompts.json`, and this report were written in the project. All PNGs were copied byte for byte from the tool output and their equality was checked. No resizing, background replacement, cropping, native frames, previews, builders, code/CSS/functions changes, commit, push, or deployment.

## Selected masters

| Sheet | Objects | PNG size | Approximate minimum margins per occupied cell (px) |
|---|---|---|---|
| [a](../../garden-v05/masters-items/story-keepsakes/story-keepsakes-a.png) | s01–s06 | 1536 × 1024 | 74, 51, 64, 68, 99, 69 |
| [b](../../garden-v05/masters-items/story-keepsakes/story-keepsakes-b.png) | s07–s12 | 1536 × 1024 | 62, 53, 74, 69, 79, 67 |
| [c](../../garden-v05/masters-items/story-keepsakes/story-keepsakes-c.png) | s13–s18 | 1536 × 1024 | 82, 81, 73, 67, 66, 58 |
| [d](../../garden-v05/masters-items/story-keepsakes/story-keepsakes-d.png) | s19–s24 | 1536 × 1024 | 88, 48, 48, 42, 69, 40 |
| [e](../../garden-v05/masters-items/story-keepsakes/story-keepsakes-e.png) | s25–s26; cells 3–6 empty | 1536 × 1024 | 59, 67 |

## Review and selection

- a: collar, belted furry book, moon wreath, carved pumpkin, ribbon bell, vanishing feather are present. Retry improves the cell margins and preserves the readable silhouettes.
- b: three cakes on one chipped plate, bare-root sapling, single flight feather, potted boiled plant, tied dark hair tuft, coiled pale hair are present. Retry keeps the warm painted material treatment and a simpler pale strand silhouette.
- c: flute, broken dragon shell, fishing rod with float/reel, empty planted glass tank, burning branch, crumpled tea-bag sack are present. Retry reduces the purple glass fill and keeps the flame contained within its outline.
- d: single scale, lantern, downward arrow, steaming copper kettle, carved stone, three-fruit fir branch are present. Retry improves the single-scale silhouette. It has an estimated 42 px top margin for kettle steam and 40 px left margin for the fir branch, below the required 48 px. The scale surface still has mottled texture.
- e: album and round-bow iron key with twine occupy only the first two cells. Retry corrects the bow to a circular outline and removes the closed album strap. The album reads as only minimally ajar; the opening is subtle.
- Visual review found no captions, lettering, people, whole creatures, floor/plinth, cast shadow, or broad background glow. The masters use chunky painted pixels, warm upper-left light, selective dark edges, and the requested slight garden perspective. Exact camera angles and exact 24-color quantization are not certified.

## Measured limits

All five selected images are PNGs at exactly 1536 × 1024. Background RGB values vary instead of being the requested single pure `#FF00FF`. For example, the top-left background pixels of a–e are: a (243, 11, 241); b (241, 11, 241); c (244, 11, 242); d (242, 14, 243); e (243, 17, 241). Every one of the 534,528 pixels sampled in the combined outer/cell margin bands differed from exact `(255,0,255)` on each selected sheet. The retry did not solve this. Empty cells on e contain no objects but have the same near-magenta variation.

Margins above are approximate bounds from an inspection-only mask treating R>210, G<65, B>210 as background. No image pixels were changed. Thus these are silhouette estimates, not an exact chroma-key pass. Apart from the noted sheet d exceptions, estimated occupied-cell margins meet 48 px. Some longest dimensions are closer to 80% than the suggested 70%.

The brief permits only one additional candidate per failed sheet, so generation stopped after ten total calls. The best original PNGs were retained as instructed, with the remaining failures disclosed. Strict flat-magenta masters would require a follow-up outside this two-candidate run. Readability at 56 × 56 and 18 × 12 has been considered in the silhouettes but not verified through resized exports or runtime renders, which were outside this brief.

## Provenance

Full exact prompts for both candidates, source paths, hashes, dimensions, approximate bounds, and selection flags are recorded in [prompts.json](../../garden-v05/masters-items/story-keepsakes/prompts.json).

| Sheet | Selected SHA-256 |
|---|---|
| a | `991e45f93347b81826816e52ff7d989561860a23810542c604edbb5e1d1f1a1c` |
| b | `667ebddd3ee10ce3ba3c6e19704903271a3218982a77cd7c9ac93ec3cf253ee7` |
| c | `9d5fff80b5db860dfdd46b6dd35f593ffa83c1ed53f3c8d67bd48f56d8293995` |
| d | `eb3cd8d6f05a46456123a0080b0d7b568ec7a963f21b1dd32c869c203fdfcefd` |
| e | `6d224b184475b2cd3e8f9404a96ae583f667c127d776f7d064e16cf1ad6ce5cf` |
