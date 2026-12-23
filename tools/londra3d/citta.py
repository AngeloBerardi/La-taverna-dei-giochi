"""La città vista dall'alto, costruita dalla mappa del gioco: case a schiera lungo le strade vere, parchi, fiume con ponti, monumenti di fantasia.
  node tools/londra3d/mappa.js v > v.json;  python3 tools/londra3d/citta.py v.json assets/londra v [punti per unità] [campioni]
Lascia in /tmp gli scatti grezzi (citta-, notte-, lampioni-<forma>): le immagini del gioco le fa finitura.py."""
import bpy, json, math, os, random, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd

M = json.load(open(sys.argv[1])); OUT = sys.argv[2]; FO = sys.argv[3]
PX = float(sys.argv[4]) if len(sys.argv) > 4 else 2.2; CAMP = int(sys.argv[5]) if len(sys.argv) > 5 else 48
random.seed(11); np.random.seed(11)
EL = math.radians(56); SE, CE = math.sin(EL), math.cos(EL)     # la camera guarda da sud, 56 gradi sull'orizzonte
BX, BY, W, H, R = M['bx'], M['by'], M['W'], M['H'], M['R']
w3 = lambda p: (p[0], -p[1] / SE)                                # dal disegno (y in giù) al terreno: a quota zero la proiezione torna esatta
X0, X1, Y0, Y1 = -BX - 30, W + BX + 30, -(H + BY + 50) / SE, (BY + 30) / SE
Q = 2.0                                                         # celle di occupazione per unità
GW, GH = int((X1 - X0) * Q), int((Y1 - Y0) * Q)
gx = lambda x: (x - X0) * Q
gy = lambda y: (Y1 - y) * Q
lin = lambda c: tuple(((v / 12.92) if v <= .04045 else ((v + .055) / 1.055) ** 2.4) for v in (int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)))

# ---------- un solo grande modello: vertici, facce, colori ----------
class Pezzi:
    def __init__(s): s.v = []; s.f = []; s.c = []
    def poli(s, vs, fs, col):
        n = len(s.v); s.v += vs; s.f += [tuple(i + n for i in f) for f in fs]
        s.c += [lin(col) if isinstance(col, str) else col] * len(fs)
    def mesh(s, nome, mat, liscio=False):
        me = bpy.data.meshes.new(nome); me.from_pydata(s.v, [], s.f); me.update()
        a = me.color_attributes.new('col', 'FLOAT_COLOR', 'CORNER')
        cnt = np.array([len(f) for f in s.f]); c = np.repeat(np.array([(*c[:3], 1) for c in s.c], dtype=np.float32), cnt, axis=0)
        a.data.foreach_set('color', c.ravel())
        if liscio: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
        o = bpy.data.objects.new(nome, me); bpy.context.scene.collection.objects.link(o); me.materials.append(mat); return o
S, FI, AL, AC = Pezzi(), Pezzi(), Pezzi(), Pezzi()                # solidi, finestre, alberi, acqua

def rot(cx, cy, a, pts): c, s = math.cos(a), math.sin(a); return [(cx + x * c - y * s, cy + x * s + y * c, z) for x, y, z in pts]
def scatola(cx, cy, a, l, p, z0, z1, col, tetto=None):
    l /= 2; p /= 2
    v = rot(cx, cy, a, [(-l, -p, z0), (l, -p, z0), (l, p, z0), (-l, p, z0), (-l, -p, z1), (l, -p, z1), (l, p, z1), (-l, p, z1)])
    S.poli(v, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], col); S.poli(v[4:], [(0, 1, 2, 3)], tetto or col)
def tetto(cx, cy, a, l, p, z, h, col, muro, sp=.5, padiglione=False):
    """falde con gronda; padiglione = quattro falde"""
    L, P = l / 2 + (sp if padiglione else 0), p / 2 + sp; k = min(L * .9, P) if padiglione else 0
    v = rot(cx, cy, a, [(-L, -P, z), (L, -P, z), (L, P, z), (-L, P, z), (-L + k, 0, z + h), (L - k, 0, z + h)])
    S.poli(v, [(0, 1, 5, 4), (2, 3, 4, 5)], col); S.poli(v, [(1, 2, 5), (3, 0, 4)], col if padiglione else muro)
def tondo(cx, cy, r0, r1, z0, z1, n, col, cima=True, sy=1, pez=None):
    P = pez or S; an = [2 * math.pi * i / n for i in range(n)]
    v = [(cx + r0 * math.cos(t), cy + r0 * sy * math.sin(t), z0) for t in an] + [(cx + r1 * math.cos(t), cy + r1 * sy * math.sin(t), z1) for t in an]
    P.poli(v, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], col)
    if cima and r1 > .05: P.poli(v[n:], [tuple(range(n))], col)
def cupola(cx, cy, r, z, n, col, alt=1.0, passi=5):
    for i in range(passi):
        a, b = math.pi / 2 * i / passi, math.pi / 2 * (i + 1) / passi
        tondo(cx, cy, r * math.cos(a), max(.06, r * math.cos(b)), z + r * alt * math.sin(a), z + r * alt * math.sin(b), n, col, cima=i == passi - 1)
def finestre(cx, cy, a, l, p, z0, z1, passo=2.0, piano=2.7, w=.85, h=1.35, col='#5b6672'):
    """vetri sulle facciate che guardano la camera"""
    for lato in range(4):
        t = a + lato * math.pi / 2 - math.pi / 2
        if math.sin(t) > -.35: continue
        lung, prof = (l, p) if lato % 2 == 0 else (p, l); n = int((lung - .8) / passo)
        if n < 1: continue
        ux, uy = -math.sin(t), math.cos(t); d = prof / 2 + .06; ox, oy = cx + math.cos(t) * d, cy + math.sin(t) * d; z = z0 + 1
        while z + h < z1 + .1:
            for i in range(n):
                k = (i - (n - 1) / 2) * passo; v = []
                for sx, sz in ((-1, 0), (1, 0), (1, 1), (-1, 1)): v.append((ox + ux * (k + sx * w / 2), oy + uy * (k + sx * w / 2), z + sz * h))
                FI.poli(v, [(0, 1, 2, 3)], (*[c for c in lin(col)],))
            z += piano
