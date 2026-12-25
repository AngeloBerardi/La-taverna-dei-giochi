"""Forme di base per il mondo della Taverna (coordinate three.js: x destra, y alto, z verso chi guarda).
Ogni pezzo finisce in un gruppo con colore per vertice e un codice (come lo tratta lo shader)."""
import numpy as np, math, random
INT, EST, FOGLIA, FUOCO, LUCINA, CIELO = 0, 50, 100, 150, 200, 250   # interno, esterno (neve sopra), foglie, finestre accese, lampadine, vetri sul cielo
G = {}          # gruppo -> dict(v,f,c,k)
gruppo = ['cortile']; codice = [EST]
rnd = random.Random(5)
def hexc(h): return np.array([(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255])
def var(c, a=.08):
    if isinstance(c, int): ult[0] = c
    c = hexc(c) if isinstance(c, int) else np.array(c, float); k = 1 + rnd.uniform(-a, a); return np.clip(c * k + rnd.uniform(-a, a) * .12, 0, 1)
def rot(rx=0, ry=0, rz=0):
    cx, sx, cy, sy, cz, sz = math.cos(rx), math.sin(rx), math.cos(ry), math.sin(ry), math.cos(rz), math.sin(rz)
    X = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]); Y = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]); Z = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
    return Y @ X @ Z
ult = [0x8a5a30]     # ultimo colore chiesto: da li' si capisce il materiale
def materia(h, cod):
    if cod == FOGLIA: return 6
    if cod in (FUOCO, LUCINA, CIELO): return 0
    r, g_, b = hexc(h); M, m = max(r, g_, b), min(r, g_, b); s = (M - m) / (M + 1e-9); hue = 0 if M == m else (60 * ((g_ - b) / (M - m)) if M == r else 60 * ((b - r) / (M - m)) + 120 if M == g_ else 60 * ((r - g_) / (M - m)) + 240) % 360
    if h in (0xe6c88e, 0xd8a862): return 3
    if h in (0xe8b03a, 0x34343e, 0x2a2a30): return 7
    if gruppo[0] == 'terra': return 5
    if gruppo[0] in ('tetto', 'muri') and (hue < 16 or hue > 345 or 170 < hue < 200) and s > .45 and M > .3: return 4
    if s < .24 and M > .35: return 2
    if 14 <= hue <= 38 and s > .3 and M < .82: return 1
    if hue < 14 and M < .45: return 1
    return 0
pila = [(np.eye(3), np.zeros(3))]
class in_:
    """sistema di riferimento locale: with in_(x,y,z,ry=..):"""
    def __init__(s, x=0, y=0, z=0, rx=0, ry=0, rz=0, k=1): s.m = (rot(rx, ry, rz) * k, np.array([x, y, z], float))
    def __enter__(s): M, t = pila[-1]; pila.append((M @ s.m[0], M @ s.m[1] + t))
    def __exit__(s, *a): pila.pop()
deforma = [None]
def metti(v, f, col, liscio=False, cod=None):
    """v Nx3, f lista di facce, col colore unico o per vertice"""
    g = G.setdefault(gruppo[0], dict(v=[], f=[], c=[], k=[], s=[], m=[], n=0)); v = np.asarray(v, float); M, t = pila[-1]; asse_ = int(np.argmax(np.abs(M[:, int(np.argmax(v.max(0) - v.min(0)))]))); v = v @ M.T + t
    if isinstance(col, int): ult[0] = col
    if deforma[0] is not None: v = deforma[0](v)
    c = hexc(col) if isinstance(col, int) else np.asarray(col, float)
    if c.ndim == 1: c = np.repeat(c[None], len(v), 0)
    n = g['n']; g['m'].append(np.full(len(v), materia(ult[0], codice[0] if cod is None else cod) + 16 * asse_)); g['v'].append(v); g['c'].append(c); g['k'].append(np.full(len(v), codice[0] if cod is None else cod)); g['f'] += [tuple(n + i for i in q) for q in f]; g['s'] += [liscio] * len(f); g['n'] += len(v)
def linee(h, c, passo):
    n = max(1, int(math.ceil((2 * h - 2 * c) / passo))); return [-h] + list(np.linspace(-h + c, h - c, n + 1)) + [h]
