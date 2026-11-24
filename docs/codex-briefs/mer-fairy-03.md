# Codex brief — «Người cá + Nàng tiên», part 3: two redraws (24/11/2026)

You are Codex in the Hagrid Farm repo (worktree `hagrid-mer-fairy-art`). **You only draw masters**; Claude Code reduces
them. Same style rules as `docs/codex-briefs/mer-fairy-02.md` (read its Style section). Claude reduced brief 02's masters
to native size (64×64 icons, 160×86 kelp) and two read badly there:

1. **«Quà của hồ» icon** (was cell 1 of `garden-v05/masters-items/mer-fairy/items-sheet.png`): at 64 px it is a dark muddy
   bowl; the fish and the kelp cannot be read. Redraw as ONE icon on a transparent 1024×1024 canvas:
   `garden-v05/masters-items/mer-fairy/merfolk_feed-v2.png`. Subject: a **big pale cream-pink scallop shell, opened flat
   like a dish**, light inside, holding **two plump silver-white carp side by side** (clear fish shapes: head, eye, tail
   fin, bright silver with a blue-grey back) and a small bundle of **bright silver-green kelp ribbons** tied with a reed.
   Light, high-contrast colours, big shapes, nothing dark in the middle; it must read at 40 px. Compare with
   `garden-v05/native-items/kappa_feed.png` (bold, readable).
2. **Kelp garden** (was `garden-v05/environment/pond/masters/kelp-garden.png`): the two open mussels with pearls read as
   **two staring eyes** in a face. Redraw as `garden-v05/environment/pond/masters/kelp-garden-v2.png` (transparent
   1024×1024): the same loose isometric oval patch of long silver-green and teal ribbon kelp seen through dark water from
   above, fronds swaying with a few tips breaking the surface, 4–5 small lily pads, thin pale ripple arcs touching the
   fronds, **no mussels, no pearls, nothing round and paired that could look like eyes**; add instead a few small pale
   water-starwort flowers on the pads. No water body, no rim, no shore; one connected patch, about twice as wide as deep,
   almost flat.

Delivery: add each prompt to `docs/codex-briefs/mer-fairy-art/prompts-scenery.json` is NOT allowed (do not edit existing
files) — write `docs/codex-briefs/mer-fairy-art/prompts-03.json` (`{"items":[...]}`, fields `id`, `master`, `prompt`,
`generatedFile`, `referenceFiles`). Two candidates each, keep the better one; rejected ones stay in
`docs/codex-briefs/mer-fairy-art/`. Hard rules as brief 02 (no commit/push/deploy, no builders, no edits of existing
files, stop and report on refusal or usage limit, never fake art with code). Report in
`docs/codex-briefs/mer-fairy-03-report.md`.
