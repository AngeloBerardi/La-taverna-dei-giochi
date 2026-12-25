# Le bestie del dungeon, scolpite da zero: corpi morbidi (pelle), con qualche snodo (testa, corpo, ali, chele) per le tre pose. Guardano verso -y.
# Ogni funzione restituisce (radice, posa(k), scala, tipo di basetta, rotazione); posa 0 ferma, 1 attacca, 2 colpita.
from corpo import *
from corpo import _nuovo

class Bestia:
    def __init__(s): s.r = s.vuoto((0, 0, 0)); s.r.parent = None; s.sn = {}
    def vuoto(s, p, padre=None):
        o = bpy.data.objects.new('v', None); bpy.context.scene.collection.objects.link(o); o.location = p; return o
    def parte(s, f, snodo=None, perno=None, su=None):
        """disegna f; se ha un nome di snodo i pezzi girano intorno al perno; su = snodo a cui è appeso"""
        ogg = raccogli(f); base = V((0, 0, 0)); padre = s.r
        if su: padre = s.sn[su][0]; base = s.sn[su][2]
        if snodo:
            if snodo not in s.sn: e = s.vuoto(V(perno) - base); e.parent = padre; s.sn[snodo] = (e, V(perno) - base, V(perno))
            padre = s.sn[snodo][0]; base = s.sn[snodo][2]
        for o in ogg:
            if o.parent is None: o.parent = padre; o.location = o.location - base
    def pose(s, *tab):
        def f(k):
            for n, (e, p, _) in s.sn.items(): e.rotation_euler = (0, 0, 0); e.location = p; e.scale = (1, 1, 1)
            for n, v in tab[k].items(): e, p, _ = s.sn[n]; e.rotation_euler = v[:3]; e.location = p + V(v[3:6] if len(v) > 3 else (0, 0, 0))
        return f

def ragno(col='#6a3f8a', segno='#ff3a4a', occhio='#ff4a5a', zampa='#3f2458'):
    b = Bestia()
    b.parte(lambda: [pelle([('p', (0, .52, 1.02), (.62, .66, .56))], lambda p, n: segno if p.z > 1.2 and abs(p.x) < .17 - abs((p.y - .5) % .44 - .22) * .55 else col, .028, ruvido=.6, grana=.16)], 'pancia', (0, .1, .8))
    def testa():
        pelle([('p', (0, -.28, .86), (.43, .42, .36))], col, .026, ruvido=.6, grana=.12)
        for x, z, r in ((.15, .98, .13), (.33, 1.04, .075), (.1, 1.17, .06)):
            for s in (-1, 1): palla(mat(occhio, .12, emit=occhio, forza=.7), (s * x, -.64 + x * .35 + (z - .98) * .5, z), r, sub=3); palla(luce('#ffffff', 1.2), (s * x + .03, -.75 + x * .35 + (z - .98) * .5, z + .05), r * .22, sub=1)
        for s in (-1, 1): cil(mat('#f4e8d0', .35), (s * .13, -.7, .62), .07, .34, 10, r2=.008, rot=(math.pi - .15, s * .2, 0), smusso=0)
    b.parte(testa, 'testa', (0, 0, .8))
    for i, a in enumerate((-.95, -.3, .32, .95)):
        for s in (-1, 1):
            d = V((s * math.cos(a), math.sin(a), 0)); q = V((0, 0, .85)) + d * .3; g = q + d * .56 + V((0, 0, .62)); f = d * 1.42 + V((0, 0, .04))
            b.parte(lambda: [tubo([tuple(q), tuple((q + g) / 2 + V((0, 0, .1))), tuple(g), tuple((g + f) / 2 + d * .1), tuple(f)], [.095, .09, .085, .06, .015], mat(zampa, .6, grana=.12), 10), palla(mat(segno, .5), g, .1, sub=2)], 'z%d%d' % (i, s), tuple(q))
    su = {'z0%d' % s: (-1.0, 0, 0, 0, -.1, .3) for s in (-1, 1)}
    return b.r, b.pose({}, {'testa': (-.45, 0, 0, 0, -.15, .22), **su}, {'testa': (.3, 0, 0, 0, .15, -.1), 'pancia': (-.25, 0, 0)}), 1.0, 'mostro', -.35

