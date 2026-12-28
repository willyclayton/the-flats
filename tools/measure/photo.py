"""A photograph's lens, and the photograph beside the render.
  photo.py lens <photo>...                 the upright field of view from the EXIF: hold a camera fit near it; the camera and its clock (warns of one never set)
  photo.py beside <photo> <render> <out>   the two side by side at the render's size, and under them the two laid over each other
The render comes from shared/render/tools/shoot.cjs, given the solved camera's .json."""
import sys, math
from PIL import Image
if len(sys.argv) < 3: sys.exit(__doc__)
if sys.argv[1] == 'lens':
    for f in sys.argv[2:]:
        im = Image.open(f); w, h = im.size; e = im.getexif(); x = e.get_ifd(0x8769)
        real, small = x.get(37386), x.get(41989); print(f, f'{w}x{h}', e.get(271), e.get(272), x.get(36867), 'mm', real, '35 mm equivalent', small)
        if ':01:01 ' in str(x.get(36867)): print('   1 January: a clock that was never set? Date it by what stands in it and by the year the camera came out')
        if small:   # (makers mean the diagonal, 43.27 mm, or the long side, 36 mm: the two answers bound it)
            d = math.hypot(w, h); a = 2 * math.degrees(math.atan(43.27 * h / d / 2 / small)); b = 2 * math.degrees(math.atan(36 * h / max(w, h) / 2 / small))
            print(f'   upright field of view {a:.1f} (by the diagonal) or {b:.1f} (by the long side) degrees')
else:
    p, r = (Image.open(f).convert('RGB') for f in sys.argv[2:4]); p = p.resize(r.size, 1); w, h = r.size
    out = Image.new('RGB', (2 * w, 2 * h)); out.paste(p, (0, 0)); out.paste(r, (w, 0)); out.paste(Image.blend(p, r, 0.5), (w // 2, h)); out.save(sys.argv[4])