def box(w, h, d, x=0, y=0, z=0, col=0x8a5a30, r=.05, passo=1.1, rx=0, ry=0, rz=0, a=.08, sotto=True, cod=None):
    """scatola con spigoli arrotondati, suddivisa per ricevere la luce"""
    H = np.array([w, h, d]) / 2; r = min(r, H.min() * .45); L = [linee(H[i], r, passo) for i in range(3)]; V = []; F = []; idx = {}
    def vid(p):
        k = tuple(np.round(p, 5))
        if k not in idx:
            q = np.clip(p, -H + r, H - r); e = p - q; l = np.linalg.norm(e); idx[k] = len(V); V.append(q + (e / l * r if l > 1e-9 else 0))
        return idx[k]
    for ax in range(3):
        b, c = (ax + 1) % 3, (ax + 2) % 3
        for s in (-1, 1):
            if not sotto and ax == 1 and s == -1: continue
            for i in range(len(L[b]) - 1):
                for j in range(len(L[c]) - 1):
                    q = []
                    for (u, vv) in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)):
                        p = np.zeros(3); p[ax] = s * H[ax]; p[b] = L[b][u]; p[c] = L[c][vv]; q.append(vid(p))
                    if s < 0: q.reverse()
                    if len(set(q)) > 2: F.append(q)
    with in_(x, y, z, rx, ry, rz): metti(V, F, var(col, a), True, cod)
def asse(w, h, d, x=0, y=0, z=0, col=0x8a5a30, rx=0, ry=0, rz=0, a=.1, cod=None):
    """scatola semplice (24 vertici alla fine): per i pezzi piccoli e ripetuti"""
    v = [(sx * w / 2, sy * h / 2, sz * d / 2) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]
    with in_(x, y, z, rx, ry, rz): metti(v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], var(col, a), False, cod)
def giro(prof, n=14, x=0, y=0, z=0, col=0x8a5a30, rx=0, ry=0, rz=0, a=.06, liscio=True, k=(1, 1, 1), smerlo=0, cod=None, arco=None):
    """solido di rotazione da un profilo [(raggio, altezza)]"""
    V = []; F = []; m = len(prof); tot = 2 * math.pi if arco is None else arco; nn = n if arco is None else n + 1
    for i in range(nn):
        an = i / n * tot
        for (r, h) in prof: rr = r * (1 + smerlo * (i % 2)); V.append((math.sin(an) * rr * k[0], h * k[1], math.cos(an) * rr * k[2]))
    for i in range(n):
        j = (i + 1) % nn
        for q in range(m - 1):
            A, B, C, D = i * m + q, j * m + q, j * m + q + 1, i * m + q + 1
            if prof[q][0] < 1e-6: F.append((A, C, D))
            elif prof[q + 1][0] < 1e-6: F.append((A, B, D))
            else: F.append((A, B, C, D))
    with in_(x, y, z, rx, ry, rz): metti(V, F, var(col, a), liscio, cod)
def cil(r0, r1, h, x=0, y=0, z=0, col=0x8a5a30, n=12, **k): giro([(0, 0), (r0, 0), (r0 * .5 + r1 * .5, h / 2), (r1, h), (0, h)] if h > 1.4 else [(0, 0), (r0, 0), (r1, h), (0, h)], n, x, y, z, col, liscio=False if n < 9 else k.pop('liscio', False), **{q: w for q, w in k.items() if q != 'liscio'})
def cono(r, h, x=0, y=0, z=0, col=0x8a5a30, n=10, **k): giro([(0, 0), (r, 0), (0, h)], n, x, y, z, col, liscio=False, **k)
def tra(a, b, r, col=0x8a5a30, n=8, cod=None):
    a = np.array(a, float); b = np.array(b, float); d = b - a; L = np.linalg.norm(d); d /= L
    ry = math.atan2(d[0], d[2]); rx = math.acos(max(-1, min(1, d[1]))); giro([(0, 0), (r, 0), (r, L), (0, L)], n, *a, col, rx=rx, ry=ry, liscio=False, cod=cod)
