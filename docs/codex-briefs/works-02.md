# Codex brief — «Công trình chung» redraw on coordinate locks (22/11/2026)

You are Codex in the Hagrid Farm repo. You only draw masters with your image tool; Claude Code keys, cuts, measures and
shrinks them (`garden-v05/build-works-art.mjs`). Do not edit any code, manifest or other file.

## Why a redraw

The first pass (`garden-v05/masters-items/works/works-*.png`, works-01) failed two owner rules:
1. **Camera.** Gates, fences, owl houses, perches and the flower arch were drawn as flat front elevations facing the
   screen. Several objects had no straight base on the ground grid.
2. **Colour.** It was about twice as saturated and brighter than the garden. Measured OKLab chroma median is ~0.11 vs
   ~0.045 for the hut, fences, sign and kitchen corner.

Keep the same subjects. Use the old sheets only for *what* each object is.

## Geometry (mandatory, exact)

For each project, the FIRST reference is an exact geometry stencil:
`docs/codex-briefs/works-02-lock-<hut|buckbeak|owl|fence>.png`.
It is 1024 × 1024 on flat magenta, with a 2 × 2 grid of 512 cells.

- **Output.** Same size, same cell order, same positions. Every object stands exactly where its stencil stands. Never
  move, resize, rotate or re-centre a stencil.
- **Camera.** The garden camera is 2:1 dimetric: azimuth 45°, elevation 30°. It is NOT true isometric 35.26°.
  - Screen X = (column − row); screen Y = (column + row) / 2 − height.
  - Every horizontal edge runs on slope **+0.500 or −0.500** exactly. Verticals stay vertical.
  - No vanishing point, no front-facing elevation, no flattening of a side.
- **Solid grey blocks** (top light, left mid, right dark) are hard geometry. Re-skin each block as the named material and
  keep its outline and every vertex. Do not add a ground tile, plinth, slab, shadow or floor.
- **Dashed tan blocks** are a volume budget for organic or rounded parts (dome, nest, thatch, pie, figure, lantern,
  roof). Stay inside them. You may round them.
- Small loose details (rope coil, mallet, ladder, strawberries, jugs, lanterns hanging from a rail) may stand on the
  ground beside a block or hang from it. They stay inside the footprint and below the top of the tallest block.

## Pass 3: no plinth, true axes, soft painting (owner, 22/11)

Pass 2 is in `garden-v05/masters-items/works/v2/works-<project>.png`. Its axes and muted colour were right; keep its
subjects, materials, composition and colour. The owner's notes on it:
- **No plinth.** The square slab under every object looked stiff ("vuông vức quá, cứng ngắc"). Remove every plinth, slab,
  pallet or flagstone base.
  - Each object stands directly on the ground (the magenta background), as the hut, fences and kitchen corner do.
  - A post may end in a few small stones or a tuft of grass at its foot, kept tight around the foot. Never a square pad.
- **True axes, but not sharp.** Edges stay true to the stencil directions, but the art must not become so hard and sharp
  that it loses its beauty.
  - Shading follows form and grain. Outlines are thin, broken and in the subject's own darker colour, not one uniform
    dark stroke around every shape.
  - Wood corners are a little rounded and worn, planks uneven, stones irregular.
  - Straight does not mean ruler-perfect: a knot in a post, a slight sag in a rail's texture. Silhouette edges still keep
    the stencil's directions.

Use the pass-3 stencils `docs/codex-briefs/works-02-lock-<project>.png` (regenerated without plinths). They replace the
pass-2 stencils: every object stands on them exactly. Bases that are measured on the exported raster:
- oven stone base: both front edges
- front log under the shingles: its left front edge
- right trestle leg of the table: its right front edge
- the nest's wooden stand: both front edges

Keep those lower front edges clean and straight. No grass, rope or props in front of them.

The image tool takes at most 5 reference images. For each sheet use exactly:
1. the stencil
2. the pass-2 sheet
3. `garden-v05/environment/layers/hut.png`
4. `garden-v05/environment/layers/fenceNE.png`
5. `garden-v05/decor-assets/native/ev_kitchen_corner.png`

