# Le tre cornici dei tavoli, da usare come border-image (angolo di 168 px, lato di 336 px che si ripete senza giunta).
# python3 tools/tavolo3d/cornice.py [cornice-legno cornice-moderna cornice-castello]
from comune import *
from PIL import ImageDraw, ImageFilter
C, L, B = 168, 336, 66        # angolo, tratto ripetuto, larghezza della cornice
N = C * 2 + L
yy, xx = np.mgrid[0:N, 0:N].astype(float) + .5
def arrot(r, m=0):            # distanza dal bordo esterno arrotondato (dentro > 0)
    ax = np.abs(xx - N / 2) - (N / 2 - m - r); ay = np.abs(yy - N / 2) - (N / 2 - m - r)
    return r - (np.hypot(np.maximum(ax, 0), np.maximum(ay, 0)) + np.minimum(np.maximum(ax, ay), 0))
# lungo il lato: s = posizione, periodica di L; orizzontale dove il lato più vicino è sopra o sotto
oriz = np.minimum(yy, N - yy) < np.minimum(xx, N - xx); s = np.where(oriz, xx - C, yy - C)
def legno(chiaro, scuro, seme):
    # venature lungo il lato: rumore molto stirato, periodico in L
    g = rumore(256, L, 40, 2, seme, 4); f = rumore(256, L, 90, 4, seme + 1, 2); d = np.minimum(np.minimum(xx, N - xx), np.minimum(yy, N - yy))
    i = (np.clip(d, 0, B + 10) / (B + 11) * 255).astype(int); j = (s % L).astype(int); t = g[i, j] * .75 + f[i, j] * .25
    t = passo(.3, .7, t); return misto(hx(scuro), hx(chiaro), t), t
def sul_fianco(d, a, b, c): return passo(a, a + c, d) * (1 - passo(b - c, b, d))

if vuole('cornice-legno'):
    d = arrot(26, 2); col, t = legno('#97592a', '#4a240e', 5)
    alt = 15 * passo(0, 15, d) - 6 * passo(13, 21, d) + 0 * d
    # intaglio: foglie d'acanto a ventaglio, una ogni 28 px, tra due listelli
    p = 28.0; u = ((s % p) / p - .5) * 2; v = (d - 19) / 25; dentro = sul_fianco(d, 19, 46, 3)
    foglia = np.clip(1 - (np.abs(u) / np.clip(np.sin(np.clip(v, 0, 1) * math.pi) ** .55, .02, 1)) ** 2, 0, 1) ** .5
    costa = 1 - .35 * np.exp(-(u / .1) ** 2) - .16 * np.exp(-((np.abs(u) - .45) / .1) ** 2)
    ang = (np.minimum(xx, N - xx) < 108) & (np.minimum(yy, N - yy) < 108)
    alt += dentro * (8.5 * foglia * costa - 1.5) * ~ang
    alt += 6 * np.exp(-((d - 51) / 3.6) ** 2)                 # tondino
    alt -= 13 * passo(56, B, d)                               # gola verso il panno
    col = misto(col, hx('#24100a'), np.clip(dentro * (1 - foglia) * .75 * ~ang + .5 * np.exp(-((d - 46) / 2.4) ** 2) + .5 * np.exp(-((d - 56.5) / 2) ** 2), 0, 1))
    met = np.zeros((N, N)); ruv = .42 + .2 * (1 - t)
    # filo d'ottone sul bordo interno e angoli d'ottone sagomati, con ribattini
    ott = misto(hx('#f0be5c'), hx('#c98a2e'), rumore(N, N, 24, 24, 9, 3))
    filo = sul_fianco(d, 58, B, 2); col = misto(col, ott, filo); met = np.maximum(met, filo); alt = np.where(filo > .5, alt + 3, alt)
    ex, ey = np.minimum(xx, N - xx), np.minimum(yy, N - yy); mx, mn = np.maximum(ex, ey), np.minimum(ex, ey)
    orlo = 104 + 11 * np.cos((mn - 32) / 32 * math.pi)        # estremità a graffa
    pia = np.clip((orlo - mx) / 3, 0, 1) * passo(1, 5, d) * (1 - passo(B - 2, B, d))
    alt = np.where(pia > .02, alt * (1 - pia) + pia * (17 + 3 * passo(0, 12, d) - 6 * passo(48, B, d)), alt)
    # inciso: due filetti che seguono il bordo e una voluta
    inc = np.exp(-((d - 11) / 1.7) ** 2) + np.exp(-((d - 52) / 1.7) ** 2) + np.exp(-((orlo - mx - 11) / 1.7) ** 2) * (d > 9) * (d < 54)
    rx, ry = ex - 44, ey - 44; r = np.hypot(rx, ry); a = np.arctan2(ry, rx)
    ros = np.exp(-((r - 13 - 4.5 * np.abs(np.cos(3 * a + .6))) / 1.9) ** 2)
    alt -= pia * 3.2 * np.clip(inc + ros, 0, 1); alt += pia * 6 * np.sqrt(np.clip(1 - (r / 8) ** 2, 0, 1))
    for (cx, cy) in ((86, 32), (32, 86)): q = np.hypot(ex - cx, ey - cy); alt += pia * 6 * np.sqrt(np.clip(1 - (q / 7) ** 2, 0, 1))
    pp = (pia > .5) * 1.0; col = misto(col, misto(ott, hx('#5d3a10'), np.clip(inc + ros, 0, 1) * .6), pp); met = np.maximum(met, pp)
    ruv = np.where(met > .5, .3, ruv)
    rilievo('cornice-legno', alt, col, met, ruv, (d > .5) & (d < B), campioni=48, forza=3.2, mondo=.95, lucido=.25)

