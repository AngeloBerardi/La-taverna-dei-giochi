# I sei bicchieri: conici, un po' scanalati, orlo arrotolato e fascia intrecciata diversa per ogni giocatore.
# python3 tools/dudo3d/bicchieri.py assets/dudo   (SOLO=0,3 ne rifa' alcuni)  → bic0…bic5.webp, dieci figure in fila (2 righe da 5):
# 0 capovolto sul tavolo, 1-3 sollevato davanti (si sbircia), 4-7 si gira, 8 bocca in su, 9 rovesciato su un fianco (fuori dal gioco)
from comune import *
from motivi import fascia
import bmesh
from mathutils import Matrix, Vector
W, H = 220, 284
A = [0, 14, 28, 42, 70, 100, 130, 156, 180, None]
ALT, RB, RT = 1.42, .64, .455   # altezza, raggio alla bocca, raggio al fondo

def trama(i):
    im = Image.new('RGB', (1680, 720), COL[i][0]); f = fascia(i, 14, 12).resize((1680, 200), Image.LANCZOS)
    im.paste(f, (0, 330)); p = os.path.join(TMP, f'trama{i}.png'); im.save(p); return p

def bicchiere(i):
    n = 112; bm = bmesh.new(); uv = bm.loops.layers.uv.new()
    fuori = []                       # (raggio, z, scanalatura)
    for k in range(41):
        t = k / 40; r = RB + (RT - RB) * t; v = 1 - t; s = .016 if not (.24 < v < .77) else 0
        if .205 < v < .24 or .77 < v < .805: r += .018; s = 0
        fuori.append((r, .06 + (ALT - .13) * t, s, t))
    fuori += [(RT - .012, ALT - .035, 0, 1), (RT - .045, ALT - .008, 0, 1), (RT - .09, ALT, 0, 1), (RT - .13, ALT - .012, 0, 1), (RT - .15, ALT - .05, 0, 1), (0.001, ALT - .05, 0, 1)]
    dentro = [(RB - .05, .05), (RT - .04, ALT - .16), (RT - .1, ALT - .2), (.001, ALT - .2)]
    def anelli(prof, mt, rov):
        giri = []
        for q in prof:
            r, z = q[0], q[1]; s = q[2] if len(q) > 2 else 0
            giri.append([bm.verts.new(((r + s * math.cos(28 * 2 * math.pi * j / n)) * math.cos(2 * math.pi * j / n), (r + s * math.cos(28 * 2 * math.pi * j / n)) * math.sin(2 * math.pi * j / n), z)) for j in range(n)])
        for a in range(len(giri) - 1):
            for j in range(n):
                l = [giri[a][j], giri[a][(j + 1) % n], giri[a + 1][(j + 1) % n], giri[a + 1][j]]
                f = bm.faces.new(l[::-1] if rov else l); f.material_index = mt
                if not rov:
                    va, vb = 1 - prof[a][3], 1 - prof[a + 1][3]
                    for lp, (u, v) in zip(f.loops, [(j / n, va), ((j + 1) / n, va), ((j + 1) / n, vb), (j / n, vb)]): lp[uv].uv = (u, v)
    anelli(fuori, 0, False); anelli(dentro, 1, True)
    base, seg, _ = COL[i]
    o = ogg('bic', bm, [mat(base, .42, .16, trama(i)), mat('#3a2014', .8)])
    bpy.ops.mesh.primitive_torus_add(major_radius=RB - .012, minor_radius=.062, major_segments=96, minor_segments=16, location=(0, 0, .062)); t = bpy.context.object
    for p in t.data.polygons: p.use_smooth = True
    t.data.materials.append(mat(base, .4, .2)); t.parent = o
    return o, t

def posa(o, a):
    if a is None: R = Matrix.Rotation(math.radians(-14), 4, 'Z') @ Matrix.Rotation(math.radians(97.5), 4, 'Y') @ Matrix.Rotation(math.radians(70), 4, 'Z')
    else: R = Matrix.Rotation(math.radians(-a), 4, 'X') @ Matrix.Rotation(math.radians(8), 4, 'Z')
    pt = [R @ v.co for v in o.data.vertices] + [R @ Vector((.685 * math.cos(k * .1), .685 * math.sin(k * .1), z)) for k in range(63) for z in (.0, .06)]
    z = min(p.z for p in pt)
    if a is None: x = -(min(p.x for p in pt) + max(p.x for p in pt)) / 2; y = 0
    else: x = 0; y = (R @ Vector((0, .64, 0))).y; y = .64 - y if a <= 42 else -(min(p.y for p in pt) + max(p.y for p in pt)) / 2
    o.matrix_world = Matrix.Translation((x, y, -z)) @ R

for i in SOLO:
    scena(W, H, 44, .5); luci(2.6); camera(34, 2.74, (0, 0, .955)); o, _ = bicchiere(i)
    foglio = Image.new('RGBA', (W * 5, H * 2))
    for k, a in enumerate(A):
        if os.environ.get('POSE') and str(k) not in os.environ['POSE'].split(','): continue
        posa(o, a); bpy.context.view_layer.update(); foglio.paste(scatta(os.path.join(TMP, f'b{i}_{k}.png')), (W * (k % 5), H * (k // 5)))
    foglio.save(os.path.join(OUT, f'bic{i}.webp'), quality=84, method=6)
