# Tessere di galleria dei Sabotatori: roccia scavata vista dall'alto. Uso: gallerie.py <cartella> [nomi]. L'elenco delle tessere viene dal motore (elenco.js).
import bpy, sys, os, math, random, json, subprocess
QUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(QUI, '..', 'forgia3d'))
from base import *
from mathutils import Vector, noise
L, A, NX, NY = 5.0, 7.0, 150, 210
BORDO = {1: (2.5, 7.3), 2: (5.3, 3.5), 4: (2.5, -.3), 8: (-.3, 3.5)}; C = (2.5, 3.5)
PAV = -.42

def verso(d, k): a = BORDO[d]; return [a, (a[0] + (C[0] - a[0]) * k, a[1] + (C[1] - a[1]) * k)]
def curva(a, b):
    p, q = BORDO[a], BORDO[b]
    return [tuple((1 - t) ** 2 * p[i] + 2 * t * (1 - t) * C[i] + t * t * q[i] for i in (0, 1)) for t in [j / 14 for j in range(15)]]
def linee(m, morto):
    ds = [d for d in (1, 2, 4, 8) if m & d]
    if morto: return [verso(d, .47) for d in ds]
    if len(ds) == 1: return [verso(ds[0], .4)]
    if len(ds) == 2 and m not in (5, 10): return [curva(*ds)]
    return [verso(d, 1) for d in ds]
def dist(x, y, P):
    m = 9
    for l in P:
        for (ax, ay), (bx, by) in zip(l, l[1:]):
            dx, dy = bx - ax, by - ay; t = max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy or 1)))
            m = min(m, math.hypot(x - ax - t * dx, y - ay - t * dy))
    return m
def liscia(a, b, x): t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t)

