# Le sette isole volanti delle imprese. Uso: isole.py CARTELLA [nome ...]
import sys, os, math, random
sys.path.insert(0, os.path.dirname(__file__))
from base import *
from natura import *

def bruma():
    terra_volante('#7f9d8c', '#5f8577', '#5a5560', '#565e70', seme=11)
    # due guglie di roccia scura sul fondo
    for x, y, h, s in ((-1.9, 1.0, 2.3, .62), (-1.15, 1.35, 1.5, .5), (2.1, 1.0, 1.7, .5)):
        anelli(mat('#5d6478', .9, grana=.25, scala=2), [(h, .12), (h * .62, .5), (h * .28, .78), (-.1, 1)], s, s, 9, int(x * 7) + 31, .2).location = (x, y, 0)
    # il grande corno su un basamento di pietra
    for i, (w, h) in enumerate(((1.1, .2), (.8, .2))):
        cil(mat('#8d8a95', .9, grana=.2, scala=4), (.75, .75, .1 + i * .2), w / 2 + .1, h, 10, smusso=.04)
    pts = curva((-.05, .7, .72), (.1, .6, .12), (1.45, .75, .3), (1.55, .75, 1.55), 22)
    rr = [.045 + (i / 22) ** 1.5 * .42 for i in range(23)]
    tubo(pts, rr, mat('#e9dcc0', .45, grana=.12, scala=3), 18)
    for i in (6, 13, 21):
        d = Vector(pts[min(22, i + 1)]) - Vector(pts[i - 1])
        q = d.to_track_quat('Z', 'Y').to_euler()
        toro(mat('#d9a53a', .3, .8), pts[i], rr[i] * 1.02, .045, rot=q)
    palla(mat('#20161c', .9), (pts[22][0] + .0, pts[22][1], pts[22][2] + .01), rr[22] * .82, sc=(1, 1, .18), sub=2)
    pino(-2.6, -.1, 0, .9, '#2c5a55', '#3a6e66'); pino(-2.2, .5, 0, 1.25, '#2c5a55', '#3a6e66'); pino(2.7, .1, 0, 1.0, '#2c5a55', '#3a6e66')
    bandiera(2.15, -.35, 1.35, '#8a5fd0')
    sassi([(-2.3, -.9, .3), (-1.9, -1.15, .17), (2.0, -1.1, .24), (1.7, .2, .2), (-.6, 1.5, .28)], '#7d8090')
    fiori([(-1.3, -.3), (-1.55, -.5), (1.25, -.7), (-.4, .9)], ['#cfc2ff', '#e8f0ff'], 5)
    nebbia(-2.7, .1, .2, .55, .18, 2); nebbia(2.6, -.3, .15, .5, .16, 6); nebbia(.2, -1.9, -1.5, 1.0, .22, 9)

