# Attrezzi comuni di Teste Matte: scena, luce, materiali da giocattolo lucido, forme arrotondate, segni delle prove.
import bpy, bmesh, math, os, sys
from mathutils import Matrix, Euler, Vector
from PIL import Image, ImageDraw, ImageFilter, ImageFont

QUI = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(QUI, '..', '..', 'assets', 'zucca'))
TMP = os.environ.get('ZUCCA_TMP', '/tmp/zucca3d'); os.makedirs(TMP, exist_ok=True); os.makedirs(OUT, exist_ok=True)
CAMP = int(os.environ.get('CAMPIONI', 40))
# le cinque prove nell'ordine del motore (32-zucca.js), poi il jolly; le sei squadre nell'ordine di ZPC (22m-zucca.js)
PROVE = ['#e8453c', '#2f9bd8', '#3aa05a', '#9a5fd0', '#f2b81c']; JOLLY = '#ff7a2e'
SQUADRE = ['#e8453c', '#2f9bd8', '#f2b81c', '#3aa05a', '#9a5fd0', '#e8782a']
CREMA, ORO, LEGNO, NERO, BIANCO = '#fff1cf', '#f6b91f', '#a8693a', '#26202c', '#fffaf0'
FONT = os.environ.get('ZUCCA_FONT', '/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf')   # licenza OFL
if not os.path.exists(FONT): FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'

def rgb(c): return tuple(int(c[k:k + 2], 16) for k in (1, 3, 5))
def misto(a, b, t): return '#%02x%02x%02x' % tuple(round(x + (y - x) * t) for x, y in zip(rgb(a), rgb(b)))
def lin(c, a=1): return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in (v / 255 for v in rgb(c))) + (a,)

def scena(w, h, campioni=CAMP, mondo=.52):
    bpy.ops.wm.read_factory_settings(use_empty=True); _mat.clear(); sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.samples = campioni; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 5
    sc.render.use_persistent_data = True; sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'
    sc.render.resolution_x, sc.render.resolution_y = w, h
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    wo = bpy.data.worlds.new('w'); sc.world = wo; wo.use_nodes = True
    b = wo.node_tree.nodes['Background']; b.inputs[0].default_value = (.84, .92, 1, 1); b.inputs[1].default_value = mondo
    # sole caldo da sinistra in alto davanti: lo stesso per tabellone, pedine, dado e clessidra
    s = bpy.data.lights.new('s', 'SUN'); s.energy = 2.45; s.color = (1, .95, .86); s.angle = math.radians(8)
    o = bpy.data.objects.new('s', s); sc.collection.objects.link(o); o.rotation_euler = (math.radians(36), math.radians(-32), 0)
    return sc

def camera(incl, larga, mira=(0, 0, 0), dist=40):
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = larga; c.clip_end = 200
    o = bpy.data.objects.new('c', c); bpy.context.scene.collection.objects.link(o); a = math.radians(incl)
    o.location = (mira[0], mira[1] - dist * math.cos(a), mira[2] + dist * math.sin(a)); o.rotation_euler = (math.radians(90 - incl), 0, 0)
    bpy.context.scene.camera = o; return o

def scatta(f):
    f = os.path.join(TMP, f); bpy.context.scene.render.filepath = f; bpy.ops.render.render(write_still=True); return Image.open(f).convert('RGBA')

