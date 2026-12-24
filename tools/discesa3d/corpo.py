# Attrezzi per le miniature del dungeon: un uomo del kit CC0 KayKit (scheletro, pose e vestiti) a cui si cambiano colori, testa e armi,
# le teste scolpite, le armi nostre, la basetta e lo scatto delle tre pose. I personaggi guardano verso -y, la testa sta intorno a (0, 0, 1.7).
import os, sys, math, glob, bpy, bmesh
QUI = os.path.dirname(os.path.abspath(__file__))
for d in ('forgia3d', 'accordi3d'): sys.path.insert(0, os.path.join(QUI, '..', d))
import numpy as np
from mathutils import Vector, Matrix
from base import *
from base import _nuovo
from natura import tubo, curva
from animali import pelle
V = Vector
KAY = os.environ.get('KAYKIT', '/home/claude/kaykit-game-assets/kaykit-character-pack-adventures-1.0')
T = Vector((0, 0, 1.7))
luce = lambda col, f=1.8: mat(col, .3, emit=col, forza=f)
oro = lambda: mat('#e8b33c', .3, .8)
ferro = lambda c='#aeb8c6': mat(c, .32, .75)

def file_kit(nome): return glob.glob(KAY + '/**/' + nome, recursive=True)[0]
def rgb(c): return np.array([int(c[k:k + 2], 16) / 255 for k in (1, 3, 5)], np.float32)

class Uomo:
    """base: Knight, Barbarian, Rogue, Rogue_Hooded, Mage. celle: {parte: {casella della tavolozza: colore}} ('*' = ovunque)"""
    def __init__(s, base, tieni=(), celle=None, via=()):
        prima = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=file_kit('Characters/gltf/%s.glb' % base))
        s.pezzi = [o for o in bpy.data.objects if o not in prima]
        s.arm = next(o for o in s.pezzi if o.type == 'ARMATURE')
        corpo = ('_Arm', '_Body', '_Head', '_Leg', '_Cape', '_Hat', '_Helmet')
        s.mani = {}
        for o in s.pezzi:
            if o.type != 'MESH': continue
            if o.parent_bone in ('handslot.r', 'handslot.l'): s.mani.setdefault(o.parent_bone[-1], o)
            if not (any(c in o.name for c in corpo) or o.name in tieni) or any(v in o.name for v in via): o.hide_render = True
            else: s.tingi(o, celle or {})
    def tingi(s, o, celle):
        c = dict(celle.get('*', {}))
        for k, v in celle.items():
            if k != '*' and k in o.name: c.update(v)
        if not c: return
        m = o.data.materials[0].copy(); n = next(n for n in m.node_tree.nodes if n.type == 'TEX_IMAGE'); im = n.image.copy()
        w, h = im.size; a = np.empty(w * h * 4, np.float32); n.image.pixels.foreach_get(a); a = a.reshape(h, w, 4)
        for k, col in c.items():
            r, q = divmod(k, 8); y1 = h - r * h // 4; z = a[y1 - h // 4:y1, q * w // 8:(q + 1) * w // 8, :3]
            lum = z.max(2, keepdims=True); f = np.clip(lum / max(.02, float(lum.mean())), .62, 1.32); z[:] = np.clip(rgb(col) * f, 0, 1)
        im.pixels.foreach_set(a.ravel()); im.update(); im.pack(); n.image = im; o.data = o.data.copy(); o.data.materials[0] = m
        for x in m.node_tree.nodes:
            if x.type == 'BSDF_PRINCIPLED': x.inputs['Roughness'].default_value = .58
    def osso(s, nome, oggetti):
        """attacca a un osso i pezzi disegnati nella posa di riposo"""
        b = s.arm.data.bones[nome]; inv = (s.arm.matrix_world @ b.matrix_local @ Matrix.Translation((0, b.length, 0))).inverted()
        for o in oggetti: o.parent = s.arm; o.parent_type = 'BONE'; o.parent_bone = nome; o.matrix_parent_inverse = inv
        s.pezzi += oggetti
    def testa(s, f, *a, **k): s.osso('head', raccogli(f, *a, **k))
    def petto(s, f, *a, **k): s.osso('chest', raccogli(f, *a, **k))
    def mano(s, lato, f, *a, **k):
        """un'arma disegnata con l'impugnatura nell'origine e la punta verso +z"""
        w = s.mani[lato]
        for o in raccogli(f, *a, **k):
            loc = Matrix.LocRotScale(o.location, o.rotation_euler, o.scale)
            o.parent = w.parent; o.parent_type = w.parent_type; o.parent_bone = w.parent_bone; o.matrix_parent_inverse = w.matrix_parent_inverse.copy()
            o.matrix_basis = w.matrix_basis @ loc; s.pezzi.append(o)
    def kit(s, lato, nome, scala=1.0, celle=None):
        def f():
            prima = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=file_kit('Assets/gltf/%s.gltf' % nome))
            for o in [o for o in bpy.data.objects if o not in prima]:
                if o.type == 'MESH': o.parent = None; o.matrix_world = Matrix.Scale(scala, 4); s.tingi(o, {'': celle or {}})
                else: bpy.data.objects.remove(o)
        s.mano(lato, f)
    def posa(s, nome, t):
        artigli = nome == 'Artigli'          # braccia levate per ghermire: non c'è nel kit, si parte da fermo e si alzano le braccia
        if artigli: nome, t = 'Unarmed_Idle', .1
        az = next(a for a in bpy.data.actions if a.name == nome or a.name.startswith(nome + '_') and nome[-1] != '_')
        ad = s.arm.animation_data
        for tr in ad.nla_tracks: tr.mute = True
        ad.action = az
        if az.slots: ad.action_slot = az.slots[0]
        a, b = az.frame_range; x = a + (b - a) * t; bpy.context.scene.frame_set(int(x), subframe=x - int(x))
        if artigli:
            bpy.context.view_layer.update(); m = {b.name: b.matrix_basis.copy() for b in s.arm.pose.bones}; ad.action = None
            for b in s.arm.pose.bones: b.matrix_basis = m[b.name]
            for l, g in (('l', 1), ('r', -1)):
                for n, d in (('upperarm.', (g * .9, -.3, .45)), ('lowerarm.', (g * .55, -.45, 1)), ('wrist.', (g * .1, -.7, .7)), ('hand.', (g * .1, -.8, .5))):
                    bpy.context.view_layer.update(); b = s.arm.pose.bones[n + l]; p = b.head.copy(); q = (b.tail - b.head).rotation_difference(V(d))
                    b.matrix = Matrix.Translation(p) @ q.to_matrix().to_4x4() @ Matrix.Translation(-p) @ b.matrix