def sole_():
    terra_volante('#f0d38a', '#e2b866', '#c98a4a', '#b96f45', seme=23)
    # prato a chiazze sul retro
    for i, (x, y, s) in enumerate(((-1.7, .8, .8), (1.75, .9, .75), (-.1, 1.35, .65))):
        poligono(mat('#86b948', .9, grana=.15, scala=3), disco_irregolare(s * 1.25, s * .75, 18, i + 50, .14), .04, (x, y, .03 + i * .004), smusso=.015)
    # il faro
    bx, by = 1.55, .85
    cil(mat('#9a8f86', .9, grana=.2, scala=4), (bx, by, .16), .7, .32, 12, smusso=.04)
    r, h = .46, .38
    for k in range(6):
        cil(mat('#f6efe2' if k % 2 == 0 else '#d8452f', .6), (bx, by, .5 + h * k), r - .035 * k, h, 24, r2=r - .035 * (k + 1), smusso=.012)
    top = .5 + h * 5.5
    cil(mat('#46342a', .7), (bx, by, top + .04), .38, .08, 20)
    cil(mat('#ffe9a0', .3, emit='#ffd45e', forza=3.5), (bx, by, top + .27), .2, .38, 14, smusso=0)
    for i in range(8):
        a = i * math.pi / 4
        cil(mat('#46342a', .7), (bx + math.cos(a) * .25, by + math.sin(a) * .25, top + .27), .022, .4, 6, smusso=0)
    cil(mat('#d8452f', .55), (bx, by, top + .66), .36, .4, 20, r2=0, smusso=.02)
    palla(mat('#e8b84a', .3, .7), (bx, by, top + .9), .075, sub=2)
    cubo(mat('#5a3a24', .8), (bx, by - .45, .52), (.2, .08, .36), smusso=.04)
    palma(-2.0, .55, 2.0, -.55, 3); palma(-1.35, 1.1, 1.45, .35, 5); palma(2.75, -.05, 1.15, .42, 8)
    # pozza turchese con la cascata che scende dall'orlo
    anelli(mat('#3fc6d8', .08, .1), [(.09, 1), (.03, 1.04)], .72, .45, 22, 77, .08, punta=False, zj=0).location = (-1.65, -.95, 0)
    anelli(mat('#d9b878', .9), [(.07, 1.14), (.02, 1.18)], .72, .45, 22, 77, .08, punta=False, zj=0).location = (-1.65, -.95, 0)
    for k in range(11):
        t = k / 10
        cubo(mat('#aeeaf5' if k % 3 == 0 else '#63cfe6', .15, emit='#63cfe6', forza=.25), (-2.0 - .12 * t, -1.95 - .25 * math.sqrt(t), -.05 - 1.7 * t), (.34 - .12 * t, .08, .21), smusso=.03)
    nebbia(-2.15, -2.2, -1.95, .28, .5, 3)
    # conchiglie e stella marina sulla sabbia
    for x, y, c in ((1.0, -1.25, '#ef7a5c'), (2.05, -.85, '#f6c9b0'), (-.6, -1.55, '#f6c9b0')):
        for i in range(7):
            a = math.radians(30 + i * 20)
            tubo([(x, y, .03), (x + math.cos(a) * .2, y + math.sin(a) * .2, .07)], [.02, .055], mat(c, .5), 8)
    poligono(mat('#f08a2e', .6), [((.22 if i % 2 == 0 else .09) * math.cos(i * math.pi / 5), (.22 if i % 2 == 0 else .09) * math.sin(i * math.pi / 5)) for i in range(10)], .07, (.35, -1.6, .02), smusso=.03)
    bandiera(.55, 1.5, 1.2, '#f0a020')
    sassi([(2.35, .5, .26), (2.55, -.55, .17), (-.9, 1.55, .2)], '#b99a72')
    cespuglio(.3, 1.45, 0, .24, seme=2); cespuglio(-2.5, -.15, 0, .26, seme=4)

def giganti():
    terra_volante('#8cc152', '#6fa63e', '#8a6038', '#8a7a66', seme=37)
    # il gigante che dorme: testa di pietra coricata, mezza nel prato
    pietra = mat('#a9a498', .92, grana=.22, scala=2.2)
    scura = mat('#6d685f', .95)
    cx, cy = .55, .75
    palla(pietra, (cx, cy, .72), 1.02, sc=(1.08, .9, 1.0), sub=4, rumore=.06, seme=3)
    palla(pietra, (cx, cy - .5, .34), .66, sc=(1.25, .9, .55), sub=3, rumore=.08, seme=4)            # mento e barba
    tubo(curva((cx, cy - .86, .98), (cx, cy - 1.05, .86), (cx, cy - 1.14, .66), (cx, cy - .98, .52), 8), [.1, .12, .14, .16, .18, .19, .19, .17, .12], pietra, 12)   # naso
    for s in (-1, 1):
        tubo(curva((cx + s * .62, cy - .7, 1.2), (cx + s * .45, cy - .9, 1.34), (cx + s * .28, cy - .94, 1.34), (cx + s * .12, cy - .9, 1.22), 8), [.07] * 3 + [.11] * 3 + [.08] * 3, pietra, 10)
        tubo(curva((cx + s * .56, cy - .83, .95), (cx + s * .45, cy - .93, .86), (cx + s * .3, cy - .96, .86), (cx + s * .19, cy - .93, .95), 8), [.035] * 9, scura, 8)   # occhi chiusi
        palla(pietra, (cx + s * 1.08, cy, .72), .24, sc=(.55, .8, 1.2), sub=2)
    tubo(curva((cx - .32, cy - 1.02, .4), (cx - .1, cy - 1.12, .34), (cx + .1, cy - 1.12, .34), (cx + .32, cy - 1.02, .4), 8), [.04] * 9, scura, 8)
    # muschio e un alberello in testa
    for i, (dx, dy, dz, s) in enumerate(((0, .1, 1.0, .55), (-.55, .15, .78, .38), (.6, .2, .74, .34), (.2, -.25, .97, .3))):
        palla(mat('#6fae3c', .95, grana=.2, scala=5), (cx + dx, cy + dy, .72 + dz), s, sc=(1, .9, .42), sub=3, rumore=.25, seme=i)
    tondo(cx - .15, cy + .05, 1.82, .75, seme=9)
    for k, (zx, zz, s) in enumerate(((1.55, 1.75, .26), (1.85, 2.15, .34), (2.2, 2.6, .42))):
        testo('Z', mat('#fdf6e0', .5, emit='#fdf6e0', forza=.9), (zx, .3, zz), s * 1.7, .05, rot=(math.pi / 2, 0, 0), smusso=.02)
    # pietre ritte
    for i, (x, y, h) in enumerate(((-2.45, .2, 1.15), (-1.85, 1.1, 1.45), (-1.05, 1.5, 1.0), (2.55, .35, .9))):
        cubo(mat('#9c978c', .95, grana=.25, scala=3), (x, y, h / 2 - .05), (.38, .26, h), rot=(0, random.Random(i).uniform(-.12, .12), random.Random(i + 9).uniform(-.5, .5)), smusso=.1)
    toro(mat('#ffd75e', .4, .3, emit='#ffd75e', forza=1.5), (-1.85, .96, 1.0), .11, .022, rot=(math.pi / 2, 0, 0))
    sassi([(-1.7, -.9, .36), (-1.3, -1.2, .2), (2.1, -.85, .3), (2.5, -.55, .16), (-.3, -1.5, .14)])
    pino(2.3, 1.15, 0, 1.15); cespuglio(-2.65, -.55, 0, .28, seme=7); cespuglio(1.75, .05, 0, .3, seme=8)
    fiori([(-1.0, -.6), (-1.2, -.8), (1.5, -1.2), (1.3, -1.0), (-2.1, -.4), (.4, -1.35)], ['#ffffff', '#ffd34d', '#ff8fa0'], 12)

