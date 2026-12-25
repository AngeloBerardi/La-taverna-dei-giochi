# Le cinque fattorie: stessa casa a graticcio col tetto e la bandiera del colore del giocatore, ma ognuna con un edificio suo
# (silo, mulino, fienile, colombaia, serra): si riconoscono anche senza il colore. fase 0 = fondamenta, 1 = muri e ponteggio, 2 = finita.
from comune import *
from base import _nuovo
COL = ('#e8473a', '#2f86e0', '#2fae5e', '#f2bf26', '#a55fe0')
SCURO = ('#b52f26', '#2062ae', '#1f8246', '#c99312', '#7b3fb5')

def falde(x, y, z, lx, ly, h, col, col2, sp=.1):
    """tetto a coppi: due falde col colmo lungo x, file di tegole"""
    y *= SY; L = math.hypot(h, ly / 2); a = math.atan2(h, ly / 2); n = 5
    for s in (-1, 1):
        for i in range(n):
            t = (i + .5) / n; cubo(mat(col if i % 2 else col2, .7, grana=.08, scala=5), (x, y + s * ly / 2 * (1 - t) * 1.0, z + h * t + .04), (lx, L / n * 1.35, sp), rot=(-s * (a - .1), 0, 0), smusso=.03)
    cubo(mat(col2, .7), (x, y, z + h + .07), (lx + .06, .2, .12), smusso=.05)
    for s in (-1, 1): poligono(mat('#fbeed0', .9), [(-ly / 2 * .92, -.02), (ly / 2 * .92, -.02), (0, h * .94)], .08, (x + s * lx * .43 - .04, y, z), rot=(math.pi / 2, 0, math.pi / 2), smusso=0)
def fin(x, y, z, l=.26):
    cubo(mat('#6b4224', .9), (x, y, z), (l + .12, .07, l + .16), smusso=.015); cubo(mat('#ffd98a', .3, emit='#ffcf66', forza=.45), (x, y - .03, z), (l, .06, l + .04), smusso=.01); cubo(mat('#6b4224', .9), (x, y - .065, z), (.035, .02, l + .04), smusso=0)
def casa(i, fase):
    muro, legno, pietra = mat('#fdf2d8', .9, grana=.05, scala=3), mat('#7a4a28', .9, grana=.15, scala=7), mat('#a9a298', .95, grana=.22, scala=4); x, y, lx, ly, h = -.55, .35, 2.0, 1.35, 1.0; Y = y * SY; f = Y - ly / 2
    cubo(pietra, (x, Y, .14), (lx + .14, ly + .14, .3), smusso=.04)
    if fase == 0:
        for k in range(4): cubo(legno, (x - lx / 2 + .1 + k * .6, f + .08 + (k % 2) * ly * .85, .55), (.11, .11, .6), smusso=.01)
        return
    cubo(muro, (x, Y, h / 2 + .2), (lx, ly, h), smusso=.03)
    for k in range(5): cubo(legno, (x - lx / 2 + k * lx / 4, f - .02, h / 2 + .24), (.1, .07, h), smusso=.01)
    for z in (.3, h + .16): cubo(legno, (x, f - .02, z), (lx + .1, .08, .1), smusso=.01)
    for k in (-.375, .375): cubo(legno, (x + lx * k, f - .02, .72), (.07, .06, .85), rot=(0, .5 if k > 0 else -.5, 0), smusso=.01)
    cubo(mat('#7a3d1e', .8, grana=.15, scala=8), (x, f - .05, .58), (.4, .08, .72), smusso=.02); palla(mat('#f2c14a', .3, .6), (x + .12, f - .11, .56), .035, sub=1); fin(x - .5, f - .05, .72); fin(x + .5, f - .05, .72)
    if fase == 1:
        for k in range(5): cubo(legno, (x - lx / 2 + k * lx / 4, Y - ly / 4, h + .5), (.08, ly * .72, .08), rot=(.85, 0, 0), smusso=.01); cubo(legno, (x - lx / 2 + k * lx / 4, Y + ly / 4, h + .5), (.08, ly * .72, .08), rot=(-.85, 0, 0), smusso=.01)
        cubo(legno, (x, Y, h + .84), (lx + .1, .1, .1), smusso=.01)
        for k in (-1, 0, 1): cil(mat('#c99a5c', .9), (x + k * 1.0, f - .42, .7), .045, 1.4, 6, smusso=0)
        cubo(mat('#d9ad6c', .9, grana=.12, scala=6), (x, f - .34, .92), (2.3, .3, .06), smusso=.01); return
    falde(x, y, h + .16, lx + .34, ly + .45, .86, COL[i], SCURO[i]); cubo(mat('#b5694a', .9, grana=.2, scala=8), (x + .62, Y + .22, h + 1.05), (.28, .28, .66), smusso=.03); cubo(pietra, (x + .62, Y + .22, h + 1.4), (.36, .36, .1), smusso=.03)
    # abbaino
    cubo(muro, (x - .3, f + .28, h + .52), (.5, .5, .5), smusso=.02); fin(x - .3, f + .02, h + .52, .2)
    for s in (-1, 1): cubo(mat(COL[i], .7), (x - .3 + s * .17, f + .26, h + .86), (.45, .66, .07), rot=(0, s * .75, 0), smusso=.02)
