# Codex brief: «Ai vặn cổ gà của bác Hagrid?» (Hagrid garden game story)

You only draw master sheets with your built-in image generation tool. Claude cuts and shrinks them itself.
Work only inside this folder. Style references (look at them first, style only):
`ref/keepsakes.png` (small painted items) and `ref/norbert.png` (the garden companion sprite).

## Rules for every sheet
- Each sheet is one 1536 × 1024 PNG, a 3 × 2 grid of 512 × 512 cells, one subject per cell, centred, filling about 70 % of
  the cell, at least 48 px empty margin to the cell edge. Order: row 1 left to right, then row 2.
- Background: one flat solid pure magenta `#FF00FF` over the whole sheet, no gradient, haze, glow, floor or cast shadow on it.
  No magenta or hot pink inside the subjects. Crisp edges against the magenta.
- Soft richly painted pixel art like `ref/keepsakes.png`: warm light from the upper left, chunky readable forms, thin dark
  subject-colour edges, never pure black or white outlines. It must stay readable at 56 × 56 px.
- No text, letters or numbers anywhere. Book version of Harry Potter, never film likeness. Nothing gory: no blood, no wounds.

## Sheet `out/rooster.png` — one character, six poses (same bird, same size, feet on the same line y = 470 of each cell)
A young proud farmyard rooster: warm russet-orange body, deep green-black curved tail feathers, golden neck hackles, red comb
and wattles, yellow legs. Cute, a little cocky. Three-quarter view toward the lower left. About 60 % of the cell height.
1 `idle` standing, looking at the viewer. 2 `walk-1` left foot forward. 3 `walk-2` right foot forward.
4 `peck` head down pecking the ground. 5 `crow` chest out, neck stretched up, beak wide open, crowing. 6 `sleep` sitting, head tucked, eyes shut.

## Sheet `out/clues-a.png`
1 a small tuft of glossy green-black and russet rooster tail feathers, tied by nothing, lying together.
2 a small wooden henhouse door with an iron latch neatly closed.
3 a patch of brown garden soil with three clear fox paw prints crossing it.
4 a plump calm brown hen sitting on a straw nest with two eggs.
5 a patch of white snow with one tiny child's shoe print pressed in it.
6 a small child seen from behind, a dark silhouette in a school robe walking in a night-blue snowy patch (no face).

## Sheet `out/clues-b.png`
1 one fancy lilac leather shoe with a long pointed curled toe and gold embroidery.
2 a very small black school robe folded, with a few russet rooster feathers stuck on it.
3 an empty wooden perch with a single russet feather hanging from it, early sun behind the wood only.
4 a line of six small black spiders walking in single file over a fallen leaf.
5 an old bent iron water pipe with a dripping mouth, faint green shine inside the pipe.
6 a red hair ribbon and a small worn second-hand school book lying together.

## Sheet `out/clues-c.png`
1 the lower half of an old wooden cabin door with long dog scratch marks and a big dog bowl in front.
2 one clay plant pot with two baby mandrakes (leafy tufts, wrinkly root faces, sleepy and cute) squeezed together in it.
3 a wooden magic wand with a small warm light at its tip and two tiny spiders running from it.
4 an old iron storm lantern hanging from a wooden bracket, lit warm yellow (light stays inside the glass).
5 a wooden crate of harvested mandrakes (leafy tops) with a pair of fluffy earmuffs on top.
6 a small old black diary lying shut with one big round puncture hole through its cover, dark ink around the hole.

## Sheet `out/clues-d.png`
1 a pair of huge muddy brown boots on a doorstep plank with a mole-skin coat sleeve over them.
2 a thick worn garden logbook with a leather cover, a pencil stub tied to it, a pressed leaf sticking out.
3 a brown cardboard box, open on top, a young rooster's head with a small red comb peeking out.
4 a small detective notebook in brown leather with a rooster feather as its bookmark.
5 a wooden henhouse (small, pitched roof, open door, empty inside).
6 a steaming brown clay mug of tea on a folded checked dog blanket.

Generate one sheet at a time, look at it, and redo a sheet once if a cell breaks a rule (wrong order, overlapping cells, a
background that is not flat magenta). Save exactly the five files above in `out/`. If image generation is unavailable, stop
and say so: never draw the art with code. At the end write `out/report.md`: one line a sheet.
