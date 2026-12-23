# Le facce dei dadi: piastrelle smussate con i simboli in rilievo e il numero. Tre fondi: dado chiaro, dado scuro, pietra del tempio.
import sys, os, math
sys.path.insert(0, os.path.dirname(__file__))
from base import *

FONDI = {0: ('#fbf0d6', '#d9b878'), 1: ('#31406b', '#d9b878'), 2: ('#c98f5c', '#7d4f2c')}
FACCE = {'o1': {'o': 1}, 'o3': {'o': 3}, 's1': {'s': 1}, 'l1': {'l': 1}, 'g2': {'g': 2}, 'o1g2': {'o': 1, 'g': 2},
         'o2l1': {'o': 2, 'l': 1}, 's1l1': {'s': 1, 'l': 1}, 's2': {'s': 2}, 'l2': {'l': 2}, 'g4': {'g': 4}, 'x3': {'x': 3}}

def stella(r1, r2, n, a0=math.pi / 2):
    return [((r1 if i % 2 == 0 else r2) * math.cos(a0 + i * math.pi / n), (r1 if i % 2 == 0 else r2) * math.sin(a0 + i * math.pi / n)) for i in range(n * 2)]

def moneta(x, y, s):
    cil(mat('#f4b52a', 0.32, 0.55), (x, y, .13 * s), .62 * s, .2 * s, 48, smusso=.05 * s, liscio=True)
    toro(mat('#ffd75e', 0.28, 0.6), (x, y, .24 * s), .45 * s, .055 * s)
    poligono(mat('#c9820f', 0.4, 0.5), stella(.26 * s, .12 * s, 5), .1 * s, (x, y, .2 * s), smusso=.02 * s)

def sole_(x, y, s):
    for i in range(10):
        a = i * math.pi / 5
        p = [(math.cos(a - .2) * .46 * s, math.sin(a - .2) * .46 * s), (math.cos(a) * .74 * s, math.sin(a) * .74 * s), (math.cos(a + .2) * .46 * s, math.sin(a + .2) * .46 * s)]
        poligono(mat('#ff8a1e', 0.45), p, .14 * s, (x, y, .03), smusso=.02 * s)
    cil(mat('#ee4b22', 0.35, 0.1), (x, y, .14 * s), .44 * s, .24 * s, 40, smusso=.09 * s, liscio=True)
    palla(mat('#ffc44a', 0.3, 0.1), (x, y, .2 * s), .25 * s, sc=(1, 1, .55))

def luna(x, y, s):
    pts = []
    for i in range(33):
        a = math.radians(70 + i * 250 / 32); pts.append((math.cos(a) * .66 * s, math.sin(a) * .66 * s))
    p0, p1 = pts[-1], pts[0]
    for i in range(1, 32):
        t = i / 32
        cx, cy = -.42 * s, .2 * s
        pts.append(((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * cx + t * t * p1[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * cy + t * t * p1[1]))
    poligono(mat('#4aa3f5', 0.28, 0.25), pts, .24 * s, (x, y, .03), smusso=.08 * s)
    poligono(mat('#e8f6ff', 0.4, 0.1, emit='#bfe4ff', forza=.6), stella(.13 * s, .05 * s, 4), .1 * s, (x + .28 * s, y + .12 * s, .06), smusso=.01)

def gloria(x, y, s):
    for i in range(16):
        a = math.radians(200 + i * 140 / 7) if i < 8 else math.radians(-20 - (i - 8) * 140 / 7)
        a = math.radians(115 + (i % 8) * 19) if i < 8 else math.radians(65 - (i % 8) * 19)
        palla(mat('#5fae4a', 0.6), (x + math.cos(a) * .64 * s, y + math.sin(a) * .64 * s - .03, .08), .14 * s, sc=(1, .5, .45), sub=2, rot=(0, 0, a + math.pi / 2 + (.5 if i < 8 else -.5)))
    poligono(mat('#b98cff', 0.25, 0.35), stella(.55 * s, .25 * s, 5), .24 * s, (x, y, .05), smusso=.06 * s)
    poligono(mat('#efe2ff', 0.3, 0.2), stella(.24 * s, .11 * s, 5), .08 * s, (x, y, .26 * s), smusso=.015 * s)

SIMBOLI = {'o': moneta, 's': sole_, 'l': luna, 'g': gloria}

def numero(n, x, y, s, die):
    # targhetta scura con il numero chiaro: si legge anche piccola
    cil(mat('#2a1a0e', 0.5), (x, y, .34), .3 * s, .1, 32, smusso=.03, liscio=True)
    testo(str(n), mat('#ffffff', 0.4, emit='#ffffff', forza=.35), (x, y, .44), .46 * s, .035)

def faccia(fid, die):
    fondo, bordo = FONDI[die]
    cubo(mat(bordo, 0.4, 0.45), (0, 0, -.22), (2.02, 2.02, .3), smusso=.22, seg=5)
    cubo(mat(fondo, 0.7, 0.0, grana=.09 if die != 1 else .14, scala=3.2), (0, 0, -.1), (1.76, 1.76, .22), smusso=.1, seg=4)
    g = FACCE[fid]
    if 'x' in g:
        toro(mat('#ffd75e', 0.28, 0.65), (0, 0, .08), .68, .08)
        testo('×3', mat('#e0452c', 0.35, 0.2), (0, .02, .1), 1.02, .16, smusso=.022)
    elif len(g) == 1:
        (k, n), = g.items()
        SIMBOLI[k](0, .06, 1.02)
        if n > 1 or k in 'og': numero(n, .5, -.5, 1.08, die)
    else:
        (k1, n1), (k2, n2) = g.items()
        SIMBOLI[k1](-.33, .34, .66); SIMBOLI[k2](.34, -.32, .66)
        numero(n1, -.6, .0, .78, die); numero(n2, .62, -.66, .78, die)

if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    solo = sys.argv[2:]
    for die in (0, 1, 2):
        for fid in FACCE:
            if solo and '%s_%d' % (fid, die) not in solo: continue
            sc = scena(192, 192, 40)
            faccia(fid, die)
            sole(-35, 48, 3.0)
            camera(78, 2.16)
            scatta(os.path.join(out, 'f_%s_%d.webp' % (fid, die)), 90)
    for k, fn in SIMBOLI.items():   # le icone delle risorse, senza piastrella
        if solo and 'i_' + k not in solo: continue
        sc = scena(96, 96, 40)
        fn(0, 0, 1.0)
        sole(-35, 48, 3.0)
        camera(78, 1.62)
        scatta(os.path.join(out, 'i_%s.webp' % k), 92)
