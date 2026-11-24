# Codex brief — Hagrid Farm «Người cá ở hồ, Nàng tiên ở Bìa Rừng», part 1: the two creatures (24/11/2026)

You are Codex in the Hagrid Farm repo (worktree `hagrid-mer-fairy-art`, branch `codex/mer-fairy-art`). **You only draw
masters.** Claude Code (Anthropic) reduces them to native sprites, registers them, tests and commits after you. Keep repo
exploration short. Another Codex run draws brief `mer-fairy-02.md` (rock, kelp, icons) in the same worktree at the same
time: touch only the files named here.

Plan (owner approved 23–24/11/2026): two legendary creatures join the garden. The **Người cá** (merperson, level 200) lives
in the dark forest pond with the Thủy quái and the Ma da; by day she sits on a mossy rock on the bank combing her hair, at
night and when she sings she is in the water. The **Nàng tiên** (fairy, level 250) lives in the tree line on the north
edge of the garden, flutters around the trees, and glows at night.

## Style (both creatures)

Match the **refreshed creature sheets of 08/11** exactly — this is the style the owner approved («Kneazle / Kỳ lân
style»), not the older chunky style:

- `garden-v05/creature-motion-assets/masters/refresh-20261108/kappa.png` and `porlock.png` — **same sheet layout as
  yours** (4 columns × 5 rows, 1122×1402, all poses facing RIGHT, rows growth · idle · action · eat · care).
- `garden-v05/creature-motion-assets/masters/kneazle-left-motion-v01.png`, `unicorn-left-motion-v01.png` — the level of
  finish: exquisite hand-drawn fantasy pixel art, fine dark aubergine outlines (`#231F2E`), warm rich palette, carefully
  sculpted highlights, expressive faces. NO thick cartoon blobs, NO chibi.
- `garden-v05/creature-motion-assets/masters/submerged-20261108/kappa.png` — the half-submerged sheet layout (4 × 2,
  1774×887), only head and shoulders above a readable waterline with thin ripple arcs touching the body.

Shared rules: TRUE transparent background (real alpha, no white or checkerboard), no labels, text, borders, grid lines,
ground or shadow. Every pose is one isolated sprite fully inside its equal cell with generous transparent gutters. Same
design, same colours and same adult size in every adult pose. Light from the top-left. The garden is seen from a slight
overhead 2:1 isometric angle, so draw three-quarter views from slightly above.

## A. Người cá (`merfolk`) — she must be **beautiful**

The owner's reference is the painting in HP4 (Lý Lan): «một mỹ nhân ngư tóc vàng óng ả đang ngủ say trên một tảng đá» —
a lovely golden-haired mermaid asleep on a rock. Design:

- A graceful, gentle young mermaid with a kind, serene face, big soft eyes, a small smile; **very long flowing golden
  hair** (warm gold `#FFC36B` / `#F5D69A`, shaded `#E7AE73` / `#C97952`) reaching her tail, a few strands with tiny pearls.
- **Tail of teal-jade scales with a silver sheen** (`#24483F` `#3F6A45` `#70A8B6` `#B7DEE0` with pale silver glints),
  a long elegant translucent-looking fin (drawn opaque) in pale aqua.
- **Modest clothing**: a fitted top made of overlapping pale pink-cream seashells and woven kelp that **covers the whole
  torso from the collarbone to the waist** where the scales begin (like a short-sleeved bodice, not a bikini), a small
  shell-and-pearl circlet in her hair. Warm light skin.
- Wholesome and elegant, a storybook heroine, never sexualised. She must read clearly against a very dark pond
  (`garden-v05/environment/pond/pond-2.png`): bright golden hair and a light rim on the tail.
- She is **not** a fish-headed or grey wild merperson; she is the lovely painted mermaid.

### A1. `garden-v05/creature-motion-assets/masters/refresh-20261124/merfolk.png` — 4 columns × 5 rows, 1122×1402

All 20 poses face RIGHT (three-quarter, face toward image right). Seated poses sit on an **invisible rock top**: draw no
rock, but the underside of her hips and the curled tail rest on one flat line at 83% of the cell height, so the game can
set her on a rock sprite. The adult fills about 70% of the cell width and 65% of its height.

- Row 1 **growth**, seated: baby merling (tiny, round face, short golden curls, little tail) · child · young maiden ·
  adult (the same adult as rows 2–5). Adult about 2.5× the baby's height.
- Row 2 **idle on the rock**: sits calmly gazing out, tail curled beside her · **combs her long hair with a pearly shell
  comb** · **waves one hand** in greeting, smiling · blinks, eyes closed softly.
- Row 3 **action — slides into the water**: leans forward, hands on the rock edge · pushes off, body tilting down ·
  graceful dive arc, arms forward, hair streaming back · tail fin flicking up as she goes under, with 2–3 small water
  drops touching the fin. No water body drawn.
- Row 4 **eat — receives the gift «Quà của hồ»** (small food only, touching her hands from pose 2): looks down at a
  small scallop-shell dish with one silver carp and a sprig of silver kelp · lifts it with both hands · takes a delicate
  bite of the kelp · smiles and holds the dish, content.
