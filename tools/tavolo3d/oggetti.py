# Gli oggetti posati attorno alle carte, visti da chi siede al tavolo (55 gradi). Ombra propria raccolta sul piano (shadow catcher), fondo trasparente.
# python3 tools/tavolo3d/oggetti.py [boccale candela monete fiches calamaio calice elmo bibita ciotola]
from comune import *
import bmesh, random
from mathutils import Vector, Matrix
def mat(col, ruv=.5, met=0, vern=0, tras=0, emi=0, img=None, rum=0):
    m = bpy.data.materials.new('m'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = lin(col); b.inputs['Roughness'].default_value = ruv; b.inputs['Metallic'].default_value = met
    b.inputs['Coat Weight'].default_value = vern; b.inputs['Coat Roughness'].default_value = .12; b.inputs['Transmission Weight'].default_value = tras
    if emi: b.inputs['Emission Color'].default_value = lin(col); b.inputs['Emission Strength'].default_value = emi
    if rum:           # venature o battitura: rumore nel colore e in rilievo
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = abs(rum); n.inputs['Detail'].default_value = 4; tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 1, .12 if rum > 0 else 1)
        nt.links.new(tc.outputs['Object'], mp.inputs[0]); nt.links.new(mp.outputs[0], n.inputs['Vector']); cr = nt.nodes.new('ShaderNodeValToRGB'); k = hx(col); esa = lambda v: '#%02x%02x%02x' % tuple(int(255 * q) for q in np.clip(v, 0, 1))
        cr.color_ramp.elements[0].position = .32; cr.color_ramp.elements[1].position = .68; cr.color_ramp.elements[0].color = lin(esa(k * .55)); cr.color_ramp.elements[1].color = lin(esa(k * 1.12))
        nt.links.new(n.outputs['Fac'], cr.inputs[0]); nt.links.new(cr.outputs[0], b.inputs['Base Color']); bu = nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .25; bu.inputs['Distance'].default_value = .02; nt.links.new(n.outputs['Fac'], bu.inputs['Height']); nt.links.new(bu.outputs[0], b.inputs['Normal'])
    return m
def ogg(bm, m, pos=(0, 0, 0), rot=(0, 0, 0), liscio=True):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('o'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('o', me); bpy.context.scene.collection.objects.link(o); me.materials.append(m)
    if liscio: me.shade_smooth(); 
    o.location = pos; o.rotation_euler = [math.radians(a) for a in rot]; return o
def tornio(prof, m, n=72, **k):
    """prof: [(raggio, z)…]; una lista di liste tiene gli spigoli vivi"""
    bm = bmesh.new(); parti = prof if isinstance(prof[0], list) else [prof]
    for p in parti:
        an = [[bm.verts.new((r * math.cos(2 * math.pi * j / n), r * math.sin(2 * math.pi * j / n), z)) for j in range(n)] for r, z in p]
        for a in range(len(an) - 1):
            for j in range(n):
                try: bm.faces.new((an[a][j], an[a][(j + 1) % n], an[a + 1][(j + 1) % n], an[a + 1][j]))
                except ValueError: pass
    return ogg(bm, m, **k)
def tubo(pts, r, m, **k):
    c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 6; c.use_fill_caps = True; s = c.splines.new('NURBS'); s.points.add(len(pts) - 1); s.use_endpoint_u = True; s.order_u = 4
    for q, p in zip(s.points, pts): q.co = (*p, 1)
    o = bpy.data.objects.new('t', c); bpy.context.scene.collection.objects.link(o); c.materials.append(m); return o
def palla(r, m, pos, sc=(1, 1, 1)): bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=32, v_segments=20, radius=r); o = ogg(bm, m, pos=pos); o.scale = sc; return o
def cassa(dim, m, pos=(0, 0, 0), rot=(0, 0, 0), b=.02): bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); [setattr(v, 'co', Vector((v.co.x * dim[0], v.co.y * dim[1], v.co.z * dim[2]))) for v in bm.verts]; o = ogg(bm, m, pos, rot, False); q = o.modifiers.new('b', 'BEVEL'); q.width = b; q.segments = 3; return o
def fai(nome, costruisci, w=280, h=320, largo=3.4, mira=(0, 0, .62)):
    if not vuole(nome): return
    scena(w, h, 56, .8); luci(3.2, 14, 66); camera(largo * 1.12, 55, (mira[0] + .12, mira[1] - .1, mira[2])); random.seed(3); costruisci()
    bpy.ops.mesh.primitive_plane_add(size=30); p = bpy.context.object; p.is_shadow_catcher = True
    im = scatta(nome); bb = im.getchannel('A').point(lambda v: 255 if v > 6 else 0).getbbox(); salva(im.crop(bb), nome, 84)
