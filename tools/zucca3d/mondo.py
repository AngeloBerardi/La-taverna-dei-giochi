# Il tabellone: un'isola di giocattoli col sentiero di quaranta caselle. Posti, forme e prove di ogni casella vengono dal gioco, non da qui.
# python3 tools/zucca3d/mondo.py assets/zucca [tel|pc]  →  mondo-tel.webp, mondo-pc.webp
from comune import *
from luoghi import *
import json, subprocess, random
import numpy as np
from scipy.spatial import cKDTree
JS = os.path.join(QUI, '..', '..', 'src', 'js')
def dal_gioco():
    v = open(os.path.join(JS, 'app', '22m-zucca.js')).read().split('/*VIA*/')[1].split('/*FINE*/')[0]
    c = f"const ZUCCA=require({json.dumps(os.path.abspath(os.path.join(JS, 'motori', '32-zucca.js')))});{v};console.log(JSON.stringify({{F:ZFORME,inc:ZINC,sq:Array.from({{length:ZUCCA.PATH}},(_,p)=>ZUCCA.sq(p)),tel:zVia('tel'),pc:zVia('pc')}}))"
    return json.loads(subprocess.check_output(['node', '-e', c]))
D = dal_gioco(); INC = D['inc']; SI, CO = math.sin(INC), math.cos(INC); Z0 = .3   # Z0: quanto l'isola esce dal mare
MARE = '#45bfd4'

