# Pezzi in comune dei diorami del Duello: il kit CC0 dell'isola dei Coloni (assets/coloni3d), persone, navi, bancarelle, merci, fondali.
# Mondo: x a destra, y in fondo, z in alto; ogni scena sta in un quadrato di circa 6 unità, luce da sinistra in alto.
import sys, os, math, random, bpy, bmesh
QUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(QUI, '..', 'forgia3d'))
from base import *
from base import _nuovo
from natura import *
from mathutils import Quaternion
ASS = os.path.join(QUI, '..', '..', 'assets', 'coloni3d')
KIT = {}

def apri(lato=384, campioni=40, trasparente=False):
    sc = scena(lato, lato, campioni)
    sc.render.film_transparent = trasparente
    KIT.clear()
    bpy.ops.import_scene.gltf(filepath=os.path.join(ASS, 'kit.glb'))
    for o in list(bpy.context.scene.objects):
        if o.parent is None: KIT[o.name] = [m for m in o.children_recursive if m.type == 'MESH']
    for o in bpy.context.scene.objects: o.hide_render = True
    return sc

def kit(nome, loc, s=1.0, rot=0.0, tinta=None):
    """una copia di un pezzo del kit, scalata e girata"""
    r = bpy.data.objects.new(nome, None); bpy.context.scene.collection.objects.link(r)
    for m in KIT[nome]:
        c = m.copy(); c.hide_render = False
        if tinta: c.data = m.data.copy(); c.data.materials.clear(); c.data.materials.append(tinta)
        bpy.context.scene.collection.objects.link(c); c.parent = r; c.matrix_local = m.matrix_local
    r.location = loc; r.rotation_euler = (0, 0, rot); r.scale = (s, s, s) if not isinstance(s, tuple) else s
    return r

def vira(pezzi, col):
    """le stoffe verdi dell'atlante di un personaggio diventano del colore dato (viso e cuoio restano)"""
    import numpy as np, colorsys
    imm = {n.image for o in pezzi if o.type == 'MESH' for m in o.data.materials for n in m.node_tree.nodes if n.type == 'TEX_IMAGE'}
    th, ts, tv = colorsys.rgb_to_hsv(*(int(col[k:k + 2], 16) / 255 for k in (1, 3, 5)))
    for im in imm:
        a = np.empty(len(im.pixels), dtype=np.float32); im.pixels.foreach_get(a); px = a.reshape(-1, 4)
        r, g, b = px[:, 0], px[:, 1], px[:, 2]; alto = px[:, :3].max(1); d = alto - px[:, :3].min(1)
        k = (d > .06) & (alto == g) & (g > r * 1.08); v = np.minimum(1, alto[k] * 1.5 * tv)
        if v.size: px[k, :3] = np.array([colorsys.hsv_to_rgb(th, ts, x) for x in v], np.float32)
        im.pixels.foreach_set(a); im.update()

def persona(chi, loc, s=1.0, rot=0.0, posa='Idle', t=.2, col=None, via=()):
    """un personaggio del kit in posa; restituisce la funzione che dà il punto delle mani ('l' o 'r')"""
    prima, pa = set(bpy.data.objects), set(bpy.data.actions)
    bpy.ops.import_scene.gltf(filepath=os.path.join(ASS, 'u_%s.glb' % chi))
    nuovi = [o for o in bpy.data.objects if o not in prima]; arm = next(o for o in nuovi if o.type == 'ARMATURE')
    az = next(a for a in bpy.data.actions if a not in pa and a.name.startswith(posa))
    for tr in arm.animation_data.nla_tracks: tr.mute = True
    arm.animation_data.action = az
    if az.slots: arm.animation_data.action_slot = az.slots[0]
    # ogni persona ha la sua posa: la si ferma sulle ossa, poi si stacca l'animazione
    bpy.context.scene.frame_set(int(az.frame_range[1] * t)); bpy.context.view_layer.update()
    ossa = {b.name: b.matrix_basis.copy() for b in arm.pose.bones}; arm.animation_data_clear()
    for b in arm.pose.bones: b.matrix_basis = ossa[b.name]
    for o in nuovi:
        if o.type == 'MESH' and (o.name.startswith('Icosphere') or any(v in o.name for v in via)): o.hide_render = True
    if col: vira(nuovi, col)
    rad = arm
    while rad.parent: rad = rad.parent
    rad.location = loc; rad.scale = (s,) * 3; rad.rotation_mode = 'XYZ'; rad.rotation_euler = (rad.rotation_euler.x, rad.rotation_euler.y, rot)
    bpy.context.view_layer.update()
    def mano(lato):
        b = next((x for x in arm.pose.bones if x.name in ('handslot.' + lato, 'hand.' + lato)), None)
        return arm.matrix_world @ b.head if b else Vector(loc)
    return mano

