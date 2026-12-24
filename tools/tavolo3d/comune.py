# Attrezzi comuni del tavolo di carte: rilievi (altezza, colore, metallo e ruvidezza disegnati in numpy, luce e ombre di Cycles), oggetti, luci.
# La luce viene sempre da sinistra in alto, calda come una lampada. DA/A: cartella di uscita (di base assets/tavolo), TMP: lavori intermedi.
import bpy, math, os, sys
import numpy as np
from PIL import Image
QUI = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(os.environ.get('OUT', os.path.join(QUI, '..', '..', 'assets', 'tavolo')))
TMP = os.environ.get('TAVOLO_TMP', '/tmp/tavolo3d'); os.makedirs(TMP, exist_ok=True); os.makedirs(OUT, exist_ok=True)
QUALI = sys.argv[1:]          # nomi da rifare; vuoto = tutti
vuole = lambda n: not QUALI or n in QUALI

def hx(c): return np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], float) / 255
def lin(c, a=1): v = hx(c); return tuple(np.where(v <= .04045, v / 12.92, ((v + .055) / 1.055) ** 2.4)) + (a,)

def rumore(h, w, cy, cx, seme, ottave=4):
    """rumore liscio e periodico: cy × cx celle, si ripete senza giunta"""
    rng = np.random.default_rng(seme); s = np.zeros((h, w)); amp = 1; tot = 0
    for _ in range(ottave):
        g = rng.random((cy, cx)); y = np.arange(h) * cy / h; x = np.arange(w) * cx / w
        y0 = y.astype(int); x0 = x.astype(int); fy = y - y0; fx = x - x0; fy = fy * fy * (3 - 2 * fy); fx = fx * fx * (3 - 2 * fx)
        a = g[y0 % cy][:, x0 % cx]; b = g[y0 % cy][:, (x0 + 1) % cx]; c = g[(y0 + 1) % cy][:, x0 % cx]; d = g[(y0 + 1) % cy][:, (x0 + 1) % cx]
        s += amp * ((a * (1 - fx) + b * fx) * (1 - fy)[:, None] + (c * (1 - fx) + d * fx) * fy[:, None]); tot += amp
        amp *= .55; cy *= 2; cx *= 2
        if cy > h or cx > w: break
    return s / tot
