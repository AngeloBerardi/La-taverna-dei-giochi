# Gli abitanti di Armonie in Blender: corpi morbidi fatti di palle e tubi fusi in una pelle sola e dipinta faccia per faccia,
# più occhi, orecchie, becchi, corna e ali. Ogni animale guarda verso +x; chi lo usa lo gira di tre quarti.
import os, sys, math, random, bpy, bmesh
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'forgia3d'))
from mathutils import Vector, Matrix, noise
from base import *
from base import _nuovo
from natura import tubo, curva

V = Vector

# ---------------- pelle ----------------
def _ellissoide(bm, c, r, rot=(0, 0, 0)):
    m = Matrix.Translation(V(c)) @ (Matrix.Rotation(rot[2], 4, 'Z') @ Matrix.Rotation(rot[1], 4, 'Y') @ Matrix.Rotation(rot[0], 4, 'X')) @ Matrix.Diagonal((r[0], r[1], r[2], 1))
    bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1, matrix=m)

def _tubo(bm, punti, raggi, lati=12):
    P = [V(p) for p in punti]; prec = None; prima = None
    for k, p in enumerate(P):
        d = (P[min(k + 1, len(P) - 1)] - P[max(k - 1, 0)]).normalized()
        a = d.orthogonal().normalized()
        if prec:
            a = prec[1] - d * prec[1].dot(d); a = a.normalized() if a.length > 1e-5 else d.orthogonal().normalized()
        b = d.cross(a)
        an = [bm.verts.new(p + (a * math.cos(2 * math.pi * i / lati) + b * math.sin(2 * math.pi * i / lati)) * raggi[k]) for i in range(lati)]
        if prec:
            for i in range(lati): bm.faces.new((prec[0][i], prec[0][(i + 1) % lati], an[(i + 1) % lati], an[i]))
        else: prima = an
        prec = (an, a)
    bm.faces.new(prima[::-1]); bm.faces.new(prec[0])
    for p, r in ((P[0], raggi[0]), (P[-1], raggi[-1])): _ellissoide(bm, p, (r, r, r))

def pelle(parti, colore, voxel=.021, ruvido=.78, grana=.11, liscio=4):
    """parti: ('p', centro, raggi[, rot]) o ('t', punti, raggi); colore: esadecimale o funzione(punto, normale)"""
    bm = bmesh.new()
    for p in parti:
        if p[0] == 'p': _ellissoide(bm, p[1], p[2], p[3] if len(p) > 3 else (0, 0, 0))
        else: _tubo(bm, p[1], p[2])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new('pelle'); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('pelle', me); bpy.context.scene.collection.objects.link(o)
    md = o.modifiers.new('r', 'REMESH'); md.mode = 'VOXEL'; md.voxel_size = voxel
    sm = o.modifiers.new('s', 'SMOOTH'); sm.factor = .6; sm.iterations = liscio
    dg = bpy.context.evaluated_depsgraph_get()
    nuova = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    o.modifiers.clear(); o.data = nuova
    indice = {}; nuova.materials.clear()
    for f in nuova.polygons:
        c = colore(f.center, f.normal) if callable(colore) else colore
        if c not in indice:
            indice[c] = len(nuova.materials); nuova.materials.append(mat(c, ruvido, grana=grana, scala=13))
        f.material_index = indice[c]; f.use_smooth = True
    return o

# ---------------- particolari ----------------
def occhio(p, r, iride=None):
    """occhio lucido: p sulla superficie della testa, guarda in fuori lungo y"""
    lato = -1 if p[1] < 0 else 1
    if iride:
        palla(mat('#fffaf0', .3), p, r * 1.35, sub=3)
        palla(mat(iride, .2), (p[0] + r * .2, p[1] + lato * r * .72, p[2]), r * .9, sub=3)
        palla(mat('#0c0907', .08), (p[0] + r * .3, p[1] + lato * r * 1.35, p[2]), r * .5, sub=2)
        palla(mat('#ffffff', .2, emit='#ffffff', forza=1.5), (p[0] + r * .55, p[1] + lato * r * 1.75, p[2] + r * .4), r * .2, sub=1)
    else:
        palla(mat('#120c0a', .1), p, r, sub=3)
        palla(mat('#ffffff', .2, emit='#ffffff', forza=1.5), (p[0] + r * .35, p[1] + lato * r * .85, p[2] + r * .4), r * .3, sub=1)

def occhio_avanti(p, r, iride):
    palla(mat(iride, .2), p, 1, sc=(r * .45, r, r), sub=3)
    palla(mat('#0c0907', .08), (p[0] + r * .35, p[1], p[2]), 1, sc=(r * .3, r * .62, r * .62), sub=3)
    palla(mat('#ffffff', .2, emit='#ffffff', forza=1.5), (p[0] + r * .65, p[1] - r * .24, p[2] + r * .28), r * .17, sub=1)

def occhi(cx, cy, cz, r, iride=None):
    occhio((cx, -cy, cz), r, iride); occhio((cx, cy, cz), r, iride)

def cono(col, p, d, r, lung, r2=0, lati=20, ruvido=.6, sc=(1, 1, 1)):
    """cono dalla base p lungo la direzione d"""
    d = V(d).normalized()
    o = cil(mat(col, ruvido), V(p) + d * lung / 2, r, lung, lati, r2=r2, rot=d.to_track_quat('Z', 'Y').to_euler(), smusso=0, liscio=True, sc=sc)
    return o

def orecchio(p, d, r, h, fuori, dentro, piatto=.45, punta=True):
    d = V(d).normalized(); q = d.to_track_quat('Z', 'Y').to_euler()
    if punta:
        cono(fuori, p, d, r, h, lati=16, sc=(piatto, 1, 1))
        cono(dentro, V(p) + V((r * .3, 0, h * .06)), d, r * .66, h * .72, lati=12, sc=(piatto * .5, 1, 1))
    else:
        c = V(p) + d * h * .5
        palla(mat(fuori, .75), c, 1, sc=(r * piatto, r, h * .55), sub=3, rot=q)
        palla(mat(dentro, .75), c + V((r * piatto * .5, 0, 0)), 1, sc=(r * piatto * .7, r * .66, h * .38), sub=3, rot=q)

def naso(p, r, col='#1c1210'):
    palla(mat(col, .3), p, r, sc=(1, 1.1, .85), sub=3)

def baffi(p, col='#f8f2e4', L=.17):
    for s in (-1, 1):
        for k in (-1, 0, 1):
            tubo([(p[0], p[1] + s * .03, p[2] + k * .018), (p[0] - .02, p[1] + s * (.03 + L * .6), p[2] + k * .035), (p[0] - .05, p[1] + s * (.03 + L), p[2] + k * .045 - .02)],
                 [.0045, .003, .001], mat(col, .4), 5)

def zampa(x, y, z0, col, r=.085, dita=None):
    palla(mat(col, .8, grana=.1, scala=13), (x + r * .35, y, z0 + r * .5), 1, sc=(r * 1.25, r * .85, r * .6), sub=3)

def macchie(p, scala, soglia, seme=0):
    return noise.noise(V(p) * scala + V((seme * 1.3, seme * 2.1, -seme))) > soglia

def corna_cervo(base, lato, col='#d9c49a', k=1.0):
    bx, by, bz = base
    asta = curva((bx, by, bz), (bx - .08 * k, by + lato * .14 * k, bz + .2 * k), (bx - .12 * k, by + lato * .24 * k, bz + .34 * k), (bx + .0 * k, by + lato * .26 * k, bz + .5 * k), 14)
    tubo(asta, [.042 * k - .0022 * k * i for i in range(15)], mat(col, .55), 10)
    for i, (dx, dz) in ((4, (.17, .1)), (8, (.13, .16)), (11, (-.14, .12))):
        p = V(asta[i]); tubo([tuple(p), tuple(p + V((dx * .55 * k, lato * .02, dz * .45 * k))), tuple(p + V((dx * k, lato * .03, dz * k)))], [.024 * k, .017 * k, .005 * k], mat(col, .55), 8)

def corna_curve(base, lato, col, raggio=.3, spess=.06, giro=2.3, nodi=True):
    """corna che salgono e si piegano all'indietro (stambecco) o a uncino (camoscio)"""
    bx, by, bz = base; pts = []; rr = []
    for i in range(17):
        t = i / 16; a = t * giro
        pts.append((bx - raggio + math.cos(a) * raggio, by + lato * t * .14, bz + math.sin(a) * raggio))
        rr.append(spess * (1 - t * .8))
    tubo(pts, rr, mat(col, .55), 10)
    if nodi:
        for i in range(2, 13, 2):
            d = V(pts[i + 1]) - V(pts[i - 1]); toro(mat(col, .7), pts[i], rr[i] * .98, rr[i] * .24, rot=d.to_track_quat('Z', 'Y').to_euler())

