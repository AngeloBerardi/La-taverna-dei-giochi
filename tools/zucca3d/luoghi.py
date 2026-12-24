# I luoghi del mondo di Teste Matte: teatro del mimo, studio del pittore, banco delle parole, palco del canto, biblioteca; porta del via e castello del traguardo; verde.
# Ogni luogo sta in un riquadro largo 2,4, profondo 0,9 dietro il punto dato, alto 1,6. I colori sono quelli delle prove.
from comune import *

def omino(col, faccia='#ffd9b8', k=1, su=True, loc=(0, 0, 0)):
    with qui(loc, k):
        tornito([(.13, 0), (.17, .08), (.15, .26), (.09, .38)], col); palla(.15, faccia, (0, 0, .5))
        for s in (-1, 1): palla(.024, NERO, (s * .055, -.137, .53)); palla(.06, faccia, (s * .25, -.06, .52 if su else .2))
        filo([(-.05, -.147, .465), (0, -.158, .445), (.05, -.147, .465)], .011, NERO)
def tenda(x0, x1, h, col, loc, pieghe=4, apri=.0):
    bm = bmesh.new(); N, M = 40, 10; V = [[bm.verts.new((x0 + (x1 - x0) * (i / N) * (1 - apri * math.sin(math.pi * min(1, j / M * 1.2)) * .5), .05 * math.sin(i / N * pieghe * 2 * math.pi), h * j / M)) for i in range(N + 1)] for j in range(M + 1)]
    for j in range(M):
        for i in range(N): bm.faces.new((V[j][i], V[j][i + 1], V[j + 1][i + 1], V[j + 1][i]))
    o = ogg(bm, mat(col, .55, .1), loc); o.modifiers.new('s', 'SOLIDIFY').thickness = .03
def tettoia(w, p, col, loc, strisce=8, giu=.24):     # tenda a strisce con l'orlo a festoni
    with qui(loc):
        for i in range(strisce):
            c = col if i % 2 == 0 else BIANCO; x = (i - strisce / 2 + .5) * w / strisce
            cubo((w / strisce * .985, p, .05), c, (x, 0, 0), (math.degrees(math.atan2(giu, p)), 0, 0), .012); cil(w / strisce * .49, .05, c, (x, -p / 2 + .03, -giu / 2 + .02), (90, 0, 0), smusso=.012)
def maschera(loc, r, triste, tinta=BIANCO):
    with qui(loc, r, (0, 0, -14 if triste else 14)):
        palla(1, tinta, (0, 0, 0), (1, .3, 1.12))
        for s in (-1, 1): palla(.17, NERO, (s * .36, -.24, .28), (1, .5, 1.25))
        z = -.42; filo([(-.46, -.23, z + (-.16 if triste else .16)), (0, -.32, z + (.2 if triste else -.2)), (.46, -.23, z + (-.16 if triste else .16))], .09, NERO)
def teatro():
    R = PROVE[0]; S = misto(R, '#3a0612', .5)
    cubo((2.4, .95, .13), misto(R, '#ffffff', .1), (0, .47, 0)); cubo((2.16, .8, .1), LEGNO, (0, .5, .12)); cubo((2.0, .1, 1.05), '#43203f', (0, .84, .2))
    for s in (-1, 1): cil(.085, 1.12, CREMA, (s * 1.04, .3, .2)); palla(.12, oro(), (s * 1.04, .3, 1.36)); tenda(s * .98, s * .44, 1.0, R, (0, .36, .21), 4, .5)
    for i in range(6): cil(.175, .07, S if i % 2 else R, (-.84 + i * .336, .3, 1.16), (90, 0, 0)); palla(.035, oro(), (-.84 + i * .336, .24, .985))
    cubo((2.26, .16, .15), oro(), (0, .33, 1.18)); lastra([(.98 * math.cos(a), .52 * math.sin(a)) for a in (math.pi * i / 24 for i in range(25))], .14, R, (0, .3, 1.31), smusso=.03)
    maschera((-.3, .22, 1.52), .2, False); maschera((.3, .22, 1.52), .2, True, '#ffe39a')
    with qui((0, .42, .22), 1.12):
        for i in range(5): cil(.165 - i * .012, .066, NERO if i % 2 else BIANCO, (0, 0, i * .062), smusso=.02)
        palla(.15, BIANCO, (0, 0, .47)); cil(.15, .05, NERO, (.02, 0, .58), (0, 12, 0)); palla(.05, R, (0, 0, .325))
        for s in (-1, 1): palla(.026, NERO, (s * .055, -.135, .49)); palla(.065, BIANCO, (s * .25, -.1, .47)); filo([(s * .13, -.02, .28), (s * .22, -.05, .33), (s * .25, -.08, .43)], .035, NERO)
        palla(.028, R, (0, -.15, .42))
