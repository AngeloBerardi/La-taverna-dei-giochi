# Le terre di Terre di Cascata in Blender: cinque habitat in rilievo visti dall'alto, a tessera intera e a mezza tessera.
# Uso: terre.py CARTELLA [nome ...]   nomi: M0..M2 (tessera intera, tre varianti) e M-0a..M-5b (mezza tessera sui lati r..r+2, due varianti)
# La luce viene sempre da in alto a sinistra: non si gira mai l'immagine, si disegna una mezza tessera per ognuna delle sei posizioni e la vista
# ne accosta due. Il confine tra le due metà è una curva sola per ogni direzione (`curva_taglio`), così ogni coppia di habitat combacia.
# Inquadratura: camera a 55°, il terreno è allungato in profondità perché l'esagono resti regolare; raggio = 150 px, centro a 150,218 in 300x384.
import sys, os, math, random, bpy, bmesh
QUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(QUI, '..', 'forgia3d'))
from mathutils import Vector, noise
from base import *
from base import _nuovo

INCL = 55; SY = 1 / math.sin(math.radians(INCL)); Z = 150; W, H = 300, 384; CY = 218
RAGGIO = 1.012
rnd = random.Random(1)

# ---------------- forma ----------------
def curva_taglio(k, t):
    """scostamento del confine dalla retta, t da -1 a 1 lungo il lato; ai vertici è zero"""
    f = (k * 1.9 + .6)
    return (1 - t * t) * (.075 * math.sin(t * 4.1 + f) + .035 * math.sin(t * 9.3 + f * 2.3))

class Zona:
    """dove può stare un habitat: tutto l'esagono (r None) o la metà che copre i lati r, r+1, r+2"""
    def __init__(s, r=None):
        s.r = r
        if r is None: return
        a = math.radians((r + 1) * 60); s.k = (r + 1) % 3; s.v = 1 if (r + 1) % 6 < 3 else -1
        b = math.radians(s.k * 60); s.n = (math.cos(b), math.sin(b)); s.d = (-s.n[1], s.n[0])
    def dal_taglio(s, x, y):
        if s.r is None: return 9
        t = x * s.d[0] + y * s.d[1]
        return s.v * (x * s.n[0] + y * s.n[1] - curva_taglio(s.k, max(-1, min(1, t))))
    def dal_bordo(s, x, y):
        return min(RAGGIO * .866 - (x * math.cos(math.radians(60 * i)) + y * math.sin(math.radians(60 * i))) for i in range(6))
    def dentro(s, x, y, m=0, mt=None):
        return s.dal_bordo(x, y) >= m and s.dal_taglio(x, y) >= (m if mt is None else mt)
    def contorno(s, m=0, mt=0):
        """punti del contorno in senso antiorario; m restringe verso il centro, mt allontana dal taglio"""
        R = RAGGIO - m * 1.1547
        if s.r is None: return [(R * math.cos(math.radians(60 * i - 30)), R * math.sin(math.radians(60 * i - 30))) for i in range(6)]
        P = [(R * math.cos(math.radians(60 * (s.r + j) - 30)), R * math.sin(math.radians(60 * (s.r + j) - 30))) for j in range(4)]
        fine, inizio = P[-1], P[0]
        for i in range(1, 30):
            t = i / 30; x = fine[0] + (inizio[0] - fine[0]) * t; y = fine[1] + (inizio[1] - fine[1]) * t
            u = x * s.d[0] + y * s.d[1]; c = curva_taglio(s.k, max(-1, min(1, u))) + s.v * mt * min(1, 6 * min(t, 1 - t))
            P.append((u * s.d[0] + c * s.n[0], u * s.d[1] + c * s.n[1]))
        return P

def suolo(z, m, alto=0, spess=.03, dentro=0, mt=0, smusso=0):
    poligono(m, [(x, y * SY) for x, y in z.contorno(dentro, mt)], spess, (0, 0, alto - spess), smusso=smusso)

def sparsi(z, n, passo, m, mt=None, centro=0, evita=(), giri=70):
    """punti a caso distanti almeno `passo`, a distanza m dal bordo; centro = raggio da lasciare libero per i dischi"""
    out = []
    for _ in range(n * giri):
        x, y = rnd.uniform(-1, 1), rnd.uniform(-1, 1)
        if not z.dentro(x, y, m, mt) or x * x + y * y < centro * centro: continue
        if any((x - a) ** 2 + (y - b) ** 2 < d * d for a, b, d in evita): continue
        if all((x - a) ** 2 + (y - b) ** 2 >= passo * passo for a, b in out):
            out.append((x, y))
            if len(out) >= n: break
    return sorted(out, key=lambda p: -p[1])