def _ratto(pel, pancia, extra=None):
    b = Bestia(); rosa = '#f0a8a8'
    def corpo():
        pelle([('p', (0, .35, .62), (.52, .68, .52)), ('p', (0, -.15, .66), (.4, .42, .4)), ('p', (-.36, .6, .3), (.2, .34, .26)), ('p', (.36, .6, .3), (.2, .34, .26))], lambda p, n: pancia if p.z < .4 and p.y < .2 else pel, .028, ruvido=.9, grana=.18)
        tubo(curva((0, .95, .45), (.1, 1.5, .3), (.75, 1.5, .3), (1.0, .9, .85), 14), [.12 - .0075 * i for i in range(15)], mat(rosa, .6, grana=.1, scala=20), 10)
        for s in (-1, 1): palla(mat(rosa, .6), (s * .38, .32, .08), .13, sc=(.8, 1.5, .5), sub=2)
    b.parte(corpo, 'corpo', (0, .6, .3))
    def testa():
        pelle([('p', (0, -.5, .98), (.4, .42, .37)), ('t', [(0, -.7, .92), (0, -1.02, .84), (0, -1.2, .82)], [.27, .16, .08])], pel, .025, ruvido=.9, grana=.16)
        for s in (-1, 1):
            cil(mat(pel, .9), (s * .36, -.32, 1.36), .27, .07, 28, rot=(1.25, s * .3, 0), smusso=.03); cil(mat(rosa, .7), (s * .36, -.36, 1.36), .2, .05, 28, rot=(1.25, s * .3, 0), smusso=.02)
            palla(mat('#ff3a2a', .1, emit='#ff3a2a', forza=.9), (s * .22, -.83, 1.06), .088, sub=3); palla(luce('#ffffff', 1.2), (s * .24, -.9, 1.1), .02, sub=1)
            for k in range(3): tubo([(s * .1, -1.08, .86), (s * .5, -1.05 - k * .05, .98 - k * .11)], [.011, .004], mat('#e8e0d0', .5), 4)
        palla(mat('#f07a8a', .4), (0, -1.25, .85), .075, sub=2); cubo(mat('#fff4c8', .4), (0, -1.12, .7), (.13, .05, .19), smusso=.015)
        if extra: extra()
    b.parte(testa, 'testa', (0, -.2, .75), 'corpo')
    for s in (-1, 1): b.parte(lambda: [pelle([('t', [(s * .28, -.3, .6), (s * .34, -.48, .32), (s * .3, -.62, .1)], [.13, .1, .07])], pel, .024, ruvido=.9, grana=.16), palla(mat(rosa, .6), (s * .3, -.68, .07), .1, sc=(.9, 1.4, .5), sub=2)], 'z%d' % s, (s * .28, -.3, .6), 'corpo')
    return b.r, b.pose({}, {'corpo': (-.5, 0, 0), 'testa': (.25, 0, 0, 0, -.05, .05), 'z1': (-.9, 0, 0), 'z-1': (-.9, 0, 0)}, {'corpo': (-.12, 0, .2), 'testa': (-.5, .3, 0)}), 1.02, 'mostro', -.75
def ratti(): return _ratto('#9a7458', '#d8bc98')
def ratti_stiva():
    def benda(): pelle([('p', (0, -.4, 1.2), (.39, .37, .2)), ('t', [(.3, -.1, 1.2), (.5, .1, 1.1), (.52, .14, .85)], [.08, .09, .02])], '#2f6fc8', .025, ruvido=.85); [palla(mat('#fff4e0', .8), (x, -.76 + abs(x) * .4, 1.27), .035, sub=1) for x in (-.2, 0, .2)]; toro(oro(), (-.42, -.4, 1.14), .09, .022, rot=(0, 1.2, 0))
    return _ratto('#66707e', '#b8c0c8', benda)

def spettro(col, scuro, occhio, extra=None, forma=0):
    b = Bestia()
    def tinta(p, n): return scuro if p.z < .62 + .12 * math.sin(math.atan2(p.y, p.x) * 5) else col
    def velo():
        parti = [('p', (0, 0, 1.72), (.5, .48, .5)), ('p', (0, .02, 1.2), (.52, .46, .5)), ('p', (0, .06, .8), (.6, .52, .4))]
        for i in range(9): a = i * math.tau / 9; parti.append(('t', [(math.cos(a) * .42, math.sin(a) * .36 + .06, .8), (math.cos(a + .2) * .56, math.sin(a + .2) * .48 + .08, .46), (math.cos(a + .1) * .5, math.sin(a + .1) * .44 + .16, .16 + .12 * (i % 3))], [.2, .15, .03]))
        if forma == 0: parti += [('t', [(0, .2, 2.1), (0, .4, 2.34), (0, .62, 2.3)], [.24, .14, .02])]
        o = pelle(parti, tinta, .03, ruvido=.45, grana=.05)
        for m in o.data.materials: bs = m.node_tree.nodes['Principled BSDF']; bs.inputs['Emission Color'].default_value = lin(col); bs.inputs['Emission Strength'].default_value = .16
        for s in (-1, 1): palla(mat('#141a30', .9), (s * .19, -.42, 1.8), .14, sc=(.85, .5, 1.25), sub=3); palla(luce(occhio, 3.2), (s * .19, -.5, 1.78), .058, sub=2)
        palla(mat('#141a30', .9), (0, -.44, 1.44), .13, sc=(.95, .5, 1.45), sub=3)
        if extra: extra()
    b.parte(velo, 'velo', (0, 0, .5))
    for s in (-1, 1): b.parte(lambda: [pelle([('t', [(s * .42, -.05, 1.36), (s * .72, -.3, 1.34), (s * .82, -.62, 1.46)], [.17, .15, .09])] + [('t', [(s * .82, -.62, 1.46), (s * (.74 + .1 * k), -.8, 1.52), (s * (.72 + .13 * k), -.9, 1.42)], [.06, .045, .015]) for k in range(3)], col, .024, ruvido=.45, grana=.05)], 'b%d' % s, (s * .42, -.05, 1.36), 'velo')
    return b.r, b.pose({}, {'velo': (.3, 0, 0, 0, -.2, .2), 'b1': (-.9, 0, 0), 'b-1': (-.9, 0, 0)}, {'velo': (-.35, .15, 0, 0, .1, 0), 'b1': (.6, 0, 0), 'b-1': (.6, 0, 0)}), 1.0, 'mostro', -.35
def spettri(): return spettro('#cdbcf6', '#7a5ac8', '#e85aff')
def fantasmi():
    def e():
        for i in range(9): toro(mat('#6a7a7a', .45, .6), (-.4 + i * .1, -.42 + abs(i - 4) * .03, 1.16 - .012 * (16 - (i - 4) ** 2)), .075, .024, rot=(1.57 * (i % 2), .5, 0))
        cil(mat('#28406a', .8), (0, .02, 2.24), .34, .2, 32, smusso=.04); cil(mat('#1c2c4a', .7), (0, -.12, 2.14), .42, .05, 32, smusso=.02); cil(oro(), (0, -.32, 2.25), .07, .03, 12, rot=(1.57, 0, 0), smusso=0)
        lampada = raccogli(lanterna, '#ffd070', .2)
        for o in lampada: o.location += V((.86, -.8, 1.45))
    return spettro('#9ae8c0', '#2f9a7a', '#ffe23a', e, 1)
