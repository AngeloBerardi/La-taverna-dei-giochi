# Attrezzi, carte azione e nani dei Sabotatori. Uso: figure.py <cartella> [nomi]. Tutto disegnato da zero.
import bpy, sys, os, math, random
QUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(QUI, '..', 'forgia3d'))
from base import *
from mathutils import Matrix, Euler, Vector
R = math.radians
FERRO = lambda: mat('#b9c3cc', .32, .75); SCURO = lambda: mat('#4c545e', .45, .7); LEGNO = lambda: mat('#a5662c', .7, grana=.22, scala=5); OTTONE = lambda: mat('#e0a63c', .3, .75)

def gruppo(f, loc=(0, 0, 0), rot=(0, 0, 0), k=1):
    """disegna f() e poi sposta tutto quello che ha creato"""
    prima = set(bpy.data.objects); f(); M = Matrix.Translation(loc) @ Euler([R(a) for a in rot]).to_matrix().to_4x4() @ Matrix.Scale(k, 4)
    bpy.context.view_layer.update()
    for o in set(bpy.data.objects) - prima: o.matrix_world = M @ o.matrix_world
def tubo(m, punti, r, chiuso=False):
    cu = bpy.data.curves.new('t', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 5; s = cu.splines.new('BEZIER'); s.bezier_points.add(len(punti) - 1); s.use_cyclic_u = chiuso
    for b, p in zip(s.bezier_points, punti): b.co = p; b.handle_left_type = b.handle_right_type = 'AUTO'
    o = bpy.data.objects.new('t', cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(m); cu.use_fill_caps = True; return o
def luce(x, y, z, f, col=(1, .7, .35)):
    l = bpy.data.lights.new('l', 'POINT'); l.energy = f; l.color = col; l.shadow_soft_size = .3; o = bpy.data.objects.new('l', l); o.location = (x, y, z); bpy.context.scene.collection.objects.link(o)

# ---- attrezzi, in piedi (z in alto), alti circa 3 ----
def piccone(rotto=False):
    def testa():
        for s in (-1, 1): poligono(FERRO(), [(0, .26), (s * .7, .2), (s * 1.55, -.42), (s * .68, -.16), (0, -.2)][::s], .3, (0, .15, 1.25), (R(90), 0, 0), .06)
        cubo(SCURO(), (0, 0, 1.28), (.42, .46, .56), smusso=.06)
    if not rotto: cil(LEGNO(), (0, 0, 0), .15, 3.1, 14, .13); cil(SCURO(), (0, 0, -1.4), .18, .22, 14); testa()
    else:
        gruppo(lambda: (cil(LEGNO(), (0, 0, -.75), .15, 1.5, 14, .15), palla(LEGNO(), (0, 0, .05), .17, (1, 1, 1.3), 1, .6, 4, False)), (-.25, 0, -.1), (0, -16, 0))
        gruppo(lambda: (cil(LEGNO(), (0, 0, .75), .14, .9, 14, .14), palla(LEGNO(), (0, 0, .28), .16, (1, 1, 1.4), 1, .6, 9, False), testa()), (.45, 0, .1), (0, 34, 0))
def lanterna(rotto=False):
    b = OTTONE(); fiamma = mat('#ffb52e', .3, emit='#ff9a1e', forza=9)
    def corpo():
        cil(b, (0, 0, -1.15), .85, .3, 28, .75, smusso=.06); cil(b, (0, 0, -.9), .62, .3, 28, .55, smusso=.05); cil(b, (0, 0, .78), .62, .22, 28, .5, smusso=.05); cil(b, (0, 0, 1.0), .42, .3, 28, .2, smusso=.05)
        for i in range(4): a = i * math.pi / 2 + .78; cil(b, (math.cos(a) * .66, math.sin(a) * .66, 0), .05, 1.6, 8)
        tubo(b, [(-.62, 0, .8), (-.6, 0, 1.5), (0, 0, 1.95), (.6, 0, 1.5), (.62, 0, .8)], .06)
        v = mat('#fff0b8' if not rotto else '#7a8a94', .1, emit='#ffcf6a' if not rotto else None, forza=1.3)
        if not rotto: palla(v, (0, 0, 0), .56, (1, 1, 1.35)); palla(fiamma, (0, -.45, -.05), .27, (1, .6, 1.6)); luce(0, -2.2, 0, 70)
        else:
            for i in range(9): a = i * .7; poligono(v, [(-.2, 0), (.2, 0), (.05, .35 + (i * 37 % 10) * .06)], .03, (math.cos(a) * .5, math.sin(a) * .5, -.75), (R(90), 0, a + 1.57), .005)
    if not rotto: corpo()
    else:
        gruppo(corpo, (0, 0, .1), (0, 24, 0))
        for i in range(6): poligono(mat('#cfe2ea', .1), [(-.13, 0), (.14, .03), (.02, .26)], .03, (-1.25 + i * .46, -.7, -1.25 + (i % 3) * .1), (R(60), i * .9, i), .005)
def carrello(rotto=False):
    f, s = mat('#7f8c98', .4, .6, grana=.12), SCURO()
    def ruota(x, y, z=-.95, rot=(90, 0, 0)):
        gruppo(lambda: (cil(s, (0, 0, 0), .46, .16, 28, smusso=.03), cil(OTTONE(), (0, 0, .1), .15, .08, 16), cil(mat('#9aa5af', .35, .7), (0, 0, .06), .34, .08, 28)), (x, y, z), rot)
    def cassa():
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
        for v in bm.verts: k = 1 if v.co.z > 0 else .72; v.co.x *= 3.1 * k; v.co.y *= 1.5 * k; v.co.z *= 1.25
        from base import _nuovo
        _nuovo('c', bm, f, (0, 0, 0), smusso=.07)
        for z, k in ((.6, 1.02), (-.52, .76)): cubo(s, (0, 0, z), (3.2 * k, 1.6 * k, .16), smusso=.04)
        for x in (-.85, .85): cubo(s, (x * .92, -.69, 0), (.16, .12, 1.15), (R(-9), 0, 0), .03)
        for x in (-1.2, -.4, .4, 1.2): palla(OTTONE(), (x, -.83, .6), .07, sub=2)
        rnd = random.Random(3)
        for i in range(16): palla(mat(('#8b8077', '#a59a8e', '#ffc22e', '#6f665f')[i % 4], .8 if i % 4 != 2 else .3, 0 if i % 4 != 2 else .6), (rnd.uniform(-1.15, 1.15), rnd.uniform(-.4, .4), .72 + rnd.uniform(0, .25)), rnd.uniform(.24, .38), (1, .9, .8), 1, .45, i, False)
    if not rotto: gruppo(cassa, (0, 0, .15)); [ruota(x, -.62) for x in (-.85, .85)]; [ruota(x, .62) for x in (-.85, .85)]
    else: gruppo(cassa, (0, 0, .05), (0, 17, 0)); ruota(-.95, -.5, -.6); ruota(.55, -1.3, -1.35, (18, 10, 0)); ruota(-.8, .6)

# ---- nani: busto con barba, elmo e braccia ----
def nano(veste, barba, elmo, pelle='#e9ae82', occhi=(0, 0), cattivo=False, lampada=True, cappuccio=None, naso='#dc8f68'):
    p, b, v = mat(pelle, .6), mat(barba, .85, grana=.18, scala=4), mat(veste, .8, grana=.1)
    palla(v, (0, 0, -1.35), 1.15, (1.15, .85, .95)); cil(mat('#5b3517', .7), (0, 0, -1.75), 1.2, .26, 32, sc=(1.08, .86, 1)); cubo(OTTONE(), (0, -1.02, -1.75), (.5, .14, .4), smusso=.05)
    for s in (-1, 1): palla(v, (s * 1.12, -.1, -.95), .5, (1, 1, 1.15)); palla(p, (s * 1.3, -.55, -1.5), .33)
    palla(p, (0, 0, .15), .98, (1, .92, .95))
    for s in (-1, 1): palla(p, (s * .98, .02, .12), .24, (.6, 1, 1.1))
    # barba a ciocche, piu' larga al centro
    for i in range(9):
        a = (i - 4) / 4; palla(b, (a * .78, -.62 + abs(a) * .3, -.55 - (1 - a * a) * .28), .37, (.8, .7, 1.75 - abs(a) * .5), 2)
    for i in range(5): a = (i - 2) / 2; palla(b, (a * .4, -.92 + abs(a) * .14, -1.0 - (1 - a * a) * .25), .26, (.8, .65, 1.6), 2)
    for s in (-1, 1): palla(b, (s * .36, -.98, -.2), .3, (1.35, .55, .62), rot=(0, R(s * 20), 0)); palla(b, (s * .74, -.6, -.1), .26, (.7, .8, 1.5))
    palla(mat(naso, .5), (0, -1.08, .08), .25, (1, .9, .85))
    for s in (-1, 1):
        palla(mat('#ffffff', .3), (s * .33, -.82, .34), .17, (1, .6, 1.05 if not cattivo else .72)); palla(mat('#20140e', .2), (s * .31 + occhi[0], -.93, .33 + occhi[1]), .09, (1, .5, 1))
        cubo(b, (s * .36, -.9, .56), (.42, .16, .13), (0, R(s * (24 if cattivo else -8)), 0), .05)
    if cattivo: tubo(mat('#fff6e0', .4), [(-.24, -1.2, -.36), (0, -1.24, -.44), (.24, -1.2, -.32)], .055)
    if cappuccio:
        c = mat(cappuccio, .85, grana=.1); palla(c, (0, .28, .3), 1.22, (1.02, .95, 1.08)); cil(c, (0, .5, 1.45), .6, 1.0, 24, .05, (R(-22), 0, 0), liscio=True); toro(c, (0, -.42, .3), .93, .2, (R(90), 0, 0), (1, 1.05, 1))
    else:
        e = mat(elmo, .35, .55 if elmo != '#6b3fa0' else 0); o = palla(e, (0, .02, .62), 1.02, (1.03, 1, .82)); cil(e, (0, -.05, .56), 1.2, .12, 36, smusso=.05, sc=(1, 1.02, 1)); cubo(e, (0, 0, 1.4), (.24, 1.5, .2), smusso=.08)
        if lampada: cil(OTTONE(), (0, -1.02, .92), .3, .2, 24, rot=(R(80), 0, 0)); cil(mat('#fff2c0', .2, emit='#ffd873', forza=5), (0, -1.14, .94), .23, .06, 24, rot=(R(80), 0, 0))
def mani_piccone(): gruppo(piccone, (1.52, -.95, -.55), (0, 10, 0), .6)

NANI = {
 'n-dig': lambda: (nano('#3f7fb5', '#c8642a', '#e7a92c'), mani_piccone()),
 'n-sab': lambda: (nano('#5a1d22', '#2b2a30', '', '#d89a74', (.05, 0), True, cappuccio='#a3262a'), gruppo(lambda: (cil(mat('#c23a2c', .6), (0, 0, 0), .24, 1.1, 20), cil(mat('#efe3c4', .7), (0, 0, 0), .25, .22, 20), tubo(mat('#3a2f26', .8), [(0, 0, .5), (.1, 0, .85), (.35, 0, 1.0)], .04), palla(mat('#ffd34d', .3, emit='#ffb02e', forza=9), (.38, 0, 1.03), .11)), (1.35, -.95, -.95), (0, 14, 0)), luce(1.8, -2.2, .4, 45)),
 'n-blue': lambda: (nano('#2b66b8', '#e8e2d2', '#3b86dc'), mani_piccone()),
 'n-green': lambda: (nano('#24804a', '#8a4a22', '#39a862'), mani_piccone()),
 'n-boss': lambda: (nano('#7a4a12', '#f0ece2', '#ffc93c', lampada=False), [cil(OTTONE(), (math.cos(a) * .95, math.sin(a) * .95, 1.05), .13, .5, 12, .02) for a in [i * .785 for i in range(8)]], gruppo(lambda: [palla(mat('#ffc22e', .28, .6), (0, 0, 0), .36, (1, .8, .8), 1, .45, 5, False)], (1.35, -.95, -1.15))),
 'n-prof': lambda: (nano('#6b3fa0', '#3a2a22', '#6b3fa0', lampada=False, cattivo=False), gruppo(lambda: (palla(mat('#9a6a38', .85, grana=.15), (0, 0, 0), .52, (1, .9, 1.05)), cil(mat('#6d4420', .8), (0, 0, .52), .2, .2, 16), [palla(OTTONE(), (x, -.1, .68), .15, sub=2) for x in (-.12, .12)]), (1.3, -.9, -1.05))),
 'n-geo': lambda: (nano('#2f7a86', '#b9b4aa', '#5bb0bb'), [cil(OTTONE(), (s * .33, -1.02, .34), .25, .08, 24, rot=(R(90), 0, 0)) for s in (-1, 1)], [cil(mat('#a45cf0', .12, emit='#8a35e8', forza=.5), (1.35 + i * .2, -.95, -1.0 + (i == 1) * .2), .17, .9, 6, .02, (0, R(i * 16 - 16), 0)) for i in range(3)]),
}
# ---- scene delle carte azione ----
def massi(n, seme, R0=1.5, su=0):
    rnd = random.Random(seme)
    for i in range(n): palla(mat(('#8f8a86', '#a9a29a', '#77737a', '#b8aa96')[i % 4], .9, grana=.15), (rnd.uniform(-R0, R0), rnd.uniform(-.5, .5), -1.2 + su + rnd.uniform(0, .5)), rnd.uniform(.35, .6), (1, .8, .85), 1, .5, i + seme, False)
def carta_piegata():
    c = mat('#f1dfae', .85, grana=.08, scala=3)
    for i in range(3): cubo(c, (-1.02 + i * 1.02, 0, 0), (1.04, .06, 2.5), (0, 0, R(14 if i % 2 else -14)), .02)
    r = mat('#c23a2c', .6); m = mat('#7a5426', .8)
    for i in range(7): t = i / 6; cubo(m, (-1.2 + t * 1.9, -.2, -.85 + math.sin(t * 5) * .32 + t * .8), (.22, .05, .1), (0, R(-30), 0), .02)
    for s in (-1, 1): cubo(r, (1.02, -.26, .55), (.75, .1, .18), (0, R(45 * s), 0), .03)
def mano(p='#e9ae82', polso='#3f7fb5'):
    m = mat(p, .6); palla(m, (0, 0, 0), .8, (1, .5, 1.05))
    for i in range(4): cil(m, (-.57 + i * .38, 0, 1.05 + (.12 if i in (1, 2) else 0)), .19, 1.2, 16, .17, smusso=.1, liscio=False); palla(m, (-.57 + i * .38, 0, 1.65 + (.12 if i in (1, 2) else 0)), .175)
    cil(m, (.92, 0, .25), .2, 1.0, 16, .17, (0, R(48), 0), .1); palla(m, (1.28, 0, .58), .18); cil(mat(polso, .8), (0, 0, -1.0), .68, .7, 24, .6, sc=(1, .7, 1), smusso=.08)
def cappello(col, z=0):
    e = mat(col, .4, .4); palla(e, (0, 0, z), .95, (1, 1, .85)); cil(e, (0, 0, z - .12), 1.2, .13, 32, smusso=.05); cil(mat('#fff2c0', .2, emit='#ffd873', forza=4), (0, -.98, z + .28), .24, .1, 20, rot=(R(80), 0, 0))
def freccia(m, a0, a1, r, z0=0):
    P = [(math.cos(R(a0 + (a1 - a0) * i / 8)) * r, 0, z0 + math.sin(R(a0 + (a1 - a0) * i / 8)) * r) for i in range(9)]; tubo(m, P, .1)
    s = 1 if a1 > a0 else -1; gruppo(lambda: cil(m, (0, 0, 0), .3, .5, 20, .01), P[-1], (0, -a1 + (0 if s > 0 else 180), 0))
def sbarre(aperta=False):
    f = mat('#8d98a3', .35, .7)
    for x in (-1.15, -.58, 0, .58, 1.15): cil(f, (x, -1.0, 0), .09, 3.0, 12)
    for z in (-1.45, 1.45): cubo(f, (0, -1.0, z), (2.8, .26, .24), smusso=.05)
def pepita(loc, g, s=5): palla(mat('#ffc22e', .28, .6), loc, g, (1, .85, .8), 1, .45, s, False)
def chiave():
    o = OTTONE(); toro(o, (0, 0, 1.0), .52, .17, (R(90), 0, 0)); cil(o, (0, 0, -.45), .15, 1.9, 16); [cubo(o, (.32, 0, z), (.55, .2, .22), smusso=.04) for z in (-.85, -1.25)]
VIOLA = lambda: mat('#8a5fd0', .5)
SCENE = {
 'a-map': carta_piegata,
 'a-rock': lambda: (massi(9, 2), [palla(mat(('#8f7d6a', '#a8957d')[i % 2], .9, grana=.15), (x, -.2, z), g, (1, .9, .9), 1, .5, i + 3, False, (i, 0, i)) for i, (x, z, g) in enumerate([(-.7, .9, .62), (.75, .35, .55), (.2, 1.5, .4), (-.1, -.1, .5)])]),
 'a-trap': lambda: (gruppo(lambda: nano('#3f7fb5', '#c8642a', '#e7a92c'), (0, .3, .1), (0, 0, 0), .82), sbarre()),
 'a-free': lambda: (gruppo(sbarre, (-.1, 1.2, .15), (0, 0, -32), .8), gruppo(chiave, (.45, -1.6, -.1), (0, 28, 0), 1.0)),
 'a-theft': lambda: (pepita((.1, 0, .95), .78), gruppo(lambda: mano(polso='#5a1d22'), (-.15, -.4, -.75), (0, 0, 0), .72)),
 'a-handsoff': lambda: (gruppo(mano, (0, 0, -.25), (0, 0, 0), .95), toro(mat('#d3301f', .5), (0, -.75, .1), 1.6, .16, (R(90), 0, 0)), cubo(mat('#d3301f', .5), (0, -.75, .1), (3.0, .2, .26), (0, R(45), 0), .06)),
 'a-hats': lambda: (gruppo(lambda: cappello('#e7a92c'), (-.55, 0, .85), (12, -10, 0), .82), gruppo(lambda: cappello('#a3262a'), (.55, 0, -.85), (12, 10, 0), .82), freccia(VIOLA(), 60, -25, 1.45), freccia(VIOLA(), 240, 155, 1.45)),
 'a-inspect': lambda: (gruppo(lambda: nano('#5a1d22', '#2b2a30', '', '#d89a74', (0, 0), True, cappuccio='#a3262a'), (-.3, .8, .35), (0, 0, 0), .72), toro(OTTONE(), (-.3, -1.4, .5), 1.12, .14, (R(90), 0, 0)), cil(LEGNO(), (1.0, -1.4, -1.1), .16, 1.5, 14, .2, (0, R(-40), 0))),
 'a-swap': lambda: ([gruppo(lambda: (cubo(mat(c, .6), (0, 0, 0), (1.3, .1, 1.85), smusso=.04), cubo(OTTONE(), (0, -.05, 0), (1.05, .06, 1.6), smusso=.03), cubo(mat(c, .6), (0, -.08, 0), (.93, .06, 1.48), smusso=.03)), (x, y, z), (0, a, 0)) for c, x, y, z, a in (('#9a3a2c', -.62, 0, .45, -12), ('#2f6fae', .62, -.2, -.45, 12))], freccia(VIOLA(), 70, -5, 1.6), freccia(VIOLA(), 250, 175, 1.6)),
 't-pick': lambda: gruppo(piccone, (0, 0, 0), (0, 38, 0), .95), 't-pick-r': lambda: gruppo(lambda: piccone(True), (0, 0, -.1), (0, 12, 0), .95),
 't-lamp': lambda: gruppo(lanterna, (0, 0, -.3), (0, 0, 0), .95), 't-lamp-r': lambda: gruppo(lambda: lanterna(True), (0, 0, -.2), (0, 0, 0), .95),
 't-cart': lambda: gruppo(carrello, (0, 0, .1), (0, 0, -18), .92), 't-cart-r': lambda: gruppo(lambda: carrello(True), (0, 0, .2), (0, 0, -18), .9),
 'pepita': lambda: (pepita((-.55, 0, -.35), .85, 5), pepita((.65, .1, -.45), .7, 8), pepita((.1, .1, .5), .75, 12)),
 'dorso': lambda: None,
}
def dorso():
    cubo(mat('#5a2a1c', .75, grana=.18, scala=2), (0, 0, 0), (2.9, .1, 4.1), smusso=.05); f = OTTONE()
    for x in (-1.22, 1.22): cubo(f, (x, -.08, 0), (.09, .08, 3.66), smusso=.02)
    for z in (-1.8, 1.8): cubo(f, (0, -.08, z), (2.5, .08, .09), smusso=.02)
    for s in (-1, 1): gruppo(piccone, (0, -.25 - .1 * s, 0), (0, 42 * s, 0), .62)
    pepita((0, -.55, -.75), .42)
SCENE['dorso'] = dorso

def fai(nome, cartella):
    nan = nome.startswith('n-'); dor = nome == 'dorso'
    sc = scena(*((250, 350) if dor else (256, 256)), 40); w = sc.world.node_tree.nodes['Background']; w.inputs[0].default_value = (.8, .86, 1, 1); w.inputs[1].default_value = .8
    (NANI if nan else SCENE)[nome]()
    sole(-38, 48, 3.4, (1, .94, .84), 8); sole(50, 25, .8, (1, .8, .6), 30); sole(160, 30, 1.6, (.7, .82, 1), 20)
    if dor: camera(0, 4.06, (0, 0, 0))
    elif nan: camera(7, 4.5, (.12, 0, -.35))
    else: camera(10, 4.0, (0, 0, 0))
    scatta(os.path.join(cartella, nome + '.webp'), 86)
if __name__ == '__main__':
    os.makedirs(sys.argv[1], exist_ok=True)
    for n in sys.argv[2:] or [*NANI, *SCENE]: fai(n, sys.argv[1]); print('fatto', n, flush=True)
