# Cinghiale, corvo e trattore: fermi sulla loro tessera e in movimento (guardano a destra, rot = giro verso l'alto).
from comune import *
from base import _nuovo

def P(m, c, r, sc=(1, 1, 1), rot=(0, 0, 0), sub=3, **k): return palla(mat(*m) if isinstance(m, tuple) else mat(m, .85), c, r, sc=sc, sub=sub, rot=rot, **k)

def cinghiale(x, y, s, rot=0.0, f=None, z=0, giu=0):
    """f = momento del galoppo (0..1) o None da fermo; giu = muso a terra"""
    def corpo():
        pelo, scuro, chiaro = ('#6d4227', .95, 0, None, 0, .22, 7), ('#46291b', .95, 0, None, 0, .25, 9), ('#96694a', .95, 0, None, 0, .2, 7)
        salto = 0 if f is None else .14 * abs(math.sin(f * 2 * math.pi)); b = 0 if f is None else .12 * math.cos(f * 2 * math.pi)
        def tutto():
            P(pelo, (-.42, 0, .9), .52, (1.15, .82, .95)); P(pelo, (.2, 0, 1.0), .6, (1.05, .82, 1)); P(chiaro, (-.1, 0, .72), .5, (1.35, .75, .7))
            P(pelo, (.78, 0, .9 - giu * .25), .43, (1.1, .82, .95)); P(chiaro, (1.12, 0, .74 - giu * .4), .25, (1.35, .85, .82), rot=(0, .3, 0)); P('#d99a86', (1.42, 0, .68 - giu * .45), .16, (.45, 1, .95))
            for d in (-.055, .055): P('#5a2a24', (1.49, d, .69 - giu * .45), .035, sub=2)
            for d in (-1, 1):
                P(('#fffdf5', .25), (.98, d * .27, 1.03 - giu * .3), .082, sub=2); P(('#120c08', .2), (1.045, d * .3, 1.03 - giu * .3), .052, sub=2); P(scuro, (.95, d * .27, 1.15 - giu * .3), .1, (1.3, .8, .4), rot=(d * .3, .35, 0), sub=2)
                cil(mat('#fff5dc', .3), (1.2, d * .24, .76 - giu * .4), .065, .34, 8, r2=.012, rot=(-d * .5, .15, 0), smusso=0, liscio=True)
                cil(mat('#5b3724', .9), (.62, d * .3, 1.36 - giu * .1), .15, .36, 8, r2=.02, rot=(-d * .5, -.25, 0), smusso=.01)
            for i in range(12):
                t = i / 11; q = (.72 - t * 1.6, 0, 1.36 + .24 * math.sin(math.pi * (.95 - t * .82)) - .08); cil(mat('#2c1a12', .95), q, .13, .36, 6, r2=.01, rot=(0, -.75, 0), smusso=0)
            tubo([(-1.0, 0, 1.0), (-1.18, .05, 1.1), (-1.22, .1, .95), (-1.14, .1, .86)], [.05, .04, .035, .05], mat('#46291b', .9), 6)
        c = gruppo(tutto); c.location = (0, 0, salto); c.rotation_euler = (0, b, 0)
        for i, (lx, ly) in enumerate(((.48, -.24), (.4, .24), (-.5, -.24), (-.58, .24))):
            a = 0 if f is None else .85 * math.sin(f * 2 * math.pi + (0 if lx > 0 else 2.4) + (.45 if i % 2 else 0)); L = .56
            def zampa(): cil(mat('#5a3826', .95), (0, 0, -L / 2), .15, L, 10, r2=.1, smusso=0, liscio=True); cil(mat('#241510', .7), (.02, 0, -L), .115, .14, 10, smusso=.02)
            g = gruppo(zampa); g.location = (lx, ly, .62 + salto); g.rotation_euler = (0, -a, 0)
    return gruppo(corpo, (x, y, z), rot, s)

def ala(lato, a, nero):
    """ala aperta; a = angolo in alto"""
    def f():
        for i in range(7):
            t = i / 6; L = .95 - .42 * abs(t - .35); x = -.38 + t * .62; bm = bmesh.new(); pts = [(x - .07, 0), (x + .09, 0), (x + .02 - (1 - t) * .28, L * .8), (x - .06 - (1 - t) * .34, L)]
            vs = [bm.verts.new((p, lato * q, .01 * i)) for p, q in pts]; bm.faces.new(vs); o = _nuovo('penna', bm, nero); o.modifiers.new('sp', 'SOLIDIFY').thickness = .035
        palla(nero, (-.05, lato * .16, .02), .3, sc=(1.1, 1, .25), sub=2)
    g = gruppo(f); g.location = (.02, lato * .12, .16); g.rotation_euler = (lato * a, 0, 0); return g
