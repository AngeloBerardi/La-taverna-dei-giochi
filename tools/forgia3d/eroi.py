# I quattro eroi animati (modelli CC0 KayKit): un foglio di fotogrammi per posto. Righe: fermo, esulta, salta, colpito. Uso: eroi.py CARTELLA [0-3 ...]
import sys, os, math, bpy
sys.path.insert(0, os.path.dirname(__file__))
from base import *
from imprese import personaggio

COL = ['#e0573f', '#4a90d9', '#e5b53a', '#9d6be0']
EROI = [('Knight', ('Knight_Helmet', '1H_Sword', 'Badge_Shield')), ('Mage', ('Mage_Hat', '2H_Staff')), ('Rogue_Hooded', ('Knife',)), ('Barbarian', ('Barbarian_Hat', '1H_Axe'))]
ANIM = [('Idle', 8), ('Cheer', 8), ('Jump_Full_Short', 8), ('Hit_A', 8)]
W, H = 144, 164

def posa(arm, nome, t):
    az = next(a for a in bpy.data.actions if a.name == nome or a.name.startswith(nome + '_'))
    ad = arm.animation_data
    ad.action = az
    if hasattr(ad, 'action_slot') and az.slots: ad.action_slot = az.slots[0]
    a, b = az.frame_range
    x = a + (b - a) * t
    bpy.context.scene.frame_set(int(x), subframe=x - int(x))

def vira(pezzi, col):
    """le parti verdi dell'atlante del personaggio diventano del colore del giocatore (viso e cuoio restano)"""
    import numpy as np, colorsys
    imm = {n.image for o in pezzi if o.type == 'MESH' for m in o.data.materials for n in m.node_tree.nodes if n.type == 'TEX_IMAGE'}
    th, ts, tv = colorsys.rgb_to_hsv(*(int(col[k:k + 2], 16) / 255 for k in (1, 3, 5)))
    for im in imm:
        a = np.empty(len(im.pixels), dtype=np.float32); im.pixels.foreach_get(a); px = a.reshape(-1, 4)
        r, g, b = px[:, 0], px[:, 1], px[:, 2]
        alto, basso = px[:, :3].max(1), px[:, :3].min(1); d = alto - basso
        verde = (d > .06) & (alto == g) & (g > r * 1.08)
        v = np.minimum(1, alto[verde] * 1.65); sat = np.full(v.shape, ts, np.float32)
        rgb = np.array([colorsys.hsv_to_rgb(th, ss, vv) for ss, vv in zip(sat[::1], v[::1])], np.float32) if v.size else v
        if v.size: px[verde, :3] = rgb
        im.pixels.foreach_set(a); im.update()

def eroe(i, out):
    from PIL import Image
    nome, tieni = EROI[i]
    sc = scena(W, H, 20)
    pezzi = personaggio(nome, (0, 0, 0), 1.0, 'Idle', 0, rot=-.35, tieni=tieni)
    col = mat(COL[i], .6, grana=.1, scala=3)
    for o in pezzi:
        if o.type == 'MESH' and ('Cape' in o.name or o.name in ('Mage_Hat', 'Knight_Helmet', 'Barbarian_Hat')):
            o.data.materials.clear(); o.data.materials.append(col)
    if nome.startswith('Rogue'): vira(pezzi, COL[i])
    arm = next(o for o in pezzi if o.type == 'ARMATURE')
    # il disco del suo colore ai piedi
    toro(mat(COL[i], .4, emit=COL[i], forza=.35), (0, 0, .03), .78, .07, sc=(1, 1, .6))
    cil(mat('#1c1410', .9), (0, 0, .0), .76, .02, 40, smusso=0)
    sole(-30, 40, 3.2); sole(60, 25, 1.1, (.65, .74, 1.0), 20)
    camera(20, 3.6, (0, 0, 1.36))
    foglio = Image.new('RGBA', (W * 8, H * len(ANIM)))
    tmp = os.path.join(out, '_q%d.png' % i)
    for riga, (anim, n) in enumerate(ANIM):
        for k in range(n):
            posa(arm, anim, k / n if anim == 'Idle' else k / (n - 1) * .96)
            bpy.context.scene.render.image_settings.file_format = 'PNG'
            bpy.context.scene.render.image_settings.color_mode = 'RGBA'
            bpy.context.scene.render.filepath = tmp
            bpy.ops.render.render(write_still=True)
            foglio.paste(Image.open(tmp).convert('RGBA'), (k * W, riga * H))
    # il ritratto per i posti: la testa da vicino, senza disco
    for o in bpy.data.objects:
        if o.type == 'MESH' and o not in pezzi: o.hide_render = True
    posa(arm, 'Idle', 0)
    sc_ = bpy.context.scene; sc_.render.resolution_x = sc_.render.resolution_y = 128
    camera(8, 1.5, (0, 0, 1.78))
    sc_.render.filepath = tmp; bpy.ops.render.render(write_still=True)
    Image.open(tmp).save(os.path.join(out, 'volto%d.webp' % i), quality=90, method=4)
    os.remove(tmp)
    foglio.save(os.path.join(out, 'eroe%d.webp' % i), quality=88, method=4)

if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for i in ([int(x) for x in sys.argv[2:]] or range(4)):
        eroe(i, out)
