# Le quattro stanze del dungeon viste dall'alto (57 gradi, senza prospettiva: ogni casella è un rettangolo esatto, larga 1 e alta 0.84), poi muri,
# terreni, forziere e fondo. Uso: stanza.py CARTELLA [stanza-base muro-base terra-porto forziere fondo ...] (senza nomi: tutto).
# Una casella è larga PX punti. L'immagine della stanza ha un margine BORDO ai lati, DIETRO sopra (parete di fondo con scala e torce) e DAVANTI sotto.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from corpo import *
from corpo import _nuovo
from mathutils import noise
from PIL import Image
PX, INCL = 158, math.degrees(math.asin(.84))
BORDO, DIETRO, DAVANTI = .3, .86, .3
W, H = 5, 6
TEMI = {   # pavimento, fughe, muro, muro scuro, luce delle torce
    'base': dict(p=('#a8977c', '#9c8b72', '#b3a287', '#a08e78'), f='#3c3128', m='#8d8478', ms='#5d564e', t='#ff9a3a'),
    'porto': dict(p=('#9a8f7a', '#8f8878', '#a5977c', '#8b8574'), f='#2c3a3c', m='#6f8a8c', ms='#465e64', t='#ffd070'),
    'vetta': dict(p=('#8a9cb0', '#7f92a8', '#94a6ba', '#8598ac'), f='#3a4a60', m='#6d97bc', ms='#466a92', t='#6ad8ff'),
    'soglia': dict(p=('#98807a', '#8b746f', '#a38a82', '#90797a'), f='#2a1614', m='#5e4a4e', ms='#3a2a30', t='#ff6a1a')}

def apri_scena(larg, alto, campioni, px=PX):
    sc = scena(round(larg * px), round(alto * px), campioni); sc.world.node_tree.nodes['Background'].inputs[1].default_value = .55; return sc
def inquadra(x0, x1, su, giu):
    """su/giu: quote sullo schermo (in caselle) sopra e sotto il punto y=0 del mondo a terra"""
    c = camera(INCL, max(x1 - x0, su + giu), (0, 0, 0)); e = math.radians(INCL); m = (su - giu) / 2
    c.location += V(((x0 + x1) / 2, m * math.sin(e), m * math.cos(e))); return c
def luci_stanza(): sole(-32, 52, 3.0, angolo=5); sole(70, 35, .8, (.65, .74, 1.0), 25)
def pietra(c, g=.2, s=3.0): return mat(c, .88, grana=g, scala=s)

def lastra(x, y, col, r, h=.0):
    """una mattonella consumata: bordi smussati, un angolo scheggiato, a volte divisa in due"""
    def pezzo(cx, cy, w, d):
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=5, use_grid_fill=True); seme = r.random() * 90
        for v in bm.verts:
            v.co.x *= w; v.co.y *= d; v.co.z *= .2
            n = noise.noise(V((v.co.x * 3.1 + seme, v.co.y * 3.1, seme))); lato = max(abs(v.co.x) / (w / 2), abs(v.co.y) / (d / 2))
            if v.co.z > 0: v.co.z += n * .018 - (.022 if lato > .98 else 0)
            if lato > .98: v.co.x *= 1 - abs(n) * .035; v.co.y *= 1 - abs(n) * .035
        _nuovo('lastra', bm, pietra(col, .17, 4), (cx, cy, h - .1 + r.uniform(-.008, .008)), (r.uniform(-.012, .012), r.uniform(-.012, .012), 0), smusso=.018, seg=2)
    q = r.random()
    if q < .16: pezzo(x - .245, y, .47, .955); pezzo(x + .245, y, .465, .955)
    elif q < .28: pezzo(x, y + .245, .955, .47); pezzo(x, y - .245, .955, .465)
    else: pezzo(x, y, .955, .955)

def centro(cx, cy): return cx - 2, 2.5 - cy       # casella (0..4, 0..5) -> mondo

