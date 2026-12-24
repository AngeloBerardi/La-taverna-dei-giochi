# Azulejos in Blender (bpy): piastrelle smaltate, fabbriche, sacchetto, plancia, caselle, cubetto e tavolo di legno.
#   python3 tools/azulejos3d/pezzi.py assets/azulejos [nome…]     senza nomi li rifà tutti (~8 minuti su due processori)
import os, sys, math
import bpy, bmesh
import numpy as np
QUI = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [QUI, os.path.join(QUI, '..', 'forgia3d')]
import base, motivi
from base import scena, mat, cubo, cil, toro, sole, camera, lin, _nuovo
from mathutils import Vector, noise

INCL = 70                 # stessa inclinazione della camera per tutti i pezzi: si vede il dorso davanti
OUT = sys.argv[1] if __name__ == '__main__' else ''

def luci(forza=1.75, amb=.5):
    """sole caldo da in alto a sinistra e un pannello morbido che si specchia nello smalto"""
    w = bpy.context.scene.world.node_tree.nodes['Background']; w.inputs[0].default_value = (.80, .87, 1, 1); w.inputs[1].default_value = amb
    sole(-142, 60, forza, (1, .95, .86), 7)
    d = bpy.data.lights.new('p', 'AREA'); d.shape = 'RECTANGLE'; d.size = 3.4; d.size_y = 1.5; d.energy = 160; d.color = (1, .98, .94)
    o = bpy.data.objects.new('p', d); bpy.context.scene.collection.objects.link(o)
    o.location = (-2.1, 4.1, 7.6); o.rotation_euler = (Vector((0, 0, 0)) - o.location).to_track_quat('-Z', 'Y').to_euler()

def ombra(z=0, r=6):
    bpy.ops.mesh.primitive_plane_add(size=r * 2, location=(0, 0, z)); bpy.context.object.is_shadow_catcher = True

def immagine(nome, a, dati=False):
    h, w = a.shape[:2]; im = bpy.data.images.new(nome, w, h, float_buffer=dati)
    if dati: im.colorspace_settings.name = 'Non-Color'
    q = np.ones((h, w, 4), np.float32); q[..., :3] = a[..., None] if a.ndim == 2 else a
    im.pixels.foreach_set(q[::-1].ravel()); im.pack(); return im

def dipinto(nome, motivo, ruvido=.3, smalto=1.0, fondo=.06, scala=1.0, cupola=0.0, ripeti=False, sbiadito=0.0):
    """materiale col motivo steso dall'alto (coordinate dell'oggetto, un'unità = una faccia) e il suo rilievo"""
    col, alt = motivo; m = bpy.data.materials.new(nome); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; L = nt.links.new
    if sbiadito: col = col * (1 - sbiadito) + np.array(motivi.rgb('#efe2c4'), np.float32) / 255 * sbiadito
    if cupola:
        n = alt.shape[0]; g = np.abs(np.linspace(-1, 1, n)) ** 2.6; alt = alt - cupola * (g[None] + g[:, None])
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Location'].default_value = (.5, .5, 0); mp.inputs['Scale'].default_value = (scala, scala, scala)
    L(tc.outputs['Object'], mp.inputs['Vector'])
    def tex(im):
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = im; t.interpolation = 'Cubic'; t.extension = 'REPEAT' if ripeti else 'EXTEND'; L(mp.outputs['Vector'], t.inputs['Vector']); return t
    L(tex(immagine(nome + 'c', col)).outputs['Color'], b.inputs['Base Color'])
    if fondo:
        bu = nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = 1; bu.inputs['Distance'].default_value = fondo
        L(tex(immagine(nome + 'h', alt, True)).outputs['Color'], bu.inputs['Height']); L(bu.outputs['Normal'], b.inputs['Normal'])
        if smalto: L(bu.outputs['Normal'], b.inputs['Coat Normal'])
    b.inputs['Roughness'].default_value = ruvido; b.inputs['Coat Weight'].default_value = smalto; b.inputs['Coat Roughness'].default_value = .09
    return m