# ---------- fondale ----------
def cielo(alto='#5fb4e6', basso='#d6f0fa', nubi=True):
    m = bpy.data.materials.new('cielo'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    g = nt.nodes.new('ShaderNodeTexCoord'); s = nt.nodes.new('ShaderNodeSeparateXYZ'); r = nt.nodes.new('ShaderNodeValToRGB'); e = nt.nodes.new('ShaderNodeEmission'); o = nt.nodes.new('ShaderNodeOutputMaterial')
    r.color_ramp.elements[0].color = lin(basso); r.color_ramp.elements[1].color = lin(alto); r.color_ramp.elements[0].position = .5; r.color_ramp.elements[1].position = .72
    nt.links.new(g.outputs['Generated'], s.inputs[0]); nt.links.new(s.outputs['Y'], r.inputs[0]); nt.links.new(r.outputs[0], e.inputs[0]); nt.links.new(e.outputs[0], o.inputs[0])
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=12)
    o = _nuovo('cielo', bm, m, (0, 14, 2), (math.pi / 2, 0, 0)); o.visible_shadow = False
    if nubi:
        for x, z, k in ((-2.2, 9.6, .42), (2.1, 9.2, .5)): kit('cloud_big', (x, 11, z - 3.2), k)

def terra(col='#86bd4e', grana=.16, scala=.9, quota=0, fondo=5.5):
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=60, y_segments=60, size=1)
    for v in bm.verts:
        v.co.x *= 7; v.co.y = v.co.y * (fondo + 8) / 2 + (fondo - 8) / 2
        v.co.z = quota + noise.noise(Vector((v.co.x * .5, v.co.y * .5, 3))) * .1
    return _nuovo('terra', bm, mat(col, .95, grana=grana, scala=scala), liscio=True)

def colline(cols, y=5.6, h=1.5, seme=1):
    r = random.Random(seme)
    for k, c in enumerate(cols):
        for i in range(4):
            palla(mat(c, .95, grana=.1, scala=1), (-4.2 + i * 2.7 + r.uniform(-.6, .6), y + 1.5 * (len(cols) - k), -.3), 1.9, sc=(1.15, .8, h * r.uniform(.45, .75) * (1 + .4 * (len(cols) - k))), sub=4, rumore=.06, seme=i + k * 7)

def sentiero(pts, l=.35, col='#dcbf8a'):
    P = curva(*pts, 18)
    bm = bmesh.new(); prec = None
    for i, p in enumerate(P):
        d = Vector(P[min(i + 1, 18)]) - Vector(P[max(0, i - 1)]); n = Vector((-d.y, d.x, 0)).normalized() * l
        c = (bm.verts.new((p[0] + n.x, p[1] + n.y, .115)), bm.verts.new((p[0] - n.x, p[1] - n.y, .115)))
        if prec: bm.faces.new((prec[0], prec[1], c[1], c[0]))
        prec = c
    return _nuovo('via', bm, mat(col, .95, grana=.12, scala=3))

def mare(col='#2f8fc4'):
    m = mat(col, .16, .1, grana=.16, scala=.8)
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=70, y_segments=70, size=1)
    for v in bm.verts:
        v.co.x *= 8; v.co.y = v.co.y * 8 + 0
        v.co.z = .07 * math.sin(v.co.y * 2.6 + math.sin(v.co.x * 1.1) * 1.2) + .03 * noise.noise(Vector((v.co.x * 2, v.co.y * 2, 0)))
    _nuovo('mare', bm, m, liscio=True)
    r = random.Random(3)
    for i in range(16):
        x, y = r.uniform(-3.4, 3.4), r.uniform(-4, 4)
        tubo([(x + k * .13, y + .05 * math.sin(k), .1) for k in range(5)], [.008, .03, .035, .03, .008], mat('#e4f6fb', .5), 6)

def luce(calda=1.0):
    sole(-38, 42, 3.4, (1.0, .92, .78), 5); sole(70, 30, .7, (.65, .78, 1.0), 25)

