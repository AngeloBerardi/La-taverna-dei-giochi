# Le quindici imprese: una miniatura per carta. Uso: imprese.py CARTELLA [nome ...]
import sys, os, math, random, bpy, bmesh
sys.path.insert(0, os.path.dirname(__file__))
from base import *
from natura import *

ORO = lambda: mat('#f2b52c', .26, .85)
FERRO = lambda: mat('#5a6170', .3, .85)

def base_(col='#8e8a94', r=1.25):
    """zolla rotonda su cui poggia la miniatura"""
    anelli(mat(col, .9, grana=.18, scala=2.5), [(.0, .97), (-.1, 1.0), (-.34, .9)], r, r * .8, 22, 5, .07, punta=False, zj=.03)

def corno():
    base_('#6e7488')
    sassi([(-.75, -.2, .34), (-.45, .35, .26), (.85, .3, .22)], '#767c92')
    pts = curva((-1.0, -.1, .5), (-.2, -.2, -.1), (1.0, 0, .2), (.85, 0, 1.75), 26)
    rr = [.04 + (i / 26) ** 1.5 * .45 for i in range(27)]
    tubo(pts, rr, mat('#f0e2c2', .4, grana=.1, scala=3), 24)
    for i in (5, 14, 25):
        d = Vector(pts[min(26, i + 1)]) - Vector(pts[i - 1])
        toro(ORO(), pts[i], rr[i] * 1.03, .06, rot=d.to_track_quat('Z', 'Y').to_euler())
    palla(mat('#241820', .9), pts[26], rr[26] * .8, sc=(1, 1, .2), sub=2, rot=(0, -.15, 0))
    for k, r in enumerate((.3, .5, .7)):
        arco = [(.55 + math.cos(a) * r * .55, -.6, 1.7 + math.sin(a) * r * .6) for a in [math.radians(55 + i * 9) for i in range(9)]]
        tubo(arco, [.02, .03, .038, .042, .045, .042, .038, .03, .02], mat('#cfe4ff', .5, emit='#bfd8ff', forza=1.2), 8)

def sirena():
    base_('#5a86a8', 1.3)
    cil(mat('#3fb8d8', .08, .1), (0, 0, .02), 1.12, .04, 30, smusso=0, sc=(1, .8, 1))
    for i, (x, y, s) in enumerate(((0, .1, .55), (-.38, .25, .34), (.35, .2, .3))):
        palla(mat('#7d7890', .9, grana=.2, scala=3), (x, y, s * .5), s, sc=(1.2, 1, .85), sub=2, rumore=.28, seme=i + 2, liscio=False)
    coda = curva((-.05, -.05, .95), (.15, -.65, .65), (.75, -.6, .05), (.98, -.15, .6), 24)
    tubo(coda, [.23 - .18 * (i / 24) ** 1.3 for i in range(25)], mat('#1fb39a', .3, .35, grana=.25, scala=16), 18)
    for s in (-1, 1):
        poligono(mat('#46d8bc', .3, .3), [(0, 0), (s * .42, .34), (s * .2, .42), (s * .03, .2)], .05, (.98, -.15, .6), rot=(math.pi / 2, 0, -.3), smusso=.02)
    pelle = mat('#eab08a', .65)
    tubo([(-.05, -.05, .93), (-.08, -.05, 1.2), (-.1, -.05, 1.42)], [.22, .155, .185], pelle, 16)
    for s in (-1, 1):
        palla(mat('#7b4fb8', .4), (-.1 + s * .09, -.19, 1.34), .085, sub=2)
        tubo(curva((-.1 + s * .17, -.05, 1.45), (-.1 + s * .4, -.15, 1.25), (-.1 + s * .38, -.35, 1.2), (-.1 + s * .15, -.4, 1.28), 10), [.065 - .002 * i for i in range(11)], pelle, 10)
    palla(pelle, (-.1, -.07, 1.72), .21, sub=3)
    chioma = mat('#e0552e', .55, grana=.14, scala=8)
    palla(chioma, (-.1, .04, 1.79), .25, sc=(1, .9, .95), sub=3, rumore=.1)
    for i, dx in enumerate((-.19, -.07, .07, .19)):
        tubo(curva((-.1 + dx, .06, 1.8), (-.1 + dx * 1.8, .22, 1.5), (-.1 + dx * 1.2 - .25, .2, 1.3), (-.1 + dx * 2.2 - .3, .1, .9 + .08 * (i % 2)), 12), [.1 - .006 * k for k in range(13)], chioma, 10)
    for s in (-1, 1):
        palla(mat('#2a1a18', .4), (-.1 + s * .07, -.27, 1.74), .024, sub=1)
    palla(mat('#fff3d0', .15, .4, emit='#ffe9b0', forza=.5), (-.1, -.42, 1.3), .12, sub=3)
    for i in range(8):
        a = i * math.pi / 4
        palla(mat('#e8faff', .2, emit='#d8f4ff', forza=.4), (math.cos(a) * .95, math.sin(a) * .7, .07), .05, sub=1)

