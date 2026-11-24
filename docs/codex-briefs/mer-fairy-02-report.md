# Mer-fairy 02 — master delivery

Generated with the built-in image generation tool. Six masters saved; visual verdict: **4 good / 2 redo**. The two sheets remain review drafts, not approved art.

| id | master path | size | candidate kept and why | verdict |
|---|---|---|---|---|
| merfolk-rock | `garden-v05/environment/pond/masters/merfolk-rock.png` | 1024×1024 RGBA | B: broader unobstructed seating plane, lower water-worn silhouette and clearer two shells; A is busier with a larger waterfall. Both candidates retained. | good |
| kelp-garden | `garden-v05/environment/pond/masters/kelp-garden.png` | 1024×1024 RGBA | C: flatter, simpler connected ribbons with four pads and two pearl mussels; initial and edit candidates had unwanted haze. | good |
| keepsake_merfolk | `garden-v05/masters-complete-objects/keepsake_merfolk.png` | 1024×1024 RGBA | A: seated pale-stone mermaid, curled tail, gold hair accents and two-step plinth with blank gold inset. | good |
| keepsake_fairy | `garden-v05/masters-complete-objects/keepsake_fairy.png` | 1024×1024 RGBA | B: four gold-accented wings and fully stone flower/stem; A had a living green stem and background haze. | good |
| items-sheet | `garden-v05/masters-items/mer-fairy/items-sheet.png` | 1536×1024 RGBA, 3×2 | A retains the most complete requested subjects. B and C retries did not improve transparency consistently; C also lost the tied kelp and lip spill. | redo |
| skills-sheet | `garden-v05/masters-items/mer-fairy/skills-sheet.png` | 1024×1024 RGBA, 2×2 | A has all four requested motifs and the correct order. | redo |

## Outstanding visual defects

- Item sheet: colored fringe/noise around the dust spill and sound arcs; outer sound arcs are detached rather than touching the shell. Some details are finer than the existing bold inventory references. Regenerate before reduction/registration.
- Skill sheet: fringe/noise around gold dust and fairy-light rings, plus more detailed shading than the supplied skill set. Regenerate with cleaner solid pixel effects before reduction/registration.
- PNGs contain genuine alpha-zero background, but also partial alpha from generation, including edges and low-alpha noise. They are not binary-alpha assets. No thresholding, palette quantization or hand-painted cleanup was applied. The four good verdicts describe visible master composition; native-size reduction and in-map acceptance belong to the next workflow.

## Verification and provenance

- Inspected all ten named reference images and all six placed masters.
- Verified dimensions and transparent-pixel counts using macOS CoreGraphics/ImageIO; raw results are in `mer-fairy-art/verification.txt`.
- Sheets use equal 512×512 cells. Each source cell was cropped and fitted within a centered 400×400 area: at least 56 px transparent cell-edge padding, exceeding the requested 40 px item separation.
- `mer-fairy-art/prompts-scenery.json` has one entry per master, with every generation/edit prompt and candidate under `candidates`. Raw candidate PNGs, including rejected ones, are retained in that folder. Original generation paths are recorded as provenance.
- `mer-fairy-art/place-masters.swift` performs crop/place and nearest-neighbour scaling only. `verify-alpha.swift` inspects alpha. No painting or quantization.
- No subject refusals, and no image-generation usage errors. A Pillow installation attempt failed because the package host could not be resolved; native macOS image libraries completed placement and checks.
- No builders/importers, native frames, previews, commits, pushes or deployments were run by this session. No tracked existing files were edited. Concurrent changes appeared elsewhere in the shared worktree; this session left those untouched.