def spiriti():
    def e():
        for i in range(8): a = i * math.tau / 8; cil(mat('#d8f6ff', .06, emit='#6ad0ff', forza=.45), (math.cos(a) * .38, math.sin(a) * .36 + .02, 2.24 + .06 * (i % 2)), .11, .62 - .2 * (i % 2), 6, r2=.01, rot=(-math.sin(a) * .45, math.cos(a) * .45, 0), smusso=.004)
        for x, y, z in ((-.95, .1, 2.1), (1.0, 0, 1.9), (.9, .2, .8), (-.9, -.1, .7)): cil(mat('#d8f6ff', .06, emit='#6ad0ff', forza=.5), (x, y, z), .07, .3, 6, r2=.01, rot=(.5, x, 0), smusso=0)
    return spettro('#a6dcff', '#4a96e0', '#ffffff', e, 1)

def _golem(pietra, scura, luc, extra=None, ruv=.35):
    b = Bestia(); r = lambda c: mat(c, .9, grana=.22, scala=3)
    def masso(c, p, d, seme, sub=2): return palla(r(c), p, 1, sc=d, sub=sub, rumore=ruv, seme=seme, liscio=False)
    def corpo():
        masso(pietra, (0, .02, 1.2), (.68, .52, .58), 3); masso(scura, (0, .04, .72), (.44, .36, .28), 5)
        for pts in ([(-.2, -.52, 1.42), (-.05, -.6, 1.2), (.1, -.58, 1.16), (.22, -.52, .94)], [(-.05, -.6, 1.2), (-.14, -.56, .98)]): tubo(pts, [.03] * len(pts), luce(luc, 2.6), 6)
        if extra: extra()
    b.parte(corpo, 'corpo', (0, 0, .6))
    def testa():
        masso(pietra, (0, -.14, 1.9), (.36, .33, .3), 9); cubo(mat('#120e0c', .9), (0, -.44, 1.92), (.46, .12, .13), smusso=.03)
        for s in (-1, 1): palla(luce(luc, 3.6), (s * .12, -.5, 1.92), .07, sc=(1.2, .5, .8), sub=2)
        cubo(r(scura), (0, -.42, 2.07), (.6, .22, .13), rot=(.2, 0, .06), smusso=.03)
    b.parte(testa, 'testa', (0, 0, 1.7), 'corpo')
    for s in (-1, 1):
        b.parte(lambda: [masso(scura, (s * .74, .02, 1.5), (.33, .32, .3), 11 + s), masso(pietra, (s * .92, -.08, 1.08), (.22, .22, .28), 14 + s), masso(pietra, (s * .96, -.2, .62), (.34, .36, .33), 17 + s), tubo([(s * .8, -.36, .8), (s * 1.0, -.56, .7), (s * 1.12, -.5, .52)], [.022] * 3, luce(luc, 2.4), 6)], 'b%d' % s, (s * .7, 0, 1.5), 'corpo')
        b.parte(lambda: [masso(scura, (s * .32, 0, .42), (.22, .22, .26), 21 + s), masso(pietra, (s * .34, -.08, .14), (.29, .35, .17), 24 + s)])
    return b.r, b.pose({}, {'corpo': (.14, 0, 0, 0, -.1, 0), 'b1': (-2.3, -.2, 0), 'b-1': (-2.3, .2, 0)}, {'corpo': (-.28, .12, 0), 'testa': (-.2, .3, 0), 'b1': (.4, -.5, 0), 'b-1': (.4, .5, 0)}), 1.02, 'mostro', -.35
def golem(): 
    def muschio():
        for i, (x, y, z, d) in enumerate(((-.4, -.1, 1.72, .22), (.3, .1, 1.74, .26), (.74, 0, 1.78, .22))): palla(mat('#7aae4a', .95, grana=.2, scala=8), (x, y, z), d, sc=(1.2, 1, .4), sub=3, rumore=.3, seme=i)
    return _golem('#a8a094', '#7c746a', '#ffc04a', muschio)
def golem_lava(): return _golem('#463432', '#2c2022', '#ff6a1a', lambda: [palla(luce('#ff8a2a', 2.2), (x, .0, 1.72), .12, sc=(1.4, 1, .5), sub=2, rumore=.3) for x in (-.25, .15)] + [cil(mat('#2c2022', .9), (x, .3, 1.8), .13, .5, 6, r2=.03, rot=(-.4, x, 0), smusso=.01) for x in (-.4, 0, .4)])