def abisso():
    base_('#2f3f6a')
    viola = mat('#6a3fa8', .42, .15, grana=.2, scala=10)
    for i, (a, h) in enumerate(((2.9, 1.7), (.25, 1.8), (2.35, 1.15), (.8, 1.05), (-2.5, .75), (-.65, .8))):
        dx, dy = math.cos(a), math.sin(a) * .7
        pts = curva((dx * .45, dy * .45, .1), (dx * 1.35, dy, .25), (dx * 1.5, dy * .8, h), (dx * .9, dy * .5, h + .12 - (.5 if i > 3 else 0)), 20)
        tubo(pts, [.2 - .175 * (k / 20) ** .9 for k in range(21)], viola, 14)
        for k in range(3, 17, 3):
            p = Vector(pts[k]); palla(mat('#e6a0d0', .4), (p.x * .93, p.y - .15 + .06 * (i > 3), p.z), .055 - .002 * k, sub=1)
    palla(mat('#f2eee2', .18), (0, 0, .92), .72, sub=4)
    palla(mat('#e8a028', .12, .1, emit='#c87a10', forza=.35), (0, -.57, .96), .34, sc=(1, .55, 1), sub=3)
    palla(mat('#b8481a', .15), (0, -.73, .96), .22, sc=(1, .32, 1), sub=3)
    palla(mat('#08060c', .06), (0, -.79, .96), .13, sc=(.46, .22, 1.35), sub=3)
    palla(mat('#ffffff', .2, emit='#ffffff', forza=1.4), (-.13, -.84, 1.12), .055, sub=2)
    for i, dx in enumerate((-.5, -.17, .17, .5)):   # piccole punte sopra l'occhio
        tubo(curva((dx, 0, 1.45), (dx * 1.2, -.05, 1.75), (dx * 1.35, -.05, 1.9), (dx * 1.7, -.05, 1.92), 10), [.09 - .008 * k for k in range(11)], viola, 10)

def conchiglia():
    base_('#e8c983')
    for lato, col, dy in ((1, '#e8584a', 0), (.8, '#ff9a7a', -.12)):
        for i in range(11):
            a = math.radians(14 + i * 15.2)
            L = 1.45 * lato
            pts = curva((0, .25 + dy, .12), (math.cos(a) * L * .4, .05 + dy, math.sin(a) * L * .55), (math.cos(a) * L * .8, .1 + dy, math.sin(a) * L), (math.cos(a) * L * 1.0, .34 + dy, math.sin(a) * L * 1.12), 10)
            tubo(pts, [.035 + (.155 if lato == 1 else .1) * (k / 10) ** .8 * (1 if k < 10 else .6) for k in range(11)], mat(col if i % 2 else ('#f47060' if lato == 1 else '#ffb59a'), .42), 12)
    for s in (-1, 1):
        cubo(mat('#f4b09a', .45), (s * .22, .1, .14), (.34, .3, .18), rot=(0, 0, s * .2), smusso=.07)
    palla(mat('#fdf6ff', .08, .45, emit='#e8d8ff', forza=.25), (0, -.45, .34), .3, sub=4)
    for x, y in ((-.85, -.45), (.9, -.35), (.55, -.65)):
        palla(mat('#fdf6ff', .15, .3), (x, y, .07), .085, sub=2)