def raccogli(f, *a, **k):
    prima = set(bpy.data.objects); f(*a, **k); bpy.context.view_layer.update()
    return [o for o in bpy.data.objects if o not in prima]

# ---------------- teste ----------------
def occhi(col='#ffd83a', dx=.2, z=1.76, y=-.47, r=.095, pupilla=True, truci=None, luminosi=0.0):
    for s in (-1, 1):
        p = V((s * dx, y, z))
        palla(mat(col, .25, emit=col, forza=luminosi) if luminosi else mat(col, .25), p, r, sc=(1, .55, 1), sub=3)
        if pupilla:
            palla(mat('#0c0907', .1), p + V((-s * r * .12, -r * .48, 0)), r * .5, sc=(.8, .5, 1.1), sub=2)
            palla(luce('#ffffff', 1.4), p + V((r * .25, -r * .7, r * .35)), r * .16, sub=1)
        if truci: tubo([tuple(p + V((-s * r * 1.1, -r * .5, r * .55))), tuple(p + V((s * r * .2, -r * .6, r * 1.15))), tuple(p + V((s * r * 1.35, -r * .1, r * 1.65)))], [r * .34, r * .36, r * .16], mat(truci, .7), 8)

def teschio(col='#efe6cf', orbite='#ff5a2a'):
    pelle([('p', (0, .02, 1.82), (.49, .47, .44)), ('p', (0, -.17, 1.5), (.29, .3, .2)), ('p', (-.25, -.24, 1.62), (.15, .16, .11)), ('p', (.25, -.24, 1.62), (.15, .16, .11))], col, .028, ruvido=.6, grana=.1)
    for s in (-1, 1):
        palla(mat('#17100c', .9), (s * .19, -.4, 1.74), .15, sc=(1, .5, 1.05), sub=3)
        palla(luce(orbite, 3.0), (s * .19, -.47, 1.73), .062, sub=2)
    palla(mat('#17100c', .9), (0, -.46, 1.58), .055, sc=(1, .5, 1.3), sub=2)
    for i in range(5): cubo(mat('#fff8e4', .5), (-.16 + i * .08, -.455 + abs(i - 2) * .018, 1.42), (.062, .05, .12), smusso=.012)