def drago(col, pancia, ala, osso='#f4e0b0', occhio='#ffe23a', fuoco='#ff7a1a', extra=None):
    b = Bestia()
    def corpo():
        pelle([('p', (0, .2, .8), (.56, .6, .62)), ('p', (-.42, .36, .4), (.27, .42, .38)), ('p', (.42, .36, .4), (.27, .42, .38)), ('t', [(0, -.1, 1.1), (0, -.28, 1.5), (0, -.3, 1.8)], [.42, .3, .25])], lambda p, n: pancia if p.y < -.12 and abs(p.x) < .27 and p.z < 1.7 else col, .03, ruvido=.5, grana=.16)
        tubo(curva((0, .7, .45), (.2, 1.4, .1), (1.15, 1.2, .1), (1.12, .2, .32), 16), [.3 - .0165 * i for i in range(17)], mat(col, .5, grana=.16, scala=13), 14)
        poligono(mat(osso, .5), [(-.14, 0), (.14, 0), (0, .3)], .05, loc=(1.12, .2, .34), rot=(math.pi / 2, 0, .2), smusso=.01)
        for s in (-1, 1):
            palla(mat(col, .5, grana=.16, scala=13), (s * .48, -.12, .12), .2, sc=(1, 1.5, .62), sub=3); [cil(mat(osso, .4), (s * .48 + k * .11, -.42, .08), .05, .17, 8, r2=.004, rot=(math.pi / 2, 0, 0), smusso=0) for k in (-1, 0, 1)]
        for i in range(6): t = i / 5; cil(mat(ala, .5), (0, .1 + t * .75, 1.72 - t * 1.0 + .2 * math.sin(t * 3.1)), .12 - .035 * abs(t - .4), .3, 4, r2=.004, rot=(-.7 - t * .4, 0, 0), smusso=0)
    b.parte(corpo, 'corpo', (0, .4, .3))
    def testa():
        pelle([('p', (0, -.36, 2.0), (.38, .4, .34)), ('t', [(0, -.6, 1.95), (0, -.95, 1.87), (0, -1.08, 1.86)], [.27, .22, .15])], col, .026, ruvido=.5, grana=.14)
        for s in (-1, 1):
            q = curva((s * .22, -.2, 2.22), (s * .36, .1, 2.42), (s * .42, .3, 2.46), (s * .4, .52, 2.72), 8); tubo(q, [.1 - .011 * i for i in range(9)], mat(osso, .45, grana=.16, scala=14), 12)
            palla(mat(occhio, .15, emit=occhio, forza=.7), (s * .26, -.66, 2.14), .1, sc=(.7, 1, 1), sub=3); palla(mat('#0c0907', .1), (s * .31, -.72, 2.14), .055, sc=(.5, .6, 1.5), sub=2)
            tubo([(s * .18, -.82, 2.17), (s * .3, -.66, 2.27), (s * .34, -.44, 2.3)], [.03, .055, .03], mat(col, .5), 8); palla(mat('#2a1412', .8), (s * .09, -1.2, 1.94), .035, sub=1)
            pelle([('t', [(s * .32, -.3, 1.95), (s * .56, -.12, 2.02), (s * .72, .04, 2.06)], [.12, .1, .015])], ala, .024, ruvido=.6)
            for k in range(3): cil(mat('#fffaf0', .4), (s * (.17 - k * .015), -.78 - k * .13, 1.74), .034, .14, 6, r2=.003, rot=(math.pi, 0, 0), smusso=0)
        if extra: extra()
    b.parte(testa, 'testa', (0, -.28, 1.75), 'corpo')
    b.parte(lambda: [pelle([('t', [(0, -.45, 1.72), (0, -.86, 1.64), (0, -1.0, 1.64)], [.2, .15, .09])], pancia, .024, ruvido=.5)], 'mandibola', (0, -.4, 1.75), 'testa')
    b.parte(lambda: [ali(ala, col, .92, 1.25, .85)], 'ali', (0, .4, 1.2), 'corpo')
    def fiamma(): pelle([('t', [(0, -1.0, 1.74), (0, -1.25, 1.62), (0, -1.5, 1.4)], [.09, .2, .24]), ('p', (.14, -1.58, 1.4), (.13, .2, .13)), ('p', (-.14, -1.62, 1.28), (.12, .2, .12))], fuoco, .026); pelle([('t', [(0, -1.08, 1.72), (0, -1.34, 1.62), (0, -1.6, 1.42)], [.05, .14, .15])], '#fff0a0', .026); [setattr(o, 'name', 'fiamma') for o in bpy.context.scene.objects if o.type == 'MESH' and o.parent is None]
    b.parte(fiamma, 'fiato', (0, -1.0, 1.72), 'testa')
    for e in b.sn['fiato'][0].children:
        for m in e.data.materials: bs = m.node_tree.nodes['Principled BSDF']; bs.inputs['Emission Color'].default_value = bs.inputs['Base Color'].default_value; bs.inputs['Emission Strength'].default_value = 1.6
    pp = b.pose({}, {'corpo': (.06, 0, 0), 'testa': (.16, 0, 0, 0, -.06, 0), 'mandibola': (.5, 0, 0), 'ali': (-.25, 0, 0)}, {'corpo': (-.16, .1, 0), 'testa': (-.45, .25, 0), 'mandibola': (.3, 0, 0), 'ali': (.4, 0, 0)})
    def posa(k):
        pp(k)
        for e in b.sn['fiato'][0].children: e.hide_render = k != 1
    return b.r, posa, .98, 'mostro', -.5
def draghi(): return drago('#cc3a2a', '#f6cf86', '#8a1f2a')
def draghi_bianchi():
    return drago('#dcecf6', '#a8d0ee', '#5a9ad8', '#7ac8f4', '#2ac8ff', '#6ad8ff', lambda: [cil(mat('#bfeaff', .08, emit='#5ab8ff', forza=.4), (x, -.05 + abs(x) * .4, 2.42 - abs(x) * .4), .07, .34, 6, r2=.006, rot=(-.4, x, 0), smusso=0) for x in (-.22, 0, .22)])

