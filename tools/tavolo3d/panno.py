# Panni tessuti (si ripetono senza giunta), bordi ricamati (border-image: angolo 120, lato 240) e fondi su cui poggia il tavolo.
# python3 tools/tavolo3d/panno.py [panni|orli|fondi|nome…]
from comune import *
from PIL import ImageDraw
T = 288
PANNI = {'verde': '#23734a', 'blu': '#22518c', 'rosso': '#7d2030', 'moderno': '#23404f', 'castello': '#4a3a63'}

if vuole('panni') or any(vuole('panno-' + k) for k in PANNI):
    y, x = np.mgrid[0:T, 0:T].astype(float); P = 6.0                # un filo ogni 6 px, trama e ordito
    i, j = np.floor(x / P), np.floor(y / P); fx, fy = (x % P) / P - .5, (y % P) / P - .5
    su = (i + j) % 2 == 0; irr = rumore(T, T, 48, 48, 3, 2) - .5
    tondo = lambda f: np.sqrt(np.clip(1 - (f * 2.05) ** 2, 0, 1)); arco = lambda f: np.cos(f * math.pi)
    a = np.where(su, tondo(fy) * (.55 + .45 * arco(fx)), tondo(fx) * (.55 + .45 * arco(fy)))
    n = int(T / P); r1 = np.random.default_rng(1).random(n) - .5; r2 = np.random.default_rng(2).random(n) - .5
    filo = np.where(su, r1[j.astype(int)], r2[i.astype(int)])       # ogni filo ha il suo tono, come nella lana vera
    alt = a * 3.4 + irr * 2.2; ton = .5 + .22 * filo + .16 * (rumore(T, T, 6, 6, 7, 3) - .5) + .1 * irr
    col = np.repeat((np.clip(.62 + ton * .3, 0, 1))[..., None], 3, 2)
    # si rende il pezzo tre per tre e si tiene quello di mezzo: niente bordi
    g = rilievo('trama', np.tile(alt, (2, 2)), np.tile(col, (2, 2, 1)), campioni=40, forza=2.6, salvalo=False).convert('L')
    v = np.asarray(g, float) / 255; v = np.roll(v, (0, 0))[T // 2:T // 2 + T, T // 2:T // 2 + T]; v = v / v.mean()
    for k, c in PANNI.items():
        if QUALI and 'panni' not in QUALI and 'panno-' + k not in QUALI: continue
        m = 1 + (v - 1) * 1.05; im = np.clip(hx(c)[None, None] * m[..., None], 0, 1)
        salva(Image.fromarray((im * 255).astype('uint8')), 'panno-' + k, 62)

# ---- orli ricamati: il disegno è a tinte piatte (3× più grande), il filo in rilievo segue il punto ----
C, L = 120, 240; N = C * 2 + L; S = 3
def tela(): im = Image.new('L', (N * S, N * S), 0); return im, ImageDraw.Draw(im)
def quattro(dis, ango):
    """dis(d, s0): disegna un lato in alto lungo L; si copia ruotato sui quattro lati. ango: disegna l'angolo in alto a sinistra"""
    im, d = tela(); dis(d); base = Image.new('L', im.size, 0); fetta = im.crop((C * S, 0, (C + L) * S, C * S))
    for k in range(4): r = Image.new('L', im.size, 0); r.paste(fetta, (C * S, 0)); base = Image.fromarray(np.maximum(np.asarray(base), np.asarray(r.rotate(90 * k))))
    im, d = tela(); ango(d); im = im.crop((0, 0, C * S, C * S)); im = Image.fromarray(np.maximum(np.asarray(im), np.asarray(im).T))   # simmetrico sulla diagonale
    for k in range(4): r = Image.new('L', base.size, 0); r.paste(im, (0, 0)); base = Image.fromarray(np.maximum(np.asarray(base), np.asarray(r.rotate(90 * k))))
    return base.resize((N, N), Image.LANCZOS)
def linea(d, pts, w, v=255): d.line([(x * S, y * S) for x, y in pts], fill=v, width=int(w * S), joint='curve')
def tondo(d, x, y, r, v=255): d.ellipse([(x - r) * S, (y - r) * S, (x + r) * S, (y + r) * S], fill=v)
def poli(d, pts, v=255): d.polygon([(x * S, y * S) for x, y in pts], fill=v)
def foglia(d, x, y, a, l, w, v=255):
    c, s = math.cos(a), math.sin(a); q = [(t * l, w * math.sin(math.pi * t) ** .8) for t in np.linspace(0, 1, 14)]
    p = [(u, z) for u, z in q] + [(u, -z) for u, z in q[::-1]]; poli(d, [(x + u * c - z * s, y + u * s + z * c) for u, z in p], v)
def filetti(d, ys):
    for y0, w in ys: linea(d, [(0, y0), (N, y0)], w)
def tralcio(d):           # tralcio di vite: onda, foglie e grappoli (Briscola e Scopa)
    y = lambda x: 40 + 10 * math.sin((x - C) / 60 * 2 * math.pi); linea(d, [(x, y(x)) for x in range(0, N + 1, 2)], 3); filetti(d, [(16, 2.4), (64, 2.4)])
    for k in range(-1, 9):
        x = C + 30 * k + 15; g = 1 if k % 2 else -1
        foglia(d, x - 4, y(x), g * 1.1 - .5 * g, 17, 5.4); foglia(d, x - 2, y(x), g * 1.9, 15, 5)
        for a, b in ((0, 0), (5, 0), (2.5, 4.4)): tondo(d, x + 12 + a, y(x) - g * (9 + b), 2.7)
def ang_filetti(ys, extra):
    def f(d):
        for q, w in ys: linea(d, [(C + 2, q), (q + 14, q)], w); linea(d, [(q, C + 2), (q, q + 14)], w); d.arc([q * S, q * S, (q + 28) * S, (q + 28) * S], 180, 270, fill=255, width=int(w * S))
        extra(d)
    return f
def sole(d):
    for k in range(16):
        a = k * math.pi / 8; r = 27 if k % 2 == 0 else 20; b = .17
        poli(d, [(44 + 12 * math.cos(a - b), 44 + 12 * math.sin(a - b)), (44 + r * math.cos(a), 44 + r * math.sin(a)), (44 + 12 * math.cos(a + b), 44 + 12 * math.sin(a + b))])
    tondo(d, 44, 44, 10)
    linea(d, [(72, 40), (96, 34), (C + 2, 40)], 3); linea(d, [(40, 72), (34, 96), (40, C + 2)], 3); foglia(d, 84, 38, .9, 17, 5); foglia(d, 38, 84, .7, 17, 5); foglia(d, 92, 36, -.9, 14, 5); foglia(d, 36, 92, 2.5, 14, 5)
def treccia(d):           # corda intrecciata e losanghe (Burraco)
    filetti(d, [(14, 2.4), (62, 2.4)])
    for f in (0, math.pi): linea(d, [(x, 38 + 11 * math.sin((x - C) / 40 * 2 * math.pi + f)) for x in range(0, N + 1)], 4.2)
    for k in range(-2, 14): x = C + 20 * k + 10; poli(d, [(x - 5, 38), (x, 32), (x + 5, 38), (x, 44)])
def nodo(d):
    for a in range(4):
        b = a * math.pi / 2 + math.pi / 4; cx, cy = 42 + 11 * math.cos(b), 42 + 11 * math.sin(b); d.ellipse([(cx - 13) * S, (cy - 13) * S, (cx + 13) * S, (cy + 13) * S], outline=255, width=int(3.8 * S))
    poli(d, [(36, 42), (42, 36), (48, 42), (42, 48)])
    for f in (1, -1): linea(d, [(x, 38 + f * 11 * math.sin((x - C) / 40 * 2 * math.pi)) for x in range(70, C + 3)], 4.2); linea(d, [(38 + f * 11 * math.sin((x - C) / 40 * 2 * math.pi), x) for x in range(70, C + 3)], 4.2)
def archi(d):             # archetti e fioroni (Machiavelli)
    filetti(d, [(14, 2.6), (20, 1.4), (66, 2.4)])
    for k in range(-1, 9): arco(d, C + 40 * k)
def arco(d, x):
    d.arc([(x + 3) * S, 30 * S, (x + 37) * S, 88 * S], 180, 360, fill=255, width=int(3 * S))
    tondo(d, x + 20, 41, 3.4); foglia(d, x + 20, 62, -math.pi / 2, 19, 5); foglia(d, x + 20, 62, -2.4, 15, 4); foglia(d, x + 20, 62, -.74, 15, 4); tondo(d, x, 32, 3.2)
def rosone(d):
    for k in range(8): foglia(d, 44, 44, k * math.pi / 4, 27, 6.4)
    tondo(d, 44, 44, 7); d.ellipse([14 * S + 0, 14 * S, 74 * S, 74 * S], outline=255, width=int(2.4 * S)); arco(d, 80)
def merli(d):             # merlatura e stendardi (Regicidio)
    filetti(d, [(14, 2.6), (62, 3)])
    for k in range(-3, 14): x = C + 24 * k; poli(d, [(x + 2, 58), (x + 2, 44), (x + 14, 44), (x + 14, 58)]); poli(d, [(x + 14, 58), (x + 14, 52), (x + 26, 52), (x + 26, 58)])
    for k in range(-1, 6): x = C + 48 * k + 20; poli(d, [(x - 6, 20), (x + 6, 20), (x + 6, 36), (x, 31), (x - 6, 36)])
def croce(d):             # croce patente nell'angolo, e la merlatura che le arriva accanto
    for k in range(4):
        a = k * math.pi / 2; q = [(5, 4), (24, 13), (20, 0), (24, -13), (5, -4)]; poli(d, [(42 + u * math.cos(a) - v * math.sin(a), 42 + u * math.sin(a) + v * math.cos(a)) for u, v in q])
    tondo(d, 42, 42, 5)
    poli(d, [(76, 58), (76, 44), (88, 44), (88, 52), (98, 52), (98, 44), (110, 44), (110, 52), (C + 2, 52), (C + 2, 58)]); poli(d, [(86, 20), (98, 20), (98, 36), (92, 31), (86, 36)])
ORLI = {'italiano': (tralcio, ang_filetti([(16, 2.4), (64, 2.4)], sole), '#f2d38a', '#c99a3c'), 'circolo': (treccia, ang_filetti([(14, 2.4), (62, 2.4)], nodo), '#e8eef6', '#9db4cf'),
        'firenze': (archi, ang_filetti([(14, 2.6), (20, 1.4), (66, 2.4)], rosone), '#f4cf86', '#c78f3a'), 'castello': (merli, ang_filetti([(14, 2.6), (62, 3)], croce), '#e6d2a0', '#a98d4e')}
for k, (dis, ang, c1, c2) in ORLI.items():
    if not (vuole('orli') or vuole('orlo-' + k)): continue
    m = np.asarray(quattro(dis, ang), float) / 255; y, x = np.mgrid[0:N, 0:N].astype(float)
    punto = .5 + .5 * np.sin((x + y) * 2 * math.pi / 4.0); gonfio = np.asarray(Image.fromarray((m * 255).astype('uint8')).resize((N, N)), float) / 255
    from PIL import ImageFilter
    g2 = np.asarray(Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(2.2)), float) / 255
    alt = m * (2 + 5 * g2 + 1.5 * punto); col = misto(hx(c2), hx(c1), np.clip(.25 + .75 * punto * g2 + .1, 0, 1))
    im = rilievo('orlo-' + k, alt, col, None, np.full((N, N), .45), None, campioni=32, forza=2.8, salvalo=False)
    a = np.asarray(im).copy(); a[..., 3] = (np.clip(m * 1.1, 0, 1) * 255).astype('uint8'); salva(Image.fromarray(a), 'orlo-' + k, 70)

