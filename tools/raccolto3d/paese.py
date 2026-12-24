# Il paesaggio intorno: prato che si ripete ogni 4 caselle, staccionate e siepi dei quattro lati, paletti con la corda per i lati ancora mobili,
# bosco e campagna ai fianchi, pale del mulino, nuvola di polvere, icone piccole per i punti.
from comune import *
from base import _nuovo
import bestie, campi, fattorie
from PIL import Image

def rip(x, y, L=16):
    """le copie che servono perché ciò che sborda da un lato rientri dall'altro"""
    return [(x + a * L, y + b * L) for a in (-1, 0, 1) for b in (-1, 0, 1) if abs(x + a * L) < L / 2 + 1 and abs(y + b * L) < L / 2 + 1.4]
def prato(L=16):
    q = random.Random(12); on = [(q.randint(-4, 4), q.randint(-4, 4), q.uniform(0, 6.28), q.uniform(.4, 1)) for _ in range(14)]; w = 2 * math.pi / L
    f = lambda x, y: sum(a * math.sin(w * (i * x + j * y) + p) for i, j, p, a in on) / 4.2
    N = 128; bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=N, y_segments=N, size=1); lay = bm.verts.layers.float_color.new('c'); A, B, C = lin('#578f33'), lin('#68a63d'), lin('#7ab548')
    for v in bm.verts:
        x, y = v.co.x * L * .6, v.co.y * L * .6; k = f(x, y); v.co = Vector((x, y * SY, .04 * f(x * 2, y * 2 + 3 * 0))); t = max(-1, min(1, k)); c = [B[i] + (C[i] - B[i]) * t if t > 0 else B[i] + (A[i] - B[i]) * -t for i in range(3)]; v[lay] = (*c, 1)
    m = bpy.data.materials.new('prato'); m.use_nodes = True; nt = m.node_tree; a = nt.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'c'; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = .95; nt.links.new(a.outputs[0], b.inputs['Base Color']); _nuovo('prato', bm, m, liscio=True)
    def ogni(n, passo, f_):
        P_ = []
        for _ in range(n * 40):
            x, y = q.uniform(-8, 8), q.uniform(-8, 8)
            if all(min(abs(x - a), L - abs(x - a)) ** 2 + min(abs(y - b), L - abs(y - b)) ** 2 > passo ** 2 for a, b in P_): P_.append((x, y))
            if len(P_) >= n: break
        for i, (x, y) in enumerate(P_): f_(i, x, y)
    def ci(i, x, y):
        s, c, r = q.uniform(.13, .27), q.choice(ERBE), q.uniform(0, 6)
        for X, Y in rip(x, y): copia('ciuffo', ciuffo_, (X, Y, 0), s, r, mat(c, .85))
    def fi(i, x, y):
        c = ('#ffffff', '#ffe14a', '#ffffff', '#f59ac0', '#b7a4f2')[i % 5]; gr = [(q.uniform(-.35, .35), q.uniform(-.3, .3), q.uniform(.055, .08)) for _ in range(q.randint(1, 4))]
        for dx, dy, s in gr:
            for X, Y in rip(x + dx, y + dy): fiore(X, Y, c, s)
    def sa(i, x, y):
        s, k, r, inv = q.uniform(.09, .2), i % 4, q.uniform(0, 6), q.uniform(.9, 1.35)
        for X, Y in rip(x, y): rnd.seed(i); sasso(X, Y, s, ('#b3b1a6', '#a09e96', '#c2bba8')[i % 3])
    ogni(520, .42, ci); ogni(34, 1.5, fi); ogni(15, 2.4, sa)

def siepe(P_, r=.5, cols=('#4b9440', '#5dab48', '#3d8339', '#6cba50')):
    for i, (x, y) in enumerate(P_): fronda(x, y, r * .62, r * rnd.uniform(.88, 1.15), cols[i % 4], .95)
def lato_o(davanti):
    """staccionata orizzontale (periodo 8 = due caselle) con la siepe fuori"""
    q = random.Random(5); y = 1.0 if not davanti else -.95; pts = [(-4 + i * .5, y + q.uniform(-.13, .13)) for i in range(16)]; rnd.seed(3); var = [(rnd.uniform(.4, .56), rnd.randrange(4), rnd.randrange(3), rnd.uniform(0, 6)) for _ in pts]
    for d in (-8, 0, 8):
        for (x, yy), (r, c, i, g) in zip(pts, var): copia('chioma%d' % i, lambda: chioma(i), (x + d, yy, r * .62), r, g, mat(('#4b9440', '#5dab48', '#3d8339', '#6cba50')[c], .85, grana=.2, scala=3.4))
        for k, x in enumerate((-3.1, -.6, 2.2)): fiore(x + d, y - .5, ('#ffffff', '#f59ac0', '#ffe14a')[k], .08, .55)
    steccato(-12, 0, 12, 0, 18, '#c99762', .72)
