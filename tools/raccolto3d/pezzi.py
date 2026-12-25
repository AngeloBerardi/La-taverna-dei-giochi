# Valle del Raccolto in Blender: tutte le immagini di assets/raccolto. Uso: python3 pezzi.py CARTELLA [nome …]   (elenco: README.md)
from comune import *
import campi, bestie, fattorie, paese
from PIL import Image
D = {}
def t(nome, f, q=82, **k): D[nome] = (f, k, q)
for v in (1, 2, 3):
    for var in 'ab': t('o%d%s' % (v, var), lambda v=v, var=var: campi.orto(v, var, 2))
    for g in (0, 1): t('o%d-%d' % (v, g), lambda v=v, g=g: campi.orto(v, 'a', g), 74)
for v in (2, 3, 4):
    t('f%d' % v, lambda v=v: campi.frutteto(v, 2)); t('f%d-r' % v, lambda v=v: campi.frutteto(v, 2, True))
    for g in (0, 1): t('f%d-%d' % (v, g), lambda v=v, g=g: campi.frutteto(v, g), 74)
t('g-t', lambda: campi.grano(2, 'a', 't'), 74); t('g-pa', lambda: campi.grano(2, 'a', 'p')); t('g-pb', lambda: campi.grano(2, 'b', 'p'))
for g in (0, 1): t('g-%d' % g, lambda g=g: campi.grano(g), 74)
t('stagno', campi.stagno); t('erbacce', lambda: campi.erbacce(2)); t('erbacce-0', lambda: campi.erbacce(0), 74); t('erbacce-1', lambda: campi.erbacce(1), 74); t('rovina', campi.rovina)
t('cinghiale', bestie.t_cinghiale); t('corvo', bestie.t_corvo); t('trattore', bestie.t_trattore)
for i in range(5): t('casa%d' % i, lambda i=i: fattorie.fattoria(i), 86)
for g in (0, 1): t('casa-%d' % g, lambda g=g: fattorie.fattoria(0, g), 76)
for k in range(4): t('corsa%d' % k, lambda k=k: bestie.corsa(k / 4 + .1), 80, w=180, h=140, cy=112)
for k, a in enumerate((.75, .1, -.5)): t('volo%d' % k, lambda a=a: bestie.volo(a), 80, w=170, h=170, cy=140)
for d in 'rud': t('marcia-' + d, lambda d=d: bestie.marcia(d), 82, w=200, h=200, cy=140)
t('prato', paese.prato, 80, w=640, h=640, cy=320, px=40, ombra=False)
t('lato-n', lambda: paese.lato_o(False), 80, w=400, h=140, cy=100); t('lato-s', lambda: paese.lato_o(True), 80, w=400, h=140, cy=60)
t('lato-o', lambda: paese.lato_v(-1), 80, w=180, h=400, cy=200); t('lato-e', lambda: paese.lato_v(1), 80, w=180, h=400, cy=200)
t('corda-o', lambda: paese.corda(False), 80, w=200, h=70, cy=42); t('corda-v', lambda: paese.corda(True), 80, w=70, h=200, cy=100); t('angolo', paese.angolo, 80, w=130, h=150, cy=110)
t('fianco-o', lambda: paese.fianco(-1), 78, w=286, h=770, cy=385, px=27.5); t('fianco-e', lambda: paese.fianco(1), 78, w=286, h=770, cy=385, px=27.5)
t('fascia-n', lambda: paese.fascia(1), 78, w=660, h=176, cy=100, px=27.5); t('fascia-s', lambda: paese.fascia(-1), 78, w=660, h=176, cy=80, px=27.5)
t('pale', paese.pale, 80, w=170, h=170, cy=85, px=34, ombra=False, piatta=True); t('polvere', paese.polvere, 70, w=130, h=90, cy=70, ombra=False); t('fumo', paese.fumo, 70, w=90, h=90, cy=50, ombra=False)
for k, f in paese.ICO.items(): t('i-' + k, f, 84, w=80, h=80, cy=66, px=22 if k in ('boar', 'crow') else 25, ombra=False)

def sfuma(im, n=12):
    """l'ombra non finisce mai con un taglio netto sul bordo dell'immagine"""
    a = im.getchannel('A'); px = a.load(); w, h = a.size
    for y in range(h):
        for x in list(range(n)) + list(range(w - n, w)): px[x, y] = round(px[x, y] * min(x, w - 1 - x) / n)
    for x in range(w):
        for y in range(n): px[x, y] = round(px[x, y] * y / n)
    im.putalpha(a)

def scatto(nome, dove):
    f, k, q = D[nome]; k = dict(k); w, h, cy, px = k.get('w', W), k.get('h', H), k.get('cy', CY), k.get('px', PX)
    apri(nome[:2] if nome[0] in 'of' and nome[1].isdigit() else nome, w, h, 40, k.get('ombra', True)); f()
    if k.get('piatta'): camera(90, max(w, h) / px)
    else: inquadra(w, h, cy, px)
    sc = bpy.context.scene; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.filepath = '/tmp/raccolto-%s.png' % nome; bpy.ops.render.render(write_still=True)
    im = Image.open(sc.render.filepath); im = im.convert('RGB') if nome == 'prato' else im
    if im.mode == 'RGBA': im.putalpha(im.getchannel('A').point([round(a * min(1, max(0, (a - 16) / 44))) for a in range(256)]))   # via il velo d'ombra lontano dai pezzi
    if (w, h) == (W, H): sfuma(im)
    if nome == 'angolo': sfuma(im, 22)
    im.save(os.path.join(dove, nome + '.webp'), quality=q - 4, alpha_quality=88, method=6); os.environ.get('TIENI') or os.remove(sc.render.filepath)
def strisce(dove):
    """i fotogrammi della corsa e del volo in una striscia sola, da muovere a scatti con lo sfondo"""
    for n, giro in (('corsa', (0, 1, 2, 3)), ('volo', (0, 1, 2, 1))):
        F = [os.path.join(dove, '%s%d.webp' % (n, k)) for k in sorted(set(giro))]
        if not all(map(os.path.exists, F)): continue
        im = [Image.open(f).convert('RGBA') for f in F]; w, h = im[0].size; s = Image.new('RGBA', (w * len(giro), h))
        for i, k in enumerate(giro): s.paste(im[k], (i * w, 0))
        s.save(os.path.join(dove, n + '.webp'), quality=80, alpha_quality=88, method=6); [os.remove(f) for f in F]

if __name__ == '__main__':
    import time; os.makedirs(sys.argv[1], exist_ok=True)
    nomi = sys.argv[2:] or list(D)
    if nomi[0] == 'mancanti': nomi = [n for n in D if not os.path.exists(os.path.join(sys.argv[1], n + '.webp')) and n[:-1] not in ('corsa', 'volo')] + [n for n in D if n[:-1] in ('corsa', 'volo')]
    for n in nomi: a = time.time(); scatto(n, sys.argv[1]); print('fatto', n, round(time.time() - a, 1), flush=True)
    strisce(sys.argv[1])