def dipinto():
    f = os.path.join(TMP, 'dipinto.png'); im = Image.new('RGB', (480, 400), '#bfe9ff'); d = ImageDraw.Draw(im)
    d.ellipse([320, 40, 430, 150], fill='#ffd23e'); d.ellipse([-120, 190, 330, 560], fill='#7fcf5a'); d.ellipse([190, 220, 640, 600], fill='#4fae5a'); d.rectangle([110, 180, 200, 270], fill='#fff1cf'); d.polygon([(95, 185), (155, 120), (215, 185)], fill='#e8453c'); d.rectangle([140, 220, 170, 270], fill='#a8693a')
    d.line([(330, 330), (380, 270), (430, 300)], fill='#fff', width=14, joint='curve'); im.save(f); return f
def matita(L, col, loc, rot, r=.1):
    with qui(loc, 1, rot): cil(r, L, col, n=6, smusso=.012); cil(r, .26, '#f3d2a0', (0, 0, L), r2=.03, smusso=.004); cil(.034, .08, col, (0, 0, L + .22), r2=.004, smusso=0); cil(r * 1.02, .1, '#c9ccd4', (0, 0, -.06)); cil(r * .95, .12, '#ff8fa3', (0, 0, -.17))
def studio():
    B = PROVE[1]; cil(1.18, .12, misto(B, '#ffffff', .2), (0, .5, 0), smusso=.04).scale = (1, .42, 1)
    for x, y, r in ((-.42, .42, (0, 7, 0)), (.42, .42, (0, -7, 0)), (0, .85, (-14, 0, 0))): cil(.04, 1.5, LEGNO, (x, y, .1), r)
    cubo((1.06, .1, .06), LEGNO, (-.0, .36, .47)); cubo((1.16, .07, .92), LEGNO, (0, .46, .54), (-8, 0, 0)); quadro(1.04, .8, dipinto(), (0, .413, .6), (-8, 0, 0))
    tornito([(.2, 0), (.24, .1), (.25, .36), (.27, .4), (.23, .4), (.22, .3)], B, (.94, .42, .1)); [matita(.66, c, (.94 + a, .42, .28), (0, r, 0), .062) for c, a, r in (('#e8453c', -.08, -10), ('#f2b81c', .02, 3), ('#3aa05a', .11, 16))]
    with qui((-.88, .2, .3), 1, (62, 0, -18)):
        cil(.4, .06, '#d9a066', smusso=.02).scale = (1, .78, 1)
        for i, c in enumerate(('#e8453c', '#f2b81c', '#3aa05a', '#9a5fd0', '#ffffff')): a = 1.0 + i * .82; palla(.082, c, (.27 * math.cos(a), .2 * math.sin(a), .07), (1, 1, .5))
    for x, c in ((.38, '#ff5a8a'), (.62, '#ffd23e')): cil(.105, .17, '#e9edf2', (x, .1, .1)); cil(.092, .02, c, (x, .1, .262), smusso=.005)
def cubetto(t, col, loc, rz=0, k=.36):
    with qui(loc, k, (0, 0, rz)): cubo((1, 1, 1), BIANCO, smusso=.12); cubo((.8, .05, .8), col, (0, -.49, .1), smusso=.02); testo(t, .56, BIANCO, (0, -.53, .5), s=.02)
def fumetto(t, w, h, col, loc, rot=(0, 0, 0)):
    with qui(loc, 1, rot): cubo((w, .12, h), BIANCO, (0, 0, 0), smusso=.055); lastra([(-.05, .06), (-.3, .06), (-.34, -.2)], .1, BIANCO, (0, -.05, 0), smusso=.02); testo(t, h * .62, col, (0, -.075, h * .5), s=.02)
