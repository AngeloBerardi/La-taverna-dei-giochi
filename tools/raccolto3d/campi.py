# Le tessere coltivate: ortaggi, frutteti, grano, stagno, erbacce. g = crescita: 0 terra con i germogli, 1 a metà, 2 pieno.
from comune import *
from base import _nuovo
CR = (.0, .5, 1.0)

def carota(x, y, s, z, g):
    q = rnd.uniform(-.14, .14)
    if g:
        def radice():
            bm = bmesh.new(); prec = None; L = 12
            for z_, r in ((.8, .0), (.78, .22), (.68, .35), (.46, .4), (.1, .34), (-.3, .24)):
                c = [bm.verts.new((math.cos(2 * math.pi * k / L) * max(r, .01), math.sin(2 * math.pi * k / L) * max(r, .01), z_)) for k in range(L)]
                if prec: [bm.faces.new((prec[k], c[k], c[(k + 1) % L], prec[(k + 1) % L])) for k in range(L)]
                prec = c
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return _nuovo('radice', bm, mat('#f07f1e'), liscio=True)
        copia('radice', radice, (x, y, z), s, rnd.uniform(0, 6), mat(rnd.choice(('#f5821f', '#ee7414', '#fb9233')), .5), (q, q))
    n = 9 if g else 4
    for k in range(n):
        a = k * 2 * math.pi / n + rnd.uniform(-.2, .2); L = s * rnd.uniform(.85, 1.15) * (1 if g else .8); d = .75 if k % 2 else .35; zz = z + s * (.74 if g else .05); yy = y * SY
        P = [(x + math.cos(a) * d * L * t, yy + math.sin(a) * d * L * t, zz + L * (t - .32 * t * t)) for t in (0, .35, .7, 1)]
        tubo(P, [s * .05, s * .11, s * .13, s * .03], mat(('#4fa838', '#3c922f', '#6cc24a')[k % 3], .8), 5)
def cavolo(x, y, s, z, g):
    n = (5, 7, 8)[g]
    def foglia():
        bm = bmesh.new(); G = []
        for i in range(8):
            u = i / 7 * 2 - 1; r = []
            for j in range(8):
                v = j / 7; w = math.sin(math.pi * (.16 + .68 * v)) * .62; f = .05 * math.sin(u * 9 + v * 7) * v
                r.append(bm.verts.new((u * w, v * .95 - .05, .45 * v * v + .22 * u * u * v + f - .04 * (1 - abs(u)) )))
            G.append(r)
        for i in range(7):
            for j in range(7): bm.faces.new((G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]))
        return _nuovo('foglia', bm, mat('#58a545'), liscio=True)
    for giro, (cnt, inc, sc, col) in enumerate(((n, .12, 1.0, '#3f8f45'), (n - 1, .62, .86, '#69b852'), (max(3, n - 3), 1.0, .7, '#9bd672'))):
        if g == 0 and giro: break
        for k in range(cnt): copia('foglia', foglia, (x, y, z + .02 + giro * .05 * s), s * sc * .82, k * 2 * math.pi / cnt + giro * .4, mat(col, .7), (inc, 0)).rotation_mode = 'XYZ'
    if g: palla(mat('#cdf09c', .6, grana=.06, scala=6), T(x, y, z + .4 * s), .42 * s, sub=3, rumore=.1)
def zucca(x, y, s, z, g):
    def corpo():
        bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=20, radius=1)
        for v in bm.verts:
            a = math.atan2(v.co.y, v.co.x); r = math.hypot(v.co.x, v.co.y); k = 1 - .15 * abs(math.cos(a * 4.5)) ** 2.2 * min(1, r * 1.4); f = max(0, 1 - r * 2.2) * .28
            v.co.x *= k; v.co.y *= k; v.co.z = v.co.z * .74 - math.copysign(f, v.co.z)
        return _nuovo('zucca', bm, mat('#f07a1a'), liscio=True)
    if g:
        copia('zucca', corpo, (x, y, z + s * .62), s, rnd.uniform(0, 6), mat(rnd.choice(('#f5841c', '#ec7012', '#f8962e')), .45, grana=.06, scala=2)); k = T(x, y, z + s * 1.1)
        tubo([(k[0], k[1], k[2] - s * .1), (k[0] + s * .04, k[1], k[2] + s * .2), (k[0] + s * .24, k[1] - s * .05, k[2] + s * .34)], [s * .16, s * .11, s * .13], mat('#6d8a35', .9), 7)
    else:
        for a in (0, 2.1, 4.2): palla(mat('#55a03a', .8), (x + math.cos(a) * s * .3, y * SY + math.sin(a) * s * .3, z + s * .25), s * .3, sc=(1, 1, .35), sub=2)