# ---- fondi: il piano su cui poggia tutto (pagina) ----
if vuole('fondi') or vuole('fondo-legno'):
    H, W = 900, 1440; y, x = np.mgrid[0:H, 0:W].astype(float); A = 150; k = (y // A).astype(int); f = y % A
    alt = np.zeros((H, W)); col = np.zeros((H, W, 3))
    for r in range(H // A):
        g = rumore(A, W, 26, 5, 30 + r, 4); on = rumore(A, W, 3, 3, 60 + r, 2); g = (np.sin((on * 9 + g * 5) * 2.4 * math.pi) * .5 + .5) * .4 + g * .6; b = slice(r * A, (r + 1) * A)
        t = np.clip(passo(.15, .85, g), 0, 1); ton = [.0, .5, .2, .75, .35, .1][r]; c = misto(hx('#3b2114'), hx('#6a4024'), t) * (1 - .18 * ton)
        gi = (np.random.default_rng(r).integers(300, W - 300)); dx = np.abs(x[b] - gi); fug = np.minimum(np.minimum(f[b], A - f[b]), dx)
        alt[b] = 2.2 * t + 6 * passo(0, 5, fug); col[b] = misto(c * .25, c, passo(0, 3.5, fug))
    rilievo('fondo-legno', alt, col, None, np.full((H, W), .5), None, px=2, campioni=24, forza=2.2, mondo=.55, lucido=.12, q=56, salvalo=False); im = Image.open(os.path.join(TMP, 'fondo-legno.png')).convert('RGB'); salva(im, 'fondo-legno', 56)
if vuole('fondi') or vuole('fondo-pietra'):
    H, W = 900, 1440; y, x = np.mgrid[0:H, 0:W].astype(float); A, Bb = 180, 288; r = (y // A).astype(int); xs = (x + (r % 2) * 144) % W; c = (xs // Bb).astype(int); fx, fy = xs % Bb, y % A
    w1 = (rumore(H, W, 12, 18, 3, 3) - .5) * 9; fug = np.minimum(np.minimum(fx, Bb - fx), np.minimum(fy, A - fy)) + w1
    n = rumore(H, W, 20, 32, 5, 5); n2 = rumore(H, W, 90, 144, 6, 3); ton = np.random.default_rng(4).random((8, 8))[r, c]
    alt = 12 * passo(1, 14, fug) + 7 * n + 4 * n2; cc = misto(hx('#3e3b46'), hx('#67626c'), np.clip(.55 * n + .3 * ton + .15 * n2, 0, 1)); cc = misto(hx('#17141a'), cc, passo(0, 7, fug))
    rilievo('fondo-pietra', alt, cc, None, np.full((H, W), .8), None, px=2, campioni=24, forza=2.3, mondo=.5, salvalo=False); salva(Image.open(os.path.join(TMP, 'fondo-pietra.png')).convert('RGB'), 'fondo-pietra', 50)
