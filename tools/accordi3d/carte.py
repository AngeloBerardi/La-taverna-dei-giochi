# I ritratti di Armonie: per ogni carta l'abitante sulla plancia (a-nome, figurina da posare sulla casella) e la sua
# scena di casa (k-nome, l'illustrazione della carta, con quello che il suo schema chiede). Uso: carte.py CARTELLA [a-|k-][nome ...]
# Lo schema di ogni carta si legge dal motore, così disegni e regole non possono dire cose diverse.
import os, sys, math, random, json, subprocess, bpy, bmesh
QUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, QUI)
sys.path.insert(0, os.path.join(QUI, '..', 'forgia3d'))
from mathutils import Vector
from PIL import Image
from base import *
from base import _nuovo
from natura import tubo, curva
import terreno as T
import animali as A

V = Vector

def schemi():
    js = "const A=require('./src/js/motori/38-accordi.js');console.log(JSON.stringify(Object.fromEntries(Object.values(A.CARDS).map(c=>[c.id,{k:c.k,n:(c.pat||[]).map(x=>x[2])}]))))"
    return json.loads(subprocess.check_output(['node', '-e', js], cwd=os.path.join(QUI, '..', '..')))

def posa(fa, loc=(0, 0, 0), scala=1.0, rot=0.0):
    """costruisce con fa() e sposta, gira e ridimensiona il tutto insieme"""
    col = bpy.context.scene.collection.objects
    prima = set(col); fa(); nuovi = set(col) - prima
    perno = bpy.data.objects.new('perno', None); col.link(perno)
    for o in nuovi:
        if o.parent is None: o.parent = perno
    perno.location = loc; perno.scale = (scala,) * 3; perno.rotation_euler = (0, 0, rot)
    bpy.context.view_layer.update()
    return nuovi

def ingombro(oggetti):
    punti = [o.matrix_world @ V(c) for o in oggetti if o.type == 'MESH' for c in o.bound_box]
    lo = V((min(p.x for p in punti), min(p.y for p in punti), min(p.z for p in punti)))
    hi = V((max(p.x for p in punti), max(p.y for p in punti), max(p.z for p in punti)))
    return lo, hi

def luci():
    sole(-38, 42, 3.2)
    sole(58, 20, 1.0, (.68, .76, 1.0), 25)
    sole(150, 30, 1.6, (1.0, .86, .6), 10)   # controluce caldo: stacca la sagoma dal fondo

VOLANO = {'rondine', 'pipistrello', 'ape', 'farfalla', 'trota', 'lucciola'}
GIRO = {'gufo': -1.25, 'allocco': -1.25, 'aquila': -1.05, 'rondine': -1.0, 'pipistrello': -1.35, 'farfalla': -1.35, 'ape': -.75, 'trota': -.3, 'ninfea': -1.0, 'cervovolante': -.55, 'salamandra': -.45, 'tritone': -.45}

def giro(nome):
    if nome in A.SCIARPE or nome in A.FOLLETTI: return -1.15
    return GIRO.get(nome, -.66)

def figurina(nome, cartella):
    """l'abitante sulla plancia: un dischetto d'ambra (il cubetto) e sopra lui, in posa"""
    scena(168, 168, 36)
    ch = A.SCIARPE.get(nome)
    obj = posa(lambda: A.fai(nome), rot=giro(nome))
    lo, hi = ingombro(obj)
    base = .1
    for o in [o for o in bpy.context.scene.collection.objects if o.name.startswith('perno')]: o.location.z += base - max(0, lo.z) * (nome not in VOLANO - {'trota'})
    bpy.context.view_layer.update(); lo, hi = ingombro(obj)
    cx, cy = (lo.x + hi.x) / 2, (lo.y + hi.y) / 2
    col = '#c7a6f0' if nome in A.FOLLETTI else '#d9c79a' if ch else '#f2a52e'
    # la riquadratura: il dischetto sta sempre alla stessa altezza dal bordo di sotto, così la vista lo posa senza conti
    i = math.radians(30)
    alto = hi.z * math.cos(i) + max(0, hi.y - cy) * math.sin(i)
    lato = max(1.15, (hi.x - lo.x) * 1.08, alto / .71)
    r = lato * .34
    cil(mat(col, .25, .15, emit=col, forza=.12), (cx, cy, .05), r, .1, 40, smusso=.025)
    ombra = bmesh.new(); bmesh.ops.create_circle(ombra, cap_ends=True, segments=48, radius=lato * .42)
    o = _nuovo('terra', ombra, mat('#ffffff', 1), loc=(cx, cy, -.004)); o.is_shadow_catcher = True
    luci()
    camera(30, lato, (cx, cy, lato * .27 / math.cos(i)))
    path = os.path.join(cartella, 'a-' + nome + '.webp')
    scatta(path, 88); T.pulisci(path, 88)