def testa_viva(pel, naso=.09, bozza=0.0, mento=0.0, voxel=.028):
    pelle([('p', (0, 0, 1.74), (.5, .47, .47)), ('p', (0, -.16, 1.5 - mento), (.33, .32, .2)), ('p', (0, -.32, 1.88), (.36, .16, .08 + bozza))], pel, voxel, ruvido=.62, grana=.09)
    if naso: palla(mat(pel, .55), (0, -.53, 1.64), naso, sc=(1, 1.1, .95), sub=3)

def orecchie_punta(pel, lun=.62, su=.18, dentro='#c98a7a'):
    for s in (-1, 1):
        pelle([('t', [(s * .4, .02, 1.72), (s * (.4 + lun * .5), .04, 1.76 + su * .5), (s * (.4 + lun), .08, 1.72 + su)], [.13, .11, .015])], pel, .024, ruvido=.65)
        palla(mat(dentro, .8), (s * (.42 + lun * .32), -.06, 1.75 + su * .3), .1, sc=(2.0, .35, .62), rot=(0, -s * su * .9, 0), sub=2)

def corna(col='#efe2c4', base=(.24, -.05, 2.08), via=(.56, 0, 2.3), punta=(.5, -.1, 2.72), r=.11):
    for s in (-1, 1):
        q = curva((s * base[0], base[1], base[2]), (s * via[0], via[1], via[2]), (s * via[0], via[1], via[2]), (s * punta[0], punta[1], punta[2]), 10)
        tubo(q, [r * (1 - i / 11) + .008 for i in range(11)], mat(col, .5, grana=.18, scala=14), 14)

def zanne(col='#fff6e0', dx=.15, z=1.47, su=.17, r=.045):
    for s in (-1, 1): cil(mat(col, .4), (s * dx, -.47, z + su * .4), r, su, 10, r2=.006, rot=(-.15, s * .12, 0), smusso=0)

def bocca_denti(z=1.5, largo=.42, h=.1, denti=6, y=-.46):
    palla(mat('#3a0f12', .7), (0, y + .03, z), 1, sc=(largo * .55, .07, h), sub=3)
    for i in range(denti):
        x = (i - (denti - 1) / 2) * largo / denti; cil(mat('#fff8e6', .4), (x, y - .025 + abs(x) * .16, z + h * .42 * (1 if i % 2 else -1)), .034, h * .9, 6, r2=.004, rot=(math.pi if i % 2 else 0, 0, 0), smusso=0)

def barba(col, lun=.5, largo=.36):
    pelle([('p', (0, -.3, 1.5), (largo, .2, .2)), ('t', [(0, -.36, 1.5), (0, -.48, 1.5 - lun * .55), (0, -.46, 1.5 - lun)], [largo * .72, largo * .42, .03]), ('p', (-.17, -.48, 1.58), (.15, .07, .06), (0, .3, 0)), ('p', (.17, -.48, 1.58), (.15, .07, .06), (0, -.3, 0))], col, .026, ruvido=.85, grana=.18)

