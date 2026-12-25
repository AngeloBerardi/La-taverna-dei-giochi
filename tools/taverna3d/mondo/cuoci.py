"""Modella la scena, calcola la luce con Cycles (sole, cielo, lampade: tre canali separati) e scrive assets/mondo/mondo.bin
  python3 tools/taverna3d/mondo/cuoci.py [campioni] [--veloce]"""
import sys, os, json, struct, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, bpy, math, mathutils
from forme import G; import scena
t0 = time.time(); N = int(sys.argv[1]) if len(sys.argv) > 1 and sys.argv[1].isdigit() else 192
scena.tutto(); print('modellato', round(time.time() - t0, 1), {k: v['n'] for k, v in G.items()}, flush=True)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = N; sc.cycles.use_denoising = False
sc.cycles.max_bounces = 3; sc.cycles.diffuse_bounces = 3; sc.render.bake.use_pass_direct = True; sc.render.bake.use_pass_indirect = True; sc.render.bake.use_pass_color = False; sc.render.bake.target = 'VERTEX_COLORS'; sc.cycles.sample_clamp_indirect = 6
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground')
out = w.node_tree.nodes.get('World Output') or w.node_tree.nodes.new('ShaderNodeOutputWorld'); w.node_tree.links.new(bg.outputs[0], out.inputs[0]); bg.inputs[0].default_value = (1, 1, 1, 1)
B = lambda p: np.stack([p[:, 0], -p[:, 2], p[:, 1]], 1)
mat = bpy.data.materials.new('m'); mat.use_nodes = True; bs = mat.node_tree.nodes.get('Principled BSDF'); bs.inputs['Base Color'].default_value = (.55, .5, .45, 1); bs.inputs['Roughness'].default_value = 1
if 'Specular IOR Level' in bs.inputs: bs.inputs['Specular IOR Level'].default_value = 0
obj = {}
for n, q in G.items():
    v = np.concatenate(q['v']); me = bpy.data.meshes.new(n); me.from_pydata(B(v).tolist(), [], q['f']); me.polygons.foreach_set('use_smooth', q['s']); me.update()
    a = me.color_attributes.new('luce', 'FLOAT_COLOR', 'CORNER'); me.color_attributes.active_color = a; me.materials.append(mat); o = bpy.data.objects.new(n, me); sc.collection.objects.link(o); obj[n] = o; q['V'] = v
sole = bpy.data.objects.new('sole', bpy.data.lights.new('sole', 'SUN')); sole.data.energy = 3.14; sole.data.angle = .06; sc.collection.objects.link(sole)
d = mathutils.Vector((-.62, -.95, -.42)); d = mathutils.Vector((d.x, -d.z, d.y)); sole.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()   # luce da destra-dietro chi guarda
lamp = []
for i, (x, y, z, p, r, dv) in enumerate(scena.LUCI):
    L = bpy.data.objects.new('l%d' % i, bpy.data.lights.new('l%d' % i, 'POINT')); L.data.energy = p * 12; L.data.shadow_soft_size = r; L.location = (x, -z, y); sc.collection.objects.link(L); lamp.append(L)
ris = {n: [] for n in obj}
for passo, (s, c, l) in dict(sole=(1, 0, 0), cielo=(0, 1, 0), lampade=(0, 0, 1)).items():
    sole.hide_render = not s; bg.inputs[1].default_value = c; [setattr(x, 'hide_render', not l) for x in lamp]
    for n, o in obj.items():
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; t = time.time()
        bpy.ops.object.bake(type='DIFFUSE'); a = np.empty(len(o.data.loops) * 4, 'f4'); o.data.color_attributes['luce'].data.foreach_get('color', a); ris[n].append(a.reshape(-1, 4)[:, 0].copy()); print(passo, n, round(time.time() - t, 1), 's max', round(float(a.max()), 2), 'media', round(float(a.reshape(-1, 4)[:, 0].mean()), 3), flush=True)
