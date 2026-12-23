# Il tempio della Forgia: frontone (tetto con bracieri), colonna, basamento di roccia volante, e due nuvole. Uso: tempio.py CARTELLA
import sys, os, math, random, bpy, bmesh
sys.path.insert(0, os.path.dirname(__file__))
from base import *
from natura import *

MARMO = lambda: mat('#e9ddc4', .6, grana=.14, scala=2.6)
MARMO2 = lambda: mat('#cdbd9e', .7, grana=.16, scala=2.6)
ORO = lambda: mat('#e8b03a', .28, .85)

def braciere(x, z, s):
    cil(ORO(), (x, 0, z + .1 * s), .1 * s, .2 * s, 14)
    cil(ORO(), (x, 0, z + .36 * s), .16 * s, .32 * s, 20, r2=.46 * s, smusso=.02)
    toro(ORO(), (x, 0, z + .52 * s), .45 * s, .05 * s)
    fiamma(x, 0, z + .5 * s, .95 * s, int(x * 7) + 9)

def frontone():
    # trabeazione
    cubo(MARMO(), (0, 0, .14), (9.0, 1.0, .28), smusso=.04)
    cubo(MARMO2(), (0, .02, .44), (8.7, .9, .32), smusso=.02)
    for i in range(33):
        cubo(MARMO(), (-4.16 + i * .26, -.45, .44), (.11, .06, .27), smusso=.012)
    cubo(MARMO(), (0, 0, .68), (9.2, 1.1, .16), smusso=.04)
    # timpano e spioventi (bassi: il frontone deve stare sopra le nicchie senza schiacciarle)
    A = 1.02
    poligono(MARMO2(), [(-4.3, 0), (4.3, 0), (0, A)], .6, (0, .36, .75), rot=(math.pi / 2, 0, 0), smusso=.02)
    for s in (-1, 1):
        L = math.hypot(4.55, A + .12); a = math.atan2(A + .12, 4.55)
        cubo(mat('#a8452f', .7, grana=.18, scala=4), (s * 2.27, .05, .82 + (A + .12) / 2), (L + .12, 1.14, .2), rot=(0, s * a, 0), smusso=.05)
        for k in range(17):
            t = (k + .5) / 17
            cil(mat('#c25a3a', .65), (s * (4.55 * (1 - t)), -.55, .76 + (A + .12) * t + .07), .105, .12, 10, rot=(math.pi / 2, 0, 0), smusso=.012)
        palla(ORO(), (s * 4.55, -.1, .96), .18, sub=3)
    palla(ORO(), (0, -.1, A + 1.0), .2, sub=3)
    # l'incudine d'oro nel timpano, con i raggi
    for i in range(13):
        a = math.radians(i * 15)
        tubo([(math.cos(a) * .36, -.29, 1.02 + math.sin(a) * .22), (math.cos(a) * (.82 if i % 2 else .62), -.29, 1.02 + math.sin(a) * (.42 if i % 2 else .32))], [.045, .005], ORO(), 6)
    cubo(ORO(), (0, -.34, .9), (.28, .14, .08), smusso=.02)
    cubo(ORO(), (0, -.34, 1.0), (.17, .12, .14), smusso=.02)
    cubo(ORO(), (.04, -.34, 1.12), (.5, .15, .12), smusso=.025)
    cil(ORO(), (-.32, -.34, 1.13), .064, .24, 12, r2=.006, rot=(0, -math.pi / 2, 0), smusso=0)
    braciere(-4.15, .76, .85); braciere(4.15, .76, .85)

def colonna():
    cubo(MARMO2(), (0, 0, .12), (.92, .92, .24), smusso=.04)
    toro(MARMO(), (0, 0, .32), .34, .09)
    cil(MARMO(), (0, 0, 3.5), .31, 6.3, 40, r2=.27, smusso=0, liscio=True)
    for i in range(14):
        a = 2 * math.pi * i / 14
        cil(MARMO2(), (math.cos(a) * .29, math.sin(a) * .29, 3.5), .036, 6.2, 8, smusso=0)
    for z in (.62, 6.45):
        toro(ORO(), (0, 0, z), .31, .06)
    cil(MARMO(), (0, 0, 6.82), .28, .36, 24, r2=.46, smusso=.02)
    for s in (-1, 1):
        toro(MARMO(), (s * .38, -.2, 6.88), .12, .06, rot=(math.pi / 2, 0, 0))
    cubo(MARMO2(), (0, 0, 7.12), (1.0, .92, .24), smusso=.04)

def basamento():
    cubo(MARMO(), (0, 0, -.14), (9.0, 2.2, .28), smusso=.05)
    cubo(MARMO2(), (0, -.05, -.42), (8.5, 2.0, .3), smusso=.04)
    for i in range(9):
        x = -3.6 + i * .9
        cubo(mat('#ff9a2a', .5, emit='#ff7a10', forza=2.2), (x, -1.07, -.42), (.3, .04, .12), smusso=.02)
    anelli(mat('#6d5648', .92, grana=.24, scala=1.5), [(-.55, 1.0), (-1.0, .86), (-1.55, .6), (-2.1, .36), (-2.5, .18)], 4.15, 1.5, 17, 71, .16)
    r = random.Random(5)
    for i in range(12):
        a = math.pi * (1.06 + .88 * r.random()); z = -r.uniform(.8, 1.7); s = .9 - (-z - .8) * .42
        palla(mat('#7d6454', .92, grana=.24, scala=1.5), (math.cos(a) * 4.15 * s, math.sin(a) * 1.5 * s, z), r.uniform(.22, .45), sc=(1, 1, 1.4), sub=1, rumore=.35, seme=i, liscio=False)
    for i, (x, z, s) in enumerate(((-4.0, -1.7, .26), (3.9, -1.9, .2), (-2.8, -2.4, .15), (2.5, -2.3, .24), (4.4, -1.1, .14))):
        palla(mat('#7d6454', .92, grana=.24, scala=1.5), (x, -.3, z), s, sub=1, rumore=.4, seme=i + 30, liscio=False)
    # colata di lava dal canale
    for k in range(10):
        cubo(mat('#ffb02a', .4, emit='#ff7a10', forza=2.6), (0, -1.14 - .14 * min(k, 3), -.5 - .19 * k), (.3 - .022 * k, .09, .22), smusso=.04)

def nuvola(seme):
    r = random.Random(seme)
    m = mat('#ffffff', 1.0, emit='#dfeaff', forza=.22)
    for i in range(13):
        x = r.uniform(-2.0, 2.0)
        s = r.uniform(.45, .85) * (1 - abs(x) / 3.4)
        palla(m, (x, r.uniform(-.35, .35), s * .6 + r.uniform(-.1, .1)), s, sc=(1.15, 1, .85), sub=3)

if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    solo = sys.argv[2:]
    def fai(nome, fn, w, h, scala, mira, incl=8):
        if solo and nome not in solo: return
        sc = scena(w, h, 40)
        fn()
        sole(-35, 40, 3.0); sole(55, 18, .8, (.65, .74, 1.0), 20)
        camera(incl, scala, mira)
        scatta(os.path.join(out, nome + '.webp'), 88)
    fai('frontone', frontone, 960, 232, 9.8, (0, 0, 1.12))
    fai('colonna', colonna, 96, 690, 7.6, (0, 0, 3.62), 4)
    fai('basamento', basamento, 960, 250, 10.0, (0, 0, -1.2), 10)
    fai('nuvola1', lambda: nuvola(3), 480, 220, 5.6, (0, 0, .5), 4)
    fai('nuvola2', lambda: nuvola(8), 480, 220, 5.6, (0, 0, .5), 4)
