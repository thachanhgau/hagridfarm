# Kệ kỷ vật — art brief (Hagrid garden, mở rộng 2 D, V26.31)

Make ONE master image with your built-in image generation tool, save it, write provenance. Touch NO other file.

- Style reference (input image, style only): `garden-v05/decor-assets/hd/fb4913ae6d9cbe79a66546e9-atlas.webp`
  (the Kneazle atlas: soft painted pixel art, warm upper-left light, thin selective dark subject-colour edges,
  never pure black or white outlines). No cats.
- Shape and camera reference (input image, camera and orientation only): `garden-v05/decor-assets/native/flow-hw_monster_bookcase.png`
  (a 2×1 garden bookcase: its front face looks to the lower LEFT, its long side runs up to the right).
- Output: `garden-v05/masters-items/keepsake-shelf/keepsake-shelf.png` (PNG with real alpha, about 1024×1024) and
  `garden-v05/masters-items/keepsake-shelf/provenance.json` shaped like `garden-v05/masters-items/night-pond/provenance.json`
  (pipeline, records: [{id: "keepsake-shelf", master, generator, prompt, reference, sha256}], plus any revision prompts).

Image prompt (use as is, refine only if the result breaks a rule):

Use case: stylized-concept. One production game sprite of a single object on a genuinely transparent background
(alpha 0), no text, no grid, no glow, no background wash, no floor, no cast shadow beyond a thin contact shadow.
Input image 1 is a STYLE REFERENCE ONLY: match the Kneazle atlas soft painted pixel art, warm upper-left light,
thin selective dark subject-colour edges, never pure black or white outlines.
Input image 2 is a CAMERA REFERENCE ONLY: the same slight isometric 2:1 camera and the same orientation as that
bookcase (front face toward the lower left, long side rising to the right), but this object is LOWER and WIDER.
Subject: Hagrid's rustic «keepsake shelf» for his garden: a low, wide, sturdy wooden display shelf hand-made from
rough oak planks with visible grain, iron nail heads and small iron corner brackets, a slightly crooked plank top
with a tiny carved pumpkin and a sprig of ivy on the top-left corner. The front face has EXACTLY SIX EMPTY open
cubbies: 3 columns by 2 rows, all the same size, each cubby open, empty, dark warm-brown inside with a little shelf
lip, clearly separated by thick plank dividers. The cubbies MUST be EMPTY (no objects inside), because the game
places items in them. Short stubby legs. Overall the object is about 1.5 times as wide as it is tall.
The whole object fits inside the image with generous transparent margins (at least 10% on every side), centered.
Soft richly painted pixel-art detail, not smooth vector, no thick outline.