## Style and colour

- Match `garden-v05/environment/layers/hut.png`, `garden-v05/environment/layers/fenceNE.png`,
  `garden-v05/environment/layers/hagrid-farm-sign.png` and `garden-v05/decor-assets/native/ev_kitchen_corner.png`:
  - soft, richly painted pixel art
  - warm light from the upper left
  - thin selective dark edges in the subject's own darker colour, never pure black or white
- **Muted, earthy, low saturation**, the same as those references:
  - weathered grey-brown wood (#735044, #A57554, #4A3042)
  - grey-blue stone (#687486, #A6B1AE, #41465C)
  - dull moss (#3F6A45, #71934B)
  - straw (#B49A66, #E7AE73)
- Bright warm colour only where the subject glows: fire in the oven mouth, light inside lanterns. Strawberries and
  pumpkin are dusty and muted, not neon. No hot orange wood, no candy colours.
- Background: one flat solid pure magenta `#FF00FF`, edge to edge. Nothing magenta or hot pink inside objects.
- No text, letters or numbers. No people. No live animals; carved wood figures are fine.

## Cells

Order in each sheet: top-left, top-right, bottom-left, bottom-right.

**hut** — rebuilding Hagrid's hut after a storm
1. Scaffold: four square posts, two plank platforms on the stencil boxes, a ladder leaning on the front, a rope coil.
  
2. Roof shingle stacks on two logs (the two long low blocks), with a bundle of thatch tied with twine in the dashed
   block.
3. Outdoor oven: a square stone base block; a rounded clay dome inside the dashed block, its arched mouth with a small
   fire on the left (front-left) face; a square stone chimney on the back block.
4. Decor: a tiny model of Hagrid's round stone hut with a thatched cone roof in the dashed block.

**buckbeak** — a party for Buckbeak the hippogriff
1. Long trestle table on the stencil: top board and two trestle legs, a linen runner along the table's long axis,
   bowls of strawberries, jugs and plates.
2. Garden arch: two square posts and a top beam, all exactly on the stencil, wound with white daisies and clover
   garlands.
3. Giant pumpkin pie on a wooden board, inside the dashed block, with cream swirls and a ring of lettuce leaves. The board is round.
4. Decor: a carved wooden hippogriff (eagle head and wings, horse body) bowing, on a small round carved wooden base, all
   inside the dashed blocks.

**owl** — an owl house for Hedwig
1. Two perch posts on the stencil, each with its cross-bar along the stencil direction; a few small stones tight around
   each foot.
2. Big woven straw nest basket in the dashed block, on a low square wooden stand (the solid block), with oat stalks and
   dry pods.
3. Little wooden owl house on a post: a box body (solid block) with a round door hole and a perch stick on the left
   face, and a slanted shingle roof in the dashed block, its ridge along the long axis.
4. Decor: a tiny owl box on a short post, a straw tuft at its door, the roof in the dashed block.

**fence** — mending the fence at the forest edge
1. A pile of sharpened fence stakes lying along one axis in the large dashed block; a mallet and a rope coil in the
   small dashed block.
2. A new closed wooden farm gate (the thin slab) between two thick posts, with iron hinges and a latch.
3. A short stretch of new fence: two posts and two rails on the stencil, three iron lanterns with warm light hanging from
   the top rail.
4. Decor: one old iron lantern (dashed block) hanging from the arm of a hooked wooden post, warm light inside; a few stones at
   the post's foot.

## Delivery

Save four PNGs, each 1024 × 1024:
`garden-v05/masters-items/works/works-<hut|buckbeak|owl|fence>.png`. Overwrite the old ones.

Before you finish, compare each output with its stencil: the measured base edges and every solid post or rail must coincide
within a few pixels. If one drifts, generate that sheet again with the stencil.

Then write one short line per sheet to your last message (file, what is in each cell) and stop.
