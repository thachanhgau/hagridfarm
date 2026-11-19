# Night pond visitors — art brief (Hagrid garden, mở rộng 2 C, V26.30)

Make ONE master image with your built-in image generation tool, save it, write provenance. Touch NO other file.

- Style reference (input image, style only): `garden-v05/decor-assets/hd/fb4913ae6d9cbe79a66546e9-atlas.webp`
  (the Kneazle atlas: soft painted pixel art, warm upper-left light, thin selective dark subject-colour edges,
  never pure black or white outlines). No cats.
- Output: `garden-v05/masters-items/night-pond/night-pond-sheet.png` (PNG with real alpha) and
  `garden-v05/masters-items/night-pond/provenance.json` shaped like `garden-v05/masters-items/pumpkin/provenance.json`
  (pipeline, records: [{id: "night-pond", master, generator, prompt, reference, sha256}], plus any revision prompts).

Image prompt (use as is, refine only if the result breaks a rule):

Use case: stylized-concept. Production game sprite sheet, exactly 3 columns by 2 rows, six equally sized cells on a
genuinely transparent background (alpha 0), clear transparent gutters, no text, no grid, no glow, no background wash.
The input image is a STYLE REFERENCE ONLY: match the Kneazle atlas soft painted pixel art, warm upper-left light
(here cool moonlight from upper left), thin selective dark subject-colour edges, never pure black or white outlines.
Slight isometric 2:1 camera, the same scale in every cell. Night scene colours (deep teal water, moonlit highlights)
but NO background: each subject is an isolated cutout.
Reading order:
top-left: the GIANT SQUID of the Hogwarts lake, only two long purple-grey tentacles with pale suckers RISING out of a
small patch of dark water, curling upward, a ring of water splash at their base; the water patch is a small flat
ellipse (2:1), 70% of cell width.
top-middle: the same squid, tentacles SINKING back, only the curled tips above the same water ellipse, ripples.
top-right: a NIGHT RIPPLE only: three concentric thin silver-teal moonlit rings on a small flat 2:1 water ellipse,
70% of cell width, no creature.
bottom-left: a MERPERSON of the Hogwarts lake (grey-green skin, long dark green hair, yellowish eyes, silver-green
fish tail, holding a small spear), SITTING on a mossy flat rock, tail curled down into a small water ellipse, calm,
facing three-quarters left.
bottom-middle: the same merperson on the same rock, SINGING: head raised to the moon, mouth open, one hand on chest,
three tiny silver music notes floating up.
bottom-right: the same merperson only from the waist up rising from the water ellipse, looking up (a second pose).
All subjects fully inside their cells with generous transparent margins; the water ellipse bottom at 82% of cell
height in every cell (the same ground line). Soft richly painted pixel-art detail, not smooth vector, no thick outline,
no cast shadow outside the water. The merpeople are wild and a little eerie, like the books, not cute mermaids.