def muso_lupo(pel, muso, occhio='#ffd83a', aperta=False, orecchie=1.0, dentro='#d88a86'):
    """testa di lupo sulle spalle di un uomo"""
    def tinta(p, n): return muso if p.y < -.3 and p.z < 1.68 or (p.z < 1.5 and p.y < -.05) else pel
    parti = [('p', (0, .02, 1.75), (.47, .44, .42)), ('t', [(0, -.3, 1.68), (0, -.62, 1.62), (0, -.82, 1.6)], [.24, .17, .11]), ('p', (-.38, .05, 1.6), (.18, .2, .24)), ('p', (.38, .05, 1.6), (.18, .2, .24)), ('t', [(0, -.2, 1.45), (0, -.62, 1.36 if aperta else 1.46)], [.15, .08])]
    pelle(parti, tinta, .027, ruvido=.85, grana=.16)
    for s in (-1, 1):
        pelle([('t', [(s * .27, .02, 2.0), (s * .33, .05, 2.0 + .24 * orecchie), (s * .34, .08, 2.0 + .46 * orecchie)], [.16, .1, .015])], pel, .024, ruvido=.85)
        palla(mat(dentro, .8), (s * .315, -.09, 2.14), .08, sc=(.75, .4, 1.6), sub=2)
        for k in range(2): cil(mat('#fffaf0', .4), (s * (.07 + k * .05), -.8 + k * .13, 1.51), .026, .12, 6, r2=.003, rot=(math.pi, 0, 0), smusso=0)
    palla(mat('#141010', .3), (0, -.91, 1.66), .075, sc=(1.15, .8, .85), sub=3)
    occhi(occhio, .19, 1.84, -.39, .085, truci=pel)

def corona(z=2.12, r=.43, punte=8, h=.26, gemma='#e0304a'):
    toro(oro(), (0, 0, z), r, .05); cil(oro(), (0, 0, z + .06), r, .13, 40, smusso=.01, liscio=True)
    for i in range(punte):
        a = math.tau * i / punte - math.pi / 2; p = V((math.cos(a) * r * .95, math.sin(a) * r * .95, z + .1))
        cil(oro(), p + V((0, 0, h * .5)), .085, h, 10, r2=.01, smusso=0)
        if i % 2 == 0: palla(luce(gemma, .5), V((math.cos(a) * (r + .03), math.sin(a) * (r + .03), z + .05)), .05, sub=2)

def tricorno(col, bordo='#e8b33c', z=2.02):
    cil(mat(col, .8, grana=.1), (0, .02, z + .16), .4, .3, 32, r2=.33, smusso=.05)
    for a in (-math.pi / 2 - 1.05, -math.pi / 2 + 1.05, math.pi / 2):
        q = V((math.cos(a), math.sin(a), 0)); t = V((-q.y, q.x, 0)); c = V((0, .02, z)) + q * .47
        pelle([('t', [tuple(c - t * .56 + V((0, 0, .1)) - q * .16), tuple(c + V((0, 0, .2))), tuple(c + t * .56 + V((0, 0, .1)) - q * .16)], [.06, .15, .06])], col, .024, ruvido=.8)
        tubo([tuple(c - t * .58 + V((0, 0, .17)) - q * .15), tuple(c + q * .03 + V((0, 0, .35))), tuple(c + t * .58 + V((0, 0, .17)) - q * .15)], [.022, .026, .022], mat(bordo, .4, .5), 8)

def cappuccio(col, buio=True):
    o = pelle([('p', (0, .06, 1.75), (.57, .54, .56)), ('t', [(0, .3, 2.1), (0, .56, 2.2), (0, .74, 2.02)], [.26, .14, .03]), ('p', (0, .1, 1.24), (.5, .36, .18))], col, .028, ruvido=.85, liscio=3)
    b = palla(mat(col), (0, -.52, 1.7), 1, sc=(.38, .5, .4), sub=4)
    md = o.modifiers.new('b', 'BOOLEAN'); md.operation = 'DIFFERENCE'; md.object = b; md.solver = 'EXACT'
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = me
    bpy.data.objects.remove(b)
    if buio: palla(mat('#100c12', .95), (0, -.0, 1.7), .4, sub=3)

def elmo_chiuso(col, bordo, visiera='#ff4a2a', cimiero=None, corna_col=None):
    pelle([('p', (0, 0, 1.76), (.53, .52, .52)), ('p', (0, -.12, 1.45), (.41, .42, .26))], col, .028, ruvido=.35, grana=.05)
    cubo(mat('#0d0a0c', .9), (0, -.5, 1.76), (.62, .16, .13), smusso=.03)
    for s in (-1, 1): palla(luce(visiera, 3.2), (s * .17, -.575, 1.76), .062, sc=(1.4, .5, .8), sub=2)
    cubo(mat(bordo, .35, .6), (0, -.545, 1.56), (.075, .06, .42), smusso=.02); toro(mat(bordo, .35, .6), (0, 0, 1.96), .49, .035, sc=(1, .98, 1))
    for i in (-2, -1, 1, 2): cubo(mat('#0d0a0c', .9), (i * .095, -.52 + abs(i) * .025, 1.44), (.035, .08, .13), smusso=.01)
    if cimiero: pelle([('t', [(0, -.32, 2.2), (0, -.05, 2.5), (0, .4, 2.42), (0, .66, 1.98)], [.08, .15, .15, .04])], cimiero, .026, ruvido=.85, grana=.22)
    if corna_col: corna(corna_col, (.42, 0, 1.98), (.86, 0, 2.05), (.82, -.12, 2.56), .115)