_mesh = {}
def copia(nome, crea, loc, sc=1, rot=0, m=None):
    """un modello si costruisce una volta sola e poi si ripete"""
    if nome not in _mesh:
        o = crea(); _mesh[nome] = o.data; bpy.data.objects.remove(o)
    o = bpy.data.objects.new(nome, _mesh[nome]); bpy.context.scene.collection.objects.link(o)
    o.location = (loc[0], loc[1] * SY, loc[2]); o.scale = (sc,) * 3 if not isinstance(sc, tuple) else sc; o.rotation_euler = (0, 0, rot)
    if m:
        o.material_slots[0].link = 'OBJECT'; o.material_slots[0].material = m
    return o

# ---------------- foresta ----------------
VERDI = ('#2f7a34', '#3b8c38', '#256a35', '#4c9a3c', '#1f5c36')
def chioma(i):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1)
    for v in bm.verts:
        p = v.co.copy(); s = Vector((i * 3.1, -i * 1.7, i))
        g = noise.noise(p * 1.9 + s) * .22 + abs(noise.noise(p * 5.2 + s)) * .26
        v.co *= .86 + g
    return _nuovo('chioma', bm, mat('#2f7a34'), liscio=True)
def abete():
    bm = bmesh.new(); L = 11
    for j, (z0, r, h) in enumerate(((.0, .62, .9), (.5, .5, .8), (.98, .36, .8))):
        base = [bm.verts.new((math.cos(2 * math.pi * i / (2 * L)) * r * (1 if i % 2 else .74), math.sin(2 * math.pi * i / (2 * L)) * r * (1 if i % 2 else .74), z0 + (0 if i % 2 else .07))) for i in range(2 * L)]
        cima = bm.verts.new((0, 0, z0 + h)); sotto = bm.verts.new((0, 0, z0 + .12))
        for i in range(2 * L): bm.faces.new((base[i], base[(i + 1) % (2 * L)], cima)); bm.faces.new((base[(i + 1) % (2 * L)], base[i], sotto))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return _nuovo('abete', bm, mat('#1d5638'))

def foresta(z):
    suolo(z, mat('#1f5527', .95, grana=.25, scala=5))
    grandi = sparsi(z, 46, .2, .12, .09, giri=160)
    for i, (x, y) in enumerate(grandi):
        if i % 5 == 2: copia('abete', abete, (x, y, 0), rnd.uniform(.27, .33), rnd.uniform(0, 6), mat(('#1c5a3c', '#236846')[i % 2], .85, grana=.12, scala=3))
        else:
            r = rnd.uniform(.12, .165)
            copia('chioma%d' % (i % 3), lambda: chioma(i % 3), (x, y, r * .95), (r, r, r * 1.05), rnd.uniform(0, 6), mat(VERDI[rnd.randrange(5)], .85, grana=.2, scala=3.4))
    for i, (x, y) in enumerate(sparsi(z, 30, .1, .05, .05, evita=[(a, b, .14) for a, b in grandi])):
        r = rnd.uniform(.045, .07)
        copia('chioma%d' % (i % 3), lambda: chioma(i % 3), (x, y, r * .7), r, rnd.uniform(0, 6), mat(('#63ab42', '#3b8c38')[i % 2], .85, grana=.18, scala=3.4))