def torcia(x, y, z, col):
    cil(ferro('#5a5048'), (x, y - .1, z), .05, .16, 10, r2=.075, smusso=.008); tubo([(x, y, z - .1), (x, y - .1, z - .06)], [.02, .02], ferro('#5a5048'), 6)
    pelle([('t', [(x, y - .1, z + .1), (x + .01, y - .1, z + .22), (x, y - .1, z + .36)], [.06, .055, .008])], col, .014, grana=0); palla(luce('#fff2b0', 5), (x, y - .14, z + .13), .035, sc=(1, .6, 1.5), sub=2)
    for o in list(bpy.context.scene.objects)[-2:]:
        for m in o.data.materials: bs = m.node_tree.nodes['Principled BSDF']; bs.inputs['Emission Color'].default_value = lin(col if 'pelle' in o.name else '#fff2b0'); bs.inputs['Emission Strength'].default_value = 3
    l = bpy.data.lights.new('t', 'POINT'); l.energy = 20; l.color = lin(col)[:3]; l.shadow_soft_size = .12; o = bpy.data.objects.new('t', l); bpy.context.scene.collection.objects.link(o); o.location = (x, y - .34, z + .24)

def parete(tema, t, r):
    """parete di fondo a conci con l'arco della scala al centro"""
    y0 = 3.0; alto = 1.42
    for riga in range(5):
        z = .14 + riga * .285; x = -2.62 - (riga % 2) * .22
        while x < 2.6:
            w = r.uniform(.42, .62); a, b = max(x, -2.62), min(x + w, 2.62); x += w
            if b - a < .1: continue
            if abs((a + b) / 2) < .56 and z < .98: continue
            cubo(pietra(t['m'] if r.random() < .7 else t['ms']), ((a + b) / 2, y0 + .16 + r.uniform(-.02, .02), z), (b - a - .025, .32, .265), rot=(0, 0, r.uniform(-.02, .02)), smusso=.035)
    for s in (-1, 1): cubo(mat(t['f'], .95), (s * 1.55, y0 + .32, .66), (2.15, .16, 1.36), smusso=0); cubo(pietra(t['ms']), (s * .49, y0 + .75, .3), (.12, 1.3, 1.5), smusso=0)
    cubo(pietra(t['ms']), (0, y0 + .3, 1.28), (1.1, .2, .34), smusso=.02)
    # arco
    for i in range(9):
        a = math.pi * i / 8; cubo(pietra(t['ms']), (math.cos(a) * .5, y0 - .03, .62 + math.sin(a) * .5), (.19, .3, .2), rot=(0, -a, 0), smusso=.03)
    for s in (-1, 1):
        for k in range(2): cubo(pietra(t['ms']), (s * .5, y0 - .03, .16 + k * .3), (.2, .3, .28), smusso=.03)
    # i gradini scendono dietro l'arco, sempre più scuri; una luce calda viene da sotto
    for i in range(8): cubo(pietra(t['p'][i % 4]), (0, y0 - .04 + i * .17, -.06 - i * .075), (.84, .18, .14), smusso=.014)
    cubo(mat('#0a0709', 1), (0, y0 + 1.45, .1), (1.1, .06, 1.9), smusso=0)
    l = bpy.data.lights.new('s', 'POINT'); l.energy = 5; l.color = lin(t['t'])[:3]; l.shadow_soft_size = .1; o = bpy.data.objects.new('s', l); bpy.context.scene.collection.objects.link(o); o.location = (0, y0 + .62, .35)
    for x in (-1.1, 1.1): torcia(x, y0 - .02, .8, t['t'])

def cornice(t, r):
    """zoccolo e muretti ai lati e davanti, più bassi così non coprono nulla"""
    cubo(mat(t['f'], .95, grana=.2), (0, 0, -.28), (5.6, 6.62, .34), smusso=.05)
    for s in (-1, 1):
        y = -3.1
        while y < 3.0:
            d = r.uniform(.5, .8); b = min(y + d, 3.0); cubo(pietra(t['m'] if r.random() < .6 else t['ms']), (s * 2.65, (y + b) / 2, .03), (.24, b - y - .025, .3), smusso=.045); y = b
    x = -2.76
    while x < 2.76:
        d = r.uniform(.45, .75); b = min(x + d, 2.76); cubo(pietra(t['m'] if r.random() < .6 else t['ms']), ((x + b) / 2, -3.16, -.03), (b - x - .025, .26, .28), smusso=.045); x = b

