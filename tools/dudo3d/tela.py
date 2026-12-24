# Il telo andino del tavolo: disegno nostro, filo per filo (strisce, scalette, croci e rombi a gradini), poi steso in Blender sulle assi di legno con le frange.
# python3 tools/dudo3d/tela.py assets/dudo [tel|pc|tv…]  → tavolo-tel.webp, tavolo-pc.webp, tavolo-tv.webp (tavolo intero) e assi.webp (solo legno, sfondo della pagina)
from comune import *
import numpy as np, bmesh, random
from mathutils import Vector, noise
NERO, GIALLO, ROSA, TURCHESE, ARANCIO, LANA, LANA2 = '#241a20', '#dfa62c', '#bb2a62', '#1b8580', '#cc5c24', '#e9d9b8', '#dcc79f'
def rgb(c): return [int(c[k:k + 2], 16) for k in (1, 3, 5)]
def scala(n, h, c, f):      # triangoli a gradini alti h, passo n
    return lambda x, y: c if abs((x % n) - n / 2 + .5) * 2 * h / n < (y // 2) * 2 + 1 else f
def rombo(n, h, c, d, f):
    def g(x, y):
        a = abs((x % n) - n // 2) // 2 * 2 + abs(y - h // 2) // 1
        return d if a < h * .22 else c if a < h * .62 else f
    return g
def croce(n, h, c, d, f):
    def g(x, y):
        a, b = abs((x % n) - n // 2), abs(y - (h - 1) / 2); u = h / 7
        return d if max(a, b) < u * .8 else c if (a < u * 3 and b < u * 1.2) or (a < u * 1.2 and b < u * 3) or (a < u * 2.1 and b < u * 2.1) else f
    return g
def tinta(c): return lambda x, y: c
FASCE = [(3, tinta(NERO)), (1, tinta(GIALLO)), (10, scala(14, 10, ROSA, NERO)), (1, tinta(GIALLO)), (2, tinta(TURCHESE)), (13, croce(20, 13, GIALLO, ROSA, TURCHESE)), (2, tinta(TURCHESE)), (1, tinta(LANA)),
         (2, tinta(NERO)), (4, tinta(ROSA)), (1, tinta(ARANCIO)), (9, rombo(16, 9, NERO, ROSA, GIALLO)), (1, tinta(ARANCIO)), (2, tinta(NERO)), (8, scala(12, 8, TURCHESE, LANA))]
def trama(nome, nx, ny, px=7):
    a = np.zeros((ny, nx, 3), np.float32); alt = sum(f[0] for f in FASCE)
    for y in range(ny):
        d = min(y, ny - 1 - y); k = 0
        for h, f in FASCE:
            if d < k + h: a[y] = [rgb(f(x, d - k)) for x in range(nx)]; break
            k += h
        else: a[y] = rgb(LANA2 if (d - k) % 14 in (6, 7) else LANA)
    rnd = np.random.default_rng(4); a *= 1 + rnd.normal(0, .035, (ny, nx, 1)) + rnd.normal(0, .03, (ny, 1, 1))
    b = np.repeat(np.repeat(a, px, 0), px, 1); yy, xx = np.mgrid[0:ny * px, 0:nx * px]
    # ogni filo passa sopra e sotto: gobba di luce sfalsata a righe alterne
    fa = (xx + (yy // px % 2) * px / 2) % px / px; fb = yy % px / px
    l = .74 + .34 * np.sin(np.pi * fa) ** .6 * np.sin(np.pi * fb) ** .6
    p = os.path.join(TMP, f'tela-{nome}.png'); Image.fromarray(np.clip(b * l[..., None], 0, 255).astype(np.uint8)).save(p); return p
def tela(nome, lx, ly, nx, ny):
    bm = bmesh.new(); uv = bm.loops.layers.uv.new(); GX, GY = 220, 150; V = []
    def z(x, y):    # il panno non e' mai piatto: onde larghe e qualche piega verso i bordi
        e = max(abs(x) / (lx / 2), abs(y) / (ly / 2)); return .05 + .05 * (noise.noise(Vector((x * .55, y * .6, 3))) + .6) * (.35 + e ** 3) + .02 * noise.noise(Vector((x * 1.7, y * 1.3, 9)))
    def orlo(x, y): return x + .05 * noise.noise(Vector((y * .9, x, 1))), y + .05 * noise.noise(Vector((x * .8, y, 5)))
    for j in range(GY + 1):
        for i in range(GX + 1):
            x, y = (i / GX - .5) * lx, (j / GY - .5) * ly; X, Y = orlo(x, y); V.append(bm.verts.new((X, Y, z(x, y))))
    for j in range(GY):
        for i in range(GX):
            q = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]; f = bm.faces.new([V[b * (GX + 1) + a] for a, b in q])
            for lp, (a, b) in zip(f.loops, q): lp[uv].uv = (a / GX, b / GY)
    o = ogg('tela', bm, mat(LANA, .95, 0, trama(nome, nx, ny))); m = o.modifiers.new('s', 'SOLIDIFY'); m.thickness = .035; m.offset = 1
    # frange ai due capi, un fiocco ogni pochi fili, del colore della striscia
    r = random.Random(7); mm = {}; n = int(ly / .085)
    img = np.asarray(Image.open(os.path.join(TMP, f'tela-{nome}.png')).resize((nx, ny), Image.BOX))
    for s in (-1, 1):
        for k in range(n):
            y = -ly / 2 + (k + .5) * ly / n; X, Y = orlo(s * lx / 2, y); c = img[min(ny - 1, int((1 - (k + .5) / n) * ny)), 2]; key = '#%02x%02x%02x' % tuple(int(v) // 24 * 24 for v in c)
            m = mm.setdefault(key, mat(key, .95)); cu = bpy.data.curves.new('f', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .024; sp = cu.splines.new('BEZIER'); sp.bezier_points.add(1)
            L = .34 + r.random() * .1; p, q = sp.bezier_points; p.co = (X - s * .03, Y, .07); q.co = (X + s * L, Y + r.uniform(-.09, .09), .03)
            p.handle_left = p.co; p.handle_right = p.co + Vector((s * .15, 0, .03)); q.handle_left = q.co + Vector((-s * .12, r.uniform(-.07, .07), .01)); q.handle_right = q.co; p.radius = 1; q.radius = .75
            f = bpy.data.objects.new('f', cu); bpy.context.scene.collection.objects.link(f); cu.materials.append(m)
def assi(alto=1.25):
    r = random.Random(3)
    for k in range(-14, 15):
        x = r.uniform(-6, 6)
        for sx in (-1, 1):
            m = mat('#6b4022', .55, .12); nt = m.node_tree; b = nt.nodes['Principled BSDF']; tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.5, 7, 7); mp.inputs['Location'].default_value = (r.random() * 50, r.random() * 50, 0)
            n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 2.2; n.inputs['Detail'].default_value = 7; n.inputs['Distortion'].default_value = .7
            ra = nt.nodes.new('ShaderNodeValToRGB'); t = r.uniform(.82, 1.12)
            for e, c in zip(ra.color_ramp.elements, ('#4a2a14', '#8a5830')): e.color = tuple(v * t for v in lin(c)[:3]) + (1,)
            ra.color_ramp.elements[0].position = .3; ra.color_ramp.elements[1].position = .72
            nt.links.new(tc.outputs['Object'], mp.inputs[0]); nt.links.new(mp.outputs[0], n.inputs['Vector']); nt.links.new(n.outputs['Fac'], ra.inputs[0]); nt.links.new(ra.outputs[0], b.inputs['Base Color'])
            bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
            for v in bm.verts: v.co.x *= 15.98; v.co.y *= alto - .03; v.co.z *= .3
            o = ogg('asse', bm, m, False); o.location = (x + sx * 8, k * alto, -.15); q = o.modifiers.new('b', 'BEVEL'); q.width = .03; q.segments = 2
def spara(nome, q):
    im = scatta(os.path.join(TMP, nome + '.png')).convert('RGB'); im.save(os.path.join(OUT, nome + '.webp'), quality=q, method=6)
CHI = {  # larghezza e altezza dell'immagine, telo, fili, inclinazione e larghezza inquadrata
 'tel': (800, 860, 8.0, 10.4, 170, 226, 62, 9.0), 'pc': (1560, 1000, 15.2, 11.2, 325, 240, 60, 16.7)}
if __name__ == '__main__':
    for nome in (sys.argv[2:] or ['tel', 'pc', 'tv', 'assi']):
        if nome == 'assi':
            scena(1400, 900, 24, .35); luci(1.5); camera(90, 16); assi(); spara('assi', 58)
        elif nome == 'tv':
            scena(1520, 900, int(os.environ.get('CAMPIONI', 32)), .5); luci(2.3); assi(); tela('tv', 13.9, 13.0, 286, 262); o = camera(47, 10); o.data.type = 'PERSP'; o.data.lens = 60
            a = math.radians(47); d = 29.5; o.location = (0, -.6 - d * math.cos(a), d * math.sin(a)); spara('tavolo-tv', 62)
        else:
            w, h, lx, ly, nx, ny, inc, larga = CHI[nome]; scena(w, h, 36, .5); luci(2.3); assi(); tela(nome, lx, ly, nx, ny)
            camera(inc, larga * max(1, h / w)); spara('tavolo-' + nome, 62)