# ---------------- quadrupedi ----------------
def quadrupede(k):
    """k: dizionario con misure e colori; restituisce i punti utili (testa, muso)"""
    L = k.get('lung', .72); g = k.get('gamba', .28); ry, rz = k.get('corpo', (.25, .24))
    zc = g + rz * .7
    tx, tz = k.get('collo', (.17, .24)); hr = k.get('testa', .19)
    testa = V((L * .34 + tx, 0, zc + tz))
    mx, mz = k.get('muso', (.17, -.05))
    muso = testa + V((mx, 0, mz))
    parti = [('p', (0, 0, zc), (L * .5, ry, rz)), ('p', (L * .24, 0, zc + rz * .08), (ry * 1.02, ry * .98, rz * 1.06)),
             ('p', (-L * .25, 0, zc + rz * .02), (ry * 1.04, ry * 1.02, rz * 1.02)),
             ('t', [(L * .3, 0, zc + rz * .2), tuple(testa - V((.02, 0, .03)))], [k.get('rc', ry * .66), hr * .72]),
             ('p', tuple(testa), (hr * 1.02, hr * .94, hr * .95)),
             ('t', [tuple(testa + V((hr * .3, 0, -hr * .2))), tuple(muso)], [hr * .66, k.get('rm', hr * .34)])]
    for s in (-1, 1):
        parti.append(('p', tuple(testa + V((hr * .15, s * hr * .45, -hr * .3))), (hr * .55, hr * .5, hr * .48)))
    cg = k.get('cg', .085); cg2 = k.get('cg2', .058)
    for x in (L * .3, -L * .3):
        for s in (-1, 1):
            y = s * ry * .62; av = x > 0
            parti.append(('t', [(x, y, zc - rz * .2), (x + (.02 if av else -.04), y, g * .48), (x + .03, y, .05)], [cg * (1 if av else 1.2), cg2 * 1.05, cg2]))
            parti.append(('p', (x + .06, y, .045), (cg2 * 1.45, cg2 * 1.05, .048)))
    coda = k.get('coda', 'corta'); c0 = V((-L * .47, 0, zc + rz * .3)); punta = c0
    if coda == 'folta':
        pts = curva(tuple(c0), tuple(c0 + V((-.24, 0, .02))), tuple(c0 + V((-.38, 0, .16))), tuple(c0 + V((-.34, 0, .42))), 10)
        parti.append(('t', pts, [.07, .1, .13, .155, .17, .17, .16, .14, .11, .07, .03])); punta = V(pts[-1])
    elif coda == 'lunga':
        pts = curva(tuple(c0), tuple(c0 + V((-.3, 0, -.06))), tuple(c0 + V((-.42, 0, .14))), tuple(c0 + V((-.36, 0, .34))), 10)
        parti.append(('t', pts, [.06] * 9 + [.055, .045])); punta = V(pts[-1])
    elif coda == 'grossa':
        pts = curva(tuple(c0 - V((0, 0, rz * .4))), tuple(c0 + V((-.2, 0, -.2))), tuple(c0 + V((-.34, 0, -.3))), tuple(c0 + V((-.5, 0, -.32))), 8)
        parti.append(('t', pts, [.13, .11, .095, .085, .07, .058, .046, .032, .018])); punta = V(pts[-1])
    elif coda == 'corta':
        parti.append(('p', tuple(c0 + V((-.04, 0, .02))), (.08, .07, .09), (0, .6, 0))); punta = c0 + V((-.08, 0, .04))
    info = dict(testa=testa, muso=muso, hr=hr, zc=zc, L=L, ry=ry, rz=rz, g=g, punta=punta)
    pelle(parti, k['col'](info), k.get('voxel', .02))
    # faccia
    ex, ey, ez = k.get('occhio', (.55, .66, .22))
    occhi(testa.x + hr * ex, hr * ey + .012, testa.z + hr * ez, k.get('rocchio', hr * .17), k.get('iride'))
    naso((muso.x + k.get('rm', hr * .34) * .8, 0, muso.z + .012), k.get('rnaso', hr * .2), k.get('naso', '#1c1210'))
    om = k.get('orecchie', ('punta', .08, .17))
    if om:
        tipo, r, h = om[:3]; fuori = k.get('orecchio', '#8a5a34'); dentro = k.get('dentro', '#e8b49a')
        for s in (-1, 1):
            orecchio((testa.x - hr * .25, s * hr * .55, testa.z + hr * .66), (-.12 if tipo != 'lunga' else -.3, s * (.45 if tipo == 'tonda' else .26), 1), r, h, fuori, dentro, punta=tipo == 'punta')
    if k.get('baffi'): baffi((muso.x, 0, muso.z), L=hr * .9)
    return info

def manto(main, pancia=None, zampe=None, muso=None, punta=None, extra=None):
    """funzione colore tipica: pancia e mento chiari, zampe scure, punta della coda"""
    def fabbrica(i):
        def f(p, n):
            if extra:
                c = extra(p, n, i)
                if c: return c
            if punta and (V(p) - i['punta']).length < .17: return punta
            t = i['testa']; vicino_testa = (V(p) - t).length < i['hr'] * 1.9
            if muso and vicino_testa and p[2] < t.z - i['hr'] * .12 and p[0] > t.x - i['hr'] * .1: return muso
            if zampe and p[2] < i['g'] * .72: return zampe
            if pancia and not vicino_testa and (n[2] < -.45 or (p[2] < i['zc'] - i['rz'] * .42 and p[2] > i['g'] * .72)): return pancia
            if pancia and p[0] > i['L'] * .3 and p[2] < i['zc'] + i['rz'] * .25 and n[0] > .5 and p[2] > i['g']: return pancia
            return main
        return f
    return fabbrica

# ---------------- uccelli ----------------
def uccello(k):
    g = k.get('gamba', .2); bx, by, bz = k.get('corpo', (.3, .22, .23)); tilt = k.get('piega', .3)
    zc = g + bz * .85
    nx, nz = k.get('collo', (.12, .24)); hr = k.get('testa', .16)
    testa = V((bx * .55 + nx, 0, zc + nz))
    collo = k.get('collo_s')
    via = curva((bx * .5, 0, zc + bz * .2), (bx * .5 + nx * collo[0], 0, zc + nz * collo[1]), (bx * .5 + nx * collo[2], 0, zc + nz * collo[3]), tuple(testa - V((0, 0, .02))), 10) if collo else \
          [(bx * .5, 0, zc + bz * .15), tuple(testa - V((.02, 0, .03)))]
    r0, r1 = k.get('rc', (by * .55, hr * .62))
    parti = [('p', (0, 0, zc), (bx, by, bz), (0, -tilt, 0)), ('t', via, [r0 + (r1 - r0) * i / (len(via) - 1) for i in range(len(via))]),
             ('p', tuple(testa), (hr * 1.04, hr * .94, hr))]
    ct = V((-bx * .8, 0, zc - bz * .1 - math.sin(tilt) * bx * .55)); lc = k.get('coda', .24)
    dc = V((-1, 0, -math.tan(tilt * .5) + k.get('coda_su', 0))).normalized()
    if lc: parti.append(('t', [tuple(ct), tuple(ct + dc * lc * .6), tuple(ct + dc * lc)], [by * .4, by * .22, .025]))
    info = dict(testa=testa, hr=hr, zc=zc, bx=bx, by=by, bz=bz, g=g, punta=ct + dc * lc)
    pelle(parti, k['col'](info), k.get('voxel', .019), ruvido=.7)
    if not k.get('niente_occhi'): occhi(testa.x + hr * .45, hr * .76, testa.z + hr * .22, k.get('rocchio', hr * .19), k.get('iride'))
    # becco
    bl, br, bc = k.get('becco', (.16, .055, '#f2a030'))
    bd = V((1, 0, k.get('becco_giu', -.12))).normalized(); b0 = testa + V((hr * .82, 0, -hr * .08))
    if k.get('becco_curvo'):
        tubo([tuple(b0), tuple(b0 + V((bl * .6, 0, .005))), tuple(b0 + V((bl * .95, 0, -bl * .25))), tuple(b0 + V((bl * .98, 0, -bl * .62)))], [br, br * .85, br * .55, .006], mat(bc, .35), 12)
    else:
        cono(bc, b0 - bd * br * .5, bd, br, bl, lati=14, ruvido=.35, sc=(1, .85, 1))
    # ali chiuse sui fianchi, o spalancate
    ali = k.get('ali', 'chiuse'); ac, an = k.get('ala', ('#7a5a3a', '#4e3824'))
    for s in (-1, 1):
        if ali == 'chiuse':
            pelle([('p', (-bx * .1, s * by * .86, zc + bz * .06), (bx * .72, by * .3, bz * .62), (0, -tilt * 1.2, s * -.06)),
                   ('t', [(-bx * .35, s * by * .88, zc), (-bx * 1.12, s * by * .45, zc - bz * .28 - math.sin(tilt) * bx * .4)], [by * .26, .018])],
                  lambda p, n, s=s: an if p[0] < -bx * .48 or (p[2] < zc - bz * .2) else ac, .016, grana=.08)
        else:
            apri = k.get('apertura', .72); su = k.get('alzata', .5)
            r0v = V((bx * .12, s * by * .75, zc + bz * .3))
            for i in range(9):
                t = i / 8
                base = r0v + V((-.02 - .04 * t, s * apri * t * .72, su * t * .72 - .1 * t * t))
                fine = base + V((-.22 - .12 * math.sin(t * 2.6), s * apri * .26 * t, -.05 + su * .2 * t))
                tubo([tuple(base), tuple(base.lerp(fine, .55)), tuple(fine)], [.042, .038, .012], mat(an if i > 4 else ac, .7), 8)
            tubo([tuple(r0v), tuple(r0v + V((-.02, s * apri * .42, su * .46))), tuple(r0v + V((-.06, s * apri * .72, su * .62)))], [.07, .05, .025], mat(ac, .7), 10)
            su_, giu_ = [], []
            for i in range(9):
                t = i / 8
                base = r0v + V((-.02 - .04 * t, s * apri * t * .72, su * t * .72 - .1 * t * t))
                su_.append(base); giu_.append(base + V((-.17 - .09 * math.sin(t * 2.6), s * apri * .18 * t, -.04 + su * .14 * t)))
            bm = bmesh.new()
            va = [bm.verts.new(p) for p in su_]; vb = [bm.verts.new(p) for p in giu_]
            for i in range(8): bm.faces.new((va[i], va[i + 1], vb[i + 1], vb[i]))
            _nuovo('vela', bm, mat(ac, .7, grana=.1, scala=9))
    # zampe
    zc_ = k.get('zampe', '#d98a2b')
    if g > .03:
        for s in (-1, 1):
            y = s * by * .42
            tubo([(.0, y, zc - bz * .6), (-.035 * (g > .3), y, g * .55), (.02, y, .025)], [.03 if g < .3 else .026, .022, .02], mat(zc_, .5), 8)
            for dx, dy in ((.11, 0), (.08, .06), (.08, -.06), (-.06, 0)):
                tubo([(.02, y, .025), (.02 + dx * .6, y + dy * .6, .018), (.02 + dx, y + dy, .012)], [.018, .015, .008], mat(zc_, .5), 6)
    if k.get('ciuffo'):
        col, punta_, n, L = k['ciuffo']
        for i in range(n):
            a = -.2 + i * (1.5 / max(1, n - 1))
            p0 = testa + V((-hr * .1, 0, hr * .82)); d = V((-math.sin(a), 0, math.cos(a)))
            tubo([tuple(p0), tuple(p0 + d * L * .65), tuple(p0 + d * L)], [.028, .024, .012], mat(col, .6), 8)
            palla(mat(punta_, .6), p0 + d * L, .028, sub=2)
    if k.get('corna_orecchie'):
        for s in (-1, 1):
            cono(k['corna_orecchie'], testa + V((0, s * hr * .55, hr * .68)), (-.2, s * .5, 1), hr * .26, hr * .75, lati=10)
    return info