def fiamma_():
    base_('#8e8076')
    for k in range(5):
        cil(mat('#f6efe2' if k % 2 == 0 else '#d8452f', .55), (0, 0, .2 + .29 * k), .52 - .045 * k, .29, 28, r2=.52 - .045 * (k + 1), smusso=.014)
    cil(mat('#46342a', .7), (0, 0, 1.54), .44, .1, 24)
    for i in range(8):
        a = i * math.pi / 4
        cil(mat('#46342a', .7), (math.cos(a) * .36, math.sin(a) * .36, 1.68), .025, .2, 6, smusso=0)
    cil(ORO(), (0, 0, 1.66), .26, .14, 20, r2=.34)
    fiamma(0, -.02, 1.7, .72, 3)
    cubo(mat('#5a3a24', .8), (0, -.5, .24), (.2, .1, .38), smusso=.05)
    sassi([(-.8, -.3, .24), (.75, -.4, .18), (.9, .2, .26)], '#9a8d80')

def raggi():
    base_('#8a3a5a', 1.15)
    palla(mat('#a8285a', .8, grana=.15, scala=9), (0, 0, .22), .82, sc=(1.1, .95, .4), sub=4)
    cil(ORO(), (0, 0, .62), .72, .36, 40, smusso=.04, liscio=False)
    cil(mat('#7a1c42', .85), (0, 0, .81), .63, .03, 40, smusso=0)
    for i in range(10):
        a = 2 * math.pi * i / 10 - math.pi / 2
        x, y = math.cos(a) * .66, math.sin(a) * .66
        h = .78 if i % 2 == 0 else .48
        cil(ORO(), (x, y, .78 + h / 2), .13, h, 4, r2=.012, rot=(0, 0, a), smusso=.012)
        palla(ORO(), (x, y, .8 + h + .02), .06, sub=2)
        if i % 2 == 0:
            palla(mat(('#e8332e', '#2f8de0', '#2fb56a', '#9b4fd8', '#e8332e')[i // 2], .06, .35), (math.cos(a) * .75, math.sin(a) * .75, .62), .1, sc=(1, .7, 1.15), sub=2, rot=(0, 0, a + math.pi / 2))
    toro(ORO(), (0, 0, .45), .73, .05)
    for i in range(12):
        a = math.radians(i * 30)
        if math.sin(a) < -.2: continue
        tubo([(math.cos(a) * 1.0, .3, 1.15 + math.sin(a) * .95), (math.cos(a) * 1.5, .3, 1.15 + math.sin(a) * 1.4)], [.075, .005], mat('#ffd45e', .5, emit='#ffc83a', forza=1.6), 8)

def gigante():
    base_('#7fae4a', 1.35)
    pietra = mat('#aaa59a', .92, grana=.24, scala=2.4); scura = mat('#615c54', .95)
    palla(pietra, (0, .1, .82), .9, sc=(1.1, .9, 1.0), sub=4, rumore=.06, seme=3)
    palla(pietra, (0, -.34, .38), .6, sc=(1.25, .9, .6), sub=3, rumore=.08, seme=4)
    tubo(curva((0, -.68, 1.06), (0, -.86, .94), (0, -.96, .74), (0, -.8, .6), 8), [.09, .11, .12, .14, .16, .17, .17, .15, .1], pietra, 14)
    for s in (-1, 1):
        tubo(curva((s * .56, -.54, 1.27), (s * .4, -.74, 1.42), (s * .25, -.78, 1.42), (s * .1, -.74, 1.29), 8), [.06] * 3 + [.1] * 3 + [.07] * 3, pietra, 10)
        tubo(curva((s * .5, -.67, 1.04), (s * .4, -.78, .94), (s * .26, -.8, .94), (s * .16, -.77, 1.04), 8), [.032] * 9, scura, 8)
        palla(pietra, (s * .98, .08, .82), .22, sc=(.55, .8, 1.2), sub=2)
    tubo(curva((-.28, -.86, .47), (-.1, -.95, .4), (.1, -.95, .4), (.28, -.86, .47), 8), [.038] * 9, scura, 8)
    for i, (x, y, z, s) in enumerate(((0, .2, 1.62, .55), (-.5, .2, 1.45, .36), (.55, .25, 1.4, .34))):
        palla(mat('#6fae3c', .95, grana=.22, scala=5), (x, y, z), s, sc=(1, .9, .45), sub=3, rumore=.26, seme=i)
    pino(.42, .2, 1.62, .66)
    for k, (x, z, s) in enumerate(((.95, 1.75, .3), (1.22, 2.18, .42))):
        testo('Z', mat('#fdf6e0', .5, emit='#fdf6e0', forza=1.0), (x, -.2, z), s, .06, rot=(math.pi / 2, 0, 0), smusso=.02)
    fiori([(-1.0, -.3), (-.8, -.6), (.85, -.55), (1.05, -.25)], ['#ffffff', '#ffd34d'], 3)

def personaggio(nome, loc, scala, anim, t, rot=0, tieni=(), tinta=None, ruvido=.6, metallo=0.0):
    """un uomo di KayKit (CC0) in posa, eventualmente tutto di un materiale solo (statue)"""
    import glob
    cart = os.environ.get('KAYKIT', '/home/claude/kaykit-game-assets/kaykit-character-pack-adventures-1.0')
    f = glob.glob(cart + '/**/Characters/gltf/%s.glb' % nome, recursive=True)[0]
    prima = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=f)
    nuovi = [o for o in bpy.data.objects if o not in prima]
    arm = next(o for o in nuovi if o.type == 'ARMATURE')
    az = next((a for a in bpy.data.actions if a.name == anim or a.name.startswith(anim + '_')), None)
    if az:
        ad = arm.animation_data or arm.animation_data_create()
        ad.action = az
        if hasattr(ad, 'action_slot') and az.slots: ad.action_slot = az.slots[0]
        a, b = az.frame_range
        bpy.context.scene.frame_set(int(a + (b - a) * t))
    corpo = ('Arm', 'Body', 'Head', 'Leg', 'Cape', 'Hat', 'Helmet', 'Hood')
    for o in nuovi:
        if o.type == 'MESH':
            if not (any(c in o.name for c in corpo) or any(o.name == x for x in tieni)):
                o.hide_render = True
            elif tinta:
                o.data.materials.clear(); o.data.materials.append(mat(tinta, ruvido, metallo, grana=.12, scala=2))
        if o.name.startswith('Icosphere'): o.hide_render = True
    radice = arm
    while radice.parent: radice = radice.parent
    radice.location = loc; radice.scale = (scala,) * 3
    radice.rotation_mode = 'XYZ'; radice.rotation_euler = (radice.rotation_euler.x, radice.rotation_euler.y, rot)
    return nuovi

def colosso():
    base_('#b0a48e', 1.2)
    for i, (r, h, z) in enumerate(((.86, .24, .12), (.68, .24, .36))):
        cil(mat('#c9c0ac', .9, grana=.18, scala=4), (0, 0, z), r, h, 8, smusso=.05)
    personaggio('Knight', (0, 0, .48), .82, '2H_Melee_Idle', .2, rot=-.3, tieni=('2H_Sword', 'Round_Shield'), tinta='#c98a3a', ruvido=.34, metallo=.8)
    palla(mat('#6fae8a', .9), (-.55, -.4, .26), .12, sc=(1.4, 1, .4), sub=2, rumore=.3)
    sassi([(-.9, -.35, .2), (.95, -.2, .24)], '#b8ad98')

def serpente():
    base_('#4a6a52', 1.35)
    verde = mat('#3f9e4a', .42, .15, grana=.22, scala=12); ventre = mat('#d8d27a', .55)
    palla(verde, (0, .25, .25), .7, sc=(1.35, 1, .62), sub=4)
    tubo(curva((.5, .5, .2), (1.4, .7, .15), (1.3, -.5, .15), (.7, -.65, .12), 16), [.2 - .17 * (i / 16) for i in range(17)], verde, 14)
    colli = [(-1.2, 1.5, -.25, .2), (-.6, 2.05, .1, .1), (0, 2.4, -.3, 0), (.62, 2.0, .1, -.1), (1.18, 1.45, -.25, -.2)]
    for i, (x, z, y, t) in enumerate(colli):
        pts = curva((x * .25, .25, .4), (x * .3 - .2, .45, z * .7), (x * 1.2 + .15, .3, z * .7), (x, y - .1, z), 18)
        tubo(pts, [.2 - .09 * (k / 18) for k in range(19)], verde, 14)
        tubo([(p[0], p[1] - .075, p[2] - .03) for p in pts[2:16]], [.11 - .004 * k for k in range(14)], ventre, 8)
        hx, hy, hz = x, y - .2, z + .04
        palla(verde, (hx, hy, hz), .21, sc=(1, 1.15, .85), sub=3)
        palla(verde, (hx, hy - .19, hz - .05), .145, sc=(1.05, 1.1, .6), sub=3)
        for s in (-1, 1):
            palla(mat('#ffd234', .2, emit='#ffb014', forza=1.4), (hx + s * .095, hy - .15, hz + .09), .048, sub=2)
            palla(mat('#180c08', .3), (hx + s * .095, hy - .193, hz + .09), .02, sc=(.55, 1, 1.3), sub=1)
            cil(mat('#f2ead0', .4), (hx + s * .07, hy - .3, hz - .12), .024, .09, 6, r2=0, rot=(math.pi, 0, 0), smusso=0)
            cil(mat('#d8452f', .5), (hx + s * .11, hy + .02, hz + .2), .05, .2, 6, r2=0, rot=(-.4, s * .45, 0), smusso=0)
    sassi([(-1.0, -.5, .22), (-.6, -.7, .13)], '#6d7a6a')

def banco():
    base_('#8cc152', 1.3)
    legno = mat('#8a5a30', .82, grana=.22, scala=7)
    cubo(legno, (0, -.15, .42), (1.7, .55, .72), smusso=.05)
    cubo(mat('#a8703c', .8, grana=.2, scala=7), (0, -.17, .82), (1.86, .7, .1), smusso=.03)
    for x in (-.82, .82):
        cil(legno, (x, .12, 1.0), .055, 2.0, 10, smusso=0)
    for i in range(7):
        x = -.84 + i * .28
        m = mat('#e2503a' if i % 2 == 0 else '#f7ecd4', .75)
        cubo(m, (x, -.12, 1.93), (.28, .72, .05), rot=(.38, 0, 0), smusso=.012)
        cil(m, (x, -.46, 1.79), .14, .04, 16, rot=(math.pi / 2, 0, 0), smusso=0)
    r = random.Random(2)
    for cx, col in ((-.56, '#e8452f'), (0, '#f2a01e'), (.56, '#7fb23a')):
        cil(mat('#b98a4a', .9), (cx, -.22, .93), .23, .12, 14, r2=.27, smusso=.012)
        for i in range(10):
            palla(mat(col, .3), (cx + r.uniform(-.17, .17), -.22 + r.uniform(-.13, .13), 1.02 + r.uniform(0, .09)), .082, sub=2)
    for i, c in enumerate(('#7b3fb0', '#2f8de0', '#c8303a')):
        cil(mat(c, .1, .2), (-.35 + i * .35, .25, 1.22), .09, .24, 14, smusso=.02); cil(mat('#e8d8a8', .4), (-.35 + i * .35, .25, 1.4), .035, .12, 8)
    for i in range(3):
        cil(ORO(), (.2 + i * .15, -.47, .885), .07, .03, 14, smusso=.008)

def oracolo():
    base_('#9aa8b8', 1.3)
    marmo = mat('#e6e1d4', .5, grana=.12, scala=3)
    cil(marmo, (0, 0, .1), .82, .2, 8, smusso=.04); cil(marmo, (0, 0, .48), .2, .6, 16, r2=.16)
    cil(marmo, (0, 0, .86), .34, .2, 32, r2=.86, smusso=.025)
    toro(marmo, (0, 0, .97), .83, .075)
    cil(mat('#2fc4dc', .05, .2, emit='#1a9ab8', forza=.5), (0, 0, .975), .78, .02, 32, smusso=0)
    for r_ in (.3, .52):
        toro(mat('#c8f8ff', .2, emit='#8ff0ff', forza=1.0), (0, 0, .99), r_, .012)
    palla(mat('#d8faff', .08, .1, emit='#70e0ff', forza=1.7), (0, 0, 1.6), .27, sub=4)
    toro(ORO(), (0, 0, 1.6), .42, .025, rot=(1.1, .3, 0)); toro(ORO(), (0, 0, 1.6), .42, .025, rot=(1.7, -.6, 0))
    r = random.Random(4)
    for i in range(14):
        palla(mat('#bff4ff', .2, emit='#9fe8ff', forza=2), (r.uniform(-.55, .55), r.uniform(-.4, .2), 1.15 + r.uniform(0, 1.15)), r.uniform(.02, .045), sub=1)
    for s in (-1, 1):
        cil(marmo, (s * 1.02, .28, .85), .1, 1.7, 14, smusso=.02)
        cil(marmo, (s * 1.02, .28, 1.74), .16, .1, 14, smusso=.02)
        fiamma(s * 1.02, .28, 1.79, .28, 6 + s)

def festa():
    base_('#b98a4a', 1.3)
    cubo(mat('#8a5a30', .8, grana=.22, scala=7), (0, 0, .46), (1.9, .95, .12), smusso=.04)
    cubo(mat('#c8303a', .85), (0, 0, .53), (1.3, .99, .04), smusso=.015)
    for x in (-.82, .82):
        for y in (-.34, .34):
            cil(mat('#6a4224', .85), (x, y, .22), .06, .44, 8, smusso=0)
    # calice
    for z, r, h, r2 in ((.57, .2, .04, .2), (.72, .045, .28, .045), (1.02, .09, .34, .27)):
        cil(ORO(), (-.3, -.08, z), r, h, 24, r2=r2, smusso=.01)
    cil(mat('#7a1030', .1), (-.3, -.08, 1.195), .24, .012, 24, smusso=0)
    r = random.Random(5)
    for gx, gz, col in ((.38, .62, '#7b3fb0'), (-.75, .6, '#9fc23a')):
        for i in range(22):
            k = i // 6
            palla(mat(col, .22, .1), (gx + r.uniform(-.2, .2) * (1 - k * .2), -.18 + r.uniform(-.14, .14) * (1 - k * .2), gz + k * .085), .085, sub=2)
        poligono(mat('#4f9a3a', .7), [(0, 0), (.14, .08), (.3, .05), (.22, .2), (.04, .18)], .02, (gx - .05, -.1, gz + .34), rot=(1.1, 0, .4))
    palla(mat('#d9963e', .65, grana=.2, scala=9), (.68, .12, .7), .28, sc=(1.35, .85, .65), sub=3)
    for i in range(3):
        cubo(mat('#f4d190', .7), (.53 + i * .15, -.05, .86), (.045, .26, .05), rot=(0, 0, .5), smusso=.015)
    # covone di grano
    for i in range(34):
        a = r.uniform(-.55, .55); b = r.uniform(-.35, .35)
        p0 = (.05 + a * .12, .36, .55)
        p1 = (.05 + a * .9, .36 + b * .4, 1.75 + r.uniform(-.2, .15))
        tubo([p0, ((p0[0] + p1[0]) / 2 - a * .12, .36, 1.1), p1], [.014, .014, .012], mat('#d8a838', .8), 5)
        palla(mat('#f0c445', .7), p1, .05, sc=(.8, .8, 2.0), sub=1, rot=(b * .5, a * .8, 0))
    toro(mat('#a8481e', .8), (.05, .36, .92), .14, .035)

def maglio():
    base_('#7a6a62', 1.25)
    ceppo = mat('#8a5a30', .9, grana=.25, scala=8)
    cil(ceppo, (-.35, 0, .27), .46, .54, 18, smusso=.04)
    cil(mat('#d8a868', .8), (-.35, 0, .545), .41, .02, 18, smusso=0)
    for r_ in (.12, .24, .34):
        toro(ceppo, (-.35, 0, .56), r_, .008)
    # il martello: manico di traverso, testa poggiata sul ceppo
    tubo([(1.05, -.42, 2.1), (.45, -.2, 1.55), (-.2, .0, .98)], [.095, .09, .1], mat('#7a4a24', .7, grana=.2, scala=9), 14)
    for p in ((.87, -.355, 1.935), (.68, -.29, 1.76)):
        toro(mat('#4a2c18', .9), p, .1, .032, rot=(.3, -.8, 0))
    palla(ORO(), (1.09, -.435, 2.14), .13, sub=2)
    q = (0, -.74, 0)
    cubo(FERRO(), (-.33, .03, .9), (1.0, .56, .6), rot=q, smusso=.09)
    for s in (-.3, .3):
        cubo(ORO(), (-.33 + s * math.cos(.74), .03, .9 + s * math.sin(.74)), (.09, .6, .64), rot=q, smusso=.02)
    for i in range(11):
        a = math.radians(15 + i * 15)
        d0, d1 = .62, .9 + .22 * (i % 2)
        cx, cz = -.45, .62
        tubo([(cx + math.cos(a * 1.6) * d0, -.45, cz + math.sin(a * 1.6) * d0 * .8), (cx + math.cos(a * 1.6) * d1, -.5, cz + math.sin(a * 1.6) * d1 * .8)], [.035, .004], mat('#ffd45e', .4, emit='#ffae2a', forza=3), 6)

def incudine():
    base_('#5e5660', 1.3)
    cil(mat('#7a5230', .9, grana=.22, scala=8), (0, 0, .25), .55, .5, 16, smusso=.04)
    ferro = mat('#474d5c', .3, .9, grana=.1, scala=4)
    cubo(ferro, (0, 0, .59), (.82, .56, .2), smusso=.05)
    cubo(ferro, (0, 0, .8), (.44, .36, .28), smusso=.07)
    cubo(ferro, (.06, 0, 1.05), (1.35, .56, .28), smusso=.06)
    cil(ferro, (-.93, 0, 1.08), .17, .66, 20, r2=.015, rot=(0, -math.pi / 2, 0), smusso=0, liscio=True)
    cubo(mat('#ff7a14', .4, emit='#ff6a0a', forza=2.6), (.08, -.04, 1.245), (.86, .18, .1), rot=(0, 0, .12), smusso=.025)
    cubo(ferro, (.72, -.1, 1.25), (.34, .1, .08), rot=(0, 0, .12), smusso=.02)
    r = random.Random(8)
    for i in range(20):
        a = r.uniform(.2, 2.9); d = r.uniform(.35, 1.05)
        p = (math.cos(a) * d, r.uniform(-.4, .1), 1.3 + math.sin(a) * d)
        tubo([p, (p[0] * 1.16, p[1], 1.3 + (p[2] - 1.3) * 1.16)], [.026, .003], mat('#ffd45e', .4, emit='#ffae2a', forza=3), 5)
    sassi([(-.95, -.4, .18), (.9, -.45, .22)], '#6d6470')

def forziere():
    base_('#96603f', 1.3)
    legno = mat('#8a4f28', .75, grana=.2, scala=7)
    cubo(legno, (0, .05, .48), (1.55, .92, .8), smusso=.08)
    for x in (-.6, .6):
        cubo(ORO(), (x, .05, .48), (.15, .97, .85), smusso=.025)
    for z in (.12, .86):
        cubo(ORO(), (0, .05, z), (1.6, .97, .09), smusso=.02)
    cubo(ORO(), (0, -.44, .62), (.3, .06, .34), smusso=.03); palla(mat('#2a1a10', .5), (0, -.48, .63), .055, sub=2)
    # coperchio aperto
    cil(legno, (0, .66, 1.3), .49, 1.55, 24, rot=(0, math.pi / 2, 0), smusso=.04, sc=(1, .55, 1))
    for x in (-.6, .6):
        cil(ORO(), (x, .66, 1.3), .51, .15, 24, rot=(0, math.pi / 2, 0), smusso=.02, sc=(1, .57, 1))
    r = random.Random(9)
    palla(ORO(), (0, .05, .88), .66, sc=(1.05, .62, .38), sub=3, rumore=.1)
    for i in range(70):
        x, y = r.uniform(-.66, .66), r.uniform(-.33, .36)
        cil(ORO(), (x, y, .98 + .16 * max(0, 1 - (x / .7) ** 2) + r.uniform(0, .08)), .12, .035, 14, rot=(r.uniform(-.6, .6), r.uniform(-.6, .6), 0), smusso=.009)
    for i, (x, z, c) in enumerate(((-.3, 1.3, '#e8332e'), (.25, 1.36, '#2f8de0'), (0, 1.24, '#2fb56a'), (.52, 1.16, '#9b4fd8'))):
        palla(mat(c, .04, .4, emit=c, forza=.25), (x, -.15 + .1 * (i % 2), z), .12, sc=(1, .8, 1.2), sub=1, liscio=False)
    for i in range(16):
        cil(ORO(), (r.uniform(-1.05, 1.05), r.uniform(-.75, -.52), .03 + .03 * (i % 3)), .11, .032, 14, smusso=.008)

IMPRESE = {'corno': corno, 'sirena': sirena, 'abisso': abisso, 'conchiglia': conchiglia, 'fiamma': fiamma_, 'raggi': raggi, 'gigante': gigante,
           'colosso': colosso, 'serpente': serpente, 'banco': banco, 'oracolo': oracolo, 'festa': festa, 'maglio': maglio, 'incudine': incudine, 'forziere': forziere}

if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for nome, fn in IMPRESE.items():
        if sys.argv[2:] and nome not in sys.argv[2:]: continue
        sc = scena(300, 300, 40)
        fn()
        sole(-36, 44, 3.0)
        sole(60, 22, .9, (.65, .74, 1.0), 20)
        camera(20, 3.15, (0, 0, .9))
        scatta(os.path.join(out, 'c_%s.webp' % nome), 86)