def foglione(x, y, z, s):
    a = rnd.uniform(0, 6); palla(mat(rnd.choice(('#3f8f38', '#55a842', '#357d33')), .85, grana=.15, scala=5), T(x, y, z + s * .3), s, sc=(1.1, .9, .3), sub=2, rumore=.35, seme=rnd.randrange(20), rot=(.4 * math.sin(a), .4 * math.cos(a), a))

def orto(v, var, g):
    seme = v * 5 + (3 if var == 'b' else 0); col = ('#8f5b34', '#7d5233', '#86552f')[v - 1]
    zolla(col, seme, .22, 3, .15); fila = [1.17, 0, -1.17]; j = .1
    if v == 1:
        for r, y in enumerate(fila):
            for i in range(4): carota(-1.32 + i * .88 + rnd.uniform(-j, j), y + rnd.uniform(-j, j) * .6, .56 * (CR[g] or .5) * rnd.uniform(.92, 1.08), .36, g)
    elif v == 2:
        for r, y in enumerate(fila):
            for i in range(3): cavolo(-1.14 + i * 1.14 + rnd.uniform(-j, j) * .6, y + rnd.uniform(-j, j) * .5, .8 * (CR[g] or .42) * rnd.uniform(.94, 1.06), .32, g)
    else:
        P = [(-1.1, 1.05, .56), (.35, 1.15, .5), (1.3, .75, .44), (-.42, .02, .66), (.95, -.35, .6), (-1.3, -1.0, .54), (.1, -1.25, .5), (1.35, -1.3, .4)]
        if var == 'b': P = [(-x, y, s) for x, y, s in P]
        for x, y, s in P: zucca(x, y, s * (CR[g] or .5), .2, g)
        for i in range((8, 18, 26)[g]):
            x, y = rnd.uniform(-1.6, 1.6), rnd.uniform(-1.6, 1.6)
            if all((x - a) ** 2 + (y - b) ** 2 > (s * .95) ** 2 for a, b, s in P): foglione(x, y, .26, rnd.uniform(.15, .24) * (.7, .9, 1)[g])
    orlo(seme, 32)

FRUTTI = {2: '#ffd23a', 3: '#ff8a1c', 4: '#e2261f'}
POSTI = {2: [(-.92, .15, 2.5), (.92, -.1, 2.5)], 3: [(.05, .95, 2.15), (-1.0, -.55, 2.15), (1.02, -.6, 2.15)], 4: [(-.98, .85, 1.95), (.98, .9, 1.95), (-.98, -.82, 1.95), (.98, -.78, 1.95)]}
def frutteto(v, g, brullo=False):
    zolla('#77b446' if not brullo else '#a3a653', v * 3 + 40, .05, 0, R=1.86, grana=.12)
    cols = {2: ('#4f9a3f', '#66b04a', '#3f8a3a'), 3: ('#3f8f45', '#58a84c', '#2f7a3c'), 4: ('#4a963a', '#6ab545', '#3a8534')}[v]
    if brullo: cols = ('#8c8f4a', '#a09a55', '#777a40')
    for x, y, h in sorted(POSTI[v], key=lambda p: -p[1]):
        k = h * (.34, .68, 1)[g]; palle = albero(x, y, k, cols, k * .33)
        if g == 2 and not brullo:
            for cx, cy, cz, r in palle:
                for i in range(6):
                    a, e = rnd.uniform(math.pi * .95, math.pi * 2.05), rnd.uniform(-.25, .95)
                    q = Vector((cx, cy * SY, cz)) + Vector((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e))) * r * 1.0
                    palla(mat(FRUTTI[v], .35), q, .125 if v == 4 else .14, sc=(1, 1, 1.28 if v == 2 else 1), sub=2)
        if g == 1 and not brullo:
            for cx, cy, cz, r in palle:
                for i in range(4):
                    a, e = rnd.uniform(math.pi, math.pi * 2), rnd.uniform(0, 1); palla(mat('#ffe9f2', .6), Vector((cx, cy * SY, cz)) + Vector((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e))) * r, .07, sub=1)
    if g == 2 and not brullo:
        # cesta piena davanti
        x, y = {2: (.05, -1.35), 3: (.02, -1.3), 4: (0, -1.62)}[v]; cil(mat('#b07a40', .9, grana=.25, scala=12), T(x, y, .2), .24, .3, 14, r2=.31, smusso=.02); toro(mat('#8a5a2c', .9), T(x, y, .35), .3, .04)
        for i in range(8): a = i * 1.05; palla(mat(FRUTTI[v], .35), T(x + math.cos(a) * .17 * (i > 0), y + math.sin(a) * .13 * (i > 0), .4 + (.08 if not i else 0)), .11, sub=2)
        for i in range(5): palla(mat(FRUTTI[v], .35), T(rnd.uniform(-1.5, 1.5), rnd.uniform(-1.5, -.9), .1), .09, sub=2)
    if brullo:
        for i in range(12): x, y = rnd.uniform(-1.6, 1.6), rnd.uniform(-1.6, .2); palla(mat(rnd.choice(('#f1e2b4', '#c98f4a')), .7), T(x, y, .1), .075, sc=(.7, .7, 1.3), sub=2, rot=(rnd.uniform(0, 3), 0, 0))
        for i in range(7): x, y = rnd.uniform(-1.6, 1.6), rnd.uniform(-1.6, .4); palla(mat('#23222b', .6), T(x, y, .09), .16, sc=(1.5, .32, .12), sub=2, rot=(0, 0, rnd.uniform(0, 3)))
    for i in range(16):
        x, y = rnd.uniform(-1.7, 1.7), rnd.uniform(-1.7, 1.7)
        if all((x - a) ** 2 + (y - b) ** 2 > .2 for a, b, _ in POSTI[v]): ciuffo(x, y, .15, rnd.choice(('#8cc650', '#5f9e38')) if not brullo else '#8f8f45')
    orlo(v * 3 + 40, 26)