def penne(main, pancia=None, testa=None, dorso=None, coda=None, extra=None):
    def fabbrica(i):
        def f(p, n):
            if extra:
                c = extra(p, n, i)
                if c: return c
            if testa and (V(p) - i['testa']).length < i['hr'] * 1.22: return testa
            if coda and p[0] < -i['bx'] * .82: return coda
            if pancia and (n[0] > .15 or n[2] < -.35) and p[2] < i['testa'].z - i['hr'] * .35 and p[0] > -i['bx'] * .55: return pancia
            if dorso and n[2] > .55: return dorso
            return main
        return f
    return fabbrica

# ---------------- la tabella delle specie ----------------
def lontra():
    i = quadrupede(dict(lung=.9, gamba=.13, corpo=(.2, .2), collo=(.12, .3), rc=.15, testa=.17, muso=(.13, -.05), rm=.085, coda='grossa', cg=.07, cg2=.052,
        col=manto('#7a4f2e', '#d9b98c', '#5e3b22', '#e8d2ac'), orecchie=('tonda', .048, .08), orecchio='#6b4426', baffi=True, rnaso=.045))

def castoro():
    i = quadrupede(dict(lung=.72, gamba=.15, corpo=(.27, .27), collo=(.14, .2), testa=.2, muso=(.13, -.06), rm=.1, coda='no', cg=.085,
        col=manto('#8a5a32', '#b5855a', '#5a381e', '#c79c70'), orecchie=('tonda', .05, .085), orecchio='#6b4426', baffi=True, rnaso=.052))
    c = V((-.55, 0, .14))
    palla(mat('#4a3426', .85, grana=.3, scala=26), c, 1, sc=(.27, .16, .035), sub=4, rot=(0, -.25, 0))
    for k in range(-2, 3):
        tubo([(c.x - .2, k * .055, c.z - .015), (c.x + .2, k * .05, c.z + .09)], [.006, .006], mat('#2e2018', .9), 5)
    for s in (-.028, .028):
        cubo(mat('#f3dfa0', .35), (i['muso'].x + .075, s, i['muso'].z - .085), (.025, .045, .085), smusso=.01)

def cervo():
    i = quadrupede(dict(lung=.74, gamba=.5, corpo=(.21, .23), collo=(.2, .42), rc=.13, testa=.155, muso=(.17, -.07), rm=.062, coda='corta', cg=.075, cg2=.042,
        col=manto('#a5622f', '#ecd9b4', '#6d401f', '#f0e0bc', extra=lambda p, n, i: '#f4ead2' if p[0] < -.33 and p[2] > .5 and n[0] < -.3 else None),
        orecchie=('punta', .07, .17), orecchio='#8c5128', iride='#3a2210', rocchio=.024))
    for s in (-1, 1): corna_cervo((i['testa'].x - .03, s * .06, i['testa'].z + .13), s)

def capriolo():
    i = quadrupede(dict(lung=.64, gamba=.4, corpo=(.2, .21), collo=(.17, .32), rc=.12, testa=.155, muso=(.14, -.06), rm=.06, coda='corta', cg=.07, cg2=.04,
        col=manto('#c2813f', '#f3e3bf', '#8a5626', '#f7ead0', extra=lambda p, n, i: '#fff6e0' if p[0] < -.28 and p[2] > .4 and n[0] < -.35 else None),
        orecchie=('punta', .08, .19), orecchio='#a86a32', iride='#3a2210', rocchio=.027))
    for s in (-1, 1): corna_cervo((i['testa'].x - .02, s * .05, i['testa'].z + .12), s, '#b99b70', .42)

def lepre():
    i = quadrupede(dict(lung=.52, gamba=.17, corpo=(.2, .24), collo=(.14, .26), testa=.18, muso=(.11, -.05), rm=.08, coda='corta', cg=.07, cg2=.055,
        col=manto('#c29a68', '#f6ead0', None, '#f8efda'), orecchie=('lunga', .08, .42), orecchio='#b0875a', dentro='#f0b8a8', iride='#4a2a10', rocchio=.038, baffi=True, naso='#c97a72', rnaso=.032))
    for x, y in ((-.22, -.19), (-.22, .19)):
        palla(mat('#b98f5e', .85, grana=.12, scala=13), (x, y, .2), 1, sc=(.17, .1, .17), sub=3)
    palla(mat('#fbf4e4', .9), tuple(i['punta']), .085, sub=3)

def volpe():
    quadrupede(dict(lung=.68, gamba=.3, corpo=(.19, .2), collo=(.17, .26), testa=.175, muso=(.21, -.07), rm=.04, coda='folta', cg=.07, cg2=.042,
        col=manto('#e0671f', '#fbf1e0', '#2e1a10', '#fbf1e0', '#fbf1e0'), orecchie=('punta', .1, .21), orecchio='#c85414', dentro='#2e1a10', iride='#c98a10', rocchio=.032, baffi=True, rnaso=.04))

def lupo():
    quadrupede(dict(lung=.78, gamba=.4, corpo=(.22, .24), collo=(.18, .28), rc=.17, testa=.19, muso=(.22, -.06), rm=.065, coda='folta', cg=.085, cg2=.052,
        col=manto('#7d8490', '#d8dade', '#9aa0a8', '#e8e8ea', '#4a505a', lambda p, n, i: '#4f5561' if n[2] > .75 and p[0] < i['L'] * .2 and p[2] > i['zc'] else None),
        orecchie=('punta', .095, .19), orecchio='#5a606c', dentro='#c9a9a0', iride='#e0a81a', rocchio=.032, rnaso=.045))

def orso():
    quadrupede(dict(lung=.82, gamba=.28, corpo=(.34, .36), collo=(.2, .2), rc=.24, testa=.24, muso=(.19, -.08), rm=.095, coda='corta', cg=.14, cg2=.11,
        col=manto('#6e4526', '#7d5130', '#553319', '#c9a074'), orecchie=('tonda', .085, .13), orecchio='#5a3519', dentro='#a87a52', rocchio=.03, rnaso=.058, voxel=.024))

def cinghiale():
    i = quadrupede(dict(lung=.76, gamba=.22, corpo=(.29, .31), collo=(.17, .07), rc=.22, testa=.22, muso=(.24, -.1), rm=.095, coda='lunga', cg=.1, cg2=.06,
        col=manto('#584236', '#6f5546', '#2e221c', '#8a6b58'), orecchie=('punta', .09, .18), orecchio='#3e2d24', dentro='#8a6458', rocchio=.028, naso='#d9958a', rnaso=.075))
    m = i['muso']
    for s in (-1, 1):
        tubo([(m.x - .06, s * .09, m.z - .045), (m.x + .03, s * .13, m.z - .05), (m.x + .055, s * .14, m.z + .035)], [.028, .02, .005], mat('#fff3d6', .3), 10)
    for k in range(13):
        x = i['testa'].x - .08 - k * .055; z = i['zc'] + i['rz'] + (.07 if k < 3 else .0) - (k > 9) * .03
        cono('#2e221c', (x, 0, z - .06), (-.35, 0, 1), .045, .15, lati=8)

def tasso():
    def testa_strisce(p, n, i):
        t = i['testa']
        if (V(p) - t).length < i['hr'] * 1.75 and p[0] > t.x - i['hr'] * .6:
            if i['hr'] * .3 < abs(p[1]) < i['hr'] * .72 and p[2] > t.z - i['hr'] * .05: return '#22201f'
            return '#f4f1e8'
        if p[2] < i['zc'] - i['rz'] * .2: return '#26221f'
        return '#8d8f91'
    quadrupede(dict(lung=.72, gamba=.17, corpo=(.27, .25), collo=(.19, .12), testa=.18, muso=(.19, -.05), rm=.05, coda='corta', cg=.09,
        col=manto('#8d8f91', extra=testa_strisce), orecchie=('tonda', .05, .08), orecchio='#2a2624', dentro='#f4f1e8', occhio=(.6, .62, .2), rocchio=.028, rnaso=.048))

def camoscio():
    def faccia(p, n, i):
        t = i['testa']
        if (V(p) - t).length < i['hr'] * 1.8:
            if abs(abs(p[1]) - i['hr'] * .48) < i['hr'] * .17 and p[0] > t.x: return '#2c1c12'
            return '#f0e2c2' if p[2] < t.z + i['hr'] * .35 else '#c89a64'
        return None
    i = quadrupede(dict(lung=.62, gamba=.38, corpo=(.22, .23), collo=(.16, .32), rc=.13, testa=.16, muso=(.13, -.07), rm=.062, coda='corta', cg=.085, cg2=.048,
        col=manto('#8a5a34', '#d9b98c', '#4a2e1a', extra=faccia), orecchie=('punta', .06, .15), orecchio='#6d4526', rocchio=.028))
    for s in (-1, 1): corna_curve((i['testa'].x + .02, s * .06, i['testa'].z + .13), s, '#2a2220', .1, .03, 2.7, False)

def stambecco():
    i = quadrupede(dict(lung=.68, gamba=.34, corpo=(.25, .26), collo=(.17, .3), rc=.16, testa=.17, muso=(.13, -.07), rm=.068, coda='corta', cg=.095, cg2=.055,
        col=manto('#a58660', '#e6d5b2', '#5c4630', '#d9c4a0'), orecchie=('punta', .065, .13), orecchio='#8c6e4c', rocchio=.029))
    for s in (-1, 1): corna_curve((i['testa'].x, s * .07, i['testa'].z + .15), s, '#6e5a42', .25, .06, 2.5)
    tubo([(i['muso'].x - .1, 0, i['muso'].z - .08), (i['muso'].x - .1, 0, i['muso'].z - .22)], [.04, .008], mat('#5c4630', .9), 8)

def gatto():
    righe = lambda p, n, i: '#4c3f34' if n[2] > -.1 and math.sin(p[0] * 34 + p[2] * 9) > .62 and p[2] > i['g'] * .7 and not (p[0] > i['testa'].x + i['hr'] * .3 and p[2] < i['testa'].z + i['hr'] * .25) else None
    quadrupede(dict(lung=.6, gamba=.26, corpo=(.2, .21), collo=(.15, .27), testa=.2, muso=(.07, -.07), rm=.075, coda='lunga', cg=.072, cg2=.05,
        col=manto('#b0977c', '#efe3cc', '#8a735c', '#f4ead6', '#3a3028', righe), orecchie=('punta', .1, .17), orecchio='#8a735c', dentro='#e8b4a4',
        iride='#b9c23a', rocchio=.038, occhio=(.72, .48, .14), baffi=True, naso='#c9827a', rnaso=.032))

