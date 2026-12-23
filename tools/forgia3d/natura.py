# Elementi di paesaggio per le isole della Forgia: roccia sotto l'isola, prato, alberi, palme, funghi, fiori, sassi.
import math, random, bmesh, bpy
from mathutils import Vector, noise
from base import *

def disco_irregolare(rx, ry, n, seme, jit=0.07):
    r = random.Random(seme)
    return [(math.cos(2 * math.pi * i / n) * rx * (1 + r.uniform(-jit, jit)), math.sin(2 * math.pi * i / n) * ry * (1 + r.uniform(-jit, jit))) for i in range(n)]

def anelli(m, profilo, rx, ry, n, seme, jit, liscio=False, punta=True, zj=.12):
    """solido di rotazione irregolare: profilo = [(quota, scala), ...] dall'alto in basso"""
    bm = bmesh.new(); r = random.Random(seme); prec = None; primo = None
    for k, (z, s) in enumerate(profilo):
        anello = []
        for i in range(n):
            a = 2 * math.pi * i / n + (k % 2) * math.pi / n
            d = 1 + r.uniform(-jit, jit) * (0 if k == 0 else 1)
            anello.append(bm.verts.new((math.cos(a) * rx * s * d, math.sin(a) * ry * s * d, z + (r.uniform(-zj, zj) if k else 0))))
        if prec:
            for i in range(n):
                j = (i + 1) % n
                if k % 2:
                    bm.faces.new((prec[i], prec[j], anello[i])); bm.faces.new((anello[i], prec[j], anello[j]))
                else:
                    bm.faces.new((prec[i], anello[j], anello[i])); bm.faces.new((prec[i], prec[j], anello[j]))
        else:
            primo = anello
        prec = anello
    bm.faces.new(primo)
    if punta:
        z = profilo[-1][0] - .55
        v = bm.verts.new((r.uniform(-.3, .3), r.uniform(-.2, .2), z))
        for i in range(n): bm.faces.new((prec[(i + 1) % n], prec[i], v))
    else:
        bm.faces.new(list(reversed(prec)))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    from base import _nuovo
    return _nuovo('anelli', bm, m, liscio=liscio)

def terra_volante(prato, orlo, terra, roccia, rx=3.3, ry=2.2, fondo=2.9, seme=1, ciottoli=True):
    """l'isola: tappeto d'erba che sborda, fascia di terra, roccia a facce fino a una punta, e qualche masso sospeso"""
    anelli(mat(prato, .9, grana=.16, scala=1.6), [(0.04, .99), (-.06, 1.03), (-.24, 1.0)], rx, ry, 34, seme, .045, punta=False, zj=.02)
    anelli(mat(orlo, .9, grana=.12, scala=3), [(-.2, .985), (-.34, .965)], rx, ry, 34, seme, .045, punta=False, zj=.02)
    anelli(mat(terra, .95, grana=.22, scala=2.4), [(-.3, .96), (-.72, .93)], rx, ry, 26, seme + 2, .06, punta=False, zj=.05)
    anelli(mat(roccia, .9, grana=.2, scala=1.3), [(-.66, .95), (-1.2, .82), (-1.75, .57), (-2.3, .38), (-fondo, .17)], rx, ry, 15, seme + 5, .15)
    r = random.Random(seme + 9)
    # sporgenze di roccia e radici
    for i in range(9):
        a = math.pi * (1.05 + .9 * r.random()); z = -r.uniform(.8, 1.8); s = .82 - (-z - .8) * .3
        palla(mat(roccia, .9, grana=.2, scala=1.3), (math.cos(a) * rx * s, math.sin(a) * ry * s, z), r.uniform(.22, .42), sc=(1, 1, 1.5), sub=1, rumore=.35, seme=i, liscio=False)
    if ciottoli:
        for i in range(5):
            x = r.uniform(-rx, rx) * .95; z = -r.uniform(1.9, fondo + .5)
            if abs(x) < rx * .45 and z > -fondo: x = math.copysign(rx * .62, x or 1)
            palla(mat(roccia, .9, grana=.2, scala=1.3), (x, r.uniform(-.6, .4), z), r.uniform(.1, .24), sc=(1, 1, .8), sub=1, rumore=.4, seme=i + 20, liscio=False)
    # ciuffi d'erba sull'orlo davanti
    for i in range(26):
        a = math.pi * (1.02 + .96 * r.random())
        ciuffo(orlo if i % 2 else prato, math.cos(a) * rx * .99, math.sin(a) * ry * .99, -.02, r.uniform(.09, .15), i)