def spiga_():
    """una pianta: gambo e spiga grassa a chicchi"""
    bm = bmesh.new(); L = 5
    for k in range(L): a0, a1 = 2 * math.pi * k / L, 2 * math.pi * (k + 1) / L; bm.faces.new([bm.verts.new(p) for p in ((math.cos(a0) * .03, math.sin(a0) * .03, 0), (math.cos(a1) * .03, math.sin(a1) * .03, 0), (math.cos(a1) * .025, math.sin(a1) * .025, .7), (math.cos(a0) * .025, math.sin(a0) * .025, .7))])
    for j in range(5):
        for s in range(3):
            a = s * 2.094 + (j % 2) * 1.05; c = Vector((math.cos(a) * .06, math.sin(a) * .06, .66 + j * .1)); t = bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1)
            for v in t['verts']: v.co = Vector((v.co.x * .06, v.co.y * .06, v.co.z * .1)) + c
    t = bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1)
    for v in t['verts']: v.co = Vector((v.co.x * .05, v.co.y * .05, v.co.z * .11)) + Vector((0, 0, 1.2))
    return _nuovo('spiga', bm, mat('#f0c23c'))
def grano(g, var='a', solo=None):
    """solo: 't' = soltanto la terra, 'p' = soltanto le piante (ondeggiano da sole), None = tutto"""
    seme = 61 if var == 'a' else 66
    if solo != 'p': zolla('#b98a3c' if g else '#9a6a3a', seme, .08, 6, .05, R=1.93); orlo(seme, 30)
    if solo == 't': return
    cols = ('#f6cc48', '#e9b431', '#fbdc6c', '#dba327') if g == 2 else ('#a9c04a', '#93b340', '#bcd05a', '#86a53a')
    n = 14; k = (.32, .62, 1.0)[g]
    for r in range(n):
        for c in range(n + 1):
            x, y = -1.72 + c * 3.44 / n + (r % 2) * .15 + rnd.uniform(-.07, .07), 1.72 - r * 3.44 / (n - 1) + rnd.uniform(-.06, .06)
            if bordo(x, y, seme, 1.93) < .12: continue
            onda = math.sin(x * 1.5 + y * 2.2); copia('spiga', spiga_, (x, y, .05), (1.2 * k, 1.2 * k, .84 * k * rnd.uniform(.9, 1.12)), rnd.uniform(0, 6), mat(cols[0 if onda > .4 else 1 if onda > -.4 else 3] if rnd.random() > .2 else cols[2], .75), (rnd.uniform(-.1, .1), .12 + rnd.uniform(-.1, .1)))
    if g == 2:
        for i in range(4): x, y = rnd.uniform(-1.5, 1.5), rnd.uniform(-1.6, 1.4); palla(mat('#e8402c', .5), T(x, y, .72), .11, sc=(1, 1, .7), sub=2)

