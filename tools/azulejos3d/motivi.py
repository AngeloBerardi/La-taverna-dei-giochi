# Azulejos: i motivi di maiolica, disegnati da noi. Ogni funzione dà colore (RGB) e rilievo (0..1) di una faccia, da stendere sui solidi di pezzi.py.
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

S = 1536          # si disegna in grande e si riduce
F = 768

def rgb(c):
    c = c.lstrip('#'); return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))

class Tela:
    """due fogli disegnati insieme: colore e rilievo; coordinate da -1 a 1 col centro nel mezzo"""
    def __init__(s, base, alto=.5):
        s.c = Image.new('RGB', (S, S), rgb(base)); s.h = Image.new('L', (S, S), int(alto * 255))
        s.dc = ImageDraw.Draw(s.c); s.dh = ImageDraw.Draw(s.h)
    def p(s, pts): return [((x + 1) * S / 2, (y + 1) * S / 2) for x, y in pts]
    def poli(s, pts, col, alto=None):
        q = s.p(pts); s.dc.polygon(q, fill=rgb(col))
        if alto is not None: s.dh.polygon(q, fill=int(alto * 255))
    def tondo(s, x, y, r, col, alto=None):
        q = s.p([(x - r, y - r), (x + r, y + r)]); s.dc.ellipse(q, fill=rgb(col))
        if alto is not None: s.dh.ellipse(q, fill=int(alto * 255))
    def linea(s, pts, w, col, alto=None):
        q = s.p(pts); k = int(w * S / 2)
        for d, f in ((s.dc, rgb(col)),) + (((s.dh, int(alto * 255)),) if alto is not None else ()):
            d.line(q, fill=f, width=k, joint='curve')
            for x, y in (q[0], q[-1]): d.ellipse([x - k / 2, y - k / 2, x + k / 2, y + k / 2], fill=f)
    def quadro(s, a, b, col, alto=None, r=.08):
        """cornice quadrata tra le mezze misure a (fuori) e b (dentro): si riempie fuori e si ridà il fondo dentro"""
        for m, c, h in ((a, col, alto), b):
            q = s.p([(-m, -m), (m, m)]); s.dc.rounded_rectangle(q, r * S / 2, fill=rgb(c))
            if h is not None: s.dh.rounded_rectangle(q, r * S / 2, fill=int(h * 255))
    def fine(s, sfuma=5):
        c = s.c.resize((F, F), Image.LANCZOS); h = s.h.filter(ImageFilter.GaussianBlur(sfuma * 1.6)).resize((F, F), Image.LANCZOS)
        return np.asarray(c, np.float32) / 255, np.asarray(h, np.float32) / 255

def giro(pts, a, dx=0, dy=0, k=1):
    c, s = math.cos(a), math.sin(a); return [((x * c - y * s) * k + dx, (x * s + y * c) * k + dy) for x, y in pts]

def petalo(l, w, r0=0, punta=1.0, n=40):
    """foglia lungo +x da r0 a l, larga w; punta < 1 = più tonda in cima"""
    su = []
    for i in range(n + 1):
        t = i / n; su.append((r0 + (l - r0) * t, w * math.sin(math.pi * t ** punta) ** .8 if 0 < t < 1 else 0))
    return su + [(x, -y) for x, y in su[::-1]]

def blu():
    """cobalto: quadrifoglio chiaro legato da un nastro, quarti di rosa negli angoli"""
    t = Tela('#184fd0', .5)
    t.quadro(.9, (.83, '#184fd0', .5), '#8fb8f2', .72)
    for x in (-1, 1):
        for y in (-1, 1): t.tondo(x * .83, y * .83, .36, '#a9cbf7', .75); t.tondo(x * .83, y * .83, .26, '#1746a6', .45); t.tondo(x * .83, y * .83, .13, '#f2f7ff', .8)
    for k in range(4):
        a = k * math.pi / 2; t.tondo(math.cos(a) * .32, math.sin(a) * .32, .285, '#eef5ff', .85)
    for k in range(4):
        a = k * math.pi / 2; t.tondo(math.cos(a) * .35, math.sin(a) * .35, .16, '#2f6fe0', .55)
        t.poli(giro(petalo(.60, .085, .1), a + math.pi / 4), '#8fb8f2', .8)
    t.tondo(0, 0, .15, '#0e337f', .4); t.tondo(0, 0, .085, '#f2f7ff', .9)
    return t.fine()

