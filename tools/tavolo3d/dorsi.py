# I dorsi delle carte: disegni nostri (rosoni tracciati a compasso, reticoli, un sole, una corona), stampati a due colori sul cartoncino.
# python3 tools/tavolo3d/dorsi.py [italiano circolo firenze regno ultima]
from comune import *
from PIL import ImageDraw, ImageFont, ImageFilter
W, H, S = 300, 420, 4
def nuovo(c): im = Image.new('RGB', (W * S, H * S), c); return im, ImageDraw.Draw(im)
def curva(d, p, c, w): d.line([(x * S, y * S) for x, y in p], fill=c, width=max(1, int(w * S)), joint='curve')
def rett(d, m, r, c, w): d.rounded_rectangle([m * S, m * S, (W - m) * S, (H - m) * S], r * S, outline=c, width=int(w * S))
def spiro(d, cx, cy, R, a, n, c, w, giri=1, sy=1, fase=0):
    """rosone: raggio che oscilla n volte ogni `giri` giri"""
    t = np.linspace(0, 2 * math.pi * giri, 1500); r = R * (1 - a / 2 + a / 2 * np.cos(n * t / giri + fase)); curva(d, list(zip(cx + r * np.cos(t), cy + sy * r * np.sin(t))), c, w)
def disco(d, x, y, r, c, sy=1): d.ellipse([(x - r) * S, (y - r * sy) * S, (x + r) * S, (y + r * sy) * S], fill=c)
def anello(d, x, y, r, c, w, sy=1): d.ellipse([(x - r) * S, (y - r * sy) * S, (x + r) * S, (y + r * sy) * S], outline=c, width=int(w * S))
def raggi(d, x, y, r0, r1, n, c, b=.5, alt=1):
    for k in range(n):
        a = 2 * math.pi * k / n; q = r1 if k % 2 == 0 else r0 + (r1 - r0) * alt; e = math.pi / n * b * 2
        d.polygon([((x + r0 * math.cos(a - e)) * S, (y + r0 * math.sin(a - e)) * S), ((x + q * math.cos(a)) * S, (y + q * math.sin(a)) * S), ((x + r0 * math.cos(a + e)) * S, (y + r0 * math.sin(a + e)) * S)], fill=c)
def carta(d_interno, avorio='#f6ecd6'):
    """cartoncino avorio col margine, il disegno nel riquadro tondo, un velo di carta"""
    im, _ = nuovo(avorio); m = Image.new('L', im.size, 0); ImageDraw.Draw(m).rounded_rectangle([13 * S, 13 * S, (W - 13) * S, (H - 13) * S], 11 * S, fill=255); im.paste(d_interno, (0, 0), m)
    a = np.asarray(im.resize((W, H), Image.LANCZOS), float) / 255; g = rumore(H, W, 140, 100, 3, 2) - .5; y, x = np.mgrid[0:H, 0:W]
    a = a * (1 + .05 * g[..., None]) * (1.05 - .1 * ((x / W) * .4 + (y / H) * .6))[..., None]; return Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8'))