def piastrella(m, rot=0, alto=.34, loc=(0, 0)):
    o = cubo(m, (loc[0], loc[1], alto / 2), (1, 1, alto), rot=(0, 0, math.radians(rot)), smusso=.075, seg=6)
    for p in o.data.polygons: p.use_smooth = True
    return o

def scatta(nome, qualita=90, sfuma=0):
    """scatta e, se c'è un'ombra portata, la fa svanire prima del bordo dell'immagine"""
    f = os.path.join(OUT, nome + '.webp'); base.scatta(f, qualita if not sfuma else 100)
    if sfuma:
        from PIL import Image
        a = np.asarray(Image.open(f).convert('RGBA')).copy(); h, w = a.shape[:2]
        gx = np.clip(np.minimum(np.arange(w), np.arange(w)[::-1]) / (w * sfuma), 0, 1); gy = np.clip(np.minimum(np.arange(h), np.arange(h)[::-1]) / (h * sfuma), 0, 1)
        buio = a[..., :3].max(-1) < 14; a[..., 3] = np.where(buio, a[..., 3] * np.minimum(gx[None], gy[:, None]), a[..., 3]); Image.fromarray(a).save(f, quality=qualita, method=6)
    print('fatto', nome, flush=True)

GIRI = [-13, 8, 19]
def tessera(k, motivo):
    """la piastrella dritta per plance e muro (-d) e tre pose storte per fabbriche e centro (-0, -1, -2)"""
    for nome, rot in [('d', 0)] + [(str(i), g) for i, g in enumerate(GIRI)]:
        scena(176 if nome == 'd' else 208, 176 if nome == 'd' else 208, 96); luci(); ombra()
        piastrella(dipinto(k, motivo, cupola=.35), rot); camera(INCL, 1.2 if nome == 'd' else 1.5, (0, 0, .17)); scatta(f'{k}-{nome}', 90, .07)

def fabbrica():
    scena(400, 400, 96); luci(1.7); ombra()
    c, a = motivi.disco()
    m = dipinto('disco', (c, a), .55, .25, .05, .5)
    cil(m, (0, 0, .05), 1, .1, 128, smusso=.02, liscio=False); camera(INCL, 2.16, (0, 0, .05)); scatta('disco', 88, .05)

def casella(nome, motivo=None, fondo='#d8c39a', bordo='#a9824a'):
    """un incavo nel cartone con il filo d'oro bruno intorno; dentro, tinta unita o la stampa sbiadita del motivo"""
    scena(144, 144, 96); luci(1.7, .55)
    f = dipinto('stampa', motivo, .7, 0, 0, 1 / .9, sbiadito=.56) if motivo else mat(fondo, .8, grana=.05, scala=9)
    cubo(f, (0, 0, -.08), (1.3, 1.3, .02), smusso=0); g = mat(bordo, .45, .25)
    for x, y, w, h, z in ((0, .5, 1.2, .1, -.02), (0, -.5, 1.2, .1, -.02), (.5, 0, .1, 1.2, -.024), (-.5, 0, .1, 1.2, -.024)): cubo(g, (x, y, z), (w, h, .1), smusso=.02)
    camera(90, 1, (0, 0, 0)); scatta(nome, 86)

def cubetto():
    scena(112, 112, 96); luci(3, .8); ombra(); cubo(mat('#26211f', .35, grana=.12, scala=5), (0, 0, .5), (1, 1, 1), rot=(0, 0, math.radians(24)), smusso=.07, seg=4); camera(52, 2.1, (0, 0, .42)); scatta('cubo', 88, .1)

