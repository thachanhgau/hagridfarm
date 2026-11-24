# Codex brief — Hagrid Farm «Người cá ở hồ, Nàng tiên ở Bìa Rừng», part 2: rock, kelp garden, keepsakes, icons (24/11/2026)

You are Codex in the Hagrid Farm repo (worktree `hagrid-mer-fairy-art`, branch `codex/mer-fairy-art`). **You only draw
masters.** Claude Code (Anthropic) reduces them, registers them, tests and commits after you. Keep repo exploration short.
Another Codex run draws brief `mer-fairy-01.md` (the two creatures) in the same worktree at the same time: touch only the
files named here.

Context: the **Người cá** (a beautiful golden-haired mermaid with a teal-silver tail and a seashell top) shares the dark
forest pond; by day she sits on a mossy rock on the bank. The **Nàng tiên** (a tiny winged fairy) lives in the trees on
the north edge and glows at night. No Veela, no emoji-like art.

## Style

Fantasy pixel art matching the garden around it: look at `garden-v05/environment/pond/pond-2.png` (the dark pond with
mossy stones and ferns) and `garden-v05/environment/pond/pond-nook.png` (the «Góc nghỉ» willow vignette beside it).
Fine dark aubergine outline `#231F2E`, rich but muted forest palette, sculpted highlights from the top-left, slight
overhead 2:1 isometric view, crisp pixels (no blur, no soft gradients, no semi-transparent glow), TRUE transparent
background, no text, labels, frames, ground plate or drop shadow outside the object. Palette as close as possible to
`#231F2E #4A3042 #735044 #A57554 #41465C #687486 #A6B1AE #D6D8BF #24483F #3F6A45 #71934B #B0BD67 #8B4A3F #C97952 #E7AE73
#F5D69A #874056 #C75B4B #ED8A45 #FFC36B #3E3B70 #6961A6 #70A8B6 #B7DEE0`.

## A. Scenery (each one object centred on a transparent 1024×1024 image)

| master | subject | fits on the map |
|---|---|---|
| `garden-v05/environment/pond/masters/merfolk-rock.png` | **The mermaid's rock**: a low, broad **mossy boulder on the pond bank**, grey-green stone (`#41465C` `#687486` `#A6B1AE`) with thick moss cushions (`#3F6A45` `#71934B`), a few ferns and two pale pebbles at its foot, a little water-worn on its pond side. Its top is a **smooth, gently sloping flat seat** (clearly visible from above, about 60% of the rock's width) where a mermaid can sit; a thin trickle of water and two tiny white shells on the seat. No creature on it. Squat and wide, not a tall crag. | footprint **2×2 tiles** (an isometric diamond 128 px wide × 64 px deep at native size); the rock is about 40 px tall above its diamond, so draw it **about twice as wide as tall** |
| `garden-v05/environment/pond/masters/kelp-garden.png` | **Underwater kelp garden**, seen through dark pond water from above: a loose isometric oval patch of long ribbon kelp in silver-green and teal (`#24483F` `#3F6A45` `#70A8B6` `#B7DEE0`), swaying fronds with **a few tips breaking the surface**, 3–4 small lily pads, two open freshwater mussels with tiny pale pearls among the roots, a few thin pale ripple arcs on the surface touching the fronds. **No water body, no pond rim, no shore** (the pond is under it): only the kelp, pads, mussels and ripples, all touching one another as one connected patch. | footprint **3×2 tiles** (diamond 160 px wide × 80 px deep); almost flat, at most 24 px tall above its footprint |

Make two candidates of the rock, keep the better one, say why.

## B. Keepsake statues (in `garden-v05/masters-complete-objects/`, 1024×1024 each)

Style reference: `keepsake_kappa.png`, `keepsake_porlock.png`, `keepsake_unicorn.png` there. Same low two-step warm grey
stone plinth with the same simple gold front inset, no lettering; they must look like one set with the existing ones.

| master | subject |
|---|---|
| `keepsake_merfolk.png` | a **mermaid statuette** seated on a small rock on the plinth, long hair, seashell top, tail curled around the rock; polished pale stone with a little gold on the hair |
| `keepsake_fairy.png` | a **tiny fairy statuette** on a flower stem on the plinth, four dragonfly wings spread; pale stone with gold on the wings |

## C. Item icons — one sheet `garden-v05/masters-items/mer-fairy/items-sheet.png`, 3 columns × 2 rows