_ico = None
def albero(x, y, r, col=None):
    global _ico
    if _ico is None:
        t = (1 + 5 ** .5) / 2; vv = [(-1, t, 0), (1, t, 0), (-1, -t, 0), (1, -t, 0), (0, -1, t), (0, 1, t), (0, -1, -t), (0, 1, -t), (t, 0, -1), (t, 0, 1), (-t, 0, -1), (-t, 0, 1)]
        ff = [(0, 11, 5), (0, 5, 1), (0, 1, 7), (0, 7, 10), (0, 10, 11), (1, 5, 9), (5, 11, 4), (11, 10, 2), (10, 7, 6), (7, 1, 8), (3, 9, 4), (3, 4, 2), (3, 2, 6), (3, 6, 8), (3, 8, 9), (4, 9, 5), (2, 4, 11), (6, 2, 10), (8, 6, 7), (9, 8, 1)]
        vv = [np.array(v) / np.linalg.norm(v) for v in vv]; m = {}
        def mezzo(a, b):
            k = (min(a, b), max(a, b))
            if k not in m: q = vv[a] + vv[b]; vv.append(q / np.linalg.norm(q)); m[k] = len(vv) - 1
            return m[k]
        f2 = []
        for a, b, c in ff: d, e, f = mezzo(a, b), mezzo(b, c), mezzo(c, a); f2 += [(a, d, f), (b, e, d), (c, f, e), (d, e, f)]
        _ico = (np.array(vv), f2)
    v, f = _ico; q = v * (r * np.random.uniform(.82, 1.14, (len(v), 1))); z = r * 1.05
    AL.poli([(x + a, y + b, z + c * 1.1) for a, b, c in q], f, col or random.choice(['#6f9447', '#7da352', '#5f8540', '#8aab5a', '#74984f']))

# ---------- che cosa sta dove ----------
def carta(fn, sf=1):
    im = Image.new('L', (GW, GH)); fn(ImageDraw.Draw(im)); return np.array(im) > 0
G = lambda p: (gx(p[0]), gy(p[1]))
def curva(P, n=10):
    out = []
    for i in range(len(P) - 1):
        a, b, c, d = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]
        for k in range(n):
            t = k / n; out.append(tuple(.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3) for j in (0, 1)))
    return out + [tuple(P[-1])]
strade = [(curva([w3(p) for p in s['p']], 6), s['k'], s['ponte']) for s in M['strade']]
LARG = {'larga': 13.5, 'via': 9.5, 'fuori': 9.5}
nodi = [w3(p) for p in M['nodi']]; riva = curva([w3(p) for p in M['riva']], 14); LF = M['largo']
def fascia(P, w, tappi=True):
    def f(d):
        d.line([G(p) for p in P], fill=255, width=int(w * Q), joint='curve')
        if tappi:
            for p in (P[0], P[-1]): x, y = G(p); r = w * Q / 2; d.ellipse((x - r, y - r, x + r, y + r), fill=255)
    return f
# il fiume è largo LF nel disegno in orizzontale: la fascia segue la normale vera
fiume = carta(fascia(riva, LF, False)); argine = carta(fascia(riva, LF + 9, False))
vie = np.zeros((GH, GW), bool)
for P, k, ponte in strade: vie |= carta(fascia(P, LARG[k]))
def piazze(r):
    def f(d):
        for x, y in nodi: d.ellipse((gx(x - r), gy(y + r / SE), gx(x + r), gy(y - r / SE)), fill=255)
    return f
piazza = carta(piazze(R + 1.5))
def quad(cx, cy, rientro):
    """interno di un isolato: colonna e riga della cella (dalle coordinate della mappa)"""
    c = [w3(p) for p in M['celle'][cy + 2][cx + 2]]; mx, my = sum(p[0] for p in c) / 4, sum(p[1] for p in c) / 4
    return [(mx + (x - mx) * rientro, my + (y - my) * rientro) for x, y in c], (mx, my)
PARCHI = [(0, 1), (6, 1), (2, 3), (6, 4), (1, 6), (4, 6), (-1, 4), (7, 6), (5, -2), (1, -1), (6, 8)]
parco = np.zeros((GH, GW), bool)
for c in PARCHI: parco |= carta(lambda d: d.polygon([G(p) for p in quad(*c, .97)[0]], fill=255))
parco &= ~(vie | piazza | argine)
occ = vie | piazza | argine | parco
def libero(cx, cy, a, l, p, bordo=0.0):
    n = max(3, int(l * Q / 1.5)); m = max(3, int(p * Q / 1.5)); u = np.linspace(-l / 2 - bordo, l / 2 + bordo, n); v = np.linspace(-p / 2 - bordo, p / 2 + bordo, m); U, V = np.meshgrid(u, v); c, s = math.cos(a), math.sin(a)
    x = ((cx + U * c - V * s - X0) * Q).astype(int); y = ((Y1 - (cy + U * s + V * c)) * Q).astype(int)
    if x.min() < 0 or y.min() < 0 or x.max() >= GW or y.max() >= GH: return False
    return not occ[y, x].any()
casa = np.zeros((GH, GW), bool)
def occupa(cx, cy, a, l, p):
    global occ
    pts = [G(q[:2]) for q in rot(cx, cy, a, [(-l / 2, -p / 2, 0), (l / 2, -p / 2, 0), (l / 2, p / 2, 0), (-l / 2, p / 2, 0)])]
    x0, y0 = max(0, int(min(q[0] for q in pts)) - 1), max(0, int(min(q[1] for q in pts)) - 1); x1, y1 = int(max(q[0] for q in pts)) + 2, int(max(q[1] for q in pts)) + 2
    im = Image.new('L', (x1 - x0, y1 - y0)); ImageDraw.Draw(im).polygon([(q[0] - x0, q[1] - y0) for q in pts], fill=255); m = np.array(im) > 0
    sl = (slice(y0, min(GH, y1)), slice(x0, min(GW, x1))); m = m[:sl[0].stop - y0, :sl[1].stop - x0]; occ[sl] |= m; casa[sl] |= m