# ---------------- armi (impugnatura nell'origine, punta verso +z) ----------------
def arco(legno='#8a5a30', corda='#f0e8d0', freccia='#c9d2dc', luminosa=None):
    tubo([(0, .2, -.86), (0, -.06, -.62), (0, -.24, -.26), (0, -.2, 0), (0, -.24, .26), (0, -.06, .62), (0, .2, .86)], [.025, .05, .06, .065, .06, .05, .025], mat(legno, .55, grana=.14, scala=9), 12)
    tubo([(0, .2, -.86), (0, .34, 0), (0, .2, .86)], [.012] * 3, mat(corda, .6), 6)
    tubo([(0, .36, 0), (0, -.62, 0)], [.02, .02], mat('#d8c49a', .7), 8)
    cil(luce(luminosa, 2.4) if luminosa else ferro(freccia), (0, -.72, 0), .06, .2, 8, r2=.004, rot=(math.pi / 2, 0, 0), smusso=0)

def sciabola(lama='#dfe6ee', guardia='#e8b33c'):
    pts = [(-.07, 0), (.07, 0), (.1, .35), (.05, .7), (-.1, 1.02), (-.34, 1.28), (-.22, .98), (-.1, .66), (-.06, .35)]
    poligono(mat(lama, .25, .7), pts, .045, loc=(0, .022, .1), rot=(math.pi / 2, 0, 0), smusso=.012)
    cil(mat('#5a3320', .7), (0, 0, -.06), .045, .3, 10, smusso=0); toro(mat(guardia, .35, .7), (0, 0, .08), .13, .032, sc=(1.2, .8, 1)); palla(mat(guardia, .35, .7), (0, 0, -.23), .065, sub=2)

def clava(legno='#7a4f2c', chiodi='#d8d2c4', s=1.0):
    pelle([('t', [(0, 0, -.32 * s), (0, 0, .3 * s), (0, 0, .75 * s), (0, 0, 1.15 * s)], [.055, .08, .17 * s, .21 * s])], legno, .026, ruvido=.85, grana=.24)
    for i in range(9):
        a = i * 2.4; z = (.62 + .065 * i) * s; r = .19 * s
        cil(mat(chiodi, .4, .4), (math.cos(a) * r * 1.2, math.sin(a) * r * 1.2, z), .045, .17, 7, r2=.004, rot=(0, math.pi / 2, a), smusso=0)

def falce(lama='#c9d2dc', manico='#4a3426'):
    tubo([(0, 0, -.85), (.05, 0, .2), (0, 0, 1.35)], [.042, .045, .042], mat(manico, .8, grana=.18, scala=8), 10)
    pts = [(0, .1), (.28, .2), (.62, .12), (.95, -.18), (1.08, -.5), (.82, -.2), (.5, -.06), (.2, -.04), (0, -.06)]
    poligono(mat(lama, .25, .7), pts, .045, loc=(-.04, .022, 1.3), rot=(math.pi / 2, 0, 0), smusso=.012, sc=(1, 1, 1)); cil(mat('#6a5a4a', .5, .4), (0, 0, 1.3), .07, .2, 10, smusso=.01)

def tridente(col='#e8b33c', manico='#3a6a6a'):
    tubo([(0, 0, -.85), (0, 0, 1.0)], [.042, .042], mat(manico, .6), 10)
    tubo([(-.3, 0, 1.55), (-.3, 0, 1.2), (0, 0, 1.02), (.3, 0, 1.2), (.3, 0, 1.55)], [.02, .045, .055, .045, .02], mat(col, .3, .7), 10)
    for x, z in ((-.3, 1.62), (0, 1.72), (.3, 1.62)): cil(mat(col, .3, .7), (x, 0, z), .075, .28, 8, r2=.004, smusso=0)
    tubo([(0, 0, 1.0), (0, 0, 1.6)], [.045, .035], mat(col, .3, .7), 10)