# ---- scrittura: vertici fusi per posizione+normale+colore, triangoli indicizzati
SC = np.array([1.3, 1.1, 3.2]); testa = dict(gruppi={}, luci=[[round(float(k), 2) for k in q[:4]] + [q[5]] for q in scena.LUCI], aloni=[[round(float(k), 2) for k in q[:4]] + [q[4]] for q in scena.ALONI], scala=SC.tolist()); corpo = b''
for n, o in obj.items():
    me = o.data; q = G[n]; me.calc_loop_triangles(); nl = len(me.loops); vi = np.empty(nl, 'i4'); me.loops.foreach_get('vertex_index', vi); no = np.empty(nl * 3, 'f4'); me.corner_normals.foreach_get('vector', no); no = no.reshape(-1, 3); no = np.stack([no[:, 0], no[:, 2], -no[:, 1]], 1)
    tri = np.empty(len(me.loop_triangles) * 3, 'i4'); me.loop_triangles.foreach_get('loops', tri); nq = np.clip(np.round(no * 127), -127, 127).astype('i1'); L = np.stack(ris[n], 1)
    chiave = np.concatenate([vi[:, None], (nq // 6).astype('i4')], 1); _, primo, inv = np.unique(chiave, axis=0, return_index=True, return_inverse=True); inv = inv.reshape(-1); m = len(primo)
    lu = np.zeros((m, 3)); cnt = np.bincount(inv, minlength=m); [np.add.at(lu[:, k], inv, L[:, k]) for k in range(3)]; lu /= cnt[:, None]
    e = inv[tri].reshape(-1, 3); E = np.concatenate([e[:, [0, 1]], e[:, [1, 2]], e[:, [2, 0]]]); E = np.concatenate([E, E[:, ::-1]]); vivo = lu[:, :2].sum(1) + lu[:, 2] * .3 > .012
    for _ in range(4):
        z = E[~vivo[E[:, 0]] & vivo[E[:, 1]]]
        if not len(z): break
        so = np.zeros((m, 3)); np.add.at(so, z[:, 0], lu[z[:, 1]]); nn = np.bincount(z[:, 0], minlength=m); ok = nn > 0; lu[ok] = so[ok] / nn[ok][:, None]; vivo |= ok
    lu = np.clip(np.sqrt(np.clip(lu / SC, 0, 1)) * 255, 0, 255).astype('u1')
    v = q['V'][vi[primo]]; c = np.concatenate(q['c'])[vi[primo]]; k = np.concatenate(q['k'])[vi[primo]]
    lo = v.min(0); hi = v.max(0); pq = np.round((v - lo) / (hi - lo) * 65535).astype('<u2'); idx = inv[tri].astype('<u4'); T = idx.reshape(-1, 3); T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]
    A = [np.concatenate([pq, np.zeros((m, 1), '<u2')], 1).tobytes(), np.concatenate([nq[primo], np.zeros((m, 1), 'i1')], 1).tobytes(), np.concatenate([np.round(c * 255).astype('u1'), k[:, None].astype('u1')], 1).tobytes(), np.concatenate([lu, np.concatenate(q['m'])[vi[primo]][:, None].astype('u1')], 1).tobytes(), T.astype('<u4').tobytes()]
    testa['gruppi'][n] = dict(v=m, i=int(T.size), lo=lo.round(4).tolist(), hi=hi.round(4).tolist(), da=len(corpo)); corpo += b''.join(A)
j = json.dumps(testa, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); f = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../assets/mondo/mondo.bin')); os.makedirs(os.path.dirname(f), exist_ok=True); import gzip; open(f, 'wb').write(gzip.compress(struct.pack('<I', len(j)) + j + corpo, 9, mtime=0))
print('scritto', f, round(os.path.getsize(f) / 1e6, 2), 'MB', {n: q['v'] for n, q in testa['gruppi'].items()}, round(time.time() - t0), 's')
if '--blend' in sys.argv: bpy.ops.wm.save_as_mainfile(filepath='/tmp/mondo.blend')