# ---------------- montagna ----------------
def picco(x, y, r, h, seme, col, neve):
    """picco a facce con creste; sopra una quota irregolare c'è la neve"""
    q = random.Random(seme); lati = 9; liv = [(0, 1.0), (.2, .84), (.42, .62), (.62, .43), (.8, .24), (1, .03)]; an = []
    storto = (q.uniform(-.12, .12) * r, q.uniform(-.05, .12) * r)
    for k, (t, s) in enumerate(liv):
        an.append([Vector((math.cos(2 * math.pi * i / lati + (k % 2) * .35) * r * s * (1 + (.2 if i % 3 == 0 else -.1) * (1 - t)) * q.uniform(.9, 1.1) + storto[0] * t,
                           math.sin(2 * math.pi * i / lati + (k % 2) * .35) * r * s * (1 + (.2 if i % 3 == 0 else -.1) * (1 - t)) * q.uniform(.9, 1.1) + storto[1] * t,
                           h * t + (q.uniform(-.05, .05) * h if 0 < k < 5 else 0))) for i in range(lati)])
    for parte in (0, 1):
        bm = bmesh.new()
        for k in range(5):
            for i in range(lati):
                j = (i + 1) % lati
                for tri in ((an[k][i], an[k][j], an[k + 1][i]), (an[k + 1][i], an[k][j], an[k + 1][j])):
                    alto = sum(p.z for p in tri) / 3 / h
                    if (alto > neve + (.16 if i % 2 else -.05)) == bool(parte): bm.faces.new([bm.verts.new(p) for p in tri])
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0005); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        _nuovo('picco', bm, mat('#fbfdff', .55, grana=.04, scala=4) if parte else mat(col, .9, grana=.17, scala=5), loc=(x, y * SY, -.01))
def masso(i):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1)
    for v in bm.verts: v.co *= 1 + noise.noise(v.co * 1.7 + Vector((i, i * 2, 0))) * .5
    for v in bm.verts: v.co.z *= .75
    return _nuovo('masso', bm, mat('#8d939d'))
def montagna(z):
    suolo(z, mat('#a3a7ad', .95, grana=.2, scala=5))
    if z.r is None: ang = [rnd.uniform(-.3, .3) + i * 2 * math.pi / 5 + .3 for i in range(5)]
    else: ang = [math.radians((z.r + 1) * 60 + a + rnd.uniform(-6, 6)) for a in (-62, -4, 55)]
    posti = []
    for i, a in enumerate(ang):
        d = rnd.uniform(.5, .56); g = i % 2 == 0
        r = rnd.uniform(.35, .39) if g else rnd.uniform(.28, .32)
        x, y = d * math.cos(a), d * math.sin(a) - .05
        while z.dal_taglio(x, y) < r * .66 and z.r is not None: x += z.v * z.n[0] * .02; y += z.v * z.n[1] * .02
        posti.append((x, y, r, rnd.uniform(.72, .88) if g else rnd.uniform(.5, .62), g))
    for i, (x, y, r, h, g) in enumerate(sorted(posti, key=lambda p: -p[1])):
        picco(x, y, r, h, rnd.randrange(999), ('#7d8592', '#8b929d', '#737b89')[i % 3], .5 if g else .6)
    ev = [(x, y, r * .95) for x, y, r, h, g in posti]
    for i, (x, y) in enumerate(sparsi(z, 16, .13, .07, .06, evita=ev)):
        r = rnd.uniform(.035, .085); copia('masso%d' % (i % 3), lambda: masso(i % 3), (x, y, r * .3), r, rnd.uniform(0, 6), mat(('#c3c7cc', '#8d939d', '#aab0b8')[i % 3], .9, grana=.14, scala=2))
    for x, y in sparsi(z, 4, .2, .1, .1, evita=ev): copia('abete', abete, (x, y, 0), rnd.uniform(.12, .15), 0, mat('#2c6147', .85))

# ---------------- prateria ----------------
def ciuffo_():
    bm = bmesh.new(); q = random.Random(4)
    for i in range(11):
        a = i * 2 * math.pi / 11 + q.uniform(-.2, .2); inc = q.uniform(.15, .75); L = q.uniform(.75, 1.1)
        p = Vector((math.cos(a) * .12, math.sin(a) * .12, 0)); c = Vector((math.cos(a) * inc, math.sin(a) * inc, L)); lat = Vector((-math.sin(a), math.cos(a), 0)) * .085
        m1 = p.lerp(c, .55) + Vector((0, 0, .13)); v = [bm.verts.new(x) for x in (p - lat, p + lat, m1 + lat * .8, m1 - lat * .8, c)]
        bm.faces.new((v[0], v[1], v[2], v[3])); bm.faces.new((v[3], v[2], v[4]))
    return _nuovo('ciuffo', bm, mat('#e0b23a'))
