# I segnalini di Terre di Cascata in Blender: dischi di legno con la sagoma chiara dell'animale (d-), la loro stampa piatta sulle tessere (i-),
# la pigna, le scene delle carte dei punti (c-) e la carta topografica del tavolo. Uso: pezzi.py CARTELLA [nome ...]
# Le sagome nascono dagli animali modellati in tools/accordi3d/animali.py, visti di fianco (il falco dall'alto): niente è ricalcato.
import sys, os, math, random, bpy, bmesh
QUI = os.path.dirname(os.path.abspath(__file__))
for d in ('accordi3d', 'forgia3d'): sys.path.insert(0, os.path.join(QUI, '..', d))
sys.path.insert(0, QUI)
from mathutils import Vector
from PIL import Image, ImageDraw, ImageFilter, ImageChops
import numpy as np
from base import *
from base import _nuovo
from natura import tubo, curva
import animali as A
import terre as T
V = Vector
CHI = {'o': 'orso', 'a': 'cervo', 's': 'salmone', 'f': 'falco', 'v': 'volpe'}
COL = {'o': '#6b3f22', 'a': '#d9a526', 's': '#cf2f63', 'f': '#3f9fe0', 'v': '#ea6a1c'}
SCURO = {'o': '#57301a', 'a': '#c98f16', 's': '#b81f52', 'f': '#2a86cc', 'v': '#dd5510'}   # il legno sul bordo prende più luce
CREMA = '#fff3d6'
TMP = os.environ.get('TMPDIR', '/tmp')

def salmone():
    """corpo a fuso, mandibola a uncino, pinne e coda forcuta; nuota verso +x"""
    def pelle_(p, n): return '#f3d9cf' if n[2] < -.25 or p[2] < -.09 else '#7d9a8c' if p[2] > .1 else '#d8475f'
    A.pelle([('t', [(-.6, 0, .02), (-.35, 0, .0), (0, 0, 0), (.32, 0, .0), (.52, 0, -.01), (.66, 0, -.03)], [.055, .13, .19, .17, .12, .045])], pelle_, .018, ruvido=.35)
    for pts in ([(-.56, .05), (-.86, .27), (-.76, .02), (-.86, -.23), (-.56, -.03)], [(.04, .16), (-.1, .33), (-.2, .29), (-.22, .14)], [(-.34, .1), (-.44, .19), (-.44, .08)],
                [(.22, -.14), (.08, -.29), (.02, -.15)], [(-.2, -.13), (-.34, -.25), (-.36, -.1)]):
        poligono(mat('#b03a50', .4), [(x, z) for x, z in pts], .03, (0, .015, 0), rot=(math.pi / 2, 0, 0), smusso=.008)
    A.occhi(.5, .085, .035, .026, '#e8c23a')
    tubo([(.64, 0, -.05), (.57, .0, -.085), (.47, 0, -.08)], [.012, .02, .01], mat('#8c2c40', .4), 6)

def falco_volo():
    """ali spalancate viste dall'alto, testa verso +y"""
    m = mat('#8a5a34', .8); q = lambda P: poligono(m, P, .05, smusso=.01)
    ala = [(.05, .2), (.28, .33), (.55, .36), (.82, .24), (.99, .02), (.88, .06), (.9, -.09), (.76, -.02), (.75, -.17), (.62, -.07), (.58, -.2), (.44, -.08), (.3, -.14), (.1, -.16)]
    q(ala); q([(-x, y) for x, y in ala][::-1])
    q([(-.1, .24), (-.06, .4), (.0, .47), (.06, .4), (.1, .24), (.13, 0), (.09, -.24), (.2, -.52), (.07, -.56), (0, -.5), (-.07, -.56), (-.2, -.52), (-.09, -.24), (-.13, 0)][::-1])

def falco_aperto():
    barre = lambda p, n, i: '#5a3a24' if n[0] > .2 and p[2] < i['testa'].z - i['hr'] * 1.1 and A.macchie((p[0] * .4, p[1], p[2]), 22, .24, 2) else None
    A.uccello(dict(gamba=.14, corpo=(.3, .19, .2), piega=.6, collo=(.06, .24), testa=.15, rc=(.13, .11), becco=(.09, .045, '#3a3f4a'), becco_curvo=True, zampe='#f0b52a',
        col=A.penne('#9a6038', '#f3e2c0', '#6f8398', '#8a5230', '#6f8398', barre), ali='aperte', ala=('#a5673a', '#4a2d1c'), apertura=1.05, alzata=.62, iride='#1c1008', coda=.36))

def fai(a):
    if a == 's': salmone()
    elif a == 'f': A.fai('falco')
    else: A.fai(CHI[a])

def ingombro():
    P = [o.matrix_world @ V(c) for o in bpy.context.scene.objects if o.type == 'MESH' for c in o.bound_box]
    return [min(p[i] for p in P) for i in range(3)], [max(p[i] for p in P) for i in range(3)]