def annesso(i, fase):
    x, y = 1.12, .75; X, Y, _ = T(x, y); legno = mat('#7a4a28', .9, grana=.15, scala=7); pietra = mat('#a9a298', .95, grana=.22, scala=4)
    if fase == 0: cil(pietra, (X, Y, .1), .55, .2, 20, smusso=.03); return
    if fase == 1: cil(mat('#e9d9b4', .9, grana=.1), (X, Y, .5), .46, .9, 20, smusso=.03); [cil(mat('#c99a5c', .9), (X + s * .6, Y - .35, .6), .04, 1.2, 6, smusso=0) for s in (-1, 1)]; cubo(mat('#d9ad6c', .9), (X, Y - .38, .75), (1.3, .26, .06), smusso=.01); return
    if i == 0:   # silo
        cil(mat('#d9dde2', .35, .35), (X, Y, 1.05), .5, 2.1, 28, smusso=.03); [toro(mat('#9aa3ad', .4, .4), (X, Y, .3 + k * .42), .505, .028) for k in range(5)]; palla(mat(COL[i], .5), (X, Y, 2.1), .52, sc=(1, 1, .75)); [cubo(mat('#6d7680', .5), (X - .1, Y - .52, .3 + k * .2), (.26, .03, .035), smusso=0) for k in range(9)]
    elif i == 1: # mulino
        cil(mat('#fdf2d8', .9, grana=.05), (X, Y, .85), .52, 1.7, 14, r2=.36, smusso=.02); cil(pietra, (X, Y, .12), .56, .26, 14, smusso=.02); cil(mat(COL[i], .7), (X, Y, 1.92), .48, .52, 14, r2=.03, smusso=.02); fin(X, Y - .47, .95, .18); cc = Vector((X, Y - .52, 1.62)); palla(legno, cc, .1, sub=2)
        for k in range(4):
            a = .5 + k * math.pi / 2; d = Vector((math.cos(a), 0, math.sin(a))); n = Vector((-d.z, 0, d.x)); tubo([cc, cc + d * 1.05], [.04, .03], legno, 6); cubo(mat('#fffaf0', .9), cc + d * .64 + n * .13 + Vector((0, -.02, 0)), (.78, .03, .24), rot=(0, -a, 0), smusso=.01)
            for j in range(4): cubo(legno, cc + d * (.3 + j * .22) + n * .13 + Vector((0, -.045, 0)), (.03, .02, .25), rot=(0, -a, 0), smusso=0)
    elif i == 2: # fienile
        cubo(mat('#a8432f', .9, grana=.12, scala=6), (X, Y, .6), (1.05, 1.1, 1.1), smusso=.02); falde(x, y, 1.12, 1.25, 1.45, .62, COL[i], SCURO[i]); b = mat('#fff6e0', .8); cubo(mat('#7a2c1e', .9), (X, Y - .56, .5), (.62, .04, .78), smusso=.01)
        for q in (.9, -.9): cubo(b, (X, Y - .585, .5), (.95, .03, .07), rot=(0, q, 0), smusso=0)
        for dx in (-.33, .33): cubo(b, (X + dx, Y - .585, .5), (.07, .03, .84), smusso=0)
        cubo(b, (X, Y - .585, .9), (.72, .03, .07), smusso=0)
    elif i == 3: # colombaia
        cil(mat('#f0dfba', .9, grana=.12, scala=5), (X, Y, .95), .44, 1.9, 8, smusso=.03); cil(mat(COL[i], .7), (X, Y, 2.2), .62, .72, 8, r2=.03, smusso=.02); cubo(legno, (X, Y - .42, 1.2), (.7, .16, .05), smusso=.01); [cil(mat('#3a2417', .9), (X + dx, Y - .4, 1.4), .085, .1, 12, rot=(math.pi / 2, 0, 0), smusso=0) for dx in (-.2, .02, .24)]
        for dx in (-.24, .2): palla(mat('#ffffff', .8), (X + dx, Y - .5, 1.32), .09, sc=(1.4, .8, .9), sub=2)
        cubo(mat('#7a3d1e', .8), (X, Y - .43, .42), (.3, .06, .62), smusso=.02)
    else:        # serra
        v = mat('#a8e4ec', .08, .1); cubo(pietra, (X, Y, .18), (1.15, 1.3, .36), smusso=.03); cubo(v, (X, Y, .7), (1.05, 1.2, .75), smusso=.02); b = mat('#ffffff', .6)
        for s in (-1, 1): cubo(v, (X, Y + s * .32, 1.25), (1.05, .78, .05), rot=(-s * .72, 0, 0), smusso=0); [cubo(b, (X + k * .26, Y + s * .32, 1.28), (.045, .8, .05), rot=(-s * .72, 0, 0), smusso=0) for k in (-2, -1, 0, 1, 2)]
        [cubo(b, (X + k * .26, Y - .61, .72), (.045, .03, .76), smusso=0) for k in (-2, -1, 0, 1, 2)]; cubo(mat(COL[i], .5), (X, Y, 1.56), (1.16, .16, .13), smusso=.04); cubo(mat(COL[i], .5), (X, Y - .62, 1.05), (1.14, .06, .1), smusso=.02); [palla(mat('#56b048', .8), (X - .36 + k * .24, Y - .64, .42), .1, sub=2) for k in range(4)]
