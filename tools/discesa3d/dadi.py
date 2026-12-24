# I dadi energia (sei facce, poi quattro istanti di rotolamento) e le cinque icone delle caratteristiche. Uso: dadi.py CARTELLA
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from corpo import *
from mathutils import Euler, Quaternion
from PIL import Image
L = 104
PUNTI = {1: [(0, 0)], 2: [(-1, 1), (1, -1)], 3: [(-1, 1), (0, 0), (1, -1)], 4: [(-1, -1), (-1, 1), (1, -1), (1, 1)], 5: [(-1, -1), (-1, 1), (1, -1), (1, 1), (0, 0)], 6: [(-1, -1), (-1, 0), (-1, 1), (1, -1), (1, 0), (1, 1)]}
FACCE = {1: (0, 0, 1), 6: (0, 0, -1), 2: (0, -1, 0), 5: (0, 1, 0), 3: (1, 0, 0), 4: (-1, 0, 0)}

def striscia(nome, out, n, disegna, el=66, scala=1.9):
    f = Image.new('RGBA', (L * n, L)); tmp = os.path.join(out, '_d.png')
    for k in range(n):
        sc = scena(L, L, 40); disegna(k); luci(); camera(el, scala, (0, 0, 0))
        sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.filepath = tmp; bpy.ops.render.render(write_still=True); f.paste(Image.open(tmp).convert('RGBA'), (k * L, 0))
    os.remove(tmp); f.save(os.path.join(out, nome + '.webp'), quality=88, method=6)

def dado(k):
    def corpo():
        cubo(mat('#fff3da', .32), (0, 0, 0), (1.1, 1.1, 1.1), smusso=.17, seg=6)
        for v, n in FACCE.items():
            n = V(n); q = n.to_track_quat('Z', 'Y')
            for x, y in PUNTI[v]: palla(mat('#a01f24' if v == 1 else '#2a1a14', .35), n * .548 + q @ V((x * .27, y * .27, 0)), 1, sc=(.17, .17, .022) if v == 1 else (.112, .112, .02), rot=q.to_euler(), sub=3)
    p = raccogli(corpo); e = bpy.data.objects.new('v', None); bpy.context.scene.collection.objects.link(e)
    for o in p: o.parent = e
    e.rotation_mode = 'QUATERNION'
    if k < 6: e.rotation_quaternion = Euler((0, 0, -.16)).to_quaternion() @ V(FACCE[k + 1]).rotation_difference(V((0, 0, 1)))
    else: e.rotation_quaternion = Euler(((k - 5) * 1.3 + .5, (k - 5) * .9 + .4, k * 1.7)).to_quaternion()

def icona(k):
    def su(f):
        o = raccogli(f); e = bpy.data.objects.new('v', None); bpy.context.scene.collection.objects.link(e)
        for x in o: x.parent = e
        return e
    if k == 0:   # stivale con l'ala
        su(lambda: (pelle([('t', [(.14, .1, .62), (.14, .1, .1), (.12, .08, -.32)], [.25, .22, .23]), ('t', [(.1, .08, -.36), (-.22, .02, -.4), (-.5, 0, -.42)], [.22, .21, .16])], '#c8762a', .024, ruvido=.5), cubo(mat('#4a2a18', .7), (-.14, .04, -.6), (.98, .5, .1), smusso=.04), toro(mat('#ffe2a0', .6), (.14, .1, .62), .25, .07), [pelle([('t', [(.3, -.14, -.1 + i * .16), (.55, -.16, .06 + i * .2), (.8 - i * .06, -.16, .2 + i * .24)], [.09, .11, .015])], '#fff8e8', .02, ruvido=.6) for i in range(3)])).rotation_euler = (0, 0, 0)
    if k == 1: su(lambda: [setattr(o, 'location', o.location + V((0, 0, -.5))) for o in raccogli(spadone, '#e4ebf4', '#e8b33c', None, 1.15)] and None)
    if k == 1: v = next(o for o in bpy.context.scene.objects if o.name.startswith('v')); v.rotation_euler = (0, .75, 0); v.scale = (1.2,) * 3; v.location = (0, 0, -.04)
    if k == 2: su(lambda: scudo('#2f7ad0', '#e8b33c', 'borchia', gr=1.18))
    if k == 3: su(lambda: ([cil(mat(c, .5), (0, -.03 * i, 0), r, .1, 48, rot=(math.pi / 2, 0, 0), smusso=.02) for i, (c, r) in enumerate((('#7a3ac8', .74), ('#fff4e0', .56), ('#7a3ac8', .38), ('#ffd34d', .18)))], tubo([(.62, -.75, .62), (.0, -.12, 0)], [.045, .045], mat('#8a5a30', .7), 8), [poligono(mat('#fff4e0', .6), [(0, 0), (.2, .06), (.26, .2), (.06, .14)], .03, loc=(.5, -.66, .5), rot=(math.pi / 2, 0, a), smusso=.008) for a in (0, .8)]))
    if k == 4: su(lambda: pelle([('p', (-.31, 0, .2), (.39, .28, .37), (0, .5, 0)), ('p', (.31, 0, .2), (.39, .28, .37), (0, -.5, 0)), ('t', [(0, 0, -.12), (0, 0, -.38), (0, 0, -.68)], [.4, .25, .04])], '#e8303a', .026, ruvido=.2, grana=.03))

if __name__ == '__main__':
    striscia('dadi', sys.argv[1], 10, dado); striscia('icone', sys.argv[1], 5, icona, 12, 1.72); print('fatto')