def sagoma(a, L=512):
    """maschera della sagoma, centrata e ingrandita fino a riempire un cerchio; gli occhi restano bucati"""
    path = os.path.join(TMP, 'cascata-sagoma-%s.png' % a)
    if not os.path.exists(path):
        sc = scena(700, 700, 8); sc.render.image_settings.color_mode = 'RGBA'
        falco_volo() if a == 'f' else pianta(lambda: fai(a), 0, 0, 1, -.62 if a == 'a' else 0)
        bpy.context.view_layer.update(); lo, hi = ingombro(); c = [(x + y) / 2 for x, y in zip(lo, hi)]
        if a == 'f': camera(90, 2.4, c)
        else: camera(0, max(hi[0] - lo[0], hi[2] - lo[2]) * 1.15, c)
        sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = path; bpy.ops.render.render(write_still=True)
    m = Image.open(path).getchannel('A').point(lambda v: 255 if v > 120 else 0)
    # un filo di spessore in più: le zampe e le corna si leggono anche a 20 px
    m = m.filter(ImageFilter.MaxFilter(11 if a in 'av' else 7)).filter(ImageFilter.GaussianBlur(3)).point(lambda v: 255 if v > 127 else 0)
    m = m.crop(m.getbbox()); ys, xs = np.nonzero(np.array(m)); cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2
    for _ in range(300):   # centro del cerchio più piccolo che la contiene
        d = (xs - cx) ** 2 + (ys - cy) ** 2; i = d.argmax(); cx += (xs[i] - cx) * .02; cy += (ys[i] - cy) * .02
    r = math.sqrt(((xs - cx) ** 2 + (ys - cy) ** 2).max()); k = L * .5 * .97 / r
    out = Image.new('L', (L, L)); out.paste(m.resize((round(m.width * k), round(m.height * k)), Image.LANCZOS), (round(L / 2 - cx * k), round(L / 2 - cy * k)))
    return out