def banco():
    V = PROVE[2]; S = misto(V, '#0d2a16', .45)
    cubo((2.3, .92, .11), misto(V, '#ffffff', .25), (0, .47, 0)); cubo((1.8, .42, .46), V, (0, .5, .1)); cubo((1.92, .5, .07), CREMA, (0, .5, .56)); [cubo((.2, .03, .34), misto(V, '#ffffff', .75), (-.7 + i * .35, .28, .15), smusso=.01) for i in range(5)]
    for s in (-1, 1): cil(.045, 1.02, CREMA, (s * .86, .4, .1)); cil(.045, 1.1, CREMA, (s * .86, .8, .1))
    tettoia(2.1, .66, V, (0, .52, 1.13)); fumetto('ABC', .86, .42, S, (.0, .55, 1.27))
    cubetto('A', '#e8453c', (-.92, .16, .1), 14); cubetto('R', '#2f9bd8', (.7, .13, .1), -12); cubetto('E', '#f2b81c', (1.06, .24, .1), 18, .33); cubetto('O', '#9a5fd0', (-.36, .5, .63), 8, .28); cubetto('S', '#e8782a', (.34, .48, .63), -10, .28)
def nota(loc, k, m):
    with qui(loc, k):
        for x, z in ((-.2, 0), (.22, .06)): palla(.13, m, (x, 0, z), (1.15, .75, .85), (0, -18, 0)); cil(.033, .62, m, (x + .115, 0, z + .02), smusso=.01)
        lastra([(-.118, .52), (.37, .6), (.37, .76), (-.118, .68)], .1, m, (0, -.05, 0), smusso=.03)
def cassa(loc, rz):
    with qui(loc, 1, (0, 0, rz)): cubo((.42, .32, .68), '#3b2a5c'); [(cil(r, .04, '#1d1530', (0, -.15, z), (90, 0, 0)), cil(r * .72, .05, '#cdbdf0', (0, -.16, z), (90, 0, 0)), palla(r * .32, ORO, (0, -.21, z))) for r, z in ((.15, .22), (.1, .5))]
def palco():
    P = PROVE[3]; cil(1.2, .12, misto(P, '#1a0a30', .25), (0, .5, 0), smusso=.03).scale = (1, .42, 1); cil(1.04, .13, misto(P, '#ffffff', .35), (0, .5, .11), smusso=.03).scale = (1, .42, 1)
    for i, c in enumerate((P, '#ffd23e', '#ff7ab0', '#c9b2f2')):
        r = .98 - i * .15; filo([(r * math.cos(a), 0, 1.28 * r * math.sin(a) + .02) for a in (math.pi * j / 16 for j in range(17))], .085, c, (0, .82 + i * .012, .2))
    lastra([(.5 * math.cos(a), .62 * math.sin(a)) for a in (math.pi * j / 20 for j in range(21))], .05, '#4a2b7a', (0, .84, .2))
    for j in range(9): a = math.pi * (j + .5) / 9; palla(.045, mat('#fff3b0', .3, .2, None, 0, .7), (.98 * math.cos(a), .72, .22 + 1.25 * math.sin(a)))
    nota((.02, .5, .52), 1.0, oro()); cassa((-.86, .42, .2), 14); cassa((.86, .42, .2), -14)
    cil(.12, .04, NERO, (.0, .14, .2)); cil(.022, .5, '#c9ccd4', (0, .14, .22)); tornito([(.03, 0), (.055, .16), (.06, .2)], NERO, (0, .13, .68), (-20, 0, 0)); palla(.095, '#e4e7ee', (0, .2, .94))
def libro(w, p, h, col, loc, rz=0):
    with qui(loc, 1, (0, 0, rz)): cubo((w, p, h * .2), col, smusso=.015); cubo((w * .93, p * .9, h * .62), BIANCO, (w * .015, 0, h * .19), smusso=.008); cubo((w, p, h * .2), col, (0, 0, h * .8), smusso=.015); cubo((w * .08, p, h), col, (-w * .47, 0, 0), smusso=.03)