def granchi():
    b = Bestia(); c, c2 = '#f0643a', '#ffb07a'
    def corpo():
        pelle([('p', (0, .08, .68), (.82, .58, .42)), ('p', (0, .1, .86), (.62, .44, .34))], lambda p, n: c2 if p.z < .5 else c, .03, ruvido=.42, grana=.14)
        for x, y, z, r in ((-.3, -.05, 1.12, .08), (.24, .1, 1.17, .1), (.02, -.24, 1.08, .06), (-.08, .28, 1.16, .07)): palla(mat('#ffd0a0', .5), (x, y, z), r, sc=(1, 1, .5), sub=2)
        for s in (-1, 1): tubo([(s * .24, -.34, .92), (s * .27, -.45, 1.26)], [.06, .05], mat(c, .5), 8); palla(mat('#fffaf0', .25), (s * .27, -.47, 1.36), .15, sub=3); palla(mat('#120c0a', .1), (s * .25, -.59, 1.36), .08, sub=2); palla(luce('#ffffff', 1.2), (s * .25 + .03, -.66, 1.4), .02, sub=1); tubo([(s * .12, -.6, 1.44), (s * .4, -.56, 1.56)], [.035, .04], mat(c, .5), 6)
        tubo([(-.2, -.5, .62), (0, -.54, .54), (.2, -.5, .62)], [.02, .03, .02], mat('#7a1f14', .6), 6)
        for i in range(3):
            for s in (-1, 1): y = .02 + i * .26; tubo([(s * .66, y, .55), (s * 1.02, y + .06, .66), (s * 1.22, y + .1, .04)], [.1, .08, .02], mat(c, .5, grana=.12), 8)
    b.parte(corpo, 'corpo', (0, .2, .3))
    for s, g in ((-1, 1.25), (1, .95)):
        def chela():
            m = V((s * 1.02, -.62, 1.2)); tubo([(s * .62, -.25, .7), (s * 1.02, -.42, .72), tuple(m)], [.13, .13, .14], mat(c, .45, grana=.12), 10)
            pelle([('p', m + V((0, -.02, .2 * g)), (.25 * g, .17 * g, .27 * g)), ('t', [m + V((-.12 * g, -.02, .3 * g)), m + V((-.25 * g, -.04, .58 * g)), m + V((-.08 * g, -.06, .82 * g))], [.14 * g, .12 * g, .02])], c, .026, ruvido=.42, grana=.12)
            pelle([('t', [m + V((.1 * g, -.02, .3 * g)), m + V((.24 * g, -.04, .55 * g)), m + V((.1 * g, -.06, .76 * g))], [.12 * g, .09 * g, .02])], '#ffd0a0', .024, ruvido=.42)
        b.parte(chela, 'c%d' % s, (s * .62, -.25, .7), 'corpo')
    return b.r, b.pose({}, {'corpo': (-.12, 0, 0, 0, -.1, .1), 'c1': (.35, -.35, 0, 0, -.2, .2), 'c-1': (.35, .35, 0, 0, -.2, .25)}, {'corpo': (.1, .28, 0, 0, .1, 0), 'c1': (-.3, .5, 0), 'c-1': (-.3, -.2, 0)}), .98, 'mostro', -.2

def kraken():
    b = Bestia(); c, v = '#a8459a', '#f6b8dc'
    def testa():
        pelle([('p', (0, .1, 1.62), (.58, .54, .72)), ('p', (0, .02, 1.05), (.5, .46, .4)), ('t', [(0, .15, 2.1), (0, .28, 2.42), (0, .36, 2.6)], [.36, .2, .04])], c, .03, ruvido=.35, grana=.16)
        occhi('#ffe23a', .25, 1.4, -.46, .15, truci='#6a2464'); palla(mat('#3a1234', .6), (0, -.42, 1.06), .1, sc=(1.1, .5, .8), sub=2)
        for x, z, r in ((-.3, 1.95, .1), (.16, 2.05, .12), (.36, 1.75, .08), (-.12, 1.76, .07)): palla(mat('#d87ac8', .4), (x, -.42 + (z - 1.6) * .22 + abs(x) * .18, z), r, sc=(1, .35, 1), sub=2)
    b.parte(testa, 'testa', (0, 0, .8))
    for i in range(7):
        a = -math.pi / 2 + (i - 3) * .82; d = V((math.cos(a), math.sin(a), 0)); alto = i in (0, 1, 5, 6)
        pts = [d * .3 + V((0, 0, .85)), d * .75 + V((0, 0, .55)), d * 1.08 + V((0, 0, .2 if not alto else .7)), d * 1.2 + V((0, 0, .12 if not alto else 1.35)), d * (1.0 if alto else 1.4) + V((d.y * -.2, d.x * .2, .3 if not alto else 1.72))]
        def braccio_():
            tubo([tuple(p) for p in pts], [.22, .2, .16, .11, .025], mat(c, .35, grana=.16, scala=13), 14)
            for p, q in zip(pts[1:4], pts[2:]): palla(mat(v, .4), (p + q) / 2 + V((0, -.12, .02)) - d * (.08 if alto else -.05), .075, sc=(1, .5, 1), sub=2)
        b.parte(braccio_, 't%d' % i, tuple(pts[0]))
    att = {'t%d' % i: (.0, 0, 0, 0, -.12, .2) for i in range(7)}; att.update({'t2': (-1.2, 0, 0), 't4': (-1.2, 0, 0), 't3': (-.9, 0, 0)})
    return b.r, b.pose({}, {'testa': (.18, 0, 0, 0, -.1, .2), **att}, {'testa': (-.3, .2, 0, 0, .1, -.12)}), 1.0, 'mostro', -.2

