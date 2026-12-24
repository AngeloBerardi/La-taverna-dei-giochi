"""Dallo scatto grezzo alle immagini del gioco: la città si schiarisce verso la carta (linee e numeri restano davanti), le luci diventano un velo da sommare di notte.
  python3 tools/londra3d/finitura.py v assets/londra [qualità]"""
import json, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
FO, OUT = sys.argv[1:3]; QU = int(sys.argv[3]) if len(sys.argv) > 3 else 74
B = {'v': (86, 72), 'o': (84, 48)}[FO]
im = Image.open(f'/tmp/citta-{FO}.png').convert('RGB'); a = np.asarray(im).astype(np.float32) / 255
g = a.mean(2, keepdims=True); a = g + (a - g) * .86; carta = np.array([.965, .925, .835], np.float32); a = a * .76 + carta * .24; a = .5 + (a - .5) * .97 + .025
Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(f'{OUT}/citta-{FO}.webp', quality=QU, method=6)
w, h = im.size; n = Image.open(f'/tmp/notte-{FO}.png').convert('RGB').resize((w // 3, h // 3), Image.LANCZOS); k = json.load(open(f'/tmp/camini-{FO}.json')); PX = w / ({'v': 513.14, 'o': 892.31}[FO] + 2 * B[0])
l = Image.new('RGB', n.size); d = ImageDraw.Draw(l)
for x, y in json.load(open(f'/tmp/lampioni-{FO}.json')):
    x, y = (x + B[0]) * PX / 3, (y + B[1]) * PX / 3; r = 1.5 * PX / 3; d.ellipse((x - r, y - r, x + r, y + r), fill=(255, 190, 96))
f = lambda i: np.asarray(i).astype(np.float32); s = PX / 3
fin = np.maximum(f(n), f(l)) + f(l.filter(ImageFilter.GaussianBlur(5 * s))) * 5 + f(l.filter(ImageFilter.GaussianBlur(14 * s))) * 7 + f(n.filter(ImageFilter.GaussianBlur(2.5 * s))) * 1.1
Image.fromarray(np.clip(fin, 0, 255).astype(np.uint8)).save(f'{OUT}/luci-{FO}.webp', quality=55, method=6)