def lato_v(segno):
    q = random.Random(8 + segno); pts = [(segno * 1.0 + q.uniform(-.13, .13), -4 + i * .5) for i in range(16)]; var = [(q.uniform(.4, .56), q.randrange(4), q.randrange(3), q.uniform(0, 6)) for _ in pts]
    for d in (-8, 0, 8):
        for (x, yy), (r, c, i, g) in zip(pts, var): copia('chioma%d' % i, lambda: chioma(i), (x, yy + d, r * .62), r, g, mat(('#4b9440', '#5dab48', '#3d8339', '#6cba50')[c], .85, grana=.2, scala=3.4))
    steccato(0, -12, 0, 12, 18, '#c99762', .72)
def corda(vert):
    m, c = mat('#b98450', .9, grana=.2, scala=6), mat('#f6ead0', .8)
    for i in range(-3, 4):
        a, b = (0, i * 2) if vert else (i * 2, 0); cil(m, T(a, b, .3), .1, .66, 8, r2=.085, smusso=.02); n = (0, 2) if vert else (2, 0)
        tubo([(a + n[0] * t, (b + n[1] * t) * SY, .5 - .22 * 4 * t * (1 - t)) for t in [k / 8 for k in range(9)]], .035, c, 6)
        poligono(mat(('#e8473a', '#fff6e0')[i % 2], .7), [(-.16, 0), (.16, 0), (0, -.34)], .02, Vector(T(a + n[0] / 2, b + n[1] / 2, .3)), rot=(math.pi / 2, 0, .35 if vert else 0), smusso=0)
def angolo(): albero(0, .1, 1.7, ('#4b9440', '#66b24c', '#3d8339'), .62); siepe([(-.5, -.15), (.45, -.3), (0, -.5)], .4)

def mulino_grande(x, y, s):
    X, Y, _ = T(x, y); cil(mat('#fdf2d8', .9, grana=.06, scala=2), (X, Y, 1.5 * s), 1.0 * s, 3 * s, 16, r2=.66 * s, smusso=.03); cil(mat('#a9a298', .95, grana=.22, scala=3), (X, Y, .2 * s), 1.08 * s, .45 * s, 16, smusso=.04); cil(mat('#b8442e', .8, grana=.1, scala=4), (X, Y, 3.45 * s), .88 * s, .95 * s, 16, r2=.04, smusso=.03)
    cubo(mat('#7a3d1e', .8), (X, Y - .95 * s, .72 * s), (.5 * s, .12, 1.0 * s), rot=(-.11, 0, 0), smusso=.03)
    for z in (1.6, 2.35): fattorie.fin(X, Y - (1.0 - .113 * z) * s, z * s, .27 * s)