def lince():
    pois = lambda p, n, i: '#6b4a2e' if p[2] > i['g'] * .5 and n[2] > -.25 and (V(p) - i['testa']).length > i['hr'] * 1.25 and macchie(p, 13, .34, 3) else None
    i = quadrupede(dict(lung=.66, gamba=.36, corpo=(.23, .24), collo=(.15, .3), testa=.215, muso=(.08, -.08), rm=.085, coda='corta', cg=.1, cg2=.066,
        col=manto('#d0a268', '#f6ecd6', None, '#f8f0dc', '#201812', pois), orecchie=('punta', .1, .18), orecchio='#a87a48', dentro='#e8c4a8',
        iride='#c9b020', rocchio=.038, occhio=(.72, .48, .16), baffi=True, naso='#b4706a', rnaso=.035))
    t = i['testa']; hr = i['hr']
    for s in (-1, 1):
        cono('#1c1410', (t.x - hr * .42, s * hr * .72, t.z + hr * 1.4), (-.25, s * .2, 1), .022, .12, lati=8)
        for k in range(3):
            cono('#f6ecd6', (t.x - .02 - k * .03, s * hr * .8, t.z - hr * .4 - k * .02), (-.35, s, -.55), .045, .15 - k * .02, lati=8)

def ermellino():
    quadrupede(dict(lung=.8, gamba=.13, corpo=(.14, .14), collo=(.1, .36), rc=.11, testa=.145, muso=(.11, -.04), rm=.055, coda='lunga', cg=.055, cg2=.038,
        col=manto('#f6f2ea', '#fffdf6', '#e8e2d4', None, '#1a1412'), orecchie=('tonda', .05, .085), orecchio='#e8e2d4', iride=None, rocchio=.028, baffi=True, naso='#c9827a', rnaso=.03))

def martora():
    gola = lambda p, n, i: '#f2c25a' if p[0] > i['L'] * .2 and n[0] > .1 and p[2] < i['testa'].z - i['hr'] * .45 and p[2] > i['g'] else None
    quadrupede(dict(lung=.76, gamba=.18, corpo=(.165, .17), collo=(.12, .32), rc=.12, testa=.155, muso=(.13, -.05), rm=.052, coda='folta', cg=.062, cg2=.044,
        col=manto('#5c3820', '#6e4528', '#33200f', '#9a7452', None, gola), orecchie=('tonda', .065, .11), orecchio='#4a2c18', dentro='#e8c48a', rocchio=.028, baffi=True, rnaso=.034))

def ghiro():
    cerchi = lambda p, n, i: '#3c3a3e' if abs((V(p) - (i['testa'] + V((i['hr'] * .55, math.copysign(i['hr'] * .66, p[1]), i['hr'] * .2)))).length) < i['hr'] * .3 else None
    quadrupede(dict(lung=.46, gamba=.11, corpo=(.22, .23), collo=(.14, .17), testa=.2, muso=(.09, -.05), rm=.065, coda='folta', cg=.062, cg2=.045,
        col=manto('#9a97a0', '#f0ebe2', '#c9b4a4', '#f4efe6', extra=cerchi), orecchie=('tonda', .09, .14), orecchio='#8a8690', dentro='#e8b4a8',
        rocchio=.05, occhio=(.64, .62, .18), baffi=True, naso='#d98a86', rnaso=.032))

def marmotta():
    pelo, pancia = '#a8743f', '#e8c894'
    testa = V((.06, 0, .88))
    pelle([('p', (-.02, 0, .34), (.27, .25, .34)), ('p', (.0, 0, .58), (.21, .2, .24)), ('p', tuple(testa), (.21, .2, .19)), ('t', [(.14, 0, .85), (.25, 0, .82)], [.11, .07]),
           ('t', [(-.2, 0, .12), (-.44, 0, .06)], [.09, .05]), ('p', (.02, -.2, .14), (.2, .11, .15)), ('p', (.02, .2, .14), (.2, .11, .15))],
          lambda p, n: pancia if n[0] > .45 and p[2] < .74 else '#c99c66' if (V(p) - testa).length < .3 and p[2] < .85 and p[0] > .14 else pelo)
    for s in (-1, 1):
        pelle([('t', [(.06, s * .19, .62), (.22, s * .16, .52), (.28, s * .07, .5)], [.075, .05, .045])], '#8c5e30', .016)
        zampa(.1, s * .17, .0, '#6d4522', .09)
        orecchio((.0, s * .14, 1.02), (-.1, s * .5, 1), .06, .09, '#8c5e30', '#d9a878', punta=False)
    occhi(.19, .132, .93, .033); naso((.32, 0, .84), .035); baffi((.27, 0, .81), L=.15)
    for s in (-.022, .022): cubo(mat('#fff3d0', .35), (.285, s, .755), (.02, .036, .06), smusso=.008)

def scoiattolo():
    rosso, pancia = '#c85a22', '#f6e2c0'
    testa = V((.16, 0, .74))
    pelle([('p', (-.02, 0, .32), (.2, .18, .27), (0, .35, 0)), ('p', (.08, 0, .52), (.14, .14, .17)), ('p', tuple(testa), (.18, .165, .165)), ('t', [(.24, 0, .71), (.34, 0, .68)], [.09, .045]),
           ('p', (-.08, -.15, .2), (.17, .1, .17)), ('p', (-.08, .15, .2), (.17, .1, .17))],
          lambda p, n: pancia if n[0] > .4 and p[2] < .64 else pancia if (V(p) - testa).length < .24 and p[2] < .72 and p[0] > .22 else rosso)
    coda = curva((-.2, 0, .16), (-.68, 0, .1), (-.66, 0, .92), (-.3, 0, 1.06), 14) + curva((-.3, 0, 1.06), (-.14, 0, 1.12), (-.04, 0, .98), (-.1, 0, .88), 6)[1:]
    rr = [.07, .1, .13, .155, .17, .18, .19, .195, .2, .195, .185, .175, .165, .15, .13, .12, .11, .095, .08, .06, .035]
    pelle([('t', coda, rr)], lambda p, n: '#e88a3a' if macchie(p, 11, .12) else '#a84414', .021, ruvido=.9, grana=.22, liscio=2)
    for s in (-1, 1):
        orecchio((testa.x - .04, s * .1, testa.z + .12), (-.12, s * .28, 1), .06, .18, rosso, '#f0b890')
        pelle([('t', [(.1, s * .13, .52), (.26, s * .09, .46), (.34, s * .04, .5)], [.055, .036, .032])], '#b04c1a', .014)
        zampa(.03, s * .14, .0, '#a84414', .085)
    occhi(testa.x + .09, .125, testa.z + .04, .038); naso((.38, 0, .695), .028); baffi((.33, 0, .67), L=.14)
    # la ghianda tra le zampe
    palla(mat('#c99a52', .45), (.4, 0, .48), .07, sc=(.9, .9, 1.15), sub=3); palla(mat('#6d4526', .9, grana=.3, scala=30), (.4, 0, .545), .078, sc=(1, 1, .55), sub=3)

def riccio():
    muso = '#d9a878'
    testa = V((.3, 0, .26))
    pelle([('p', (-.06, 0, .3), (.36, .3, .27)), ('p', tuple(testa), (.17, .17, .15)), ('t', [(.36, 0, .24), (.56, 0, .2)], [.1, .035])],
          lambda p, n: muso if p[0] > .2 and (p[2] < .34 or p[0] > .36) or n[2] < -.2 else '#6b4a30')
    r = random.Random(5)
    for k in range(620):
        u = r.uniform(0, 2 * math.pi); v = r.uniform(-.1, 1); c = math.sqrt(1 - v * v)
        n = V((c * math.cos(u), c * math.sin(u), v)); p = V((-.06 + .36 * n.x, .3 * n.y, .3 + .27 * n.z))
        if p.x > .17 and p.z < .46: continue
        d = V((n.x - .75, n.y * .9, n.z + .25)).normalized()
        cono(('#4a3020', '#8a6440', '#d9bc8c')[k % 3 if k % 7 else 2], p - d * .03, d, .022, .15, lati=5)
    occhi(.41, .1, .3, .03); naso((.6, 0, .205), .036)
    for s in (-1, 1):
        orecchio((.25, s * .13, .37), (-.1, s * .55, 1), .05, .085, '#a87a52', '#e8b8a0', punta=False)
        for x in (-.22, .2): zampa(x, s * .2, .0, '#8a6440', .065)

# ---- uccelli ----
def airone():
    uccello(dict(gamba=.62, corpo=(.3, .17, .19), piega=.35, collo=(.18, .5), collo_s=(1.1, .25, -.3, .9), rc=(.09, .06), testa=.11, becco=(.3, .034, '#e8a82a'), zampe='#c99a3a',
        col=penne('#7d96b0', '#eef2f6', '#f4f7fa', '#64809c', extra=lambda p, n, i: '#22304a' if (V(p) - i['testa']).length < i['hr'] * 1.3 and p[2] > i['testa'].z + i['hr'] * .35 else None),
        ala=('#6a86a6', '#2f4462'), iride='#e8c020', ciuffo=('#22304a', '#22304a', 1, .2)))

def fenicottero():
    i = uccello(dict(gamba=.66, corpo=(.3, .19, .2), piega=.28, collo=(.12, .52), collo_s=(2.0, .1, -1.3, 1.0), rc=(.085, .055), testa=.11, becco=(.05, .045, '#f8d8c8'), zampe='#e8607a',
        col=penne('#f786a4', '#ffb0c4'), ala=('#f56a90', '#d8406a'), iride='#f4d030'))
    t = i['testa']; b = t + V((.13, 0, -.02))
    tubo([tuple(b), (b.x + .09, 0, b.z - .025), (b.x + .12, 0, b.z - .1), (b.x + .1, 0, b.z - .17)], [.05, .042, .03, .008], mat('#f4e4da', .35), 10)
    tubo([(b.x + .115, 0, b.z - .085), (b.x + .12, 0, b.z - .12), (b.x + .1, 0, b.z - .175)], [.034, .03, .009], mat('#1c1214', .3), 10)

def cicogna():
    uccello(dict(gamba=.6, corpo=(.31, .18, .2), piega=.3, collo=(.15, .44), collo_s=(.9, .3, .1, .85), rc=(.1, .065), testa=.11, becco=(.32, .038, '#e8452a'), zampe='#e8452a',
        col=penne('#f8f7f2', None, None, None, '#1c1c22'), ala=('#f0efe8', '#1c1c22')))