def passo(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def misto(a, b, t): return a * (1 - t[..., None]) + b * t[..., None]

def scena(w, h, campioni=32, mondo=.7, trasparente=True):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.samples = campioni; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 5
    sc.render.film_transparent = trasparente; sc.view_settings.view_transform = 'Standard'
    sc.render.resolution_x, sc.render.resolution_y = w, h; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    wo = bpy.data.worlds.new('w'); sc.world = wo; wo.use_nodes = True; nt = wo.node_tree; bg = nt.nodes['Background']
    # una stanza: chiara e calda in alto a sinistra, scura dalla parte opposta (serve ai riflessi dell'ottone)
    tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeVectorMath'); sp.operation = 'DOT_PRODUCT'; sp.inputs[1].default_value = (-.62, .5, .35)
    cr = nt.nodes.new('ShaderNodeValToRGB'); e = cr.color_ramp.elements; e[0].position = .18; e[0].color = (.09, .07, .06, 1); e[1].position = .95; e[1].color = (1.5, 1.3, 1.0, 1)
    m = e.new(.52); m.color = (.42, .38, .34, 1)
    nt.links.new(tc.outputs['Generated'], sp.inputs[0]); nt.links.new(sp.outputs['Value'], cr.inputs[0]); nt.links.new(cr.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = mondo
    return sc
def luci(forza=3.0, angolo=6, alt=42):
    s = bpy.data.lights.new('s', 'SUN'); s.energy = forza; s.color = (1, .93, .8); s.angle = math.radians(angolo)
    o = bpy.data.objects.new('s', s); bpy.context.scene.collection.objects.link(o)
    a = math.radians(alt); d = np.array([.64 * math.cos(a), -.76 * math.cos(a), -math.sin(a)])
    from mathutils import Vector
    o.rotation_euler = Vector(d).to_track_quat('-Z', 'Y').to_euler()
def camera(largo, incl=90, mira=(0, 0, 0), dist=40):
    """incl 90 = a piombo; largo = lato più lungo dell'inquadratura"""
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = largo; c.clip_end = 200
    o = bpy.data.objects.new('c', c); bpy.context.scene.collection.objects.link(o); a = math.radians(incl)
    o.location = (mira[0], mira[1] - dist * math.cos(a), mira[2] + dist * math.sin(a)); o.rotation_euler = (math.radians(90 - incl), 0, 0); bpy.context.scene.camera = o
def scatta(nome):
    f = os.path.join(TMP, nome + '.png'); bpy.context.scene.render.filepath = f; bpy.ops.render.render(write_still=True); return Image.open(f).convert('RGBA')
def salva(im, nome, q=82):
    f = os.path.join(OUT, nome + '.webp'); im.save(f, quality=q, method=6, alpha_quality=85); print('FATTO', nome, im.size, os.path.getsize(f) // 1024, 'KB', flush=True)

def _img(nome, a, dati=False):
    f = os.path.join(TMP, nome + '.png'); Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype('uint8')).save(f)
    im = bpy.data.images.load(f, check_existing=False); im.colorspace_settings.name = 'Non-Color' if dati else 'sRGB'; return im
def rilievo(nome, alt, col, met=None, ruv=None, pieno=None, px=1.0, campioni=32, forza=3.0, mondo=.7, alt_luce=42, lucido=0, q=82, salvalo=True):
    """alt: altezza in pixel; col: (h,w,3) sRGB; met, ruv: (h,w); pieno: dove c'è materia. Un vertice ogni px pixel, camera a piombo"""
    h, w = alt.shape; sc = scena(w, h, campioni, mondo); luci(forza, alt=alt_luce); camera(max(w, h))
    p = int(px); A = alt[::p, ::p]; H, W = A.shape; M = np.ones((H, W), bool) if pieno is None else pieno[::p, ::p]
    X, Y = np.meshgrid(np.arange(W) * p - w / 2 + .5, h / 2 - .5 - np.arange(H) * p); idx = -np.ones(H * W, int); f = M.ravel(); idx[f] = np.arange(f.sum())
    v = np.stack([X.ravel()[f], Y.ravel()[f], A.ravel()[f]], 1).astype('f4')
    q4 = np.stack([idx.reshape(H, W)[1:, :-1], idx.reshape(H, W)[1:, 1:], idx.reshape(H, W)[:-1, 1:], idx.reshape(H, W)[:-1, :-1]], -1).reshape(-1, 4); q4 = q4[(q4 >= 0).all(1)]
    me = bpy.data.meshes.new('r'); me.vertices.add(len(v)); me.vertices.foreach_set('co', v.ravel()); me.loops.add(q4.size); me.loops.foreach_set('vertex_index', q4.ravel().astype('i4'))
    me.polygons.add(len(q4)); me.polygons.foreach_set('loop_start', np.arange(0, q4.size, 4, dtype='i4')); me.update(calc_edges=True); me.shade_smooth()
    uv = me.uv_layers.new(); co = v[q4.ravel()]; uv.data.foreach_set('uv', np.stack([(co[:, 0] + w / 2) / w, (co[:, 1] + h / 2) / h], 1).astype('f4').ravel())
    o = bpy.data.objects.new('r', me); sc.collection.objects.link(o)
    m = bpy.data.materials.new('m'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    def tex(k, a, ing, dati):
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = _img(nome + k, a, dati); nt.links.new(t.outputs['Color'], b.inputs[ing])
    tex('_c', col, 'Base Color', False)
    if met is not None: tex('_m', met, 'Metallic', True)
    if ruv is not None: tex('_r', ruv, 'Roughness', True)
    else: b.inputs['Roughness'].default_value = .6
    b.inputs['Coat Weight'].default_value = lucido; b.inputs['Coat Roughness'].default_value = .2
    me.materials.append(m); im = scatta(nome)
    if salvalo: salva(im, nome, q)
    return im
