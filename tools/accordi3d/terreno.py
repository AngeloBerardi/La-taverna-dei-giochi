# Il paesaggio di Armonie in Blender: tessere a esagono, le pile che diventano monti, alberi, case, campi e laghetti,
# i dischi di legno e il vassoio del centro. Uso: terreno.py CARTELLA [nome ...]
# Inquadratura fissa: camera a 55° (la stessa schiacciatura 0,82 della plancia), esagono di raggio 1; il centro a terra
# cade a 114 px dal basso di un'immagine 240x300, così la vista li sovrappone senza conti.
import sys, os, math, random, bpy, bmesh
QUI = os.path.dirname(__file__)
sys.path.insert(0, os.path.join(QUI, '..', 'forgia3d'))
from mathutils import Vector
from PIL import Image
from base import *
from base import _nuovo
from natura import tubo, curva

COL = {'b': '#3b8fd4', 'g': '#9aa1aa', 'm': '#8b5a33', 'v': '#5fae3d', 'y': '#eab73b', 'r': '#cf4a3d'}
INCL = math.degrees(math.asin(.82))

def esagono(r, fase=90):
    return [(r * math.cos(math.radians(fase + 60 * i)), r * math.sin(math.radians(fase + 60 * i))) for i in range(6)]

def lastra(m, r, z0, z1, smusso=.05):
    return poligono(m, esagono(r), z1 - z0, (0, 0, z0), smusso=smusso)

def dentro(x, y, r):
    """il punto sta nell'esagono di raggio r (punte in alto e in basso)?"""
    x, y = abs(x), abs(y)
    a = r * math.sqrt(3) / 2
    return x <= a and y <= r - x / math.sqrt(3)

def sparsi(n, r, seme, minimo=.0, evita=()):
    rnd = random.Random(seme); out = []
    for _ in range(n * 40):
        x, y = rnd.uniform(-r, r), rnd.uniform(-r, r)
        if dentro(x, y, r) and all((x - a) ** 2 + (y - b) ** 2 > d * d for a, b, d in evita) and all((x - a) ** 2 + (y - b) ** 2 > minimo ** 2 for a, b in out):
            out.append((x, y))
            if len(out) == n: break
    return out

def ciuffo(x, y, z, h, col, seme):
    rnd = random.Random(seme)
    for k in range(4):
        cil(mat(col, .9), (x + rnd.uniform(-.04, .04), y + rnd.uniform(-.04, .04), z + h * .4), h * .16, h, 5, r2=0,
            rot=(rnd.uniform(-.5, .5), rnd.uniform(-.5, .5), 0), smusso=0)

def fiorellino(x, y, z, col):
    cil(mat('#3f7a2c', .9), (x, y, z + .035), .008, .07, 5, smusso=0)
    palla(mat(col, .5), (x, y, z + .075), .032, sc=(1, 1, .55), sub=2)
    palla(mat('#ffd34d', .4), (x, y, z + .093), .012, sub=1)

# ---------------- tessere ----------------
def t_prato(seme):
    lastra(mat('#8a6238', .95, grana=.2, scala=5), .965, -.2, -.05, .03)
    lastra(mat('#77b443', .85, grana=.13, scala=2.6), .985, -.07, .0, .035)
    lastra(mat('#8cc850', .85, grana=.12, scala=3.5), .87, -.02, .012, .012)
    for i, (x, y) in enumerate(sparsi(16, .8, seme, .16)):
        ciuffo(x, y, .01, .1, '#5f9d34' if i % 2 else '#9ad35c', seme * 31 + i)
    for i, (x, y) in enumerate(sparsi(4, .74, seme + 7, .3)):
        fiorellino(x, y, .01, ('#ffffff', '#ffd93d', '#ff9ec4', '#ffffff')[i])