_mat = {}
def mat(col, ruvido=.34, lustro=.35, img=None, metallo=0, luce=0):
    k = (col, ruvido, lustro, img, metallo, luce)
    if k in _mat: return _mat[k]
    m = bpy.data.materials.new('m'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(col); b.inputs['Roughness'].default_value = ruvido; b.inputs['Metallic'].default_value = metallo
    b.inputs['Coat Weight'].default_value = lustro; b.inputs['Coat Roughness'].default_value = .12
    if luce: b.inputs['Emission Color'].default_value = lin(col); b.inputs['Emission Strength'].default_value = luce
    if img:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(img); nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    _mat[k] = m; return m
oro = lambda: mat(ORO, .24, .4, None, .55)

# ---- posto corrente: tutto ciò che si crea nasce dentro questa trasformazione
_M = [Matrix.Identity(4)]
class qui:
    def __init__(s, loc=(0, 0, 0), k=1, rot=(0, 0, 0)): s.m = Matrix.LocRotScale(Vector(loc), Euler([math.radians(a) for a in rot]), Vector((k, k, k) if not hasattr(k, '__len__') else k))
    def __enter__(s): _M.append(_M[-1] @ s.m)
    def __exit__(s, *a): _M.pop()

def ogg(bm, m, loc=(0, 0, 0), rot=(0, 0, 0), k=1, liscio=True, smusso=0, seg=3):
    me = bpy.data.meshes.new('o'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('o', me); bpy.context.scene.collection.objects.link(o)
    me.materials.append(mat(m) if isinstance(m, str) else m)
    for p in me.polygons: p.use_smooth = liscio
    o.matrix_world = _M[-1] @ Matrix.LocRotScale(Vector(loc), Euler([math.radians(a) for a in rot]), Vector(k if hasattr(k, '__len__') else (k, k, k)))
    if smusso:
        b = o.modifiers.new('b', 'BEVEL'); b.width = smusso; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(35)
        for p in me.polygons: p.use_smooth = True
        w = o.modifiers.new('n', 'WEIGHTED_NORMAL'); w.keep_sharp = False
    return o
def cubo(dim, m, loc=(0, 0, 0), rot=(0, 0, 0), smusso=.04):       # loc = centro della base
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector((v.co.x * dim[0], v.co.y * dim[1], (v.co.z + .5) * dim[2]))
    return ogg(bm, m, loc, rot, smusso=min(smusso, min(dim) * .45))
def cil(r, h, m, loc=(0, 0, 0), rot=(0, 0, 0), r2=None, smusso=.03, n=40):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r, radius2=r if r2 is None else r2, depth=h)
    for v in bm.verts: v.co.z += h / 2
    return ogg(bm, m, loc, rot, smusso=min(smusso, h * .45, r * .45))
def palla(r, m, loc=(0, 0, 0), k=1, rot=(0, 0, 0)):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=36, v_segments=22, radius=r); return ogg(bm, m, loc, rot, k)
def tornito(prof, m, loc=(0, 0, 0), rot=(0, 0, 0), k=1, n=48):     # profilo (raggio, quota) dal basso all'alto, arrotondato
    bm = bmesh.new(); P = []
    q = [prof[0]] + list(prof) + [prof[-1]]
    for i in range(1, len(q) - 2):
        for t in (0, .2, .4, .6, .8):
            P.append(tuple(.5 * (2 * q[i][j] + (q[i + 1][j] - q[i - 1][j]) * t + (2 * q[i - 1][j] - 5 * q[i][j] + 4 * q[i + 1][j] - q[i + 2][j]) * t * t + (3 * q[i][j] - q[i - 1][j] - 3 * q[i + 1][j] + q[i + 2][j]) * t ** 3) for j in (0, 1)))
    P.append(prof[-1]); A = [[bm.verts.new((max(r, 1e-4) * math.cos(a), max(r, 1e-4) * math.sin(a), z)) for a in (2 * math.pi * i / n for i in range(n))] for r, z in P]
    for a, b in zip(A, A[1:]):
        for i in range(n): bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
    if prof[0][0] > .01: bm.faces.new(A[0][::-1])
    if prof[-1][0] > .01: bm.faces.new(A[-1])
    return ogg(bm, m, loc, rot, k)
def filo(punti, r, m, loc=(0, 0, 0), rot=(0, 0, 0), r2=None, chiuso=False):   # tubo morbido per i punti dati
    cu = bpy.data.curves.new('f', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 5; cu.use_fill_caps = True
    sp = cu.splines.new('NURBS'); sp.points.add(len(punti) - 1); sp.use_endpoint_u = not chiuso; sp.use_cyclic_u = chiuso; sp.order_u = min(4, len(punti)); sp.resolution_u = 10
    for i, (q, p) in enumerate(zip(sp.points, punti)): q.co = (*p, 1); q.radius = 1 if r2 is None else 1 + (r2 / r - 1) * i / (len(punti) - 1)
    o = bpy.data.objects.new('f', cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(mat(m) if isinstance(m, str) else m)
    o.matrix_world = _M[-1] @ Matrix.LocRotScale(Vector(loc), Euler([math.radians(a) for a in rot]), Vector((1, 1, 1))); return o
def lastra(pts, s, m, loc=(0, 0, 0), rot=(0, 0, 0), smusso=.02):   # sagoma piana (x, z) spessa s verso il fondo
    bm = bmesh.new(); a = [bm.verts.new((x, 0, z)) for x, z in pts]; f = bm.faces.new(a)
    e = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, verts=[v for v in e['geom'] if isinstance(v, bmesh.types.BMVert)], vec=(0, s, 0)); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return ogg(bm, m, loc, rot, smusso=smusso)
def quadro(w, h, img, loc=(0, 0, 0), rot=(0, 0, 0), ruvido=.5):    # figura piana in piedi (faccia verso chi guarda)
    bm = bmesh.new(); uv = bm.loops.layers.uv.new(); f = bm.faces.new([bm.verts.new((x * w, 0, z * h)) for x, z in ((-.5, 0), (.5, 0), (.5, 1), (-.5, 1))])
    for l, u in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): l[uv].uv = u
    return ogg(bm, mat('#ffffff', ruvido, .1, img), loc, rot)