def arredo(tema, t, r):
    y = 2.93
    if tema == 'base':
        for x in (-1.85, 1.85):
            cubo(mat('#17110d', 1), (x, y + .02, .62), (.44, .2, .52), smusso=.06); palla(mat('#e6dcc4', .6), (x, y - .1, .56), .13, sub=3); palla(mat('#e6dcc4', .6), (x, y - .15, .46), .08, sub=2); [palla(mat('#17110d', 1), (x + s * .05, y - .21, .57), .035, sub=2) for s in (-1, 1)]
        for s in (-1, 1): pelle([('t', [(s * 2.3, y - .05, 1.32), (s * 2.34, y - .1, 1.0), (s * 2.28, y - .08, .7)], [.05, .04, .01]), ('t', [(s * 2.44, y - .05, 1.32), (s * 2.46, y - .1, 1.08), (s * 2.48, y - .08, .9)], [.04, .03, .01])], '#5f8a3c', .018, grana=.2)
    if tema == 'porto':
        for x in (-1.9, 1.9): toro(mat('#e8b33c', .3, .8), (x, y - .06, .68), .25, .05, rot=(math.pi / 2, 0, 0)); palla(mat('#2a7a9a', .1, emit='#1a5a7a', forza=.5), (x, y + .0, .68), .23, sc=(1, .2, 1), sub=3)
        for x, yy, a in ((-2.5, 2.7, .17), (2.5, 2.7, .15)): cil(mat('#8a5a30', .8, grana=.2, scala=9), (x, yy, .28), a, .44, 20, smusso=.03, liscio=True); toro(ferro('#5a5a62'), (x, yy, .4), a, .02); toro(ferro('#5a5a62'), (x, yy, .18), a, .02)
        tubo([(-2.62, y - .12, 1.36), (-1.9, y - .2, 1.14), (-1.1, y - .12, 1.34)], [.035] * 3, mat('#c8a468', .9, grana=.25, scala=30), 8); tubo([(2.62, y - .12, 1.36), (1.9, y - .2, 1.14), (1.1, y - .12, 1.34)], [.035] * 3, mat('#c8a468', .9, grana=.25, scala=30), 8)
        for s in (-1, 1): pelle([('t', [(s * 2.3, y - .05, .1), (s * 2.2, y - .1, .3), (s * 2.32, y - .1, .5)], [.05, .04, .01])], '#2f9a6a', .018, grana=.2)
    if tema == 'vetta':
        gh = mat('#c4ecff', .08, emit='#6ac0f0', forza=.3)
        for i in range(22): x = -2.6 + i * .248; cil(gh, (x, y - .1, 1.3 - (.12 + .1 * (i * 7 % 4) / 2)), .06, .22 + .1 * (i * 7 % 4), 7, r2=.004, rot=(math.pi, 0, 0), smusso=0) if abs(x) > .5 else None
        for i in range(13): palla(mat('#d3e4f3', .85, grana=.05), (-2.55 + i * .425, y + .1, 1.43), .2, sc=(1.4, 1.1, .45), sub=3, rumore=.2, seme=i)
        for x, yy, h in ((-2.45, 2.62, .6), (-2.2, 2.78, .36), (2.45, 2.6, .5), (2.25, 2.78, .7)): cil(gh, (x, yy, h * .5), .1, h, 6, r2=.02, rot=(.1, x * .06, 0), smusso=.008)
        for x, yy in ((-2.66, -1.6), (-2.66, .8), (2.66, -.6), (2.66, 1.7), (-1.3, -3.16), (1.6, -3.16)): palla(mat('#d3e4f3', .85, grana=.05), (x, yy, .16), .2, sc=(.8, 1.6, .4) if abs(x) > 2 else (1.6, .8, .5), sub=3, rumore=.2, seme=int(x * 9))
    if tema == 'soglia':
        lv = mat('#ff6a1a', .4, emit='#ff5a10', forza=2.4)
        for x in (-1.9, 1.9): tubo([(x, y - .02, 1.44), (x + .04, y - .05, 1.0), (x - .03, y - .05, .5), (x, y - .14, .06)], [.12, .1, .13, .24], lv, 12); tubo([(x, y - .1, 1.44), (x + .04, y - .14, 1.0), (x - .03, y - .16, .5), (x, y - .3, .08)], [.045, .03, .05, .1], luce('#ffd24a', 2.4), 10); palla(lv, (x, y - .22, .03), .34, sc=(1.1, .6, .12), sub=3, rumore=.2, seme=int(x * 3)); l = bpy.data.lights.new('l', 'POINT'); l.energy = 8; l.color = (1, .3, .06); o = bpy.data.objects.new('l', l); bpy.context.scene.collection.objects.link(o); o.location = (x, y - .5, .5)
        for i in range(12): x = -2.5 + i * .455; cil(mat('#2a1a1e', .7), (x, y + .12, 1.52), .09, .3 + .16 * (i * 5 % 3), 5, r2=.008, rot=(.1, (i % 3 - 1) * .2, 0), smusso=0)
        for s in (-1, 1): cubo(mat('#e6dcc4', .6), (s * .0, 0, -9), (.1, .1, .1)); tubo(curva((s * .62, y - .16, 1.0), (s * .95, y - .2, 1.1), (s * .95, y - .2, 1.4), (s * .7, y - .2, 1.66), 8), [.08 - .009 * i for i in range(9)], mat('#e6d2b0', .5, grana=.15, scala=14), 10)