def prateria(z):
    suolo(z, mat('#dcb52c', .95, grana=.16, scala=3.2))
    # l'erba piegata dal vento: onde di toni chiari e scuri
    for i, (x, y) in enumerate(sparsi(z, 150, .068, .04, .03, giri=40)):
        onda = math.sin(x * 5.5 + y * 9 + math.sin(x * 4) * 1.2)
        col = '#fbe07c' if onda > .45 else '#ecc840' if onda > -.25 else '#c9982a'
        copia('ciuffo', ciuffo_, (x, y, 0), rnd.uniform(.085, .125), rnd.uniform(0, 6), mat(col, .8))
    for i, (x, y) in enumerate(sparsi(z, 5, .3, .13, .12, centro=.35)):
        r = rnd.uniform(.055, .08); copia('chioma%d' % (i % 3), lambda: chioma(i % 3), (x, y, r * .7), (r * 1.25, r * 1.1, r), 0, mat(('#a3a83a', '#8c9a34')[i % 2], .9, grana=.2, scala=3))
    for i, (x, y) in enumerate(sparsi(z, 9, .2, .08, .07, centro=.3)):
        palla(mat(('#ffffff', '#f0603a', '#fff6d0')[i % 3], .5), (x, y * SY, .1), .021, sc=(1, 1, .7), sub=2)

# ---------------- palude ----------------
def macchia(m, x, y, rx, ry, alto, spess, seme, n=26, irr=.16):
    q = Vector((seme * 1.31, seme * .7, 0))
    P = []
    for i in range(n):
        a = 2 * math.pi * i / n; k = 1 + noise.noise(Vector((math.cos(a), math.sin(a), 0)) * 1.3 + q) * irr * 2.4
        P.append((x + math.cos(a) * rx * k, (y + math.sin(a) * ry * k) * SY))
    poligono(m, P, spess, (0, 0, alto - spess), smusso=0)
def canna(x, y, h, spiga):
    inc = rnd.uniform(-.16, .16)
    cil(mat('#3f7d2c', .8), (x + math.sin(inc) * h / 2, y * SY, h / 2), .009, h, 5, r2=.004, rot=(0, inc, 0), smusso=0)
    if spiga: cil(mat('#6b3d1c', .9), (x + math.sin(inc) * h * .86, y * SY, h * .86), .021, .1, 8, rot=(0, inc, 0), smusso=.008)
def palude(z):
    suolo(z, mat('#66b43a', .95, grana=.18, scala=4))
    if z.r is None: posti = [(.5 * math.cos(a), .5 * math.sin(a), .27, .17) for a in (.35, 1.75, 3.2, 4.5, 5.55)]
    else:
        b = math.radians((z.r + 1) * 60); posti = [(.58 * math.cos(b + a), .58 * math.sin(b + a), .25, .165) for a in (-.93, .03, .95)]
    ev = []
    for i, (x, y, rx, ry) in enumerate(posti):
        x += rnd.uniform(-.04, .04); y += rnd.uniform(-.04, .04); s = rnd.randrange(99)
        while z.dal_taglio(x, y) < .2: x += z.v * z.n[0] * .02; y += z.v * z.n[1] * .02
        macchia(mat('#4c9a35', .95, grana=.1), x, y, rx * 1.16, ry * 1.2, .005 + i * .0006, .01, s)
        macchia(mat('#37b3ae', .12, .1, grana=.05, scala=3), x, y, rx, ry, .011 + i * .0006, .01, s)
        macchia(mat('#238f98', .1, .1), x + .01, y + .01, rx * .62, ry * .58, .015 + i * .0002, .006, s)
        ev.append((x, y, .2))
        for k in range(2):
            a = rnd.uniform(0, 6); macchia(mat('#a9e05a', .6), x + math.cos(a) * rx * .5, y + math.sin(a) * ry * .5, .042, .034, .02 + k * .002, .008, k, 12, .06)
        palla(mat(('#ffffff', '#ffb3d1')[i % 2], .4), (x + math.cos(a) * rx * .5, (y + math.sin(a) * ry * .5) * SY, .034), .024, sub=2)
        a0 = rnd.uniform(.4, 2.6)
        for k in range(7):
            a = a0 + k * .22; px, py = x + math.cos(a) * rx * 1.02, y + math.sin(a) * ry * 1.05
            if z.dentro(px, py, .03, .03): canna(px, py, rnd.uniform(.2, .32), k % 2 == 0)
    for i, (x, y) in enumerate(sparsi(z, 60, .085, .04, .03, evita=ev)):
        copia('ciuffo', ciuffo_, (x, y, 0), rnd.uniform(.06, .095), rnd.uniform(0, 6), mat(('#4f9f2e', '#93cf4c', '#3f8c2a')[i % 3], .8))

