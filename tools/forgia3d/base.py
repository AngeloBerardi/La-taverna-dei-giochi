# Attrezzi comuni per disegnare in Blender (bpy) i pezzi della Forgia: materiali, forme smussate, luce e scatto in WebP trasparente.
import bpy, bmesh, math, os, random
from mathutils import Vector, noise

FONT = os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'fonts', 'alegreya-sans-latin-700-normal.woff2')
_mat = {}

def scena(w, h, samples=48):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _mat.clear()
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.samples = samples
    sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 4
    sc.render.resolution_x, sc.render.resolution_y = w, h
    sc.render.film_transparent = True
    sc.view_settings.view_transform = 'Standard'
    wo = bpy.data.worlds.new('w'); sc.world = wo; wo.use_nodes = True
    bg = wo.node_tree.nodes['Background']
    bg.inputs[0].default_value = (0.55, 0.68, 1.0, 1); bg.inputs[1].default_value = 0.62
    return sc

def lin(c):
    c = c.lstrip('#')
    v = [int(c[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in v) + (1,)

def mat(col, rough=0.75, metal=0.0, emit=None, forza=0.0, grana=0.0, scala=6.0):
    """materiale dipinto: colore pieno, con un po' di macchie (grana) per non sembrare plastica"""
    k = (col, rough, metal, emit, forza, grana, scala)
    if k in _mat: return _mat[k]
    m = bpy.data.materials.new('m%d' % len(_mat)); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(col)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if emit:
        b.inputs['Emission Color'].default_value = lin(emit); b.inputs['Emission Strength'].default_value = forza
    if grana:
        tc = nt.nodes.new('ShaderNodeTexCoord'); n = nt.nodes.new('ShaderNodeTexNoise')
        n.inputs['Scale'].default_value = scala; n.inputs['Detail'].default_value = 5; n.inputs['Roughness'].default_value = 0.65
        nt.links.new(tc.outputs['Object'], n.inputs['Vector'])
        r = nt.nodes.new('ShaderNodeValToRGB')
        base = lin(col)
        r.color_ramp.elements[0].position = 0.34; r.color_ramp.elements[0].color = tuple(x * (1 - grana) for x in base[:3]) + (1,)
        r.color_ramp.elements[1].position = 0.68; r.color_ramp.elements[1].color = tuple(min(1, x * (1 + grana)) for x in base[:3]) + (1,)
        nt.links.new(n.outputs['Fac'], r.inputs['Fac']); nt.links.new(r.outputs['Color'], b.inputs['Base Color'])
        bu = nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = min(1, grana * 2.2); bu.inputs['Distance'].default_value = 0.06
        nt.links.new(n.outputs['Fac'], bu.inputs['Height']); nt.links.new(bu.outputs['Normal'], b.inputs['Normal'])
    _mat[k] = m
    return m

def _fine(o, m, loc, rot, sc, smusso, liscio, seg):
    o.location = loc; o.rotation_euler = rot; o.scale = sc
    o.data.materials.clear(); o.data.materials.append(m)
    if smusso:
        md = o.modifiers.new('s', 'BEVEL'); md.width = smusso; md.segments = seg; md.limit_method = 'ANGLE'
    if liscio:
        for p in o.data.polygons: p.use_smooth = True
    return o

def _nuovo(nome, bm, m, loc=(0, 0, 0), rot=(0, 0, 0), sc=(1, 1, 1), smusso=0, liscio=False, seg=3):
    me = bpy.data.meshes.new(nome); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(nome, me); bpy.context.scene.collection.objects.link(o)
    return _fine(o, m, loc, rot, sc, smusso, liscio, seg)

def cubo(m, loc, dim, rot=(0, 0, 0), smusso=0.04, seg=3):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co.x *= dim[0]; v.co.y *= dim[1]; v.co.z *= dim[2]
    return _nuovo('cubo', bm, m, loc, rot, smusso=smusso, seg=seg)

def cil(m, loc, r, h, lati=24, r2=None, rot=(0, 0, 0), smusso=0.02, liscio=False, sc=(1, 1, 1)):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=lati, radius1=r, radius2=r if r2 is None else r2, depth=h)
    return _nuovo('cil', bm, m, loc, rot, sc, smusso=smusso, liscio=liscio)

def palla(m, loc, r, sc=(1, 1, 1), sub=3, rumore=0.0, seme=0, liscio=True, rot=(0, 0, 0)):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
    if rumore:
        for v in bm.verts:
            v.co *= 1 + noise.noise(v.co * (2.2 / r) + Vector((seme, seme * 1.7, -seme))) * rumore
    return _nuovo('palla', bm, m, loc, rot, sc, liscio=liscio)

def toro(m, loc, r, sp, rot=(0, 0, 0), sc=(1, 1, 1)):
    bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=sp, major_segments=48, minor_segments=12)
    return _fine(bpy.context.object, m, loc, rot, sc, 0, True, 1)

def poligono(m, punti, spess, loc=(0, 0, 0), rot=(0, 0, 0), smusso=0.03, sc=(1, 1, 1)):
    """estrude un contorno 2D (piano xy) di uno spessore lungo z"""
    bm = bmesh.new()
    vs = [bm.verts.new((x, y, 0)) for x, y in punti]
    f = bm.faces.new(vs)
    r = bmesh.ops.extrude_face_region(bm, geom=[f])
    for v in [e for e in r['geom'] if isinstance(e, bmesh.types.BMVert)]: v.co.z += spess
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return _nuovo('poli', bm, m, loc, rot, sc, smusso=smusso)

def testo(t, m, loc, size, spess=0.06, rot=(0, 0, 0), smusso=0.008):
    cu = bpy.data.curves.new('t', 'FONT'); cu.body = t; cu.size = size; cu.extrude = spess; cu.bevel_depth = smusso
    cu.align_x = 'CENTER'; cu.align_y = 'CENTER'
    try: cu.font = bpy.data.fonts.load(FONT, check_existing=True)
    except Exception: pass
    o = bpy.data.objects.new('t', cu); bpy.context.scene.collection.objects.link(o)
    o.location = loc; o.rotation_euler = rot; o.data.materials.append(m)
    return o

def sole(az, el, forza=3.2, col=(1.0, 0.93, 0.8), angolo=8):
    l = bpy.data.lights.new('s', 'SUN'); l.energy = forza; l.color = col; l.angle = math.radians(angolo)
    o = bpy.data.objects.new('s', l); bpy.context.scene.collection.objects.link(o)
    o.rotation_euler = (math.radians(90 - el), 0, math.radians(az))
    return o

def camera(incl, scala, mira=(0, 0, 0), dist=30):
    """camera ortografica: incl = gradi sopra l'orizzonte (90 = dall'alto)"""
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = scala
    o = bpy.data.objects.new('c', c); bpy.context.scene.collection.objects.link(o)
    a = math.radians(incl)
    o.location = (mira[0], mira[1] - dist * math.cos(a), mira[2] + dist * math.sin(a))
    o.rotation_euler = (math.radians(90 - incl), 0, 0)
    bpy.context.scene.camera = o
    return o

def scatta(path, qualita=88):
    sc = bpy.context.scene
    sc.render.image_settings.file_format = 'WEBP'
    sc.render.image_settings.color_mode = 'RGBA'
    sc.render.image_settings.quality = qualita
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