def satiri():
    terra_volante('#6fb14a', '#549334', '#7a5030', '#7d6a58', seme=41)
    for x, y, h, s in ((-2.5, .5, 1.7, 2), (-1.75, 1.2, 2.1, 5), (-.75, 1.55, 1.6, 8), (2.45, .7, 1.85, 11), (1.65, 1.35, 1.45, 13), (-2.75, -.35, 1.05, 17)):
        tondo(x, y, 0, h, '#3f8a38' if s % 2 else '#4f9a3f', '#74b54c' if s % 3 else '#8cc04e', s)
    # la tenda a spicchi del banco del satiro
    tx, ty = .55, .95
    for i in range(12):
        a0, a1 = 2 * math.pi * i / 12, 2 * math.pi * (i + 1) / 12
        m = mat('#e2503a' if i % 2 else '#f7ecd4', .75)
        v = [(tx + math.cos(a0) * .85, ty + math.sin(a0) * .85, .72), (tx + math.cos(a1) * .85, ty + math.sin(a1) * .85, .72), (tx, ty, 1.66)]
        bm = bmesh.new(); bm.faces.new([bm.verts.new(p) for p in v])
        from base import _nuovo
        _nuovo('telo', bm, m)
        palla(m, (tx + math.cos((a0 + a1) / 2) * .83, ty + math.sin((a0 + a1) / 2) * .83, .72), .12, sc=(1, 1, .7), sub=2)
        if i % 3 == 0:
            cil(mat('#6a4a2c', .9), (tx + math.cos(a0) * .74, ty + math.sin(a0) * .74, .36), .04, .74, 8, smusso=0)
    palla(mat('#e8b84a', .3, .7), (tx, ty, 1.72), .09, sub=2)
    cubo(mat('#8a5a30', .85, grana=.2, scala=6), (tx, ty - .55, .22), (.95, .3, .42), smusso=.04)
    for i, c in enumerate(('#b8324a', '#7b3fb0', '#f0a024', '#5f9e3a', '#d8452f')):
        palla(mat(c, .35), (tx - .36 + i * .18, ty - .55, .52), .085, sub=2)
    for x, y, s in ((-1.7, -.75, .42), (-1.35, -1.05, .27), (-2.05, -1.0, .2), (1.95, -.9, .34), (2.3, -.65, .22)):
        fungo(x, y, s)
    # fontana di pietra
    cil(mat('#b8b2a4', .9, grana=.18, scala=4), (-.85, .25, .16), .46, .32, 18, smusso=.05)
    cil(mat('#57c4dc', .08), (-.85, .25, .335), .36, .02, 18, smusso=0)
    cil(mat('#b8b2a4', .9), (-.85, .25, .5), .08, .42, 10, smusso=.02); cil(mat('#b8b2a4', .9), (-.85, .25, .74), .2, .08, 14, smusso=.02)
    palla(mat('#bfeef8', .1, emit='#8fe0f0', forza=.8), (-.85, .25, .86), .08, sub=2)
    for i in range(6):
        a = i * math.pi / 3
        tubo(curva((-.85, .25, .84), (-.85 + math.cos(a) * .15, .25 + math.sin(a) * .15, 1.0), (-.85 + math.cos(a) * .3, .25 + math.sin(a) * .3, .7), (-.85 + math.cos(a) * .32, .25 + math.sin(a) * .32, .36), 8), [.02] * 9, mat('#9fe4f4', .1, emit='#9fe4f4', forza=.6), 6)
    bandiera(1.65, -.2, 1.25, '#5fae4a')
    cespuglio(2.75, -.15, 0, .3, '#4f8c3a', 3); cespuglio(.0, 1.75, 0, .32, seme=5)
    fiori([(-.5, -1.3), (-.3, -1.5), (1.3, -1.35), (1.1, -1.5), (.9, -1.2), (-2.4, -.7)], ['#ff8fa0', '#ffffff', '#c9a0ff'], 21)

