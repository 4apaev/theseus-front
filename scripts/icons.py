# the icons and sprites for the client: webp from the big png in ../assets.
# writes only a file that is missing or older than its source.
from pathlib import Path
from PIL import Image, ImageChops

root = Path(__file__).resolve().parent.parent
art  = root.parent / 'assets'

# the source, the folder in public/art, the size, a plain backdrop to cut out; an icon keeps its set's folder
SETS = [
    ('icons/toy/*/*.png', 'toy/icons', 256, False),
    ('concepts/toy/sprites/*.png', 'toy/sprites', 512, False),
    ('concepts/toy/sky-reset/*.webp', 'toy/sky', 512, True),
]

# the backdrop goes clear: the colour of the corner, and a soft edge round what is not it
def cut(im):
    rgb = im.convert('RGB')
    near = ImageChops.difference(rgb, Image.new('RGB', rgb.size, rgb.getpixel((0, 0)))).convert('L')
    rgb.putalpha(near.point(lambda v: 0 if v < 12 else 255 if v > 40 else (v - 12) * 255 // 28))
    return rgb


for pattern, to, px, plain in SETS:
    for src in sorted(art.glob(pattern)):
        out = root / 'public' / 'art' / to / (src.parent.name if to.endswith('icons') else '') / f'{ src.stem }.webp'
        if out.exists() and out.stat().st_mtime >= src.stat().st_mtime:
            continue
        out.parent.mkdir(parents=True, exist_ok=True)
        im = cut(Image.open(src)) if plain else Image.open(src)
        im.thumbnail((px, px), Image.LANCZOS)
        im.save(out, 'webp', quality=85)
        print(f'icon { out.relative_to(root) }')