- Row 5 **care**: turns attentively toward a small hand cue · delighted laugh, eyes closed · relaxed, chin on her hand ·
  proud, chin up, hair shining.

Draw this sheet first; it is the design master. **Make two candidates, keep the better one, say why.** The rejected one
goes to `docs/codex-briefs/mer-fairy-art/merfolk-rejected-*.png`.

### A2. `garden-v05/creature-motion-assets/masters/submerged-20261124/merfolk.png` — 4 columns × 2 rows, 1774×887

Same design as A1 (use the kept A1 sheet as reference), **half submerged**: only head, hair, shoulders and her shell top
above a clearly readable waterline; body and tail below the surface and invisible; a few thin muted blue-grey ripple
arcs touch the body at the waterline; long golden hair fans out on the water surface (touching her). No opaque pool of
water, no big splash, no shore. All face RIGHT.

- Row 1 **growth**: baby, child, young maiden, adult — same waterline in every cell.
- Row 2 **in the water** (same adult size, same waterline): floating at rest, eyes open · swimming stroke, one arm
  forward, the tail fin tip just breaking the surface behind her (touching the ripples) · **surfacing to sing**: head
  raised, eyes closed, mouth open in song, one hand on her heart, 2–3 small solid pale-gold sparkles touching her hair ·
  blink.

## B. Nàng tiên (`fairy`)

Book fairy (HP3 «những nàng tiên thật sự bay chấp chới», HP6): a **tiny winged fairy**, the size of a hand, fluttering.
**Not a Veela** (no tall human woman, no silver-blonde seductress, no bird features): a little magical fae.

- A dainty fairy girl with a sweet face, short tousled pale-gold or soft lilac hair with a tiny flower, a dress made of
  petals (soft pink `#874056` / cream `#F5D69A` / leaf green `#71934B`), bare tiny feet.
- **Four delicate dragonfly-like wings** with fine dark veins and a pale aqua-lilac sheen (`#B7DEE0` `#6961A6`),
  drawn opaque with clear outlines (no blur), clearly readable as wings at a small size.
- Always **flying**, never standing: feet dangle above an invisible line. Keep the silhouette compact so it reads at
  about 44×52 native pixels.

### B1. `garden-v05/creature-motion-assets/masters/refresh-20261124/fairy.png` — 4 columns × 6 rows, 1122×1683

All 24 poses face RIGHT. Hovering poses float with her feet at 75% of the cell height (the lowest point of the sprite);
adult fills about 55% of the cell width and 60% of its height.

- Row 1 **growth**: a tiny glowing seed of light with a pair of little wings · a baby fairy curled up · a small fairy ·
  adult (the same adult as rows 2–6).
- Row 2 **idle hover** (wing-beat cycle): wings up · wings level · wings down · wings level, blinking. Body bobs very
  slightly.
- Row 3 **action**: gathers a sparkle in her cupped hands · twirls, wings wide · scatters a small arc of **solid pale-gold
  sparkle dust** (touching her hands) · floats back, pleased.
- Row 4 **eat — «Mật hoa»** (small food only, touching her hands from pose 2): flies down to a white daisy · holds the
  daisy cup filled with golden nectar · sips · licks her lips, holding a tiny strawberry piece.
- Row 5 **care**: perches on a small fingertip cue, sitting · delighted laugh, eyes closed · relaxed, wings folded ·
  proud little bow.
- Row 6 **night** (same four hover poses as row 2): she glows — body and wings lit brighter in pale gold, a crisp
  **round halo of light drawn as two solid flat pixel rings** (`#FFC36B` inner, `#F5D69A` outer; no soft gradient, no
  semi-transparency) around her, and 3 small solid four-point star motes touching the halo. This row is for night in
  the garden, where the trees go dark.

Make two candidates of B1, keep the better one, say why; rejected one to `docs/codex-briefs/mer-fairy-art/`.

## Delivery

- Record every image prompt in `docs/codex-briefs/mer-fairy-art/prompts-creatures.json` (create it as `{"items": []}`;
  one entry per master: `id`, `master`, `prompt`, `generatedFile` = the path your image tool wrote, `referenceFiles`).
- Masters (3 files): `refresh-20261124/merfolk.png`, `submerged-20261124/merfolk.png`, `refresh-20261124/fairy.png`
  under `garden-v05/creature-motion-assets/masters/`. Exact canvas sizes above (place onto the canvas with a small script
  in `docs/codex-briefs/mer-fairy-art/`: crop/place, nearest-neighbour only, no painting, no quantising).
- Do not write native frames, previews or any `.mjs` / `.json` outside `docs/codex-briefs/mer-fairy-art/`, and do not
  run any builder or importer: Claude does the reduction.
- Hard rules: no git commit/push/deploy; do not edit existing files; do not touch HPVNN or `functions/`. If image
  generation refuses a subject, stop that item, list it with the refusal text, and **do not rename or describe around
  it**. If image generation or usage is unavailable, stop and say so: never fake art with code.
- Report in `docs/codex-briefs/mer-fairy-01-report.md`: a table of id, master path, size, candidate kept and why, your
  verdict (good / redo), plus anything refused.