def bastone(legno='#6a4426', gemma='#7ad0ff', forma='globo'):
    tubo([(0, 0, -.85), (.04, 0, 0), (-.02, 0, .8), (0, 0, 1.15)], [.045, .05, .05, .06], mat(legno, .8, grana=.2, scala=8), 12)
    if forma == 'globo':
        for a in (0, 2.1, 4.2): tubo([(0, 0, 1.12), (math.cos(a) * .2, math.sin(a) * .2, 1.26), (math.cos(a) * .15, math.sin(a) * .15, 1.52)], [.045, .035, .01], mat(legno, .8, grana=.2, scala=8), 8)
        palla(mat(gemma, .1, emit=gemma, forza=1.8), (0, 0, 1.36), .16, sub=3)
    elif forma == 'teschio':
        palla(mat('#efe6cf', .6), (0, 0, 1.36), .2, sub=3); palla(mat('#efe6cf', .6), (0, -.08, 1.2), .12, sub=2)
        for s in (-1, 1): palla(luce(gemma, 3), (s * .08, -.18, 1.36), .05, sub=2)
        for s in (-1, 1): tubo([(s * .14, 0, 1.46), (s * .34, 0, 1.56), (s * .36, 0, 1.76)], [.06, .045, .006], mat('#d8c8a4', .6), 8)
    elif forma == 'cristallo':
        for x, z, r, h, t in ((0, 1.42, .11, .6, 0), (-.13, 1.3, .07, .38, -.4), (.13, 1.32, .07, .4, .4)): cil(mat(gemma, .08, emit=gemma, forza=.8), (x, 0, z), r, h, 6, r2=.01, rot=(0, t, 0), smusso=.004)
    elif forma == 'croce':
        cubo(oro(), (0, 0, 1.42), (.11, .08, .62), smusso=.025); cubo(oro(), (0, 0, 1.5), (.42, .08, .11), smusso=.025); palla(luce('#fff2b0', 1.6), (0, -.06, 1.5), .06, sub=2)
    elif forma == 'conchiglia':
        for i in range(5): palla(mat('#f4c8d8', .4), ((i - 2) * .075, 0, 1.36 + .05 * (2 - abs(i - 2))), .09, sc=(.5, .6, 1.7), rot=(0, (i - 2) * .3, 0), sub=2)
        palla(luce(gemma, 1.8), (0, -.09, 1.28), .085, sub=2)

def ascia_guerra(lama='#aeb8c6', manico='#4a3224', gemma=None):
    tubo([(0, 0, -.6), (0, 0, 1.2)], [.05, .05], mat(manico, .75, grana=.18, scala=8), 10)
    for s in (-1, 1):
        pts = [(s * .04, .16), (s * .28, .34), (s * .5, .38), (s * .56, 0), (s * .5, -.38), (s * .28, -.34), (s * .04, -.16)]
        poligono(mat(lama, .3, .7), pts if s > 0 else pts[::-1], .06, loc=(0, .03, .95), rot=(math.pi / 2, 0, 0), smusso=.018)
    cil(mat('#e8b33c', .3, .7), (0, 0, .95), .09, .4, 12, smusso=.02)
    if gemma: palla(luce(gemma, 1.6), (0, -.09, .95), .08, sub=2)

def spadone(lama='#dfe6ee', guardia='#e8b33c', bagliore=None, lun=1.35):
    m = mat(lama, .25, .6, emit=bagliore, forza=.9) if bagliore else mat(lama, .25, .7)
    poligono(m, [(-.11, 0), (.11, 0), (.125, lun * .85), (0, lun * 1.05), (-.125, lun * .85)], .055, loc=(0, .027, .12), rot=(math.pi / 2, 0, 0), smusso=.02)
    cubo(mat(guardia, .35, .7), (0, 0, .1), (.5, .11, .09), smusso=.03); cil(mat('#4a2418', .75), (0, 0, -.1), .045, .34, 10, smusso=0); palla(mat(guardia, .35, .7), (0, 0, -.29), .075, sub=2)