def stanza(tema, out):
    larg, alto = W + 2 * BORDO, H * .84 + DIETRO + DAVANTI; apri_scena(larg, alto, 40); t = TEMI[tema]; r = random.Random(11)
    cornice(t, r); parete(tema, t, r); arredo(tema, t, r)
    for cy in range(H):
        for cx in range(W): lastra(*centro(cx, cy), t['p'][r.randrange(4)], r)
    for i in range(60):   # sassolini, muschio, neve nelle fughe
        x, y = r.uniform(-2.45, 2.45), r.uniform(-2.95, 2.95)
        if r.random() < .5: x = round(x + .5) - .5
        else: y = round(y)
        if tema == 'vetta': palla(mat('#d3e4f3', .85), (x, y, .01), r.uniform(.04, .11), sc=(1.4, 1, .3), sub=2, rumore=.3, seme=i)
        elif i % 2: palla(mat({'base': '#6f8f45', 'porto': '#3f8f6a', 'soglia': '#3a2426'}[tema], .95, grana=.25, scala=16), (x, y, .0), r.uniform(.04, .09), sc=(1.4, 1, .28), sub=2, rumore=.4, seme=i)
        else: palla(pietra(t['ms']), (x, y, .015), r.uniform(.02, .045), sub=1, rumore=.3, seme=i, liscio=False)
    if tema == 'soglia': [tubo([(x, y, .004), (x + dx * .5, y + .12, .006), (x + dx, y, .004)], [.012, .018, .006], luce('#ff6a1a', 2.6), 6) for x, y, dx in ((-1.5, .02, .4), (.5, -1.02, -.4), (1.5, 1.0, .5), (-.5, -2.0, .4), (-1.52, 2.0, .3), (1.5, -1.98, .35))]
    luci_stanza(); inquadra(-W / 2 - BORDO, W / 2 + BORDO, H * .42 + DIETRO, H * .42 + DAVANTI); scatta(os.path.join(out, 'stanza-%s.webp' % tema), 78)

MS, MG, MD, MB = .44, .1, .46, .2       # il ritaglio di muri e terreni: una casella, più MS sopra, MG a sinistra, MD a destra e MB sotto (le ombre)
def ritaglio(nome, out, n, disegna, campioni=36, qual=82):
    """n varianti affiancate, ognuna larga 1 + MG + MD e alta 0.84 + MS + MB; il pavimento raccoglie solo l'ombra"""
    larg, alto = 1 + MG + MD, .84 + MS + MB; px = PX; fogli = []; tmp = os.path.join(out, '_%s.png' % nome)
    for k in range(n):
        apri_scena(larg, alto, campioni, px); bpy.ops.mesh.primitive_plane_add(size=6); pl = bpy.context.object; pl.is_shadow_catcher = True
        disegna(k, random.Random(31 + k * 7), pl); luci_stanza(); inquadra(-.5 - MG, .5 + MD, .42 + MS, .42 + MB)
        sc = bpy.context.scene; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.filepath = tmp; bpy.ops.render.render(write_still=True); fogli.append(Image.open(tmp).convert('RGBA').copy())
    f = Image.new('RGBA', (sum(i.width for i in fogli), fogli[0].height)); x = 0
    for i in fogli: f.paste(i, (x, 0)); x += i.width
    os.remove(tmp); f.save(os.path.join(out, nome + '.webp'), quality=qual, method=6)

