"""Make the white studio background transparent (flood fill from the edges; product pixels unchanged)."""
from PIL import Image, ImageDraw, ImageFilter, ImageChops
JOBS = [('as60ghbt0-aml-0','cover'), ('as60ghbt0-aml-2','inner'), ('as60ghbt0-aml-3','filter'), ('gc-g22ffqab-aeprlml-0','hero-fridge'), ('wt1410nhb-apbrqml-0','hero-washtower'), ('as55ggsy0-aml-0','hero-air')]
for n, out in JOBS:
    im = Image.open(f'public/img/{n}.jpg').convert('RGB')
    near = ImageChops.lighter(ImageChops.lighter(*ImageChops.invert(im).split()[:2]), ImageChops.invert(im).split()[2])
    mask = near.point(lambda v: 0 if v <= 5 else 255)          # 0 = near-white
    padded = Image.new('L', (im.width + 2, im.height + 2), 0); padded.paste(mask, (1, 1))
    ImageDraw.floodfill(padded, (0, 0), 128, thresh=0)
    alpha = padded.crop((1, 1, im.width + 1, im.height + 1)).point(lambda v: 0 if v == 128 else 255).filter(ImageFilter.GaussianBlur(.6))
    im.putalpha(alpha); im = im.crop(alpha.point(lambda v: 255 if v > 20 else 0).getbbox()); im.save(f'public/img/x-{out}.webp', quality=88)
    print(out, im.size)