OTT, ARG, ORO = ('#e2ad4e', .26, 1), ('#cfd2d8', .3, 1), ('#ffc94d', .22, 1)

def boccale():
    legno = mat('#9a5f30', .5, vern=.25, rum=9); fe = mat('#b98b3f', .3, 1)
    for k in range(14):          # doghe
        a = 2 * math.pi * k / 14; bm = bmesh.new(); g = []
        for z, r in ((0, .56), (.35, .62), (.8, .6), (1.25, .53)):
            g.append([bm.verts.new((q * math.cos(a + t), q * math.sin(a + t), z)) for q, t in ((r, -.205), (r + .02, 0), (r, .205), (r - .1, .205), (r - .1, -.205))])
        for x in range(3):
            for j in range(5): bm.faces.new((g[x][j], g[x][(j + 1) % 5], g[x + 1][(j + 1) % 5], g[x + 1][j]))
        bm.faces.new(g[3]); o = ogg(bm, legno, liscio=False); b = o.modifiers.new('b', 'BEVEL'); b.width = .02; b.segments = 2
    for z, r in ((.12, .605), (1.02, .595)): tornio([(r - .03, z), (r + .02, z), (r + .035, z + .07), (r + .02, z + .14), (r - .03, z + .14)], fe)
    tubo([(.55, -.12, 1.0), (.85, -.2, 1.08), (1.1, -.26, .85), (1.06, -.25, .45), (.8, -.2, .22), (.55, -.12, .26)], .085, legno)
    sp = mat('#fff6e2', .7); tornio([(0, 1.2), (.5, 1.2)], sp)
    for _ in range(46): a, r = random.random() * 6.28, .47 * math.sqrt(random.random()); palla(.1 + random.random() * .07, sp, (r * math.cos(a), r * math.sin(a), 1.25 + .07 * (1 - r * 2) + random.random() * .04))
def candela():
    ot = mat(*OTT); tornio([(0, .03), (.8, .03), (.86, .1), (.9, .2), (.93, .2), (.9, .06), (.82, 0), (0, 0)], ot); tornio([(.0, .05), (.42, .07), (.3, .14), (.2, .24), (.26, .3), (.26, .4), (.2, .4)], ot)
    tubo([(.86, -.1, .16), (1.14, -.14, .34), (1.3, -.16, .2), (1.16, -.14, .04), (.9, -.1, .1)], .055, ot)
    ce = mat('#fbeccb', .45, vern=.2); tornio([(.195, .3), (.195, 1.0), (.18, 1.04), (.12, 1.02), (0, .99)], ce)
    for a, l in ((4.4, .34), (5.3, .2), (3.6, .46)): tubo([(.18 * math.cos(a), .18 * math.sin(a), 1.02), (.215 * math.cos(a), .215 * math.sin(a), 1.0 - l * .5), (.21 * math.cos(a), .21 * math.sin(a), 1.0 - l)], .034, ce)
    tubo([(0, 0, .98), (.01, 0, 1.06), (.03, 0, 1.12)], .012, mat('#1d120a', .9))
    fi = mat('#ffb52e', .5, emi=7); tornio([(0, 1.08), (.06, 1.14), (.085, 1.22), (.06, 1.36), (.025, 1.48), (0, 1.56)], fi); l = bpy.data.lights.new('f', 'POINT'); l.energy = 34; l.color = (1, .62, .25); l.shadow_soft_size = .12; o = bpy.data.objects.new('f', l); o.location = (0, -.1, 1.5); bpy.context.scene.collection.objects.link(o)
def moneta(m, x, y, z, rx=0, ry=0): R = .27; return tornio([(0, .04), (.19, .04), (.2, .055), (.225, .055), (.235, .04), (.25, .045), (R, .045), (R, 0), (0, 0)], m, 48, pos=(x, y, z), rot=(rx, ry, random.random() * 360))
def monete():
    oro, ram, arg = mat(*ORO), mat('#c9773f', .3, 1), mat(*ARG)
    for k in range(6): moneta(oro, -.34 + random.uniform(-.02, .02), .16 + random.uniform(-.02, .02), k * .047)
    for k in range(3): moneta(arg, .3 + random.uniform(-.03, .03), .22 + random.uniform(-.03, .03), k * .047)
    for x, y, m in ((.05, -.32, oro), (-.62, -.3, ram), (.7, -.2, oro), (.45, -.6, ram)): moneta(m, x, y, 0)
    moneta(arg, .24, -.42, .035, 9, 12); moneta(oro, -.42, -.42, .035, -8, 10)