def t_vuota(arida=False, seme=2):
    """casella libera: terra chiara smossa, pronta da piantare"""
    orlo, fondo = ('#a8854c', '#e2c27e') if arida else ('#8f9c58', '#eadcae')
    lastra(mat('#8a6238', .95, grana=.2, scala=5), .965, -.2, -.05, .03)
    lastra(mat(orlo, .9, grana=.12, scala=3), .985, -.07, .0, .035)
    lastra(mat(fondo, .95, grana=.09, scala=7), .86, -.03, .014, .02)
    for i, (x, y) in enumerate(sparsi(9, .72, seme, .24)):
        if arida:
            pts = [(x + k * .09 * math.cos(i), y + k * .09 * math.sin(i) + (k % 2) * .05, .016) for k in range(3)]
            tubo(pts, [.009, .012, .004], mat('#9b7a3c', .95), 5)
        else:
            palla(mat('#c8b27c', .95), (x, y, .016), .022 + .01 * (i % 3), sc=(1, 1, .5), sub=1)

def t_cratere():
    lastra(mat('#4a3424', .95, grana=.22, scala=4), .985, -.2, -.02, .03)
    for i in range(12):
        a = i * math.pi / 6
        palla(mat('#6b4a30', .95, grana=.2, scala=4), (math.cos(a) * .68, math.sin(a) * .68, .04), .2, sc=(1.1, 1.1, .7), sub=1, rumore=.35, seme=i, liscio=False)
    cil(mat('#140d08', 1), (0, 0, .0), .55, .03, 24, smusso=0)

def acqua(seme=1):
    """l'esagono si riempie d'acqua: riva sabbiosa, fondo più scuro al centro, ninfee e canne"""
    lastra(mat('#8a6238', .95, grana=.2, scala=5), .965, -.2, -.05, .03)
    lastra(mat('#d9c58c', .95, grana=.12, scala=6), .985, -.07, .0, .035)
    lastra(mat('#63c4ea', .12, .15, grana=.06, scala=3), .86, -.02, .012, .01)
    cil(mat('#2f8fd0', .08, .2, grana=.05, scala=3), (0, 0, .011), .52, .01, 32, smusso=0, sc=(1.1, .95, 1))
    rnd = random.Random(seme)
    for i, (x, y) in enumerate(((-.36, -.22), (.3, .2), (.12, -.4), (-.2, .32))):
        r = .1 + .03 * (i % 2); a = rnd.uniform(0, 6)
        pts = [(0, 0)] + [(math.cos(a + t * 5.6 / 10) * r, math.sin(a + t * 5.6 / 10) * r) for t in range(11)]
        poligono(mat('#4fae45' if i % 2 else '#3e9a40', .5), pts, .015, (x, y, .022), smusso=.004)
        if i < 2:
            for k in range(6):
                palla(mat('#fff4f8', .4), (x + math.cos(k) * .035, y + math.sin(k) * .035, .06), .03, sc=(1, 1, .7), sub=2)
            palla(mat('#ffd34d', .4), (x, y, .085), .022, sub=2)
    for x, y in ((-.3, .05), (.34, -.14), (.02, .08), (-.06, -.2)):
        tubo([(x + math.cos(t * .42 + 3.6) * .15, y + math.sin(t * .42 + 3.6) * .09, .026) for t in range(7)], [.003, .008, .012, .013, .012, .008, .003],
             mat('#e6f8ff', .3, emit='#c8ecff', forza=.55), 5)
    for i in range(7):
        x = -.62 + i * .06 + rnd.uniform(-.03, .03); y = .34 + rnd.uniform(-.06, .08)
        h = rnd.uniform(.24, .4)
        cil(mat('#6e9a34', .85), (x, y, h / 2), .012, h, 6, r2=.004, rot=(0, rnd.uniform(-.14, .14), 0), smusso=0)
        if i % 3 == 0: cil(mat('#7a4a22', .9), (x, y, h - .02), .03, .11, 8, smusso=.012)