def muro(tema):
    t = TEMI[tema]
    def f(k, r, pl):
        h = .5
        if tema == 'vetta':
            for i, (x, y, s, a) in enumerate(((-.2, .12, .34, .56), (.2, .16, .33, .66), (.02, -.14, .36, .44), (-.3, -.24, .2, .32), (.32, -.2, .21, .38))): 
                x += r.uniform(-.03, .03); cil(mat('#5fa6dc' if i % 2 else '#4488c4', .16, grana=.1, scala=3), (x, y, a * .5), s, a, 6, r2=s * .5, rot=(r.uniform(-.06, .06), r.uniform(-.06, .06), r.random() * 3), smusso=.035); palla(mat('#dcebf7', .85), (x, y, a), s * .4, sc=(1, 1, .3), sub=3, rumore=.12, seme=i)
        else:
            for riga in range(2):
                z = h / 4 + riga * h / 2; tagli = [-.48, r.uniform(-.2, .02) if riga % 2 else r.uniform(-.02, .2), .48]
                for yy, d in ((-.24, .46), (.24, .46)):
                    for a, b in zip(tagli, tagli[1:]): cubo(pietra(t['m'] if r.random() < .68 else t['ms']), ((a + b) / 2 + r.uniform(-.01, .01), yy, z), (b - a - .02, d, h / 2 - .015), rot=(0, 0, r.uniform(-.025, .025)), smusso=.04)
            if tema == 'base':
                if k == 0: cil(mat('#f4ead0', .5), (.2, -.12, h + .06), .055, .14, 14, smusso=.01); palla(luce('#ffb04a', 5), (.2, -.12, h + .19), .035, sc=(1, 1, 1.8), sub=2); cil(mat('#f4ead0', .5), (.32, -.02, h + .03), .045, .08, 14, smusso=.01)
                if k == 1: palla(mat('#e6dcc4', .6), (-.12, -.1, h + .1), .14, sub=3); palla(mat('#e6dcc4', .6), (-.12, -.19, h + .03), .08, sub=2); [palla(mat('#17110d', 1), (-.12 + s * .055, -.23, h + .1), .038, sub=2) for s in (-1, 1)]
                if k == 2: [palla(mat('#6f9a45', .95, grana=.25, scala=12), (x, y, h), d, sc=(1.3, 1, .3), sub=3, rumore=.35, seme=i) for i, (x, y, d) in enumerate(((-.24, .1, .2), (.2, -.2, .16), (.02, -.42, .1)))]
            if tema == 'porto':
                if k == 0: cil(mat('#9a6636', .8, grana=.2, scala=9), (.02, 0, h + .14), .22, .3, 22, smusso=.05); toro(ferro('#4a4a52'), (.02, 0, h + .06), .222, .02); toro(ferro('#4a4a52'), (.02, 0, h + .22), .222, .02)
                if k == 1: [toro(mat('#d0aa6a', .9, grana=.25, scala=30), (0, .02, h + .03 + i * .055), .22 - i * .02, .036) for i in range(3)]
                if k == 2: cubo(mat('#a8743c', .8, grana=.2, scala=8), (.02, 0, h + .13), (.46, .4, .28), rot=(0, 0, .2), smusso=.02); [cubo(mat('#6a4424', .8), (.02, 0, h + .13 + dz), (.48, .42, .04), rot=(0, 0, .2), smusso=.008) for dz in (-.1, .1)]
                pelle([('t', [(-.36, -.5, .42), (-.38, -.53, .25), (-.34, -.52, .08)], [.05, .05, .02]), ('t', [(-.26, -.5, .4), (-.24, -.53, .2)], [.04, .02])], '#3f9a6a', .016, grana=.2)
            if tema == 'soglia':
                lv = luce('#ff6a1a', 2.8); a = r.uniform(-.1, .1); tubo([(-.3, -.485, .08), (-.1 + a, -.49, .24), (.12 + a, -.49, .28), (.3, -.485, .45)], [.018, .03, .026, .012], lv, 6); tubo([(-.1 + a, -.49, .24), (-.2, -.49, .38), (-.12, -.44, h)], [.024, .018, .012], lv, 6)
                for i in range(3): cil(mat('#2a1a1e', .7), (-.26 + i * .25, .02 + .14 * ((i + k) % 2), h + .1), .09, .34 - .08 * ((i + k) % 3), 5, r2=.008, rot=(.1, (i - 1) * .25, 0), smusso=0)
    return f

