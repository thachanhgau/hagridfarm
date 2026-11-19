# Gnome toss art — 2026-11-19

Completed the art-only brief in `hagrid-exp2-a-gnome`. No commit, gameplay edits, catalog/rules integration, push or deployment.

## Deliverables

- `garden-v05/masters-items/gnomes/`: eight final transparent PNG masters (seven 2 × 2 gnome sheets, one statue), `provenance.json` with SHA-256, exact prompts and reference paths, and `export-receipt.json` with native/HD hashes and bounds. Generated using the built-in ImageGen tool: one generation per gnome sheet; statue generation followed by a transparent-cutout correction.
- `garden-v05/build-gnome-art.mjs`: re-runnable importer using existing Sharp dependency and rare-fish conventions. Crops each sheet quadrant, bounds the subject by alpha ≥128, fits it proportionally, centres it at the specified pivot, exports own-colour Lanczos HD WebP, then rebuilds native PNG from the decoded HD with Lanczos and binary alpha ≥128. No palette snap or quantisation.
- `garden-v05/environment/gnomes/{gnome_common,gnome_hat,gnome_beard,gnome_noel,gnome_mud,gnome_sleepy,gnome_gold}/{wriggle-1,wriggle-2,fly,book}.png`: 28 native 80 × 80 frames, pivot (40,76), visible bounds 43–44 px tall. Soil remains only in wriggle poses.
- `garden-v05/decor-assets/native/ev_gnome_statue.png`, `ev_gnome_statue_right.png`: 64 × 96, pivot (32,80), plus `ev_gnome_statue_atlas.png` (128 × 96). Right facing mirrors the master as permitted.
- `garden-v05/decor-assets/hd/`: 30 individual density-2 WebPs (gnomes 160 × 160, statue 128 × 192) and one density-2 statue atlas (256 × 192), all content-hashed filenames.
- `garden-v05/hd-art.mjs`: 31 new registrations, exclusively gnome frames and statue assets.
- `garden-v05/decor-assets-manifest.json`: exactly one new record, `ev_gnome_statue`, event gift, label `Tượng ma lùm`, group `Sổ ma lùm`, rotatable, storeItem false, footprint [1,1], revision `authored-gnome-20261119`, four identical animation slots for each facing like `ev_fish_tank`.
- `garden-v05/gnome-art.test.mjs`: masters, hashes, all frames, dimensions, alpha, pivots, bounds, decoded-HD-to-native equality, HD registration, statue metadata and atlas crops.
- `docs/codex-briefs/gnome-toss-01-preview.png`: all 28 gnome frames and both statue facings enlarged 2× on alternating light/dark backgrounds. Inspected the full sheet and master transparency on a light background.

## Verification

Requested command:

```sh
node --test garden-v05/gnome-art.test.mjs garden-v05/festival-lazy-art.test.mjs garden-v05/rare-fish-art.test.mjs
```

Output summary (exit 1):

```text
✔ eight ImageGen masters are hash-pinned; all 28 gnome and two statue frames use registered HD
✔ statue is one rotatable event gift with correct atlas, pivot and footprint
✔ rare fish masters, HD, native and inventory lookup agree; aquarium stays a two-facing event gift
✔ both aquarium facings retain 2:1 beams and base edges within one native pixel
✖ 25.0 budget: event pieces and Dobby's work poses load only when first drawn
ℹ tests 22
ℹ suites 0
ℹ pass 21
ℹ fail 1
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
```

The sole failure is `festival-lazy-art.test.mjs:160`: actual event IDs contain the new `ev_gnome_statue`, while the hard-coded expected list omits it. All other festival tests pass. Left this test unchanged as the brief instructs; Claude should add the new ID and rerun the command. That test stops at the ID assertion, so its later lazy-loading assertions did not run in this invocation.

Additional checks passed:

```text
Exported 28 gnome frames, two statue facings, statue atlas, HD registrations and preview.
PASS: importer rerun byte-identical for all outputs; 31 own HD entries added; every unrelated HD entry and manifest record preserved; no tracked gameplay edits.
git diff --check: clean
```

Compared all existing HD registrations and the manifest excluding the one new record against HEAD using deep equality. Verified every emitted native/HD file, receipt, registry, manifest and preview remained byte-identical after a second importer run. Preserved pre-existing brief/last-run files. Luna's requested model was unavailable in this session; implementation and verification were performed by the lead.

Claude's remaining integration: game rules and the `EVENT_ROWS` entry in `special-products.mjs`, plus the expected event-ID list above. No in-game/browser or production validation is claimed by this art-only handoff.