def gru():
    i = uccello(dict(gamba=.58, corpo=(.31, .19, .2), piega=.22, collo=(.13, .5), collo_s=(1.0, .3, .0, .8), rc=(.095, .058), testa=.11, becco=(.18, .034, '#b8a070'), zampe='#3a3a40',
        col=penne('#a4adb8', '#c8ced6', extra=lambda p, n, i: '#e8342a' if (V(p) - i['testa']).length < i['hr'] * 1.3 and p[2] > i['testa'].z + i['hr'] * .5 else '#24242c' if (V(p) - i['testa']).length < i['hr'] * 2.2 else None),
        ala=('#98a2ae', '#545c68'), coda=.12, iride='#e85a20'))
    for k in range(6):
        tubo(curva((-.2, (k - 2.5) * .045, i['zc'] + .1), (-.42, (k - 2.5) * .06, i['zc'] + .14), (-.55, (k - 2.5) * .07, i['zc']), (-.58, (k - 2.5) * .08, i['zc'] - .18), 8),
             [.04, .04, .038, .034, .03, .025, .02, .014, .008], mat('#545c68' if k % 2 else '#7a828e', .7), 8)

def martin():
    uccello(dict(gamba=.07, corpo=(.24, .2, .2), piega=.55, collo=(.08, .2), testa=.18, rc=(.14, .13), becco=(.3, .05, '#2a2226'), becco_giu=-.08, zampe='#e8582a',
        col=penne('#1296c8', '#f28a26', None, '#0a6aa8', extra=lambda p, n, i: '#f28a26' if (V(p) - (i['testa'] + V((i['hr'] * .3, math.copysign(i['hr'] * .85, p[1]), -i['hr'] * .1)))).length < i['hr'] * .4
                  else '#fbf6ea' if (V(p) - i['testa']).length < i['hr'] * 1.15 and p[2] < i['testa'].z - i['hr'] * .45 and n[0] > 0 else '#27c4e0' if n[2] > .6 and macchie(p, 26, .2) else None),
        ala=('#0f7fc0', '#075a92'), coda=.2))

def picchio():
    uccello(dict(gamba=.09, corpo=(.29, .19, .2), piega=.7, collo=(.06, .25), testa=.155, rc=(.13, .12), becco=(.24, .045, '#4a4e58'), becco_giu=0, zampe='#6a6e76',
        col=penne('#1e1e26', '#f4efe2', None, None, extra=lambda p, n, i: ('#e22a20' if p[2] > i['testa'].z + i['hr'] * .35 else '#fbf6ea' if p[2] < i['testa'].z - i['hr'] * .1 else '#1e1e26') if (V(p) - i['testa']).length < i['hr'] * 1.22
                  else '#e22a20' if p[0] < -i['bx'] * .25 and p[2] < i['zc'] - i['bz'] * .35 and n[2] < -.1 else None),
        ala=('#24242e', '#101016'), coda=.3, ciuffo=('#e22a20', '#e22a20', 4, .13)))

def civetta(corpo_, petto, disco_, macchia, iride, orecchie=None, k=1.0):
    testa_g = .25 * k
    def disco_f(p, n, i):
        t = i['testa']
        if (V(p) - t).length < i['hr'] * 1.35 and n[0] > .2: return disco_
        if n[0] > .3 and p[2] < t.z - i['hr'] * .8: return macchia if macchie(p, 17, .26, 4) else petto
        if n[2] > .2 and macchie(p, 14, .34, 9): return macchia
        return None
    i = uccello(dict(gamba=.07, corpo=(.27 * k, .25 * k, .3 * k), piega=1.0, collo=(-.02, .34 * k), testa=testa_g, rc=(.2 * k, .2 * k), becco=(.09, .045, '#e8b030'), becco_giu=-.9, zampe='#e8b84a',
        col=penne(corpo_, petto, extra=disco_f), ala=(corpo_, macchia), iride=iride, rocchio=.062 * k, coda=.16, corna_orecchie=orecchie, niente_occhi=True))
    t = i['testa']
    for s in (-1, 1):
        toro(mat(macchia, .8), (t.x + testa_g * .9, s * testa_g * .4, t.z + testa_g * .12), testa_g * .34, .022, rot=(0, math.pi / 2, s * .34))
        occhio_avanti((t.x + testa_g * .92, s * testa_g * .4, t.z + testa_g * .12), testa_g * .28, iride)

def gufo(): civetta('#8a5e34', '#e2c090', '#e8cda0', '#54361c', '#f2a010', '#54361c', 1.05)
def allocco(): civetta('#8c7e70', '#ddd2c0', '#e8e0d2', '#4e443a', '#1c1008', None, 1.0)

def aquila():
    uccello(dict(gamba=.16, corpo=(.36, .22, .23), piega=.45, collo=(.1, .26), testa=.155, rc=(.15, .12), becco=(.13, .062, '#f4c020'), becco_curvo=True, zampe='#f4c020',
        col=penne('#5c3c1e', '#6e4a26', '#fbf7ee', None, '#f4eee0'), ali='aperte', ala=('#5c3c1e', '#33210f'), apertura=.9, alzata=.6, iride='#f2b810', coda=.34))

def falco():
    barre = lambda p, n, i: '#5a3a24' if n[0] > .2 and p[2] < i['testa'].z - i['hr'] * 1.1 and macchie((p[0] * .4, p[1], p[2]), 22, .24, 2) else \
        '#33240f' if (V(p) - (i['testa'] + V((i['hr'] * .4, math.copysign(i['hr'] * .85, p[1]), -i['hr'] * .45)))).length < i['hr'] * .36 else None
    uccello(dict(gamba=.14, corpo=(.3, .19, .2), piega=.65, collo=(.07, .22), testa=.15, rc=(.13, .11), becco=(.1, .05, '#4a4e58'), becco_curvo=True, zampe='#f4c020',
        col=penne('#8a5636', '#f0dcb8', '#7a7e8c', None, '#5a606e', barre), ala=('#9a5e38', '#4a2e1c'), iride='#2a1808', coda=.36))

def rondine():
    i = uccello(dict(gamba=.04, corpo=(.28, .15, .16), piega=.15, collo=(.08, .14), testa=.14, rc=(.11, .1), becco=(.08, .035, '#1c1a20'), zampe='#3a2a2a',
        col=penne('#1c2c5c', '#fbf4e6', None, '#243a78', extra=lambda p, n, i: '#c8462a' if (V(p) - i['testa']).length < i['hr'] * 1.2 and p[2] < i['testa'].z - i['hr'] * .2 and n[0] > 0 else None),
        ali='aperte', ala=('#22366e', '#111a3a'), apertura=1.0, alzata=.45, coda=.1))
    for s in (-1, 1):
        tubo([(-.24, s * .03, i['zc'] - .03), (-.48, s * .09, i['zc'] - .06), (-.68, s * .18, i['zc'] - .08)], [.05, .025, .006], mat('#111a3a', .6), 8)

def gabbiano():
    uccello(dict(gamba=.2, corpo=(.34, .2, .21), piega=.25, collo=(.08, .24), testa=.15, rc=(.14, .11), becco=(.17, .048, '#f4c424'), becco_curvo=True, zampe='#f4a838',
        col=penne('#fbfaf6'), ala=('#9aa8b8', '#262a34'), iride='#f4d840', coda=.18))

def upupa():
    righe = lambda p, n, i: ('#1c1614' if math.sin(p[0] * 30) > .0 else '#f8efe0') if p[0] < -i['bx'] * .15 and p[2] < i['testa'].z - .2 and p[0] > -i['bx'] * 1.05 else None
    uccello(dict(gamba=.17, corpo=(.27, .18, .19), piega=.45, collo=(.09, .25), testa=.14, rc=(.12, .1), becco=(.28, .03, '#4a3428'), becco_giu=-.28, zampe='#7a5a4a',
        col=penne('#e8964e', '#f2b478', None, None, '#1c1614', righe), ala=('#1c1614', '#f8efe0'), coda=.28, ciuffo=('#f0a058', '#1c1614', 7, .3)))

# ---- piccoli ----
def rana():
    verde, pancia = '#4fae2c', '#e8ec8a'
    pelle([('p', (-.02, 0, .24), (.33, .27, .2), (0, -.28, 0)), ('p', (.2, 0, .34), (.22, .25, .16)), ('p', (.19, -.14, .45), (.11, .11, .11)), ('p', (.19, .14, .45), (.11, .11, .11)),
           ('t', [(-.2, -.2, .2), (-.02, -.4, .24), (-.28, -.42, .08), (-.02, -.44, .03)], [.1, .09, .055, .03]),
           ('t', [(-.2, .2, .2), (-.02, .4, .24), (-.28, .42, .08), (-.02, .44, .03)], [.1, .09, .055, .03]),
           ('t', [(.2, -.18, .24), (.3, -.24, .1), (.4, -.25, .03)], [.065, .042, .03]), ('t', [(.2, .18, .24), (.3, .24, .1), (.4, .25, .03)], [.065, .042, .03])],
          lambda p, n: pancia if n[2] < -.1 or (n[0] > .35 and p[2] < .33) else '#2f7a1c' if n[2] > .5 and macchie(p, 9, .3, 1) else verde, .017, ruvido=.45, grana=.07)
    occhio((.23, -.2, .48), .058, '#f2c020'); occhio((.23, .2, .48), .058, '#f2c020')
    tubo([(.36, -.17, .3), (.425, -.07, .28), (.44, 0, .278), (.425, .07, .28), (.36, .17, .3)], [.006, .012, .013, .012, .006], mat('#1c4a12', .5), 6)
    for s in (-1, 1):
        for dx, dy in ((.11, 0), (.08, .07), (.08, -.07)):
            palla(mat('#6cc83c', .4), (.4 + dx, s * .25 + dy, .025), .028, sub=2)
            tubo([(.38, s * .25, .03), (.4 + dx, s * .25 + dy, .025)], [.016, .01], mat('#4fae2c', .45), 6)