def leviatani():
    b = Bestia(); c, p2, pin = '#1f7f9a', '#c8f0e0', '#f0c23a'
    def spire():
        m = mat(c, .38, grana=.2, scala=13)
        tubo(curva((-.95, .3, .1), (-1.0, .1, 1.3), (-.1, .5, 1.3), (-.05, .5, .1), 14), [.1 + .011 * i for i in range(15)], m, 16)
        tubo([(0, .42, .1), (.3, .3, .5), (.36, .12, 1.0), (.12, .0, 1.4), (0, -.1, 1.72)], [.32, .36, .33, .3, .27], m, 20)
        for i in range(5): t = i / 4; palla(mat(p2, .45), (.33 - .3 * max(0, t - .4) * 1.4, -.02 - .1 * t, .5 + t * 1.05), .22, sc=(1.0, .75, .55), sub=2)
        for x, z in ((-.72, 1.02), (-.45, 1.14), (-.2, .98)): poligono(mat(pin, .5), [(-.16, 0), (.16, 0), (.1, .34)], .04, loc=(x, .4, z), rot=(math.pi / 2, (x + .45) * 1.2, 0), smusso=.01)
        palla(mat('#5ac8e8', .1, .1), (0, .1, .02), 1, sc=(.98, .74, .06), sub=3); toro(mat('#eafcff', .4), (.3, .3, .07), .42, .05); toro(mat('#eafcff', .4), (-.92, .3, .07), .2, .04)
    b.parte(spire, 'spire', (0, .3, .1))
    def testa():
        pelle([('p', (0, -.24, 1.98), (.4, .42, .33)), ('t', [(0, -.5, 1.95), (0, -.88, 1.86), (0, -1.06, 1.84)], [.3, .24, .14])], c, .026, ruvido=.38, grana=.14)
        for s in (-1, 1):
            palla(mat('#ffe23a', .15, emit='#ffe23a', forza=.7), (s * .28, -.54, 2.12), .11, sub=3); palla(mat('#0c0907', .1), (s * .33, -.62, 2.12), .06, sc=(.5, .7, 1.4), sub=2)
            for k in range(3): tubo([(s * .3, -.12, 1.95), (s * (.66 + .06 * k), .08, 2.42 - k * .32)], [.04, .012], mat(pin, .5), 6)
            bm = bmesh.new(); vs = [bm.verts.new(q) for q in ((s * .3, -.1, 1.9), (s * .66, .1, 2.42), (s * .62, .08, 2.2), (s * .72, .1, 2.1), (s * .66, .08, 1.92), (s * .78, .1, 1.78))]; [bm.faces.new((vs[0], vs[i], vs[i + 1])) for i in range(1, 5)]; o = _nuovo('pinna', bm, mat('#ff8a3a', .6)); md = o.modifiers.new('s', 'SOLIDIFY'); md.thickness = .03
            tubo([(s * .13, -1.0, 1.84), (s * .4, -1.1, 1.62), (s * .44, -1.0, 1.36)], [.035, .025, .008], mat(pin, .5), 6)
            for k in range(3): cil(mat('#ffffff', .4), (s * (.19 - k * .02), -.72 - k * .14, 1.73), .036, .16, 6, r2=.003, rot=(math.pi, 0, 0), smusso=0)
        for i in range(4): cil(mat(pin, .5), (0, -.5 + i * .2, 2.34 - .05 * i), .1, .4 - i * .05, 4, r2=.004, rot=(-.5, 0, 0), smusso=0)
    b.parte(testa, 'testa', (0, -.1, 1.75), 'spire')
    b.parte(lambda: [pelle([('t', [(0, -.4, 1.72), (0, -.84, 1.62), (0, -.98, 1.62)], [.22, .16, .09])], p2, .024, ruvido=.4)], 'mandibola', (0, -.35, 1.75), 'testa')
    return b.r, b.pose({}, {'spire': (.12, 0, 0, 0, -.08, 0), 'testa': (.15, 0, 0, 0, -.12, 0), 'mandibola': (.6, 0, 0)}, {'spire': (-.2, .1, 0), 'testa': (-.4, .3, 0), 'mandibola': (.3, 0, 0)}), 1.04, 'mostro', -.45

def pipistrelli():
    b = Bestia(); c, a = '#7a5ab0', '#4a2f7a'
    def corpo():
        pelle([('p', (0, 0, 1.4), (.46, .42, .44)), ('p', (0, .08, 1.0), (.33, .3, .34))], lambda p, n: '#b89ae0' if p.y < -.1 and p.z < 1.12 else c, .028, ruvido=.92, grana=.18)
        for s in (-1, 1): pelle([('t', [(s * .25, .02, 1.7), (s * .4, .05, 1.98), (s * .44, .08, 2.26)], [.17, .14, .015])], c, .024, ruvido=.9); palla(mat('#f0a0b8', .7), (s * .365, -.07, 1.9), .09, sc=(.7, .4, 1.7), rot=(0, s * .25, 0), sub=2); [cil(mat('#2a1c3a', .5), (s * .15, -.08 - k * .07, .64), .03, .18, 6, r2=.003, rot=(math.pi, 0, 0), smusso=0) for k in range(2)]
        occhi('#ffe23a', .18, 1.5, -.4, .115, truci=a); palla(mat('#3a0f24', .7), (0, -.42, 1.24), .14, sc=(1.25, .4, .7), sub=3); [cil(mat('#ffffff', .35), (s * .09, -.48, 1.23), .035, .17, 6, r2=.003, rot=(math.pi, 0, 0), smusso=0) for s in (-1, 1)]; palla(mat('#f0a0b8', .5), (0, -.45, 1.4), .06, sub=2)
        cil(mat('#2a1c3a', .5), (0, .1, .35), .025, .7, 8, smusso=0)
    b.parte(corpo, 'corpo', (0, 0, 1.1))
    for s in (-1, 1):
        def ala():
            sp, go = V((s * .32, .12, 1.4)), V((s * .82, .16, 1.98)); d = [V((s * 1.5, .1, 1.72)), V((s * 1.34, .1, 1.1)), V((s * .88, .12, .84)), V((s * .34, .14, 1.0))]
            bm = bmesh.new(); vs, vg = bm.verts.new(sp), bm.verts.new(go); vd = [bm.verts.new(x) for x in d]; mz = [bm.verts.new((x + y) / 2 + (go - (x + y) / 2) * .25) for x, y in zip(d, d[1:])]
            for t in ((vg, vd[0], mz[0]), (vg, mz[0], vd[1]), (vg, vd[1], mz[1]), (vg, mz[1], vd[2]), (vg, vd[2], mz[2]), (vg, mz[2], vd[3]), (vg, vd[3], vs)): bm.faces.new(t)
            o = _nuovo('ala', bm, mat(a, .8, grana=.1)); md = o.modifiers.new('s', 'SOLIDIFY'); md.thickness = .035
            for x in d[:3]: tubo([tuple(go), tuple((go + x) / 2 + V((0, -.03, .04))), tuple(x)], [.045, .032, .008], mat(c, .7), 8)
            tubo([tuple(sp), tuple(go)], [.075, .05], mat(c, .7), 10); cil(mat('#f4e8d0', .4), go + V((0, -.02, .08)), .04, .16, 6, r2=.003, smusso=0)
        b.parte(ala, 'a%d' % s, (s * .32, .12, 1.4), 'corpo')
    return b.r, b.pose({}, {'corpo': (.3, 0, 0, 0, -.25, -.1), 'a1': (0, -.55, 0), 'a-1': (0, .55, 0)}, {'corpo': (-.4, .25, 0, 0, .1, -.1), 'a1': (0, .6, 0), 'a-1': (0, -.6, 0)}), .98, 'mostro', -.25