def sacchetto():
    """sacchetto di tela stampata: tornito, con le pieghe che si stringono al collo, il cordone e la bocca che si riapre"""
    scena(400, 440, 110); luci(1.75, .5); ombra()
    prof = [(0, .02), (.55, .0), (.86, .07), (1.0, .28), (1.02, .55), (.95, .85), (.78, 1.13), (.55, 1.34), (.36, 1.47), (.29, 1.56), (.30, 1.63), (.40, 1.74), (.54, 1.88), (.60, 1.97), (.56, 1.98), (.42, 1.86), (.2, 1.7), (0, 1.62)]
    P = []
    for i in range(len(prof) - 1):
        for j in range(5): t = j / 5; P.append((prof[i][0] * (1 - t) + prof[i + 1][0] * t, prof[i][1] * (1 - t) + prof[i + 1][1] * t))
    P = [tuple(sum(P[max(0, min(len(P) - 1, i + d))][k] for d in range(-3, 4)) / 7 for k in (0, 1)) for i in range(len(P))]
    N = 220; bm = bmesh.new(); uv = bm.loops.layers.uv.new('u'); an = []
    for r, z in P:
        riga = []
        for j in range(N):
            a = 2 * math.pi * j / N; k = max(0, min(1, (z - .55) / .9)); v = Vector((math.cos(a), math.sin(a), z))
            pieghe = .13 * k * (math.sin(a * 13 + noise.noise(v * 1.3) * 2.2) * .7 + math.sin(a * 21 + 1) * .3); molle = noise.noise(v * 1.7) * .07 * (1 - k * .6)
            R = r * (1 + pieghe + molle); riga.append(bm.verts.new((math.cos(a) * R, math.sin(a) * R * .94, max(0, z + noise.noise(v * 2.3) * .05 * min(1, z * 3)))))
        an.append(riga)
    lung = 0
    for i in range(len(an) - 1):
        d = math.dist(P[i], P[i + 1])
        for j in range(N):
            f = bm.faces.new((an[i][j], an[i][(j + 1) % N], an[i + 1][(j + 1) % N], an[i + 1][j]))
            for l, (x, y) in zip(f.loops, ((j, lung), (j + 1, lung), (j + 1, lung + d), (j, lung + d))): l[uv].uv = (x / N * 9, y * 1.45)
        lung += d
    m = dipinto('stoffa', motivi.stoffa(), .85, 0, 0, ripeti=True); nt = m.node_tree; b = nt.nodes['Principled BSDF']
    u = nt.nodes.new('ShaderNodeUVMap'); u.uv_map = 'u'
    for n in list(nt.nodes):
        if n.type == 'TEX_IMAGE': nt.links.new(u.outputs['UV'], n.inputs['Vector'])
    b.inputs['Sheen Weight'].default_value = .3; bmesh.ops.recalc_face_normals(bm, faces=bm.faces); _nuovo('sacco', bm, m, liscio=True)
    c = mat('#b8862f', .6, grana=.2, scala=30); toro(c, (0, 0, 1.55), .325, .045); toro(c, (0, 0, 1.62), .33, .04, rot=(.1, .05, 0))
    from natura import tubo, curva
    for s in (-1, 1):
        tubo(curva((s * .1, -.34, 1.56), (s * .3, -.62, 1.5), (s * .42, -.92, 1.1), (s * .30, -1.04, .82), 14), [.032] * 15, c, 10); base.palla(c, (s * .30, -1.05, .77), .07)
    camera(34, 2.75, (0, 0, .92)); scatta('sacchetto', 86, .1)