def scettro():
    cil(oro(), (0, 0, .2), .045, 1.5, 12, smusso=0)
    for z in (-.5, .3, .85): toro(oro(), (0, 0, z), .07, .025)
    for a in range(4): tubo([(0, 0, .92), (math.cos(a * 1.57) * .24, math.sin(a * 1.57) * .24, 1.1), (math.cos(a * 1.57) * .17, math.sin(a * 1.57) * .17, 1.4)], [.045, .04, .012], oro(), 8)
    palla(mat('#ff3a5a', .08, emit='#ff3a5a', forza=1.6), (0, 0, 1.18), .16, sub=3)

def piccozza():
    tubo([(0, 0, -.4), (0, 0, 1.0)], [.045, .045], mat('#8a5a30', .75, grana=.18, scala=8), 10)
    tubo([(-.5, 0, .84), (-.2, 0, 1.0), (.1, 0, 1.0), (.42, 0, .9)], [.012, .06, .07, .055], ferro('#c9d2dc'), 10)

def croce_mano():
    cubo(oro(), (0, 0, .32), (.12, .09, .95), smusso=.03); cubo(oro(), (0, 0, .5), (.52, .09, .12), smusso=.03); palla(luce('#fff2b0', 1.6), (0, -.06, .5), .07, sub=2)

def lanterna(col='#ffd070', giu=.35):
    tubo([(0, 0, 0), (0, 0, -giu)], [.02, .02], ferro('#5a5a62'), 6)
    cil(ferro('#4a4a52'), (0, 0, -giu - .03), .15, .08, 8, r2=.06, smusso=.01); cil(mat(col, .2, emit=col, forza=2.6), (0, 0, -giu - .22), .11, .28, 10, smusso=.02); cil(ferro('#4a4a52'), (0, 0, -giu - .4), .15, .07, 8, smusso=.01)

def scudo(col, bordo='#e8b33c', segno=None, segno_col='#f6ecd6', gr=1.0):
    s = gr
    pts = [(-.48, .5), (0, .6), (.48, .5), (.46, -.05), (.26, -.48), (0, -.72), (-.26, -.48), (-.46, -.05)]
    sc = lambda k: [(x * k * s, y * k * s) for x, y in pts]
    poligono(mat(bordo, .35, .6), sc(1.0), .1, loc=(0, -.06, 0), rot=(math.pi / 2, 0, 0), smusso=.03); poligono(mat(col, .5, grana=.07), sc(.84), .06, loc=(0, -.14, 0), rot=(math.pi / 2, 0, 0), smusso=.02)
    if segno == 'croce': cubo(mat(segno_col, .4), (0, -.21, -.02), (.13, .05, .8 * s), smusso=.015); cubo(mat(segno_col, .4), (0, -.21, .12), (.52 * s, .05, .13), smusso=.015)
    if segno == 'teschio':
        palla(mat(segno_col, .5), (0, -.2, .1), .2, sc=(1, .4, 1), sub=3); palla(mat(segno_col, .5), (0, -.2, -.08), .12, sc=(1, .4, 1), sub=2)
        for k in (-1, 1): palla(mat('#17100c', .9), (k * .08, -.27, .1), .055, sc=(1, .4, 1), sub=2)
    if segno == 'borchia': palla(mat(bordo, .35, .6), (0, -.18, .02), .17, sc=(1, .6, 1), sub=3)

# ---------------- sul corpo ----------------
def ali(col, ossa, apertura=1.0, z=1.15, su=.75):
    """ali di pelle: tre dita e la membrana"""
    for s in (-1, 1):
        base = V((s * .16, .34, z)); gomito = V((s * .72 * apertura, .5, z + su)); dita = [V((s * 1.5 * apertura, .55, z + su * .75)), V((s * 1.28 * apertura, .55, z - .12)), V((s * .74 * apertura, .5, z - .42))]
        bm = bmesh.new(); vb, vg = bm.verts.new(base), bm.verts.new(gomito); vd = [bm.verts.new(d) for d in dita]
        mz = [bm.verts.new((a + b) / 2 + (gomito - (a + b) / 2) * .22) for a, b in zip(dita, dita[1:] + [base])]
        for a, b, c in ((vg, vd[0], mz[0]), (vg, mz[0], vd[1]), (vg, vd[1], mz[1]), (vg, mz[1], vd[2]), (vg, vd[2], mz[2]), (vg, mz[2], vb)): bm.faces.new((a, b, c))
        o = _nuovo('ala', bm, mat(col, .75, grana=.12, scala=6)); md = o.modifiers.new('s', 'SOLIDIFY'); md.thickness = .035
        for d in dita: tubo([tuple(gomito), tuple((gomito + d) / 2 + V((0, -.03, .05))), tuple(d)], [.05, .035, .008], mat(ossa, .6), 8)
        tubo([tuple(base), tuple(gomito)], [.075, .055], mat(ossa, .6), 10); cil(mat('#efe2c4', .5), gomito + V((0, 0, .1)), .05, .2, 8, r2=.004, smusso=0)