def terra(tema):
    t = TEMI[tema]
    def orlo(r, col, z=.035):
        n = 14
        for i in range(n):
            a = i * math.tau / n; k = 1 / max(abs(math.cos(a)), abs(math.sin(a))) ** .72; x, y = math.cos(a) * .425 * k, math.sin(a) * .425 * k
            palla(pietra(col), (x, y, z), r.uniform(.07, .1), sc=(1.25, 1.05, .62), sub=2, rumore=.28, seme=r.random() * 40, liscio=False, rot=(0, 0, a))
    def vasca(m):
        pts = [(math.cos(i * math.tau / 40) * .425 / max(abs(math.cos(i * math.tau / 40)), abs(math.sin(i * math.tau / 40))) ** .72, math.sin(i * math.tau / 40) * .425 / max(abs(math.cos(i * math.tau / 40)), abs(math.sin(i * math.tau / 40))) ** .72) for i in range(40)]
        return poligono(m, pts, .012, loc=(0, 0, .002), smusso=0)
    def f(k, r, pl):
        if tema == 'porto':
            vasca(mat('#1f8fb4', .12, grana=.3, scala=3.4)); orlo(r, '#6f8a8c')
            for x, y, l in ((-.14, .14, .16), (.16, -.02, .14), (-.08, -.2, .13)): x += r.uniform(-.06, .06); tubo(curva((x - l, y, .02), (x - l * .4, y + .11, .025), (x + l * .4, y - .11, .025), (x + l, y, .02), 12), [.004] + [.015] * 11 + [.004], mat('#d6f6ff', .3, emit='#bfeeff', forza=.3), 6)
            if k == 1: palla(mat('#3f9a5a', .7), (.18, .2, .03), .1, sc=(1, 1, .12), sub=3); palla(mat('#ff9ac0', .6), (.2, .2, .06), .04, sub=2)
            if k == 2: pelle([('t', [(-.2, .22, .01), (-.24, .2, .14), (-.18, .16, .26)], [.03, .025, .006]), ('t', [(-.12, .24, .01), (-.1, .22, .12), (-.14, .2, .2)], [.025, .02, .006])], '#3f9a5a', .012, grana=.2)
        if tema == 'vetta':
            r2 = random.Random(k); palla(mat('#cfe0f0', .85, grana=.05), (0, 0, -.02), .47, sc=(1, .98, .2), sub=4, rumore=.16, seme=k * 5)
            for i in range(6): palla(mat('#d9e8f5', .85, grana=.05), (r2.uniform(-.28, .28), r2.uniform(-.3, .3), .05), r2.uniform(.1, .18), sc=(1.4, 1, .5), sub=3, rumore=.2, seme=i + k)
            for i in range(3): x, y = r2.uniform(-.3, .3), r2.uniform(-.3, .3); [cubo(mat('#4a9ae0', .3, emit='#4a9ae0', forza=.3), (x, y, .13), (.2, .022, .02), rot=(0, 0, a * math.pi / 3 + i), smusso=0) for a in range(3)]
        if tema == 'soglia':
            vasca(mat('#ff6414', .5, emit='#ff4a08', forza=1.5, grana=.35, scala=5)); orlo(r, '#3a2a30')
            for i in range(5): palla(mat('#ffd24a', .5, emit='#ffc03a', forza=2.0), (r.uniform(-.27, .27), r.uniform(-.27, .27), .012), r.uniform(.05, .1), sc=(1.6, 1, .12), sub=2, rumore=.4, seme=i)
            for i in range(3): palla(mat('#2a1618', .9), (r.uniform(-.25, .25), r.uniform(-.25, .25), .014), r.uniform(.05, .08), sc=(1.4, 1, .2), sub=1, rumore=.4, seme=i, liscio=False)
    return f

