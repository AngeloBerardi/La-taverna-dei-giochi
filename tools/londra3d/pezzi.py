"""Pedine, mezzi e disegni dei biglietti.   python3 tools/londra3d/pezzi.py assets/londra [pedine|mezzi|biglietti]
d1…d5: i cinque investigatori (ognuno col suo cappello, la sua giacca e il suo attrezzo); ombra: il ricercato;
mezzi.webp: 4 righe (taxi, bus, metro, traghetto) × 16 direzioni, da est in senso antiorario; b-<mezzo>: la figura sul biglietto."""
import math, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'forgia3d'))
from base import *
from PIL import Image
OUT = sys.argv[1]; COSA = sys.argv[2:] or ['pedine', 'mezzi', 'biglietti']; P2 = math.pi / 2

def tornio(m, prof, loc=(0, 0, 0), n=36, sc=(1, 1, 1), rot=(0, 0, 0), smusso=0):
    """gira un profilo [(raggio, z)…] intorno all'asse"""
    bm = bmesh.new(); an = [2 * math.pi * i / n for i in range(n)]; an_ = [[bm.verts.new((r * math.cos(t), r * math.sin(t), z)) for t in an] for r, z in prof]
    for a, b in zip(an_, an_[1:]):
        for i in range(n): bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
    bm.faces.new(an_[0][::-1]); bm.faces.new(an_[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    from base import _nuovo
    return _nuovo('tornio', bm, m, loc, rot, sc, smusso=smusso, liscio=True)
def braccio(m, a, b, r, mano=None):
    a, b = Vector(a), Vector(b); d = b - a; o = cil(m, (a + b) / 2, r, d.length, 16, r * .82, liscio=True, smusso=.03); o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); palla(m, a, r * 1.02)
    if mano: palla(mano, b, r * .92)

def figura(k):
    COL = ['#d8362c', '#2388cc', '#eeb011', '#2f9450', '#e06d1c'][k - 1] if k else '#1c1a26'
    scena(250, 360, 40); luce(); g = .1
    pelle = mat('#e9b48c', .6); coat = mat(COL, .72, grana=.07); scuro = mat({1: '#8e1f1c', 2: '#135582', 3: '#a87405', 4: '#1c6135', 5: '#9c4510', 0: '#100f18'}[k], .75, grana=.08)
    nero = mat('#26232a', .55); ottone = mat('#d9a640', .3, .85); bianco = mat('#f6efdf', .7); pelo = mat(['#2a2230', '#7a4a28', '#3b2a20', '#c9c3b8', '#a8552a', '#2b2320'][k], .8)
    # piedistallo tondo, come una pedina vera
    tornio(coat if k else nero, [(.98, 0), (1.02, .05), (1.02, .2), (.96, .27), (.8, .3)]); toro(ottone if k else mat('#57506b', .4, .5), (0, 0, .24), .93, .045)
    for s in (-1, 1): palla(nero, (s * .24, -.22, .4), .2, (1, 1.5, .7))
    # cappotto a campana, cintura, bavero
    tornio(coat, [(.66, .36), (.7, .42), (.6, .9), (.47, 1.35), (.46, 1.5), (.55, 1.85), (.52, 2.08), (.32, 2.24), (.16, 2.3)], sc=(1, .82, 1)); toro(scuro, (0, 0, 1.42), .47, .065, sc=(1, .82, 1)); cubo(ottone, (0, -.42, 1.42), (.17, .08, .16), smusso=.03)
    cubo(scuro, (0, -.52, .92), (.03, .1, .82), rot=(-.18, 0, 0), smusso=.01)
    for s in (-1, 1): poligono(scuro, [(0, 0), (s * .3, .3), (s * .36, .56), (s * .12, .62)], .05, (0, -.41, 1.64), (P2 - .12, 0, 0), .015); palla(ottone, (s * .13, -.47, 1.2), .038); palla(ottone, (s * .13, -.55, .9), .038)
    if k: poligono(bianco, [(-.12, .5), (.12, .5), (0, .14)], .04, (0, -.4, 1.66), (P2 - .1, 0, 0), .01); cubo(scuro, (0, -.46, 1.98), (.08, .05, .26), rot=(-.15, 0, 0), smusso=.02)
    tornio(scuro, [(.36, 2.1), (.43, 2.36), (.39, 2.38), (.3, 2.14)], sc=(1, .9, 1))
    # testa
    palla(pelle, (0, 0, 2.62), .4, (.94, .95, 1.06)); palla(pelle, (0, -.39, 2.58), .085)
    for s in (-1, 1): palla(pelle, (s * .38, 0, 2.6), .085); palla(nero, (s * .15, -.355, 2.68), .046)
    palla(pelo, (0, .1, 2.68), .41, (.98, .92, .95))
    if k in (1, 4): [palla(pelo, (s * .12, -.38, 2.47), .1, (1.35, .6, .55), rot=(0, s * .3, 0)) for s in (-1, 1)]
    # cappelli: ognuno ha una sagoma sua
    z = 2.86
    if k == 1: tornio(nero, [(.6, z), (.64, z + .05), (.6, z + .08), (.44, z + .08), (.45, z + .3), (.36, z + .5), (.16, z + .58)]); toro(scuro, (0, 0, z + .14), .45, .045)
    if k == 2:
        q = mat('#8d7a58', .85, grana=.22, scala=14); palla(q, (0, 0, z + .04), .47, (1, 1, .78))
        for s in (-1, 1): palla(q, (0, s * .5, z - .02), .34, (1, .8, .2)); palla(q, (s * .38, 0, z + .2), .22, (.5, 1, .9))
        palla(scuro, (0, 0, z + .42), .09)
    if k == 3: tornio(scuro, [(.72, .03), (.75, .06), (.7, .08), (.46, .06), (.43, .45), (.3, .5)], (0, 0, z), sc=(1, .92, 1), rot=(-.08, .1, 0)); toro(nero, (0, 0, z + .14), .45, .05); palla(scuro, (0, -.05, z + .47), .22, (.7, 1.4, .3))
    if k == 4: q = mat('#5d6b52', .85, grana=.2, scala=12); palla(q, (0, .06, z + .06), .54, (1.02, 1.05, .45)); palla(q, (0, -.42, z - .02), .32, (1.1, .75, .16)); palla(q, (0, .05, z + .3), .06)
    if k == 5: tornio(nero, [(.64, z), (.68, z + .05), (.62, z + .08), (.42, z + .07), (.4, z + .5), (.45, z + .86), (.43, z + .9)]); toro(coat, (0, 0, z + .16), .43, .055)
    # attrezzi
    if k == 1: braccio(coat, (.48, 0, 1.95), (.74, -.42, 1.62), .15, pelle); toro(ottone, (.84, -.56, 1.98), .24, .05, rot=(P2 - .2, 0, .3)); cil(mat('#bfe4f2', .08), (.84, -.56, 1.98), .22, .03, 28, rot=(P2 - .2, 0, .3)); braccio(nero, (.76, -.47, 1.5), (.8, -.53, 1.78), .045); braccio(coat, (-.48, 0, 1.95), (-.66, -.12, 1.3), .15, pelle)
    if k == 2: braccio(coat, (.48, 0, 1.95), (.42, -.52, 2.05), .15, pelle); braccio(mat('#5a3220', .4), (.1, -.42, 2.47), (.36, -.66, 2.36), .035); tornio(mat('#5a3220', .4), [(.07, 0), (.11, .06), (.1, .2), (.07, .2)], (.38, -.68, 2.3)); braccio(coat, (-.48, 0, 1.95), (-.66, -.12, 1.3), .15, pelle)
    if k == 3: braccio(coat, (-.48, 0, 1.95), (-.8, -.4, 1.55), .15, pelle); cil(ottone, (-.86, -.48, 1.12), .17, .06, 16); cil(mat('#ffe9a0', .4, emit='#ffcf5a', forza=2.2), (-.86, -.48, 1.28), .13, .26, 16); cil(ottone, (-.86, -.48, 1.46), .19, .08, 16, .06); braccio(coat, (.48, 0, 1.95), (.66, -.12, 1.3), .15, pelle)
    if k == 4: braccio(coat, (.48, 0, 1.95), (.76, -.3, 1.4), .15, pelle); braccio(nero, (.79, -.36, .34), (.79, -.34, 1.5), .05); tornio(nero, [(.02, 0), (.13, .3), (.1, .85), (.05, .95)], (.79, -.36, .4)); braccio(coat, (-.48, 0, 1.95), (-.66, -.12, 1.3), .15, pelle)
    if k == 5: braccio(coat, (.48, 0, 1.95), (.3, -.58, 1.62), .15, pelle); braccio(coat, (-.48, 0, 1.95), (-.28, -.56, 1.55), .15, pelle); cubo(bianco, (0, -.68, 1.72), (.46, .05, .34), rot=(-.7, 0, 0), smusso=.02); cubo(scuro, (0, -.7, 1.68), (.5, .04, .38), rot=(-.7, 0, 0), smusso=.02)
    if not k:
        man = mat('#2b2740', .8, grana=.12); tornio(man, [(.92, .3), (.95, .36), (.72, .95), (.56, 1.5), (.62, 1.95), (.5, 2.2)], sc=(1, .9, 1)); tornio(man, [(.44, 2.05), (.6, 2.52), (.55, 2.54), (.36, 2.1)], sc=(1, .95, 1))
        for i in range(7): t = -P2 + (i - 3) * .42; braccio(mat('#1f1c30', .85), (.83 * math.cos(t), .78 * math.sin(t), .4), (.5 * math.cos(t), .46 * math.sin(t), 1.6), .05)
        palla(mat('#0c0b12', .8), (0, -.05, 2.64), .425, (.95, .95, .8)); tornio(nero, [(.8, -.02), (.84, .02), (.78, .06), (.47, .05), (.43, .5), (.28, .54)], (0, .06, z + .04), rot=(-.16, -.07, 0)); toro(mat('#7a4fd0', .5), (0, .06, z + .17), .47, .055, rot=(-.16, -.07, 0))
        for s in (-1, 1): palla(mat('#fff3b8', .3, emit='#ffe48a', forza=5), (s * .16, -.43, 2.66), .062, (1.35, .5, .62), rot=(0, s * .25, 0))
    camera(24, 4.35, (0, 0, 1.8)); f = f'/tmp/fig{k}.png'; bpy.context.scene.render.image_settings.file_format = 'PNG'; bpy.context.scene.render.filepath = f; bpy.ops.render.render(write_still=True)
    im = Image.open(f); (im if not k else im.resize((167, 240), Image.LANCZOS)).save(f'{OUT}/' + (f'd{k}' if k else 'ombra') + '.webp', quality=86, method=6)
def luce():
    sole(-38, 48, 2.6, angolo=10); sole(150, 30, 1.3, (.7, .82, 1), 20); sole(60, 20, .7, (1, .8, .6), 20)

# ---------- mezzi (lunghi circa 3, il muso verso est) ----------
def ruote(xs, y, r=.24):
    for x in xs:
        for s in (-1, 1): cil(mat('#1d1b20', .7), (x, s * y, r), r, .16, 20, rot=(P2, 0, 0)); cil(mat('#cfd3d6', .3, .7), (x, s * (y + .07), r), r * .5, .06, 14, rot=(P2, 0, 0))
def taxi():
    g = mat('#f6c21c', .35); n = mat('#23242c', .3); v = mat('#2d4152', .12); ruote((-.82, .86), .56)
    cubo(g, (0, 0, .55), (2.7, 1.2, .5), smusso=.16); cubo(g, (1.02, 0, .7), (.72, .96, .34), smusso=.14); cubo(v, (-.2, 0, .98), (1.5, 1.08, .56), smusso=.16); cubo(g, (-.22, 0, 1.28), (1.36, 1.06, .16), smusso=.07)
    for x in (-.2, .46, -.88): cubo(g, (x, 0, 1.0), (.09, 1.12, .5), smusso=.02)
    cubo(mat('#fff7dc', .3, emit='#ffd76a', forza=1.6), (-.1, 0, 1.45), (.34, .62, .2), smusso=.06); cubo(n, (0, 0, .36), (2.76, 1.22, .13), smusso=.04); cubo(mat('#d8dde0', .25, .8), (1.37, 0, .58), (.07, .5, .3), smusso=.03)
    for s in (-1, 1): palla(mat('#fffbe8', .2, emit='#fff0b8', forza=1.5), (1.34, s * .42, .64), .11); palla(mat('#d3261d', .3), (-1.35, s * .46, .62), .08)
    for i in range(7):
        for s in (-1, 1): cubo(n if i % 2 else mat('#fff7dc', .5), (-.75 + i * .22, s * .605, .64), (.2, .03, .13), smusso=.005)
def bus():
    g = mat('#1f9150', .38); c = mat('#f4ead0', .5); v = mat('#2a4a56', .12); ruote((-.98, .98), .56, .27); cubo(g, (0, 0, .75), (3.1, 1.24, 1.0), smusso=.12); cubo(g, (-.03, 0, 1.7), (3.02, 1.22, .92), smusso=.14); cubo(c, (0, 0, 1.24), (3.14, 1.27, .13), smusso=.03); cubo(c, (-.03, 0, 2.18), (2.8, 1.04, .08), smusso=.03)
    for z, h in ((.98, .36), (1.72, .4)):
        for i in range(5):
            for s in (-1, 1): cubo(v, (-1.18 + i * .56, s * .615, z), (.44, .04, h), smusso=.03)
        cubo(v, (1.5, 0, z), (.1, .98, h), smusso=.03); cubo(v, (-1.52, 0, z), (.06, .8, h * .9), smusso=.03)
    for s in (-1, 1): palla(mat('#fffbe8', .2, emit='#fff0b8', forza=1.5), (1.55, s * .44, .5), .1)
    cubo(mat('#fff4cf', .4, emit='#ffd76a', forza=1), (1.53, 0, 1.36), (.05, .66, .16), smusso=.02)
def metro():
    r = mat('#d9382c', .35); c = mat('#eceff0', .35); v = mat('#263945', .12); n = mat('#33343c', .5)
    for x in (-.86, .86):
        cubo(n, (x, 0, .2), (1.3, .86, .26), smusso=.06); cubo(c, (x, 0, .78), (1.64, 1.12, .86), smusso=.2); cubo(r, (x, 0, .5), (1.67, 1.15, .26), smusso=.05); cubo(r, (x, 0, 1.2), (1.5, .72, .14), smusso=.06)
        for i in range(3):
            for s in (-1, 1): cubo(v if i != 1 else r, (x - .5 + i * .5, s * .565, .86 if i != 1 else .76), (.36, .04, .36 if i != 1 else .62), smusso=.03)
    cubo(n, (0, 0, .62), (.2, .8, .7), smusso=.03); cubo(r, (1.69, 0, .66), (.1, .98, .62), smusso=.06); cubo(v, (1.73, 0, .94), (.07, .8, .36), smusso=.04)
    for s in (-1, 1): palla(mat('#fffbe8', .2, emit='#fff0b8', forza=2), (1.75, s * .36, .5), .1)
def traghetto():
    n = mat('#24222c', .5); c = mat('#f1e7d0', .6); l = mat('#a9794a', .7, grana=.15); P = [(-1.5, -.5), (.7, -.56), (1.65, 0), (.7, .56), (-1.5, .5)]
    poligono(n, P, .55, (0, 0, 0), smusso=.08); poligono(l, [(x * .92, y * .84) for x, y in P], .06, (0, 0, .53), smusso=.02); poligono(mat('#6b3fc0', .5), [(x * 1.02, y * 1.04) for x, y in P], .09, (0, 0, .38), smusso=.02)
    cubo(c, (-.4, 0, .86), (1.2, .72, .6), smusso=.07); cubo(n, (-.4, 0, 1.2), (1.34, .84, .1), smusso=.04); cil(n, (-.72, 0, 1.55), .18, .7, 20); cil(mat('#6b3fc0', .5), (-.72, 0, 1.68), .19, .16, 20)
    for i in range(3):
        for s in (-1, 1): cil(mat('#ffe9a0', .4, emit='#ffcf5a', forza=1.4), (-.8 + i * .4, s * .365, .9), .1, .03, 16, rot=(P2, 0, 0))
    palla(mat('#ffe9a0', .4, emit='#ffcf5a', forza=3), (1.1, 0, .8), .11); cil(n, (1.1, 0, .66), .04, .24, 8)
MEZZI = [('taxi', taxi, 4.0), ('bus', bus, 4.0), ('metro', metro, 4.0), ('black', traghetto, 4.0)]
def monta(fn, a):
    prima = set(bpy.data.objects); fn(); e = bpy.data.objects.new('perno', None); bpy.context.scene.collection.objects.link(e)
    for o in set(bpy.data.objects) - prima - {e}: o.parent = e
    e.rotation_euler = (0, 0, a); return e
if 'pedine' in COSA:
    for k in (1, 2, 3, 4, 5, 0): figura(k)
if 'mezzi' in COSA:
    C = 104; foglio = Image.new('RGBA', (C * 16, C * 4)); sc = None
    for r, (nome, fn, sca) in enumerate(MEZZI):
        sc = scena(C, C, 32); luce(); e = monta(fn, 0); camera(56, sca, (0, 0, .7)); sc.render.image_settings.file_format = 'PNG'
        for d in range(16):
            e.rotation_euler = (0, 0, d * math.pi / 8); sc.render.filepath = '/tmp/mz.png'; bpy.ops.render.render(write_still=True); foglio.paste(Image.open('/tmp/mz.png').convert('RGBA'), (C * d, C * r))
    foglio.save(f'{OUT}/mezzi.webp', quality=82, method=6)
if 'biglietti' in COSA:
    for nome, fn, sca in MEZZI:
        sc = scena(264, 168, 48); luce(); monta(fn, math.radians(-28)); camera(17, 4.7 if nome == 'bus' else 4.0, (0, 0, {'bus': 1.12, 'black': .9}.get(nome, .72))); sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = '/tmp/bg.png'; bpy.ops.render.render(write_still=True)
        Image.open('/tmp/bg.png').save(f'{OUT}/b-{nome}.webp', quality=84, method=6)