def _lupo(pel, chiaro, occhio, teste=((0, 0, 0),), extra=None, s=1.0, scuro='#1c1614', bocca=None):
    b = Bestia()
    def corpo():
        pelle([('p', (0, .1, .92), (.38, .5, .38)), ('p', (0, .6, .88), (.34, .42, .34)), ('p', (0, -.22, 1.02), (.44, .36, .42)), ('t', [(0, .9, 1.0), (0, 1.22, 1.2), (.05, 1.42, 1.55)], [.15, .2, .04])]
              + [('t', [(q * .26, y, .8), (q * .28, y + (.08 if y > 0 else 0), .4), (q * .28, y - .03, .1)], [.18, .12, .1]) for q in (-1, 1) for y in (-.28, .72)] + [('p', (q * .28, y - .12, .09), (.13, .18, .09)) for q in (-1, 1) for y in (-.28, .72)],
              lambda p, n: chiaro if (p.y < -.32 and p.z > .6) or p.z < .16 else pel, .028, ruvido=.9, grana=.18)
        if extra: extra()
    b.parte(corpo, 'corpo', (0, .7, .3))
    for i, (x, dz, g) in enumerate(teste):
        def testa():
            o = V((x, -.42 + abs(x) * .3, 1.42 + dz)); P = lambda a, q, c: tuple(o + V((a, q, c)))
            parti = [('p', P(0, 0, 0), (.33, .32, .3)), ('t', [P(0, .24, -.32), P(0, .1, -.12)], [.3, .27]), ('t', [P(0, -.24, -.06), P(0, -.5, -.11), P(0, -.62, -.12)], [.19, .13, .09]), ('p', P(-.26, .06, -.08), (.13, .16, .18)), ('p', P(.26, .06, -.08), (.13, .16, .18))]
            pelle(parti, lambda p, n: chiaro if p.z < o.z - .1 and p.y < o.y + .1 else pel, .025, ruvido=.9, grana=.16)
            for q in (-1, 1):
                pelle([('t', [P(q * .19, .06, .2), P(q * .24, .08, .4), P(q * .25, .1, .56)], [.12, .08, .012])], pel, .022, ruvido=.9); palla(mat('#e89a98', .8), P(q * .225, -.02, .34), .055, sc=(.75, .4, 1.6), sub=2)
                palla(mat(occhio, .12, emit=occhio, forza=1.0), P(q * .135, -.26, .06), .068, sub=3); palla(mat('#0c0907', .1), P(q * .135, -.32, .06), .032, sub=1); tubo([P(q * .06, -.31, .09), P(q * .2, -.26, .17)], [.025, .03], mat(pel, .9), 6)
                cil(mat('#ffffff', .4), P(q * .07, -.55, -.21), .026, .12, 6, r2=.003, rot=(math.pi, 0, 0), smusso=0)
            palla(mat(scuro, .3), P(0, -.7, -.08), .065, sc=(1.1, .8, .85), sub=2)
        b.parte(testa, 't%d' % i, (x * .6, -.2, 1.15 + dz), 'corpo')
        def mand():
            o = V((x, -.42 + abs(x) * .3, 1.42 + dz)); pelle([('t', [tuple(o + V((0, -.12, -.2))), tuple(o + V((0, -.5, -.25)))], [.11, .06])], bocca or chiaro, .022, ruvido=.8)
        b.parte(mand, 'm%d' % i, (x, -.5, 1.24 + dz), 't%d' % i)
    n = len(teste)
    return b.r, b.pose({}, {'corpo': (-.32, 0, 0, 0, -.15, 0), **{'t%d' % i: (.35 - .1 * i, 0, 0) for i in range(n)}, **{'m%d' % i: (.55, 0, 0) for i in range(n)}}, {'corpo': (.12, .16, 0), **{'t%d' % i: (-.5, .3 - .3 * i, 0) for i in range(n)}, **{'m%d' % i: (.35, 0, 0) for i in range(n)}}), s, 'mostro', -.8