# ---------------- la scena di casa ----------------
def colline(seme):
    r = random.Random(seme)
    for i, (x, y, rx, h, col) in enumerate(((-2.0, 4.6, 2.0, 1.15, '#8fc0a0'), (1.7, 5.2, 2.4, 1.5, '#a4cdb8'), (.2, 3.8, 1.7, .7, '#86bc72'), (2.7, 3.4, 1.3, .8, '#76ae62'), (-2.7, 3.0, 1.2, .65, '#76ae62'))):
        palla(mat(col, .95, grana=.06, scala=2), (x + r.uniform(-.3, .3), y, -.15), 1, sc=(rx, .8, h * r.uniform(.85, 1.15)), sub=4)

def terra(col='#79b845', col2='#8cc850'):
    cil(mat(col, .9, grana=.14, scala=2.2), (0, 1.0, -.15), 3.2, .3, 48, smusso=.08)

def prato_fitto(seme, n=70, evita=()):
    r = random.Random(seme)
    for i in range(n):
        x, y = r.uniform(-2.1, 2.1), r.uniform(-1.3, 2.2)
        if any((x - a) ** 2 + (y - b) ** 2 < d * d for a, b, d in evita): continue
        T.ciuffo(x, y, 0, r.uniform(.08, .17), ('#5f9d34', '#9ad35c', '#6fae3a')[i % 3], i)
    for i in range(14):
        x, y = r.uniform(-1.9, 1.9), r.uniform(-1.1, 1.6)
        if any((x - a) ** 2 + (y - b) ** 2 < d * d for a, b, d in evita): continue
        T.fiorellino(x, y, 0, ('#ffffff', '#ffd93d', '#ff9ec4', '#c9a8ff')[i % 4])

def stagno(x, y, rx, ry):
    cil(mat('#d9c58c', .95, grana=.12, scala=6), (x, y, .004), 1, .012, 48, smusso=0, sc=(rx + .12, ry + .12, 1))
    cil(mat('#46b0e4', .08, .25, grana=.06, scala=2), (x, y, .016), 1, .014, 48, smusso=0, sc=(rx, ry, 1))
    r = random.Random(int(rx * 100))
    for i in range(7):
        a = r.uniform(0, 6.3); d = r.uniform(.3, .85); px, py = x + math.cos(a) * rx * d, y + math.sin(a) * ry * d
        tubo([(px - .16, py, .03), (px - .08, py - .02, .03), (px, py - .025, .03), (px + .08, py - .02, .03), (px + .16, py, .03)], [.004, .012, .015, .012, .004],
             mat('#e6f8ff', .3, emit='#c8ecff', forza=.6), 5)

def canne(x, y, seme):
    r = random.Random(seme)
    for i in range(9):
        px = x + r.uniform(-.25, .25); py = y + r.uniform(-.12, .12); h = r.uniform(.4, .85)
        cil(mat('#6e9a34', .85), (px, py, h / 2), .018, h, 6, r2=.006, rot=(0, r.uniform(-.16, .16), 0), smusso=0)
        if i % 3 == 0: cil(mat('#7a4a22', .9), (px, py, h - .03), .042, .16, 8, smusso=.015)

def spighe(x, y, rx, seme, n=130):
    r = random.Random(seme)
    paglia, spiga = mat('#e2b13a', .8), mat('#f7cf4e', .7)
    for i in range(n):
        px, py = x + r.uniform(-rx, rx), y + r.uniform(-.35, .35)
        h = r.uniform(.34, .56); inc = r.uniform(.1, .3)
        cil(paglia, (px, py, h / 2), .01, h, 4, smusso=0, rot=(0, inc, 0))
        for k in range(3):
            palla(spiga, (px + math.sin(inc) * h * .5 + k * .026, py, h + k * .052), .034 - .005 * k, sc=(.85, .85, 1.8), sub=1, rot=(0, inc + .2, 0))