def ciuffo(col, x, y, z, h, seme):
    r = random.Random(seme)
    for k in range(3):
        cil(mat(col, .9), (x + r.uniform(-.06, .06), y + r.uniform(-.06, .06), z + h * .5), h * .32, h * 1.6, 6, r2=0, rot=(r.uniform(-.4, .4), r.uniform(-.4, .4), 0), smusso=0)

def pino(x, y, z, h, col='#2f7a4a', col2='#3f8f55'):
    cil(mat('#6a4a2c', .95), (x, y, z + h * .14), h * .07, h * .3, 8, smusso=0)
    for k in range(3):
        cil(mat(col if k % 2 else col2, .85, grana=.12, scala=5), (x, y, z + h * (.36 + .23 * k)), h * (.34 - .075 * k), h * .42, 14, r2=0, smusso=.015)

def tondo(x, y, z, h, col='#4f9a3f', col2='#6fb14a', seme=3):
    r = random.Random(seme)
    cil(mat('#7a5230', .95, grana=.2, scala=8), (x, y, z + h * .22), h * .075, h * .5, 8, r2=h * .05, smusso=0)
    for k in range(6):
        palla(mat(col if k % 2 else col2, .85, grana=.14, scala=4), (x + r.uniform(-.2, .2) * h, y + r.uniform(-.16, .16) * h, z + h * (.6 + r.uniform(-.06, .22))),
              h * r.uniform(.17, .25), sub=3, rumore=.14, seme=k + seme)

def cespuglio(x, y, z, s, col='#5c9c46', seme=1):
    r = random.Random(seme)
    for k in range(3):
        palla(mat(col, .9, grana=.14, scala=6), (x + r.uniform(-.7, .7) * s, y + r.uniform(-.4, .4) * s, z + s * .5), s * r.uniform(.6, .9), sub=2, rumore=.2, seme=k + seme)

def fiori(xy, cols, seme, s=.055):
    r = random.Random(seme)
    for i, (x, y) in enumerate(xy):
        c = cols[i % len(cols)]
        cil(mat('#4f8a36', .9), (x, y, .07), .012, .14, 5, smusso=0)
        palla(mat(c, .6), (x, y, .17), s, sc=(1, 1, .6), sub=2)
        palla(mat('#ffd34d', .5), (x, y, .17 + s * .5), s * .4, sub=1)

def sassi(punti, col='#8e8a84', seme=4):
    for i, (x, y, s) in enumerate(punti):
        palla(mat(col, .9, grana=.18, scala=3), (x, y, s * .45), s, sc=(1.15, 1, .75), sub=2, rumore=.32, seme=i + seme, liscio=False)

def fungo(x, y, s, col='#d8402c'):
    cil(mat('#f0e4c8', .8), (x, y, s * .5), s * .24, s, 10, r2=s * .18, smusso=0)
    palla(mat(col, .55), (x, y, s * 1.02), s * .62, sc=(1, 1, .62), sub=3)
    r = random.Random(int(x * 91 + y * 57))
    for k in range(6):
        a = r.uniform(0, 6.28); d = r.uniform(.15, .48) * s
        palla(mat('#fff7e8', .7), (x + math.cos(a) * d, y + math.sin(a) * d, s * 1.02 + math.sqrt(max(0, (s * .62) ** 2 - d * d)) * .62), s * .08, sub=1)

def palma(x, y, h, piega, seme=2):
    r = random.Random(seme); px, pz = x, 0
    for k in range(9):
        t = (k + .5) / 9
        nx = x + piega * t * t; nz = h * t
        cil(mat('#a47a45' if k % 2 else '#8c6436', .9), (nx, y, nz), h * (.065 - .025 * t), h / 9 * 1.12, 10, r2=h * (.05 - .022 * t), rot=(0, math.atan2(2 * piega * t, h), 0), smusso=0)
    top = Vector((x + piega, y, h))
    for i in range(8):
        a = 2 * math.pi * i / 8 + .3
        bm = bmesh.new(); n = 9; prec = None
        for k in range(n):
            t = k / (n - 1); L = h * .62
            p = top + Vector((math.cos(a) * L * t, math.sin(a) * L * t * .8, L * (.42 * math.sin(t * 2.3) - .34 * t * t)))
            w = h * .1 * math.sin(math.pi * min(.96, t * .9 + .07)) * (1 if k % 2 else .66)
            side = Vector((-math.sin(a), math.cos(a) * .8, 0)).normalized() * w
            cur = (bm.verts.new(p - side + Vector((0, 0, -w * .35))), bm.verts.new(p + Vector((0, 0, w * .12))), bm.verts.new(p + side + Vector((0, 0, -w * .35))))
            if prec:
                bm.faces.new((prec[0], cur[0], cur[1], prec[1])); bm.faces.new((prec[1], cur[1], cur[2], prec[2]))
            prec = cur
        from base import _nuovo
        _nuovo('fronda', bm, mat('#3f9a4c' if i % 2 else '#57b055', .7), liscio=False)
    for k in range(3):
        palla(mat('#7a5230', .8), (top.x + math.cos(k * 2.1) * .11, top.y + math.sin(k * 2.1) * .11, top.z - .08), h * .05, sub=2)