def ciclopi():
    terra_volante('#b07a54', '#96603f', '#6e3f30', '#6e4650', seme=53)
    roccia = mat('#8a5c50', .95, grana=.28, scala=1.8)
    scura = mat('#6d4448', .95, grana=.25, scala=2.2)
    cx, cy = .15, 1.15
    # il monte con la bocca della grotta accesa
    for dx, dy, dz, s, m, k in ((-1.0, .15, .55, .85, scura, 1), (1.05, .15, .5, .8, scura, 2), (0, .4, 1.15, 1.0, roccia, 3), (-.6, .45, 1.45, .6, roccia, 4), (.7, .45, 1.35, .62, roccia, 5), (1.7, .1, .28, .5, roccia, 6), (-1.75, .05, .25, .48, roccia, 7)):
        palla(m, (cx + dx, cy + dy, dz), s, sc=(1, .85, 1.05), sub=2, rumore=.3, seme=k, liscio=False)
    arco = [(-.62, 0), (.62, 0)] + [(math.cos(math.pi * i / 10) * .62, .62 + math.sin(math.pi * i / 10) * .55) for i in range(11)]
    poligono(mat('#1a0b0c', 1), arco, .1, (cx, cy - .5, 0), rot=(math.pi / 2, 0, 0), smusso=0)
    poligono(mat('#ff6a1e', .8, emit='#ff6a1e', forza=2.6), [(x * .62, y * .55) for x, y in arco], .04, (cx, cy - .61, 0), rot=(math.pi / 2, 0, 0), smusso=0)
    for i, (dx, z, s) in enumerate(((-.75, .3, .32), (-.72, .8, .3), (-.45, 1.18, .3), (0, 1.33, .34), (.45, 1.18, .3), (.72, .8, .3), (.75, .3, .32))):
        palla(mat('#a57866', .95, grana=.25, scala=3), (cx + dx, cy - .55, z), s, sub=1, rumore=.3, seme=i + 40, liscio=False)
    fiamma(cx - .15, cy - .72, .05, .42, 2); fiamma(cx + .18, cy - .7, .05, .3, 5)
    l = bpy.data.lights.new('b', 'POINT'); l.energy = 60; l.color = (1, .45, .15); l.shadow_soft_size = .3
    o = bpy.data.objects.new('b', l); bpy.context.scene.collection.objects.link(o); o.location = (cx, cy - 1.1, .6)
    # incudine sul ceppo e martello
    ferro = mat('#4a4f5c', .32, .85)
    cil(mat('#7a5230', .9, grana=.2, scala=8), (-1.75, -.55, .19), .3, .38, 12, smusso=.03)
    cubo(ferro, (-1.75, -.55, .46), (.34, .26, .16), smusso=.03); cubo(ferro, (-1.75, -.55, .59), (.2, .18, .12), smusso=.02)
    cubo(ferro, (-1.73, -.55, .72), (.62, .3, .17), smusso=.035)
    cil(ferro, (-2.19, -.55, .73), .08, .3, 12, r2=0, rot=(0, -math.pi / 2, 0), smusso=0)
    cil(mat('#8a5a30', .8), (-1.35, -.8, .3), .045, .7, 8, rot=(0, -.6, 0), smusso=0)
    cubo(ferro, (-1.55, -.8, .58), (.22, .22, .36), rot=(0, -.6, 0), smusso=.04)
    # forziere aperto pieno d'oro
    legno = mat('#8a4f28', .8, grana=.18, scala=7); oro = mat('#f2b52c', .25, .9)
    cubo(legno, (1.8, -.45, .24), (.82, .52, .46), smusso=.05)
    for x in (1.48, 2.12):
        cubo(mat('#d9a53a', .3, .8), (x, -.45, .24), (.08, .55, .49), smusso=.012)
    cil(legno, (1.8, -.11, .62), .28, .82, 16, rot=(0, math.pi / 2, 0), smusso=.03, sc=(1, .42, 1))
    r = random.Random(7)
    for i in range(40):
        cil(oro, (1.8 + r.uniform(-.34, .34), -.45 + r.uniform(-.2, .2), .47 + r.uniform(0, .11)), .085, .025, 12, rot=(r.uniform(-.5, .5), r.uniform(-.5, .5), 0), smusso=.006)
    for i in range(12):
        cil(oro, (2.2 + r.uniform(-.4, .45), -1.0 + r.uniform(-.25, .2), .025 + .02 * (i % 3)), .085, .025, 12, smusso=.006)
    # spuntoni di cristallo
    for i, (x, y, h) in enumerate(((-2.55, .45, 1.0), (-2.3, .65, .65), (2.6, .5, .8), (2.38, .72, 1.15))):
        cil(mat('#ffb45a', .1, .2, emit='#ff8a2a', forza=.7), (x, y, h / 2), .14, h, 6, r2=.02, rot=(random.Random(i).uniform(-.25, .25), random.Random(i + 3).uniform(-.25, .25), 0), smusso=0)
    sassi([(-.9, -1.35, .2), (1.0, -1.3, .24), (.6, -1.55, .12), (-2.45, -.95, .22)], '#8a6458')
    bandiera(-.95, -.2, 1.2, '#c23a2a')