# ---------- monumenti: architettura generica, in scala con le case ma più alti ----------
PIETRA, SCURA, VERDE, PIOMBO, ORO = '#e2d3b2', '#b79f78', '#7fa59a', '#8f9aa3', '#d9a83c'
def guglia(x, y, r, z, h, col=PIOMBO, n=8): tondo(x, y, r, .05, z, z + h, n, col, False)
def torre_orologio(x, y):
    scatola(x + 14, y + 2, 0, 24, 11, 0, 9, PIETRA); tetto(x + 14, y + 2, 0, 24, 11, 9, 4, '#7f8f86', PIETRA); finestre(x + 14, y + 2, 0, 24, 11, 0, 9, 1.9)
    for i in range(6): guglia(x + 4 + i * 4, y - 3.8, .7, 9, 4, SCURA, 4)
    scatola(x - 4, y, 0, 8, 8, 0, 34, '#d8bd8c'); finestre(x - 4, y, 0, 6, 8, 0, 25, 1.6, 3.4, .5, 2.4)
    scatola(x - 4, y, 0, 9.4, 9.4, 26, 36, '#c9a566'); tondo_faccia(x - 4, y - 4.8, 31, 3.7)
    scatola(x - 4, y, 0, 7.4, 7.4, 36, 39, '#d8bd8c'); tetto(x - 4, y, 0, 7.6, 7.6, 39, 13, '#6f8a82', '#6f8a82', .4, True); guglia(x - 4, y, .5, 51, 5, ORO, 4)
def tondo_faccia(x, y, z, r):
    n = 20; v = [(x + r * math.cos(2 * math.pi * i / n), y, z + r * math.sin(2 * math.pi * i / n)) for i in range(n)]; S.poli(v, [tuple(range(n))], '#4a4030')
    v = [(x + r * .84 * math.cos(2 * math.pi * i / n), y - .1, z + r * .84 * math.sin(2 * math.pi * i / n)) for i in range(n)]; S.poli(v, [tuple(range(n))], '#fff8e2')
    for a, l in ((2.2, r * .5), (.75, r * .72)): S.poli([(x - .25 * math.sin(a), y - .2, z + .25 * math.cos(a)), (x + l * math.cos(a), y - .2, z + l * math.sin(a)), (x + .25 * math.sin(a), y - .2, z - .25 * math.cos(a))], [(0, 1, 2)], '#2a2418')
def cattedrale(x, y):
    scatola(x, y, 0, 40, 12, 0, 11, PIETRA); tetto(x, y, 0, 40, 12, 11, 4.5, PIOMBO, PIETRA); scatola(x + 3, y, 0, 12, 27, 0, 11, PIETRA); tetto(x + 3, y, math.pi / 2, 27, 12, 11, 4.5, PIOMBO, PIETRA)
    finestre(x, y, 0, 40, 12, 0, 11, 2.6, 5, .9, 3); finestre(x + 3, y, 0, 12, 27, 0, 11, 2.6, 5, .9, 3)
    tondo(x + 3, y, 7.6, 7.6, 10, 20, 20, PIETRA)
    for i in range(14): t = 2 * math.pi * i / 14; tondo(x + 3 + 8.3 * math.cos(t), y + 8.3 * math.sin(t), .5, .5, 12, 19, 5, '#f2e8cf')
    tondo(x + 3, y, 9, 9, 19, 20.4, 20, '#f2e8cf'); cupola(x + 3, y, 7.8, 20.4, 20, '#8fa7b0', 1.12); tondo(x + 3, y, 1.7, 1.5, 28.6, 32.6, 8, PIETRA); guglia(x + 3, y, 1.7, 32.6, 4, ORO)
    for s in (-1, 1): scatola(x - 18, y + s * 5.5, 0, 5.4, 5.4, 0, 19, PIETRA); cupola(x - 18, y + s * 5.5, 2.7, 19, 10, '#8fa7b0', 1.3); guglia(x - 18, y + s * 5.5, .6, 22, 3.5, ORO, 5)
def ruota(x, y, r=17):
    """ruota panoramica: un poco girata, coi raggi e le cabine; in altezza è allungata perché la camera guarda dall'alto"""
    a = math.radians(14); k = 1.45; zc = r * k + 5; n = 40; pt = lambda t, q, o=0: (x + q * math.cos(t) * math.cos(a) - o * math.sin(a), y + q * math.cos(t) * math.sin(a) + o * math.cos(a), zc + q * k * math.sin(t))
    for q, sp in ((r, .55), (r * .9, .35)):
        for o in (-1.1, 1.1):
            for i in range(n): asta(pt(2 * math.pi * i / n, q, o), pt(2 * math.pi * (i + 1) / n, q, o), sp, '#f7f5ee')
    for i in range(20): asta(pt(0, 0), pt(2 * math.pi * i / 20, r * .92), .16, '#dfe4e6')
    for i in range(20): p = pt(2 * math.pi * i / 20 + .1, r + 1.6); cupola_palla(p, 1.45, '#5f93b5' if i % 2 else '#cfe2ea')
    for s in (-1, 1): asta((x + s * 9, y - 9, 0), pt(0, 0, -1.6), .8, '#eceae2'); asta((x + s * 9, y + 9, 0), pt(0, 0, 1.6), .8, '#eceae2')
    cupola_palla(pt(0, 0), 2, '#eceae2'); scatola(x, y - 3, 0, 28, 6, 0, 1.4, '#cdbf9f')