def bandiera(x, y, h, col):
    cil(mat('#5a3c22', .9), (x, y, h / 2), .035, h, 8, smusso=0)
    palla(mat('#e8b84a', .3, .7), (x, y, h + .05), .07, sub=2)
    poligono(mat(col, .7), [(0, 0), (.72, -.02), (.55, -.2), (.74, -.42), (0, -.4)], .03, (x + .03, y, h - .03), rot=(math.pi / 2, 0, 0), smusso=0)

def tubo(punti, raggi, m, lati=12, liscio=True):
    """tubo lungo una spezzata con raggio per punto (corna, tentacoli, code, colli)"""
    bm = bmesh.new(); prec = None
    P = [Vector(p) for p in punti]
    for k, p in enumerate(P):
        d = (P[min(k + 1, len(P) - 1)] - P[max(k - 1, 0)]).normalized()
        a = d.orthogonal().normalized()
        if prec:  # trasporto parallelo: niente torsioni
            a = prec[1] - d * prec[1].dot(d)
            a = a.normalized() if a.length > 1e-5 else d.orthogonal().normalized()
        b = d.cross(a)
        anello = [bm.verts.new(p + (a * math.cos(2 * math.pi * i / lati) + b * math.sin(2 * math.pi * i / lati)) * raggi[k]) for i in range(lati)]
        if prec:
            for i in range(lati): bm.faces.new((prec[0][i], prec[0][(i + 1) % lati], anello[(i + 1) % lati], anello[i]))
        else:
            bm.faces.new(anello[::-1])
        prec = (anello, a)
    bm.faces.new(prec[0])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    from base import _nuovo
    return _nuovo('tubo', bm, m, liscio=liscio)

def curva(p0, p1, p2, p3, n=16):
    """punti di una curva di Bezier cubica"""
    out = []
    for i in range(n + 1):
        t = i / n; u = 1 - t
        out.append(tuple(u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k] for k in range(3)))
    return out

def fiamma(x, y, z, s, seme=1):
    r = random.Random(seme)
    for col, emi, f, h, w in (('#ff5a14', '#ff5a14', 2.2, 1.0, .34), ('#ff9d1e', '#ff9d1e', 3.0, .78, .24), ('#ffe27a', '#ffe27a', 4.0, .5, .14)):
        cil(mat(col, .6, emit=emi, forza=f), (x, y - .02 * f, z + s * h * .5), s * w, s * h, 10, r2=0, rot=(r.uniform(-.12, .12), r.uniform(-.12, .12), 0), smusso=0, liscio=True)
        palla(mat(col, .6, emit=emi, forza=f), (x, y - .02 * f, z + s * w * .55), s * w, sc=(1, 1, .75), sub=2)
    for k in range(3):
        cil(mat('#ff7a14', .6, emit='#ff7a14', forza=2.5), (x + r.uniform(-.25, .25) * s, y, z + s * r.uniform(.7, 1.15)), s * .045, s * .2, 6, r2=0, smusso=0)

def nebbia(x, y, z, s, alfa=.35, seme=1):
    k = ('nebbia', alfa)
    m = bpy.data.materials.get('nebbia%d' % int(alfa * 100))
    if not m:
        m = bpy.data.materials.new('nebbia%d' % int(alfa * 100)); m.use_nodes = True
        b = m.node_tree.nodes['Principled BSDF']
        b.inputs['Base Color'].default_value = (0.9, 0.93, 1, 1); b.inputs['Alpha'].default_value = alfa
        b.inputs['Emission Color'].default_value = (0.8, 0.86, 1, 1); b.inputs['Emission Strength'].default_value = .25
    r = random.Random(seme)
    for i in range(4):
        palla(m, (x + r.uniform(-1, 1) * s, y + r.uniform(-.3, .3) * s, z + r.uniform(-.1, .1) * s), s * r.uniform(.45, .75), sc=(1.5, 1, .42), sub=3)