# ---------------- fiume ----------------
def onda(x, y, L, m):
    P = []; n = 9
    for i in range(n): t = i / (n - 1); P.append((x + (t - .5) * L, (y + math.sin(t * math.pi) * L * .2) * SY))
    for i in range(n - 1, -1, -1): t = i / (n - 1); P.append((x + (t - .5) * L, (y + math.sin(t * math.pi) * L * .2 - math.sin(t * math.pi) * .02 - .003) * SY))
    poligono(m, P, .004, (0, 0, .004), smusso=0)
def fiume(z):
    acqua = '#1b6fc6'
    if z.r is None: suolo(z, mat(acqua, .16, .05, grana=.2, scala=2.2))
    else:
        suolo(z, mat('#e2cd92', .95, grana=.12, scala=8), 0)
        suolo(z, mat('#7cc7f2', .2, .05), .006, .02, mt=.05)
        suolo(z, mat(acqua, .16, .05, grana=.2, scala=2.2), .012, .02, mt=.1)
        for i, (x, y) in enumerate(sparsi(z, 200, .05, .02, .0)):
            if z.dal_taglio(x, y) < .055: copia('masso%d' % (i % 3), lambda: masso(i % 3), (x, y, .008), rnd.uniform(.018, .036), rnd.uniform(0, 6), mat(('#c9c2b0', '#9a9a98', '#f0e6cc')[i % 3], .9))
    def alto(o): o.location.z += .012; return o
    chiaro, scuro = mat('#8fd0fb', .3, emit='#8fd0fb', forza=.25), mat('#1766bb', .2)
    posti = sparsi(z, 34, .16, .08, .19)
    for i, (x, y) in enumerate(posti):
        onda(x, y, rnd.uniform(.13, .24), chiaro if i % 3 else scuro); alto(bpy.context.scene.collection.objects[-1])
    sassi = sparsi(z, 5 if z.r is None else 3, .42, .16, .22, centro=.42)
    for i, (x, y) in enumerate(sassi):
        # niente schiuma tutt'intorno: un sasso cerchiato di bianco sembra un occhio; solo una scia corta sotto
        onda(x + .02, y - .1, .2, chiaro); alto(bpy.context.scene.collection.objects[-1])
        r = rnd.uniform(.06, .085); copia('masso%d' % (i % 3), lambda: masso(i % 3), (x, y, .02), (r, r * .9, r), rnd.uniform(0, 6), mat(('#a9a596', '#bdb7a4')[i % 2], .9, grana=.15, scala=2))
        a = rnd.uniform(0, 6.28)
        for k in range(i % 3):
            b = a + k * rnd.uniform(1.0, 1.7); q = r * rnd.uniform(.35, .62); d = r + q * .7
            copia('masso%d' % (k + 1), lambda: masso(k + 1), (x + math.cos(b) * d, y + math.sin(b) * d * .8, .02), q, b, mat(('#c4bfae', '#a9a596')[k % 2], .9))

HAB = {'M': montagna, 'F': foresta, 'P': prateria, 'W': palude, 'R': fiume}

def luci():
    sole(-42, 40, 3.5, (1.0, .95, .85), 6)
    sole(60, 30, .7, (.7, .8, 1.0), 30)

def scatto(nome, cartella):
    global rnd
    rnd = random.Random(sum(ord(c) * 31 ** i for i, c in enumerate(nome)))
    h = nome[0]; z = Zona(int(nome[2]) if '-' in nome else None)
    sc = scena(W, H, 40); _mesh.clear()
    sc.world.node_tree.nodes['Background'].inputs[0].default_value = (.72, .84, 1, 1); sc.world.node_tree.nodes['Background'].inputs[1].default_value = .75
    HAB[h](z); luci()
    camera(INCL, H / Z, (0, 0, (CY - H / 2) / Z / math.cos(math.radians(INCL))))
    scatta(os.path.join(cartella, 't-' + nome + '.webp'), 84)

TUTTI = [h + str(i) for h in HAB for i in range(3)] + ['%s-%d%s' % (h, r, v) for h in HAB for r in range(6) for v in 'ab']
if __name__ == '__main__':
    os.makedirs(sys.argv[1], exist_ok=True)
    for n in sys.argv[2:] or TUTTI:
        scatto(n, sys.argv[1]); print('fatto', n, flush=True)