def asta(p, q, r, col):
    p, q = np.array(p, float), np.array(q, float); d = q - p; L = np.linalg.norm(d)
    if L < 1e-6: return
    d /= L; u = np.cross(d, (0, 0, 1) if abs(d[2]) < .9 else (1, 0, 0)); u /= np.linalg.norm(u); v = np.cross(d, u)
    c = [u * r, v * r, -u * r, -v * r]; S.poli([tuple(p + e) for e in c] + [tuple(q + e) for e in c], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], col)
def cupola_palla(p, r, col): tondo(p[0], p[1], r * .6, r, p[2] - r, p[2] - r * .3, 8, col, False); tondo(p[0], p[1], r, r * .9, p[2] - r * .3, p[2] + r * .4, 8, col, False); tondo(p[0], p[1], r * .9, r * .3, p[2] + r * .4, p[2] + r, 8, col)
def rocca(x, y):
    for dx, dy, l, p in ((0, -15, 34, 2.4), (0, 15, 34, 2.4), (-17, 0, 2.4, 30), (17, 0, 2.4, 30)):
        scatola(x + dx, y + dy, 0, l, p, 0, 6, '#c4b594')
        for i in range(int(max(l, p) / 2.6)): k = (i + .5) * 2.6 - max(l, p) / 2; scatola(x + dx + (k if l > p else 0), y + dy + (0 if l > p else k), 0, 1.3 if l > p else 2.4, 2.4 if l > p else 1.3, 6, 7.3, '#d5c7a6')
    for sx in (-1, 1):
        for sy in (-1, 1): tondo(x + sx * 17, y + sy * 15, 3, 3, 0, 8.5, 12, '#cdbd9a'); guglia(x + sx * 17, y + sy * 15, 3.4, 8.5, 5, '#75868f', 12)
    scatola(x, y, 0, 15, 15, 0, 15, '#e6dabd'); finestre(x, y, 0, 13, 15, 0, 14, 3, 4.2, .9, 2)
    for sx in (-1, 1):
        for sy in (-1, 1): scatola(x + sx * 7, y + sy * 7, 0, 4, 4, 0, 19, '#efe4c9'); cupola(x + sx * 7, y + sy * 7, 2.3, 19, 8, '#75868f', 1.3); guglia(x + sx * 7, y + sy * 7, .3, 21.6, 3, ORO, 4)
def museo(x, y):
    scatola(x, y + 3, 0, 32, 16, 0, 9, PIETRA); tetto(x, y + 3, 0, 32, 16, 9, 3, '#a7aeb0', PIETRA, .5, True); scatola(x, y - 7.5, 0, 17, 6, 0, 1.2, '#efe6d0')
    for i in range(7): tondo(x - 7.2 + i * 2.4, y - 8.5, .6, .5, 1.2, 8.4, 8, '#fbf4e2')
    scatola(x, y - 7, 0, 17.4, 6, 8.4, 9.8, '#f3ead3'); tetto(x, y - 6, math.pi / 2, 8, 17.4, 9.8, 4, '#a7aeb0', '#f3ead3', .3); cupola(x, y + 4, 4.6, 11, 16, '#8fc0b2', .8); finestre(x, y + 3, 0, 32, 16, 0, 9, 2.4, 4, .9, 2.4)
CAMINI = []
def centrale(x, y):
    scatola(x, y, 0, 30, 14, 0, 14, '#b06a4c', '#8d8379'); scatola(x, y, 0, 24, 8, 14, 17, '#a45f43', '#8d8379'); finestre(x, y, 0, 30, 14, 0, 13, 2.8, 12, 1, 9)
    for sx in (-1, 1):
        for sy in (-1, 1): scatola(x + sx * 13, y + sy * 6, 0, 6, 6, 0, 17, '#a9634a'); tondo(x + sx * 13, y + sy * 6, 1.9, 1.35, 17, 36, 12, '#f4ecda'); CAMINI.append((x + sx * 13, y + sy * 6, 37))
def gasometro(x, y):
    tondo(x, y, 9, 9, 0, 9, 24, '#8fa3a0'); cupola(x, y, 9, 9, 24, '#9db0ac', .22)
    for i in range(12): t = 2 * math.pi * i / 12; asta((x + 11 * math.cos(t), y + 11 * math.sin(t), 0), (x + 11 * math.cos(t), y + 11 * math.sin(t), 19), .4, '#6c7f7c')
    for z in (10, 19):
        for i in range(24): t, u = 2 * math.pi * i / 24, 2 * math.pi * (i + 1) / 24; asta((x + 11 * math.cos(t), y + 11 * math.sin(t), z), (x + 11 * math.cos(u), y + 11 * math.sin(u), z), .35, '#6c7f7c')
def colonna(x, y):
    tondo(x, y, 9, 9, 0, .5, 28, '#e9dfc8'); scatola(x, y, 0, 5, 5, 0, 4, PIETRA); tondo(x, y, 1.5, 1.2, 4, 28, 12, '#efe4c8'); scatola(x, y, 0, 4, 4, 28, 29.4, '#efe4c8'); tondo(x, y, .9, .7, 29.4, 33.5, 8, '#5f6e66')
    for s in (-1, 1): tondo(x + s * 11.5, y - 3, 3, 3, 0, .9, 16, '#efe6d0'); tondo(x + s * 11.5, y - 3, 2.4, 2.4, .9, 1, 16, '#7fb4cc')