def fattoria(i, fase=2):
    s = 100 + i * 3; zolla('#d9bd84', s, .05, 0, R=1.8, grana=.1); casa(i, fase); annesso(i, fase)
    if fase < 2:
        for k in range(5): cubo(mat(('#c99a5c', '#b5834a')[k % 2], .9), T(.9, -.9 + k * .02, .12 + k * .09), (1.2, .16, .08), rot=(0, 0, .12 * (k % 3 - 1)), smusso=.01)
        for k in range(6): cubo(mat('#c96a48', .9), T(-.9 + (k % 3) * .24, -1.05, .14 + (k // 3) * .16), (.22, .14, .14), smusso=.02)
        orlo(s, 22, R=1.83); return
    for a, b in ((-1.6, -.62), (.12, 1.62)): steccato(a, -1.42, b, -1.42, 3 if a < 0 else 4)
    steccato(-1.68, -1.35, -1.68, .9, 5); steccato(1.68, -1.35, 1.68, .9, 5)
    # aiuola di fiori, galline, balla di fieno
    for k in range(7): fiore(-1.4 + k * .16, -.78 + (k % 2) * .1, ('#ffffff', '#ffe14a', '#f28ab0')[k % 3], .065, .05)
    for x, y, r, c in ((.62, -.42, .4, '#ffffff'), (1.25, -.62, 2.5, '#c9713a')):
        def g(): palla(mat(c, .8), (0, 0, .2), .18, sc=(1.25, .85, .95), sub=2); palla(mat(c, .8), (.2, 0, .38), .1, sub=2); palla(mat('#e2302a', .6), (.2, 0, .48), .05, sc=(1.4, .5, 1), sub=1); cil(mat('#f0a42a', .6), (.32, 0, .37), .035, .1, 6, r2=0, rot=(0, 1.57, 0), smusso=0); palla(mat(c, .8), (-.22, 0, .32), .1, sc=(.7, .6, 1.4), sub=2, rot=(0, -.5, 0))
        gruppo(g, (x, y, .05), r, .95)
    bandiera(.02, -1.3, 1.75, COL[i], i); orlo(s, 24, R=1.83)
def bandiera(x, y, h, col, i):
    X, Y, _ = T(x, y); cil(mat('#f3ead2', .6), (X, Y, h / 2), .045, h, 8, smusso=0); palla(mat('#f2c14a', .3, .6), (X, Y, h), .085, sub=2); bm = bmesh.new(); G = []
    for a in range(9):
        t = a / 8; z = .05 * math.sin(t * 6) ; k = .34 * (1 - t * .55); G.append((bm.verts.new((X + .04 + t * .85, Y - .08 + z, h - .12 - .05 * t)), bm.verts.new((X + .04 + t * .85, Y - .08 + z, h - .12 - 2 * k - .05 * t + (.0)))))
    for a in range(8): bm.faces.new((G[a][0], G[a + 1][0], G[a + 1][1], G[a][1]))
    o = _nuovo('bandiera', bm, mat(col, .7), liscio=True); o.modifiers.new('s', 'SOLIDIFY').thickness = .03