def inquadra(incl=34, scala=6.0, mira=(0, 0, 1.0)): return camera(incl, scala, mira, 26)

# ---------- merci: le stesse sulle regioni, sui moli, nei mercati ----------
LEGNO, LEGNO2 = '#8a5a30', '#a87340'
def tronco(a, b, r):
    a, b = Vector(a), Vector(b); d = b - a; q = d.to_track_quat('Z', 'Y').to_euler()
    cil(mat('#7a4a26', .95, grana=.25, scala=9), (a + b) / 2, r, d.length, 14, rot=q, smusso=.01)
    n = d.normalized()
    for p, s in ((a, -1), (b, 1)):
        cil(mat('#e6bf83', .8), p + n * s * .006, r * .86, .02, 14, rot=q, smusso=0); cil(mat('#c08e52', .8), p + n * s * .014, r * .45, .02, 12, rot=q, smusso=0)

def pecora(x, y, z=0, s=1.0, rot=0.0, seme=1):
    r = random.Random(seme); c, n = math.cos(rot), math.sin(rot)
    P = lambda a, b, h: (x + (a * c - b * n) * s, y + (a * n + b * c) * s, z + h * s)
    lana = mat('#fbf6ea', .95, grana=.05, scala=6); nero = mat('#3a2c28', .8)
    for a in (-.26, .24):
        for b in (-.14, .14): cil(nero, P(a, b, .15), .055 * s, .32 * s, 8, smusso=0)
    palla(lana, P(0, 0, .5), .36 * s, sc=(1.2, .92, .9), sub=3, rumore=.1, seme=seme, rot=(0, 0, rot))
    for i in range(16):
        u, w = r.uniform(0, 6.28), r.uniform(-.25, 1)
        k = math.sqrt(max(0, 1 - w * w)); palla(lana, P(math.cos(u) * k * .38, math.sin(u) * k * .29, .5 + w * .28), .13 * s, sub=2)
    palla(nero, P(.5, 0, .58), .17 * s, sc=(1.2, .85, 1), sub=3, rot=(0, .3, rot))
    palla(lana, P(.42, 0, .74), .13 * s, sub=2)
    for b in (-.16, .16): palla(nero, P(.42, b, .64), .075 * s, sc=(.7, 1.4, .5), sub=2, rot=(0, 0, rot))
    for b in (-.08, .08): palla(mat('#ffffff', .3), P(.63, b, .63), .035 * s, sub=2)

def covone(x, y, z=0, s=1.0, seme=1):
    r = random.Random(seme)
    for i in range(46):
        a, d = r.uniform(0, 6.28), math.sqrt(r.random()); ca, sa = math.cos(a), math.sin(a)
        p = [(x + ca * d * w * s, y + sa * d * w * s, z + h * s) for w, h in ((.3, 0), (.13, .42), (.2, .72), (.36, .98))]
        tubo(p, [.02 * s, .018 * s, .018 * s, .014 * s], mat(r.choice(('#e8b93a', '#f2cc55', '#d9a42a')), .85), 5)
        q = Vector(p[3]); palla(mat('#f4c84a', .8), q, .05 * s, sc=(.7, .7, 1.9), sub=2, rot=(-sa * .4, ca * .4, 0))
    toro(mat('#a5562a', .8), (x, y, z + .43 * s), .15 * s, .035 * s)

def lingotto(x, y, z, s, rot=0):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: k = .74 if v.co.z > 0 else 1; v.co.x *= .5 * s * k; v.co.y *= .26 * s * k; v.co.z *= .2 * s
    _nuovo('oro', bm, mat('#ffc02c', .3, .25, emit='#ff9d14', forza=.16), (x, y, z + .1 * s), (0, 0, rot), smusso=.02 * s)