def corvo(x, y, s, rot=0.0, f=None, z=0):
    """f = angolo delle ali in volo, None = posato"""
    def corpo():
        nero, blu = mat('#2b2a38', .45, .1), mat('#454668', .4, .15)
        def tutto():
            palla(nero, (0, 0, 0), .4, sc=(1.35, .82, .85)); palla(nero, (.42, 0, .3), .28, sc=(1.08, .92, .96)); palla(nero, (.24, 0, .16), .3)
            cil(mat('#f0a42a', .4), (.8, 0, .27), .12, .42, 8, r2=.015, rot=(0, math.pi / 2 + .12, 0), smusso=0, liscio=True, sc=(1, .75, 1))
            for d in (-1, 1): palla(mat('#fff8e0', .3), (.56, d * .17, .38), .085, sub=2); palla(mat('#100c14', .2), (.605, d * .2, .385), .05, sub=2)
            for i in range(5): cubo(nero, (-.78, (i - 2) * .075, -.04 - abs(i - 2) * .01), (.62, .13, .035), rot=(0, .12, (i - 2) * -.12), smusso=.01)
            if f is None:
                for d in (-1, 1):
                    palla(blu, (-.1, d * .29, .05), .33, sc=(1.4, .32, .72), sub=3, rot=(0, .2, 0))
                    for i in range(4): cubo(nero, (-.42 - i * .07, d * (.33 - i * .02), .06 - i * .06), (.62, .04, .1), rot=(0, .28, d * .06), smusso=.02)
        g = gruppo(tutto); g.rotation_euler = (0, -.35 if f is None else -.05, 0)
        if f is None:
            for d in (-.13, .13): cil(mat('#d98f2a', .7), (.02, d, -.44), .035, .34, 6, smusso=0); [tubo([(.02, d, -.6), (.02 + .2 * math.cos(a), d + .2 * math.sin(a), -.6)], [.035, .02], mat('#d98f2a', .7), 5) for a in (-.5, 0, .5, 3.1)]
        else:
            for d in (-1, 1): ala(d, f, nero)
    r = gruppo(corpo, (x, y, z), rot, s); return r

def trattore(x, y, s, rot=0.0, z=0, omino=True):
    rosso, scuro, gomma, giallo = mat('#dc3b28', .35), mat('#a3251a', .45), mat('#26242a', .9), mat('#f6c437', .45)
    def ruota(cx, cy, r, l):
        q = (math.pi / 2, 0, 0); cil(gomma, (cx, cy, r), r, l, 28, rot=q, smusso=.05); cil(giallo, (cx, cy, r), r * .58, l + .04, 20, rot=q, smusso=.03); cil(mat('#c98f1c', .5), (cx, cy, r), r * .22, l + .12, 12, rot=q, smusso=.02)
        for i in range(16):
            a = i * math.pi / 8; cubo(gomma, (cx + math.cos(a) * r, cy, r + math.sin(a) * r), (.1, l * 1.03, .12), rot=(0, -a, 0), smusso=.015)
        for i in range(6): a = i * math.pi / 3; cil(mat('#8a5a10', .6), (cx + math.cos(a) * r * .42, cy, r + math.sin(a) * r * .42), .045 * r / .5, l + .07, 8, rot=q, smusso=0)
    def f():
        cubo(rosso, (.62, 0, .86), (1.35, .68, .56), smusso=.12); cubo(scuro, (.6, 0, 1.17), (1.1, .5, .1), smusso=.04); cubo(mat('#2f2c30', .6), (.1, 0, .6), (2.1, .5, .24), smusso=.04)
        cubo(mat('#f3ead2', .5), (1.3, 0, .84), (.05, .5, .4), smusso=.02); [cubo(mat('#55504a', .6), (1.33, 0, .7 + i * .09), (.03, .44, .025), smusso=0) for i in range(4)]
        for d in (-1, 1): palla(mat('#fff3b8', .2, emit='#ffe88a', forza=.6), (1.3, d * .24, 1.06), .095, sc=(.6, 1, 1), sub=2); [cubo(scuro, (.45 + i * .2, d * .345, .9), (.09, .02, .26), smusso=.01) for i in range(4)]
        cubo(rosso, (-.62, 0, .82), (.85, .92, .4), smusso=.08); cubo(mat('#3a3330', .8), (-.78, 0, 1.1), (.42, .56, .14), smusso=.05); cubo(mat('#3a3330', .8), (-1.0, 0, 1.36), (.12, .56, .46), smusso=.05)
        for d in (-1, 1):
            for i in range(9):
                a = .15 + i * .32; cubo(rosso, (-.62 + math.cos(a) * .72, d * .62, .62 + math.sin(a) * .72), (.27, .34, .06), rot=(0, math.pi / 2 - a, 0), smusso=.02)
            for px in (-1.05, -.12): cil(mat('#3a3330', .6), (px, d * .4, 1.62), .035, 1.05, 8, smusso=0)
        cubo(rosso, (-.6, 0, 2.16), (1.25, 1.08, .11), smusso=.05); cubo(scuro, (-.6, 0, 2.24), (.85, .7, .07), smusso=.03)
        cil(mat('#4a4648', .35, .6), (.92, .2, 1.5), .06, .68, 10, smusso=.01); cil(mat('#2b292c', .5, .5), (.92, .2, 1.86), .08, .12, 10, smusso=.02)
        toro(mat('#26242a', .6), (-.12, 0, 1.36), .19, .03, rot=(0, -.9, 0)); cil(mat('#3a3330', .6), (0, 0, 1.24), .025, .32, 6, rot=(0, -.6, 0), smusso=0)
        if omino:
            palla(mat('#3e6fb0', .85), (-.68, 0, 1.38), .25, sc=(.85, 1, 1.15), sub=3); palla(mat('#f0be94', .7), (-.64, 0, 1.76), .17, sub=3); cil(mat('#e9c869', .9), (-.64, 0, 1.87), .3, .035, 20, smusso=.01); cil(mat('#e9c869', .9), (-.64, 0, 1.95), .16, .16, 16, r2=.13, smusso=.03)
            for d in (-1, 1): tubo([(-.6, d * .22, 1.48), (-.34, d * .24, 1.34), (-.14, d * .14, 1.38)], [.07, .06, .05], mat('#d9d3c4', .8), 7)
        for d in (-1, 1): ruota(-.62, d * .66, .64, .3); ruota(.98, d * .44, .36, .2)
    return gruppo(f, (x, y, z), rot, s)

