# Pictures side by side, for the eye: sheet.py out.jpg <width of each> a.png,photograph.jpg b.png,photograph2.jpg ...   (a comma: the next column; a space: the next row)
import sys
from PIL import Image
out, w = sys.argv[1], int(sys.argv[2])
rows = [[Image.open(x).convert('RGB') for x in p.split(',')] for p in sys.argv[3:]]
rows = [[i.resize((w, int(i.height * w / i.width))) for i in p] for p in rows]
S, y = Image.new('RGB', (w * max(map(len, rows)), sum(max(i.height for i in p) for p in rows))), 0
for p in rows:
    for k, i in enumerate(p): S.paste(i, (k * w, y))
    y += max(i.height for i in p)
S.save(out)
