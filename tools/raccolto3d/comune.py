# Attrezzi della Valle del Raccolto: inquadratura, luce, prato, terra arata, aiuole che si fondono col prato, gruppi.
# Mondo: una casella = 4 unità; x a destra, y in fondo (già allungata: i punti a terra passano da T), z in alto. Luce da sinistra in alto.
import sys, os, math, random, bpy, bmesh
QUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(QUI, '..', 'forgia3d'))
from mathutils import Vector, noise
from base import *
from base import _nuovo

INCL = 52; SY = 1 / math.sin(math.radians(INCL)); PX = 50
W, H, CY = 240, 284, 170          # tessera: casella di 200 px con 20 ai lati, 70 sopra e 14 sotto
ERBE = ('#5f9e38', '#79b845', '#8fca55', '#6fae3f')
rnd = random.Random(1)
_mesh = {}

def T(x, y, z=0): return (x, y * SY, z)

def apri(nome, w=W, h=H, campioni=36, ombra=True):
    """scena nuova: seme dal nome, luce fissa, piano che raccoglie solo le ombre"""
    global rnd
    rnd.seed(sum(ord(c) * 31 ** i for i, c in enumerate(nome))); _mesh.clear()
    sc = scena(w, h, campioni)
    b = sc.world.node_tree.nodes['Background']; b.inputs[0].default_value = (.74, .85, 1, 1); b.inputs[1].default_value = .72
    sole(-44, 53, 3.6, (1.0, .94, .82), 6); sole(62, 32, .6, (.7, .8, 1.0), 30)
    if ombra:
        bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=30)
        o = _nuovo('ombra', bm, mat('#7ab548', 1)); o.is_shadow_catcher = True
    return sc

def inquadra(w=W, h=H, cy=CY, px=PX):
    """il punto (0,0) a terra cade al pixel (w/2, cy)"""
    return camera(INCL, max(w, h) / px, (0, 0, (cy - h / 2) / px / math.cos(math.radians(INCL))))

def gruppo(f, loc=(0, 0, 0), rot=0.0, s=1.0):
    """tutto ciò che f crea diventa un pezzo solo, da spostare, girare e scalare; loc è a terra (x, y, z)"""
    prima = set(bpy.data.objects); f(); r = bpy.data.objects.new('gruppo', None); bpy.context.scene.collection.objects.link(r)
    for o in set(bpy.data.objects) - prima - {r}:
        if o.parent is None: o.parent = r
    r.location = T(*loc); r.rotation_euler = (0, 0, rot); r.scale = (s,) * 3 if not isinstance(s, tuple) else s
    return r

def copia(nome, crea, loc, s=1.0, rot=0.0, m=None, inc=(0, 0)):
    """una forma si costruisce una volta e si ripete; loc a terra"""
    if nome not in _mesh:
        o = crea(); _mesh[nome] = (o.data, [(q.type, q.width, q.segments) for q in o.modifiers if q.type == 'BEVEL']); bpy.data.objects.remove(o)
    d, mod = _mesh[nome]; o = bpy.data.objects.new(nome, d); bpy.context.scene.collection.objects.link(o)
    for _, wi, se in mod: q = o.modifiers.new('s', 'BEVEL'); q.width = wi; q.segments = se; q.limit_method = 'ANGLE'
    o.location = T(*loc); o.scale = (s,) * 3 if not isinstance(s, tuple) else s; o.rotation_euler = (inc[0], inc[1], rot)
    if m: o.material_slots[0].link = 'OBJECT'; o.material_slots[0].material = m
    return o

# ---------------- erba ----------------
def ciuffo_():
    bm = bmesh.new(); q = random.Random(4)
    for i in range(9):
        a = i * 2 * math.pi / 9 + q.uniform(-.2, .2); inc = q.uniform(.15, .8); L = q.uniform(.7, 1.1)
        p = Vector((math.cos(a) * .12, math.sin(a) * .12, 0)); c = Vector((math.cos(a) * inc, math.sin(a) * inc, L)); lat = Vector((-math.sin(a), math.cos(a), 0)) * .1
        m1 = p.lerp(c, .55) + Vector((0, 0, .13)); v = [bm.verts.new(x) for x in (p - lat, p + lat, m1 + lat * .8, m1 - lat * .8, c)]
        bm.faces.new((v[0], v[1], v[2], v[3])); bm.faces.new((v[3], v[2], v[4]))
    return _nuovo('ciuffo', bm, mat('#79b845'))