def campo(seme=1):
    """spighe in filari sopra la terra color ocra"""
    lastra(mat('#8a6238', .95, grana=.2, scala=5), .965, -.2, -.05, .03)
    lastra(mat('#c8932c', .95, grana=.16, scala=8), .985, -.07, .0, .035)
    rnd = random.Random(seme)
    paglia, spiga, spiga2 = mat('#e2b13a', .8), mat('#f7cf4e', .7), mat('#eab02c', .7)
    for j in range(-6, 7):
        y = j * .13
        cil(mat('#a9761f', .95), (0, y + .06, .005), .018, 2 * min(.82, (.93 - abs(y + .06)) * 1.6), 6, rot=(0, math.pi / 2, 0), smusso=0) if abs(y + .06) < .8 else None
        for i in range(-12, 13):
            x = i * .07 + (j % 2) * .035 + rnd.uniform(-.015, .015)
            if not dentro(x, y, .86): continue
            h = .2 + rnd.uniform(-.03, .06); inc = (rnd.uniform(-.12, .12), .24 + rnd.uniform(-.1, .1), 0)
            cima = (x + math.sin(inc[1]) * h * .5, y - math.sin(inc[0]) * h * .5)
            cil(paglia, (x, y, h / 2), .007, h, 4, smusso=0, rot=inc)
            for k in range(3):
                palla(spiga if (i + j + k) % 3 else spiga2, (cima[0] + k * .016, cima[1], h + .0 + k * .032), .022 - .003 * k, sc=(.85, .85, 1.7), sub=1, rot=inc)

# ---------------- pile ----------------
def roccia(x, y, z, r, h, seme, col='#737d8c', neve=False, lati=8):
    """picco a facce: base larga, spigoli irregolari, cima (con neve se è il monte più alto)"""
    rnd = random.Random(seme)
    livelli = [(0, 1.0), (.3, .8), (.58, .56), (.8, .34), (1.0, .05)]
    anelli_ = []
    for k, (t, s) in enumerate(livelli):
        fase = (k % 2) * math.pi / lati
        anelli_.append([Vector((x + math.cos(2 * math.pi * i / lati + fase) * r * s * rnd.uniform(.82, 1.14),
                                y + math.sin(2 * math.pi * i / lati + fase) * r * s * rnd.uniform(.82, 1.14) * .86,
                                z + h * t + (rnd.uniform(-.05, .05) * h if 0 < k < 4 else 0))) for i in range(lati)])
    m = mat(col, .92, grana=.2, scala=3.2); bianco = mat('#eef5ff', .6, grana=.08, scala=4)
    for k in range(len(anelli_) - 1):
        bm = bmesh.new()
        a = [bm.verts.new(p) for p in anelli_[k]]; b = [bm.verts.new(p) for p in anelli_[k + 1]]
        for i in range(lati):
            j = (i + 1) % lati
            if k % 2 == 0: bm.faces.new((a[i], a[j], b[i])); bm.faces.new((b[i], a[j], b[j]))
            else: bm.faces.new((a[i], b[j], b[i])); bm.faces.new((a[i], a[j], b[j]))
        if k == len(anelli_) - 2: bm.faces.new(b)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        _nuovo('roccia', bm, bianco if neve and k >= 2 else m, smusso=.008)

def monte(n):
    if n == 1:
        roccia(.02, .05, -.02, .56, .5, 3)
        roccia(-.38, -.2, -.02, .26, .3, 7, '#5d6674', lati=7)
        roccia(.38, -.26, -.02, .2, .22, 11, '#8d96a4', lati=7)
    elif n == 2:
        roccia(.04, .08, -.02, .66, 1.0, 5)
        roccia(-.34, -.1, -.02, .4, .6, 9, '#5d6674')
        roccia(.4, -.24, -.02, .24, .3, 13, '#8d96a4', lati=7)
    else:
        roccia(.04, .1, -.02, .72, 1.6, 21, neve=True)
        roccia(-.38, -.06, -.02, .44, .95, 25, '#5d6674', neve=True)
        roccia(.42, -.18, -.02, .3, .52, 29, '#8d96a4', lati=7)
    for i, (x, y) in enumerate(sparsi(7, .78, 40 + n, .2, evita=((0, .08, .5),))):
        if i % 2: ciuffo(x, y, 0, .09, '#5f9d34', i)
        else: palla(mat('#8e949c', .95, grana=.2, scala=4), (x, y, .03), .05 + .02 * (i % 3), sc=(1.2, 1, .7), sub=1, rumore=.3, seme=i, liscio=False)