if vuole('cornice-castello'):
    d = arrot(8, 2); col, t = legno('#6a4a32', '#2c1b12', 21)
    alt = 14 * passo(0, 7, d) + 1.6 * t - 10 * passo(60, B, d); met = np.zeros((N, N)); ruv = .62 + 0 * d
    # due travi accostate e fasce di ferro battuto ogni 168 px, con chiodi a piramide
    alt -= 6 * np.exp(-((d - 33) / 2.2) ** 2); col = misto(col, hx('#120a07'), .8 * np.exp(-((d - 33) / 2.4) ** 2))
    fe = misto(hx('#8b8f98'), hx('#4a4e58'), rumore(N, N, 28, 28, 4, 4)); mart = rumore(N, N, 42, 42, 8, 2)
    q = np.abs((s % 168) - 84); ex, ey = np.minimum(xx, N - xx), np.minimum(yy, N - yy); mx = np.maximum(ex, ey)
    fas = np.clip((19 - q) / 2, 0, 1) * (mx > 140); ang = np.clip((112 - mx) / 2, 0, 1)
    f = np.maximum(fas, ang) * passo(1, 4, d) * (1 - passo(B - 3, B, d)); alt = alt * (1 - f) + f * (19 + 2.6 * mart - 5 * passo(56, B, d))
    alt -= f * 3 * np.maximum(np.exp(-((q - 14) / 1.5) ** 2) * fas, np.exp(-((mx - 104) / 1.6) ** 2) * ang)
    def chiodo(dx, dy, r=10):
        global alt; m = np.maximum(np.abs(dx), np.abs(dy)); alt = alt + 8 * np.clip(1 - m / r, 0, 1) * (np.maximum(f, 0) > .5)
    chiodo(q, d - 17); chiodo(q, d - 50)
    for cx, cy in ((36, 36), (86, 20), (86, 50), (20, 86), (50, 86)): chiodo(ex - cx, ey - cy, 13 if cx == cy else 9)
    col = misto(col, fe, (f > .5) * 1.0); met = (f > .5) * 1.0; ruv = np.where(f > .5, .38 + .2 * mart, ruv)
    orl = sul_fianco(d, 60, B, 2); col = misto(col, hx('#1a1210'), orl * (1 - met) * .7)
    rilievo('cornice-castello', alt, col, met, ruv, (d > .5) & (d < B), campioni=48, forza=3.3)

if vuole('cornice-moderna'):
    d = arrot(64, 2); t = np.clip(d / B, 0, 1); alt = 20 * np.sqrt(np.clip(1 - (2 * t - 1) ** 2, 0, 1))
    col = np.zeros((N, N, 3)) + hx('#1b1c24'); met = np.zeros((N, N)); ruv = np.full((N, N), .3)
    # un filetto chiaro lungo tutto il bordo e un tassello di colore in ogni angolo: rosso, giallo, verde, blu
    fil = sul_fianco(d, 26, 31, 1.5); col = misto(col, hx('#e9e2d0'), fil); alt -= 1.5 * fil
    ex, ey = np.minimum(xx, N - xx), np.minimum(yy, N - yy); a = np.clip((132 - np.maximum(ex, ey)) / 2, 0, 1)
    cc = np.where(((yy < N / 2) & (xx < N / 2))[..., None], hx('#d8342c'), np.where(((yy < N / 2))[..., None], hx('#f2b81c'), np.where((xx < N / 2)[..., None], hx('#2f9e44'), hx('#2468c9'))))
    tas = a * (1 - fil); col = col * (1 - tas[..., None]) + cc * tas[..., None]
    alt -= 4 * np.exp(-((np.maximum(ex, ey) - 134) / 2.4) ** 2); alt = np.maximum(alt, 0)
    rilievo('cornice-moderna', alt, col, met, ruv, (d > .5) & (d < B), campioni=48, forza=2.6, lucido=.9)