def forziere(k, r, pl):
    """0 chiuso, 1 aperto"""
    legno = mat('#9a5f2c', .7, grana=.2, scala=8); rot = -.35
    v = bpy.data.objects.new('v', None); bpy.context.scene.collection.objects.link(v)
    def cassa():
        cubo(legno, (0, 0, .15), (.6, .4, .3), smusso=.025); [cubo(oro(), (x, 0, .15), (.06, .42, .32), smusso=.012) for x in (-.24, .24)]; cubo(oro(), (0, 0, .29), (.62, .42, .045), smusso=.012); cubo(oro(), (0, -.22, .25), (.13, .05, .14), smusso=.015); palla(mat('#2a1a10', .6), (0, -.25, .25), .025, sub=2)
        if k: [cil(mat('#ffd34a', .25, .7), (r.uniform(-.22, .22), r.uniform(-.13, .13), .31 + r.random() * .07), .055, .02, 14, rot=(r.uniform(-.6, .6), r.uniform(-.6, .6), 0), smusso=.004) for _ in range(26)]; palla(mat('#e0304a', .08, emit='#e0304a', forza=.4), (.1, -.05, .42), .06, sub=1, liscio=False)
    def coperchio():
        for i in range(9): a = math.pi * (i + .5) / 9; cubo(legno, (0, math.cos(a) * .185, .31 + math.sin(a) * .14), (.6, .075, .04), rot=(math.atan2(math.cos(a) * .14, -math.sin(a) * .185), 0, 0), smusso=.008)
        for x in (-.24, .24): cil(oro(), (x, 0, .31), .2, .062, 28, rot=(0, math.pi / 2, 0), sc=(.76, 1.02, 1), smusso=.006)
        palla(legno, (0, 0, .31), 1, sc=(.292, .18, .13), sub=3)
    a = raccogli(cassa); b = raccogli(coperchio); p = bpy.data.objects.new('p', None); bpy.context.scene.collection.objects.link(p); p.location = (0, .2, .31); p.parent = v
    for o in a: o.parent = v
    for o in b: o.parent = p; o.location -= V((0, .2, .31))
    if k: p.rotation_euler.x = -1.5
    v.rotation_euler.z = rot; v.scale = (1.12,) * 3

def fondo(out):
    """la grotta intorno: roccia scura che si perde nel buio"""
    sc = scena(1440, 810, 24); r = random.Random(4)
    bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, -.35)); bpy.context.object.data.materials.append(mat('#2c2432', .95))
    for i in range(230):
        x, y = r.uniform(-9, 9), r.uniform(-5, 5); d = r.uniform(.5, 1.25); palla(mat(('#3d3344', '#352c3b', '#463a49', '#40353f')[i % 4], .92, grana=.24, scala=2), (x, y, -.3), d, sc=(1.2, 1, .55), sub=2, rumore=.42, seme=i, liscio=False)
    sole(-50, 24, 2.2, (.8, .78, 1.0), 6); sole(60, 18, .8, (1, .6, .4), 20); camera(90, 16, (0, 0, 0)); scatta(os.path.join(out, 'fondo.webp'), 62)

if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    tutti = ['stanza-' + t for t in TEMI] + ['muro-' + t for t in TEMI] + ['terra-porto', 'terra-vetta', 'terra-soglia', 'forziere', 'fondo']
    for n in sys.argv[2:] or tutti:
        a, _, t = n.partition('-')
        if a == 'stanza': stanza(t, out)
        elif a == 'muro': ritaglio(n, out, 3, muro(t))
        elif a == 'terra': ritaglio(n, out, 3, terra(t))
        elif a == 'forziere': ritaglio(n, out, 2, forziere)
        else: fondo(out)
        print('fatto', n, flush=True)