def tronco(h, r=.2, seme=1):
    """fusto con corteccia a coste, radici e anelli in cima"""
    rnd = random.Random(seme)
    cil(mat('#8b5a33', .95, grana=.28, scala=9), (0, 0, h / 2), r, h, 18, r2=r * .9, smusso=.02)
    for i in range(10):
        a = i * math.pi / 5 + rnd.uniform(-.15, .15)
        tubo([(math.cos(a) * r * 1.0, math.sin(a) * r * 1.0, .02), (math.cos(a) * r * .96, math.sin(a) * r * .96, h * .94)],
             [.022, .014], mat('#6d431f', .95), 6)
    for i in range(5):
        a = i * 1.26 + .4
        tubo(curva((math.cos(a) * r * .8, math.sin(a) * r * .8, .16), (math.cos(a) * r * 1.2, math.sin(a) * r * 1.2, .06),
                   (math.cos(a) * r * 1.5, math.sin(a) * r * 1.5, .03), (math.cos(a) * r * 1.9, math.sin(a) * r * 1.9, .0), 8),
             [.075 - .007 * k for k in range(9)], mat('#7a4c28', .95, grana=.2, scala=9), 8)

def anelli_legno(h, r=.18):
    cil(mat('#d9a866', .85), (0, 0, h + .006), r * .86, .014, 22, smusso=0)
    for k in (.62, .4, .18):
        toro(mat('#a5723c', .9), (0, 0, h + .014), r * k, .008)

def foglie(x, y, z, r, seme, toni=('#4fa239', '#66b844', '#3f8f34')):
    """chioma: tante palle di foglie, con foglioline sporgenti che rompono il profilo"""
    rnd = random.Random(seme)
    centri = [(0, 0, 0, r * .8)] + [(math.cos(a) * r * .55, math.sin(a) * r * .5, rnd.uniform(-.3, .25) * r, r * rnd.uniform(.5, .66)) for a in [i * math.pi / 3 for i in range(6)]]
    centri.append((0, 0, r * .5, r * .55))
    for i, (dx, dy, dz, s) in enumerate(centri):
        palla(mat(toni[i % 3], .85, grana=.16, scala=9), (x + dx, y + dy, z + dz), s, sub=4, rumore=.11, seme=seme + i)
    for i in range(130):
        dx, dy, dz, s = centri[rnd.randrange(len(centri))]
        u, v = rnd.uniform(0, 2 * math.pi), rnd.uniform(-.5, 1)
        c = math.sqrt(max(0, 1 - v * v))
        p = (x + dx + s * c * math.cos(u), y + dy + s * c * math.sin(u), z + dz + s * v)
        palla(mat(('#8fd257', '#5cae3e', '#a4dc62')[i % 3], .7), p, r * .09, sc=(1, 1, .45), sub=1, rot=(rnd.uniform(-.8, .8), rnd.uniform(-.8, .8), u))

def albero(n):
    if n == 1:
        cil(mat('#7a4c28', .95), (0, 0, .09), .07, .18, 8, smusso=0)
        foglie(0, 0, .28, .36, 3)
        foglie(-.36, -.14, .16, .2, 8); foglie(.36, -.2, .13, .17, 12)
    elif n == 2:
        tronco(.55, .17, 4)
        foglie(0, 0, .86, .52, 5)
    else:
        tronco(.95, .21, 6)
        for a in (.5, 2.7):
            tubo([(0, 0, .7), (math.cos(a) * .4, math.sin(a) * .25, 1.05)], [.09, .05], mat('#7a4c28', .95), 8)
        foglie(0, 0, 1.36, .66, 9)
        foglie(-.4, -.04, 1.02, .34, 15); foglie(.42, -.02, 1.1, .32, 19)
    for i, (x, y) in enumerate(sparsi(8, .8, 60 + n, .2, evita=((0, 0, .34),))):
        ciuffo(x, y, 0, .09, '#5f9d34' if i % 2 else '#8cc850', i)