def ramo(x0, x1, y, z):
    pts = curva((x0, y + .1, z - .18), (x0 + (x1 - x0) * .35, y, z + .04), (x0 + (x1 - x0) * .7, y, z - .05), (x1, y - .05, z + .06), 12)
    tubo(pts, [.17 - .008 * i for i in range(13)], mat('#8b5a33', .95, grana=.28, scala=9), 12)
    r = random.Random(3)
    for i in (9, 11, 12):
        p = V(pts[i])
        for k in range(4):
            A.foglia((p.x, p.y + r.uniform(-.1, .1), p.z + .04), r.uniform(.2, .3), .11, (r.uniform(-.6, .6), r.uniform(-.9, .1), r.uniform(-1.2, 1.2)), ('#5fae3d', '#8cc850', '#3f8f34')[k % 3])

def scena_casa(nome, info, cartella):
    scena(330, 290, 36)
    need = info['n']
    acqua = 'b' in need; campi = 'y' in need; case = 'H' in need
    alberi = max([len(n) for n in need if n.endswith('v')] or [0])
    monti = max([len(n) for n in need if n[0] == 'g'] or [0])
    su = need[0] if need else 'y'
    z = 0.0; y0 = -.15; volo = nome in VOLANO
    colline(sum(map(ord, nome)))
    terra()
    # quello che lo schema chiede, dietro
    if monti:
        posa(lambda: T.monte(monti), (-1.15 if nome != 'aquila' else .95, 1.35, 0), 1.35 if monti > 1 else 1.1)
        if monti > 1: posa(lambda: T.monte(monti - 1), (1.55, 2.3, 0), 1.0, 1.0)
    if alberi:
        posa(lambda: T.albero(alberi), (1.3, .95, 0), .95 if alberi > 2 else 1.05)
        if need.count(need[0]) > 1 or sum(n.endswith('v') for n in need) > 1 or not monti: posa(lambda: T.albero(alberi if sum(len(n) == alberi and n.endswith('v') for n in need) > 1 else max(1, alberi - 1)), (-1.45, 1.75, 0), .9, 2.0)
    if case:
        posa(lambda: T.casa('r' if nome in ('gatto', 'rondine') else 'm' if alberi else 'g'), (-1.15 if not monti else 1.25, 1.2 if not monti else 1.0, 0), 1.0, -.15)
        if need.count('H') > 1: posa(lambda: T.casa('g'), (1.3, 1.45, 0), .85, .2)
    if campi:
        spighe(1.25 if not alberi else -.2, 1.0 if not case else 1.5, .85, 3)
        spighe(-1.55, .5, .45, 5, 50)
    acq_davanti = acqua and su == 'b' or nome in ('martin', 'lontra', 'castoro', 'gabbiano')
    su_sasso = nome in ('gabbiano', 'salamandra')
    if acqua:
        if acq_davanti: stagno(0, -.15, 1.65, .85); canne(-1.35, .55, 2); canne(1.5, .35, 4)
        else: stagno(-1.0 if not monti else .9, .65, .95, .55); canne(-1.65 if not monti else 1.55, .85, 6)
    prato_fitto(sum(map(ord, nome)) + 1, 80, evita=((0, -.15, 1.7),) if acq_davanti else ((0, -.2, .55),))
    # il posto dell'abitante
    nel_bosco = nome in ('gufo', 'picchio', 'scoiattolo', 'allocco', 'ghiro', 'upupa', 'martin')
    nella_roccia = bool(monti) and nome in ('aquila', 'camoscio', 'stambecco', 'marmotta', 'orso', 'quarzo', 'lichene')
    if nel_bosco and nome != 'upupa':
        x0 = -1.3 if nome != 'picchio' else -.9
        cil(mat('#8b5a33', .95, grana=.28, scala=9), (x0 - .08, -.08, .29), .2, .6, 14, r2=.17, smusso=.03)
        cil(mat('#d9a86a', .9, grana=.2, scala=14), (x0 - .08, -.08, .6), .165, .03, 14, smusso=.008)
        ramo(x0, .5, -.2, .42); z = .5 if nome != 'martin' else .52
    elif nella_roccia and nome != 'orso' and nome != 'quarzo':
        for i, (x, yy, r_, h) in enumerate(((0, -.05, .9, .5), (-.6, -.2, .45, .32), (.62, -.25, .36, .26))):
            T.roccia(x, yy, -.02, r_, h, 31 + i, ('#8d96a4', '#737d8c', '#a9b0b8')[i])
        z = .5
    if acq_davanti and nome not in ('airone', 'fenicottero', 'gru', 'cicogna', 'trota', 'martin'):
        cil(mat('#3f9a44' if nome in ('rana', 'ninfea') else '#8b6a44', .7, grana=.15, scala=5), (0, -.25, .045), .68 if nome != 'lontra' else .75, .07, 32, smusso=.025, sc=(1, .72, 1)) if nome not in ('ninfea', 'gabbiano', 'salamandra', 'tartaruga') else None
        if su_sasso: T.roccia(0, -.2, -.02, .55, .3 if nome == 'gabbiano' else .24, 41)
        z = {'gabbiano': .27, 'salamandra': .22, 'ninfea': 0, 'tartaruga': -.04}.get(nome, .08)
    k = {'ape': 1.15, 'farfalla': 1.1, 'cervovolante': 1.2, 'rana': 1.35, 'salamandra': 1.15, 'tritone': 1.15, 'tartaruga': 1.2, 'trota': 1.25, 'orso': 1.02, 'cervo': .92,
         'capriolo': 1.0, 'airone': .95, 'fenicottero': .95, 'gru': .95, 'cicogna': .95, 'aquila': .95, 'rondine': 1.0, 'riccio': 1.3, 'pipistrello': 1.0}.get(nome, 1.12)
    if nome in A.FOLLETTI: k = 1.3 if nome != 'ninfea' else 1.25
    if nome in A.SCIARPE: k = 1.05
    if volo and nome != 'trota': z = .28 if nome in ('ape', 'farfalla') else .42
    if nome in ('ape', 'farfalla'):
        for i, (x, yy) in enumerate(((-.7, -.5), (.72, -.35), (.34, -.75))):
            tubo([(x, yy, 0), (x + .03, yy, .2 + .05 * i), (x, yy, .34 + .06 * i)], [.02, .017, .017], mat('#4f8a36', .9), 6)
            for q in range(6):
                a = q * math.pi / 3
                palla(mat(('#ff9ec4', '#ffffff', '#c9a8ff')[i], .5), (x + math.cos(a) * .09, yy + math.sin(a) * .09, .35 + .06 * i), .065, sc=(1, 1, .4), sub=2)
            palla(mat('#ffd34d', .4), (x, yy, .38 + .06 * i), .06, sub=2)
    if nome == 'trota':
        for i in range(16):
            r = random.Random(i)
            palla(mat('#d8f2ff', .1, emit='#c0e8ff', forza=.5), (-.6 + r.uniform(-.3, .3), y0 + r.uniform(-.3, .3), .05 + r.uniform(0, .3)), r.uniform(.02, .05), sub=2)
    posa(lambda: A.fai(nome), (0, y0 - .05, z), k, giro(nome))
    luci()
    alto_scena = 1.72 + (.22 if monti > 2 or alberi > 2 else 0) + (.12 if z > .3 else 0)
    camera(17, max(3.0, alto_scena * 1.62), (0, 0, .7 if alto_scena < 1.9 else .82))
    scatta(os.path.join(cartella, 'k-' + nome + '.webp'), 84)

if __name__ == '__main__':
    cartella = sys.argv[1]
    os.makedirs(cartella, exist_ok=True)
    S = schemi()
    richiesti = sys.argv[2:] or ['a-' + n for n in A.TUTTI] + ['k-' + n for n in A.TUTTI]
    for r in richiesti:
        tipo, nome = (r[0], r[2:]) if r[1] == '-' else ('*', r)
        if tipo in 'a*': figurina(nome, cartella); print('fatto a', nome, flush=True)
        if tipo in 'k*': scena_casa(nome, S[nome], cartella); print('fatto k', nome, flush=True)