def stazione(x, y):
    scatola(x, y - 9, 0, 34, 7, 0, 10, '#b5684a'); tetto(x, y - 9, 0, 34, 7, 10, 4, '#6f7680', '#b5684a', .4, True); finestre(x, y - 9, 0, 34, 7, 0, 10, 2.2, 3.4, 1, 2); scatola(x - 13, y - 10, 0, 6, 6, 0, 20, '#b5684a'); tetto(x - 13, y - 10, 0, 6, 6, 20, 7, '#6f7680', '#6f7680', .4, True); tondo_faccia(x - 13, y - 13.1, 17, 2)
    for s in (0, 1):
        n = 9; r = 8
        for i in range(n):
            a, b = math.pi * i / n, math.pi * (i + 1) / n; cx = x - 8 + s * 16; v = [(cx - r * math.cos(a), y - 5, 3 + r * .8 * math.sin(a)), (cx - r * math.cos(b), y - 5, 3 + r * .8 * math.sin(b)), (cx - r * math.cos(b), y + 14, 3 + r * .8 * math.sin(b)), (cx - r * math.cos(a), y + 14, 3 + r * .8 * math.sin(a))]
            S.poli(v, [(0, 1, 2, 3)], '#a9c4cc' if i % 2 else '#dfeaec')
MON = [((4, 2), torre_orologio, 40, 18, (-5, -3)), ((2, 2), cattedrale, 46, 30, (0, 0)), ((4, 4), ruota, 36, 24, (0, -4)), ((2, 6), rocca, 42, 38, (0, 0)), ((1, 2), museo, 36, 24, (0, 0)), ((4, 7), centrale, 38, 22, (0, 0)),
       ((6, 6), gasometro, 26, 26, (0, 0)), ((5, 2), colonna, 32, 22, (0, 0)), ((0, 3), stazione, 38, 32, (0, 0)), ((-1, 1), gasometro, 26, 26, (0, 0)), ((7, 3), museo, 36, 24, (0, 0)), ((3, -1), centrale, 38, 22, (0, 0)), ((5, 8), cattedrale, 46, 30, (0, 0))]
for (cx, cy), fn, l, p, (dx, dy) in MON:
    _, (mx, my) = quad(cx, cy, 1)
    # si cerca il posto libero più vicino al centro dell'isolato; se l'isolato è piccolo il monumento si rimpicciolisce, mai sotto i sei decimi
    best = None
    for k in (1.35, 1.2, 1.05, .95, .85, .75, .65, .6):
        for r_ in np.arange(0, 20, 1.5):
            for t in np.arange(0, 2 * math.pi, .4):
                x, y = mx + dx + r_ * math.cos(t), my + dy + r_ * math.sin(t)
                if libero(x, y, 0, l * k, p * k): best = (x, y); break
            if best: break
        if best: break
    if not best: print('non ci sta', fn.__name__, cx, cy); continue
    n = [len(q.v) for q in (S, FI, AL)]; c0 = len(CAMINI); fn(*best); occupa(*best, 0, l * k + 1.5, p * k + 1.5); print(fn.__name__, [round(v) for v in best], k)
    ri = lambda v: (best[0] + (v[0] - best[0]) * k, best[1] + (v[1] - best[1]) * k, v[2] * k)
    for q, i in zip((S, FI, AL), n): q.v[i:] = [ri(v) for v in q.v[i:]]
    CAMINI[c0:] = [ri(v) for v in CAMINI[c0:]]

# ---------- case ----------
TET = ['#ab5f45', '#b9714f', '#95513c', '#c4845f', '#a0634a', '#b3765a', '#8b5342', '#ca946d', '#a2745c']; ARD = ['#817d82', '#777e88', '#8d8683']
MUR = ['#ecdfc2', '#e0cfa9', '#f3ead4', '#d9b893', '#c98f70', '#e6d6b6', '#bf7f62']
def casa_a(cx, cy, a, l, p, h, tc, mc, tipo=0):
    scatola(cx, cy, a, l, p, 0, h, mc); finestre(cx, cy, a, l, p, 0, h)
    if tipo == 0:
        rh = p * random.uniform(.36, .48); tetto(cx, cy, a, l, p, h, rh, tc, mc)
        q = rot(cx, cy, a, [(l / 2 - .7, random.choice([-1, 1]) * p * .14, 0)])[0]; scatola(q[0], q[1], a, 1.1, 1.9, h + rh * .4, h + rh + 1.5, '#b87a5a', '#6e4a38')
        if l > 6.4 and random.random() < .45:   # abbaino
            for s in (-1, 1): q = rot(cx, cy, a, [(-.8, s * p * .27, 0)])[0]; scatola(q[0], q[1], a, 1.7, 1.8, h, h + rh * .82, '#f0e6cf', tc)
    elif tipo == 1: tetto(cx, cy, a, l, p, h, min(l, p) * .34, tc, mc, .5, True)
    else:   # tetto piano con parapetto e casotti
        scatola(cx, cy, a, l, p, h, h + .7, mc, '#c9bda3'); scatola(cx, cy, a, l - 1.1, p - 1.1, h + .3, h + .72, '#b8ab90', '#cfc4ab')
        for _ in range(2): q = rot(cx, cy, a, [(random.uniform(-.3, .3) * l, random.uniform(-.3, .3) * p, 0)])[0]; scatola(q[0], q[1], a, 2, 1.7, h + .7, h + 2, '#a99d86', '#bdb29a')
def schiera(P, dist, prof):
    """case in fila lungo una strada; ogni gruppo di vicini ha la stessa facciata"""
    L = [0]
    for a, b in zip(P, P[1:]): L.append(L[-1] + math.dist(a, b))
    for lato in (-1, 1):
        s = random.uniform(0, 3); gruppo = 0
        while s < L[-1]:
            if gruppo <= 0: gruppo = random.randint(3, 7); tc = random.choice(TET if random.random() < .84 else ARD); mc = random.choice(MUR); h = random.choice([5, 6, 7, 7.8]); lg = random.uniform(5.2, 7.2); pr = prof * random.uniform(.92, 1.1)
            i = max(0, min(len(P) - 2, next((k for k in range(len(L) - 1) if L[k + 1] >= s + lg / 2), len(L) - 2))); a, b = P[i], P[i + 1]; t = (s + lg / 2 - L[i]) / max(.01, L[i + 1] - L[i])
            an = math.atan2(b[1] - a[1], b[0] - a[0]); x, y = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t; o = lato * (dist + pr / 2); cx, cy = x - math.sin(an) * o, y + math.cos(an) * o
            if libero(cx, cy, an, lg * .9, pr * .94): casa_a(cx, cy, an, lg, pr, h, tc, mc); occupa(cx, cy, an, lg, pr); s += lg; gruppo -= 1
            else: s += 1.6; gruppo = 0