def ceppo(n):
    h = .3 if n == 1 else .72
    tronco(h, .27 if n == 1 else .24, n)
    anelli_legno(h, .27 * .9 if n == 1 else .24 * .9)
    if n == 2:
        tubo(curva((.2, -.06, .4), (.36, -.1, .46), (.42, -.12, .56), (.46, -.12, .66), 8), [.06 - .004 * k for k in range(9)], mat('#7a4c28', .95), 8)
        for k, dx in enumerate((-.03, .06)):
            palla(mat('#8fd257', .7), (.47 + dx, -.12, .7 + .02 * k), .07, sc=(1.4, .8, .4), sub=2, rot=(0, -.5 + k, 0))
    for i, (x, y) in enumerate(sparsi(5, .75, 70 + n, .24, evita=((0, 0, .5),))):
        if i < 2:
            cil(mat('#f0e4c8', .8), (x, y, .05), .025, .1, 8, smusso=0)
            palla(mat('#d8402c', .5), (x, y, .11), .065, sc=(1, 1, .6), sub=2)
        else:
            ciuffo(x, y, 0, .09, '#5f9d34', i)

def tegole():
    """un solo tetto: la catasta di coppi e mattoni, pronta per costruire"""
    rnd = random.Random(8)
    cubo(mat('#b08050', .95, grana=.2, scala=6), (0, 0, .03), (.95, .6, .06), smusso=.015)
    for k, (nx, z) in enumerate(((4, .12), (3, .23), (2, .34))):
        for i in range(nx):
            for j in range(2):
                x = (i - (nx - 1) / 2) * .22; y = (j - .5) * .25
                cubo(mat(('#cf4a3d', '#b83c30', '#e0604c')[(i + j + k) % 3], .75, grana=.12, scala=9), (x, y, z), (.2, .22, .1),
                     rot=(0, 0, rnd.uniform(-.08, .08)), smusso=.022)
    for i in range(3):
        tubo(curva((.5 + i * .05, -.2, .0), (.52 + i * .05, -.2, .09), (.62 + i * .05, -.2, .09), (.64 + i * .05, -.2, .0), 8), [.028] * 9,
             mat('#d85a42', .7), 8)