def ciuffo(x, y, s=.22, col=None, z=0): return copia('ciuffo', ciuffo_, (x, y, z), s, rnd.uniform(0, 6), mat(col or rnd.choice(ERBE), .85))
def fiore(x, y, col='#ffffff', s=.07, z=0):
    copia('gambo', lambda: cil(mat('#4f8a36', .9), (0, 0, 0), .16, 2, 5, smusso=0), (x, y, z + s * 1.4), s)
    for k in range(5): a = k * 1.2566; copia('petalo', lambda: palla(mat('#ffffff', .6), (0, 0, 0), 1, sub=2), (x + math.cos(a) * s * .75, y + math.sin(a) * s * .75 / SY, z + s * 2.8), (s * .55, s * .55, s * .3), 0, mat(col, .6))
    copia('cuore', lambda: palla(mat('#ffd34d', .5), (0, 0, 0), 1, sub=2), (x, y, z + s * 3.0), s * .45)
def sasso(x, y, s, col='#a7a59c', z=0):
    i = rnd.randrange(4)
    def crea():
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1)
        for v in bm.verts: v.co *= 1 + noise.noise(v.co * 1.3 + Vector((i * 3, i, 0))) * .5
        return _nuovo('sasso', bm, mat(col))
    copia('sasso%d' % i, crea, (x, y, z + s * .3), (s * rnd.uniform(.9, 1.35), s, s * .72), rnd.uniform(0, 6), mat(col, .92, grana=.16, scala=2))
def chioma(i):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1)
    for v in bm.verts:
        p = v.co.copy(); s = Vector((i * 3.1, -i * 1.7, i)); v.co *= .86 + noise.noise(p * 1.9 + s) * .22 + abs(noise.noise(p * 5.2 + s)) * .26
    return _nuovo('chioma', bm, mat('#4f9a3f'), liscio=True)
def fronda(x, y, z, r, col, sch=1.0):
    i = rnd.randrange(3); return copia('chioma%d' % i, lambda: chioma(i), (x, y, z), (r, r, r * sch), rnd.uniform(0, 6), mat(col, .85, grana=.2, scala=3.4))
def abete(x, y, h, col='#2c6b45'):
    def crea():
        bm = bmesh.new(); L = 11
        for j, (z0, r, a) in enumerate(((.12, .36, .42), (.36, .29, .38), (.6, .2, .4))):
            base = [bm.verts.new((math.cos(math.pi * i / L) * r * (1 if i % 2 else .76), math.sin(math.pi * i / L) * r * (1 if i % 2 else .76), z0 + (0 if i % 2 else .04))) for i in range(2 * L)]
            cima = bm.verts.new((0, 0, z0 + a)); sotto = bm.verts.new((0, 0, z0 + .07))
            for i in range(2 * L): bm.faces.new((base[i], base[(i + 1) % (2 * L)], cima)); bm.faces.new((base[(i + 1) % (2 * L)], base[i], sotto))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return _nuovo('abete', bm, mat(col))
    copia('abete', crea, (x, y, 0), h, rnd.uniform(0, 6), mat(col, .88, grana=.14, scala=3)); cil(mat('#6a4a2c', .95), T(x, y, h * .08), h * .05, h * .18, 8, smusso=0)
def albero(x, y, h, cols=('#4f9a3f', '#6fb14a', '#3f8a3a'), r=None):
    """latifoglia a palle di foglie; restituisce le palle, per appenderci i frutti"""
    r = r or h * .3; out = []
    cil(mat('#7a5230', .95, grana=.2, scala=8), T(x, y, h * .22), h * .07, h * .46, 8, r2=h * .05, smusso=0)
    for k, (dx, dy, dz, q) in enumerate(((-.55, .05, .55, .78), (.55, .1, .58, .74), (0, -.35, .5, .74), (0, .1, .8, .86))):
        p = (x + dx * r, y + dy * r, h * (.12 + dz) + rnd.uniform(-.03, .03) * h); fronda(*p, r * q, cols[k % len(cols)]); out.append((*p, r * q))
    return out