def macchia(m, x, y, rx, ry, alto, seme, n=40, irr=.1, spess=.03):
    q = Vector((seme * 1.31, seme * .7, 0)); P = []
    for i in range(n):
        a = 2 * math.pi * i / n; k = 1 + noise.noise(Vector((math.cos(a), math.sin(a), 0)) * 1.3 + q) * irr * 2.4; P.append((x + math.cos(a) * rx * k, (y + math.sin(a) * ry * k) * SY))
    return poligono(m, P, spess, (0, 0, alto - spess), smusso=0)
def anatra(x, y, s, rot, col='#ffffff'):
    def f():
        b = mat(col, .7); palla(b, (0, 0, .16), .3, sc=(1.35, .85, .75), sub=3); palla(b, (-.36, 0, .3), .13, sc=(1.4, .8, .8), sub=2, rot=(0, .6, 0)); cil(b, (.26, 0, .36), .09, .3, 10, smusso=0); palla(b, (.3, 0, .56), .155, sub=3)
        palla(mat('#f39a1f', .5), (.48, 0, .53), .1, sc=(1.4, .8, .4), sub=2)
        for d in (-.08, .08): palla(mat('#1c1512', .3), (.4, d * 1.5, .6), .028, sub=1); palla(mat('#e6ecf2' if col == '#ffffff' else '#7a5a3a', .8), (-.04, d * 3.2, .2), .2, sc=(1.2, .35, .6), sub=2)
    gruppo(f, (x, y, .1), rot, s)
def stagno():
    zolla('#d8c287', 75, .06, 0, R=1.72, grana=.1); macchia(mat('#7fd0e8', .2, .05), 0, 0, 1.5, 1.42, .085, 7); macchia(mat('#2f9fd0', .08, .1, grana=.1, scala=1.2), .02, .02, 1.4, 1.3, .1, 7); macchia(mat('#1f7fb8', .08, .1), .1, .12, .95, .8, .106, 9)
    for i, (x, y, l) in enumerate(((-.7, .5, .5), (.4, -.75, .6), (.7, .6, .42), (-.8, -.5, .4), (-.1, .95, .4))):
        tubo([T(x + (k / 6 - .5) * l, y + math.sin(k / 6 * math.pi) * .07, .115) for k in range(7)], [.006, .02, .028, .03, .028, .02, .006], mat('#d3f2fc', .3, emit='#d3f2fc', forza=.3), 5)
    for i in range(17):
        a = i * .37 + rnd.uniform(-.1, .1); d = 1.6 + noise.noise(Vector((math.cos(a), math.sin(a), 0)) * 1.3 + Vector((9.17, 4.9, 0))) * .36
        if i % 4 != 3: sasso(math.cos(a) * d, math.sin(a) * d * .95, rnd.uniform(.12, .26), rnd.choice(('#b8b4a8', '#9b9a94', '#cbc4b0')), .04)
    for x, y, r in ((-.85, -.75, .27), (-.5, -1.0, .2), (.95, .15, .24)):
        P = [(math.cos(a) * r, math.sin(a) * r) for a in [.3 + i * (2 * math.pi - .6) / 16 for i in range(17)]] + [(0, 0)]; o = poligono(mat('#5fb548', .7, grana=.1), P, .03, T(x, y, .115), rot=(0, 0, rnd.uniform(0, 6)), smusso=.008)
    for k in range(9): a = k * .7; palla(mat('#ff9ccb' if k < 8 else '#ffd34d', .5), T(-.85 + (math.cos(a) * .1 if k < 8 else 0), -.75 + (math.sin(a) * .08 if k < 8 else 0), .22), .085, sc=(1, 1, 1.2), sub=2)
    for i in range(13):
        x, y, h = 1.15 + rnd.uniform(-.35, .4), 1.05 + rnd.uniform(-.35, .35), rnd.uniform(.8, 1.35); q = rnd.uniform(-.14, .14); p = T(x, y)
        tubo([p, (p[0] + q * .5, p[1], h * .6), (p[0] + q * 1.3, p[1], h)], [.035, .03, .012], mat(('#4a8a34', '#5fa53c')[i % 2], .85), 5)
        if i % 2: palla(mat('#74431f', .9), (p[0] + q * 1.15, p[1], h * .92), .075, sc=(1, 1, 2.5), sub=2)
    anatra(-.25, .25, 1.05, -.35); anatra(.55, -.35, .72, 2.7, '#ffffff'); orlo(75, 24, R=1.78, s=.24)