def trota():
    z = .5
    via = curva((-.5, 0, z - .2), (-.2, 0, z + .16), (.18, 0, z + .24), (.48, 0, z + .08), 14)
    rr = [.045, .07, .1, .135, .16, .18, .19, .19, .185, .17, .155, .135, .11, .08, .045]
    def squame(p, n):
        if n[2] > .62: return '#3f6e4c' if not macchie(p, 24, .24, 6) else '#1c2a20'
        if n[2] > .05: return '#1c2a20' if macchie(p, 22, .36, 6) else '#e2607a' if n[2] < .34 else '#8ab48c'
        return '#e8ecf0'
    pelle([('t', via, rr)], squame, .016, ruvido=.28, grana=.06)
    coda = V(via[0])
    for dz in (.22, -.18):
        tubo([(coda.x + .06, 0, coda.z), (coda.x - .1, 0, coda.z + dz * .6), (coda.x - .2, 0, coda.z + dz)], [.05, .032, .006], mat('#4f8a5c', .45), 8)
    tubo([(coda.x + .04, 0, coda.z), (coda.x - .14, 0, coda.z + .02)], [.035, .006], mat('#8ab48c', .45), 8)
    for k in range(5):
        tubo([(.08 - k * .06, 0, z + .3 - k * .012), (.0 - k * .07, 0, z + .44 - k * .055)], [.022, .004], mat('#3f6e4c', .45), 6)
    for s in (-1, 1):
        for k in range(3):
            tubo([(.18, s * .17, z + .05), (.07 - k * .045, s * (.27 - k * .02), z + .01 - k * .035)], [.022, .004], mat('#e8a05a', .45), 6)
        occhio((.37, s * .115, z + .17), .048, '#f2c020')
    tubo([(.53, -.02, z + .06), (.45, -.085, z + .03)], [.008, .008], mat('#4a2a22', .6), 6)

def pipistrello():
    z = .6
    pelle([('p', (0, 0, z), (.17, .16, .2)), ('p', (.1, 0, z + .22), (.16, .165, .15)), ('t', [(.2, 0, z + .18), (.26, 0, z + .17)], [.075, .05])],
          lambda p, n: '#b08a72' if n[0] > .4 and p[2] < z + .08 else '#5a4252', .017, ruvido=.9, grana=.2)
    for s in (-1, 1):
        orecchio((.08, s * .1, z + .32), (.0, s * .4, 1), .085, .22, '#4a3444', '#d9a0a0')
        ossa = [(0, s * .14, z + .08), (-.02, s * .46, z + .34), (-.06, s * .86, z + .26)]
        dita = [(-.08, s * .76, z - .06), (-.07, s * .53, z - .16), (-.05, s * .32, z - .2), (-.03, s * .14, z - .14)]
        contorno = ossa + dita
        bm = bmesh.new()
        vs = [bm.verts.new(p) for p in contorno]
        c = bm.verts.new((-.04, s * .36, z + .06))
        for i in range(len(vs)): bm.faces.new((c, vs[i], vs[(i + 1) % len(vs)]) if s > 0 else (c, vs[(i + 1) % len(vs)], vs[i]))
        _nuovo('ala', bm, mat('#7a5672', .7, grana=.1, scala=9))
        tubo(ossa, [.035, .024, .012], mat('#3a2836', .7), 8)
        for d in dita[:3]: tubo([ossa[1], d], [.016, .006], mat('#3a2836', .7), 6)
        cono('#f8f2e4', (.245, s * .028, z + .125), (0, 0, -1), .013, .045, lati=8)
    occhi(.215, .08, z + .26, .042); naso((.31, 0, z + .19), .028, '#3a2030')

def ape():
    z = .62
    pelle([('p', (-.2, 0, z - .03), (.3, .23, .22), (0, -.18, 0))], lambda p, n: '#2a1c14' if math.sin((p[0] + .2) * 27) > .25 else '#ffc21e', .017, ruvido=.75, grana=.14)
    pelle([('p', (.14, 0, z + .06), (.18, .18, .17))], '#c8861a', .016, ruvido=.95, grana=.3)
    pelle([('p', (.36, 0, z + .09), (.155, .17, .155))], '#2e2018', .016)
    occhio((.43, -.1, z + .11), .062); occhio((.43, .1, z + .11), .062)
    for s in (-1, 1):
        tubo(curva((.4, s * .06, z + .22), (.44, s * .1, z + .36), (.5, s * .13, z + .4), (.58, s * .15, z + .38), 8), [.012] * 9, mat('#1c120c', .6), 6)
        palla(mat('#1c120c', .5), (.58, s * .15, z + .38), .025, sub=2)
        for x, L in ((.06, .46), (-.1, .34)):
            palla(mat('#e8f6ff', .08, .2, emit='#cfe8ff', forza=.35), (x - .1, s * (L * .62), z + .2 + L * .34), 1, sc=(.13 if L > .4 else .1, L * .5, .014), sub=4, rot=(s * .55, -.3, s * .28))
        for x in (.2, .05, -.1):
            tubo([(x, s * .1, z - .08), (x + .02, s * .18, z - .22), (x + .06, s * .19, z - .3)], [.022, .018, .012], mat('#2a1c14', .7), 6)
    cono('#1c120c', (-.47, 0, z - .09), (-1, 0, -.2), .035, .11, lati=10)

def farfalla():
    z = .62
    pelle([('t', [(0, 0, z - .3), (.02, 0, z - .06), (.03, 0, z + .08)], [.045, .08, .07]), ('p', (.05, 0, z + .2), (.1, .1, .1))], '#3a2830', .014)
    occhio_avanti((.14, -.045, z + .22), .036, '#2a1a1e'); occhio_avanti((.14, .045, z + .22), .036, '#2a1a1e')
    for s in (-1, 1):
        tubo(curva((.06, s * .03, z + .28), (.08, s * .08, z + .48), (.1, s * .16, z + .56), (.12, s * .22, z + .54), 8), [.011] * 9, mat('#1c120c', .6), 6)
        palla(mat('#1c120c', .5), (.12, s * .22, z + .54), .03, sub=2)
        sopra = [(0, .02), (.14, .3), (.36, .46), (.55, .44), (.6, .28), (.5, .08), (.3, -.02), (0, -.04)]
        sotto = [(0, -.04), (.28, -.02), (.42, -.14), (.4, -.32), (.26, -.4), (.1, -.3), (0, -.16)]
        for forma, centro in ((sopra, (.3, .2)), (sotto, (.22, -.18))):
            for k, col, fuori in ((1.0, '#2a1a1e', 0), (.84, '#ff8a1e', .016), (.52, '#ffc93a', .032)):
                pts = [(centro[0] + (y - centro[0]) * k, centro[1] + (h - centro[1]) * k) for y, h in forma]
                bm = bmesh.new()
                vs = [bm.verts.new((-.03 + fuori - y * .22, s * y, z + h)) for y, h in pts]
                bm.faces.new(vs if s < 0 else vs[::-1])
                _nuovo('ala', bm, mat(col, .6))
        for y, h in ((.42, .42), (.53, .38), (.57, .27), (.36, -.3), (.28, -.36)):
            palla(mat('#fdf6e8', .6), (.02 - y * .22, s * y * .97, z + h * .96), .025, sub=1)

def rettile(col, pancia, macchia, soglia, scala_, cresta=None, ruvido=.3):
    via = curva((-.72, .1, .05), (-.46, -.16, .12), (-.22, .08, .17), (.04, .0, .18), 12) + curva((.04, 0, .18), (.2, -.03, .19), (.32, 0, .2), (.46, 0, .2), 6)[1:]
    rr = [.02, .03, .042, .055, .07, .085, .1, .115, .13, .14, .148, .15, .145, .14, .13, .115, .12, .125, .1]
    parti = [('t', via, rr), ('p', (.48, 0, .21), (.15, .14, .11))]
    for x, a in ((.22, 1), (-.16, -1)):
        for s in (-1, 1):
            parti.append(('t', [(x, s * .08, .17), (x + a * .02, s * .27, .14), (x + .1, s * .33, .035)], [.07, .048, .035]))
            for dx, dy in ((.1, 0), (.07, .07), (.07, -.05)):
                parti.append(('t', [(x + .1, s * .33, .03), (x + .1 + dx, s * .33 + dy, .022)], [.026, .018]))
    pelle(parti, lambda p, n: pancia if n[2] < -.1 else macchia if macchie(p, scala_, soglia, 8) else col, .016, ruvido=ruvido, grana=.06)
    occhio((.53, -.095, .29), .042, '#f2c020' if cresta else None); occhio((.53, .095, .29), .042, '#f2c020' if cresta else None)
    tubo([(.53, -.11, .18), (.615, -.04, .17), (.625, .02, .17), (.57, .1, .18)], [.006, .008, .008, .006], mat('#1c120c', .5), 6)
    if cresta:
        for k in range(2, 17):
            p = V(via[k]); cono(cresta, (p.x, p.y, p.z + rr[k] - .025), (-.3, 0, 1), .035, .06 + .05 * math.sin(k / 16 * 3.1), lati=8, sc=(1, .35, 1))

def salamandra(): rettile('#1c1a1e', '#2e2a2e', '#ffc81e', .2, 7.0)
def tritone(): rettile('#5a6e3a', '#f27a1e', '#243018', .28, 13.0, '#f29a2a', .4)

def tartaruga():
    def scaglie(p, n):
        q = V((p[0] * 5.2, p[1] * 5.2, p[2] * 5.2))
        d = noise.voronoi(q)[0]
        if n[2] < -.05: return '#d9b96a'
        return '#3a2e16' if d[1] - d[0] < .13 else '#8a7a2e' if d[0] > .28 else '#b8a040'
    pelle([('p', (-.05, 0, .26), (.38, .32, .22))], scaglie, .014, ruvido=.45, grana=.08)
    toro(mat('#6b5a22', .6), (-.05, 0, .2), .345, .042, sc=(1.07, .9, 1))
    pelle([('t', [(.28, 0, .19), (.44, 0, .28), (.54, 0, .33)], [.085, .075, .08]), ('p', (.58, 0, .34), (.13, .11, .1)), ('t', [(-.4, 0, .17), (-.54, 0, .11)], [.05, .012])] +
          [('t', [(x, s * .2, .2), (x + .07, s * .34, .1), (x + .1, s * .36, .04)], [.09, .075, .065]) for x in (.18, -.26) for s in (-1, 1)],
          lambda p, n: '#f2c838' if macchie(p, 17, .36, 2) else '#7a9440', .016)
    occhio((.63, -.075, .39), .032); occhio((.63, .075, .39), .032)