for giro, prof in ((0, 8), (1, 7.4)):
    for P, k, ponte in strade:
        if not ponte: schiera(P, LARG[k] / 2 + 1.2 + giro * 15, prof)
# quel che resta: palazzi, poi case sparse, orientati come la strada più vicina
dis = nd.distance_transform_edt(~vie); gyv, gxv = np.gradient(nd.gaussian_filter(dis, 5))
def riempi(l0, l1, p0, p1, h, prove, tipi):
    libere = nd.distance_transform_edt(~occ); ys, xs = np.where(libere > min(l0, p0) * Q * .42); idx = np.random.permutation(len(ys))[:prove]
    for i in idx:
        cx, cy = X0 + xs[i] / Q, Y1 - ys[i] / Q; an = math.atan2(-gyv[ys[i], xs[i]], gxv[ys[i], xs[i]]) + math.pi / 2; an = round(an / (math.pi / 2)) * (math.pi / 2) if random.random() < .5 else an; l, p = random.uniform(l0, l1), random.uniform(p0, p1)
        if libero(cx, cy, an, l, p, .5): casa_a(cx, cy, an, l, p, random.uniform(*h), random.choice(TET + ARD[:1]), random.choice(MUR), random.choice(tipi)); occupa(cx, cy, an, l, p)
riempi(12, 19, 9, 13, (8, 12), 5000, [1, 2, 0]); riempi(7, 10, 6, 8, (5, 8), 9000, [0, 0, 1]); riempi(4.5, 6, 4, 5, (3.5, 5), 12000, [0, 0, 1])
# alberi: fitti nei parchi, qualcuno nei cortili e lungo il fiume
vicoli = ~occ; lib = nd.distance_transform_edt(vicoli); ys, xs = np.where(lib > 2.3 * Q * .5); pr = np.random.permutation(len(ys))[:2600]
for i in pr:
    if occ[ys[i], xs[i]]: continue
    albero(X0 + xs[i] / Q, Y1 - ys[i] / Q, random.uniform(1.2, 2.1)); occ[max(0, ys[i] - 4):ys[i] + 5, max(0, xs[i] - 4):xs[i] + 5] = True
dp = nd.distance_transform_edt(parco); LAGHI = []; radure = np.zeros_like(parco)
for k, c in enumerate(PARCHI):
    m, (mx, my) = quad(*c, 1)
    if k % 2 == 0: LAGHI.append((mx + random.uniform(-6, 6), my + random.uniform(-4, 4), random.uniform(8, 11), random.uniform(5, 7)))
def forma_laghi(b):
    def f(d):
        for x, y, a, c in LAGHI: d.ellipse((gx(x - a - b), gy(y + c + b), gx(x + a + b), gy(y - c - b)), fill=255); d.ellipse((gx(x - b), gy(y + c * 1.5 + b), gx(x + a * 1.5 + b), gy(y - b)), fill=255)
    return f
laghi = carta(forma_laghi(0)) & parco; vlaghi = carta(forma_laghi(3)); sent = np.zeros_like(parco)
for c in PARCHI:
    q, (mx, my) = quad(*c, .95); a = [((q[i][0] + q[(i + 1) % 4][0]) / 2, (q[i][1] + q[(i + 1) % 4][1]) / 2) for i in range(4)]
    sent |= carta(fascia(curva([a[0], (mx + 9, my + 6), a[2]]), 2.2)) | carta(fascia(curva([a[1], (mx - 7, my - 8), a[3]]), 2.2))
sent &= parco & ~vlaghi
rum = nd.gaussian_filter(np.random.rand(GH // 8 + 1, GW // 8 + 1), 1.6); rum = np.kron((rum - rum.min()) / np.ptp(rum), np.ones((8, 8)))[:GH, :GW]
ys, xs = np.where((dp > 2.5) & ~nd.binary_dilation(sent, iterations=4) & ~vlaghi); pr = np.random.permutation(len(ys))[:int(len(ys) * .05)]; pieno = np.zeros_like(parco)
for i in pr:
    x, y = xs[i], ys[i]
    if pieno[y, x] or (rum[y, x] < .5 and dp[y, x] > 12 and random.random() < .93): continue
    r = random.uniform(1.8, 3.1); albero(X0 + x / Q, Y1 - y / Q, r); k = int(r * 1.5 * Q); pieno[max(0, y - k):y + k, max(0, x - k):x + k] = True

# ---------- fiume, argini, ponti, moli, lampioni ----------
def nastro(P, w0, w1, z, col, pez=S):
    n = len(P); v = []
    for i, p in enumerate(P):
        a, b = P[max(0, i - 1)], P[min(n - 1, i + 1)]; l = math.dist(a, b) or 1; nx, ny = -(b[1] - a[1]) / l, (b[0] - a[0]) / l; v += [(p[0] + nx * w0, p[1] + ny * w0, z), (p[0] + nx * w1, p[1] + ny * w1, z)]
    pez.poli(v, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n - 1)], col); return v
nastro(riva, -LF / 2, LF / 2, .12, '#6fa9cc', AC)
for s in (-1, 1):
    a = nastro(riva, s * LF / 2, s * (LF / 2 + 2.2), 2.2, '#efe3c6'); b = nastro(riva, s * LF / 2, s * LF / 2, 0, '#c8b48c')
    v = [q for i in range(len(riva)) for q in (a[2 * i], (a[2 * i][0], a[2 * i][1], 0))]; S.poli(v, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(riva) - 1)], '#cdb990')
    for i in range(3, len(riva) - 3, 5):
        p, q = riva[i], riva[i + 1]; l = math.dist(p, q); x, y = p[0] - (q[1] - p[1]) / l * s * (LF / 2 + 5.5), p[1] + (q[0] - p[0]) / l * s * (LF / 2 + 5.5); gxx, gyy = int(gx(x)), int(gy(y))
        if 0 <= gxx < GW and 0 <= gyy < GH and not (vie | piazza | casa)[gyy, gxx]: albero(x, y, random.uniform(1.6, 2.2))