_ico = {}
def ico(sub):
    if sub in _ico: return _ico[sub]
    t = (1 + 5 ** .5) / 2; v = [np.array(p, float) / math.hypot(1, t) for p in [(-1, t, 0), (1, t, 0), (-1, -t, 0), (1, -t, 0), (0, -1, t), (0, 1, t), (0, -1, -t), (0, 1, -t), (t, 0, -1), (t, 0, 1), (-t, 0, -1), (-t, 0, 1)]]
    f = [(0, 11, 5), (0, 5, 1), (0, 1, 7), (0, 7, 10), (0, 10, 11), (1, 5, 9), (5, 11, 4), (11, 10, 2), (10, 7, 6), (7, 1, 8), (3, 9, 4), (3, 4, 2), (3, 2, 6), (3, 6, 8), (3, 8, 9), (4, 9, 5), (2, 4, 11), (6, 2, 10), (8, 6, 7), (9, 8, 1)]
    for _ in range(sub):
        c = {}; nf = []
        def mid(a, b):
            k = (min(a, b), max(a, b))
            if k not in c: m = v[a] + v[b]; c[k] = len(v); v.append(m / np.linalg.norm(m))
            return c[k]
        for a, b, d in f: x, y, z = mid(a, b), mid(b, d), mid(d, a); nf += [(a, x, z), (b, y, x), (d, z, y), (x, y, z)]
        f = nf
    _ico[sub] = (np.array(v), f); return _ico[sub]
def palla(r, x=0, y=0, z=0, col=0x8a5a30, sub=2, k=(1, 1, 1), bozzo=0, a=.06, liscio=True, cod=None, ombra=0, ry=0):
    """sfera; bozzo = irregolarità; ombra = più scura sotto (chiome)"""
    v, f = ico(sub); s = rnd.random() * 50; w = v.copy()
    if bozzo: w = w * (1 + bozzo * (np.sin(v[:, 0] * 5 + s) * np.cos(v[:, 1] * 4.3 + s * 2) + .6 * np.sin(v[:, 2] * 7.1 + s * 3)))[:, None]
    c = np.repeat(var(col, a)[None], len(v), 0)
    if ombra: c = c * (1 - ombra * .5 + ombra * .5 * v[:, 1:2])
    with in_(x, y, z, ry=ry): metti(w * r * np.array(k), f, np.clip(c, 0, 1), liscio, cod)
def anello(R, r, x=0, y=0, z=0, col=0x2a2a30, n=20, m=6, rx=0, ry=0, rz=0, arco=2 * math.pi, k=(1, 1, 1), cod=None):
    V = []; F = []; chiuso = arco > 6.28; nn = n if chiuso else n + 1
    for i in range(nn):
        a = i / n * arco
        for j in range(m): b = j / m * 2 * math.pi; V.append((math.cos(a) * (R + r * math.cos(b)) * k[0], math.sin(a) * (R + r * math.cos(b)) * k[1], r * math.sin(b)))
    for i in range(n):
        for j in range(m): q = (i + 1) % nn; F.append((i * m + j, q * m + j, q * m + (j + 1) % m, i * m + (j + 1) % m))
    with in_(x, y, z, rx, ry, rz): metti(V, F, var(col, .04), True, cod)
def lastra(pts, sp, x=0, y=0, z=0, col=0x8a5a30, rx=0, ry=0, rz=0, a=.06, cod=None):
    """poligono convesso (x,y) estruso lungo z"""
    n = len(pts); V = [(p[0], p[1], sp / 2) for p in pts] + [(p[0], p[1], -sp / 2) for p in pts]
    F = [tuple(range(n)), tuple(reversed(range(n, 2 * n)))] + [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)]
    with in_(x, y, z, rx, ry, rz): metti(V, F, var(col, a), False, cod)
def piano(x0, x1, z0, z1, passo, fy, fc, tieni=None):
    nx = int((x1 - x0) / passo) + 1; nz = int((z1 - z0) / passo) + 1; V = []; C = []; F = []; ok = {}
    for i in range(nx + 1):
        for j in range(nz + 1):
            x = x0 + (x1 - x0) * i / nx; z = z0 + (z1 - z0) * j / nz
            if tieni and not tieni(x, z): continue
            ok[i, j] = len(V); V.append((x, fy(x, z), z)); C.append(fc(x, z))
    for i in range(nx):
        for j in range(nz):
            q = [ok.get(p) for p in ((i, j), (i, j + 1), (i + 1, j + 1), (i + 1, j))]
            if None not in q: F.append(tuple(q))
    metti(V, F, np.array(C), True)