def cervovolante():
    r1, r2 = '#6e2416', '#3a1810'
    pelle([('p', (-.22, 0, .27), (.33, .24, .17))], lambda p, n: r2 if abs(p[1]) < .012 and n[2] > 0 else r1, .014, ruvido=.18, grana=.05)
    pelle([('p', (.13, 0, .27), (.14, .2, .13))], r2, .014, ruvido=.2)
    pelle([('p', (.31, 0, .26), (.11, .15, .1))], r2, .014, ruvido=.3)
    occhio((.35, -.13, .29), .036); occhio((.35, .13, .29), .036)
    for s in (-1, 1):
        pts = curva((.36, s * .06, .27), (.56, s * .2, .34), (.72, s * .18, .42), (.76, s * .04, .42), 12)
        tubo(pts, [.045 - .0028 * k for k in range(13)], mat('#8a3018', .22), 10)
        for k, d in ((5, (-.01, -.1, .02)), (9, (.04, -.07, .0))):
            p = V(pts[k]); tubo([tuple(p), tuple(p + V((d[0], d[1] * s, d[2])))], [.028, .006], mat('#8a3018', .22), 8)
        tubo([(.36, s * .1, .32), (.42, s * .24, .46), (.52, s * .32, .46)], [.014, .012, .01], mat('#1c0e08', .5), 6)
        palla(mat('#1c0e08', .4), (.53, s * .33, .46), .028, sub=2)
        for x, fx in ((.14, .34), (-.08, -.04), (-.3, -.52)):
            tubo([(x, s * .14, .22), ((x + fx) / 2, s * .4, .26), (fx, s * .48, .02)], [.035, .028, .016], mat(r2, .3), 8)

# ---------------- folletti: piccoli spiriti della natura ----------------
def faccino(p, r=.05, sorriso=True):
    occhi_y = r * 1.9
    for s in (-1, 1):
        palla(mat('#1a1020', .1), (p[0], p[1] + s * occhi_y * .9, p[2]), r, sc=(.7, 1, 1.25), sub=3)
        palla(mat('#ffffff', .2, emit='#ffffff', forza=1.6), (p[0] + r * .7, p[1] + s * occhi_y * .9 - r * .2, p[2] + r * .5), r * .34, sub=1)
        palla(mat('#ff9ac0', .7), (p[0] - r * .3, p[1] + s * occhi_y * 1.75, p[2] - r * 1.3), r * .6, sc=(.4, 1, .6), sub=2)
    if sorriso:
        tubo([(p[0] + r * .2, p[1] - r, p[2] - r * 1.1), (p[0] + r * .4, p[1], p[2] - r * 1.65), (p[0] + r * .2, p[1] + r, p[2] - r * 1.1)], [r * .14, r * .2, r * .14], mat('#3a1830', .4), 6)

def lumini(seme, n=9, r=.5, z=.55):
    rnd = random.Random(seme)
    for _ in range(n):
        palla(mat('#e8d0ff', .3, emit='#d8b8ff', forza=2.2), (rnd.uniform(-r, r), rnd.uniform(-r * .6, r * .6), rnd.uniform(z - .35, z + .5)), rnd.uniform(.012, .026), sub=1)

def alette(z, col='#dcc8ff', k=1.0, x=-.14):
    for s in (-1, 1):
        for alz, L in ((.6, .34), (-.1, .24)):
            palla(mat(col, .1, .2, emit=col, forza=.4), (x, s * (.16 + L * .4 * k), z + alz * L * .7), 1, sc=(.05, L * .5 * k, L * .24 * k), sub=4, rot=(s * alz, 0, 0))

def lucciola():
    pelle([('p', (.04, 0, .62), (.2, .2, .2)), ('p', (.02, 0, .86), (.21, .22, .19))], '#4a3a5a', .016)
    palla(mat('#fff27a', .3, emit='#ffe23a', forza=2.6), (-.02, 0, .38), .2, sc=(1, 1, 1.05), sub=3)
    faccino((.2, 0, .88)); alette(.66, k=1.2)
    for s in (-1, 1):
        tubo(curva((.02, s * .1, 1.02), (.04, s * .16, 1.18), (.1, s * .2, 1.22), (.18, s * .22, 1.18), 8), [.012] * 9, mat('#2a1c3a', .6), 6)
        palla(mat('#fff27a', .3, emit='#ffe23a', forza=2), (.18, s * .22, 1.18), .035, sub=2)
    lumini(1)

def fungo_f():
    pelle([('p', (0, 0, .3), (.2, .2, .26)), ('p', (0, 0, .46), (.17, .17, .18))], '#f6ead2', .016)
    palla(mat('#c85ac0', .45), (-.03, 0, .72), .4, sc=(1, 1, .6), sub=4)
    r = random.Random(3)
    for _ in range(11):
        a = r.uniform(0, 6.3); d = r.uniform(.1, .36)
        palla(mat('#fff4fb', .6), (-.03 + math.cos(a) * d, math.sin(a) * d, .72 + math.sqrt(max(0, .16 - d * d)) * .6), r.uniform(.03, .055), sc=(1, 1, .45), sub=2)
    faccino((.18, 0, .42), .042)
    for s in (-1, 1): palla(mat('#e8d6b8', .8), (.06, s * .12, .05), .08, sc=(1.3, 1, .7), sub=2)
    lumini(2)

def muschio():
    pelle([('p', (0, 0, .34), (.34, .32, .3))], lambda p, n: '#8cc850' if macchie(p, 12, .1) else '#4f8a2c', .02, ruvido=.95, grana=.3, liscio=2)
    r = random.Random(4)
    for _ in range(220):
        u = r.uniform(0, 6.3); v = r.uniform(-.3, 1); c = math.sqrt(1 - v * v)
        n = V((c * math.cos(u), c * math.sin(u), v))
        if n.x > .6 and abs(n.z) < .45: continue
        palla(mat(('#a4dc62', '#6cae3a', '#c2ec84')[_ % 3], .9), (n.x * .35, n.y * .33, .34 + n.z * .31), .028, sub=1)
    faccino((.33, 0, .38), .05)
    for s in (-1, 1): palla(mat('#3f6e22', .9), (.08, s * .18, .06), .1, sc=(1.3, 1, .65), sub=2)
    cil(mat('#6b8a3a', .8), (-.06, .06, .72), .012, .14, 6, smusso=0); palla(mat('#e8d0ff', .4, emit='#d8b8ff', forza=1), (-.06, .06, .8), .045, sub=2)
    lumini(3)

def cristallo(col, p, r, h, rot, em=.25):
    cil(mat(col, .12, .2, emit=col, forza=em), p, r, h, 6, rot=rot, smusso=.012)
    d = V((0, 0, 1)); d.rotate(__import__('mathutils').Euler(rot))
    cil(mat(col, .12, .2, emit=col, forza=em), V(p) + d * (h / 2 + r * .6), r, r * 1.2, 6, r2=0, rot=rot, smusso=.006)

def quarzo():
    cristallo('#c9a8ff', (0, 0, .42), .22, .6, (0, 0, 0))
    cristallo('#e8c8ff', (-.08, -.24, .24), .11, .36, (.45, -.2, 0))
    cristallo('#a888f0', (-.1, .26, .24), .12, .34, (-.45, -.2, 0))
    faccino((.21, 0, .5), .046)
    lumini(4, 12)

def corallo():
    col = mat('#ff6a7a', .5, grana=.14, scala=14)
    pelle([('p', (0, 0, .36), (.24, .24, .3))], '#ff6a7a', .017)
    for a, b, L in ((0, -.4, .5), (.7, .2, .44), (-.75, .15, .42), (1.35, -.2, .3), (-1.4, -.15, .3)):
        d = V((b * .4, math.sin(a), math.cos(a))).normalized(); p = V((-.04, 0, .5)) + d * .1
        tubo([tuple(p), tuple(p + d * L * .5 + V((0, 0, .03))), tuple(p + d * L)], [.075, .055, .045], col, 10)
        palla(mat('#ffc0c4', .5), p + d * L, .058, sub=2)
        e = p + d * L * .55; tubo([tuple(e), tuple(e + V((0, d.y * .16 + .08 * (1 if d.y >= 0 else -1), .14)))], [.04, .028], col, 8)
    faccino((.23, 0, .38), .046)
    lumini(5)

def ninfea():
    pts = [(math.cos(t * 5.7 / 12 + .3) * .52, math.sin(t * 5.7 / 12 + .3) * .5) for t in range(13)]
    poligono(mat('#3f9a44', .5), [(0, 0)] + pts, .04, (0, 0, .02), smusso=.012)
    for giro, (n, L, z, incl) in enumerate(((10, .34, .14, .5), (8, .27, .22, .95), (6, .2, .3, 1.3))):
        for i in range(n):
            a = i * 2 * math.pi / n + giro * .4
            palla(mat(('#ffd8ea', '#ffc0dc', '#fff0f8')[giro], .4), (math.cos(a) * L * .55, math.sin(a) * L * .55, z + L * .2), 1, sc=(L * .55, L * .24, L * .1), sub=3, rot=(0, -incl * .7, a))
    pelle([('p', (.0, 0, .48), (.19, .19, .19))], '#ffd94a', .015)
    faccino((.18, 0, .5), .038)
    lumini(6)

def lichene():
    pelle([('p', (0, 0, .34), (.36, .33, .32)), ('p', (-.16, .12, .24), (.24, .22, .22))],
          lambda p, n: '#c9e07a' if macchie(p, 9, .22) else '#e8c85a' if macchie(p, 11, .3, 4) else '#8e949c', .02, ruvido=.95, grana=.25, liscio=2)
    faccino((.35, 0, .38), .05)
    for s, (x, y, z) in enumerate(((-.1, -.14, .62), (.06, .12, .63), (-.2, .1, .56))):
        cil(mat('#c9e07a', .8), (x, y, z), .014, .12, 6, smusso=0); palla(mat('#ff8a5a', .5), (x, y, z + .08), .045, sc=(1, 1, .5), sub=2)
    lumini(7)

def papavero():
    tubo([(0, 0, .02), (-.05, 0, .3), (0, 0, .55)], [.035, .03, .032], mat('#4f8a36', .8), 8)
    for s in (-1, 1): palla(mat('#5fae3d', .6), (0, s * .18, .22), 1, sc=(.09, .2, .035), sub=3, rot=(s * .5, 0, 0))
    for i in range(6):
        a = i * math.pi / 3 + .3
        palla(mat('#ee3a2a' if i % 2 else '#ff5a3a', .55, grana=.08, scala=12), (-.08 - .02 * (i % 2), math.cos(a) * .25, .72 + math.sin(a) * .25), 1, sc=(.07, .24, .24), sub=4)
    pelle([('p', (.02, 0, .72), (.15, .2, .2))], '#3a1e28', .014)
    faccino((.17, 0, .74), .042, True)
    for i in range(9):
        a = i * 2 * math.pi / 9; palla(mat('#ffd34d', .4), (.1, math.cos(a) * .22, .72 + math.sin(a) * .22), .024, sub=1)
    lumini(8)

