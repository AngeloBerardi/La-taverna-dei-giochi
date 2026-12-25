# I pezzi di Teste Matte: sei pedine con cappelli e facce diverse, dado che rotola, clessidra, mazzi, carte dei luoghi, blocco da disegno.
# python3 tools/zucca3d/pezzi.py assets/zucca [pedine|dado|clessidra|mazzi|scene|blocco …]
from comune import *
from luoghi import *

def cappello(i):         # poggia sulla testa, z = 0 all'attacco
    c = SQUADRE[i]
    if i == 0:           # giullare: tre corni col sonaglio
        cil(.3, .1, ORO, (0, 0, -.05), smusso=.04)
        for a, k in ((-1, '#e8453c'), (1, '#2f9bd8')): filo([(a * .12, 0, 0), (a * .2, 0, .28), (a * .46, 0, .42), (a * .62, 0, .16)], .17, k, r2=.05); palla(.085, oro(), (a * .62, 0, .1))
        filo([(0, .05, .0), (0, .06, .3), (0, -.02, .52), (0, -.2, .6)], .17, '#f2b81c', r2=.05); palla(.085, oro(), (0, -.25, .57))
    elif i == 1:         # elica
        ogg_ = palla(.31, c, (0, 0, -.03), (1, 1, .8)); cil(.33, .05, '#f2b81c', (0, 0, -.05), smusso=.02); lastra([(.26 * math.cos(a), .07 * math.sin(a) * 1.6) for a in (math.pi * j / 10 for j in range(11))], .24, '#e8453c', (0, -.5, -.06), smusso=.02)
        cil(.03, .22, CREMA, (0, 0, .2)); palla(.055, '#e8453c', (0, 0, .43)); [palla(.2, k, (s * .23, 0, .4), (1, .34, .1), (s * 24, 0, 0)) for s, k in ((-1, '#e8453c'), (1, '#f2b81c'))]
    elif i == 2:         # cuoco
        cil(.27, .2, BIANCO, (0, 0, -.05), smusso=.03); cil(.275, .05, c, (0, 0, -.05), smusso=.01); [palla(.18, BIANCO, (.17 * math.cos(a), .17 * math.sin(a), .25)) for a in (j * math.pi / 3 for j in range(6))]; palla(.21, BIANCO, (0, 0, .34))
    elif i == 3:         # vichingo
        palla(.32, '#c9ced8', (0, 0, -.04), (1, 1, .85)); cil(.335, .08, oro(), (0, 0, -.07), smusso=.03); filo([(0, -.33, 0), (0, -.22, .2), (0, 0, .25), (0, .22, .2)], .035, oro())
        for s in (-1, 1): filo([(s * .28, 0, .06), (s * .5, 0, .08), (s * .58, -.02, .3), (s * .47, -.05, .5)], .1, CREMA, r2=.02); cil(.12, .07, oro(), (s * .27, 0, .05), (0, s * 82, 0))
    elif i == 4:         # mago
        cil(.46, .045, '#6a35a8', (0, 0, -.05), smusso=.02); filo([(0, 0, -.03), (0, 0, .3), (.03, 0, .55), (.17, -.02, .74), (.3, -.03, .68)], .27, '#7a45c4', r2=.035); cil(.283, .07, oro(), (0, 0, -.01), smusso=.02)
        for x, z, k in ((-.1, .2, .09), (.1, .36, .07)): lastra([(x + (k if j % 2 == 0 else k * .45) * math.sin(math.pi * j / 5), z + (k if j % 2 == 0 else k * .45) * math.cos(math.pi * j / 5)) for j in range(10)], .1, ORO, (0, -.275 + z * .22, 0), smusso=.006)
    else:                # pentola in testa
        with qui((0, 0, -.06), 1, (0, 9, 0)): cil(.33, .34, '#4b5a72', smusso=.05); cil(.35, .05, '#8896ad', smusso=.02); [filo([(s * .32, 0, .2), (s * .47, 0, .24), (s * .47, 0, .12), (s * .32, 0, .1)], .035, '#26202c') for s in (-1, 1)]; palla(.06, '#e8453c', (0, 0, .37)); palla(.055, '#fffaf0', (-.12, -.31, .2), (1, .3, 1))