if vuole('italiano'):      # reticolo di soli su rosso, medaglione col sole a volto chiuso
    R, O = '#9c1f24', '#f3d9a2'; im, d = nuovo(R)
    for i in range(-1, 12):
        for j in range(-1, 17):
            x, y = i * 27 + 1.5, j * 26.4 + 0; 
            if (i + j) % 2 == 0: raggi(d, x, y, 3.2, 9.5, 8, O, .5, .6); disco(d, x, y, 2.6, O)
            else: disco(d, x, y, 1.8, O)
    for k in range(-20, 30):
        curva(d, [(k * 54 - 12, 0), (k * 54 - 12 + 430, 420)], '#c8605a', .7); curva(d, [(k * 54 - 15, 420), (k * 54 - 15 + 430, 0)], '#c8605a', .7)
    disco(d, 150, 210, 88, R); anello(d, 150, 210, 88, O, 3.4); anello(d, 150, 210, 81, O, 1.2)
    for k in range(36): a = k * math.pi / 18; disco(d, 150 + 74 * math.cos(a), 210 + 74 * math.sin(a), 2.1, O)
    raggi(d, 150, 210, 36, 66, 16, O, .5, .62); disco(d, 150, 210, 34, R); disco(d, 150, 210, 31, O)
    for s in (-1, 1): d.arc([(150 + s * 12 - 7) * S, 199 * S, (150 + s * 12 + 7) * S, 211 * S], 20, 160, fill=R, width=int(2.4 * S))
    d.arc([138 * S, 206 * S, 162 * S, 228 * S], 25, 155, fill=R, width=int(2.6 * S)); curva(d, [(150, 206), (147, 216), (151, 217)], R, 2)
    rett(d, 20, 7, O, 2.4); rett(d, 26, 5, O, 1); salva(carta(im), 'dorso-italiano', 80)
def rosoni(nome, F, L1, L2, var):
    im, d = nuovo(F)
    # fondo a onde incrociate
    for k in range(-6, 46):
        for sg in (1, -1): curva(d, [(x, k * 11 + sg * 7 * math.sin(x / 300 * 2 * math.pi * 5)) for x in range(0, 301, 3)], L2, .8)
    for cx, cy, R in ((150, 118, 74), (150, 302, 74)):
        disco(d, cx, cy, R + 8, F); anello(d, cx, cy, R + 7, L1, 2.2)
        for f in range(var[0]): spiro(d, cx, cy, R, .55, var[1], L1, .9, var[2], 1, f * 2 * math.pi / var[0])
        spiro(d, cx, cy, R * .5, .5, 12, L1, 1.1); disco(d, cx, cy, 9, L1); disco(d, cx, cy, 5.5, F)
    for x, y in ((34, 34), (266, 34), (34, 386), (266, 386), (40, 210), (260, 210)):
        disco(d, x, y, 23, F); anello(d, x, y, 22, L1, 1.5); [spiro(d, x, y, 19, .7, 8, L1, .8, 1, 1, f) for f in (0, math.pi)]; disco(d, x, y, 3, L1)
    disco(d, 150, 210, 25, F); anello(d, 150, 210, 25, L1, 2); raggi(d, 150, 210, 7, 21, 8, L1, .5, .6); disco(d, 150, 210, 4, F); return im, d
if vuole('circolo'):
    im, d = rosoni('circolo', '#173f7c', '#eef2f8', '#5b83bd', (4, 11, 3)); rett(d, 17, 8, '#eef2f8', 2.6); salva(carta(im), 'dorso-circolo', 80)
if vuole('firenze'):
    im, d = rosoni('firenze', '#12503c', '#f2dfae', '#4a8a6c', (3, 16, 5)); rett(d, 17, 8, '#f2dfae', 2.6); rett(d, 22, 6, '#f2dfae', 1); salva(carta(im), 'dorso-firenze', 80)