def disco(a, cartella):
    """moneta di legno spessa, dipinta; la sagoma chiara è stampata sopra"""
    L = 512; sag = sagoma(a, 436); pieno = Image.new('RGB', (L, L), SCURO[a]); g = Image.new('L', (L, L)); g.paste(sag, ((L - 436) // 2,) * 2)
    pieno.paste(CREMA, mask=g); f = os.path.join(TMP, 'cascata-disco-%s.png' % a); pieno.save(f)
    scena(200, 224, 48)
    legno = mat(SCURO[a], .7, grana=.07, scala=4); H = .3
    cil(legno, (0, 0, H / 2), 1, H, 96, smusso=.07, sc=(1, T.SY, 1))
    m = bpy.data.materials.new('faccia'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = .75; b.inputs['Specular IOR Level'].default_value = .2
    im = nt.nodes.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(f); nt.links.new(im.outputs['Color'], b.inputs['Base Color'])
    # venature: righe sottili lungo la fibra
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (2, 26, 1); n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 2
    mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = .3
    nt.links.new(tc.outputs['UV'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], n.inputs['Vector']); nt.links.new(im.outputs['Color'], mx.inputs[6]); nt.links.new(n.outputs['Color'], mx.inputs[7]); nt.links.new(mx.outputs[2], b.inputs['Base Color'])
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('u'); vs = [bm.verts.new((math.cos(i * math.pi / 48) * .9, math.sin(i * math.pi / 48) * .9, 0)) for i in range(96)]; fc = bm.faces.new(vs)
    for l in fc.loops: l[uv].uv = (l.vert.co.x / 2 + .5, l.vert.co.y / 2 + .5)
    _nuovo('faccia', bm, m, loc=(0, 0, H + .002), sc=(1, T.SY, 1))
    toro(mat(SCURO[a], .6), (0, 0, H - .012), .915, .03, sc=(1, T.SY, 1))
    T.luci(); camera(T.INCL, 2.26, (0, 0, .13)); scatta(os.path.join(cartella, 'd-%s.webp' % a), 90)

def stampa(a, cartella):
    """l'animale che una tessera accoglie: tondo piatto con filo chiaro"""
    L = 384; im = Image.new('RGBA', (L, L)); d = ImageDraw.Draw(im); d.ellipse((2, 2, L - 3, L - 3), fill=CREMA); d.ellipse((24, 24, L - 25, L - 25), fill=COL[a])
    s = sagoma(a, 324); im.paste(CREMA, ((L - 324) // 2,) * 2, s); im.resize((96, 96), Image.LANCZOS).save(os.path.join(cartella, 'i-%s.webp' % a), quality=90, method=6)

def pigna(cartella):
    """pigna di legno: scaglie a spirale, piccola e lucida"""
    scena(144, 160, 48)
    n = 74; col = ('#a5642c', '#b8743a', '#8f5222')
    palla(mat('#5e3414', .9), (0, 0, .62), 1, sc=(.3, .3, .56), sub=4)
    for i in range(n):
        t = i / n; z = .06 + t * 1.16; r = .5 * math.sin((.17 + .77 * t) * math.pi) ** .75 * (1.1 - .3 * t); a = i * 2.39996
        palla(mat(col[i % 3], .5, grana=.12, scala=6), (math.cos(a) * r, math.sin(a) * r, z), 1, sc=(.15 - .05 * t, .15 - .05 * t, .055), rot=(0, -.5 - t * .5, a), sub=3)
    tubo([(0, 0, 1.2), (.02, 0, 1.33), (.08, 0, 1.4)], [.045, .04, .045], mat('#6e4420', .9), 8)
    for x, r in ((.17, .5), (.3, .9)):
        tubo([(.06, 0, 1.33), (x, -.05, 1.42), (x + .22, -.06, 1.3 + (r - .5) * .3)], [.02, .055, .008], mat('#4f9a3a', .7), 8)
    for o in bpy.context.scene.objects:
        o.select_set(True)
    T.luci(); camera(28, 1.72, (.06, 0, .72)); scatta(os.path.join(cartella, 'pigna.webp'), 90)

# ---------------- scene delle carte ----------------
def pianta(fa, x, y, k, giro=0):
    ob = bpy.context.scene.collection.objects; prima = set(ob); fa(); nuovi = set(ob) - prima
    p = bpy.data.objects.new('perno', None); ob.link(p)
    for o in nuovi:
        if o.parent is None: o.parent = p
    p.location = (x, y, 0); p.scale = (k,) * 3; p.rotation_euler = (0, 0, giro); return p
def bosco(r, n, y0, y1, k=1):
    for i in range(n):
        x = r.uniform(-2.6, 2.6); y = r.uniform(y0, y1); T.copia('abete', T.abete, (x, y / T.SY, 0), r.uniform(.7, 1.1) * k, r.uniform(0, 6), mat(('#1f6140', '#2c7a48', '#256a35')[i % 3], .85, grana=.12, scala=3))
def erba(r, n, col, x0=-2.4, x1=2.4, y0=-1.1, y1=1.6, k=.2):
    for i in range(n): T.copia('ciuffo', T.ciuffo_, (r.uniform(x0, x1), r.uniform(y0, y1) / T.SY, 0), r.uniform(k * .7, k * 1.25), r.uniform(0, 6), mat(col[i % len(col)], .85))
def carta(a, cartella):
    r = random.Random(ord(a)); T.rnd = random.Random(3); T._mesh.clear()
    scena(330, 220, 40)
    suolo_ = {'o': '#5f9d3a', 'a': '#dcb52c', 's': '#1b6fc6', 'f': '#a3a7ad', 'v': '#b9b23c'}[a]
    cil(mat(suolo_, .9 if a != 's' else .12, grana=.16, scala=1.6), (0, 2 if a != 'f' else .3, -.1), 5 if a != 'f' else 2.3, .2, 64, smusso=0)
    if a in 'av':
        for x, y, w, h, c in ((-2.2, 6, 2.4, 1.0, '#8cb08e'), (2, 6.4, 2.8, 1.4, '#a2c0ae')): palla(mat(c, .95), (x, y, -.2), 1, sc=(w, .7, h), sub=4)
    if a == 'o':
        bosco(r, 16, 1.6, 3.4, 1.15); erba(r, 90, ('#4f9f2e', '#93cf4c', '#3f8c2a')); pianta(lambda: A.fai('orso'), -.05, -.1, 1.45, -.55)
        for x, y, s in ((-1.75, .1, .3), (1.7, -.4, .22)): T.copia('masso1', lambda: T.masso(1), (x, y / T.SY, .05), s, 1, mat('#9aa0a8', .9, grana=.15, scala=2))
    if a == 'a':
        bosco(r, 7, 3, 4.2, .9); erba(r, 170, ('#fbe07c', '#ecc840', '#c9982a'), k=.24); pianta(lambda: A.fai('cervo'), -.1, -.1, 1.04, -.5)
    if a == 'v':
        bosco(r, 9, 2.4, 3.6, .95); erba(r, 130, ('#d8c94e', '#8fb23c', '#6f9d34'), k=.22); pianta(lambda: A.fai('volpe'), .12, -.1, 1.55, -.55)
        for i in range(5): T.copia('chioma%d' % (i % 3), lambda: T.chioma(i % 3), (r.uniform(-2.2, 2.2), r.uniform(.8, 1.3) / T.SY, .15), .25, 0, mat('#3b8c38', .9, grana=.2, scala=3))
    if a == 'f':
        for x, y, w, h in ((-2.2, 4.4, 1.3, 1.35), (2.1, 4.6, 1.5, 1.6), (.5, 5.6, 1.4, 1.05)): T.picco(x, y / T.SY, w, h, r.randrange(99), '#7d8592', .5); bpy.context.scene.collection.objects[-1].location.z = bpy.context.scene.collection.objects[-2].location.z = -.95
        T.copia('masso2', lambda: T.masso(2), (0, 0, .2), (1.1, .6, .4), .4, mat('#8d939d', .9, grana=.16, scala=2)); p = pianta(falco_aperto, 0, -.05, 1.2, -1.0); p.location.z = .3
        bosco(r, 5, .9, 1.5, .45)
    if a == 's':
        for x, y, w in ((-2.1, 2.4, 1.3), (2.0, 2.8, 1.5), (.2, 3.5, 1.7)): palla(mat('#5f9d3a', .95, grana=.12), (x, y, -.12), 1, sc=(w, .6, .55), sub=4)
        bosco(r, 9, 2.6, 3.6, .75)
        p = pianta(salmone, 0, 0, 1.5, -.35); p.rotation_euler = (0, -.42, -.35); p.location.z = .78
        for i in range(26):
            t = r.uniform(0, 6.3); d = r.uniform(.1, .75); palla(mat('#e4f6ff', .2, emit='#cfeeff', forza=.4), (-.75 + math.cos(t) * d, -.05 + math.sin(t) * d * .5, r.uniform(.02, .5) * (1 - d)), r.uniform(.025, .07), sub=2)
        for k in (.55, .85, 1.2): toro(mat('#bfe6fb', .3, emit='#bfe6fb', forza=.3), (-.75, -.05, .005), k, .018, sc=(1, .55, .3))
        for i in range(12): palla(mat('#8fd0fb', .3, emit='#8fd0fb', forza=.2), (r.uniform(-2.2, 2.2), r.uniform(-1, 1.6), 0), 1, sc=(.17, .02, .012), sub=2)
    sole(-42, 42, 3.4, (1, .95, .85), 6); sole(60, 25, .9, (.7, .8, 1), 25); sole(160, 30, 1.2, (1, .86, .6), 10)
    camera(17, 3.05, (0, 0, .82)); f = os.path.join(TMP, 'cascata-carta.webp'); scatta(f, 95)
    im = Image.open(f).convert('RGBA'); y = np.linspace(0, 1, im.height)[:, None, None]
    alto, basso = {'o': ((150, 200, 214), (226, 240, 214)), 'a': ((246, 190, 120), (255, 238, 190)), 's': ((126, 196, 236), (222, 242, 250)), 'f': ((112, 176, 230), (224, 238, 250)), 'v': ((240, 170, 130), (255, 232, 190))}[a]
    cielo = np.repeat(np.array(alto) * (1 - y) + np.array(basso) * y, im.width, 1).astype('uint8'); c = Image.fromarray(cielo, 'RGB').convert('RGBA'); c.alpha_composite(im)
    c.convert('RGB').save(os.path.join(cartella, 'c-%s.webp' % a), quality=84, method=6)

def tavolo(cartella):
    """la carta topografica sotto la valle: pergamena con curve di livello, ripetibile senza giunte"""
    L = 512; q = np.random.default_rng(5); y, x = np.mgrid[0:L, 0:L] / L * 2 * math.pi; h = np.zeros((L, L))
    for _ in range(26):
        a, b = q.integers(-3, 4, 2)
        if a or b: h += np.cos(a * x + b * y + q.uniform(0, 6.3)) / (a * a + b * b) ** .8
    h = (h - h.min()) / (h.max() - h.min()) * 13; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) / 2; gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / 2
    d = np.abs(h - np.round(h)) / (np.hypot(gx, gy) + 1e-4); forte = np.round(h) % 4 == 0; v = np.clip(1.25 - d + forte * .35, 0, 1) * np.where(forte, .34, .2)
    base = np.array((226, 214, 178.)); im = base * (1 + (h[..., None] / 13 - .5) * .07); im = im * (1 - v[..., None]) + np.array((140, 112, 66.)) * v[..., None]
    Image.fromarray(np.clip(im + q.normal(0, 1.6, (L, L, 1)), 0, 255).astype('uint8')).save(os.path.join(cartella, 'carta.webp'), quality=72, method=6)

PEZZI = {'pigna': pigna, 'carta': tavolo}
for a in CHI:
    PEZZI['d-' + a] = lambda c, a=a: disco(a, c); PEZZI['i-' + a] = lambda c, a=a: stampa(a, c); PEZZI['c-' + a] = lambda c, a=a: carta(a, c)
if __name__ == '__main__':
    os.makedirs(sys.argv[1], exist_ok=True)
    for n in sys.argv[2:] or PEZZI: PEZZI[n](sys.argv[1]); print('fatto', n, flush=True)