def fianco(segno):
    """campagna ai lati: 2,6 caselle per 7 (a 110 px l'una); a sinistra il bosco col mulino, a destra campi, pecore e covoni"""
    q = random.Random(31 + segno); W2, H2 = 5.2, 14
    if segno < 0:
        mulino_grande(-1.6, 1.6, 1.25)
        for i in range(58):
            x, y = q.uniform(-5.4, 4.0), q.uniform(-14, 13.2)
            if x > 1.6 + 1.6 * math.sin(y * .7) or (abs(x + 1.6) < 2.6 and -1.7 < y < 4.6): continue
            h = q.uniform(1.9, 3.0); abete(x, y, h, q.choice(('#2c6b45', '#377d4a', '#24593c'))) if q.random() < .45 else albero(x, y, h * .95, q.choice((('#4f9a3f', '#6fb14a', '#3f8a3a'), ('#5fa544', '#7fbf50', '#4a8f3c'))))
        for i in range(26): x, y = q.uniform(-1, 4), q.uniform(-13, 13); fronda(x, y, .2, q.uniform(.25, .42), q.choice(('#4b9440', '#5dab48')))
        for i in range(8): sasso(q.uniform(0, 4), q.uniform(-13, 13), q.uniform(.2, .42))
    else:
        for y0, tipo in ((8.6, 'g'), (-1.4, 'c'), (-10.2, 'g')):
            bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=90, y_segments=80, size=1)
            for v in bm.verts:
                x, y = v.co.x * 2.9, v.co.y * 2.3; v.co = Vector((x + .9, (y + y0) * SY, .06 + (.09 * math.cos(y * 7.5) if tipo == 'c' else .03) + noise.noise(Vector((x * 2, y * 2, y0))) * .05))
            _nuovo('campo', bm, mat('#c79a3f' if tipo == 'g' else '#8f5b34', .95, grana=.18, scala=2.5), liscio=True)
            for i in range(190 if tipo == 'g' else 36):
                if tipo == 'g': x, y = -1.9 + (i % 19) * .31 + q.uniform(-.1, .1), y0 + 2.1 - (i // 19) * .45 + q.uniform(-.1, .1); copia('spiga', campi.spiga_, (x, y, .05), (1.5, 1.5, .85), q.uniform(0, 6), mat(q.choice(('#f6cc48', '#e9b431', '#fbdc6c')), .75), (q.uniform(-.1, .1), .12))
                else: x, y = -1.7 + (i % 9) * .66, y0 + 1.6 - (i // 9) * .84; campi.cavolo(x, y, .42, .12, 2)
        for x, y, s in ((-2.6, 4.0, 1), (-.4, 4.9, .85), (2.2, 3.8, 1), (3.2, -5.6, .9)):
            r = q.uniform(0, 6); X, Y, _ = T(x, y); cil(mat('#e6bd4a', .95, grana=.3, scala=9), (X, Y, .55 * s), .55 * s, .95 * s, 24, rot=(math.pi / 2, 0, r), smusso=.06); 
            for d in (-.3, .3): toro(mat('#b98a2a', .9), (X - math.sin(r) * d * s, Y + math.cos(r) * d * s, .55 * s), .555 * s, .03, rot=(math.pi / 2, 0, r))
        for x, y, r in ((-1.8, -5.6, .4), (.2, -6.2, 2.7), (1.6, -5.2, .2)): pecora(x, y, r, 1.25)
        for x, y in ((4.4, 12.4), (-1.9, 12.6), (4.6, 6.0), (4.8, 1.8), (-3.3, .5), (4.5, -7.2), (-2.6, -13), (3.6, -13.1), (.5, 12.9)): albero(x, y, q.uniform(1.9, 2.7))
        for i in range(12): fronda(q.uniform(-3.8, -2.4), q.uniform(-13, 13), .2, q.uniform(.24, .4), q.choice(('#4b9440', '#5dab48')))
def fascia(segno):
    """campagna sopra (1) e sotto (-1) la valle, periodo 24 = sei caselle: alberi, covoni, pecore, un sentiero"""
    q = random.Random(60 + segno); P_ = []
    if segno < 0:
        for k in range(-2, 3): tubo([T(k * 12 + t * 1.5, -1.1 + .5 * math.sin(t * 2 * math.pi / 8), -.02) for t in range(9)], .55, mat('#d9bd84', .95, grana=.12, scala=3), 8)
    for i in range(26 if segno > 0 else 13):
        for _ in range(60):
            x, y = q.uniform(-12, 12), q.uniform(-1.6, 3.4) if segno > 0 else q.choice((q.uniform(-3.4, -2.1), q.uniform(.5, 1.6)))
            if all(min(abs(x - a), 24 - abs(x - a)) ** 2 + (y - b) ** 2 > (1.3 if segno > 0 else 2.6) for a, b in P_) and not (segno > 0 and (-4.4 < x < -.6 or 5 < x < 9.6)): break
        else: continue
        P_.append((x, y)); h, t, c = q.uniform(1.5, 2.4), q.random(), q.choice((('#4f9a3f', '#6fb14a', '#3f8a3a'), ('#5fa544', '#7fbf50', '#4a8f3c')))
        for d in (-24, 0, 24):
            if abs(x + d) > 14: continue
            if t < .3: abete(x + d, y, h, '#2f7248')
            elif t < .72: albero(x + d, y, h * .9, c)
            else: fronda(x + d, y, .25, .5, c[0]); fronda(x + d + .5, y - .2, .18, .36, c[1])
    if segno > 0:
        for x, y, r in ((-3.6, .4, .4), (-2.2, 1.2, 2.6), (-1.6, -.3, -.3)): pecora(x, y, r, 1.05)
        for x, y, r in ((5.8, 1.1, .3), (7.3, .2, 1.2), (8.7, 1.3, -.5)):
            X, Y, _ = T(x, y); cil(mat('#e6bd4a', .95, grana=.3, scala=9), (X, Y, .5), .5, .85, 24, rot=(math.pi / 2, 0, r), smusso=.06)
            for d in (-.27, .27): toro(mat('#b98a2a', .9), (X - math.sin(r) * d, Y + math.cos(r) * d, .5), .505, .028, rot=(math.pi / 2, 0, r))
def pecora(x, y, rot, s):
    def f():
        lana, nero = mat('#fdf8ec', .95, grana=.05), mat('#3a2c28', .8); palla(lana, (0, 0, .5), .36, sc=(1.25, .92, .9), rumore=.1); q = random.Random(3)
        for i in range(16): u, w = q.uniform(0, 6.28), q.uniform(-.2, 1); k = math.sqrt(max(0, 1 - w * w)); palla(lana, (math.cos(u) * k * .4, math.sin(u) * k * .3, .5 + w * .28), .14, sub=2)
        palla(nero, (.52, 0, .58), .17, sc=(1.2, .85, 1)); [cil(nero, (a, b, .14), .05, .3, 8, smusso=0) for a in (-.26, .24) for b in (-.14, .14)]; [palla(nero, (.44, b, .66), .075, sc=(.7, 1.5, .5), sub=2) for b in (-.17, .17)]
    gruppo(f, (x, y, 0), rot, s)
def pale():
    """pale viste di fronte, da far girare con una rotazione"""
    l = mat('#7a4a28', .9)
    for k in range(4):
        a = k * math.pi / 2; d = Vector((math.cos(a), math.sin(a), 0)); n = Vector((-d.y, d.x, 0)); tubo([(0, 0, 0), d * 2.35], [.08, .05], l, 6); cubo(mat('#fffaf0', .9), d * 1.45 + n * .28, (1.65, .5, .04), rot=(0, 0, a), smusso=.02)
        for j in range(6): cubo(l, d * (.68 + j * .31) + n * .28 + Vector((0, 0, .04)), (.045, .54, .05), rot=(0, 0, a), smusso=0)
    palla(l, (0, 0, .05), .19, sub=2)
def polvere():
    for i, (x, z, r) in enumerate(((-.9, .4, .5), (-.3, .62, .62), (.45, .5, .56), (.95, .32, .4), (.05, .3, .5))): palla(mat('#d3b283', 1, grana=.08, scala=2), (x, 0, z), r, rumore=.18, seme=i)
def fumo():
    for i, (x, z, r) in enumerate(((-.4, 0, .55), (.35, .15, .62), (0, .55, .55), (-.1, -.25, .5))): palla(mat('#f6f3ee', 1), (x, 0, z), r, rumore=.16, seme=i)

ICO = {'veg': lambda: campi.carota(0, 0, 1.35, -.2, 2), 'wheat': lambda: icona_grano(), 'fruit': lambda: icona_mela(), 'farm': lambda: icona_casa(), 'boar': lambda: bestie.cinghiale(-.2, 0, 1.25, -.45), 'crow': lambda: bestie.corvo(-.1, 0, 1.75, -.3, None, .9), 'pond': lambda: icona_goccia()}
def icona_grano():
    for k in (-1, 0, 1): o = copia('spiga', campi.spiga_, (k * .12, 0, 0), (3.1, 3.1, 1.9), k, mat(('#f6cc48', '#fbdc6c', '#e9b431')[k], .6), (0, k * .42))
    toro(mat('#a5562a', .8), (0, 0, .75), .2, .08)
def icona_mela():
    palla(mat('#e2261f', .3), (0, 0, .9), .9, sc=(1.05, 1.05, .95)); tubo([(0, 0, 1.6), (.06, 0, 1.9), (.2, 0, 2.15)], [.07, .06, .08], mat('#6b4224', .9)); palla(mat('#5fb548', .6), (.5, -.1, 1.95), .4, sc=(1.2, .7, .25), rot=(.5, -.4, 0))
def icona_casa(): cubo(mat('#fdf2d8', .9), (0, 0, .6), (1.7, 1.4, 1.2), smusso=.04); fattorie.falde(0, 0, 1.2, 2.1, 1.9, .95, '#cf7a2c', '#b0601c'); cubo(mat('#7a3d1e', .8), (0, -.72, .5), (.45, .08, .85), smusso=.03)
def icona_goccia():
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=32, v_segments=24, radius=.85)
    for v in bm.verts:
        if v.co.z > 0: k = v.co.z / .85; v.co.z *= 1.75; v.co.x *= 1 - .45 * k; v.co.y *= 1 - .45 * k
    _nuovo('goccia', bm, mat('#35a5e0', .1, .1), (0, 0, .85), liscio=True)