_f = {}
def testo(t, alto, m, loc=(0, 0, 0), rot=(90, 0, 0), s=.03):
    cu = bpy.data.curves.new('t', 'FONT'); cu.body = t; cu.size = alto * 1.4; cu.extrude = s; cu.bevel_depth = s * .35; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.font = bpy.data.fonts.load(FONT, check_existing=True)
    o = bpy.data.objects.new('t', cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(mat(m) if isinstance(m, str) else m)
    o.matrix_world = _M[-1] @ Matrix.LocRotScale(Vector(loc), Euler([math.radians(a) for a in rot]), Vector((1, 1, 1))); return o

# ---- segni delle prove, bianchi con un bordo scuro: gli stessi della vista (ZIC), pieni per leggersi da piccoli
def segno(k, lato, col):
    s = lato / 24; im = Image.new('L', (lato, lato), 0); d = ImageDraw.Draw(im); x2 = Image.new('L', (lato, lato), 0); e = ImageDraw.Draw(x2)
    def tratto(P, w, D=d):
        P = [(x * s, y * s) for x, y in P]; D.line(P, fill=255, width=int(w * s), joint='curve')
        for x, y in P: D.ellipse([x - w * s / 2, y - w * s / 2, x + w * s / 2, y + w * s / 2], fill=255)
    pieno = lambda P, D=d: D.polygon([(x * s, y * s) for x, y in P], fill=255)
    tondo = lambda x, y, r, D=d, q=1: D.ellipse([(x - r) * s, (y - r * q) * s, (x + r) * s, (y + r * q) * s], fill=255)
    if k == 0: tondo(12, 4, 3.1); tratto([(12, 9), (12, 14.5)], 4.2); tratto([(4.2, 4.6), (12, 10), (19.8, 4.6)], 2.9); tratto([(7.4, 22), (12, 14.5), (16.6, 22)], 3.1)
    elif k == 1: pieno([(2.6, 21.4), (4.2, 14.6), (15.4, 3.4), (20.6, 8.6), (9.4, 19.8)]); tondo(18, 6, 3.7); tratto([(13.2, 5.8), (18.2, 10.8)], 1.1, e); tratto([(5, 15.4), (8.6, 19)], 1.1, e)
    elif k == 2: d.rounded_rectangle([1.6 * s, 3 * s, 22.4 * s, 17.4 * s], 4 * s, fill=255); pieno([(5.4, 16), (5, 22.6), (12.6, 16)]); [tondo(x, 10.2, 1.75, e) for x in (7, 12, 17)]
    elif k == 3: tondo(6.4, 18.6, 3.9, q=.85); tondo(17.6, 16.6, 3.9, q=.85); tratto([(9.2, 18), (9.2, 5.4)], 2); tratto([(20.4, 16), (20.4, 3.4)], 2); pieno([(8.3, 4.4), (21.4, 1.8), (21.4, 7), (8.3, 9.6)])
    elif k == 4: pieno([(12, 6.4), (8, 4), (1.4, 4), (1.4, 18.6), (8, 18.6), (12, 21), (16, 18.6), (22.6, 18.6), (22.6, 4), (16, 4)]); tratto([(12, 7.6), (12, 19.6)], 1.2, e); [tratto([(a, y), (a + 4, y + .7)], 1, e) for a in (4,) for y in (8.4, 12)]; [tratto([(16, y + .7), (20, y)], 1, e) for y in (8.4, 12)]
    else: pieno([(12 + (11.6 if i % 2 == 0 else 5.4) * math.sin(math.pi * i / 5), 12.8 - (11.6 if i % 2 == 0 else 5.4) * math.cos(math.pi * i / 5)) for i in range(10)])
    n = max(3, int(1.25 * s) // 2 * 2 + 1); bordo = im.filter(ImageFilter.MaxFilter(n)); o = Image.new('RGBA', (lato, lato), (0, 0, 0, 0)); sc = rgb(misto(col, '#1a0a14', .5))
    o.paste(sc + (255,), (0, 0), bordo); o.paste((255, 253, 246, 255), (0, 0), im); o.paste(sc + (255,), (0, 0), x2); return o