def bene(t, x, y, z=0, s=1.0, seme=1):
    if t == 'L':
        for dx, h in ((-.23, .2), (.23, .2), (0, .58)): tronco((x + (dx + .26) * s, y + .5 * s, z + h * s), (x + (dx - .14) * s, y - .5 * s, z + h * s), .215 * s)
    elif t == 'A':
        r = random.Random(seme)
        for i, (dx, dy, h) in enumerate(((-.27, -.13, 0), (.27, -.13, 0), (-.27, .15, 0), (.27, .15, 0), (-.15, 0, 1), (.3, .02, 1), (.02, 0, 2))):
            cubo(mat(('#d2603a', '#c2512d', '#dd7048')[i % 3], .85, grana=.12, scala=7), (x + dx * s, y + dy * s, z + (.11 + .215 * h) * s), (.5 * s, .25 * s, .2 * s), rot=(0, 0, r.uniform(-.09, .09)), smusso=.025 * s)
    elif t == 'G': covone(x, y, z, s, seme)
    elif t == 'N': pecora(x - .08 * s, y, z, s * 1.12, -.5, seme)
    elif t == 'R':
        for i, (dx, dy, h, r) in enumerate(((-.24, .05, .2, .3), (.26, .02, .17, .27), (.02, -.2, .15, .23), (.03, .08, .46, .25))):
            palla(mat(('#8d97a8', '#a3adbd', '#78828f')[i % 3], .7, .05, grana=.12, scala=4), (x + dx * s, y + dy * s, z + h * s), r * s, sc=(1.1, 1, .88), sub=1, rumore=.35, seme=seme + i * 3, liscio=False)
    elif t == 'O':
        for dx, dy, h, q in ((-.26, -.1, 0, .05), (.28, -.1, 0, -.05), (0, .2, 0, .1), (0, -.02, 1, 0)): lingotto(x + dx * s, y + dy * s, z + .2 * h * s, s, q)

# ---------- costruzioni ----------
def tetto(m, x, y, z, lx, ly, h, sp=.12):
    """tetto a due falde, colmo lungo x"""
    for s in (-1, 1):
        a = math.atan2(h, ly / 2); L = math.hypot(h, ly / 2) + sp
        cubo(m, (x, y + s * ly / 4 * 1.04, z + h / 2), (lx, L, sp), rot=(-s * a, 0, 0), smusso=.03)
    for s in (-1, 1): poligono(mat('#f3e4c2', .9), [(-ly / 2 * .9, 0), (ly / 2 * .9, 0), (0, h * .92)], .06, (x + s * lx * .44, y, z), rot=(math.pi / 2, 0, math.pi / 2), smusso=0)

def casone(x, y, lx, ly, h, muro='#f3e4c2', copri='#b8442e', travi=True):
    cubo(mat('#9b958c', .95, grana=.2, scala=4), (x, y, .12), (lx + .12, ly + .12, .26), smusso=.04)
    cubo(mat(muro, .9, grana=.05, scala=3), (x, y, h / 2 + .1), (lx, ly, h), smusso=.03)
    if travi:
        l = mat('#6b4224', .9)
        for i in range(5): cubo(l, (x - lx / 2 + i * lx / 4, y - ly / 2 - .02, h / 2 + .15), (.1, .08, h), smusso=.01)
        for z in (.3, h * .55, h + .06): cubo(l, (x, y - ly / 2 - .02, z), (lx + .1, .08, .1), smusso=.01)
    tetto(mat(copri, .85, grana=.14, scala=5), x, y, h + .08, lx + .4, ly + .5, ly * .55)

def porta(x, y, l=.5, h=.9, col='#5a3518'): 
    cubo(mat(col, .85, grana=.2, scala=6), (x, y, h / 2 + .1), (l, .08, h), smusso=.02)
    for z in (.3, .75): cubo(mat('#3a3f48', .4, .7), (x, y - .05, .1 + h * z), (l * .9, .03, .06), smusso=.01)

def finestra(x, y, z, l=.32, luce_=True):
    cubo(mat('#6b4224', .9), (x, y, z), (l + .1, .06, l + .14), smusso=.01)
    cubo(mat('#ffd77a', .4, emit='#ffc95a', forza=.7) if luce_ else mat('#6fa8cc', .2), (x, y - .03, z), (l, .04, l + .04), smusso=.01)