def pedina(i, posa):     # 0 ferma, 1 salta felice, 2 ci e' rimasta male
    c = SQUADRE[i]; ch = misto(c, '#ffffff', .82); su = posa == 1; giu = posa == 2
    cil(.44, .09, BIANCO, smusso=.035); cil(.4, .06, misto(c, '#1a0a14', .25), (0, 0, .08), smusso=.02)
    tornito([(.34, .1), (.4, .2), (.41, .4), (.3, .66), (.2, .8)], c); palla(.25, ch, (0, -.235, .4), (1, .8, 1.05))
    with qui((0, -.0 if not giu else -.05, .98 if not giu else .93), 1, (-16 if not giu else 6, 0, 0)):
        palla(.36, c, (0, 0, 0), (1.06, 1, .96)); palla(.3, ch, (0, -.1, -.03), (1, .92, .86))
        e = [(.1, 1.1), (.115, 1), (.085, 1.25), (.1, 1), (.105, 1.15), (.12, .9)][i]
        for s in (-1, 1):
            k = e[0] * (1.25 if i == 5 and s > 0 else 1)
            if su: filo([(s * .13 - .075, -.355, .02), (s * .13, -.385, .1), (s * .13 + .075, -.355, .02)], .022, NERO)
            else: palla(k, BIANCO, (s * .13, -.31, .05), (1, .6, e[1])); palla(k * .56, NERO, (s * .12 + (.02 if i % 2 else -.01), -.372, .05 if not giu else .015), (1, .5, 1.15)); palla(k * .2, BIANCO, (s * .12 - .02, -.415, .085), (1, .5, 1))
            if giu: filo([(s * .06, -.38, .21), (s * .21, -.345, .15)], .02, NERO)
            palla(.055, misto(c, '#ff5a7a', .5), (s * .245, -.27, -.075), (1, .5, .7))
        palla(.05, misto(c, '#ff3040', .35), (0, -.4, -.02))
        if su: palla(.1, '#5a1420', (0, -.345, -.13), (1.1, .5, .95)); palla(.06, '#ff7a8a', (0, -.375, -.165), (1.1, .5, .6))
        elif giu: filo([(-.08, -.375, -.17), (0, -.4, -.115), (.08, -.375, -.17)], .018, NERO)
        else: filo([(-.1, -.375, -.09), (0, -.39, -.18), (.1, -.375, -.09)], .02, NERO); (i in (0, 5)) and palla(.05, '#ff7a8a', (.03, -.375, -.165), (1, .5, 1.1))
        with qui((0, .05, .29), .98, (-4, [-8, 6, -10, 0, 8, 0][i], 0)): cappello(i)
    for s in (-1, 1): palla(.115, ch, (s * (.56 if su else .43), -.12, 1.0 if su else .28 if giu else .44)); (filo([(s * .33, 0, .58), (s * .47, -.05, .72), (s * .55, -.1, .92)], .06, c) if su else None)