def casa(fondo):
    """una casa: i muri dicono su che cosa è costruita (pietra, legno, mattoni), il tetto è sempre rosso"""
    w, d, h = .86, .56, .62
    prima = set(bpy.context.scene.collection.objects)
    muro = {'g': ('#c9ced6', '#aab0ba'), 'm': ('#b98350', '#8b5a33'), 'r': ('#f2dfbb', '#c8684e')}[fondo]
    cubo(mat('#7d7064', .95, grana=.2, scala=6), (0, 0, .04), (w + .08, d + .08, .08), smusso=.02)
    cubo(mat(muro[0], .9, grana=.1, scala=8), (0, 0, .08 + h / 2), (w, d, h), smusso=.015)
    rnd = random.Random(ord(fondo))
    if fondo == 'm':
        for k in range(6):
            z = .14 + k * .1
            cil(mat(muro[1] if k % 2 else muro[0], .95, grana=.2, scala=10), (0, -d / 2, z), .048, w + .06, 10, rot=(0, math.pi / 2, 0), smusso=.01)
            for s in (-1, 1):
                cil(mat(muro[1], .95), (s * w / 2, 0, z + .04), .048, d + .06, 10, rot=(math.pi / 2, 0, 0), smusso=.01)
    else:
        for i in range(26):
            x = rnd.uniform(-w / 2 + .08, w / 2 - .08); z = rnd.uniform(.14, .62)
            cubo(mat(muro[1], .9), (x, -d / 2, z), (.12, .022, .062), smusso=.012)
        for i in range(10):
            y = rnd.uniform(-d / 2 + .08, d / 2 - .08); z = rnd.uniform(.14, .5)
            cubo(mat(muro[1], .9), (w / 2, y, z), (.022, .11, .06), smusso=.012)
    # timpani e tetto a due falde
    zt = .08 + h
    for s in (-1, 1):
        poligono(mat(muro[0], .9), [(-d / 2, 0), (d / 2, 0), (0, .34)], .03, (s * (w / 2) - .03 if s > 0 else s * (w / 2), 0, zt),
                 rot=(math.pi / 2, 0, math.pi / 2), smusso=.006)
    pend = math.atan2(.36, d / 2 + .1); lung = math.hypot(.36, d / 2 + .1)
    for lato in (-1, 1):
        cubo(mat('#b0362c', .75), (0, lato * (d / 2 + .1) / 2, zt + .19), (w + .16, lung, .05), rot=(-lato * pend, 0, 0), smusso=.012)
        for riga in range(4):
            t = (riga + .5) / 4
            for i in range(9):
                x = -w / 2 - .02 + i * (w + .04) / 8 + (riga % 2) * .045
                cil(mat(('#d8503f', '#c4402f', '#e56a52')[(i + riga) % 3], .65), (x, lato * (d / 2 + .1) * (1 - t), zt + .015 + .36 * t + .045), .05,
                    lung / 4 * 1.12, 10, rot=(math.pi / 2 - lato * pend, 0, 0), smusso=0)
    cil(mat('#8c2a22', .8), (0, 0, zt + .42), .045, w + .18, 10, rot=(0, math.pi / 2, 0), smusso=.01)
    # porta, finestre, comignolo
    cubo(mat('#5a3519', .9), (-.12, -d / 2 - .052, .24), (.17, .03, .3), smusso=.012)
    palla(mat('#ffd36b', .3, .8), (-.075, -d / 2 - .072, .24), .016, sub=1)
    for x in (.2,):
        cubo(mat('#6b4426', .9), (x, -d / 2 - .05, .34), (.2, .03, .18), smusso=.01)
        cubo(mat('#ffe39a', .3, emit='#ffcf6b', forza=1.4), (x, -d / 2 - .066, .34), (.14, .012, .12), smusso=0)
        cubo(mat('#6b4426', .9), (x, -d / 2 - .072, .34), (.012, .01, .13), smusso=0)
        cubo(mat('#6b4426', .9), (x, -d / 2 - .072, .34), (.15, .01, .012), smusso=0)
    cubo(mat('#8e8a84', .95, grana=.2, scala=6), (.24, .12, zt + .34), (.14, .13, .34), smusso=.015)
    cubo(mat('#5d5a56', .95), (.24, .12, zt + .53), (.18, .17, .05), smusso=.012)
    perno = bpy.data.objects.new('perno', None); bpy.context.scene.collection.objects.link(perno)
    for o in set(bpy.context.scene.collection.objects) - prima - {perno}: o.parent = perno
    perno.rotation_euler = (0, 0, math.radians(32)); perno.scale = (1.08, 1.08, 1.08)
    for i, (x, y) in enumerate(sparsi(8, .82, 80, .18, evita=((0, 0, .66),))):
        if i % 2: fiorellino(x, y, 0, '#ffffff' if i % 4 == 1 else '#ffd93d')
        else: ciuffo(x, y, 0, .09, '#5f9d34', i)