def abisso():
    terra_volante('#6d6a9e', '#565282', '#3c3458', '#453c68', seme=61)
    roccia = mat('#4a4272', .9, grana=.28, scala=2)
    # il gorgo al centro, con gli anelli di spuma
    for k, (r, c, f) in enumerate(((1.15, '#2b6f8f', .0), (.82, '#2f93ab', .25), (.52, '#55c9d6', .7), (.24, '#c8fbff', 2.0))):
        anelli(mat(c, .08, .1, emit=c, forza=f), [(.05 + .012 * k, 1), (.02, 1.02)], r, r * .62, 30, 5 + k, .04, punta=False, zj=0).location = (.1, .45, 0)
    for x, y, h, sz in ((-2.3, .8, 2.1, .5), (-1.6, 1.35, 1.4, .42), (1.7, 1.25, 2.4, .55), (2.5, .45, 1.3, .4), (.3, 1.6, 1.0, .36)):
        anelli(roccia, [(h, .06), (h * .66, .46), (h * .3, .78), (-.1, 1)], sz, sz, 8, int(x * 5) + 40, .24).location = (x, y, 0)
    cristallo = mat('#c6a8ff', .08, .2, emit='#9a6cff', forza=1.4)
    r = random.Random(5)
    for x, y, h in ((-2.55, -.35, .95), (-2.25, -.55, .6), (2.3, -.5, 1.05), (2.55, -.25, .62), (1.95, -.75, .5), (-1.55, .5, .7), (1.55, .35, .55)):
        cil(cristallo, (x, y, h / 2), .13, h, 6, r2=.015, rot=(r.uniform(-.28, .28), r.uniform(-.28, .28), 0), smusso=0)
    # conchiglie scure, alghe e una bandiera
    for x, y in ((-1.2, -1.15), (1.15, -1.3), (-.2, -1.45)):
        palla(mat('#e3d6ff', .35, .2), (x, y, .07), .14, sc=(1.2, 1, .55), sub=3)
    for i, (x, y) in enumerate(((-1.9, -.9), (1.75, -1.05), (.95, .95), (-.8, 1.05))):
        for k in range(4):
            a = k * 1.7 + i
            tubo(curva((x, y, 0), (x + math.cos(a) * .1, y, .22), (x - math.cos(a) * .12, y + .05, .42), (x + math.cos(a) * .08, y, .6), 8), [.045] * 5 + [.03] * 4, mat('#3f9a8c', .6), 6)
    bandiera(-.95, 1.05, 1.3, '#4a3fb0')
    sassi([(-2.4, -.95, .26), (2.1, -1.05, .22), (.6, -1.65, .13), (-.7, -1.55, .18)], '#6a5f8e')
    nebbia(-2.7, -.1, .15, .55, .2, 3); nebbia(2.65, .1, .2, .5, .18, 8)

