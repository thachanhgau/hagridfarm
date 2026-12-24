# Codex brief — «Tuần lễ của bác Hagrid»: 6 project parts and 8 weekly pieces (24/12/2026)

You are Codex in the Hagrid Farm repo. You only draw masters with your image tool; Claude Code keys, cuts, measures and
shrinks them (`garden-v05/build-works-art.mjs week`). Do not edit any code, manifest or other file.

## Geometry (mandatory, exact)

For each sheet the FIRST reference is an exact geometry stencil: `docs/codex-briefs/week-01-lock-<tet|appeal|pieces1|pieces2>.png`,
1024 × 1024 on flat magenta, a 2 × 2 grid of 512 cells.

- **Output.** Same size, same cell order, same positions. Every object stands exactly where its stencil stands. Never move,
  resize, rotate or re-centre a stencil.
- **Camera.** 2:1 dimetric: azimuth 45°, elevation 30°. NOT true isometric 35.26°. Screen X = column − row; screen Y =
  (column + row) / 2 − height. Every horizontal edge runs on slope **+0.500 or −0.500** exactly; verticals stay vertical. No
  vanishing point, no front-facing elevation.
- **Solid grey blocks** (top light, left mid, right dark) are hard geometry: re-skin each block as the named material and keep
  its outline and every vertex. No ground tile, plinth, slab, shadow or floor under any object.
- **Dashed tan blocks** are a volume budget for organic or rounded parts. Stay inside them; round them freely.
- The lower front edges of the solid blocks that touch the ground stay clean and straight: no grass, rope or props in front.
- The small pieces (`pieces1`, `pieces2`, and the fourth cell of `tet` and `appeal`) are shown at only 64 × 96 px in the game:
  few, big, readable shapes. No fine detail, no thin lines.

The image tool takes at most 5 references. For each sheet use exactly: the stencil, `garden-v05/masters-items/works/works-hut.png`
(finish and palette of the earlier sheets), `garden-v05/environment/layers/hut.png`, `garden-v05/environment/layers/fenceNE.png`,
`garden-v05/decor-assets/native/ev_kitchen_corner.png`.

## Style and colour

- The same hand as those references: soft, richly painted pixel art, warm light from the upper left, thin broken outlines in
  the subject's own darker colour. Wood corners a little worn, planks uneven, stones irregular.
- **Muted, earthy, low saturation**: weathered grey-brown wood (#735044, #A57554, #4A3042), grey-blue stone and iron (#687486,
  #A6B1AE, #41465C), dull moss (#3F6A45, #71934B, #B0BD67), straw (#B49A66, #E7AE73). Accents stay dusty: old gold #F5D69A,
  brick red #874056 / #C75B4B, dusty rose #E07A9E. No candy colours, no glossy plastic, no white halo.
- Background: one flat solid pure magenta `#FF00FF`, edge to edge. Nothing magenta or hot pink inside objects.
- No text, letters, numbers or runes (books, letters and scrolls carry only plain lines or a wax seal). No people.

## Cells — top-left, top-right, bottom-left, bottom-right

**tet** — Hagrid lays a Lunar New Year feast outside his hut
1. Two clay pots with plants: the tall one holds a branching golden apricot-blossom bush (small five-petal yellow flowers, few
   leaves), the low one white daisies and clover.
2. A huge black iron cauldron on three stones over a low wood fire, steam at the rim, a few square leaf-wrapped rice cakes
   tied with twine showing above the water; the solid block on the right is a neat stack of split logs.
3. A long wooden trestle table on the stencil (table top and two trestle legs), a brick-red cloth runner along its length,
   bowls of strawberries, lettuce, a roast pumpkin, leaf-wrapped cakes, two big tankards.
4. Small piece: a round clay pot with a golden apricot-blossom bush, a narrow brick-red ribbon tied round the pot.

**appeal** — papers to save Buckbeak
1. Two stacks of big old leather law books on the stencil: each solid block is one thick book with brass corners and cream
   page edges; the covers are brown, dull green and dusty red.
2. An open wooden crate (solid block) full of rolled parchments standing upright inside the dashed block, some with a
   brick-red wax seal and twine.
3. A wooden reading stand: a low square foot, one thick post, a slanted top with a long parchment that hangs over its front,
   an ink pot and one big grey quill.
4. Small piece: a small wooden desk on the stencil (top board and two side panels), an open book, a rolled parchment and one
   long grey hippogriff feather standing in an ink pot.

**pieces1** — four small pieces
1. A square wooden plank box (solid block) with rope handles, lined with big frilly lettuce leaves, three fat brown flobberworms
   (thick blunt worms, no face) curled on top.
2. A fresh round mound of dug earth with four or five old gold coins in it; a niffler (black velvety mole-like creature with a
   long flat pale snout and small front paws) peeks out of the top.
3. A wooden rack: two posts and two rails on the stencil, two pairs of fluffy earmuffs (dusty rose, dull green) hanging from
   the top rail; in front of it a clay pot with a mandrake seedling: a tuft of dark leaves over a small wrinkled brown root head.
4. A wooden letter box on one post, painted dusty rose, a slot in its front-left face stuffed with cream envelopes with small
   red hearts, a pair of little cream wings spread on its lid.

**pieces2** — two small pieces; leave the two bottom cells empty (flat magenta)
1. A low open wooden box (solid block) lined with a plaid blanket, two cream pillows and the rounded grey-brown armoured back
   of one sleeping blast-ended skrewt (like a shell-less lobster) half under the blanket.
2. An old round tree stump with moss and two fresh green shoots; a bowtruckle (thin twig creature with two little branch arms,
   leaf hair and two small dark eyes) stands guard on top.

## Delivery

Save four PNGs, each 1024 × 1024: `garden-v05/masters-items/week/week-<tet|appeal|pieces1|pieces2>.png`.
Compare each output with its stencil: base edges and every solid post, board or box must coincide within a few pixels. If one
drifts, generate that sheet again with the stencil, at most twice. Then write one short line per sheet and stop.