def biblioteca():
    G = PROVE[4]; C = misto(G, '#ffffff', .72); S = misto(G, '#7a3c00', .45)
    for i in range(3): cubo((2.1 - i * .16, .92 - i * .14, .08), C, (0, .48, i * .075), smusso=.02)
    cubo((1.56, .34, .76), misto(G, '#ffffff', .15), (0, .72, .22)); lastra([(.17 * math.cos(a), .36 + .17 * math.sin(a)) for a in (math.pi * j / 12 for j in range(13))] + [(-.17, 0), (.17, 0)], .05, '#6b3a1d', (0, .52, .22))
    for i in range(4): x = -.66 + i * .44; cil(.075, .7, BIANCO, (x, .36, .25)); cubo((.21, .21, .06), BIANCO, (x, .36, .22), smusso=.015); cubo((.21, .21, .06), BIANCO, (x, .36, .93), smusso=.015)
    cubo((1.72, .62, .1), G, (0, .5, .99), smusso=.025)
    # il tetto è un libro aperto
    for s in (-1, 1):
        L = [(0, 0), (s * .3, .1), (s * .62, .08), (s * .98, -.03)]; q = lambda o: [(x, z + o) for x, z in L]
        lastra((q(.0) + q(.07)[::-1])[::s], .72, S, (0, .16, 1.13), smusso=.015); lastra((q(.07) + q(.2)[::-1])[::s], .66, BIANCO, (0, .19, 1.13), smusso=.02)
        for r in range(3): filo([(s * .16, 0, .335), (s * .4, 0, .372), (s * .74, 0, .318)], .012, misto(G, '#3a2000', .4), (0, .34 + r * .16, 1.045))
    cil(.05, .3, oro(), (0, .52, 1.2)); palla(.13, '#2f9bd8', (0, .52, 1.5)); palla(.134, '#4fb860', (0, .52, 1.5), (.8, 1, .55), (0, 30, 20))
    for i, (c, w, r) in enumerate((('#e8453c', .52, 6), ('#2f9bd8', .46, -8), ('#3aa05a', .5, 3), ('#9a5fd0', .4, 14))): libro(w, .34, .13, c, (1.02, .24, .02 + i * .13), r)
    for i, (c, r) in enumerate((('#9a5fd0', -5), ('#e8782a', 9), ('#2f9bd8', -2))): libro(.46, .32, .13, c, (-1.04, .22, .02 + i * .13), r)
LUOGHI = [teatro, studio, banco, palco, biblioteca]

def bandiera(h, col, loc, v=1):
    with qui(loc): cil(.028, h, BIANCO, smusso=.008); palla(.05, oro(), (0, 0, h)); lastra([(.02, h - .04), (v * .34, h - .16), (.02, h - .29)][::v], .03, col, (0, -.015, 0), smusso=.008)
def scacchi(nx, ny, px=40):
    f = os.path.join(TMP, f'scacchi{nx}x{ny}.png'); im = Image.new('RGB', (nx * px, ny * px), '#fffaf0'); d = ImageDraw.Draw(im)
    for i in range(nx):
        for j in range(ny):
            if (i + j) % 2: d.rectangle([i * px, j * px, i * px + px - 1, j * px + px - 1], fill='#26202c')
    im.save(f); return f
def porta():                                          # la porta del via: due pali a strisce, l'insegna, le bandierine
    for s in (-1, 1):
        for i in range(6): cil(.09, .24, '#e8453c' if i % 2 else BIANCO, (s * .56, 0, i * .235), smusso=.012)
        cil(.17, .1, CREMA, (s * .56, 0, 0)); palla(.15, oro(), (s * .56, 0, 1.52))
    cubo((1.42, .13, .5), '#2f9bd8', (0, -.02, .98), smusso=.06); cubo((1.3, .13, .38), BIANCO, (0, -.04, 1.04), smusso=.05); testo('VIA', .3, '#e8453c', (0, -.12, 1.23), s=.025)
    for i, c in enumerate(('#f2b81c', '#3aa05a', '#9a5fd0', '#e8782a', '#e8453c')): x = -.4 + i * .2; z = .93 - .07 * math.cos(x * 3.2); lastra([(x - .09, z), (x + .09, z), (x, z - .19)], .02, c, (0, -.02, 0), smusso=.004)
def castello():
    M = '#f7e3bd'; O = '#dcbf8c'
    for s, c in ((-1, '#e8453c'), (1, '#2f9bd8')):
        cil(.4, 1.12, M, (s * .86, .5, 0)); cil(.46, .16, O, (s * .86, .5, 1.04))
        for i in range(8): a = i * math.pi / 4; cubo((.15, .15, .13), O, (s * .86 + .39 * math.cos(a), .5 + .39 * math.sin(a), 1.18), (0, 0, math.degrees(a)), .02)
        tornito([(.4, 0), (.37, .04), (.2, .4), (.02, .74)], c, (s * .86, .5, 1.17)); bandiera(.44, ORO, (s * .86, .5, 1.84), s)
        cubo((.13, .06, .26), '#5a4a78', (s * .86, .1, .55), smusso=.05)
    cubo((1.3, .4, .92), M, (0, .55, 0)); [cubo((.17, .42, .14), O, (-.5 + i * .25, .55, .92), smusso=.02) for i in range(5)]
    lastra([(.33 * math.cos(a), .42 + .33 * math.sin(a)) for a in (math.pi * j / 16 for j in range(17))] + [(-.33, 0), (.33, 0)], .05, '#4a3560', (0, .32, 0)); quadro(1.08, .2, scacchi(10, 2), (0, .3, .76))
    with qui((0, .5, .96), .82):                      # la coppa
        tornito([(.24, 0), (.24, .1), (.08, .16), (.06, .3), (.2, .42), (.31, .62), (.34, .86), (.29, .86), (.24, .62)], oro())
        for s in (-1, 1): filo([(s * .3, 0, .78), (s * .54, 0, .8), (s * .5, 0, .52), (s * .24, 0, .48)], .04, oro())
        cil(.29, .02, '#c98a10', (0, 0, .74), smusso=0)