def foglio(nome, figure, col, q):
    w, h = figure[0].size; o = Image.new('RGBA', (w * col, h * ((len(figure) + col - 1) // col)))
    for i, f in enumerate(figure): o.paste(f, (i % col * w, i // col * h))
    f = os.path.join(OUT, nome + '.webp'); o.save(f, quality=q, method=6); print(nome, o.size, os.path.getsize(f) // 1024, 'KB', flush=True)
def pedine():
    for i in [int(x) for x in os.environ.get('SOLO', '0,1,2,3,4,5').split(',')]:
        l = []
        for posa in range(3): scena(200, 260, 36); camera(34, 2.34, (0, 0, .9)); pedina(i, posa); l.append(scatta('p.png'))
        foglio(f'p{i}', l, 3, 84)

def faccia_dado():
    PT = {1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8]}; col = {1: '#e8453c', 2: '#2f9bd8', 3: '#3aa05a', 4: '#9a5fd0', 5: '#e8782a', 6: '#e8453c'}
    cubo((1, 1, 1), '#fff6e2', (0, 0, -.5), smusso=.16)
    for v, r in ((1, (0, 0, 0)), (6, (180, 0, 0)), (2, (90, 0, 0)), (5, (-90, 0, 0)), (3, (0, 90, 0)), (4, (0, -90, 0))):
        with qui((0, 0, 0), 1, r): [palla(.135 if v == 1 else .1, col[v], ((k % 3 - 1) * .25, (1 - k // 3) * .25, .475), (1, 1, .36)) for k in PT[v]]
SU = {1: (0, 0, 0), 6: (180, 0, 0), 2: (-90, 0, 0), 5: (90, 0, 0), 3: (0, -90, 0), 4: (0, 90, 0)}   # rotazione che porta il valore in alto
def dado():              # una riga per valore: otto figure che rotolano verso destra e l'ultima ferma
    l = []; scena(132, 132, 24); camera(52, 1.95, (0, 0, .06)); faccia_dado(); sc = bpy.context.scene; pz = [o for o in sc.collection.objects if o.type == 'MESH']; base = [o.matrix_world.copy() for o in pz]
    for v in range(1, 7):
        R = Euler([math.radians(a) for a in SU[v]]).to_matrix().to_4x4()
        for f in range(9):
            t = (8 - f) * 45; G = Euler((0, 0, math.radians(-22 - (8 - f) * 7))).to_matrix().to_4x4() @ Euler((0, math.radians(-t), 0)).to_matrix().to_4x4()
            for o, b in zip(pz, base): o.matrix_world = G @ R @ b
            l.append(scatta('d.png'))
    foglio('dado', l, 9, 80)

def vetro():
    m = bpy.data.materials.new('v'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = lin('#d8f4ff'); b.inputs['Roughness'].default_value = .05; b.inputs['Alpha'].default_value = .13; b.inputs['Coat Weight'].default_value = 1; return m
def clessidra():         # quattordici figure: da piena a vuota, il filo di sabbia scende finche' ce n'e'
    l = []; R = lambda z: .08 + .5 * math.sin(min(1, abs(z) / .95) * math.pi * .56) ** 1.35   # raggio del vetro alla quota z (0 = strozzatura)
    for f in range(14):
        scena(190, 270, 64); camera(16, 2.86, (0, 0, 1.24)); q = 1 - f / 13
        for z in (0, 2.34): cil(.78, .15, mat('#b5601f', .5, .08), (0, 0, z), smusso=.05); cil(.8, .05, oro(), (0, 0, z + .05), smusso=.02)
        for a in (90, 205, 335): x, y = .66 * math.cos(math.radians(a)), .66 * math.sin(math.radians(a)); tornito([(.05, .15), (.06, .4), (.045, .7), (.075, 1.24), (.045, 1.8), (.06, 2.1), (.05, 2.34)], mat('#c9752b', .45, .15), (x, y, 0))
        S = mat('#ff8412', .8, 0)
        with qui((0, 0, 1.245)):
            if q > .02:
                alt = .9 * q ** .62; P = [(R(z) * .94, z) for z in (alt * j / 12 for j in range(13))]; tornito(P + [(R(alt) * .5, alt - .05 * q), (.001, alt - .13 * q)], S)
            if q < .98: p = 1 - q; alt = .82 * p ** .7; tornito([(R(-1.02) * .94, -1.05)] + [(R(-1.05 + alt * j / 10) * .94 * (1 if j < 10 else .9), -1.05 + alt * j / 10) for j in range(1, 11)] + [(.001, -1.05 + alt + .16 * p ** .5)], S)
            if 0 < f < 13: cil(.02, 1.0, S, (0, 0, -.98), smusso=0)
            o = tornito([(R(z), z) for z in (-1.07 + 2.14 * j / 26 for j in range(27))], vetro()); o.visible_shadow = False
        l.append(scatta('c.png'))
    foglio('clessidra', l, 7, 84)

def dorso(k):            # il dorso delle carte di una prova: cornice chiara, rombi, tondo col segno
    c = PROVE[k]; w, h = 420, 588; im = Image.new('RGB', (w, h), CREMA); d = ImageDraw.Draw(im); d.rounded_rectangle([20, 20, w - 21, h - 21], 26, fill=c); q = misto(c, '#ffffff', .13)
    ma = Image.new('L', (w, h), 0); ImageDraw.Draw(ma).rounded_rectangle([32, 32, w - 33, h - 33], 18, fill=255); r = Image.new('RGB', (w, h), c); e = ImageDraw.Draw(r)
    for y in range(-1, 16):
        for x in range(-1, 9): a, b = x * 56 + (y % 2) * 28 + 14, y * 42; e.polygon([(a, b - 24), (a + 18, b), (a, b + 24), (a - 18, b)], fill=q)
    im.paste(r, (0, 0), ma); d.ellipse([w / 2 - 142, h / 2 - 142, w / 2 + 142, h / 2 + 142], fill=CREMA); d.ellipse([w / 2 - 126, h / 2 - 126, w / 2 + 126, h / 2 + 126], fill=misto(c, '#20101a', .22)); s = segno(k, 176, c); im.paste(s, (w // 2 - 88, h // 2 - 88), s)
    f = os.path.join(TMP, f'dorso{k}.png'); im.save(f); return f
def mazzi():
    l = []
    for k in range(5):
        Image.open(dorso(k)).resize((300, 420), Image.LANCZOS).save(os.path.join(OUT, f'dorso{k}.webp'), quality=78, method=6)
        scena(230, 230, 36); camera(50, 2.05, (0, 0, .12)); import random; r = random.Random(k)
        with qui((0, 0, 0), 1, (0, 0, -14)):
            for j in range(9): cubo((1.06, 1.48, .05), CREMA if j % 2 else misto(CREMA, '#b08a50', .16), (r.uniform(-.02, .02), r.uniform(-.02, .02), j * .052), (0, 0, r.uniform(-2.4, 2.4)), smusso=.012)
            bm = bmesh.new(); uv = bm.loops.layers.uv.new(); f = bm.faces.new([bm.verts.new((x * 1.06, y * 1.48, 0)) for x, y in ((-.5, -.5), (.5, -.5), (.5, .5), (-.5, .5))])
            for a, u in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): a[uv].uv = u
            ogg(bm, mat('#ffffff', .4, .3, dorso(k)), (0, 0, .482))
        l.append(scatta('m.png'))
    foglio('mazzi', l, 5, 84)

def blocco():            # album a spirale con matite e gomma, visto da chi disegna
    f = os.path.join(TMP, 'foglio.png'); im = Image.new('RGB', (900, 620), '#fffdf6'); d = ImageDraw.Draw(im)
    for a in range(0, 900, 45): d.line([(a, 0), (a, 620)], fill='#eaf2f6', width=2)
    for a in range(0, 620, 45): d.line([(0, a), (900, a)], fill='#eaf2f6', width=2)
    im.save(f); scena(760, 560, 40); camera(66, 3.8, (.02, .02, .1)); cubo((3.1, 2.15, .07), PROVE[1], smusso=.05); cubo((3.0, 2.0, .06), BIANCO, (0, -.03, .07), smusso=.02)
    bm = bmesh.new(); uv = bm.loops.layers.uv.new(); q = bm.faces.new([bm.verts.new((x * 2.94, y * 1.94, 0)) for x, y in ((-.5, -.5), (.5, -.5), (.5, .5), (-.5, .5))])
    for a, u in zip(q.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): a[uv].uv = u
    ogg(bm, mat('#ffffff', .8, 0, f), (0, -.03, .135))
    for i in range(15): x = -1.36 + i * .194; filo([(x, .9, .12), (x, 1.0, .26), (x, 1.14, .16), (x, 1.12, -.0)], .022, '#d5dae2')
    matita(1.5, '#e8453c', (1.62, -.62, .2), (-78, 0, 12), .085); matita(1.2, '#f2b81c', (-1.3, -1.08, .16), (0, 86, 7), .08); cubo((.36, .22, .14), '#ff8fa3', (.7, -1.12, .02), (0, 0, 14)); im = scatta('b.png'); im.save(os.path.join(OUT, 'blocco.webp'), quality=78, method=6)
def scene():             # il luogo di ogni prova da solo: illustra la carta e la scheda
    for k, l in enumerate(LUOGHI): scena(460, 340, 40); camera(26, 2.95 if k != 1 else 3.25, (0, .4, .68 if k != 1 else .8)); l(); scatta('s.png').save(os.path.join(OUT, f'luogo{k}.webp'), quality=82, method=6)
if __name__ == '__main__':
    for n in (sys.argv[2:] or ['pedine', 'dado', 'clessidra', 'mazzi', 'scene', 'blocco']): globals()[n]()