def suolo(P, seme, tipo, fitto=1):
    """un solo rilievo: massi spigolosi, pareti ripide, pavimento di sabbia battuta"""
    roccia = [(.27, .30, .36), (.31, .34, .40), (.24, .27, .33), (.34, .36, .41)]
    if tipo == 'oro': roccia = [(.44, .36, .24), (.52, .43, .28), (.38, .31, .22), (.56, .46, .29)]
    if tipo == 'carbone': roccia = [(.2, .2, .23), (.26, .26, .29), (.17, .17, .2), (.3, .29, .31)]
    V, F, K = [], [], []
    for j in range(NY + 1):
        for i in range(NX + 1):
            x, y = L * i / NX, A * j / NY
            orlo = liscia(0, .55, min(x, y, L - x, A - y))
            v = Vector((x * .72 * fitto + seme * 7.3, y * .72 * fitto + seme * 3.1, seme * 1.9))
            d = dist(x, y, P) + noise.noise(v * 2.1) * .17 * orlo if P else 9
            dd, pp = noise.voronoi(v); c = noise.cell_vector(pp[0] * 9.7)
            sasso = .3 + .3 * c.x + ((v - pp[0]).dot(Vector((c.y - .5, c.z - .5, 0)))) * .75 - .24 * dd[0]
            crepa = 1 - liscia(0, .1, dd[1] - dd[0])
            su = sasso - crepa * .1 + noise.noise(v * 5) * .03
            w = liscia(.74, 1.02, d)
            pav = PAV + noise.noise(v * 2.6) * .035 + .1 * liscia(.3, .85, d)
            V.append((x, y, pav + (su - pav) * w))
            r = roccia[int(c.x * 97) % 4]; o = 1 - .3 * crepa
            sab = (.90, .75, .49); s = 1 + noise.noise(v * 3.3) * .12 - .3 * liscia(.42, .85, d)
            K.append(tuple(min(1, (sab[q] * s) * (1 - w) + r[q] * o * w) for q in range(3)) + (1,))
    n = NX + 1
    for j in range(NY):
        for i in range(NX): a = j * n + i; F.append((a, a + 1, a + n + 1, a + n))
    me = bpy.data.meshes.new('s'); me.from_pydata(V, [], F); at = me.color_attributes.new('Col', 'BYTE_COLOR', 'POINT')
    for q, c in enumerate(K): at.data[q].color_srgb = c
    o = bpy.data.objects.new('s', me); bpy.context.scene.collection.objects.link(o)
    m = bpy.data.materials.new('r'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = .85
    a = nt.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Col'; nt.links.new(a.outputs['Color'], b.inputs['Base Color'])
    t = nt.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 7; t.inputs['Detail'].default_value = 6
    bu = nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .35; bu.inputs['Distance'].default_value = .08
    nt.links.new(t.outputs['Fac'], bu.inputs['Height']); nt.links.new(bu.outputs['Normal'], b.inputs['Normal']); me.materials.append(m)

LEGNO = lambda: mat('#8a5528', .8, grana=.25, scala=5)
def travi(d):
    m, f = LEGNO(), mat('#4a4f57', .4, .8); x, y = BORDO[d]
    for s in (-1, 1):
        if d in (1, 4): p = (2.5 + s * .86, 6.72 if d == 1 else .28, .05); dim = (.24, .42, .9)
        else: p = (4.72 if d == 2 else .28, 3.5 + s * .86, .05); dim = (.42, .24, .9)
        cubo(m, p, dim, smusso=.05); cubo(f, (p[0], p[1], .3), (dim[0] * 1.12, dim[1] * 1.12, .09), smusso=.02)
def frana(x, y, k, rnd, n=9, col=('#8f7d6a', '#a8957d', '#756658', '#bbaa90')):
    for i in range(n):
        a, r = rnd.uniform(0, 6.28), rnd.uniform(0, .62) * k; g = rnd.uniform(.2, .4) * k * (1 if i > 2 else 1.25)
        palla(mat(col[i % len(col)], .9, grana=.15), (x + math.cos(a) * r, y + math.sin(a) * r, PAV + g * .75 + .5 * k * max(0, 1 - r / (.62 * k)) * rnd.uniform(.5, 1)), g, (1, rnd.uniform(.75, 1), .85), 1, .5, rnd.uniform(0, 50), False, (rnd.uniform(0, 3), 0, rnd.uniform(0, 6)))
def ciottoli(P, rnd, n=16):
    for _ in range(n * 4):
        x, y = rnd.uniform(.2, L - .2), rnd.uniform(.2, A - .2); d = dist(x, y, P)
        if .35 < d < .72: palla(mat(rnd.choice(('#b9a27a', '#8d8a86', '#d7c199')), .9), (x, y, PAV + .04), rnd.uniform(.035, .085), (1, 1, .7), 1, .3, rnd.uniform(0, 9), False); n -= 1
        if n <= 0: break
def scala():
    m = mat('#a8692f', .75, grana=.2, scala=6); cil(mat('#17120e', 1), (2.5, 3.5, PAV + .05), .98, .02, 28)
    for s in (-1, 1): cubo(m, (2.5 + s * .48, 3.5, .28), (.17, 2.3, .17), (math.radians(9), 0, 0), .05)
    for i in range(6): cubo(m, (2.5, 2.62 + i * .36, .24 + i * .055), (1.02, .13, .13), smusso=.04)
def lanterna(x, y, z=.5, f=26):
    b = mat('#b07a2c', .35, .7); cil(b, (x, y, z), .2, .08, 16); cil(mat('#ffd873', .3, emit='#ffc04a', forza=7), (x, y, z + .16), .13, .26, 14); cil(b, (x, y, z + .32), .17, .07, 16, .06)
    l = bpy.data.lights.new('l', 'POINT'); l.energy = f; l.color = (1, .68, .3); l.shadow_soft_size = .15
    o = bpy.data.objects.new('l', l); o.location = (x, y, z + .75); bpy.context.scene.collection.objects.link(o)
def cristallo(x, y, rnd):
    m = mat('#a45cf0', .12, .1, emit='#8a35e8', forza=.55)
    for i in range(6):
        a = i * 1.05 + rnd.uniform(0, .5); h = rnd.uniform(.5, .95) * (1.25 if i == 0 else 1); r = 0 if i == 0 else .3
        cil(m, (x + math.cos(a) * r, y + math.sin(a) * r, .4 + h * .3), .17, h, 6, .02, (0 if i == 0 else -.55 * math.sin(a), 0 if i == 0 else .55 * math.cos(a), a), .01)
def porta(k, segs):
    c, s = (('#2f9d57', '#d9ffe6') if k == 'g' else ('#2f7fd0', '#e3f1ff'))
    m = mat(c, .55, grana=.12); f = mat('#3d434c', .4, .8)
    cubo(LEGNO(), (2.5, 4.55, .2), (.62, .3, 1.2), smusso=.05); cubo(LEGNO(), (2.5, 2.45, .2), (.62, .3, 1.2), smusso=.05)
    cubo(m, (2.5, 3.5, .38), (.95, 1.8, .3), smusso=.08)
    for q in (-.55, .55): cubo(f, (2.5, 3.5 + q, .5), (1.02, .14, .14), smusso=.03)
    w = mat(s, .5)
    if k == 'g': poligono(w, [(-.27, -.25), (.27, -.25), (0, .3)], .1, (2.5, 3.5, .52), smusso=.02)
    else: cubo(w, (2.5, 3.5, .56), (.46, .46, .1), smusso=.03)
def ponte():
    m = LEGNO()
    for i in range(9): cubo(m, (2.5 + (i % 2) * .03, 2.42 + i * .27, .12), (1.45, .22, .13), (0, 0, (i % 3 - 1) * .03), .03)
    for s in (-1, 1): cubo(mat('#6d3f1a', .8, grana=.2), (2.5 + s * .72, 3.5, .26), (.12, 2.7, .12), smusso=.03)
def pepite(rnd, col=('#ffc22e', '#ffd65c', '#f0a51c'), met=.6, n=60):
    for i in range(n):
        a = rnd.uniform(0, 6.28); r = rnd.uniform(0, 1.05) if i > 5 else rnd.uniform(0, .4); g = rnd.uniform(.2, .36)
        palla(mat(col[i % 3], .28 if met else .5, met), (2.5 + math.cos(a) * r, 3.5 + math.sin(a) * r, PAV + .2 + max(0, 1.0 - r * .85) * rnd.uniform(.5, 1)), g, (1, .8, .75), 1, .45, rnd.uniform(0, 50), False, (rnd.uniform(0, 3), 0, rnd.uniform(0, 6)))

def terra(cartella):
    '''fondo della miniera: la stessa roccia, spenta e piu' minuta, in un'immagine sola larga (niente ripetizioni)'''
    from PIL import Image
    scena(900, 1260, 16); suolo([], 3.7, None, 2.3); sole(48, 40, 3.2, (1, .9, .75), 5); camera(90, A, (2.5, 3.5, 0)); f = os.path.join(cartella, 'terra.webp'); scatta(f, 90)
    Image.eval(Image.open(f).convert('RGB').rotate(90, expand=True), lambda v: int(15 + v * .17)).save(f, quality=62)

def fai(t, cartella, nome):
    rnd = random.Random(nome); seme = rnd.uniform(0, 40); segs = t['segs']; P = [l for m in segs for l in linee(m, t.get('dead'))]
    sc = scena(250, 350, 28); w = sc.world.node_tree.nodes['Background']; w.inputs[0].default_value = (.62, .72, 1, 1); w.inputs[1].default_value = .55
    suolo(P, seme, {'gold': 'oro', 'coal': 'carbone'}.get(t.get('goal')))
    for d in (1, 2, 4, 8):
        if any(m & d for m in segs): travi(d)
    ciottoli(P, rnd)
    if t.get('dead'): frana(2.5, 3.5, 1.7, rnd, 30)
    else:
        for m in segs:
            if m in (1, 2, 4, 8): (x, y) = verso(m, .45)[1]; frana(x, y, 1.0, rnd, 14)
    if t.get('bridge'): ponte()
    if t.get('door'): porta(t['door'], segs)
    if t.get('cry'): cristallo(.95, 5.95, rnd)
    if t.get('cry') == 2: cristallo(4.05, 1.05, rnd)
    if t.get('ladder') or t.get('start'): scala()
    if t.get('start'): lanterna(1.0, 5.6, .55, 60); lanterna(4.0, 1.4, .55, 60)
    if t.get('goal') == 'gold':
        pepite(rnd); l = bpy.data.lights.new('l', 'POINT'); l.energy = 90; l.color = (1, .8, .4); o = bpy.data.objects.new('l', l); o.location = (2.5, 3.5, 3); bpy.context.scene.collection.objects.link(o)
    if t.get('goal') == 'coal': pepite(rnd, ('#26262b', '#35353b', '#1b1b20'), 0, 55)
    n = sum(bin(m).count('1') for m in segs)
    if n > 2 and not (t.get('dead') or t.get('goal') or t.get('start') or t.get('cry') or t.get('bridge')): lanterna(.9 if rnd.random() < .5 else 4.1, 5.5, .6, 30)
    sole(-42, 46, 3.6, (1, .93, .82), 5); sole(130, 40, .5, (.6, .75, 1), 30)
    camera(90, A, (2.5, 3.5, 0)); scatta(os.path.join(cartella, nome + '.webp'), 82)

if __name__ == '__main__':
    T = json.loads(subprocess.check_output(['node', os.path.join(QUI, 'elenco.js')])); os.makedirs(sys.argv[1], exist_ok=True)
    if sys.argv[2:] in ([], ['terra']): terra(sys.argv[1])
    for n in [n for n in sys.argv[2:] if n != 'terra'] or (T if not sys.argv[2:] else []): fai(T[n], sys.argv[1], n); print('fatto', n, flush=True)