def plancia():
    """la plancia di cartone color crema: fregio bruno e oro, angoli a voluta; si usa come cornice a nove riquadri"""
    W, H = 720, 540; scena(W, H, 72); luci(1.75, .6)
    from PIL import Image, ImageDraw, ImageFilter
    k = 3; im = Image.new('RGB', (W * k, H * k), motivi.rgb('#f3e7cb')); al = Image.new('L', im.size, 128); d = ImageDraw.Draw(im); e = ImageDraw.Draw(al); O, B = motivi.rgb('#b98f4e'), motivi.rgb('#2f62ad')
    def riq(m, w, c, r, h=200):
        for D, f in ((d, c), (e, h)): D.rounded_rectangle([m * k, m * k, (W - m) * k, (H - m) * k], r * k, outline=f, width=int(w * k))
    riq(12, 13, O, 20); riq(16, 5, motivi.rgb('#e3c68c'), 17); riq(33, 3, B, 8)
    for cx, cy, sx, sy in ((0, 0, 1, 1), (W, 0, -1, 1), (0, H, 1, -1), (W, H, -1, -1)):
        ce = lambda x, y, r, c, h=210: [D.ellipse([(cx + sx * x - r) * k, (cy + sy * y - r) * k, (cx + sx * x + r) * k, (cy + sy * y + r) * k], fill=f) for D, f in ((d, c), (e, h))]
        ce(30, 30, 25, O); ce(30, 30, 20, motivi.rgb('#f7ecd2')); ce(30, 30, 16, B)
        for a in range(4): q = a * math.pi / 2; ce(30 + math.cos(q) * 8, 30 + math.sin(q) * 8, 6.5, motivi.rgb('#f7ecd2'))
        ce(30, 30, 4, motivi.rgb('#e0982a'))
    rng = np.random.default_rng(3); gr = np.asarray(Image.fromarray((rng.random((H // 2, W // 2)) * 255).astype('uint8')).resize((W, H), Image.BICUBIC), np.float32) / 255
    c = np.asarray(im.resize((W, H), Image.LANCZOS), np.float32) / 255 * (.972 + .045 * gr[..., None]); a = np.asarray(al.filter(ImageFilter.GaussianBlur(3)).resize((W, H)), np.float32) / 255 + gr * .02
    m = dipinto('carta', (c, a), .7, 0, .03); mp = [n for n in m.node_tree.nodes if n.type == 'MAPPING'][0]; mp.inputs['Scale'].default_value = (1 / 4, 1 / 3, 1)
    cubo(m, (0, 0, .05), (4, 3, .1), smusso=.03); camera(90, 4, (0, 0, 0)); scatta('plancia', 84)

def tavolo():
    """assi di legno caldo viste dall'alto, con venature e fughe; in mezzo un po' più chiaro"""
    scena(1600, 1000, 40); w = bpy.context.scene.world.node_tree.nodes['Background']; w.inputs[0].default_value = (1, .93, .82, 1); w.inputs[1].default_value = .75; sole(-50, 40, 1.9, (1, .9, .74), 10)
    y = -5.4; i = 0
    while y < 5.4:
        h = 1.02 + .22 * math.sin(i * 2.7); x = -8.6 + (i * 2.9) % 3.4 - 3.4; j = 0
        while x < 8.6:
            L = 5.2 + 1.3 * math.sin(i * 1.9 + j * 2.3); q = i * 13.7 + j * 5.1; m = bpy.data.materials.new('asse'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; K = nt.links.new
            tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Location'].default_value = (q, q * 1.7, 0); mp.inputs['Scale'].default_value = (.38, 5.2, 1); K(tc.outputs['Object'], mp.inputs[0])
            n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1.5; n.inputs['Detail'].default_value = 9; n.inputs['Roughness'].default_value = .62; n.inputs['Distortion'].default_value = .7; K(mp.outputs[0], n.inputs['Vector'])
            r = nt.nodes.new('ShaderNodeValToRGB'); t = .92 + .16 * math.sin(q * 3.1); K(n.outputs['Fac'], r.inputs[0])
            r.color_ramp.elements[0].position = .3; r.color_ramp.elements[1].position = .72
            for e, c in zip(r.color_ramp.elements, ('#8a5227', '#c08545')): e.color = tuple(min(1, v * t) for v in lin(c)[:3]) + (1,)
            K(r.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .5
            bu = nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .35; bu.inputs['Distance'].default_value = .03; K(n.outputs['Fac'], bu.inputs['Height']); K(bu.outputs[0], b.inputs['Normal'])
            cubo(m, (x + L / 2, y + h / 2, 0), (L - .025, h - .025, .3), smusso=.03); x += L; j += 1
        y += h; i += 1
    cubo(mat('#3a1f0e'), (0, 0, -.2), (20, 14, .1)); camera(90, 16); scatta('tavolo', 78)

TUTTI = {'disco': fabbrica, 'cubo': cubetto, 'sacchetto': sacchetto, 'plancia': plancia, 'tavolo': tavolo, 'uno': lambda: tessera('uno', motivi.uno()),
         'vuota': lambda: casella('vuota'), 'terra': lambda: casella('terra', None, '#e2b59b', '#9c4a34')}
for _i, _f in enumerate(motivi.COLORI):
    TUTTI[f't{_i}'] = lambda i=_i, f=_f: tessera(f't{i}', f()); TUTTI[f'm{_i}'] = lambda i=_i, f=_f: casella(f'm{i}', f())

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for n in sys.argv[2:] or TUTTI: TUTTI[n]()