Equal cells, one isolated item centred in each with a wide transparent margin (≥ 40 px between items). Reference the
existing icon look: `garden-v05/masters-items/premium_pen_feast-v2.png`, `garden-v05/masters-items/edge/items-sheet-a.png`,
`garden-v05/native-items/produce_kappa.png`, `garden-v05/native-items/kappa_feed.png`. Icons end up 64×64 (drawn at 40
px in lists), so **bold, simple, instantly readable silhouettes**; no tiny detail that vanishes.

| cell | id | name | subject |
|---|---|---|---|
| 1 | `merfolk_feed` | «Quà của hồ» (made from carp + silver kelp) | a big pale scallop shell used as a dish holding **two small silver carp** and a bundle of **silvery-green kelp** tied with a reed |
| 2 | `fairy_feed` | «Mật hoa» (made from white daisies + strawberries) | a large **white daisy** flower used as a cup, brimming with **golden nectar**, with **one ripe strawberry** leaning against it |
| 3 | `produce_merfolk` | «Ngọc trai hồ» | an **open dark freshwater mussel shell** holding one big **lustrous pearl** (cream with a blue-pink sheen and a bright highlight) |
| 4 | `produce_fairy` | «Bụi tiên» | a small **corked glass vial of sparkling gold dust**, a little stream of gold motes spilling from its lip (touching it) |
| 5 | `premium_fairy_dew` | «Giọt sương tiên» (premium, Galleons) | one large **crystal-clear pale aqua dewdrop** cradled in a curled green leaf, a tiny gold star glint inside the drop, a thin gold filigree stem — precious-looking, clearly different from the vial |
| 6 | `premium_singing_shell` | «Vỏ sò hát» (premium, Galleons) | a **pink-pearl spiral conch shell** with a gold rim at its mouth and three small curved pale-gold **sound arcs** coming out of the mouth (touching it) — clearly a shell that sings |

## D. Skill icons — one sheet `garden-v05/masters-items/mer-fairy/skills-sheet.png`, 2 columns × 2 rows

Match `garden-v05/masters-items/skills-s2-v2/skills-sheet-1.png` (same framing, size and finish as those skill icons).

| cell | skill | subject |
|---|---|---|
| 1 | «Khúc hát dưới hồ» (the mermaid's song: every carp lot and water crop ripens) | a pink conch on a pond ripple with pale-gold sound arcs rising over a small carp leaping |
| 2 | «Vua của hồ» (always on: pond creatures always happy) | a small **coral-and-pearl crown** resting on a lily pad over pond ripples |
| 3 | «Bụi tiên» (the fairy's dust: the whole garden ripens now) | a swirl of **gold fairy dust** falling on a sprouting seedling that bursts into a ripe plant |
| 4 | «Đèn tiên» (always on at night: creatures keep their mood, no pests) | a **small glowing fairy light** (a bright gold orb with tiny wings) under a **crescent moon**, drawn with solid pixel rings, no soft glow |

## Delivery

- Record every image prompt in `docs/codex-briefs/mer-fairy-art/prompts-scenery.json` (create it as `{"items": []}`; one
  entry per master: `id`, `master`, `prompt`, `generatedFile`, `referenceFiles`).
- Masters (6 files): `merfolk-rock.png`, `kelp-garden.png`, `keepsake_merfolk.png`, `keepsake_fairy.png`,
  `mer-fairy/items-sheet.png`, `mer-fairy/skills-sheet.png` at the paths above. You may place generated art onto the
  canvas with a small script in `docs/codex-briefs/mer-fairy-art/` (crop/place, nearest-neighbour only, no painting, no
  quantising).
- Do not write native frames, previews or any `.mjs` / `.json` outside `docs/codex-briefs/mer-fairy-art/`, and do not run
  any builder or importer. Rejected candidates stay under `docs/codex-briefs/mer-fairy-art/`.
- Hard rules: no git commit/push/deploy; do not edit existing files; do not touch HPVNN or `functions/`. If image
  generation refuses a subject, stop that item, list it with the refusal text, and do not rename or describe around it.
  If image generation or usage is unavailable, stop and say so: never fake art with code.
- Report in `docs/codex-briefs/mer-fairy-02-report.md`: a table of id, master path, size, candidate kept and why, your
  verdict (good / redo), plus anything refused.
