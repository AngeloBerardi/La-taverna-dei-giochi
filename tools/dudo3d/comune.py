# Attrezzi comuni dei pezzi del Dudo: scena, luce, materiali, colori dei sei giocatori e fogli di figure.
import bpy, math, os, sys
from PIL import Image

QUI = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(QUI, '..', '..', 'assets', 'dudo'))
TMP = os.environ.get('DUDO_TMP', '/tmp/dudo3d'); os.makedirs(TMP, exist_ok=True); os.makedirs(OUT, exist_ok=True)
SOLO = [int(x) for x in os.environ.get('SOLO', '0,1,2,3,4,5').split(',')]
# rosso, blu, giallo, verde, viola, arancio: (colore, segni dei dadi, colore del sole sull'asso)
COL = [('#c2202b', '#fff3dc', '#ffd23e'), ('#1c5fc9', '#fff3dc', '#ffd23e'), ('#f3b413', '#3a1c08', '#b3131f'),
       ('#1f8a45', '#fff3dc', '#ffd23e'), ('#6a35a8', '#fff3dc', '#ffd23e'), ('#ee6a12', '#fff3dc', '#fff0a8')]

def lin(c, a=1):
    v = [int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in v) + (a,)

def scena(w, h, campioni=40, mondo=.75):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.samples = campioni; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 5
    sc.render.use_persistent_data = True; sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'
    sc.render.resolution_x, sc.render.resolution_y = w, h
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    wo = bpy.data.worlds.new('w'); sc.world = wo; wo.use_nodes = True
    b = wo.node_tree.nodes['Background']; b.inputs[0].default_value = (.93, .95, 1, 1); b.inputs[1].default_value = mondo
    return sc

def mat(col, ruvido=.45, vernice=0.0, img=None):
    m = bpy.data.materials.new('m'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(col); b.inputs['Roughness'].default_value = ruvido
    b.inputs['Coat Weight'].default_value = vernice; b.inputs['Coat Roughness'].default_value = .18
    if img:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(img); nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    return m

def ogg(nome, bm, m, liscio=True):
    me = bpy.data.meshes.new(nome); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(nome, me); bpy.context.scene.collection.objects.link(o)
    for x in (m if isinstance(m, list) else [m]): me.materials.append(x)
    if liscio:
        for p in me.polygons: p.use_smooth = True
    return o

def luci(forza=2.7):
    # sole caldo da sinistra in alto davanti, un riflesso largo dall'alto a destra
    s = bpy.data.lights.new('s', 'SUN'); s.energy = forza; s.color = (1, .95, .86); s.angle = math.radians(9)
    o = bpy.data.objects.new('s', s); bpy.context.scene.collection.objects.link(o); o.rotation_euler = (math.radians(34), math.radians(-34), 0)
    a = bpy.data.lights.new('a', 'AREA'); a.energy = 260; a.size = 5; a.color = (.86, .92, 1)
    p = bpy.data.objects.new('a', a); bpy.context.scene.collection.objects.link(p); p.location = (6, 1, 7); p.rotation_euler = (math.radians(-6), math.radians(40), 0)

def camera(incl, larga, mira=(0, 0, 0), dist=30):
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = larga
    o = bpy.data.objects.new('c', c); bpy.context.scene.collection.objects.link(o); a = math.radians(incl)
    o.location = (mira[0], mira[1] - dist * math.cos(a), mira[2] + dist * math.sin(a)); o.rotation_euler = (math.radians(90 - incl), 0, 0)
    bpy.context.scene.camera = o; return o

def scatta(f):
    bpy.context.scene.render.filepath = f; bpy.ops.render.render(write_still=True); return Image.open(f).convert('RGBA')