def tessera_img(k):
    L = 512; im = Image.new('RGB', (L, L), CREMA); d = ImageDraw.Draw(im); c = PROVE[k] if k >= 0 else JOLLY if k == -1 else '#26202c'; m = L / 2
    t = lambda r, col: d.ellipse([m - r * m, m - r * m, m + r * m, m + r * m], fill=col)
    if k == -1:      # jolly: corona a spicchi di tutti i colori attorno a una stella
        t(1.02, '#fff7df')
        for i in range(20): d.pieslice([m * .03, m * .03, L - m * .03, L - m * .03], i * 18, i * 18 + 18, fill=(PROVE + [JOLLY])[i % 5] if i % 2 == 0 else '#fff7df')
        t(.77, '#fff7df'); t(.7, '#7a2fa0'); t(.6, '#9b45c4')
    elif k == -2:
        t(.9, ORO)
        n = 8
        ma = Image.new('L', (L, L), 0); ImageDraw.Draw(ma).ellipse([m * .2, m * .2, L - m * .2, L - m * .2], fill=255); q = Image.open(scacchi(n, n, L // n)).resize((L, L)); im.paste(q, (0, 0), ma)
    else: t(.87, misto(c, '#20101a', .3)); t(.84, c); t(.7, misto(c, '#ffffff', .1))
    if k > -2:
        s = int(L * (.6 if k >= 0 else .62)); g = segno(k if k >= 0 else 9, s, c if k >= 0 else '#7a2fa0').resize((s, int(s * 1.08))); im.paste(g, ((L - s) // 2, int(L * (.12 if k >= 0 else .15))), g)
    f = os.path.join(TMP, f'tessera{k}.png'); im.filter(ImageFilter.GaussianBlur(.8)).save(f); return f
def casella(x, y, k, d, z):
    R = d / 2 * (.97 if k >= 0 else 1.1 if k == -1 else 1.2); h = .15 if k >= 0 else .2; n = 96
    pr = [(R * .96, 0), (R, .02), (R, h - .05), (R * .985, h - .015), (R * .95, h), (R * .89, h), (R * .875, h - .018), (R * .4, h - .018)]
    bm = bmesh.new(); uv = bm.loops.layers.uv.new(); lobi = lambda a: 1 + (.035 * math.cos(10 * a) if k == -1 else 0)
    A = [[bm.verts.new((r * lobi(a) * math.cos(a), r * lobi(a) * math.sin(a), q)) for a in (2 * math.pi * i / n for i in range(n))] for r, q in pr]
    F = [bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i])) for a, b in zip(A, A[1:]) for i in range(n)] + [bm.faces.new(A[-1])]
    for f in F:
        for l in f.loops: l[uv].uv = (.5 + l.vert.co.x / R / 2 * .995, .5 + l.vert.co.y / R / 2 * .995)
    ogg(bm, mat('#ffffff', .3, .45, tessera_img(k)), (x, y, z))

def rendi(f, largo, qualita):
    F = D[f]; G = D['F'][f]; W, H, d = G['w'], G['h'], G['d']; ks = d / 1.12; NX = largo; NY = round(largo * H / W); rnd = random.Random(12)
    scena(NX, NY); camera(math.degrees(INC), max(W, H) if NX < NY else W, (0, 0, 0))
    mondo = lambda ix, iy, z=Z0: (ix - W / 2, (H / 2 - iy - z * CO) / SI)
    via = [mondo(*p) for p in F]; Z = [mondo(*p) for p in G['z']]
    goal = F[-1]; sx = 1 if goal[0] > W / 2 else -1; cast = mondo(goal[0] + sx * .25 * ks, goal[1] - .52 * ks); por = mondo(F[0][0] - (1.16 if f == 'tel' else 1.42), F[0][1] + (-.3 if f == 'tel' else -.1))
    pieno0 = []; ST = [(*mondo(*s[:2]), *s[2:]) for s in {'tel': [(5, 3.55, .8, .42)], 'pc': [(3.55, 6.42, .8, .46), (13.4, 8.75, .72, .4)]}[f]]
    # ---- terreno: un disegno grande (px al centimetro) e la sua altezza
    X0, X1, Y0, Y1 = -W / 2 - 3, W / 2 + 3, -H / SI / 2 - 3, H / SI / 2 + 4; P = 150; nx, ny = int((X1 - X0) * P), int((Y1 - Y0) * P)
    yy, xx = np.mgrid[0:ny, 0:nx].astype(np.float32); xx = X0 + (xx + .5) / P; yy = Y1 - (yy + .5) / P
    def onde(s, f0, n=5):
        r = np.random.default_rng(s); o = np.zeros_like(xx)
        for i in range(n): a = r.uniform(0, 6.28); k = f0 * r.uniform(.6, 1.7); o += np.sin((xx * math.cos(a) + yy * math.sin(a)) * k + r.uniform(0, 6.28))
        return o / n
    sab = lambda a, b, t: np.clip((t - a) / (b - a), 0, 1)
    bx, by = W / 2 - .16, (H / 2) / SI; cy = -.28 / SI * .5 - Z0 * CO / SI     # riva: rettangolo molto stondato e ondulato
    rr = 1.5; qx, qy = np.abs(xx) - (bx - rr), np.abs(yy - cy) - (by - .32 - rr); riva = -(np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - rr) + .07 * onde(3, 2.4)
    fitto = []; q = [via[0]] + via + [via[-1]]                              # il sentiero e' la curva morbida che passa per le caselle
    for i in range(1, len(q) - 2):
        for t in (k / 12 for k in range(12)): fitto.append(tuple(.5 * (2 * q[i][j] + (q[i + 1][j] - q[i - 1][j]) * t + (2 * q[i - 1][j] - 5 * q[i][j] + 4 * q[i + 1][j] - q[i + 2][j]) * t * t + (3 * q[i][j] - q[i - 1][j] - 3 * q[i + 1][j] + q[i + 2][j]) * t ** 3) for j in (0, 1)))
    fitto.append(via[-1]); dv = cKDTree(fitto).query(np.c_[xx.ravel(), yy.ravel()].astype(np.float32), workers=2)[0].reshape(xx.shape).astype(np.float32)
    col = np.zeros((ny, nx, 3), np.float32); col[:] = rgb('#8bcf5b')
    def stendi(c, m): 
        m = m[..., None]; col[:] = col * (1 - m) + np.array(rgb(c), np.float32) * m
    stendi('#9ddb68', sab(-.02, .02, onde(5, 1.5) - .1)); stendi('#7cc250', sab(-.02, .02, onde(8, 1.9) - .22))
    for i, (x, y) in enumerate(Z):       # piazza di ogni luogo, nel colore della sua prova, con un orlo chiaro
        r = np.hypot((xx - x) / 1.62, (yy - y - .42 * ks) / .98) / ks + .05 * onde(20 + i, 3.2); c = PROVE[i]
        stendi(misto(c, '#ffffff', .72), sab(1.03, 1.01, r)); stendi(misto(c, '#ffffff', .4), sab(.95, .93, r)); stendi(misto(c, '#ffffff', .5), sab(.95, .93, r) * sab(-.01, .01, np.sin(xx * 9 / ks) * np.sin((yy - y) * 9 / ks)) * .8)
    for x, y, a, b in ST:               # stagno con la papera
        r = np.hypot((xx - x) / a, (yy - y) / b) + .06 * onde(33, 3); stendi('#f9e2a6', sab(1.17, 1.14, r)); stendi('#58c6e0', sab(1.0, .97, r)); stendi('#8fe0ec', sab(.1, .07, np.abs(r - .72)) * .7)
    r = np.hypot((xx - cast[0]) / 1.75, (yy - cast[1] - .3) / 1.35) / ks + .05 * onde(31, 3); stendi('#fff1cf', sab(1.03, 1.01, r)); stendi('#ffd86a', sab(.95, .93, r))
    stendi('#c98f4e', sab(d * .66 + .015, d * .66 - .015, dv)); stendi('#f7e0a8', sab(d * .62 + .012, d * .62 - .012, dv)); stendi('#fdeec6', sab(d * .5 + .1, d * .5 - .1, dv) * .8)
    stendi('#f9e2a6', sab(.17, .13, riva)); stendi('#fff3cf', sab(.09, .06, riva))
    im = Image.fromarray(np.clip(col, 0, 255).astype(np.uint8)); t1 = os.path.join(TMP, f'terra-{f}.png'); im.save(t1)
    col[:] = rgb(MARE); stendi('#7fdcE2'.lower(), sab(-.62, -.3, riva) * .8); stendi('#e9fbf6', sab(.03, 0, np.abs(riva + .1) - .02)); t2 = os.path.join(TMP, f'mare-{f}.png'); Image.fromarray(np.clip(col, 0, 255).astype(np.uint8)).save(t2)
    def piano(alt, tex, passo, ruv, lustro):
        g = alt[::passo, ::passo]; a, b = g.shape; bm = bmesh.new(); uv = bm.loops.layers.uv.new(); V = [[bm.verts.new((X0 + (i * passo + .5) / P, Y1 - (j * passo + .5) / P, float(g[j, i]))) for i in range(b)] for j in range(a)]
        for j in range(a - 1):
            for i in range(b - 1):
                q = [(j, i), (j + 1, i), (j + 1, i + 1), (j, i + 1)]; fc = bm.faces.new([V[u][v] for u, v in q])
                for l, (u, v) in zip(fc.loops, q): l[uv].uv = ((v * passo + .5) / nx, 1 - (u * passo + .5) / ny)
        ogg(bm, mat('#ffffff', ruv, lustro, tex))
    s = sab(-.02, .16, riva); gobbe = np.maximum(0, onde(40, 1.6) - .1) * .28 * sab(d * .75, d * 1.3, dv)
    for x, y in Z + [cast, por]: gobbe *= sab(1.3 * ks, 2 * ks, np.hypot((xx - x) / 1.2, yy - y - .4))
    piano(-.25 + (Z0 + .25) * np.sqrt(np.clip(1 - (1 - s) ** 2, 0, 1)) + gobbe, t1, 9, .6, .05); piano(np.zeros_like(xx), t2, 300, .35, 0)
    # ---- caselle, luoghi, porta e castello
    for p, (x, y) in enumerate(via): casella(x, y, D['sq'][p], d, Z0)
    for (x, y), l in zip(Z, LUOGHI):
        with qui((x, y, Z0), ks * (.98 if f == 'tel' else .85)): l()
    with qui((*cast, Z0), ks * (1.02 if f == 'tel' else 1.0)): castello()
    with qui((*por, Z0), ks * (.86 if f == 'tel' else .84), (0, 0, 8)): porta()
    for i, (x, y, a, b) in enumerate(ST): papera((x, y, Z0), .9 * ks, (0, 160)[i]); pieno0.append((x + W / 2 - a * 1.2, H / 2 - Z0 * CO - y * SI - b, x + W / 2 + a * 1.2, H / 2 - Z0 * CO - y * SI + b))
    # ---- verde: mai sopra una casella, un luogo o una targa (si controlla nell'immagine)
    pieno = pieno0 + [(x - d * .6, y - d * .6, x + d * .6, y + d * .55) for x, y in F] + [(x - 1.42 * ks, y - 1.75 * ks, x + 1.42 * ks, y + .3) for x, y in G['z']]
    c = (goal[0] + sx * .25 * ks, goal[1] - .52 * ks); pieno += [(c[0] - 1.5 * ks, 0, c[0] + 1.5 * ks, c[1] + .1), (F[0][0] - 2.4 * ks, F[0][1] - 1.7 * ks, F[0][0], F[0][1] + .3)]
    if f == 'tel': mongolfiera((*mondo(2.6, 1.32), Z0 + .15), .74); pieno.append((1.9, 0, 3.4, 1.5))
    else: mongolfiera((*mondo(8.3, 1.55), Z0 + .1), .86); pieno.append((7.4, 0, 9.2, 1.8))
    messi = []; quanti = [0] * 6
    for giro in range(5200):
        t = (0, 1, 2, 4, 3, 5)[giro * 6 // 5200]; mis = [(.34, .92), (.33, .98), (.3, .3), (.2, .2), (.2, .3), (.22, .16)][t]; k = ks * rnd.uniform(.8, 1.12) * (1 if f == 'tel' else 1.05); x, y = rnd.uniform(.25, W - .25), rnd.uniform(.7, H - .35)
        q = (x - mis[0] * k, y - mis[1] * k * CO - mis[0] * k * SI, x + mis[0] * k, y + mis[0] * k * .8)
        if q[1] < .06 or any(q[0] < b[2] and q[2] > b[0] and q[1] < b[3] and q[3] > b[1] for b in pieno) or any((x - a) ** 2 + ((y - b) * 1.25) ** 2 < (mis[0] * k + e) ** 2 for a, b, e in messi): continue
        wx, wy = mondo(x, y); i, j = int((wx - X0) * P), int((Y1 - wy) * P)
        if riva[j, i] < .2 + mis[0] * .5 or quanti[t] > 26: continue
        with qui((wx, wy, Z0 + float(gobbe[j, i])), 1, (0, 0, rnd.uniform(-40, 40))): albero(t, k)
        messi.append((x, y, mis[0] * k)); quanti[t] += 1
    im = scatta(f'mondo-{f}.png').convert('RGB'); im.save(os.path.join(OUT, f'mondo-{f}.webp'), quality=qualita, method=6)
    a = np.asarray(im); print(f, im.size, 'verde', quanti, 'mare ai bordi', ['#%02x%02x%02x' % tuple(a[j, i]) for j, i in ((3, 3), (3, -3), (-3, 3), (-3, -3))], os.path.getsize(os.path.join(OUT, f'mondo-{f}.webp')) // 1024, 'KB')
if __name__ == '__main__':
    s = float(os.environ.get('SCALA', 1))
    for f in (sys.argv[2:] or ['tel', 'pc']): rendi(f, int({'tel': 1080, 'pc': 1840}[f] * s), 72)