def bancarella(x, y, s, col, merce, rot=0):
    c, n = math.cos(rot), math.sin(rot); P = lambda a, b, h: (x + (a * c - b * n) * s, y + (a * n + b * c) * s, h * s)
    l = mat('#8a5a30', .9)
    for a in (-.75, .75):
        for b, h in ((-.4, 1.35), (.4, 1.6)): cil(l, P(a, b, h / 2), .05 * s, h * s, 8, smusso=0)
    cubo(mat('#a87340', .9, grana=.15, scala=5), P(0, -.1, .55), (1.6 * s, .85 * s, .12 * s), rot=(0, 0, rot)); cubo(mat('#7a4d28', .9), P(0, -.48, .28), (1.55 * s, .06 * s, .5 * s), rot=(0, 0, rot))
    for i in range(6): cubo(mat(col if i % 2 == 0 else '#fbf1da', .85), P(-.75 + i * .3, 0, 1.55), (.3 * s, 1.15 * s, .06 * s), rot=(.24, 0, rot), smusso=.015)
    r = random.Random(int(x * 10) + 3)
    if merce in 'LAGNRO': bene(merce, *P(-.36, -.1, .61), .5 * s); bene(merce, *P(.36, -.1, .61), .5 * s, 4)
    else:
        for i in range(14): palla(mat(('#e0402e', '#f08a24', '#7ab83a')[i // 5 % 3], .5), P(-.6 + (i % 7) * .2, -.3 + .28 * (i // 7), .7), .1 * s, sub=2)

def nave(x, y, s, vela='#fbf1da', alberi=1, segno=None, rot=0.0):
    """scafo a fasciame, castello di poppa, vele gonfie; segno = colore dello stemma sulla vela"""
    rad = bpy.data.objects.new('nave', None); bpy.context.scene.collection.objects.link(rad); prima = set(bpy.data.objects)
    bm = bmesh.new(); prec = None; N = 22
    for i in range(N + 1):
        t = i / N * 2 - 1; w = .62 * (1 - max(0, t) ** 2.6) ** .8 * (1 - max(0, -t) ** 5 * .35); alt = .72 + .34 * max(0, t) ** 2 + .42 * max(0, -t) ** 1.6
        riga = []
        for k in range(13):
            q = -1 + k / 6; riga.append(bm.verts.new((t * 1.75 * (1 - .12 * (1 - abs(q))), math.copysign(abs(q) ** .55, q) * w, alt * abs(q) ** 2.2 - .12)))
        if prec:
            for k in range(12): bm.faces.new((prec[k], prec[k + 1], riga[k + 1], riga[k]))
        prec = riga
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    sc_ = _nuovo('scafo', bm, mat('#8f5a2e', .8, grana=.22, scala=5), liscio=True); md = sc_.modifiers.new('sp', 'SOLIDIFY'); md.thickness = .07
    for lato in (-1, 1):
        for q, col in ((1.0, '#e8b53e'), (.86, '#5f3819')):
            pts = []
            for i in range(N + 1):
                t = i / N * 2 - 1; w = .62 * (1 - max(0, t) ** 2.6) ** .8 * (1 - max(0, -t) ** 5 * .35); alt = .72 + .34 * max(0, t) ** 2 + .42 * max(0, -t) ** 1.6
                pts.append((t * 1.75 * (1 - .12 * (1 - q)), lato * (q ** .55 * w + .02), alt * q ** 2.2 - .12))
            tubo(pts, [.045] * len(pts), mat(col, .5), 8)
    cubo(mat('#c08a50', .9, grana=.12, scala=6), (0, 0, .42), (2.7, .95, .06)); cubo(mat('#7a4824', .85, grana=.15, scala=5), (-1.32, 0, .78), (.7, .98, .5), smusso=.05)
    for dy in (-.26, .06): cubo(mat('#ffd77a', .4, emit='#ffc95a', forza=.8), (-1.0, dy + .1, .84), (.04, .18, .2))
    for dx in (-.75, -.35, .05, .45): cubo(mat('#3f2511', .9), (dx, -.6, .33), (.17, .1, .15), smusso=.02)
    tubo([(1.5, 0, .85), (2.35, 0, 1.25)], [.06, .03], mat('#6b4224', .9), 8)
    posti = {1: [(.05, 3.1, 1.0)], 2: [(-.6, 2.75, .85), (.65, 3.2, .95)], 3: [(-1.15, 2.6, .66), (.0, 3.5, 1.0), (1.05, 2.8, .78)]}[alberi]
    for px, h, k in posti:
        cil(mat('#6b4224', .9), (px, 0, h / 2 + .2), .06, h, 10, r2=.035, smusso=0)
        for z0, z1, l in (((.95, h * .62, 1.0), (h * .66, h * .95, .72)) if alberi > 1 else ((1.0, h * .9, 1.12),)):
            bm = bmesh.new(); g = []
            for i in range(11):
                u = i / 10 * 2 - 1; g.append([bm.verts.new((px + .1 + .42 * k * math.cos(u * 1.35) * math.sin(math.pi * (.12 + .8 * j / 8)) , u * l * k * (1.0 - .1 * j / 8), z0 + (z1 - z0) * j / 8)) for j in range(9)])
            for i in range(10):
                for j in range(8): bm.faces.new((g[i][j], g[i + 1][j], g[i + 1][j + 1], g[i][j + 1]))
            o = _nuovo('vela', bm, mat(vela, .9, grana=.05, scala=3), liscio=True); o.modifiers.new('sp', 'SOLIDIFY').thickness = .03
            for z in (z0, z1): cil(mat('#6b4224', .9), (px + .12, 0, z), .035, 2.15 * l * k, 8, rot=(math.pi / 2, 0, 0), smusso=0)
        poligono(mat(segno or '#c0392b', .7), [(0, 0), (-.6, -.13), (0, -.28)], .02, (px, 0, h + .2), rot=(math.pi / 2, 0, 0), smusso=0)
    for o in set(bpy.data.objects) - prima - {rad}: o.parent = rad
    rad.location = (x, y, .05); rad.scale = (s,) * 3; rad.rotation_euler = (0, -.03, rot)
    tubo([(x + math.cos(rot) * s * a, y + math.sin(rot) * s * a - s * .62, .12) for a in (-1.7, -.8, 0, .8, 1.7)], [.01, .04, .05, .04, .01], mat('#dff3fb', .6), 8)

def molo(y=-2.6, x0=-3.6, x1=3.6):
    n = int((x1 - x0) / .42)
    for i in range(n): cubo(mat(('#a87340', '#b98450', '#98673a')[i % 3], .9, grana=.15, scala=5), (x0 + .21 + i * .42, y, .42), (.38, 1.7, .1), smusso=.02)
    for i in range(0, n + 1, 4): cil(mat('#6b4224', .95), (x0 + i * .42, y + .85, .35), .12, 1.1, 10, smusso=.02)

def scudo(x, y, z, s, col, col2='#f2c14a', rot=(0, 0, 0)):
    p = [(-.5, .55), (0, .66), (.5, .55), (.48, 0), (.27, -.42), (0, -.68), (-.27, -.42), (-.48, 0)]
    q = Vector((0, -.07 * s, 0))
    poligono(mat(col2, .3, .7), [(a * s, b * s) for a, b in p], .08 * s, (x, y, z), rot=(math.pi / 2 + rot[0], rot[1], rot[2]), smusso=.03 * s)
    poligono(mat(col, .5), [(a * s * .82, b * s * .82) for a, b in p], .1 * s, (x + q.x, y - .03 * s, z), rot=(math.pi / 2 + rot[0], rot[1], rot[2]), smusso=.03 * s)

def spada(p, d, s=1.0, giro=0.0):
    """impugnatura in p, lama nella direzione d"""
    p, d = Vector(p), Vector(d).normalized(); q = (d.to_track_quat('Z', 'Y') @ Quaternion((0, 0, 1), giro)).to_euler()
    cil(mat('#5a3518', .9), p, .045 * s, .3 * s, 8, rot=q, smusso=0); palla(mat('#f2b52c', .25, .8), p - d * .18 * s, .07 * s, sub=2)
    cubo(mat('#f2b52c', .25, .8), p + d * .17 * s, (.42 * s, .1 * s, .08 * s), rot=q, smusso=.02 * s)
    bm = bmesh.new()
    pr = [(-.075, 0), (0, .022), (.075, 0), (0, -.022)]; a = [bm.verts.new((x * s, y * s, .2 * s)) for x, y in pr]; b = [bm.verts.new((x * s * .8, y * s, 1.2 * s)) for x, y in pr]; c = bm.verts.new((0, 0, 1.42 * s))
    for i in range(4): j = (i + 1) % 4; bm.faces.new((a[i], a[j], b[j], b[i])); bm.faces.new((b[i], b[j], c))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); _nuovo('lama', bm, mat('#dfe7f0', .18, .85), p, q)

def fumo(x, y, z, s=1.0, col='#f4f1ec'):
    for i in range(5): palla(mat(col, 1), (x + .16 * i * s, y, z + .34 * i * s), (.15 + .07 * i) * s, sub=3, rumore=.12, seme=i)

def monete(x, y, n, s=1.0, z=0):
    for i in range(n): cil(mat('#ffc63a', .22, .75), (x + (i % 3 - 1) * .015 * s, y, z + (.045 + i * .085) * s), .22 * s, .075 * s, 24, smusso=.018 * s)