def spallacci(col, bordo, punte=False):
    for s in (-1, 1):
        palla(mat(col, .4, .4), (s * .42, .02, 1.16), .24, sc=(1.1, 1.05, .8), sub=3); toro(mat(bordo, .35, .6), (s * .42, .02, 1.08), .235, .03, sc=(1.1, 1.05, 1))
        if punte:
            for k in (-.12, .1): cil(mat('#e4dcc8', .4), (s * (.5 + k * .5), .02 + k, 1.4 - abs(k)), .06, .26, 8, r2=.004, rot=(0, s * .5, 0), smusso=0)

def tunica(col, orlo=None, largo=.56):
    """gonna lunga che copre le gambe (sulle anche)"""
    bm = bmesh.new(); an = []; na, nz = 48, 12
    for j in range(nz + 1):
        z = .05 + .62 * j / nz; r = .34 + (largo - .34) * (1 - j / nz) ** .9
        an.append([bm.verts.new((math.cos(math.tau * i / na) * r * (1 + .035 * math.sin(i * math.tau / na * 9) * (1 - j / nz)), math.sin(math.tau * i / na) * r * .92 * (1 + .035 * math.sin(i * math.tau / na * 9) * (1 - j / nz)), z)) for i in range(na)])
    for j in range(nz):
        for i in range(na): bm.faces.new((an[j][i], an[j][(i + 1) % na], an[j + 1][(i + 1) % na], an[j + 1][i]))
    bm.faces.new(an[-1]); bm.faces.new(an[0][::-1]); _nuovo('tunica', bm, mat(col, .78, grana=.09, scala=9), liscio=True)
    if orlo: toro(mat(orlo, .6), (0, 0, .09), largo - .01, .04, sc=(1, .92, 1))

def costole(col='#efe6cf'):
    for z, r in ((1.12, .3), (.98, .32), (.84, .28)): toro(mat(col, .6), (0, -.06, z), r, .042, sc=(1.05, .95, 1), rot=(-.18, 0, 0))
    cubo(mat(col, .6), (0, -.36, .98), (.09, .07, .4), smusso=.03)

def pelo_spalle(col, r=.42):
    pelle([('p', (math.cos(a) * r, math.sin(a) * r * .75 + .02, 1.2 + .03 * (k % 2)), (.17, .16, .13)) for k, a in enumerate([i * math.tau / 11 for i in range(11)])], col, .028, ruvido=.95, grana=.2)

# ---------------- basetta e scatto ----------------
def basetta(tipo, r=.8):
    """miniature su una basetta: verde e oro per l'eroe, rossa per i mostri, viola e oro per i boss"""
    c = {'eroe': ('#2e8b57', '#ffd45a'), 'mostro': ('#5a1f1c', '#e0402c'), 'boss': ('#4a1f5e', '#ffb52e')}[tipo]
    cil(mat('#241a18', .9), (0, 0, -.09), r, .16, 48, smusso=.03); cil(mat(c[0], .75, grana=.2, scala=6), (0, 0, -.015), r * .9, .03, 48, smusso=.01)
    toro(mat(c[1], .4, emit=c[1], forza=.35), (0, 0, -.02), r * .95, .055, sc=(1, 1, .6))

def luci():
    sole(-32, 48, 3.3); sole(64, 24, 1.1, (.65, .74, 1.0), 20); sole(180, 30, 1.6, (1.0, .82, .6), 20)