# ---------------- dischi e vassoio ----------------
def disco(c):
    col = COL[c]
    cil(mat(col, .5, grana=.1, scala=5), (0, 0, .14), .8, .28, 48, smusso=.06)
    toro(mat(col, .4), (0, 0, .285), .56, .022)
    # venature del legno che affiorano dalla vernice
    rnd = random.Random(ord(c))
    for k in range(5):
        y = -.34 + k * .17 + rnd.uniform(-.03, .03); L = math.sqrt(max(0, .46 ** 2 - y * y))
        chiaro = '#%02x%02x%02x' % tuple(min(255, int(int(col[i:i + 2], 16) * 1.18) + 8) for i in (1, 3, 5))
        tubo([(x, y + math.sin(x * 5 + k) * .025, .281) for x in (-L, -L / 2, 0, L / 2, L)], [.004, .009, .011, .009, .004], mat(chiaro, .45), 5)

def vassoio():
    cil(mat('#6b4426', .8, grana=.22, scala=4), (0, 0, .08), 1.0, .16, 64, smusso=.04)
    toro(mat('#8a5a30', .7, grana=.2, scala=6), (0, 0, .17), .93, .065)
    toro(mat('#e0b35a', .3, .8), (0, 0, .175), .84, .018)
    for i in range(3):
        a = math.pi / 2 + i * 2 * math.pi / 3
        cil(mat('#3d2614', .9), (math.cos(a) * .42, math.sin(a) * .42, .162), .34, .012, 32, smusso=0)

PEZZI = {
    't-prato0': (lambda: t_prato(1), False), 't-prato1': (lambda: t_prato(5), False), 't-prato2': (lambda: t_prato(9), False),
    't-vuota': (lambda: t_vuota(), False), 't-arida': (lambda: t_vuota(True, 4), False), 't-cratere': (t_cratere, False),
    'p-b': (acqua, False), 'p-y': (campo, False),
    'p-g': (lambda: monte(1), True), 'p-gg': (lambda: monte(2), True), 'p-ggg': (lambda: monte(3), True),
    'p-m': (lambda: ceppo(1), True), 'p-mm': (lambda: ceppo(2), True),
    'p-v': (lambda: albero(1), True), 'p-mv': (lambda: albero(2), True), 'p-mmv': (lambda: albero(3), True),
    'p-r': (tegole, True), 'p-gr': (lambda: casa('g'), True), 'p-mr': (lambda: casa('m'), True), 'p-rr': (lambda: casa('r'), True),
}

def luci():
    sole(-40, 42, 3.1)
    sole(55, 24, .9, (.68, .76, 1.0), 25)

def pezzo(nome, cartella):
    if nome.startswith('d-') or nome == 'vassoio':
        scena(192, 160 if nome != 'vassoio' else 176, 40)
        if nome == 'vassoio':
            vassoio(); camera(INCL, 2.16, (0, 0, .06))
        else:
            disco(nome[2]); camera(INCL, 1.72, (0, 0, .16))
        luci(); scatta(os.path.join(cartella, nome + '.webp'), 90); return
    fa, ombra = PEZZI[nome]
    scena(240, 300, 40)
    fa()
    if ombra:
        bm = bmesh.new(); bmesh.ops.create_circle(bm, cap_ends=True, segments=48, radius=.98)
        o = _nuovo('terra', bm, mat('#ffffff', 1), loc=(0, 0, -.004))
        o.is_shadow_catcher = True
    luci()
    camera(INCL, 2.5, (0, 0, .3 / math.cos(math.radians(INCL))))
    scatta(os.path.join(cartella, nome + '.webp'), 86)
    if ombra: pulisci(os.path.join(cartella, nome + '.webp'), 86)

def pulisci(path, qualita):
    """toglie la velatura che il piano d'ombra lascia anche dove non c'è ombra"""
    im = Image.open(path).convert('RGBA'); px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a and max(r, g, b) < 12:
                px[x, y] = (r, g, b, min(255, max(0, a - 13) * 270 // 255))
    im.save(path, 'WEBP', quality=qualita, method=6)

TUTTI = list(PEZZI) + ['d-' + c for c in COL] + ['vassoio']

if __name__ == '__main__':
    cartella = sys.argv[1]
    os.makedirs(cartella, exist_ok=True)
    for n in sys.argv[2:] or TUTTI:
        pezzo(n, cartella); print('fatto', n, flush=True)