def fiche(c, x, y, z):
    R, h = .34, .09; corpo = mat(c, .42, vern=.15); bi = mat('#f6efe0', .45); o = tornio([(0, h * .82), (.2, h * .82), (.215, h), (R - .02, h), (R, h - .02), (R, .02), (R - .02, 0), (0, 0)], corpo, 64, pos=(x, y, z), rot=(0, 0, random.random() * 60)); tornio([(0, h * .83), (.19, h * .83)], bi, 48, pos=(x, y, z))
    for k in range(6):
        a = k * math.pi / 3; bm = bmesh.new(); v = []
        for r, zz in ((.23, h + .002), (R - .015, h + .002), (R + .003, h - .02), (R + .003, .02)): v.append([bm.verts.new((r * math.cos(a + t), r * math.sin(a + t), zz)) for t in (-.17, -.06, .06, .17)])
        for i in range(3):
            for j in range(3): bm.faces.new((v[i][j], v[i][j + 1], v[i + 1][j + 1], v[i + 1][j]))
        q = ogg(bm, bi, liscio=False); q.parent = o
def fiches():
    for c, x, y, n in (('#b3262e', -.42, .3, 6), ('#1f7a48', .38, .34, 4), ('#22262f', -.02, -.38, 3)):
        for k in range(n): fiche(c, x + random.uniform(-.025, .025), y + random.uniform(-.025, .025), k * .092)
    fiche('#1d4f9c', .78, -.34, 0)
def calamaio():
    vet = mat('#1b3a4a', .12, vern=.8); ot = mat(*OTT); cassa((1.5, .95, .13), mat('#6b3a1d', .45, vern=.3, rum=7), (0, 0, .065), b=.05)
    tornio([(0, .13), (.33, .13), (.38, .2), (.38, .42), (.3, .52), (.17, .56), (.17, .64), (.21, .66), (.21, .7), (.15, .7), (.14, .6), (0, .6)], vet, pos=(-.32, .05, 0)); tornio([(0, .66), (.145, .66)], mat('#0a0d18', .1, vern=1), pos=(-.32, .05, 0)); tornio([(.215, .64), (.235, .66), (.235, .7), (.215, .72), (.17, .72)], ot, pos=(-.32, .05, 0))
    # la penna d'oca infilata nel vasetto
    A, B = Vector((-.32, .05, .6)), Vector((.55, .4, 1.95)); tubo([A, A.lerp(B, .4) + Vector((0, 0, .03)), B], .017, mat('#f0e4c8', .5)); bm = bmesh.new(); r = []; asse = (B - A).normalized(); lato = asse.cross(Vector((0, -.55, .83))).normalized()
    for i in range(41):
        t = i / 40; c = A.lerp(B, .3 + .72 * t) + Vector((0, 0, .03 * (1 - t))); w = .19 * math.sin(math.pi * min(1, t * .93 + .05)) ** .6; tag = .82 if i % 9 == 4 else 1; r.append([bm.verts.new(c - lato * w * tag - asse * .09), bm.verts.new(c + Vector((0, -.012, .014))), bm.verts.new(c + lato * w * .72 * tag - asse * .06)])
    for i in range(40):
        for j in range(2): bm.faces.new((r[i][j], r[i][j + 1], r[i + 1][j + 1], r[i + 1][j]))
    ogg(bm, mat('#f4f0e6', .7)); cera = mat('#a3202a', .35, vern=.4); tornio([(0, .2), (.1, .2), (.12, .17), (.17, .2), (.2, .16), (.2, .13)], cera, pos=(.4, -.16, 0)); tubo([(.36, .25, .17), (.66, .02, .17)], .045, cera)
def calice():
    o = mat(*ORO); tornio([(0, .0), (.46, 0), (.48, .05), (.4, .1), (.2, .16), (.1, .28), (.085, .42), (.16, .5), (.16, .56), (.085, .64), (.1, .72), (.28, .8), (.43, .98), (.47, 1.22), (.46, 1.42), (.49, 1.44), (.47, 1.47), (.43, 1.44), (.43, 1.2), (.3, .95), (0, .86)], o, 96); tornio([(0, 1.28), (.43, 1.28)], mat('#5a0a18', .08, vern=1), 64)
    for k in range(8): a = k * math.pi / 4 + .2; palla(.062, mat(['#c01f33', '#2a5fc4'][k % 2], .1, vern=1), (.475 * math.cos(a), .475 * math.sin(a), 1.12), (1, 1, 1.25)); palla(.03, o, (.482 * math.cos(a + .39), .482 * math.sin(a + .39), 1.12))
    for z in (1.0, 1.26): tornio([(.44 if z < 1.1 else .465, z), (.475 if z < 1.1 else .5, z + .02), (.45 if z < 1.1 else .47, z + .045)], o, 96)