def giallo():
    """arancio dorato: fiore a otto petali rossi e crema, foglie negli angoli"""
    t = Tela('#f6a81c', .5)
    t.quadro(.9, (.84, '#f6a81c', .5), '#ffd873', .7)
    for k in range(4):
        a = math.pi / 4 + k * math.pi / 2
        for d in (-.42, 0, .42): t.poli(giro(petalo(.36, .085), a + math.pi + d, math.cos(a) * 1.12, math.sin(a) * 1.12), '#c4521a', .72)
    for k in range(8): t.poli(giro(petalo(.72, .185, .08, 1.35), k * math.pi / 4 + math.pi / 8), '#c23b16', .72)
    for k in range(8): t.poli(giro(petalo(.60, .115, .14, 1.35), k * math.pi / 4 + math.pi / 8), '#fff0c4', .9)
    t.tondo(0, 0, .215, '#a52c10', .8); t.tondo(0, 0, .145, '#ffc93a', .98)
    return t.fine()

def rosso():
    """rosso pieno, quasi liscio: rombi concentrici in rilievo, tono su tono"""
    t = Tela('#94070d', .5)
    rombo = lambda r: [(0, -r), (r, 0), (0, r), (-r, 0)]
    t.quadro(.9, (.84, '#94070d', .5), '#b5242a', .68)
    for r, c, h in ((.80, '#c23538', .8), (.70, '#7f0409', .45), (.44, '#c23538', .82), (.35, '#94070d', .5)): t.poli(rombo(r), c, h)
    for x in (-1, 1):
        for y in (-1, 1): t.poli(giro(rombo(.12), 0, x * .66, y * .66), '#c23538', .75)
    t.poli(rombo(.15), '#e0605a', .95)
    return t.fine()

def nero():
    """nero: stella a otto punte turchese in un anello"""
    t = Tela('#0f1016', .5)
    t.quadro(.9, (.85, '#0f1016', .5), '#3f4656', .66)
    t.tondo(0, 0, .74, '#27b3ae', .8); t.tondo(0, 0, .655, '#0f1016', .45)
    q = [(-.4, -.4), (.4, -.4), (.4, .4), (-.4, .4)]
    for a in (0, math.pi / 4): t.poli(giro(q, a), '#2cc4bd', .85)
    q2 = [(x * .76, y * .76) for x, y in q]
    for a in (0, math.pi / 4): t.poli(giro(q2, a), '#0f1016', .5)
    t.tondo(0, 0, .17, '#7ff0e4', .95); t.tondo(0, 0, .08, '#0f1016', .5)
    for x in (-1, 1):
        for y in (-1, 1): t.tondo(x * .7, y * .7, .085, '#27b3ae', .8)
    return t.fine()

def neve():
    """smalto bianco, fiocco turchese a otto rami e bordo turchese"""
    t = Tela('#0fa3a8', .5)
    t.quadro(.95, (.82, '#fbfaf3', .62), '#14aab0', .62)
    c = '#0b9aa4'
    for k in range(8):
        a = k * math.pi / 4; L = .70 if k % 2 == 0 else .74
        t.linea(giro([(0, 0), (L, 0)], a), .105, c, .9)
        for d, l in ((.36, .2), (.54, .145)) if k % 2 == 0 else ((.52, .15),):
            for s in (-1, 1): t.linea(giro([(d, 0), (d + l * .72, s * l)], a), .075, c, .86)
        t.tondo(math.cos(a) * L, math.sin(a) * L, .072, c, .92)
    t.tondo(0, 0, .2, c, .9); t.tondo(0, 0, .105, '#fbfaf3', .7); t.tondo(0, 0, .05, '#e9a63a', .95)
    return t.fine()

