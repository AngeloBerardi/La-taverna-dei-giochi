"""La scena: cortile, taverna (muri e tetto si aprono), interno. Unità: il pupazzo è alto circa 3,4."""
from forme import *
import forme
pi = math.pi
LEGNO, SCURO, CHIARO, PIETRA, INTON, TEGOLA, FERRO, ORO = 0x8a5228, 0x4a2814, 0xb87a40, 0x8d8a94, 0xe6c88e, 0xb4452c, 0x34343e, 0xe8b03a
LUCI = []     # (x,y,z,potenza,raggio,'d'entro|'f'uori)
ALONI = []    # (x,y,z,dimensione,'d'|'f')
def g(n, k): gruppo[0] = n; codice[0] = k
def lume(x, y, z, p, r=.25, dove='f', alone=2.4): LUCI.append((x, y, z, p, r, dove)); alone and ALONI.append((x, y, z, alone, dove))
W, D, H = 28, 22, 9.5
PORTA = 7.0
P = (21.5, 14.5)                                   # la piazzola
VIE = [((21.5, 14.5), (15, 7)), ((21.5, 14.5), (29, 8.5)), ((22, 13), (22.5, 0)), ((21, 15), (8.5, 20.5)), ((8.5, 20.5), (-14, 21)), ((21.5, 15), (17, 24)), ((21.5, 15), (31, 17.5)), ((21.5, 15), (34, 34)), ((17, 24), (8, 38))]
STAGNO = (-3.5, 26.5, 5.2)
def dseg(x, z, a, b):
    dx, dz = b[0] - a[0], b[1] - a[1]; t = max(0, min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return math.hypot(x - a[0] - dx * t, z - a[1] - dz * t)
def dvia(x, z): return min([dseg(x, z, *v) for v in VIE] + [math.hypot(x - P[0], z - P[1]) - 2.6])
def rum(x, z): return math.sin(x * .7 + 1.3) * math.cos(z * .6) * .5 + math.sin(x * 1.9 - z * 1.3) * .3 + math.sin(x * .23 + z * .31) * .6
def dentro(x, z, m=0): return abs(x) < W / 2 + m and abs(z) < D / 2 + m
def quota(x, z):
    r = math.hypot(x - 6, z - 6); y = .10 * rum(x, z) - .1
    if r > 30: y += (r - 30) ** 1.4 * .035 * (1 + .5 * rum(x * .3, z * .3))
    if dvia(x, z) < 1.4 or dentro(x, z, 1): y = -.06
    d = math.hypot(x - STAGNO[0], z - STAGNO[1]) / STAGNO[2]
    if d < 1.15: y = -.06 - .9 * max(0, 1.1 - d)
    return y
def cterra(x, z):
    n = .5 + .5 * rum(x * 1.1, z * 1.1); c = hexc(0x6a9a4e) * (1 - n) + hexc(0x9ab862) * n
    d = dvia(x, z); t = max(0, min(1, (1.9 - d) / 1.0)); c = c * (1 - t) + hexc(0xa9834f) * t
    s = math.hypot(x - STAGNO[0], z - STAGNO[1]) / STAGNO[2]
    if s < 1.22: c = hexc(0xcdb177) * (1 if s > .8 else .75)
    return c * (1 + rnd.uniform(-.04, .04))

def cortile():
    g('terra', EST)
    piano(-47, 67, -47, 67, .64, quota, cterra, lambda x, z: math.hypot(x - 10, z - 10) < 57 and not dentro(x, z, -.6))
    g('cortile', EST)
    # selciato: ciottoli bombati sulla piazzola e lungo le vie vicine
    def ciottolo(x, z, r):
        n = rnd.choice([6, 7, 7]); giro([(r, -.05), (r * .96, .05), (r * .74, .105), (0, .12)], n, x, 0, z, rnd.choice([0xb3a48e, 0x9c9088, 0xc4b59a, 0x8d8790, 0xa89880]), ry=rnd.random() * 6, a=.07, liscio=True, k=(1, 1, rnd.uniform(.75, 1)))
    posti = []
    for _ in range(9000):
        x, z = rnd.uniform(5, 33), rnd.uniform(-1, 27); d = dvia(x, z)
        if d > .95 or dentro(x, z, .8) or (d > .3 and rnd.random() < .4): continue
        r = rnd.uniform(.26, .44)
        if all((x - a) ** 2 + (z - b) ** 2 > (r + c) ** 2 * .82 for a, b, c in posti): posti.append((x, z, r)); ciottolo(x, z, r)
    # erba, fiori, funghi, sassi
    occupato = [(29.6, 7.2, 3.2), (24, -3, 4.2), (32, 11, 4.4), (28, 2.5, 3.2), (16.9, 11.8, 1.6), (6.5, 21, 3.6), (16, 25, 2.4), (12.6, 23, 1.6), (13.8, 18, 2.6), (32, 18.5, 2.2), (25.2, 19.8, 1.6), (11, 15.2, 1.6), (-3.5, 26.5, 6.2)]
    def libero(x, z, m=0): return dvia(x, z) > 1.35 + m and not dentro(x, z, .9 + m) and all(math.hypot(x - a, z - b) > c + m for a, b, c in occupato)
    for i in range(1500):
        x, z = rnd.uniform(-22, 42), rnd.uniform(-14, 40)
        if not libero(x, z) or math.hypot(x - 6, z - 6) > 40: continue
        y = quota(x, z)
        for q in range(3):
            a = rnd.random() * 6.28; h = rnd.uniform(.28, .62); dx, dz = math.cos(a), math.sin(a); s = .07; b = hexc(rnd.choice([0x6fa04e, 0x9cba5e, 0x5c9050])); px, pz = x + dx * .1, z + dz * .1
            metti([(px - dz * s, y, pz + dx * s), (px + dz * s, y, pz - dx * s), (px + dx * h * .45, y + h, pz + dz * h * .45)], [(0, 1, 2) if np.cross(np.array([2 * dz * s, 0, -2 * dx * s]), np.array([dx * h * .45 + dz * s, h, dz * h * .45 - dx * s]))[1] > 0 else (0, 2, 1)], np.array([b * .75, b * .75, b * 1.15]).clip(0, 1), True, FOGLIA)
        if i % 5 == 0:
            c = rnd.choice([0xff6f91, 0xffd84d, 0xffffff, 0x9a7bff, 0xff8a3c]); asse(.03, .5, .03, x, y + .25, z, 0x4c9a3e); giro([(0, 0), (.15, .03), (.05, .07), (0, .06)], 6, x, y + .5, z, c, smerlo=-.35); palla(.05, x, y + .56, z, 0xffc83a, 0)
    def fungo(x, z, s, c=0xe03c2e):
        y = quota(x, z); giro([(.16, 0), (.11, .25), (.12, .5)], 8, x, y, z, 0xfbeed2, k=(s, s, s), liscio=True); giro([(.08, .42), (.44, .42), (.42, .56), (.28, .74), (0, .82)], 12, x, y, z, c, k=(s, s, s))
        for q in range(6): a = q * 1.05; palla(.055 * s, x + math.cos(a) * .3 * s, y + .67 * s, z + math.sin(a) * .3 * s, 0xfff7e6, 0)
    for x, z in [(18.6, 20.4), (27.5, 12.6), (10.2, 25.6), (-9, 20), (3, 32), (26.4, 3.6), (32.5, 13.6), (1, 18), (24.6, 24)]:
        fungo(x, z, rnd.uniform(1.1, 1.8), rnd.choice([0xe03c2e, 0xf08a24, 0x9a4fd0])); fungo(x + .7, z + .35, .75); fungo(x - .45, z + .6, .6)
    for _ in range(120):
        x, z = rnd.uniform(-20, 40), rnd.uniform(-12, 38)
        if libero(x, z): palla(rnd.uniform(.12, .42), x, quota(x, z) + .05, z, rnd.choice([0x9b9aa8, 0x858494, 0xaba39c]), 1, (1, .65, .9), .12, liscio=False)
    for i in range(26):
        a = i / 26 * 6.28; r = STAGNO[2] * 1.1 + rnd.uniform(-.2, .3); palla(rnd.uniform(.28, .6), STAGNO[0] + math.cos(a) * r, 0, STAGNO[1] + math.sin(a) * r, rnd.choice([0x9b9aa8, 0x7f7e90, 0xb0a698]), 1, (1.1, .7, 1), .1, liscio=False)
    # alberi: chiome tonde a grappolo e pini a strati
    def albero(x, z, s, fine=1):
        y = quota(x, z); a = rnd.random() * 6; giro([(.62, 0), (.36, .5), (.28, 1.6), (.34, 2.6)], 8, x, y, z, 0x7a4a28, k=(s, s, s)); base = rnd.choice([0x5c9a52, 0x86ac4e, 0x4a8c5c])
        for dx, dy, dz, r in [(0, 4.1, 0, 1.75), (1.15, 3.2, .3, 1.15), (-1.05, 3.4, .5, 1.2), (.1, 3.1, -1.1, 1.15), (.2, 3.0, 1.15, 1.05), (.3, 5.3, -.1, 1.05)]:
            palla(r * s, x + (dx * math.cos(a) - dz * math.sin(a)) * s, y + dy * s, z + (dx * math.sin(a) + dz * math.cos(a)) * s, base, fine, (1, .86, 1), .09, ombra=.4, cod=FOGLIA)
    def pino(x, z, s):
        y = quota(x, z); cil(.3 * s, .22 * s, 1.4 * s, x, y, z, 0x6a4024, 7); c = rnd.choice([0x35785c, 0x447f58, 0x2c6a60])
        for i in range(5): r = (2.0 - i * .36) * s; h = (1.0 + i * 1.05) * s; giro([(0, .35 * s), (r, 0), (r * .45, .95 * s), (r * .16, 1.75 * s), (0, 1.8 * s)], 12, x, y + h, z, c, ry=i * .4 + s, smerlo=-.16, liscio=False)
    fatti = []
    for _ in range(6000):
        a = rnd.random() * 6.28; r = rnd.uniform(24, 47); x, z = 6 + math.cos(a) * r, 6 + math.sin(a) * r
        if len(fatti) > 125: break
        if (x + z > 47 and abs(x - z) < 34) or not libero(x, z, 1.6) or (x + z > 40 and rnd.random() < .7) or any(math.hypot(x - p, z - q) < 3.4 for p, q in fatti): continue
        fatti.append((x, z)); (pino if rnd.random() < .6 else albero)(x, z, rnd.uniform(.9, 1.75) if x + z < 30 else rnd.uniform(.7, 1.0))
    for x, z, s in [(-8, 17.5, 1.15), (1.5, 15.2, .8), (33, -8, 1.3), (39, 6, 1.25), (10.5, 32, 1.0)]: albero(x, z, s, 2)
    for _ in range(90):
        x, z = rnd.uniform(-20, 40), rnd.uniform(-12, 38)
        if libero(x, z, .4) and x + z < 52: palla(rnd.uniform(.5, .95), x, quota(x, z) + .3, z, rnd.choice([0x5c9a52, 0x86ac4e]), 1, (1.15, .8, 1), .12, ombra=.4, cod=FOGLIA)
    # staccionata
    def stacc(pts):
        for (a, b), (c, d) in zip(pts, pts[1:]):
            L = math.hypot(c - a, d - b); n = max(1, round(L / 1.5)); ry = -math.atan2(d - b, c - a)
            for i in range(n): x, z = a + (c - a) * i / n, b + (d - b) * i / n; box(.2, 1.25, .2, x, .6, z, CHIARO, .05, 2, rz=rnd.uniform(-.06, .06)); [box(L / n + .1, .16, .1, x + (c - a) / n / 2, h, z + (d - b) / n / 2, CHIARO, .03, .4, ry=ry, rz=rnd.uniform(-.03, .03)) for h in (.5, .95)]
    stacc([(33.5, 21), (30, 25), (26, 28.5), (22, 31.5)]); stacc([(5, 28), (10, 28.5), (13, 28)]); stacc([(-14.5, 14), (-17, 18), (-17, 26)])
    # lampioni con ghirlande
    pali = [(18.2, 17.8), (25.4, 16.6), (25.2, 10.9), (18.4, 9.6)]
    def lampione(x, z, h=4.0):
        giro([(.34, 0), (.3, .25), (.13, .4), (.1, h)], 8, x, 0, z, SCURO); box(.9, .1, .1, x + .35, h - .1, z, SCURO, .03); asse(.03, .3, .03, x + .7, h - .28, z, FERRO)
        giro([(.05, 0), (.24, .06), (.24, .5), (.05, .72)], 6, x + .7, h - 1.05, z, 0xffd27a, cod=FUOCO, liscio=False); cono(.36, .28, x + .7, h - .5, z, FERRO, 6); lume(x + .7, h - .8, z, 26)
    for q in pali + [(12.5, 18.6), (28.6, 14.2)]: lampione(*q)
    COL = [0xff5a4a, 0xffd23a, 0x4fd87a, 0x4ab0ff, 0xff7ad0]
    def ghirlanda(a, b, n, giu=.9):
        for i in range(n + 1): t = i / n; y = a[1] + (b[1] - a[1]) * t - math.sin(t * pi) * giu; palla(.12, a[0] + (b[0] - a[0]) * t, y - .1, a[2] + (b[2] - a[2]) * t, COL[i % 5], 1, cod=LUCINA)
    for i in range(4): a, b = pali[i], pali[(i + 1) % 4]; ghirlanda((a[0], 4, a[1]), (b[0], 4, b[1]), 14)
    # il palo delle frecce
    codice[0] = INT
    with in_(23.6, 0, 12.2, ry=.35):
        giro([(.5, 0), (.42, .25), (.18, .34), (.15, 4.9), (.2, 5.0), (0, 5.3)], 9, 0, 0, 0, SCURO)
        for i, (r, c) in enumerate([(.5, 0xd8503a), (2.7, 0x3f86c8), (-.9, 0x4a9a4a), (1.8, 0xe0a030)]):
            with in_(0, 4.4 - i * .68, 0, ry=r, rz=rnd.uniform(-.07, .07)): lastra([(-.35, -.24), (1.5, -.24), (1.95, 0), (1.5, .24), (-.35, .24)], .13, 0, 0, .2, c)
        for q in range(3): palla(.14, -.1, 5.3 + q * .02, 0, 0xffc83a, 1)
    # ---- bancarella dei giochi
    with in_(29.8, 0, 7.0, ry=-pi / 4 + .15):
        for x in (-2.3, 2.3):
            for z, h in ((-1.3, 4.6), (1.1, 3.6)): box(.2, h, .2, x, h / 2, z, SCURO)
        box(5, .2, 1.7, 0, 1.5, .7, CHIARO); box(4.8, 1.3, .15, 0, .75, 1.35, LEGNO)
        for i in range(8): asse(.5, 1.2, .06, -2.05 + i * .585, .75, 1.46, [0xc8432f, 0xf4e6c4][i % 2])
        for i in range(9):
            with in_(-2.45 + i * .612, 4.1, -.05, rx=.38): box(.62, .1, 3.3, 0, 0, 0, [0xd8432f, 0xfbeccb][i % 2], .04, .8); giro([(0, 0), (.31, 0), (.24, -.28), (0, -.4)], 8, 0, .02, 1.62, [0xd8432f, 0xfbeccb][i % 2], k=(1, 1, .25))
        box(4.6, .16, .9, 0, 2.6, -1.15, CHIARO); box(4.8, 3, .12, 0, 1.6, -1.6, LEGNO)
        for i in range(11): h = rnd.uniform(.5, 1.0); c = rnd.choice([0x2f6fc0, 0xd8432f, 0xe8b03a, 0x3f9a5a, 0x7a4fc0, 0xf08a24]); box(.32, h, .62, -2.0 + i * .4, 2.7 + h / 2, -1.12, c, .03); asse(.33, .12, .5, -2.0 + i * .4, 2.75 + h * .6, -1.11, 0xfff1cf)
        for x, z, c, w in [(-1.7, .75, 0x2f6fc0, 1.0), (-1.6, .7, 0xe8b03a, .8), (.1, .7, 0x3f9a5a, 1.1), (1.7, .8, 0x7a4fc0, .95)]: box(w, .28, w, x, 1.75 + (.28 if c == 0xe8b03a else 0), z, c, .03, ry=rnd.uniform(-.3, .3))
        for i, c in enumerate([0xd8432f, 0x2f6fc0, 0xe8b03a, 0x3f9a5a]): giro([(.13, 0), (.05, .2), (.1, .26), (0, .4)], 8, .85 + i * .02, 1.6, .2 + i * .28, c)
        box(.32, .32, .32, -.75, 1.78, 1.0, 0xffffff, .06, ry=.5); lume(0, 3.3, .2, 30)
        giro([(.05, 0), (.22, .06), (.22, .45), (.05, .62)], 6, 0, 3.0, .3, 0xffd27a, cod=FUOCO, liscio=False)
        # il dado gigante sull'insegna
        with in_(0, 5.5, -.9, ry=.6, rx=.5, rz=.2):
            box(1.25, 1.25, 1.25, 0, 0, 0, 0xfff6e2, .2, .4)
            for p in [(0, 0)]: palla(.15, p[0], p[1], .63, 0xd8322a, 1, (1, 1, .3))
            for s in (-.3, 0, .3): palla(.12, .63, s, s, 0x26222c, 1, (.3, 1, 1)); 
            for sx in (-.28, .28):
                for sz in (-.28, .28): palla(.12, sx, .63, sz, 0x26222c, 1, (1, .3, 1))
        box(.14, 1.4, .14, 0, 4.7, -.9, SCURO)
    # ---- teatrino (schermo comune)
    with in_(24.2, 0, -3.2, ry=.62):
        box(5.6, 1.1, 2.6, 0, .55, 0, LEGNO); box(5.8, .16, 2.8, 0, 1.15, 0, CHIARO)
        for x in (-2.55, 2.55): box(.55, 4.6, .6, x, 3.4, .7, 0xc8432f, .08); palla(.36, x, 5.95, .7, ORO, 2)
        lastra([(-2.9, 0), (2.9, 0), (2.5, .9), (1.2, 1.25), (0, 1.9), (-1.2, 1.25), (-2.5, .9)], .5, 0, 5.4, .7, 0xc8432f); giro([(0, 0), (.42, 0), (.42, .1), (0, .14)], 14, 0, 6.25, .95, ORO, rx=pi / 2)
        box(5, 4.2, .14, 0, 3.3, -1.1, 0x27336a); [palla(rnd.uniform(.05, .11), rnd.uniform(-2.2, 2.2), rnd.uniform(2.6, 5), -1.0, 0xffe59a, 0, cod=LUCINA) for _ in range(16)]
        for s in (-1, 1):
            for i in range(6): giro([(.24, 0), (.2, 2.2), (.23, 3.9), (0, 3.95)], 7, s * (2.3 - i * .24), 1.25, .55 - (i % 2) * .16, [0xb0283a, 0xd23a4a][i % 2], liscio=True)
        for i in range(9): giro([(.36, 0), (.3, -.4), (0, -.55)], 8, -2.2 + i * .55, 5.4, .85, 0xd23a4a, k=(1, 1, .5))
        cil(.3, .22, 1, -.7, 1.2, .1, 0x3f86c8); palla(.36, -.7, 2.5, .1, 0xf4c49a, 2); cono(.34, .6, -.7, 2.75, .1, 0xe8b03a); cil(.3, .22, 1, .75, 1.2, .1, 0x4a9a4a); palla(.36, .75, 2.5, .1, 0xf4c49a, 2); giro([(.3, 0), (.34, .3), (0, .3)], 6, .75, 2.72, .1, ORO, smerlo=-.3)
        for x in (-1.8, -.6, .6, 1.8): giro([(0, 0), (.2, 0), (.24, .22), (0, .26)], 8, x, 1.2, 1.25, 0xffd27a, cod=FUOCO); 
        lume(0, 2.3, 1.6, 34, .3); [box(1.9, .5, .55, x, .3, z, LEGNO) for x, z in ((-1.4, 3.2), (1.4, 3.3), (-1.3, 4.6))]
    # ---- bacheca delle stanze
    with in_(17.1, 0, 11.7, ry=pi / 4):
        for x in (-1.25, 1.25): box(.2, 3.4, .2, x, 1.7, 0, SCURO)
        box(2.5, 1.7, .14, 0, 2.2, 0, 0xc89a5e); 
        for s in (-1, 1): box(1.75, .12, .9, s * .74, 3.6, .05, TEGOLA, .04, rz=-s * .5)
        for i in range(8): asse(.42, .52, .02, -.9 + (i % 4) * .6 + rnd.uniform(-.06, .06), 1.85 + (i // 4) * .72, .09, rnd.choice([0xfff6dc, 0xffe28a, 0xf7c9c0, 0xcfe8ff]), rz=rnd.uniform(-.2, .2)); palla(.05, -.9 + (i % 4) * .6, 2.05 + (i // 4) * .72, .12, 0xd8322a, 0)
    # ---- piccionaia (sfide a distanza)
    with in_(32.4, 0, 18.7, ry=pi / 4):
        for x in (-.75, .75):
            for z in (-.75, .75): tra((x * 1.35, 0, z * 1.35), (x * .8, 3.2, z * .8), .11, SCURO)
        box(2, .16, 2, 0, 3.2, 0, CHIARO); box(1.6, 1.6, 1.6, 0, 4.05, 0, 0x5aa0c8); giro([(1.55, 0), (.8, .8), (0, 1.9)], 4, 0, 4.8, 0, TEGOLA, ry=pi / 4, liscio=False)
        for x in (-.38, .38):
            for y in (3.75, 4.4): giro([(0, 0), (.22, 0), (.22, .05), (0, .05)], 10, x, y, .8, 0x2a1a14, rx=pi / 2); box(.4, .06, .3, x, y - .27, .92, CHIARO, .02)
        for x, y, z in ((-.4, 3.68, 1.0), (.75, 3.42, .85), (.1, 6.75, 0)): palla(.2, x, y, z, 0xf4f2f8, 1, (.8, .85, 1.25)); palla(.12, x, y + .2, z + .18, 0xf4f2f8, 1); cono(.04, .12, x, y + .2, z + .28, 0xf0962a, 5, rx=pi / 2)
        box(.7, .5, .5, 0, 1.5, .95, 0xd8432f, .08); asse(.42, .05, .03, 0, 1.6, 1.21, 0x26222c); box(.12, 1.3, .12, 0, .65, .9, SCURO)
    # ---- il tavolino da solo sotto l'albero
    with in_(16, 0, 25.2):
        giro([(1.0, 0), (.82, .2), (.78, 1.0), (.95, 1.15), (.95, 1.25), (0, 1.25)], 14, 0, 0, 0, 0x9a6234); anello(.6, .03, 0, 1.27, 0, 0x6a4020, rx=pi / 2)
        for i in range(4):
            for j in range(4): asse(.3, .04, .3, -.45 + i * .3, 1.28, -.45 + j * .3, [0xfbeccb, 0x7a3f22][(i + j) % 2], a=.02)
        for i, j, c in ((0, 0, 0xfff6e2), (2, 1, 0x3a2430), (3, 3, 0xfff6e2), (1, 3, 0x3a2430)): giro([(.1, 0), (.04, .2), (.08, .28), (0, .38)], 8, -.45 + i * .3, 1.3, -.45 + j * .3, c)
        for a in (.4, 2.6): giro([(.42, 0), (.38, .6), (.46, .7), (0, .74)], 10, math.cos(a) * 1.8, 0, math.sin(a) * 1.8, LEGNO)
    # ---- falò degli amici
    with in_(6.5, 0, 21):
        for i in range(12): a = i / 12 * 6.28; palla(.34, math.cos(a) * 1.25, .1, math.sin(a) * 1.25, rnd.choice([0x8d8a94, 0x77748a]), 1, (1, .8, 1), .1, liscio=False)
        for i in range(5): a = i * 1.256; tra((math.cos(a) * .8, .1, math.sin(a) * .8), (0, 1.15, 0), .13, 0x5a3318)
        for a, b in ((.4, 0), (2.3, 1), (4.2, 2)):
            x, z = math.cos(a) * 2.9, math.sin(a) * 2.9; t = (-math.sin(a) * 1.15, math.cos(a) * 1.15); tra((x - t[0], .42, z - t[1]), (x + t[0], .42, z + t[1]), .42, LEGNO, 10)
        lume(0, 1.2, 0, 70, .4, 'f', 0)
    codice[0] = EST
    # ---- pozzo, botti, carretto, cassette
    with in_(11, 0, 15.2):
        for h in range(4):
            for i in range(11): a = (i + h * .5) / 11 * 6.28; box(.56, .3, .34, math.sin(a) * .98, .16 + h * .29, math.cos(a) * .98, rnd.choice([PIETRA, 0xa49c96, 0x7f7c8e]), .06, 1, ry=a)
        for s in (-1, 1): box(.16, 2.4, .16, s * .95, 2.2, 0, SCURO); 
        for s in (-1, 1): box(1.5, .12, 2.1, s * .62, 3.55, 0, TEGOLA, .04, rz=-s * .6)
        tra((-.95, 2.7, 0), (.95, 2.7, 0), .1, LEGNO); giro([(.2, 0), (.26, .4), (.2, .4), (.18, .05), (0, .05)], 10, 0, 1.55, 0, LEGNO); asse(.03, .75, .03, 0, 2.3, 0, 0xd8c090)
    def botte(x, z, s, y=0, rx=0, rz=0):
        with in_(x, y, z, rx=rx, rz=rz, k=s):
            for i in range(12): a = i / 12 * 6.28; giro([(1.0, 0), (1.3, .9), (1.36, 1.5), (1.3, 2.1), (1.0, 3.0)], 12, 0, 0, 0, [LEGNO, 0x9a6234][i % 2], ry=a, arco=6.2832 / 12) if False else None
            giro([(0, .12), (.95, .12), (1.0, 0), (1.3, .9), (1.36, 1.5), (1.3, 2.1), (1.0, 3.0), (.95, 2.88), (0, 2.88)], 14, 0, 0, 0, LEGNO); [anello(r, .07, 0, h, 0, FERRO, 18, 5, rx=pi / 2) for r, h in ((1.17, .4), (1.36, 1.15), (1.36, 1.85), (1.17, 2.6))]
    forme.botte = botte
    botte(15.6, 3.0, .5); botte(15.5, 1.6, .42); botte(4.8, 12.4, .5); botte(3.4, 12.3, .42); botte(4.1, 12.6, .38, 1.35)
    with in_(11.5, 0, 12.5): [box(1, .8, .8, x, y, 0, CHIARO, .04, ry=r) for x, y, r in ((0, .4, .1), (1.1, .4, -.2), (.5, 1.2, .25))]; [palla(.16, .3 + i * .13, 1.68, rnd.uniform(-.15, .15), rnd.choice([0xe03c2e, 0xf08a24]), 1) for i in range(5)]

def taverna_fuori():
    # ---- muri bassi, sempre in vista
    g('basso', EST)
    def pietre(x0, x1, z, lungo, h0, h1, gr=.5, salta=None):
        y = h0; r = 0
        while y < h1 - .05:
            hh = min(rnd.uniform(.5, .62), h1 - y); u = x0 - (r % 2) * .4
            while u < x1:
                w = rnd.uniform(.8, 1.3); a, b = max(u, x0), min(u + w, x1)
                if b - a > .15 and not (salta and salta(a, b, y)): (box(b - a - .04, hh - .04, gr, (a + b) / 2, y + hh / 2, z, rnd.choice([PIETRA, 0xa49c96, 0x7f7c8e, 0x9a90a0]), .09, 1.2) if lungo == 'x' else box(gr, hh - .04, b - a - .04, z, y + hh / 2, (a + b) / 2, rnd.choice([PIETRA, 0xa49c96, 0x7f7c8e, 0x9a90a0]), .09, 1.2))
                u += w
            y += hh; r += 1
    pietre(-14.3, 14.3, 11.2, 'x', -.2, 1.1); pietre(-11, 11.4, 14.2, 'z', -.2, 1.1, .5, lambda a, b, y: b > 5.45 and a < 8.55)
    box(28.8, .14, .7, 0, 1.15, 11.2, CHIARO); box(.7, .14, 16.3, 14.2, 1.15, -2.8, CHIARO); box(.7, .14, 2.4, 14.2, 1.15, 9.9, CHIARO)
    for i in range(3): box(3.6 + i * .5, .16, .7, 15.0 + i * .55, .22 - i * .1, PORTA, 0xb3a48e, .06, ry=pi / 2)
    # ---- piano terra davanti (sparisce quando si entra)
    g('muri', EST)
    fin = lambda *q: q
    def finestra(w, h, x, y, z, ry, fiori=True, tondo=False):
        with in_(x, y, z, ry=ry):
            box(w + .1, h + .1, .1, 0, 0, .06, 0xffc76a, .02, .8, cod=FUOCO)
            for s in (-1, 1): box(.22, h + .5, .3, s * (w / 2 + .08), 0, .14, SCURO); box(w + .6, .22, .32, 0, s * (h / 2 + .08), .15, SCURO)
            for i in range(1, 3): asse(.08, h, .12, -w / 2 + w * i / 3, 0, .14, SCURO)
            asse(w, .08, .12, 0, 0, .14, SCURO)
            for s in (-1, 1):
                with in_(s * (w / 2 + .2), 0, .2, ry=s * .35): box(w * .5, h + .2, .1, s * w * .27, 0, 0, 0x3f8a78, .03); [asse(w * .4, .07, .06, s * w * .27, q * h * .3, .06, 0x2f6f62) for q in (-1, 0, 1)]
            if fiori:
                box(w + .5, .4, .5, 0, -h / 2 - .42, .42, LEGNO)
                for i in range(int(w * 5)): fx = -w / 2 + i * w / (w * 5 - 1); palla(rnd.uniform(.15, .22), fx, -h / 2 - .12 + rnd.uniform(-.05, .1), .45 + rnd.uniform(-.12, .15), rnd.choice([0xff5f7f, 0xffd84d, 0x4f9a3c, 0xffffff, 0x4f9a3c, 0xb06fff]), 1)
    def facciata(L, asse_x, z, vuoti, y0, y1, passo):
        """intonaco con travi: L=(da,a) lungo il muro"""
        a, b = L; mid = (a + b) / 2; hh = y1 - y0
        pezzi = []; u = a
        for (va, vb, h) in sorted(vuoti): pezzi.append((u, va, y0, y1)); pezzi.append((va, vb, h, y1)); u = vb
        pezzi.append((u, b, y0, y1))
        for p, q, h0, h1 in pezzi:
            if q - p < .05: continue
            (box(q - p, h1 - h0, .36, (p + q) / 2, (h0 + h1) / 2, z, INTON, .02, .42, a=.02) if asse_x else box(.36, h1 - h0, q - p, z, (h0 + h1) / 2, (p + q) / 2, INTON, .02, .42, a=.02))
        n = round((b - a) / passo)
        def T(u, y, w, h, r=0): 
            if any(va - .01 < u < vb + .01 and y - h / 2 < hv - .2 for va, vb, hv in vuoti) and h > 1: return
            (box(w, h, .3, u, y, z + .16, SCURO, .06, 2, rz=r) if asse_x else box(.3, h, w, z + .16, y, u, SCURO, .06, 2, rx=r))
        for i in range(n + 1): T(a + (b - a) * i / n, (y0 + y1) / 2, .36, hh)
        T(mid, y1 - .15, b - a + .3, .42); T(mid, y0 + .2, b - a + .3, .36) if not vuoti else None
        for i in range(n):
            u0, u1 = a + (b - a) * i / n, a + (b - a) * (i + 1) / n; um = (u0 + u1) / 2
            if any(va < um < vb for va, vb, _ in vuoti): continue
            if i % 2 == (0 if asse_x else 1): L2 = math.hypot(u1 - u0, hh * .42); an = math.atan2(u1 - u0, hh * .42); [T(um, y1 - .5 - hh * .19, .22, L2 * .9, s * an * (-1 if asse_x else 1)) for s in (-1, 1)]
    forme.facciata = facciata; forme.finestra = finestra
    pietre(-14.3, 11.5, 11.2, 'x', 1.2, 2.7); pietre(-11, 9.6, 14.2, 'z', 1.2, 2.7, .5, lambda a, b, y: b > 5.3 and a < 8.7)
    facciata((-14.2, 11.8), True, 11.15, [], 2.7, H, 3.25); facciata((-11, 9.4), False, 14.15, [(5.3, 8.7, 6.2)], 2.7, H, 3.4)
    for x in (-10.9, -4.4, 2.1, 8.3): finestra(2.1, 2.4, x, 5.0, 11.35, 0); lume(x, 4.6, 13.2, 13, .6, 'f', 3.2)
    for z in (-9.3, -2.5, 1.6): finestra(1.9, 2.4, 14.35, 5.0, z, pi / 2); lume(16.2, 4.6, z, 11, .6, 'f', 3)
    # portone ad arco con tettoia, lanterne e insegna sporgente
    with in_(14.3, 0, PORTA, ry=pi / 2):
        for s in (-1, 1):
            for i in range(6): box(.62, .62, .7, s * 1.7, .4 + i * .66, .1, rnd.choice([0xb3a48e, 0xa49c96, PIETRA]), .1, 1)
        for i in range(9): a = pi * (i + .5) / 9; box(.66, .6, .72, math.cos(a) * 1.75, 4.2 + math.sin(a) * 1.75, .1, rnd.choice([0xb3a48e, 0xa49c96, PIETRA]), .1, 1, rz=a)
        lastra([(-1.45, 0), (1.45, 0), (1.45, 4.2)] + [(math.cos(pi * i / 10) * 1.45, 4.2 + math.sin(pi * i / 10) * 1.45) for i in range(1, 10)] + [(-1.45, 4.2)], .06, 0, .1, -.25, 0xffb85a, cod=FUOCO)
        for s in (-1, 1):
            box(.36, .5, 2.0, s * 2.15, 6.6, 1.0, SCURO); tra((s * 2.15, 4.9, .3), (s * 2.15, 6.4, 1.7), .13, SCURO)
            box(.12, .12, .8, s * 2.35, 4.6, .5, FERRO, .02); giro([(.05, 0), (.27, .07), (.27, .6), (.05, .85)], 6, s * 2.35, 3.55, .85, 0xffd27a, cod=FUOCO, liscio=False); cono(.4, .32, s * 2.35, 4.2, .85, FERRO, 6)
        for i in range(9):
            for j in range(4): box(.62, .1, .75, -2.4 + i * .6, 7.55 - j * .36, .3 + j * .52, TEGOLA, .04, 2, rx=.6, a=.14)
    for s in (-1, 1): lume(15.4, 3.9, PORTA + s * 2.35, 26)
    # torretta d'angolo, tonda, da entrambe le parti del piano
    def torre(y0, y1, col):
        giro([(2.75, y0 + (y1 - y0) * q / 12) for q in range(13)], 50, 14.0, 0, 11.6, col, a=.02)
        for i in range(10): a = i / 10 * 6.28; box(.3, y1 - y0, .26, 14 + math.sin(a) * 2.78, (y0 + y1) / 2, 11.6 + math.cos(a) * 2.78, SCURO, .06, 1.4, ry=a)
        anello(2.8, .2, 14, y1 - .1, 11.6, SCURO, 20, 6, rx=pi / 2)
    for h in range(5):
        for i in range(17): a = (i + (h % 2) * .5) / 17 * 6.28; box(1.06, .54, .4, 14 + math.sin(a) * 2.78, .05 + h * .56, 11.6 + math.cos(a) * 2.78, rnd.choice([PIETRA, 0xa49c96, 0x7f7c8e]), .09, 1.2, ry=a)
    torre(2.7, H, INTON)
    for a in (.1, .79, 1.48): finestra(1.0, 1.9, 14 + math.sin(a) * 2.72, 5.4, 11.6 + math.cos(a) * 2.72, a, False)
    lume(17.4, 4.6, 15.0, 13, .6, 'f', 3)
    # ---- tutto quello che sta sopra (si solleva)
    g('tetto', EST)
    def storto(v):
        k = np.clip((v[:, 1:2] - H) / 14, 0, 1.3); y = v[:, 1:2]
        return v + np.concatenate([np.sin(v[:, 2:3] * .22 + y * .16) * .7 * k + .5 * k * k, np.sin(v[:, 0:1] * .26 + .8) * .55 * k - .15 * k * np.cos(v[:, 0:1] * .11) * 3, np.sin(v[:, 0:1] * .2 + y * .2) * .5 * k], 1)
    deforma[0] = storto
    box(29.6, .55, 23.6, 0, H + .1, 0, SCURO, .1, 1.6)
    for i in range(15): box(.4, .4, 1.1, -13.6 + i * 1.95, H - .2, 11.7, CHIARO, .08)
    for i in range(11): box(1.1, .4, .4, 14.8, H - .2, -10.6 + i * 1.95, CHIARO, .08) if abs(-10.6 + i * 1.95 - PORTA) > 2.6 else None
    Y0, HP = H + .4, 4.0      # primo piano a sbalzo
    facciata((-14.4, 14.4), True, 11.55, [], Y0, Y0 + HP, 2.88); facciata((-11.4, 11.4), False, 14.55, [], Y0, Y0 + HP, 2.85)
    for x in (-11.6, -5.8, 9.4): finestra(1.7, 1.9, x, Y0 + 2.0, 11.75, 0)
    for z in (-8.6, -2.9, 2.8): finestra(1.6, 1.9, 14.75, Y0 + 2.0, z, pi / 2)
    YT = Y0 + HP; SB, RI = 13.2, 11.5; an = math.atan2(RI, SB); LF = math.hypot(SB, RI)
    # falda davanti a tegole smerlate, falda dietro semplice
    def falda(x0, x1, yb, zb, dy, dz, col, lat=.98, pas=1.02, taglia=None):
        L = math.hypot(dy, dz); rg = int(L / pas) + 1; a = math.atan2(dy, dz)
        for r in range(rg):
            t = r / (rg - 1); n = int((x1 - x0) / lat); 
            for i in range(n + (r % 2)):
                x = x0 + lat * (i + .5 - (r % 2) * .5); y, z = yb + dy * t, zb - dz * t
                if taglia and taglia(x, y, z): continue
                with in_(x, y + .12, z, rx=a + .13):
                    c = var(rnd.choice([col, col, col, 0xc9573a, 0x9a3626]), .1); w = lat * .485; q = pas * .72
                    v = [(-w, 0, -q), (w, 0, -q), (w, .02, q * .55), (w * .62, .04, q * .95), (0, .05, q * 1.1), (-w * .62, .04, q * .95), (-w, .02, q * .55)]; m = len(v)
                    V = v + [(p[0], p[1] - .17, p[2]) for p in v]; metti(V, [tuple(reversed(range(m)))] + [(k, (k + 1) % m, m + (k + 1) % m, m + k) for k in range(m)], c, False)
    abb = lambda x, y, z: (abs(x - 1.6) < 4.6 - max(0, (y - YT - 2.4)) * .95 and y < YT + 7.2)
    falda(-15.6, 15.8, YT - .8, 12.6, RI + .8, 12.6, TEGOLA, taglia=abb)
    V = []; F = []
    for i in range(33):
        for j in range(19): V.append((-15.6 + i * .98, YT + RI + .1 - (RI + .9) * j / 18, -12.6 * j / 18))
    for i in range(32):
        for j in range(18): q = i * 19 + j; F.append((q, q + 19, q + 20, q + 1))
    metti(V, F, 0x9a3626, True); metti([(v[0], v[1] - .35, v[2]) for v in V], [tuple(reversed(f)) for f in F], 0x5a3018, True)
    metti([(v[0], v[1] - .5, -v[2]) for v in V], [tuple(reversed(f)) for f in F], 0x8a3224, True)
    for i in range(17): giro([(.36, -.55), (.4, 0), (.36, .55)], 8, -15.4 + i * 1.94, YT + RI + .1, 0, 0xc9573a, rz=pi / 2)
    # timpano sul lato della porta
    V = []; F = []; m = 40; k = 24
    for i in range(m + 1):
        for j in range(k + 1): t = j / k; V.append((14.68, YT + (RI - .6) * t, (11.6 - i / m * 23.2) * (1 - t)))
    for i in range(m):
        for j in range(k): q = i * (k + 1) + j; F.append((q, q + k + 1, q + k + 2, q + 1))
    metti(V, F, INTON, True)
    for s in (-1, 1): L = math.hypot(12.9, RI + .6); box(.4, .55, L, 15.6, YT + (RI - .6) / 2 - .2, s * 6.2, SCURO, .08, 1.6, rx=s * an)
    for z, h in ((-7, 3.6), (-3.5, 7), (0, 10), (3.5, 7), (7, 3.6)): box(.3, h, .32, 14.72, YT + h / 2, z, SCURO, .06, 2)
    box(.3, .4, 14, 14.72, YT + 4.0, 0, SCURO, .06, 2); box(.3, .4, 23.4, 14.72, YT + .1, 0, SCURO, .06, 2)
    with in_(14.7, YT + 5.6, 0, ry=pi / 2): giro([(0, 0), (1.05, 0), (1.05, .1), (0, .1)], 18, 0, 0, 0, 0xffc76a, rx=pi / 2, cod=FUOCO); anello(1.12, .17, 0, 0, .1, SCURO, 20, 6); asse(2.1, .1, .1, 0, 0, .14, SCURO); asse(.1, 2.1, .1, 0, 0, .14, SCURO)
    # abbaino grande con balconcino
    with in_(1.6, YT - 1.4, 0):
        zf = 12.3; lastra([(-3.6, 0), (3.6, 0), (3.6, 3.7), (0, 7.4), (-3.6, 3.7)], .4, 0, 0, zf - .3, INTON, a=.02)
        for x in (-3.5, 3.5): box(.34, 3.8, .34, x, 1.9, zf, SCURO)
        for s in (-1, 1): box(.42, 5.5, .5, s * 2.05, 5.4, zf + .15, SCURO, .08, 1.6, rz=s * .78)
        box(7, .32, .3, 0, 3.7, zf, SCURO); finestra(2.2, 2.6, 0, 2.3, zf - .05, 0, False); [finestra(.9, 1.9, s * 2.4, 2.1, zf - .05, 0, False) for s in ()]
        for s in (-1, 1):
            for r in range(6):
                for i in range(12): 
                    x = s * (4.35 - r * .74); y = 3.1 + r * .78; z = zf + .6 - i * .98
                    if (YT - 1.4 + y) > YT - .8 + (12.6 - z) * (RI + .8) / 12.6 - .5: 
                        with in_(x, y + .1, z, rz=-s * .81): box(1.12, .13, .94, 0, 0, 0, TEGOLA, .05, 3, a=.15, rz=s * .1)
        for s in (-1, 1):
            for i in range(12): q = [(0, 7.5, zf + .4 - i), (0, 7.5, zf - .7 - i), (s * 4.3, 2.95, zf - .7 - i), (s * 4.3, 2.95, zf + .4 - i)]; metti(q, [(0, 1, 2, 3) if s > 0 else (3, 2, 1, 0)], 0x8a3224)
        for i in range(7): giro([(.3, -.5), (.34, 0), (.3, .5)], 8, 0, 7.72, zf + .4 - i * 1.0, 0xc9573a, rx=pi / 2)
        box(5.2, .2, 1.4, 0, .35, zf + .75, CHIARO); [box(.14, 1.1, .14, -2.4 + i * .8, .95, zf + 1.35, SCURO, .04) for i in range(7)]; box(5.3, .16, .2, 0, 1.5, zf + 1.35, CHIARO)
        for i in range(16): palla(.2, -2.4 + i * .32, .62 + rnd.uniform(-.1, .15), zf + 1.52, rnd.choice([0xff5f7f, 0xffd84d, 0x4f9a3c, 0x4f9a3c, 0xffffff]), 1)
    # torretta sopra, col cappello a punta storto
    torre(H, YT + 1.8, INTON)
    for a in (.1, .79, 1.48): finestra(1.0, 1.8, 14 + math.sin(a) * 2.72, YT - .6, 11.6 + math.cos(a) * 2.72, a, False)
    for r in range(11):
        t = r / 11; R0 = 3.65 * (1 - t) ** 1.18 + .12; n = max(6, int(20 * (1 - t) + 4)); y = YT + 1.7 + t * 8.6
        for i in range(n):
            a = (i + (r % 2) * .5) / n * 6.2832
            with in_(14 + math.sin(a) * R0 + t * t * 1.1, y, 11.6 + math.cos(a) * R0, ry=a, rx=.92 + t * .4): box(6.4 * R0 / n + .14, .14, 1.25, 0, 0, 0, rnd.choice([0x2f7f86, 0x3a939a, 0x276d78]), .05, 3, a=.1)
    palla(.42, 15.15, YT + 10.7, 11.6, ORO, 2); 
    # comignolo storto
    for x, z, h in ((-7.5, -3.2, 6.4), (7.6, -4.4, 5.0)):
        yb = YT + 6
        for r in range(int(h / .55)):
            for i in range(3):
                for s in (-1, 1): box(.62, .5, .5, x - .62 + i * .62, yb + r * .55, z + s * .7, rnd.choice([0xb0604a, 0x9a5040, 0xc07058]), .07, 2); box(.5, .5, .62, x + s * .8, yb + r * .55, z - .5 + i * .5, rnd.choice([0xb0604a, 0x9a5040, 0xc07058]), .07, 2)
        box(2.3, .35, 2.1, x, yb + h + .1, z, PIETRA, .1); cil(.42, .36, .9, x, yb + h + .2, z, 0xc07058, 10)
    deforma[0] = None

def dentro_sala():
    g('sala', INT); B = -D / 2 + 1.7
    # assito: tavole vere, suddivise per la luce
    r = 0; z = -11
    while z < 11.05:
        x = -14.1 - rnd.uniform(0, 3)
        while x < 14:
            L = rnd.uniform(4, 6.5); a, b = max(x, -14.1), min(x + L, 14.1)
            if b - a > .3: box(b - a - .03, .3, .88, (a + b) / 2, -.17, z + .45, rnd.choice([0xa9683a, 0x9a5c32, 0xb57444, 0x8f552e]), .035, .55, sotto=False, a=.06)
            x += L
        z += .905; r += 1
    box(28.8, .5, 23, 0, -.62, 0, SCURO, .1, 2)
    # pareti di fondo: perlinato sotto, intonaco caldo sopra, travi
    def parete(n, L, f):
        for i in range(n):
            f(-L / 2 + (i + .5) * L / n, 1.75, L / n - .04, 3.5, .0, rnd.choice([0x8a4f2a, 0x96582f, 0x7d4726]), .22)
        k = round(L / 1.4)
        for i in range(k): f(-L / 2 + (i + .5) * L / k, 6.5, L / k, 6.0, .02, 0xd8a862, .1, .01, .02)
        f(0, 3.6, L, .32, .16, 0x5a3018, .4, .06, .08); f(0, .3, L, .6, .14, 0x5a3018, .34, .06, .08); f(0, 9.3, L, .5, .12, 0x5a3018, .5, .08, .08)
        for i in range(6): f(-L / 2 + .3 + i * (L - .6) / 5, 6.5, .42, 5.8, .14, 0x5a3018, .34, .06, .08)
    parete(30, 28.2, lambda u, y, w, h, o, c, s, r=.05, a=.08: box(w, h, s, u, y, -D / 2 - .1 + o, c, r, .6, a=a))
    parete(24, 22.2, lambda u, y, w, h, o, c, s, r=.05, a=.08: box(s, h, w, -W / 2 - .1 + o, y, u, c, r, .6, a=a))
    # finestre sul fondo: si vede l'ora del cielo
    for z in (-1.9 - .1, 4.6, ):
        with in_(-W / 2 + .1, 6.6, z, ry=pi / 2): box(1.9, 2.5, .08, 0, 0, .02, 0xffffff, .02, 1, cod=CIELO); [box(.2, 2.9, .24, s * 1.02, 0, .1, SCURO) or box(2.3, .2, .26, 0, s * 1.32, .1, SCURO) for s in (-1, 1)]; asse(.09, 2.5, .1, 0, 0, .1, SCURO); asse(1.9, .09, .1, 0, 0, .1, SCURO)
    with in_(4.2 - .6, 6.5, -D / 2 + .1): pass
    # bancone
    for i in range(10): box(.76, 2.2, .16, 4.42 + i * .797, 1.2, B + .72, [0x9a5c32, 0xa9683a][i % 2], .04, .7)
    box(7.9, 2.3, 1.3, 8, 1.2, B, 0x7d4726, .05, 1); box(8.5, .24, 2.0, 8, 2.5, B, 0xc4854a, .1, .6); box(8.3, .2, .3, 8, .5, B + .95, ORO, .08, 1); [cil(.05, .05, .5, 4.6 + i * 1.7, .1, B + .95, ORO) for i in range(5)]
    for i in range(4): x = 5.2 + i * 1.75; giro([(.36, 0), (.1, .1), (.1, 1.35), (.42, 1.45), (.46, 1.6), (0, 1.68)], 10, x, 0, B + 2.0, 0xb0342c if i % 2 else 0x2f7f86)
    # mensole con bottiglie, boccali, piatti
    for y, w in ((4.9, 7.6), (6.3, 7.6)):
        box(w, .18, 1.0, 8, y, -D / 2 + .6, 0x9a5c32, .05, .6); [box(.16, .5, .8, 8 + s * w * .4, y - .3, -D / 2 + .55, SCURO) for s in (-1, 1)]
        x = 4.6
        while x < 11.5:
            t = rnd.random(); zz = -D / 2 + .62
            if t < .62: s = rnd.uniform(.4, .6); giro([(.34, 0), (.36, .9), (.3, 1.3), (.13, 1.6), (.13, 2.0), (0, 2.05)], 8, x, y + .09, zz, rnd.choice([0x2f9a5a, 0xc8742a, 0x3a78c0, 0x9a3a7a, 0xd8b040]), k=(s, s, s)); x += .46
            else: giro([(.2, 0), (.22, .45), (.17, .45), (.16, .1), (0, .1)], 8, x, y + .09, zz, 0xd8a050); anello(.13, .035, x + .25, y + .33, zz, 0xd8a050, 8, 4); x += .62
    for i in range(3): giro([(.0, .12), (.55, .12), (.6, 0), (.78, .55), (.82, .9), (.78, 1.25), (.6, 1.8), (.55, 1.7), (0, 1.7)], 12, 5.4 + i * 2.3, 3.3, -D / 2 + .15, LEGNO, rx=pi / 2) if i != 5 else None; anello(.8, .05, 5.4 + i * 2.3, 3.3, -D / 2 + 1.0, FERRO, 16, 5); cil(.06, .06, .3, 5.4 + i * 2.3, 2.85, -D / 2 + 1.95, ORO, 6)
    # camino
    fz = 1.2; X = -W / 2
    for s in (-1, 1):
        for i in range(9): box(1.5, .66, 1.6 + (i % 2) * .16, X + .85, .36 + i * .66, fz + s * 2.6, rnd.choice([PIETRA, 0xa49c96, 0x7f7c8e, 0xb3a48e]), .12, .7)
    for i in range(7): t = (i - 3) / 3; box(1.62, 1.1, 1.0, X + .9, 5.1 + math.cos(t * 1.0) * .62, fz + (i - 3) * .92, rnd.choice([PIETRA, 0xa49c96, 0x7f7c8e]), .12, .7, rx=t * .38)
    box(1.5, .7, 7.0, X + .85, 6.35, fz, 0x9a90a0, .1, .7); box(2.3, .4, 8, X + 1.25, 6.85, fz, 0x8a4f2a, .12, .7); box(2.6, .34, 7.4, X + 1.3, .16, fz, 0x8d8a94, .1, .7)
    box(.1, 5.4, 4, X + .3, 2.7, fz, 0x3a2420, .02, .8); box(1.3, 3, 4.4, X + .75, 8.4, fz, 0xa49c96, .12, .8)
    for z, h, c in ((-2.6, .7, 0xfbeccb), (-2.2, .45, 0xfbeccb), (2.6, .9, 0x2f7f86), (1.6, .55, 0xd8432f)): cil(.13, .1, h, X + 1.6, 7.05, fz + z, c, 8)
    giro([(.3, 0), (.42, .3), (.2, .75), (.32, .95), (0, .95)], 10, X + 1.6, 7.05, fz, ORO)
    for q in range(6): cil(.18, .18, 1.5, X + 1.0, .5 + (q // 3) * .34, fz + 2.9 + (q % 3) * .36, LEGNO, 7, rz=0, rx=0) if False else None
    # il trofeo: la testa di un pedone gigante
    with in_(X + .25, 8.9 - .4, fz, ry=pi / 2): pass
    # scaffali dei giochi (le scatole le mette il gioco)
    def scaffale(px, pz, ry):
        cw, ch, c, r = 2.4, 2.8, 2, 2; Wd, Hh, zb = c * cw, r * ch, .95
        with in_(px, 0, pz, ry=ry):
            box(Wd + .6, Hh + .5, .2, 0, .3 + Hh / 2, .1, 0x7d4726, .04, .6)
            for q in range(r + 1): box(Wd + .5, .28, 1.9, 0, .3 + q * ch, zb, 0xb57444, .06, .5)
            for q in range(c + 1): box(.3, Hh, 1.96, -Wd / 2 + q * cw, .3 + Hh / 2, zb + .02, 0x9a5c32, .06, .6)
            box(Wd + 1, .34, 2.2, 0, .5 + Hh, zb, 0xc4854a, .1, .6); [palla(.2, s * (Wd / 2 + .35), Hh + .85, zb + .7, ORO, 1) for s in (-1, 1)]
        M, t = rot(0, ry, 0), np.array([px, 0, pz]); q = M @ np.array([0, 7.4, 3.0]) + t; lume(*q, 26, .4, 'd', 0)
    scaffale(-9.3, -D / 2 + .05, 0); scaffale(-3.4, -D / 2 + .05, 0); scaffale(X + .05, -6.0, pi / 2)
    # tappeto rotondo sotto il tavolo
    for i, (R, c) in enumerate([(5.6, 0xb0342c), (5.2, 0xf0c060), (4.9, 0x7a1f3a), (3.7, 0xf0c060), (3.45, 0xc8432f)]):
        giro([(R, -.05), (R, 0), (R * .7, 0), (R * .35, 0), (0, 0)], 40, 1.5, .02 + i * .012, 4.2, c, a=.01)
    for i in range(18): a = i / 18 * 6.28; asse(.55, .02, .55, 1.5 + math.cos(a) * 4.3, .075, 4.2 + math.sin(a) * 4.3, 0xf0c060, ry=-a + pi / 4)
    # botti, sacchi, piante, prosciutti, trave con lampade
    forme.botte(12.7, -8.6, .62); forme.botte(-12.6, 9.6, .5); forme.botte(-11.2, 10.0, .42)
    for x, z, s in ((-12.6, -9.6, 1.0), (12.7, 10.0, .85)):
        giro([(0, 0), (.6, 0), (.75, 1.1), (.85, 1.2), (.85, 1.35), (.65, 1.35), (0, 1.25)], 14, x, 0, z, 0xc86a3a, k=(s, s, s))
        for i in range(16): a = i * 2.4; t = i / 16; palla(.5 * s, x + math.cos(a) * (.5 + .35 * (1 - t)) * s, (1.7 + t * 1.9) * s, z + math.sin(a) * (.5 + .35 * (1 - t)) * s, rnd.choice([0x4f9a3c, 0x3f8a4a]), 1, (.9, .22, .45), ry=-a)
    for i in range(4): x = -.6 + i * .8; 
    for i in range(3): giro([(.05, 0), (.16, -.1), (.34, -.7), (.3, -1.1), (0, -1.3)], 9, 12.6 + (i % 2) * .5, 8.4, -10.3 + i * .0 + i * .55, 0xc0503a); asse(.03, .5, .03, 12.6 + (i % 2) * .5, 8.6, -10.3 + i * .55, 0xd8c090)
    # quadri storti
    def quadro(x, y, w, h, c, rz, faccia):
        with in_(x, y, -D / 2 + .22, rz=rz):
            box(w + .3, h + .3, .14, 0, 0, 0, ORO, .05); asse(w, h, .06, 0, 0, .07, c, a=0)
            if faccia: palla(.34, 0, .05, .1, 0xf4c49a, 2, (1, 1.1, .2)); palla(.4, 0, -.55, .1, 0x2f6fc0, 2, (1.2, .7, .2)); [palla(.05, s * .12, .1, .18, 0x26222c, 0) for s in (-1, 1)]; [palla(.1, s * .1, -.08, .18, 0x7a4a28, 1, (1.4, .5, .4)) for s in (-1, 1)]; giro([(.34, 0), (.2, .1), (.2, .4), (0, .4)], 10, 0, .3, .1, 0x26222c, k=(1, 1, .3))
            else: palla(.3, .3, .3, .09, 0xffd84d, 1, (1, 1, .1)); lastra([(-w / 2, -h / 2), (w / 2, -h / 2), (w * .2, .1), (-.1, -.2), (-w * .3, .15)], .02, 0, 0, .12, 0x3f8a4a)
    quadro(4.0, 6.9, 1.4, 1.7, 0x9a3a4a, .06, True); quadro(-.1 + .0, 8.2, 1.5, 1.0, 0x8ac8e8, -.05, False)
    lume(8, 5.6, B + 2.6, 60, .5, 'd', 0); lume(1.5, 5.4, 4.2, 105, .6, 'd', 0); lume(X + 2.6, 1.6, fz, 95, .5, 'd', 0); lume(-9.6, 7.5, 8.2, 26, .4, 'd', 0); lume(11, 6.5, 0, 34, .5, 'd', 0); lume(9.5, 6.5, 8, 28, .5, 'd', 0)

def inverno():
    g('inverno', INT)
    with in_(12.6, 0, 23.0, ry=.8):
        palla(1.0, 0, .8, 0, 0xf4f8ff, 2, (1, .9, 1), .03); palla(.72, 0, 2.1, 0, 0xf4f8ff, 2, bozzo=.03); palla(.5, 0, 3.05, 0, 0xf4f8ff, 2); cono(.09, .6, 0, 3.05, .45, 0xf08a24, 7, rx=pi / 2)
        for s in (-1, 1): palla(.07, s * .18, 3.2, .45, 0x26222c, 1); tra((s * .6, 2.2, 0), (s * 1.5, 2.9, .2), .05, SCURO, 5)
        for i in range(3): palla(.08, 0, 1.75 + i * .28, .7 - i * .03, 0x26222c, 1)
        anello(.48, .14, 0, 2.66, 0, 0xd8322a, 16, 6, rx=pi / 2); box(.24, .8, .12, .3, 2.25, .55, 0xd8322a, .05); giro([(.62, 0), (.62, .06), (.4, .08), (.42, .7), (0, .7)], 14, 0, 3.4, 0, 0x26222c); giro([(.42, .1), (.43, .26)], 14, 0, 3.4, 0, 0xd8322a)
    x, z = 13.2, 17.6                                # l'albero di Natale
    cil(.35, .3, 1.2, x, 0, z, 0x6a4024, 8)
    for i in range(6): r = 2.5 - i * .38; giro([(0, .4), (r, 0), (r * .5, .95), (r * .2, 1.7), (0, 1.75)], 14, x, .9 + i * 1.0, z, 0x1f7a4a, ry=i * .3, smerlo=-.13, liscio=False); [palla(.15, x + math.cos(a) * r * .9, 1.0 + i * 1.0, z + math.sin(a) * r * .9, [0xff5a4a, 0xffd23a, 0x4ab0ff, 0xff7ad0][(k + i) % 4], 1, cod=LUCINA) for k, a in enumerate(np.arange(0, 6.28, 6.28 / (10 - i)))]
    for i in range(5): a = i * 1.2566 + pi / 2; b = a + .628; lastra([(0, 0), (math.cos(a - .628) * .25, math.sin(a - .628) * .25), (math.cos(a) * .62, math.sin(a) * .62), (math.cos(b) * .25, math.sin(b) * .25)], .16, x, 8.2, z, 0xffd84d, ry=pi / 4, cod=FUOCO)
    for dx, dz, s, c, n in ((1.8, 1.0, .9, 0xd8322a, 0xffd84d), (2.3, -.4, .7, 0x3f86c8, 0xffffff), (.6, 2.1, .75, 0x4a9a4a, 0xd8322a), (1.6, 1.9, .5, 0xffd84d, 0xd8322a)): box(s, s * .8, s, x + dx, s * .4, z + dz, c, .05, ry=dx); asse(s * 1.03, s * .82, s * .16, x + dx, s * .41, z + dz, n, ry=dx); asse(s * .16, s * .82, s * 1.03, x + dx, s * .41, z + dz, n, ry=dx)
    lume(x + 1.6, 2.4, z + 1.6, 22, .5, 'f', 0)
    gruppo[0] = 'inverno'
    for i in range(46): giro([(.09, 0), (.05, -.25), (0, -rnd.uniform(.4, .95))], 5, -14 + i * .62, H - .1, 11.95, 0xdff2ff) if rnd.random() < .0 else None

def tutto():
    cortile(); taverna_fuori(); dentro_sala(); inverno()