def lupi_bianchi(): return _lupo('#e8f2fa', '#ffffff', '#2ac0ff', ((0, 0, 1),), lambda: pelle([('p', (math.cos(a) * .34, -.2 + math.sin(a) * .1, 1.08 + math.sin(a) * .3), (.17, .2, .17)) for a in [i * math.tau / 9 for i in range(9)]], '#c4dcf0', .028, ruvido=.95, grana=.14), 1.12)
def cerberi():
    r = _lupo('#8a3038', '#f0a06a', '#fff23a', ((-.5, -.12, 1), (.5, -.12, 1), (0, .24, 1)), lambda: [toro(mat('#2a1c20', .5, .3), (x, -.2 + abs(x) * .3, 1.1 + z), .27, .05, rot=(.5, x * .6, 0)) for x, z in ((-.34, -.02), (.34, -.02), (0, .12))] + [cil(ferro(), (x, -.46 + abs(x) * .3, 1.02 + z), .04, .13, 6, r2=.003, rot=(1.6, 0, 0), smusso=0) for x, z in ((-.36, 0), (.36, 0), (0, .12))], 1.0)
    return r[:4] + (-.55,)
def segugi():
    def fuoco():
        f = []
        for i in range(8): t = i / 7; f.append(('t', [(0, -.35 + t * 1.2, 1.28 - .1 * t), (.05 * (-1) ** i, -.22 + t * 1.25, 1.6 - .12 * t), (0, -.02 + t * 1.3, 1.95 - .3 * t + .1 * (i % 2))], [.17, .12, .015]))
        f += [('t', [(0, .95, 1.1), (0, 1.3, 1.4), (.1, 1.45, 1.9)], [.16, .22, .02])] + [('t', [(s * .3, -.15, 1.2), (s * .5, 0, 1.45), (s * .5, .2, 1.7)], [.15, .11, .015]) for s in (-1, 1)]
        a = pelle(f, '#ff6a1a', .027); c = pelle([(q[0], q[1], [r * .62 for r in q[2]]) if q[0] == 't' else q for q in f], '#ffd84a', .027); c.location.y = -.07
        for o, e in ((a, 1.3), (c, 1.6)):
            for m in o.data.materials: bs = m.node_tree.nodes['Principled BSDF']; bs.inputs['Emission Color'].default_value = bs.inputs['Base Color'].default_value; bs.inputs['Emission Strength'].default_value = e
    return _lupo('#3a2426', '#ff7a2a', '#fff23a', ((0, 0, 1),), fuoco, 1.1)

def aquile():
    b = Bestia(); c, k = '#8a5630', '#fff8ea'
    def corpo():
        pelle([('p', (0, .1, 1.0), (.42, .42, .52)), ('p', (0, .02, 1.3), (.35, .34, .34)), ('t', [(0, .4, .75), (0, .72, .5), (0, .9, .42)], [.26, .24, .1])], lambda p, n: '#c08a50' if p.y < -.14 and p.z < 1.2 else c, .028, ruvido=.85, grana=.22)
        for s in (-1, 1): palla(mat('#c08a50', .9, grana=.2, scala=12), (s * .22, .0, .56), .17, sc=(1, 1, 1.3), sub=3); tubo([(s * .22, -.02, .4), (s * .22, -.05, .12)], [.06, .05], mat('#f5b52a', .5), 8); [tubo([(s * .22, -.05, .1), (s * .22 + q * .13, -.26, .06)], [.05, .02], mat('#f5b52a', .5), 6) for q in (-1, 0, 1)]
    b.parte(corpo, 'corpo', (0, .1, .5))
    def testa():
        pelle([('p', (0, -.12, 1.76), (.34, .34, .32)), ('p', (0, .02, 1.5), (.35, .32, .22)), ('t', [(0, .1, 1.95), (0, .3, 2.08), (0, .46, 2.04)], [.18, .1, .015])], k, .026, ruvido=.85, grana=.1)
        pelle([('t', [(0, -.38, 1.78), (0, -.62, 1.76), (0, -.74, 1.6), (0, -.7, 1.5)], [.15, .12, .07, .015])], '#f5b52a', .022, ruvido=.35, grana=.05); occhi('#ffd83a', .19, 1.86, -.37, .075, truci='#6a4020')
    b.parte(testa, 'testa', (0, 0, 1.45), 'corpo')
    for s in (-1, 1):
        def ala():
            pelle([('t', [(s * .32, .12, 1.3), (s * .7, .16, 1.66), (s * 1.08, .18, 1.86)], [.17, .16, .1])], c, .026, ruvido=.85, grana=.2)
            for i in range(7):
                t = i / 6; p = V((s * (.42 + .7 * t), .2, 1.4 + .46 * t)); a = .15 + 1.05 * t; l = .72 + .2 * math.sin(t * 2.4)
                q = p + V((s * math.sin(a) * l, .02, -math.cos(a) * l * .95)); palla(mat('#6a4020' if i % 2 else '#7a4a28', .85, grana=.12, scala=12), (p + q) / 2, 1, sc=(.115, .035, l * .56), rot=(0, -s * a, 0), sub=3); palla(mat(k, .85), q - (q - p) * .06, 1, sc=(.085, .037, .12), rot=(0, -s * a, 0), sub=2)
        b.parte(ala, 'a%d' % s, (s * .32, .12, 1.3), 'corpo')
    return b.r, b.pose({}, {'corpo': (.35, 0, 0, 0, -.2, .15), 'testa': (.1, 0, 0), 'a1': (0, -.5, 0), 'a-1': (0, .5, 0)}, {'corpo': (-.25, .2, 0), 'testa': (-.3, .3, 0), 'a1': (0, .5, 0), 'a-1': (0, -.5, 0)}), .86, 'mostro', -.3