def uno():
    """il segnalino di chi comincia: avorio, sole d'oro e il numero 1"""
    t = Tela('#f7efdc', .55)
    t.quadro(.9, (.80, '#f7efdc', .55), '#1f56c4', .75)
    for k in range(16): t.poli(giro(petalo(.74, .06, .46), k * math.pi / 8), '#e0982a', .75)
    t.tondo(0, 0, .53, '#1f56c4', .7); t.tondo(0, 0, .46, '#fffaf0', .6)
    t.poli([(-.17, -.17), (.0, -.34), (.09, -.34), (.09, .24), (.19, .24), (.19, .34), (-.19, .34), (-.19, .24), (-.05, .24), (-.05, -.16), (-.12, -.09)], '#c02a1c', .95)
    return t.fine(3)

def disco():
    """la faccia della fabbrica: rosone beige e azzurro su cartone, dal bordo al centro"""
    t = Tela('#d9bd8c', .5); B, C, D, O = '#2f62ad', '#7fa9d8', '#b98d54', '#f3e4c2'
    t.tondo(0, 0, .985, D, .7); t.tondo(0, 0, .945, O, .6); t.tondo(0, 0, .915, B, .55)
    for k in range(32): t.tondo(math.cos(k * math.pi / 16) * .872, math.sin(k * math.pi / 16) * .872, .027, O, .7)
    t.tondo(0, 0, .83, O, .6); t.tondo(0, 0, .80, '#dcc195', .5)
    for k in range(16):
        a = k * math.pi / 8; t.poli(giro(petalo(.80, .125, .42, .8), a), C, .62); t.poli(giro(petalo(.755, .08, .46, .8), a), O, .55); t.poli(giro(petalo(.70, .042, .5, .8), a), B, .65)
        t.tondo(math.cos(a + math.pi / 16) * .755, math.sin(a + math.pi / 16) * .755, .03, D, .65)
    t.tondo(0, 0, .47, B, .6); t.tondo(0, 0, .44, O, .55)
    for k in range(8):
        a = k * math.pi / 4; t.poli(giro(petalo(.43, .115, .05, 1.1), a + math.pi / 8), D, .62); t.poli(giro(petalo(.38, .07, .09, 1.1), a + math.pi / 8), '#ecd5a6', .55)
    for k in range(8): t.poli(giro(petalo(.31, .05, .05, 1.1), k * math.pi / 4), B, .66)
    t.tondo(0, 0, .085, B, .7); t.tondo(0, 0, .045, O, .7)
    return t.fine(3)

def stoffa():
    """tela bianca con stampa blu, da ripetere: fiori a croce e puntini"""
    t = Tela('#f4efe2', .5); B = '#2b5fb4'
    for x, y in ((0, 0), (-1, -1), (1, -1), (-1, 1), (1, 1)):
        for k in range(4): t.poli(giro(petalo(.47, .15, .06, 1.1), k * math.pi / 2, x, y), B, .52); t.poli(giro(petalo(.34, .06, .12, 1.1), k * math.pi / 2 + math.pi / 4, x, y), '#79a3da', .52)
        t.tondo(x, y, .09, B, .5)
    for x, y in ((0, 1), (0, -1), (1, 0), (-1, 0)): t.tondo(x, y, .17, B, .5); t.tondo(x, y, .1, '#f4efe2', .5); t.tondo(x, y, .045, B, .5)
    return t.fine(3)

COLORI = [blu, giallo, rosso, nero, neve]
if __name__ == '__main__':
    import sys
    fila = [f() for f in COLORI + [uno, disco, stoffa]]; W = Image.new('RGB', (4 * 300, 600))
    for i, (c, h) in enumerate(fila): W.paste(Image.fromarray((c * 255).astype('uint8')).resize((290, 290)), (i % 4 * 300, i // 4 * 300))
    W.save(sys.argv[1])