def t_cinghiale():
    B = [(-1.1, 1.0, .5, .2), (1.2, -1.1, .55, .22), (-1.2, -.95, .5, .2)]; zolla('#c39a66', 21, .1, 0, R=1.86, buche=B); macchia_fango()
    for i in range(24): sasso(rnd.uniform(-1.6, 1.6), rnd.uniform(-1.6, 1.6), rnd.uniform(.04, .1), rnd.choice(('#9a7448', '#d8b684')), .08)
    fronda(1.25, 1.25, .3, .42, '#4d8f3a'); fronda(.75, 1.5, .25, .34, '#62a845'); fronda(-1.45, .35, .2, .27, '#5a9c40')
    cinghiale(-.2, .1, 1.34, -.38, z=.08); orlo(21, 26)
def macchia_fango():
    P_ = []
    for i in range(36): a = i * math.pi / 18; k = 1 + noise.noise(Vector((math.cos(a) * 1.4, math.sin(a) * 1.4, 4))) * .4; P_.append((.2 + math.cos(a) * 1.15 * k, (-.7 + math.sin(a) * .55 * k) * SY))
    poligono(mat('#7a5534', .3), P_, .03, (0, 0, .1), smusso=0)
def t_corvo():
    zolla('#c9b463', 27, .08, 0, R=1.84, grana=.18)
    for i in range(60): ciuffo(rnd.uniform(-1.65, 1.65), rnd.uniform(-1.65, 1.65), rnd.uniform(.12, .2), rnd.choice(('#d9c46a', '#b79c48', '#e6d684', '#a7a04c')), .05)
    l = mat('#8a5d38', .95, grana=.25, scala=9)
    for x, h in ((-1.35, 1.25), (1.3, 1.1)): cil(l, T(x, -.35, h / 2), .16, h, 9, r2=.13, smusso=.02)
    cubo(l, T(0, -.35, .95), (3.1, .16, .24), rot=(0, .035, 0), smusso=.03); cubo(l, T(0, -.35, .5), (3.0, .14, .2), rot=(0, -.04, 0), smusso=.03)
    corvo(-.12, -.35, 1.5, -.35, z=1.92); corvo(1.05, -1.25, .72, -2.75, z=.5); orlo(27, 26, s=.22)
def t_trattore():
    zolla('#86552f', 24, .2, 4, .12); trattore(-.08, -.05, 1.3, -.42, .16); orlo(24, 28)
def corsa(f): cinghiale(-.12, 0, 1.0, -.12, f)
def volo(a): corvo(0, 0, 1.15, -.15, a, z=1.0)
def marcia(d): trattore(0, 0, 1.12, {'r': -.12, 'u': math.pi / 2 - .12, 'd': -math.pi / 2 + .12}[d])
