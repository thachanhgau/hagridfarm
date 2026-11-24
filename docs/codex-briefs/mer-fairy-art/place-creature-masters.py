"""Crop generated cells, then place onto equal grids using nearest-neighbour only."""
import argparse
from PIL import Image

p = argparse.ArgumentParser(description=__doc__)
p.add_argument('source')
p.add_argument('destination')
p.add_argument('kind', choices=['merfolk', 'submerged', 'fairy'])
p.add_argument('--row-cuts', nargs='+', type=int)
p.add_argument('--second-row-cuts', nargs=5, type=int)
a = p.parse_args()
w, h, rows, width, height, baseline = {
    'merfolk': (1122, 1402, 5, .70, .65, .83),
    'submerged': (1774, 887, 2, .76, .60, .79),
    'fairy': (1122, 1683, 6, .55, .60, .75),
}[a.kind]
source = Image.open(a.source).convert('RGBA')
assert source.getchannel('A').getextrema()[0] == 0, 'No true transparency'
cuts = a.row_cuts or [round(r*source.height/rows) for r in range(rows+1)]
assert len(cuts) == rows+1 and cuts[0] == 0 and cuts[-1] == source.height
sprites = []
for r in range(rows):
    for c in range(4):
        columns = a.second_row_cuts if r == 1 and a.second_row_cuts else [round(k*source.width/4) for k in range(5)]
        cell = source.crop((columns[c], cuts[r], columns[c+1], cuts[r+1]))
        # Use substantial alpha to locate the crop, retaining original pixels inside.
        box = cell.getchannel('A').point(lambda v: 255 if v > 128 else 0).getbbox()
        assert box, (r,c,'Empty cell')
        sprites.append(cell.crop(box))
# One scale for adult poses preserves proportions through motion.
adults = sprites[3:20] if a.kind == 'fairy' else sprites[3:]
scale = min(min(w/4*width/s.width, h/rows*height/s.height) for s in adults)
canvas = Image.new('RGBA', (w,h))
for i, sprite in enumerate(sprites):
    r,c = divmod(i,4)
    factor = scale
    if r == 0:
        factor = scale*sprites[3].height*[.4,.6,.8,1][c]/sprite.height
    if a.kind == 'fairy' and r == 5:
        factor = min(scale, w/4*.86/sprite.width, h/rows*.86/sprite.height)
    sprite = sprite.resize((round(sprite.width*factor), round(sprite.height*factor)), Image.Resampling.NEAREST)
    x = round((c+.5)*w/4-sprite.width/2)
    y = round((r+baseline)*h/rows-sprite.height)
    if a.kind == 'fairy' and r == 5:
        y = round((r+baseline)*h/rows-sprite.height*.88)
    assert x >= round(c*w/4) and x+sprite.width <= round((c+1)*w/4)
    assert y >= round(r*h/rows) and y+sprite.height <= round((r+1)*h/rows)
    canvas.paste(sprite,(x,y))
canvas.save(a.destination)
assert Image.open(a.destination).size == (w,h)
print(a.destination, canvas.size, 'alpha', canvas.getchannel('A').getextrema())