def elmo():
    fe = mat('#b4b9c4', .27, 1); ot = mat(*OTT); sc = mat('#08080b', .9)
    tornio([(.66, 0), (.7, .06), (.66, .2), (.62, .5), (.6, .75), (.52, 1.02), (.34, 1.24), (.12, 1.36), (0, 1.38)], fe, 96); tornio([(.68, .0), (.735, .03), (.735, .1), (.68, .14)], ot, 96)
    tubo([(0, -.72, .1), (0, -.7, .5), (0, -.64, .85), (0, -.42, 1.2), (0, 0, 1.42), (0, .4, 1.2)], .05, ot)
    for sg in (1, -1): cassa((.46, .14, .13), sc, (sg * .3, -.56, .72), (0, 0, sg * 28), .03); cassa((.5, .06, .05), ot, (sg * .31, -.59, .81), (0, 0, sg * 28), .02); [palla(.03, sc, (sg * (.22 + .1 * (k % 3)), -.655 + .045 * (k % 3), .3 + .13 * (k // 3))) for k in range(6)]
    ro = mat('#a3202e', .8, rum=-20)
    for k in range(15): t = k / 14; a = -.35 + 2.0 * t; palla(.17 - .05 * abs(t - .4), ro, (random.uniform(-.03, .03), .12 + .62 * math.sin(a), 1.42 + .3 * math.cos(a) - .55 * t * t), (.6, 1, 1.1))
def bibita():
    for k in range(20):          # bicchiere di cartone a strisce dei quattro colori
        c = ['#d8342c', '#f8f4e8', '#f2b81c', '#f8f4e8', '#2f9e44', '#f8f4e8', '#2468c9', '#f8f4e8'][k % 8]; a0, a1 = 2 * math.pi * k / 20, 2 * math.pi * (k + 1) / 20; bm = bmesh.new(); v = [[bm.verts.new((r * math.cos(a0 + (a1 - a0) * j / 4), r * math.sin(a0 + (a1 - a0) * j / 4), z)) for j in range(5)] for r, z in ((.38, 0), (.55, 1.2))]
        for j in range(4): bm.faces.new((v[0][j], v[0][j + 1], v[1][j + 1], v[1][j]))
        ogg(bm, mat(c, .4, vern=.2))
    tornio([(.54, 1.17), (.6, 1.19), (.6, 1.25), (.55, 1.27), (.53, 1.33), (.46, 1.35), (.44, 1.31), (0, 1.31)], mat('#f8f4e8', .25, vern=.6)); tubo([(.1, 0, 1.2), (.14, .0, 1.7), (.16, 0, 1.86), (.3, -.04, 1.98), (.56, -.1, 2.04)], .052, mat('#d8342c', .3, vern=.6))
def ciotola():
    tornio([(0, 0), (.4, 0), (.42, .06), (.62, .2), (.78, .42), (.82, .52), (.78, .54), (.7, .4), (.5, .2), (0, .12)], mat('#8a4f27', .4, vern=.4, rum=6), 96); ma = [mat(c, .55, rum=-9) for c in ('#c98a4a', '#b87538', '#dba566')]
    for k in range(95):
        a, r = random.random() * 6.28, .62 * math.sqrt(random.random()); z = .42 + .2 * (1 - (r / .6) ** 2) + random.random() * .05; o = palla(.1, ma[k % 3], (r * math.cos(a), r * math.sin(a), z), (1, .72, .68)); o.rotation_euler = [random.random() * 3 for _ in range(3)]
    for x, y in ((.95, -.2), (.8, -.62)): palla(.1, ma[0], (x, y, .07), (1, .72, .68))
for n, f, k in (('boccale', boccale, {}), ('candela', candela, {}), ('monete', monete, dict(h=240, largo=2.3, mira=(0, 0, 0))), ('fiches', fiches, dict(h=260, largo=2.5, mira=(.1, 0, .2))), ('calamaio', calamaio, dict(largo=3.2, mira=(0, 0, .75))),
                ('calice', calice, dict(largo=3.0, mira=(0, 0, .6))), ('elmo', elmo, dict(largo=3.2, mira=(0, 0, .72))), ('bibita', bibita, dict(largo=3.3, mira=(0, 0, .85))), ('ciotola', ciotola, dict(h=240, largo=2.7, mira=(.1, 0, .2)))): fai(n, f, **k)