def oracolo():
    terra_volante('#e0a246', '#c9822f', '#8c5330', '#9a6a50', seme=71)
    marmo = mat('#f3ede0', .5, grana=.12, scala=3)
    ombra = mat('#d8cfbd', .7, grana=.15, scala=4)
    # il tempietto rotondo dell'oracolo
    cx, cy = .15, 1.0
    for i, (r, z) in enumerate(((1.2, .08), (1.02, .22))):
        cil(ombra if i == 0 else marmo, (cx, cy, z), r, .16, 30, smusso=.03)
    for k in range(7):
        a = math.radians(-20 + k * 36.7)
        x, y = cx + math.cos(a) * .82, cy + math.sin(a) * .82
        cil(marmo, (x, y, .9), .1, 1.2, 12, smusso=.012); cil(ombra, (x, y, .34), .15, .08, 12, smusso=.01); cil(ombra, (x, y, 1.53), .15, .08, 12, smusso=.01)
    toro(marmo, (cx, cy, 1.66), .84, .13)
    palla(mat('#4fb7c9', .25, .35), (cx, cy, 1.66), .86, sc=(1, 1, .56), sub=4)
    palla(mat('#e8b84a', .3, .7), (cx, cy, 2.2), .1, sub=2)
    cil(marmo, (cx, cy - .1, .55), .2, .5, 14, smusso=.02); cil(marmo, (cx, cy - .1, .84), .34, .1, 18, smusso=.02)
    palla(mat('#aef4ff', .05, emit='#7fe6ff', forza=2.2), (cx, cy - .1, 1.04), .17, sub=3)
    # cipressi, anfore e foglie cadute
    for x, y, h in ((-2.45, .35, 1.9), (-1.9, 1.05, 2.35), (2.25, .75, 2.1), (2.75, -.1, 1.35)):
        cil(mat('#6a4a30', .9), (x, y, .16), .08, .32, 8, smusso=0)
        anelli(mat('#3d6b3a', .85, grana=.2, scala=6), [(h, .05), (h * .72, .55), (h * .42, .92), (h * .2, .9), (.2, .35)], .34, .34, 10, int(x * 9) + 50, .12).location = (x, y, 0)
    for x, y, sc in ((-1.6, -.75, 1.0), (-1.2, -1.05, .72), (1.8, -.85, .9)):
        terracotta = mat('#c25b34', .7, grana=.15, scala=5)
        palla(terracotta, (x, y, .24 * sc), .22 * sc, sc=(1, 1, 1.15), sub=3)
        cil(terracotta, (x, y, .52 * sc), .08 * sc, .14 * sc, 10, smusso=.01); toro(mat('#2c1c18', .8), (x, y, .59 * sc), .09 * sc, .025 * sc)
    r = random.Random(9)
    for i in range(46):
        x, y = r.uniform(-2.6, 2.6), r.uniform(-1.6, .3)
        poligono(mat(('#f4b429', '#e2702a', '#c8452c')[i % 3], .8), [(0, -.09), (.05, 0), (0, .09), (-.05, 0)], .012, (x, y, .012), rot=(0, 0, r.uniform(0, 6.3)), smusso=0)
    for x, y, s in ((-2.75, -.55, 21), (1.35, 1.6, 23)):
        tondo(x, y, 0, 1.05, '#d9752c', '#f0a532', s)
    bandiera(-.95, .15, 1.2, '#f0b020')
    sassi([(2.35, -.95, .24), (-2.2, -1.05, .2), (.9, -1.55, .14)], '#b08a70')

ISOLE = {'bruma': bruma, 'sole': sole_, 'giganti': giganti, 'satiri': satiri, 'ciclopi': ciclopi, 'abisso': abisso, 'oracolo': oracolo}
W, H, SCALA, MIRA = 760, 680, 7.6, (0, 0, .1)

if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for nome, fn in ISOLE.items():
        if sys.argv[2:] and nome not in sys.argv[2:]: continue
        sc = scena(W, H, 40)
        fn()
        sole(-38, 42, 3.1)
        sole(55, 20, .9, (.62, .72, 1.0), 20)
        camera(27, SCALA, MIRA)
        scatta(os.path.join(out, 'isola_%s.webp' % nome), 86)