def erbacce(g):
    zolla('#4f6a2f', 90, .1, 0, R=1.95, grana=.25); k = (.35, .7, 1)[g]
    for i in range((14, 26, 34)[g]):
        x, y = rnd.uniform(-1.7, 1.7), rnd.uniform(-1.7, 1.7); fronda(x, y, .16, rnd.uniform(.22, .4) * k, rnd.choice(('#3f6b2a', '#547f33', '#2f5a28')), .7)
    for i in range((3, 6, 9)[g]):
        x, y = -1.6 + i * .42 + rnd.uniform(-.2, .2), rnd.uniform(-1.6, 1.2); a = rnd.uniform(-.5, .5) + (0 if i % 2 else math.pi); L = rnd.uniform(1.5, 2.3) * k; h = rnd.uniform(.8, 1.3) * k
        P = [Vector(T(x, y)) + Vector((math.cos(a) * L * t, math.sin(a) * L * t, h * 4 * t * (1 - t) * (.8 + .2 * t))) for t in [j / 10 for j in range(11)]]; tubo(P, [.1 * (1 - .06 * j) for j in range(11)], mat('#6b3f34', .9), 6)
        for j in range(1, 10): d = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-.2, 1))).normalized(); cil(mat('#e3c9a0', .7), P[j] + d * .13, .035, .2, 5, r2=0, rot=d.to_track_quat('Z', 'Y').to_euler(), smusso=0); (j % 2) and palla(mat(('#6f9a3a', '#8bb548')[j % 4 // 2], .85), P[j] + Vector((d.x, d.y, -.2)) * .16, .15, sc=(1, 1, .35), sub=2, rot=(d.x, d.y, 0))
    if g:
        for x, y, h in ((-1.1, .5, 1.15), (.75, .9, 1.3), (1.2, -.7, .95), (-.35, -.95, 1.05), (.2, .1, 1.35))[:5 if g == 2 else 3]:
            h *= k; p = T(x, y); cil(mat('#5f8a3a', .9), (p[0], p[1], h / 2), .05, h, 6, smusso=0); palla(mat('#5b7a35', .9), (p[0], p[1], h), .2 * k, sub=2, rumore=.2)
            for q in range(16): a, e = q * 2.4, .35 + (q % 4) * .33; d = Vector((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e))); cil(mat(('#b54fc4', '#d77be0', '#8f3aa5')[q % 3], .7), Vector((p[0], p[1], h + .1)) + d * .17 * k, .045 * k, .3 * k, 5, r2=.02 * k, rot=d.to_track_quat('Z', 'Y').to_euler(), smusso=0)
            for s in (-1, 1): palla(mat('#6f9a3a', .85), (p[0] + s * .17, p[1], h * .45), .2, sc=(1.3, .4, .25), sub=2, rot=(0, -s * .5, 0))
    orlo(90, 26, ('#4f7a30', '#6b9a3a', '#3f6b2a'), R=1.95)

def rovina():
    """orto devastato dal cinghiale: buche, zolle rovesciate, resti"""
    B = [(-.95, .85, .62, .3), (.75, .95, .55, .26), (.1, -.1, .75, .34), (-1.05, -.95, .55, .26), (1.05, -.85, .62, .3)]; zolla('#6e4527', 33, .12, 3, .05, buche=B)
    for i in range(46):
        x, y = rnd.uniform(-1.75, 1.75), rnd.uniform(-1.7, 1.7); s = rnd.uniform(.05, .16); palla(mat(rnd.choice(('#6b4224', '#825431', '#573418')), .97, grana=.2), T(x, y, .16), s, sub=1, rumore=.4, seme=i, liscio=False)
    for i in range(9): x, y = rnd.uniform(-1.5, 1.5), rnd.uniform(-1.6, 1.4); palla(mat(rnd.choice(('#7c9a3f', '#9a9a48', '#5f8038')), .85), T(x, y, .2), .22, sc=(1.5, .7, .25), sub=2, rumore=.4, seme=i, rot=(rnd.uniform(-.4, .4), .2, rnd.uniform(0, 3)))
    for x, y in ((-.35, .75), (1.4, .1), (-.5, -1.35)): cil(mat('#e8842a', .6), T(x, y, .22), .1, .42, 9, r2=.02, rot=(1.45, 0, rnd.uniform(0, 6)))
    orlo(33, 26)