if vuole('regno'):         # losanghe da araldica, scudo con la corona spezzata
    V, V2, O = '#3a2058', '#4d2f70', '#e7c878'; im, d = nuovo(V)
    for i in range(-1, 9):
        for j in range(-1, 13):
            x, y = i * 40 + (20 if j % 2 else 0) + 10, j * 36; d.polygon([((x + a) * S, (y + b) * S) for a, b in ((0, -34), (19, 0), (0, 34), (-19, 0))], fill=V2 if j % 2 else '#43275f')
            for k in range(4): a = k * math.pi / 2; d.ellipse([(x + 4.6 * math.cos(a) - 3) * S, (y + 4.6 * math.sin(a) - 3) * S, (x + 4.6 * math.cos(a) + 3) * S, (y + 4.6 * math.sin(a) + 3) * S], fill='#a98bd0')
    sc = [(76, 112), (150, 100), (224, 112)] + [(224 - 74 * (1 - math.cos(t)), 112 + 100 + 108 * math.sin(t)) for t in np.linspace(0, math.pi / 2, 16)] + [(76 + 74 * (1 - math.cos(t)), 212 + 108 * math.sin(t)) for t in np.linspace(math.pi / 2, 0, 16)]
    d.polygon([(x * S, y * S) for x, y in sc], fill='#241038'); curva(d, sc + sc[:2], O, 4.5); curva(d, [(150 + (x - 150) * .9, 212 + (y - 212) * .9) for x, y in sc + sc[:2]], O, 1.2)
    # due spade incrociate dietro la corona
    for sg in (1, -1):
        def P(u, v): a = sg * .62; return ((150 + v * math.cos(a) + u * math.sin(a)) * S, (222 - u * math.cos(a) + v * math.sin(a)) * S)
        d.polygon([P(74, 0), P(66, 4.6), P(-34, 5.4), P(-34, -5.4), P(66, -4.6)], fill='#cfd3e2'); d.line([P(64, 0), P(-34, 0)], fill='#7b8098', width=int(1.6 * S)); d.polygon([P(-34, 17), P(-40, 17), P(-40, -17), P(-34, -17)], fill=O); d.polygon([P(-40, 3.6), P(-60, 3.6), P(-60, -3.6), P(-40, -3.6)], fill='#7a4a28')
        q = P(-64, 0); d.ellipse([q[0] - 5 * S, q[1] - 5 * S, q[0] + 5 * S, q[1] + 5 * S], fill=O)
    co = [(112, 238), (106, 188), (128, 208), (150, 176), (172, 208), (194, 188), (188, 238)]; d.polygon([(x * S, y * S) for x, y in co], fill=O); curva(d, co + co[:2], '#241038', 2)
    d.polygon([(x * S, y * S) for x, y in ((146, 184), (153, 200), (146, 212), (155, 238), (149, 238), (141, 212), (147, 200))], fill='#241038'); curva(d, [(112, 230), (188, 230)], '#241038', 2)
    for x, y in ((106, 186), (194, 186), (150, 174)): disco(d, x, y, 5.5, O); disco(d, x, y, 2.6, '#b3303a')
    rett(d, 19, 7, O, 3.2); rett(d, 26, 5, O, 1); salva(carta(im), 'dorso-regno', 80)
if vuole('ultima'):        # quattro nastri di colore che girano attorno alla cifra 1: grande, moderno, senza scritte
    N = '#17171d'; im, d = nuovo(N); cx, cy = 150, 210; col = ['#d8342c', '#f2b81c', '#2f9e44', '#2468c9']
    for k, c in enumerate(col):
        for g in range(3):
            t = np.linspace(0, 1, 60); a = k * math.pi / 2 + g * .23 + t * 1.9; r = 40 + 260 * t ** 1.25; b = [(cx + q * math.cos(z), cy + 1.15 * q * math.sin(z)) for q, z in zip(r, a)]; e = [(cx + q * math.cos(z + .15), cy + 1.15 * q * math.sin(z + .15)) for q, z in zip(r, a)]
            d.polygon([(x * S, y * S) for x, y in b + e[::-1]], fill=c)
    disco(d, cx, cy, 62, '#f8f4e8'); disco(d, cx, cy, 55, N)
    for k, c in enumerate(col): d.pieslice([(cx - 47) * S, (cy - 47) * S, (cx + 47) * S, (cy + 47) * S], k * 90 + 4, k * 90 + 86, fill=c)
    disco(d, cx, cy, 30, N); d.polygon([(x * S, y * S) for x, y in ((139, 197), (152, 188), (159, 188), (159, 232), (148, 232), (148, 203), (142, 207))], fill='#f8f4e8'); salva(carta(im, '#f8f4e8'), 'dorso-ultima', 80)