def albero(t, k=1, loc=(0, 0, 0)):
    V = ['#4fae4a', '#63bf4f', '#3f9c56', '#7cc94e']
    with qui(loc, k):
        if t == 0:
            cil(.07, .34, LEGNO, r2=.05); palla(.3, V[0], (0, 0, .56), (1, 1, .92)); palla(.2, V[1], (.2, -.1, .44)); palla(.19, V[1], (-.17, -.12, .66)); [palla(.045, '#e8453c', q) for q in ((.1, -.29, .6), (-.16, -.24, .46), (.27, -.27, .48))]
        elif t == 1: cil(.06, .22, LEGNO); [tornito([(r, 0), (r * .96, .04), (r * .5, h * .6), (.02, h)], V[2], (0, 0, z)) for r, h, z in ((.32, .42, .17), (.26, .38, .38), (.18, .34, .6))]
        elif t == 2: palla(.2, V[3], (0, 0, .12), (1.1, 1, .85)); palla(.15, V[1], (.2, .02, .09)); palla(.13, V[0], (-.18, .03, .08))
        elif t == 3: cil(.045, .16, CREMA); tornito([(.17, 0), (.18, .04), (.12, .12), (.01, .16)], '#e8453c', (0, 0, .13)); [palla(.026, BIANCO, (.11 * math.cos(a), .11 * math.sin(a), .24)) for a in (4, 5.1, 6)]
        elif t == 4: [(palla(.05, c, (x, y, .06), (1, 1, .55)), palla(.024, ORO, (x, y, .09))) for x, y, c in ((0, 0, '#ff8fb8'), (.13, .06, BIANCO), (.05, -.12, '#ff8fb8'), (-.11, .05, '#b99cf0'))]
        else: palla(.13, '#cfc6bd', (0, 0, .04), (1.2, 1, .7)); palla(.08, '#e0d8cf', (.15, -.05, .03), (1, 1, .7))
def papera(loc, k=1, rz=0):
    with qui(loc, k, (0, 0, rz)): palla(.2, '#ffd23e', (0, 0, .1), (1.25, 1, .8)); palla(.13, '#ffd23e', (-.17, 0, .32)); tornito([(.05, 0), (.045, .06), (.01, .11)], '#ff7a2e', (-.28, 0, .3), (0, -90, 0)); [palla(.02, NERO, (-.25, s * .07, .37)) for s in (-1, 1)]; palla(.07, '#ffd23e', (.23, 0, .2), (1.2, 1, .8), (0, -30, 0))
def mongolfiera(loc, k=1):
    with qui(loc, k):
        for i in range(12):
            bm = bmesh.new(); a0, a1 = 2 * math.pi * i / 12, 2 * math.pi * (i + 1) / 12; A = []
            for j in range(15):
                t = j / 14; r = .62 * math.sin(math.pi * min(1, .13 + t * .87)) ** .8 if t < 1 else .001; z = .5 + 1.24 * t
                A.append([bm.verts.new((r * 1.0 * math.cos(a0 + (a1 - a0) * u / 5) * (1 + .05 * math.sin(math.pi * u / 5)), r * math.sin(a0 + (a1 - a0) * u / 5) * (1 + .05 * math.sin(math.pi * u / 5)), z)) for u in range(6)])
            for p, q in zip(A, A[1:]):
                for u in range(5): bm.faces.new((p[u], p[u + 1], q[u + 1], q[u]))
            ogg(bm, ('#e8453c', '#fff1cf', '#f2b81c')[i % 3])
        cubo((.26, .26, .2), LEGNO, (0, 0, .1), smusso=.04); cubo((.3, .3, .05), '#7a4524', (0, 0, .28), smusso=.02); [filo([(x * .12, y * .12, .3), (x * .19, y * .19, .55)], .01, LEGNO) for x in (-1, 1) for y in (-1, 1)]
