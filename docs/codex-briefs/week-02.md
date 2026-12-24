# Codex brief — redraw one cell of the `tet` sheet: the rice-cake cauldron (24/12/2026)

Same rules as `docs/codex-briefs/week-01.md` (read it first): camera, style, palette, flat #FF00FF background, no text.
You only draw with your image tool; edit no code, manifest or other sheet.

- First reference: the exact geometry stencil `docs/codex-briefs/week-02-lock-cauldron.png` (1024 × 1024, one object: this is the
  stencil of the top-right cell of `tet`, twice as large). Second reference: `docs/codex-briefs/week-02-before.png`, the drawing
  to correct, at the same scale and place. Keep its cauldron, stones, fire, leaf-wrapped cakes and palette.
- **The log stack was wrong.** Its lower right edge ran at slope 0.61 and stood too far right. Re-skin the solid grey block on
  the stencil: the stack fills that block exactly, its lower front-right edge is one clean straight line on slope −0.500 along
  the stencil's edge, its vertical corners coincide with the block's. Logs lie parallel to that edge, sawn ends on the short
  left face, one rope round the stack.
- **No steam, no smoke.** Anything see-through picks up the magenta. The fire is opaque.

Save one PNG, 1024 × 1024: `garden-v05/masters-items/week/week-tet-cauldron.png`. Compare it with the stencil; if the log block's
base edge drifts by more than 6 px, draw again, at most twice. Then write one line and stop.