def foglia(p, L, W, rot, col):
    pts = [(0, 0), (L * .3, W), (L * .62, W * .55), (L * .78, W * .8), (L, 0), (L * .78, -W * .8), (L * .62, -W * .55), (L * .3, -W)]
    poligono(mat(col, .55, grana=.1, scala=12), pts, .022, p, rot=rot, smusso=.006)
    tubo([V(p), V(p) + V((L * .8 * math.cos(rot[2]) * math.cos(rot[1]), L * .8 * math.sin(rot[2]) * math.cos(rot[1]), -L * .8 * math.sin(rot[1]) + .02))], [.01, .004], mat('#c2ec84', .6), 6)

def edera():
    pelle([('p', (0, 0, .42), (.27, .26, .3))], '#6cbc3a', .017)
    r = random.Random(9)
    for i in range(24):
        a = r.uniform(.5, 5.8); z = r.uniform(.14, .76)
        foglia((math.cos(a) * .24, math.sin(a) * .24, z), r.uniform(.2, .3), .11, (r.uniform(-.4, .4), r.uniform(-.6, .2), a), ('#3f8f2a', '#54a836', '#2f7a24')[i % 3])
    for k in (-.14, 0, .14): foglia((-.02, k, .7), .26, .12, (k * 2, -1.0, k * 3), '#54a836')
    faccino((.26, 0, .46), .048)
    tubo(curva((-.1, 0, .72), (-.14, .1, 1.0), (.1, .16, 1.04), (.14, .08, .92), 10), [.018 - .001 * i for i in range(11)], mat('#3f8f2a', .6), 8)
    lumini(9)

def felce():
    pelle([('p', (0, 0, .32), (.22, .22, .26))], '#e8f0b0', .016)
    for k, (a, h) in enumerate(((-1.2, .8), (-.7, 1.05), (-.15, 1.18), (.4, 1.08), (.95, .9), (1.45, .68))):
        via = curva((-.08, math.sin(a) * .08, .4), (-.14, math.sin(a) * .25, .4 + h * .55), (-.16, math.sin(a) * .5, .4 + h * .66 * math.cos(a) + .1), (-.14, math.sin(a) * .72, .4 + h * .5 * math.cos(a)), 12)
        tubo(via, [.022 - .0016 * i for i in range(13)], mat('#3f7a2c', .7), 6)
        for i in range(2, 12):
            p = V(via[i]); d = (V(via[i + 1]) - V(via[i - 1])).normalized(); lat = V((1, 0, 0)).cross(d).normalized()
            for s in (-1, 1):
                q = p + lat * s * (.075 - .004 * i)
                palla(mat('#54a836' if (i + k) % 2 else '#6cbc3a', .6), (p + q) / 2, 1, sc=(.015, (q - p).length * .72, .024), sub=2, rot=(q - p).to_track_quat('Y', 'Z').to_euler())
    faccino((.21, 0, .36), .044)
    lumini(10)

# ---------------- custodi: piccoli guardiani incappucciati ----------------
def emblema(tipo, p):
    x, y, z = p; oro = mat('#f2b52c', .26, .85)
    if tipo == 'campi':
        for k in range(-3, 4):
            tubo([(x, y, z - .08), (x, y + k * .025, z + .08), (x, y + k * .045, z + .16)], [.012, .01, .008], mat('#e2b13a', .7), 6)
            palla(mat('#f7cf4e', .6), (x, y + k * .05, z + .19), .028, sc=(1, 1, 2), sub=1, rot=(-k * .22, 0, 0))
        toro(mat('#cf4a3d', .6), (x, y, z - .02), .04, .016)
    elif tipo == 'monti':
        cristallo('#cfe4ff', (x, y, z + .06), .07, .16, (0, 0, 0), .5)
    elif tipo == 'bosco':
        for k in range(5): palla(mat(('#5fae3d', '#8fd257', '#3f8f34')[k % 3], .7, grana=.14, scala=9), (x, y + (k - 2) * .05, z + .08 + (.06 if k == 2 else .02 * (k % 2))), .075, sub=3, rumore=.1, seme=k)
    elif tipo == 'acque':
        palla(mat('#4fc0ff', .06, .3, emit='#2f9ae8', forza=.6), (x, y, z + .06), .085, sub=3)
        cono('#4fc0ff', (x, y, z + .11), (0, 0, 1), .07, .1, lati=16, ruvido=.1)
    elif tipo == 'borghi':
        cubo(mat('#f2dfbb', .8), (x, y, z + .05), (.13, .13, .11), smusso=.012)
        cono('#cf4a3d', (x, y, z + .1), (0, 0, 1), .13, .11, lati=4)
    elif tipo == 'radure':
        for k in range(6):
            a = k * math.pi / 3; palla(mat('#ff9ec4', .5), (x, y + math.cos(a) * .07, z + .08 + math.sin(a) * .07), .048, sc=(.5, 1, 1), sub=2)
        palla(mat('#ffd34d', .4), (x + .02, y, z + .08), .042, sub=2)
    elif tipo == 'rocce':
        for k, (dz, r) in enumerate(((0, .085), (.11, .066), (.2, .048))):
            palla(mat(('#8e949c', '#a9b0b8', '#c9ced6')[k], .9, grana=.2, scala=6), (x, y, z + dz), r, sc=(1.1, 1.1, .75), sub=2, rumore=.25, seme=k, liscio=False)
    elif tipo == 'rive':
        for i in range(9):
            a = math.radians(20 + i * 17.5)
            tubo([(x, y, z - .02), (x, y + math.cos(a) * .09, z + math.sin(a) * .11), (x, y + math.cos(a) * .15, z + math.sin(a) * .18)], [.012, .024, .022], mat('#ff9a7a' if i % 2 else '#ffc0a8', .45), 8)
    elif tipo == 'nidi':
        for k in range(3): toro(mat('#8c6436', .95, grana=.3, scala=20), (x, y, z + .02 + .026 * k), .085 + .008 * (k % 2), .022)
        for dy, dz in ((-.035, .08), (.04, .075), (0, .1)): palla(mat('#e8f2fa', .4), (x, y + dy, z + dz), .036, sc=(1, 1, 1.25), sub=2)
    else:
        for k in range(3): cil(mat(('#aab0ba', '#c9ced6', '#dde1e8')[k], .85, grana=.15, scala=8), (x, y, z + .02 + .09 * k), .08 - .012 * k, .09, 12, smusso=.012)
        for i in range(4):
            a = i * math.pi / 2; cubo(mat('#c9ced6', .85), (x + math.cos(a) * .052, y + math.sin(a) * .052, z + .265), (.028, .028, .04), smusso=.005)
    toro(oro, (x, y, z - .08), .032, .014)

def custode(tipo, sciarpa):
    veste = mat(sciarpa, .75, grana=.08, scala=10)
    cil(veste, (0, 0, .28), .3, .56, 32, r2=.17, smusso=.04, liscio=True)
    toro(mat('#fbf0d4', .7), (0, 0, .07), .285, .034)
    pelle([('p', (0, 0, .56), (.2, .2, .15)), ('p', (-.05, 0, .84), (.26, .25, .25)), ('t', [(-.16, 0, .98), (-.3, 0, 1.08), (-.36, 0, 1.0)], [.12, .06, .02])],
          lambda p, n: '#fbf0d4' if p[2] < .66 else sciarpa, .017, ruvido=.85)
    palla(mat('#3a2a30', .9), (.085, 0, .82), .19, sc=(.9, 1, 1.05), sub=4)
    palla(mat('#f0c49c', .65), (.13, 0, .79), .155, sc=(.95, 1, 1), sub=4)
    occhi(.27, .055, .81, .027)
    tubo([(.275, -.035, .745), (.29, 0, .728), (.275, .035, .745)], [.006, .009, .006], mat('#7a3a2a', .5), 6)
    for s in (-1, 1): palla(mat('#ff9a90', .7), (.255, s * .095, .765), .028, sc=(.4, 1, .6), sub=2)
    for s in (-1, 1):
        tubo([(0, s * .16, .54), (.13, s * .23, .42), (.24, s * .18, .4)], [.07, .058, .05], veste, 10)
        palla(mat('#f0c49c', .65), (.27, s * .17, .4), .045, sub=2)
        palla(mat('#6b4426', .8), (.14, s * .12, .035), .075, sc=(1.4, 1, .6), sub=2)
    cil(mat('#8a5a30', .8, grana=.2, scala=10), (.3, -.2, .52), .022, 1.0, 10, smusso=0)
    emblema(tipo, (.3, -.2, 1.1))

SCIARPE = {'campi': '#eab73b', 'monti': '#6e8ab0', 'bosco': '#3f8f34', 'acque': '#2f8fd0', 'borghi': '#cf4a3d', 'radure': '#e86a9a',
           'rocce': '#7d7890', 'rive': '#e8825a', 'nidi': '#a5723c', 'torri': '#8a5ab8'}
FOLLETTI = {'lucciola': lucciola, 'fungo': fungo_f, 'muschio': muschio, 'quarzo': quarzo, 'corallo': corallo, 'ninfea': ninfea,
            'lichene': lichene, 'papavero': papavero, 'edera': edera, 'felce': felce}
ANIMALI = {n: globals()[n] for n in ('lontra airone rana martin castoro trota fenicottero cervo capriolo lepre volpe riccio tasso cinghiale scoiattolo picchio gufo lupo '
           'orso camoscio stambecco aquila marmotta falco rondine pipistrello gatto cicogna ape farfalla salamandra gabbiano lince tritone upupa cervovolante gru allocco '
           'ermellino martora tartaruga ghiro').split()}

def fai(nome):
    """costruisce l'abitante che si chiama come la carta"""
    if nome in ANIMALI: ANIMALI[nome]()
    elif nome in FOLLETTI: FOLLETTI[nome]()
    else: custode(nome, SCIARPE[nome])

TUTTI = list(ANIMALI) + list(FOLLETTI) + list(SCIARPE)