LAMP = []
def ponte(a, b, k):
    a, b = w3(a), w3(b); an = math.atan2(b[1] - a[1], b[0] - a[0]); mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2; i = min(range(len(riva)), key=lambda j: abs(riva[j][1] - my)); mx = riva[i][0]; my = a[1] + (mx - a[0]) * math.tan(an); L = LF + 12; w = 20
    col = ['#d9c79e', '#c9d6d6', '#d9c79e'][k]; scatola(mx, my, an, L, w, .9, 2.1, col, '#eee3ca')
    for s in (-1, 1): q = rot(mx, my, an, [(0, s * (w / 2 - .5), 0)])[0]; scatola(q[0], q[1], an, L, 1, 2.1, 3.3, col, '#fbf3df')
    n = 3 if LF > 50 else 2
    for j in range(n): q = rot(mx, my, an, [((j - (n - 1) / 2) * LF / (n + .3), 0, 0)])[0]; scatola(q[0], q[1], an, 3, w + 5, 0, 1.5, '#b9a57c')
    for j in range(-2, 3):
        for s in (-1, 1): q = rot(mx, my, an, [(j * L / 5.4, s * (w / 2 - .5), 0)])[0]; LAMP.append((q[0], q[1], 6.4)); asta((q[0], q[1], 3), (q[0], q[1], 6), .25, '#4b4a45')
    if k == 2:   # ponte con le torri: due porte sull'acqua, la passerella in alto sta dietro alla strada
        for s in (-1, 1):
            for t in (-1, 1):
                q = rot(mx, my, an, [(s * LF * .26, t * (w / 2 + 2.2), 0)])[0]; scatola(q[0], q[1], an, 7.5, 5.5, 0, 17, '#e4d6b4'); finestre(q[0], q[1], an, 7.5, 5.5, 3, 17, 2, 4, .8, 2.2); tetto(q[0], q[1], an, 7.5, 5.5, 17, 7, '#6d8794', '#6d8794', .3, True)
                for u in (-1, 1): g = rot(q[0], q[1], an, [(u * 3.6, -2.6, 0)])[0]; tondo(g[0], g[1], .9, .9, 0, 19, 6, '#f1e6cb'); guglia(g[0], g[1], 1.1, 19, 4, '#6d8794', 6)
        q = rot(mx, my, an, [(0, w / 2 + 3, 0)])[0]; scatola(q[0], q[1], an, LF * .52 - 6, 2.4, 12, 14, '#7fb0c4', '#e9f1f0')
        for s in (-1, 1):
            for t in (-1, 1): p0 = rot(mx, my, an, [(s * LF * .3, t * (w / 2 + .6), 0)])[0]; p1 = rot(mx, my, an, [(s * (L / 2 + 3), t * (w / 2 + .6), 0)])[0]; asta((p0[0], p0[1], 13), (p1[0], p1[1], 3), .45, '#7fb0c4')
for k, (a, b) in enumerate(M['ponti']): ponte(a, b, k)
def barca(x, y, a, l, c1, c2):
    P = [(-l / 2, -l * .14, 0), (l * .28, -l * .14, 0), (l / 2, 0, 0), (l * .28, l * .14, 0), (-l / 2, l * .14, 0)]; v = rot(x, y, a, [(p, q, .2) for p, q, _ in P] + [(p, q, 1.7) for p, q, _ in P])
    S.poli(v, [(i, (i + 1) % 5, 5 + (i + 1) % 5, 5 + i) for i in range(5)], c1); S.poli(v[5:], [tuple(range(5))], '#d9b98a'); q = rot(x, y, a, [(-l * .1, 0, 0)])[0]; scatola(q[0], q[1], a, l * .4, l * .17, 1.7, 3.2, '#fbf4e4', c2)
for t, ln, c1, c2 in ((.16, 9, '#a33a2c', '#f3e9d2'), (.86, 12, '#35556b', '#f3e9d2')):
    i = int(t * (len(riva) - 2)); p, q = riva[i], riva[i + 1]; s = random.choice([-1, 1]) * LF * .24; l = math.dist(p, q); barca(p[0] - (q[1] - p[1]) / l * s, p[1] + (q[0] - p[0]) / l * s, math.atan2(q[1] - p[1], q[0] - p[0]) + .1, ln, c1, c2)
for P, k, pon in strade:
    if pon: continue
    for j in range(0, len(P) - 1, 3):
        a, b = P[j], P[j + 1]; l = math.dist(a, b); s = 1 if j % 2 else -1; o = LARG[k] / 2 + .4; x, y = a[0] - (b[1] - a[1]) / l * s * o, a[1] + (b[0] - a[0]) / l * s * o; 
        if not piazza[min(GH - 1, max(0, int(gy(y)))), min(GW - 1, max(0, int(gx(x))))]: LAMP.append((x, y, 5)); asta((x, y, 0), (x, y, 4.6), .2, '#55524a')

