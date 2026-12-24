# I dadi dei sei colori: angoli tondi, segni incavati, sull'asso il nostro sole a otto punte (e' il jolly).
# python3 tools/dudo3d/dadi.py assets/dudo  → dadi0…dadi5.webp, 6 colonne (valore in alto 1-6) × 4 righe: tre angoli da fermo e una di dadi che ruzzolano
from comune import *
import bmesh
from mathutils import Matrix, Vector
P = 112
def dado(i):
    corpo, seg, sole = COL[i]; bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); o = ogg('d', bm, mat(corpo, .36, .25))
    b = o.modifiers.new('b', 'BEVEL'); b.width = .17; b.segments = 6
    ms, mo = mat(seg, .5), mat(sole, .4); pezzi = []
    def disco(r, sp, m, M):
        bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=12, radius=1); q = ogg('p', bm, m); q.parent = o; q.matrix_local = M @ Matrix.Diagonal((r, r, sp, 1)); pezzi.append(q)
    def stella(m, M):
        bm = bmesh.new(); vs = []
        for k in range(32):
            a = 2 * math.pi * k / 32; r = [.36, .285, .205, .285][k % 4]; vs.append(bm.verts.new((r * math.sin(a), r * math.cos(a), 0)))
        f = bm.faces.new(vs); e = bmesh.ops.extrude_face_region(bm, geom=[f])
        for v in e['geom']:
            if isinstance(v, bmesh.types.BMVert): v.co.z += .012
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); q = ogg('s', bm, m, False); q.parent = o; q.matrix_local = M @ Matrix.Translation((0, 0, -.004))
    R = Matrix.Rotation; G = math.radians
    # asse di ogni valore: 1 su, 6 giu', 2 davanti, 5 dietro, 3 a destra, 4 a sinistra
    F = {1: Matrix(), 6: R(G(180), 4, 'X'), 2: R(G(90), 4, 'X'), 5: R(G(-90), 4, 'X'), 3: R(G(90), 4, 'Y'), 4: R(G(-90), 4, 'Y')}
    c = .245; pos = {2: [(-c, c), (c, -c)], 3: [(-c, c), (0, 0), (c, -c)], 4: [(-c, c), (c, c), (-c, -c), (c, -c)]}
    pos[5] = pos[4] + [(0, 0)]; pos[6] = [(x, y) for x in (-c * .95, c * .95) for y in (-.27, 0, .27)]
    for v, M in F.items():
        T = M @ Matrix.Translation((0, 0, .5))
        if v == 1:
            stella(mo, T); disco(.115, .03, mat(corpo, .4), T); disco(.06, .038, ms, T)
        else:
            for x, y in pos[v]: disco(.098 if v == 6 else .108, .02, ms, T @ Matrix.Translation((x, y, 0)))
    return o, F
for i in SOLO:
    scena(P, P, 40, .55); luci(2.5); camera(60, 1.62, (0, 0, .43)); o, F = dado(i); foglio = Image.new('RGBA', (P * 6, P * 4)); G = math.radians
    for r in range(4):
        for v in range(1, 7):
            if r < 3:       # sui fianchi in vista mai il sole, che dall'alto si confonderebbe: si gira il dado sul posto
                su, lato, meglio = F[v].inverted(), -1 if r else 1, None
                for k in range(4):
                    K = Matrix.Rotation(G(90 * k), 4, 'Z') @ su
                    def verso(d): return max(F, key=lambda q: (K @ F[q] @ Vector((0, 0, 1))).dot(d))
                    a, b = verso(Vector((0, -1, 0))), verso(Vector((lato, 0, 0)))
                    if 1 not in (a, b) and (meglio is None or a < meglio[0]): meglio = (a, K)
                M = Matrix.Translation((0, 0, .5)) @ Matrix.Rotation(G([0, 17, 0][r]), 4, 'X') @ Matrix.Rotation(G([-16, 9, 27][r]), 4, 'Z') @ meglio[1]   # la riga 1 e' piegata verso chi guarda: per i dadi grandi e i tasti
            else: M = Matrix.Translation((0, 0, .62)) @ Matrix.Rotation(G(v * 61), 4, 'Z') @ Matrix.Rotation(G(38 + v * 9), 4, 'X') @ Matrix.Rotation(G(v * 47), 4, 'Y')
            o.matrix_world = M; bpy.context.view_layer.update(); foglio.paste(scatta(os.path.join(TMP, 'd.png')), (P * (v - 1), P * r))
    foglio.save(os.path.join(OUT, f'dadi{i}.webp'), quality=86, method=6)