# ---------------- terreno della tessera ----------------
def bordo(x, y, seme, R=1.88, forza=.13):
    """distanza dal bordo di un quadrato dagli angoli tondi e dall'orlo irregolare: >0 dentro"""
    d = (abs(x) ** 5 + abs(y) ** 5) ** .2
    return R + noise.noise(Vector((x * .9 + seme, y * .9 - seme, seme * .7))) * forza * 2 + noise.noise(Vector((x * 2.7, y * 2.7, seme))) * forza * .7 - d
def zolla(col, seme, alto=.12, solchi=0, amp=.12, R=1.88, grana=.2, buche=(), gr=110):
    """pezzo di terra con l'orlo morbido; solchi = quante file (lungo x), con la cresta sulla fila"""
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=gr, y_segments=gr, size=2.15); via = []
    for v in bm.verts:
        x, y = v.co.x, v.co.y; b = bordo(x, y, seme, R)
        if b < -.03: via.append(v)
        k = max(0, min(1, b / .22)); k = k * k * (3 - 2 * k); z = alto * k - .015
        if solchi: z += amp * k * math.cos((y / 3.5 * solchi + (0 if solchi % 2 else .5)) * 2 * math.pi)
        z += noise.noise(Vector((x * 3.2, y * 3.2, seme))) * .05 * k + noise.noise(Vector((x * 9, y * 9, seme))) * .03 * k
        for bx, by, br, bh in buche:
            d = math.hypot(x - bx, y - by) / br
            if d < 1.5: z += bh * (math.exp(-(d - 1.05) ** 2 * 12) * .55 - math.exp(-d * d * 3))
        v.co.y *= SY; v.co.z = max(z, .025 * k - .01)
    bmesh.ops.delete(bm, geom=via, context='VERTS')
    return _nuovo('zolla', bm, mat(col, .97, grana=grana, scala=3.2), liscio=True)
def orlo(seme, n=30, cols=ERBE, s=.2, R=1.9, fiori_=2):
    """ciuffi sul bordo: la tessera nasce dal prato"""
    for i in range(n):
        a = i * 2 * math.pi / n + rnd.uniform(-.1, .1); d = 1.0
        while bordo(math.cos(a) * d, math.sin(a) * d, seme, R) > .02 and d < 3: d += .03
        x, y = math.cos(a) * d, math.sin(a) * d; ciuffo(x, y, s * rnd.uniform(.7, 1.25), rnd.choice(cols))
        if i < fiori_ * 9 and i % 9 == 4: fiore(x + .05, y, rnd.choice(('#ffffff', '#ffe14a', '#f59ac0')))
def tubo(pts, r, m, lati=7):
    """tubo che segue i punti (coordinate del mondo), con un raggio per punto"""
    bm = bmesh.new(); prec = None; P = [Vector(p) for p in pts]; r = r if isinstance(r, (list, tuple)) else [r] * len(P)
    for i, p in enumerate(P):
        d = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); u = d.cross(Vector((0, 0, 1)) if abs(d.z) < .95 else Vector((1, 0, 0))).normalized(); w = d.cross(u)
        c = [bm.verts.new(p + (u * math.cos(2 * math.pi * k / lati) + w * math.sin(2 * math.pi * k / lati)) * r[i]) for k in range(lati)]
        if prec: [bm.faces.new((prec[k], prec[(k + 1) % lati], c[(k + 1) % lati], c[k])) for k in range(lati)]
        else: bm.faces.new(list(reversed(c)))
        prec = c
    bm.faces.new(prec); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return _nuovo('tubo', bm, m, liscio=True)
def steccato(x0, y0, x1, y1, n, col='#fbf3e0', h=.42, stecche=True):
    """staccionata tra due punti a terra"""
    m = mat(col, .8, grana=.05, scala=5); a, b = Vector(T(x0, y0)), Vector(T(x1, y1)); d = b - a; g = math.atan2(d.y, d.x)
    for z in (.4, .78): cubo(m, tuple((a + b) / 2 + Vector((0, 0, h * z))), (d.length, .045, h * .16), rot=(0, 0, g), smusso=.012)
    for i in range(n + 1): cubo(m, tuple(a + d * (i / n) + Vector((0, 0, h * .5))), (.11, .08, h * 1.08), rot=(0, 0, g), smusso=.025)