# ---------- terreno dipinto: strade chiare, marciapiedi, cortili, prati ----------
c8 = lambda c: np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], float)
T = np.zeros((GH, GW, 3)); T[:] = c8('#dccba4'); rr = rum[..., None]; T = T * (.94 + rr * .1); cort = (~(vie | piazza | casa)) & (rum > .46); T[cort] = c8('#bcc58e') * .97
marc = nd.binary_dilation(vie | piazza, iterations=3); T[marc] = c8('#d9c8a0'); T[vie | piazza] = c8('#f1e8d2'); T[(vie | piazza) & ~nd.binary_erosion(vie | piazza, iterations=2)] = c8('#c9b791'); T[piazza & ~carta(piazze(R - .5))] = c8('#dccfae')
T[parco] = c8('#a9c77c'); T = np.where(parco[..., None], T * (.92 + rr * .16), T); T[parco & ~nd.binary_erosion(parco, iterations=3)] = c8('#7f9a58'); T[sent] = c8('#efe2bf'); T[nd.binary_dilation(laghi, iterations=2) & parco] = c8('#e7dcb8'); T[laghi] = c8('#7db6d2'); T[argine] = c8('#e8d9b4')
img = Image.fromarray(np.clip(T, 0, 255).astype(np.uint8)).resize((GW * 2, GH * 2), Image.BICUBIC).filter(ImageFilter.GaussianBlur(.8)); TEX = f'/tmp/terreno-{FO}.png'; img.save(TEX)

# ---------- scena ----------
K = .1
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = CAMP; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 3; sc.view_settings.view_transform = 'Standard'
wo = bpy.data.worlds.new('w'); sc.world = wo; wo.use_nodes = True; bg = wo.node_tree.nodes['Background']; bg.inputs[0].default_value = (.66, .79, 1, 1); bg.inputs[1].default_value = .66
def materiale(nome, ruv=.85, attr=True, tex=None):
    m = bpy.data.materials.new(nome); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = ruv
    if tex: n = nt.nodes.new('ShaderNodeTexImage'); n.image = bpy.data.images.load(tex); nt.links.new(n.outputs[0], b.inputs['Base Color'])
    elif attr: n = nt.nodes.new('ShaderNodeVertexColor'); n.layer_name = 'col'; nt.links.new(n.outputs[0], b.inputs['Base Color'])
    return m
mS, mF, mA, mT, mW = materiale('solidi'), materiale('vetri', .3), materiale('foglie', .9), materiale('terra', .95, tex=TEX), materiale('acqua', .28)
nt = mW.node_tree; nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.1; nz.inputs['Detail'].default_value = 4; bu = nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .6; bu.inputs['Distance'].default_value = .12
tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 2.6, 1); nt.links.new(tc.outputs['Object'], mp.inputs[0]); n2 = nt.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = .55; n2.inputs['Detail'].default_value = 3; rp = nt.nodes.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position = .36; rp.color_ramp.elements[0].color = (*lin('#5f9abb'), 1); rp.color_ramp.elements[1].position = .66; rp.color_ramp.elements[1].color = (*lin('#8fc2d6'), 1); nt.links.new(mp.outputs[0], n2.inputs['Vector']); nt.links.new(n2.outputs[0], rp.inputs[0]); nt.links.new(rp.outputs[0], nt.nodes['Principled BSDF'].inputs['Base Color']); nt.links.new(mp.outputs[0], nz.inputs['Vector']); nt.links.new(nz.outputs[0], bu.inputs['Height']); nt.links.new(bu.outputs[0], nt.nodes['Principled BSDF'].inputs['Normal'])
ogg = [S.mesh('solidi', mS), AL.mesh('alberi', mA, True), AC.mesh('acqua', mW)]; vetri = FI.mesh('vetri', mF)
me = bpy.data.meshes.new('terra'); me.from_pydata([(X0, Y0, 0), (X1, Y0, 0), (X1, Y1, 0), (X0, Y1, 0)], [], [(0, 1, 2, 3)]); uv = me.uv_layers.new(); uv.data.foreach_set('uv', [0, 0, 1, 0, 1, 1, 0, 1]); te = bpy.data.objects.new('terra', me); me.materials.append(mT); sc.collection.objects.link(te)
for o in ogg + [vetri, te]: o.scale = (K, K, K)
su = bpy.data.lights.new('s', 'SUN'); su.energy = 2.75; su.color = (1, .94, .82); su.angle = math.radians(5); so = bpy.data.objects.new('s', su); so.rotation_euler = (math.radians(42), 0, math.radians(-52)); sc.collection.objects.link(so)
TW, TH = W + 2 * BX, H + 2 * BY; cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = max(TW, TH) * K; cam.clip_end = 500; co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
mir = (W / 2 * K, -(H / 2) / SE * K, 0); co.location = (mir[0], mir[1] - 150 * CE, 150 * SE); co.rotation_euler = (math.radians(90) - EL, 0, 0)
sc.render.resolution_x, sc.render.resolution_y = round(TW * PX), round(TH * PX); sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = f'/tmp/citta-{FO}.png'
print('facce', len(S.f), len(FI.f), len(AL.f), sc.render.resolution_x, sc.render.resolution_y, flush=True)
json.dump({'camini': [[round(x, 1), round(-(y * SE + z * CE), 1)] for x, y, z in CAMINI]}, open(f'/tmp/camini-{FO}.json', 'w')); print('camini', open(f'/tmp/camini-{FO}.json').read())
bpy.ops.render.render(write_still=True)
# notte: solo ciò che fa luce, il resto è nero (serve a coprire le finestre dietro ai tetti)
bg.inputs[1].default_value = 0; su.energy = 0
for m in (mS, mA, mT, mW): m.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = 0; [m.node_tree.links.remove(l) for l in list(m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].links)]; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0, 0, 0, 1)
acc = FI.c; caldi = [(1, .62, .22), (1, .74, .36), (1, .5, .16)]; FI.c = [random.choice(caldi) if random.random() < .42 else (0, 0, 0) for _ in acc]
bpy.data.objects.remove(vetri); nt = mF.node_tree; b = nt.nodes['Principled BSDF']; col = next(n for n in nt.nodes if n.type == 'VERTEX_COLOR'); nt.links.new(col.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 1; v2 = FI.mesh('vetri2', mF); v2.scale = (K, K, K)
sc.cycles.samples = 6; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 0; sc.render.filepath = f'/tmp/notte-{FO}.png'; bpy.ops.render.render(write_still=True)
json.dump([[x, -(y * SE + z * CE)] for x, y, z in LAMP], open(f'/tmp/lampioni-{FO}.json', 'w'))
