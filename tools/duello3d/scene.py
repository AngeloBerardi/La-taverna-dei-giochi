#!/usr/bin/env python3
"""I diorami del Duello: regioni, colonie, espansioni, azioni, eventi, merci, dadi e segni. Uso: scene.py CARTELLA [nome …]
Tutti gli scatti hanno la stessa luce; le scene sono quadrate e piene, merci e segni hanno il fondo trasparente."""
from pezzi import *
TIN = dict(L='#2f8a48', A='#d2603a', G='#f0c23a', N='#a9dd80', R='#8b93a8', O='#f7b92b')
S = {}
def scena_(nome, **o):
    def d(f): S[nome] = (f, o); return f
    return d
def prato(cols=('#6ea84a', '#8cc05a'), seme=1, erba='#86bd4e', **c):
    cielo(**c); colline(cols, seme=seme); terra(erba); luce(); inquadra()

# ---------- le sei regioni: la fascia davanti resta libera per le merci ----------
def regione(erba, cols, cielo_=('#5fb4e6', '#d6f0fa'), incl=40, **t):
    cielo(*cielo_); colline(cols, y=4.6); terra(erba, **t); luce(); inquadra(incl, 6, (0, 0, 1.15))
@scena_('r_L')
def _():
    regione('#5da047', ('#2f7a4a', '#3f8f4e'))
    r = random.Random(4)
    for i in range(34):
        x, y = -3.3 + (i % 9) * .82 + r.uniform(-.25, .25), 3.8 - (i // 9) * 1.15 + r.uniform(-.3, .3)
        if y < 1.2 and abs(x) < 1.0: continue
        kit('tree_single_A' if i % 3 else 'tree_single_B', (x, y, .05), r.uniform(1.5, 2.1), r.uniform(0, 6))
    kit('tree_single_A_cut', (.55, .25, .1), 2, 0); kit('building_home_A_green', (-.1, 1.5, 0), 1.5, .2)
@scena_('r_A')
def _():
    regione('#cf7a4c', ('#b0552f', '#c4683c'), grana=.2)
    for x, y, s, h in ((-2.0, 2.6, 1.5, 1.3), (1.9, 2.9, 1.7, 1.6), (.1, 3.9, 1.6, 1.7)):
        for k in range(4): anelli(mat(('#d8683c', '#b84f2a', '#e07c4c', '#c25a32')[k], .95, grana=.14, scala=2), [(h * (k + 1) / 4, .94), (h * k / 4, 1)], s * (1 - .2 * k), s * .75 * (1 - .2 * k), 13, k + 3, .07, punta=False, zj=.02)
        [setattr(o, 'location', (x, y, 0)) for o in bpy.context.scene.objects if o.name.startswith('anelli') and tuple(o.location) == (0, 0, 0)]
    kit('building_scaffolding', (.2, 1.4, .02), 1.0, .4); kit('wheelbarrow', (-1.4, .4, .1), 2.4, 1.2); kit('tree_single_B', (-3, .7, 0), 1.4); kit('tree_single_B', (2.8, .6, 0), 1.5)
@scena_('r_G')
def _():
    regione('#e0aa35', ('#d9b04a', '#e8c35a'), scala=2.4)
    r = random.Random(2)
    for k in range(11):
        y = .5 + k * .33
        for i in range(38):
            x = -3.6 + i * .195 + r.uniform(-.05, .05); h = r.uniform(.5, .66)
            if y > 1.6 and (abs(x - 1.6) < 1.0 or abs(x + 1.8) < 1.0): continue
            cil(mat('#d99c26', .9), (x, y, h / 2), .02, h, 4, smusso=0); palla(mat(('#f6ca46', '#eeb632')[i % 2], .85), (x, y, h + .1), .075, sc=(.8, .8, 2), sub=1, rot=(r.uniform(-.3, .3), r.uniform(-.3, .3), 0))
    mulino(1.6, 2.75, .92); kit('building_home_A_yellow', (-1.8, 3.1, 0), 1.7, -.2)
@scena_('r_N')
def _():
    regione('#92cc55', ('#5fa045', '#7dbb50'))
    for x, y, s, q in ((-1.9, 1.5, 1.25, .3), (.1, 2.3, 1.1, 2.9), (1.9, 1.3, 1.3, -2.6), (-.7, 3.3, .95, .2)): pecora(x, y, .02, s, q, int(x * 5 + 20))
    for i in range(7): kit('fence_wood_straight', (-3.3 + i * 1.1, 3.9, 0), 1.0, math.pi / 2)
    tondo(-2.7, 3.1, 0, 1.9, seme=2); tondo(2.8, 3.3, 0, 2.1, seme=5)
    fiori([(-2.8, -.2), (2.6, -.1), (.7, .6), (-.6, .3), (1.3, .2), (-1.6, 0)], ['#ffffff', '#ffe14a', '#f28ab0'], 3, .09)
@scena_('r_R')
def _():
    regione('#a3a99f', ('#7c8798', '#929dae'), ('#7fb0d6', '#dfeaf2'))
    for n, x, y, s, q in (('mountain_B', -1.7, 2.7, 1.75, .3), ('mountain_C', 1.8, 2.8, 1.9, 1.3), ('mountain_B', .2, 4.2, 2.3, 2.2)): kit(n, (x, y, 0), s, q)
    bianco = mat('#ffffff', .8)
    for x, y, z, r_ in ((.32, 4.0, 3.98, .55), (-1.72, 2.55, 3.05, .4)): palla(bianco, (x, y, z), r_, sc=(1.2, 1.1, .42), sub=2, rumore=.2, liscio=False)
    sassi([(-2.7, .4, .3), (2.7, .3, .34), (.2, .9, .26), (-1.0, .6, .2)], '#9aa3b2'); kit('tree_single_A', (2.9, 1.1, 0), 1.2); kit('tree_single_A', (-3.0, 1.2, 0), 1.3)
@scena_('r_O')
def _():
    regione('#c79a52', ('#a0703a', '#b8864a'), ('#f3b765', '#fdeecb'))
    for n, x, y, s, q in (('mountain_C', -2.0, 2.9, 1.8, .6), ('mountain_B', 2.1, 3.1, 1.8, 2)): kit(n, (x, y, 0), s, q, mat('#a9743e', .9, grana=.18, scala=2))
    palla(mat('#96652f', .95, grana=.2, scala=1.5), (0, 3.2, .2), 1.7, sc=(1.1, .8, 1.15), sub=3, rumore=.16)
    cil(mat('#1c120a', 1), (0, 1.86, .55), .56, .3, 20, rot=(math.pi / 2, 0, 0))
    for s in (-1, 1): cubo(mat('#7a4a26', .9, grana=.2, scala=5), (s * .62, 1.68, .6), (.2, .24, 1.25))
    cubo(mat('#8a5a30', .9, grana=.2, scala=5), (0, 1.66, 1.26), (1.65, .3, .24)); 
    o = mat('#ffc132', .2, .55, emit='#ffae1e', forza=.25)
    sentiero(((0, 1.7, 0), (.3, .9, 0), (-1.6, .8, 0), (-3.8, .2, 0)), .3).data.materials[0] = o
    r = random.Random(5)
    for i in range(22): palla(o, (r.uniform(-3, 3), r.uniform(.2, 1.7), .1), r.uniform(.07, .16), sub=1, rumore=.3, seme=i, liscio=False)
    monete(1.4, .9, 4, 1.1, .05); monete(1.9, 1.1, 3, 1.1, .05)

for _t in 'LAGNRO':
    def _f(t=_t):
        bene(t, 0, 0, 0, 1.0); luce(); inquadra(40, dict(L=1.62, A=1.4, G=1.4, N=1.6, R=1.36, O=1.3)[t], (0, 0, dict(L=.36, A=.3, G=.48, N=.45, R=.33, O=.2)[t]))
    S['g_' + _t] = (_f, dict(lato=176, fondo=False))

def mulino(x, y, s, rot=.35):
    cil(mat('#f7edd8', .9, grana=.05, scala=3), (x, y, .95 * s), .72 * s, 1.9 * s, 16, r2=.48 * s); cil(mat('#9b958c', .95, grana=.2, scala=4), (x, y, .14 * s), .78 * s, .3 * s, 16)
    cil(mat('#b8442e', .85), (x, y, 2.2 * s), .62 * s, .7 * s, 16, r2=.03, smusso=.02); porta(x, y - .7 * s, .34 * s, .7 * s); finestra(x, y - .6 * s, 1.3 * s, .22 * s)
    c = Vector((x, y - .72 * s, 1.95 * s)); palla(mat('#6b4224', .8), c, .13 * s, sub=2)
    for k in range(4):
        a = rot + k * math.pi / 2; d = Vector((math.cos(a), 0, math.sin(a))); n = Vector((-math.sin(a), 0, math.cos(a)))
        tubo([c, c + d * 1.55 * s], [.05 * s, .035 * s], mat('#6b4224', .9), 6); q = (0, -a, 0)
        cubo(mat('#fff6e0', .9), c + d * .95 * s + n * .19 * s + Vector((0, -.03, 0)), (1.12 * s, .03 * s, .34 * s), rot=q, smusso=.01)
        for j in range(5): cubo(mat('#8a5a30', .9), c + d * (.42 + j * .27) * s + n * .19 * s + Vector((0, -.06, 0)), (.035 * s, .04 * s, .36 * s), rot=q, smusso=0)

# ---------- fila centrale ----------
@scena_('strada')
def _():
    prato(seme=3); sentiero(((-4, -1.2, 0), (-1.2, .3, 0), (1.2, -2.0, 0), (4, -.4, 0)), .62)
    kit('trees_A_medium', (-2.2, 2.6, 0), 1.3); kit('trees_B_medium', (2.0, 2.7, 0), 1.35, 1); cespuglio(-2.4, -2.8, 0, .4); cespuglio(2.4, -2.6, 0, .45, seme=4)
    cil(mat('#7a4a26', .9), (.3, .5, .8), .08, 1.6, 8); cubo(mat('#b98450', .9, grana=.15, scala=5), (.62, .42, 1.35), (1.0, .1, .32)); cubo(mat('#b98450', .9, grana=.15, scala=5), (.0, .42, .98), (.9, .1, .3))
    sassi([(-.8, -2.6, .2), (1.4, .1, .16)]); fiori([(-1.8, .9), (1.4, 1.0), (.4, -2.9)], ['#ffffff', '#ffe14a'], 2, .1)
    kit('wheelbarrow', (-1.7, -.75, .1), 3.2, 1.9)
@scena_('colonia')
def _():
    prato(seme=2); sentiero(((-.1, .1, 0), (0, -1, 0), (-1, -2, 0), (-.6, -4.6, 0)), .34)
    kit('building_home_B_red', (.35, .6, .05), 2.5, -.25); kit('building_home_A_red', (-1.75, 1.0, .05), 1.9, .45)
    kit('trees_B_medium', (2.5, 2.4, 0), 1.2); kit('tree_single_B', (-2.8, -.6, 0), 1.7); kit('tree_single_B', (2.7, -.3, 0), 1.6)
    for i in range(3): kit('fence_wood_straight', (1.2 + i * 1.1, -2.0, .03), .95, math.pi / 2)
    covone(1.7, -1.1, 0, .8); fiori([(-1.6, -1.6), (-2.3, -2.2), (2.1, -2.7), (1.0, -2.8)], ['#ffffff', '#ffe14a', '#f28ab0'], 4, .1)
@scena_('citta')
def _():
    prato(seme=2, alto='#4aa5de'); sentiero(((0, -.6, 0), (0, -1.6, 0), (.6, -2.6, 0), (.2, -5, 0)), .42)
    kit('building_church_red', (0, 1.9, 0), 2.1); kit('building_tower_A_red', (-2.15, 1.4, 0), 1.75, .3); kit('building_tower_A_red', (2.2, 1.5, 0), 1.75, -.3)
    kit('building_home_B_red', (-1.05, .6, 0), 1.7, .2); kit('building_home_A_red', (1.2, .5, 0), 1.8, -.3)
    p = mat('#a8a49c', .95, grana=.2, scala=3)
    for s in (-1, 1):
        cubo(p, (s * 1.95, -.75, .42), (2.4, .4, .85))
        for i in range(5): cubo(p, (s * (.95 + i * .5), -.78, .94), (.27, .42, .22))
        cil(p, (s * .72, -.8, .75), .32, 1.5, 12); cil(mat('#b8342a', .8), (s * .72, -.8, 1.8), .4, .65, 12, r2=.02)
    bandiera(0, 1.0, 4.2, '#e23b2e'); fiori([(-2, -2.2), (2.1, -2), (-1.3, -3)], ['#ffffff', '#ffe14a'], 4, .1); kit('tree_single_B', (-2.6, -1.9, 0), 1.3); kit('tree_single_B', (2.7, -2.4, 0), 1.3)

# ---------- edifici ----------
@scena_('abbazia')
def _():
    prato(seme=5); kit('building_church_blue', (.3, 1.0, 0), 3.0, -.12); sentiero(((.2, -.8, 0), (.1, -1.8, 0), (-.8, -2.6, 0), (-.4, -5, 0)), .36)
    kit('trees_A_medium', (-2.5, 2.4, 0), 1.3); kit('tree_single_A', (2.8, 1.0, 0), 1.9)
    for x, y in ((-2.3, -.8), (-2.3, -1.7), (1.9, -1.5), (1.9, -2.4)): cubo(mat('#7a5230', .95), (x, y, .08), (1.3, .55, .14)); [palla(mat(('#5fae3e', '#7cc24e')[k % 2], .9), (x - .45 + k * .3, y, .22), .16, sub=2, rumore=.2, seme=k) for k in range(4)]
    persona('rogue_hooded', (-.95, -1.5, .05), .62, .5, 'Walking_A', .3, '#8a5a34')
@scena_('mercato')
def _():
    prato(seme=6, erba='#d8c08a'); kit('building_home_B_yellow', (-2.0, 3.0, 0), 1.9, .3); kit('building_home_A_blue', (2.1, 3.0, 0), 2, -.4)
    bancarella(-1.35, .6, 1.3, '#d8402e', 'f', .12); bancarella(1.45, .3, 1.3, '#2f7fc4', 'G', -.14)
    persona('mage', (.25, -1.5, .05), .66, .5, 'Idle', .3); persona('rogue', (-1.5, -1.9, .05), .66, -.6, 'Walking_A', .2)
    for i, (x, y) in enumerate(((2.3, -1.6), (2.75, -1.9), (2.35, -2.2))): kit('barrel' if i else 'crate_A_small', (x, y, .05), 2.6, i)
@scena_('sala')
def _():
    prato(seme=7); p = mat('#ded6c4', .85, grana=.08, scala=3)
    for i in range(3): cubo(p, (0, .4 - .12 * i, .1 + .2 * i), (4.7 - .3 * i, 3.4 - .3 * i, .22))
    cubo(mat('#e9dfc8', .9), (0, .9, 1.5), (3.5, 1.7, 1.9))
    for i in range(6): cil(p, (-1.65 + i * .66, -.45, 1.45), .14, 1.75, 16); cubo(p, (-1.65 + i * .66, -.45, 2.32), (.36, .36, .12))
    cubo(p, (0, .4, 2.5), (4.2, 2.5, .22)); tetto(mat('#3f66ad', .7, grana=.12, scala=4), 0, .4, 2.6, 4.4, 2.6, .95)
    porta(0, .02, .75, 1.3)
    scudo(0, -1.15, 2.75, .95, '#3f66ad'); bandiera(-2.6, -.6, 2.9, '#3f7fd8'); bandiera(2.2, -.6, 2.9, '#3f7fd8')
    persona('barbarian', (-.75, -2.1, .05), .66, .7, 'Idle', .2, via=('Axe',)); persona('mage', (.85, -2.1, .05), .66, -.7, 'Cheer', .3)
@scena_('magazzino')
def _():
    prato(seme=8); casone(0, 1.4, 3.6, 2.1, 1.75, '#b07238', '#7c4a26'); cubo(mat('#241509', 1), (0, .32, .82), (1.5, .1, 1.4)); 
    for s in (-1, 1): porta(s * 1.12, .22, .75, 1.4, '#8a5228')
    for x, y, h in ((-.35, .1, 0), (.35, .1, 0), (0, .1, .6)): cubo(mat('#c08a4a', .9, grana=.15, scala=5), (x, y, .4 + h), (.6, .55, .55)); cubo(mat('#7a4a26', .9), (x, y - .28, .4 + h), (.62, .05, .1), rot=(0, .75, 0))
    for x, y in ((-2.1, -.8), (-1.5, -1.3), (-2.3, -1.6)): kit('barrel', (x, y, .05), 3.6)
    for x, y, z in ((1.7, -.9, 0), (2.4, -1.0, 0), (2.05, -.95, .42), (1.7, -1.8, 0)): palla(mat('#e2cc98', .95, grana=.1, scala=6), (x, y, .3 + z), .36, sc=(1, .75, .8), sub=3, rumore=.08)
    bene('G', -.2, -2.0, 0, .85)
@scena_('dazio')
def _():
    cielo(); colline(('#6ea84a', '#8cc05a')); mare('#3f9fd0'); luce(); inquadra(30, 6, (0, 0, 1.1)); p = mat('#b3aca0', .95, grana=.2, scala=2.5)
    arc = [(-3.4, 0), (-3.4, 1.25), (-1.6, 1.75), (0, 1.95), (1.6, 1.75), (3.4, 1.25), (3.4, 0)] + [(2.6, 0)] + [(1.75 + .85 * math.cos(a), .95 * math.sin(a)) for a in [math.pi * k / 10 for k in range(1, 10)]] + [(.9, 0)] + [(.75 * math.cos(a) , 1.25 * math.sin(a)) for a in [math.pi * k / 10 for k in range(1, 10)]] + [(-.9, 0)] + [(-1.75 + .85 * math.cos(a), .95 * math.sin(a)) for a in [math.pi * k / 10 for k in range(1, 10)]] + [(-2.6, 0)]
    poligono(p, arc, 1.6, (0, .8, 0), rot=(math.pi / 2, 0, 0), smusso=.03)
    for i in range(15): x = -3.3 + i * .47; cubo(mat('#cfc8ba', .9), (x, -.82, 1.42 + .62 * (1 - (x / 3.4) ** 2)), (.42, .22, .34))
    for s in (-1, 1): cubo(p, (s * 1.0, .7, 2.6), (.75, .75, 1.6)); cil(mat('#b8342a', .8), (s * 1.0, .7, 3.8), .68, .85, 4, r2=.02, rot=(0, 0, math.pi / 4))
    for i in range(7): cubo(mat('#e23b2e' if i % 2 else '#ffffff', .6), (-.75 + i * .36, -.2, 2.55 + i * .1), (.36, .12, .16), rot=(0, -.27, 0), smusso=0)
    persona('knight', (-1.7, -.1, 1.82), .6, .4, 'Idle', .2); monete(1.7, -.3, 4, .9, 1.8); monete(2.15, -.2, 3, .9, 1.7)
    for s in (-1, 1): palla(mat('#79b548', .95, grana=.12, scala=1.5), (s * 3.9, .3, 0), 1.3, sc=(.8, 1.7, .9), sub=3, rumore=.1)
@scena_('segheria')
def _():
    prato(seme=9, cols=('#3f8f4e', '#5da84c')); casone(-.6, 2.0, 3.2, 1.7, 1.5, '#a87340', '#3f8a48'); kit('trees_A_large', (2.6, 3.0, 0), 1.4)
    l = mat('#7a4a26', .9, grana=.2, scala=5)
    cubo(mat('#b98450', .9, grana=.2, scala=5), (.1, -.7, .78), (4.2, .95, .14)); [cubo(l, (x, y, .38), (.16, .16, .76)) for x in (-1.8, .1, 2.0) for y in (-1.05, -.35)]
    cil(mat('#aeb9c6', .35, .5), (.35, -.72, 1.1), .82, .05, 40, rot=(math.pi / 2, 0, 0), smusso=0); palla(mat('#c0392b', .4), (.35, -.8, 1.1), .16, sub=2)
    for k in range(20): a = k * math.pi / 10; cil(mat('#aeb9c6', .35, .5), (.35 + math.cos(a) * .86, -.72, 1.1 + math.sin(a) * .86), .09, .05, 3, rot=(math.pi / 2, 0, a), smusso=0)
    tronco((-2.3, -.45, 1.08), (.2, -.45, 1.08), .24); bene('L', -1.7, -2.3, 0, 1.25); bene('L', 1.9, -2.2, 0, 1.1)
@scena_('fornace')
def _():
    prato(seme=10, erba='#d08a5a', cols=('#b86038', '#cc7a4a')); m = mat('#c2512d', .9, grana=.16, scala=6)
    palla(m, (0, .9, .5), 1.75, sc=(1, .95, 1.05), sub=4); cil(m, (0, .9, .3), 1.85, .7, 24); cil(mat('#a8431f', .9, grana=.15, scala=6), (.55, 1.4, 2.7), .42, 1.7, 14, r2=.32); toro(mat('#8f8a80', .9), (.55, 1.4, 3.5), .34, .09); fumo(.6, 1.4, 3.8, .95)
    for k in range(3): toro(mat('#a8431f', .9), (0, .9, .75 + k * .5), 1.72 - .2 * k - .06 * k * k, .035)
    cil(mat('#8f8a80', .9, grana=.15, scala=4), (0, -.85, .75), .82, .4, 24, rot=(math.pi / 2, 0, 0)); cil(mat('#2a0f05', 1), (0, -1.02, .75), .6, .12, 24, rot=(math.pi / 2, 0, 0)); fiamma(-.2, -1.12, .3, .95, 1); fiamma(.25, -1.14, .3, .75, 4)
    bene('A', -2.0, -1.5, 0, 1.35); bene('A', 2.0, -1.7, 0, 1.2, 5)
@scena_('mulino')
def _():
    prato(seme=11, erba='#d9b040', cols=('#8fb850', '#c9b84e')); mulino(.1, 1.0, 1.72, .5); r = random.Random(4)
    for i in range(150):
        x, y = r.uniform(-3.3, 3.3), r.uniform(-3.8, .6)
        if abs(x) < 1.0 and y > -2.2: continue
        cil(mat('#d99c26', .9), (x, y, .25), .02, .5, 4, smusso=0); palla(mat('#f6ca46', .85), (x, y, .58), .08, sc=(.8, .8, 2), sub=1)
    persona('rogue', (-.1, -1.7, .05), .62, .3, 'Walking_A', .1, '#d08a3a'); covone(1.35, -1.6, 0, 1); palla(mat('#fbf4e4', .95), (.65, -1.4, .3), .3, sc=(1, .8, 1), sub=3, rumore=.06)
@scena_('filanda')
def _():
    prato(seme=12); kit('building_home_B_green', (-1.5, 2.0, 0), 2.5, .2); l = mat('#7a4a26', .85, grana=.15, scala=5)
    toro(l, (.75, -.4, 1.5), 1.05, .09, rot=(math.pi / 2, 0, 0)); palla(l, (.75, -.4, 1.5), .16, sub=2)
    for k in range(5): a = k * math.pi / 5; cubo(l, (.75, -.4, 1.5), (2.05, .07, .07), rot=(0, a, 0))
    cubo(l, (.35, -.4, .42), (3.3, .5, .14)); [cubo(l, (x, -.4, .5), (.14, .2, 1.0)) for x in (-1.1, 1.9)]; cubo(l, (-1.0, -.4, 1.0), (.14, .16, 1.2)); cubo(l, (.75, -.22, .95), (.13, .12, 1.1))
    palla(mat('#fbf6ea', .95), (-1.0, -.4, 1.75), .34, sc=(1, 1, 1.35), sub=3, rumore=.12); tubo([(-1, -.42, 1.95), (.1, -.42, 2.35)], [.02, .02], mat('#ffffff', .9), 5)
    for x, y, c in ((-2.2, -2.0, '#e2574a'), (-1.5, -2.5, '#fbf6ea'), (-.9, -2.0, '#4a8fd0')): palla(mat(c, .9), (x, y, .36), .36, sub=3); [toro(mat(c, .8), (x, y, .36), .34, .035, rot=(q, .4, q)) for q in (.3, 1.0, 1.7, 2.4)]
    pecora(1.7, -2.1, 0, 1.35, 2.7)
@scena_('fonderia')
def _():
    prato(seme=13, erba='#9aa08f', cols=('#76808e', '#8c97a6'), alto='#7f9cc0', basso='#f2dcc0'); p = mat('#6c7078', .9, grana=.2, scala=3)
    cubo(p, (-.5, 1.6, 1.3), (3.0, 1.8, 2.6)); [cubo(mat('#5a5e66', .9), (-.5, 1.6, z), (3.15, 1.95, .16)) for z in (.12, 2.6)]
    cil(p, (.4, 1.9, 3.3), .42, 1.7, 12, r2=.34); fumo(.45, 1.9, 4.2, .9, '#b8b4b2'); cil(mat('#1a0a05', 1), (-.6, .66, 1.0), .68, .12, 24, rot=(math.pi / 2, 0, 0)); fiamma(-.8, .55, .45, 1.0, 2); fiamma(-.35, .55, .45, .8, 5)
    f = mat('#ff9a2a', .5, emit='#ff7a14', forza=3)
    tubo([(-.6, .5, .5), (-.55, 0, .4), (-.5, -.5, .3)], [.13, .12, .12], f, 10); cil(mat('#4a4f58', .5, .6), (-.5, -1.0, .3), .55, .5, 20, r2=.66); cil(f, (-.5, -1.0, .57), .55, .03, 20, smusso=0)
    a = mat('#474c56', .35, .8); cil(mat('#7a4a26', .9), (1.55, -1.2, .3), .5, .6, 14); cubo(a, (1.55, -1.2, .75), (.6, .4, .32)); cubo(a, (1.5, -1.2, 1.02), (1.3, .5, .26), smusso=.05); cil(a, (2.3, -1.2, 1.04), .13, .55, 12, r2=.02, rot=(0, math.pi / 2, 0)); cubo(f, (1.35, -1.25, 1.2), (.6, .16, .1))
    bene('R', -2.2, -1.9, 0, 1.3); persona('barbarian', (2.25, -.1, .05), .72, .6, '1H_Melee_Attack_Chop', .35)

# ---------- navi ----------
def porto(t, vela):
    cielo(); colline(('#6ea84a',), y=9, h=1.0); mare(); nave(.1, .9, 1.22, vela, 1, TIN[t], -.42); molo(-2.7)
    bene(t, -1.55, -2.75, .47, 1.25, 1); bene(t, 1.5, -2.8, .47, 1.25, 5); bene(t, .0, -2.6, .47, 1.1, 9); luce(); inquadra(30, 6, (0, 0, 1.0))
for _t, _v in dict(L='#4fa65e', A='#d9683f', G='#f3cb4a', N='#f7f3e6', R='#98a2b8', O='#ffb52e').items(): S['nave_' + _t] = ((lambda t=_t, v=_v: porto(t, v)), {})
@scena_('gnave')
def _():
    cielo('#3f9ad8', '#fbe6c0'); mare('#267fb8'); nave(0, .4, 1.5, '#d8392c', 3, '#f2c14a', -.35); luce(); inquadra(26, 6.6, (0, 0, 2.0))
    for x, y in ((-2.7, -2.4), (2.4, -2.8)): palla(mat('#8a94a4', .9, grana=.15, scala=3), (x, y, .05), .4, sub=2, rumore=.3, liscio=False)

# ---------- eroi: la persona riempie la carta ----------
def eroe(chi, erba, cols, cielo_, col=None, rot=.0, posa='Idle', t=.2, via=(), s=1.62):
    cielo(*cielo_); colline(cols, y=5.5, h=1.7); terra(erba); luce(); inquadra(16, 5.4, (0, 0, 2.05))
    return persona(chi, (0, 0, 0), s, rot, posa, t, col, via)
SERA = ('#f29a5a', '#fdebc4')
@scena_('arciere')
def _():
    m = eroe('rogue_hooded', '#5da047', ('#2f7a4a', '#4a9a52'), ('#6fc0d8', '#e6f6d8'), None, -.25, '1H_Melee_Attack_Chop', .15)
    p = m('l'); arco = [(p.x + .55 * math.cos(a) - .32, p.y - .25, p.z + 1.35 * math.sin(a)) for a in [-1.25 + k * .25 for k in range(11)]]
    tubo(arco, [.03 + .035 * math.sin(math.pi * k / 10) for k in range(11)], mat('#8a4f22', .7), 8); tubo([arco[0], arco[-1]], [.014, .014], mat('#ffffff', .8), 5)
    q = Vector((p.x + .2, p.y - .26, p.z)); tubo([q - Vector((1.35, 0, 0)), q + Vector((.7, 0, 0))], [.025, .025], mat('#e0c090', .8), 6); cil(mat('#cfd6e0', .3, .8), q + Vector((.8, 0, 0)), .08, .24, 6, r2=0, rot=(0, math.pi / 2, 0), smusso=0)
    for x, y, s in ((-2.4, 2.5, 3), (2.5, 2.8, 3.2), (-1.4, 4.2, 3), (1.3, 4.4, 2.8)): kit('tree_single_A', (x, y, 0), s)
@scena_('cavaliere')
def _():
    m = eroe('knight', '#86bd4e', ('#6ea84a', '#8cc05a'), ('#4aa5de', '#dff3fb'), None, .2); kit('building_tower_A_blue', (-2.1, 4.2, 0), 1.9, .3)
    spada(m('r') + Vector((0, -.1, 0)), (-.32, -.1, 1), 1.6, 1.57); p = m('l'); scudo(p.x + .12, p.y - .4, p.z + .1, 1.25, '#2f6fc4', rot=(0, 0, .1)); bandiera(2.0, 3, 4.2, '#2f7fd8')
@scena_('mercenario')
def _():
    m = eroe('barbarian', '#b49a62', ('#8a7a4a', '#a8925a'), SERA, None, -.15, 'Cheer', .35); kit('tent', (-2.2, 2.6, 0), 3.4, .3); kit('tent', (2.4, 3.2, 0), 3.2, 1); monete(1.75, -.4, 5, 1.2); monete(2.2, -.1, 3, 1.2)
    p = m('l'); fiamma(-1.9, .3, .1, .9, 2); [tronco((-2.3 + .1 * k, .2 + .1 * k, .1), (-1.5, .4 - .2 * k, .1), .08) for k in range(3)]
@scena_('condottiera')
def _():
    m = eroe('rogue', '#a8b45a', ('#a0703a', '#c08a4a'), SERA, '#d02c34', .2, 'Cheer', .3); kit('building_tower_A_red', (-2.2, 4.0, 0), 1.9, .3); p = m('r')
    cil(mat('#6b4224', .9), (p.x, p.y - .08, p.z - .1), .055, 4.3, 8); palla(mat('#f2b52c', .25, .8), (p.x, p.y - .08, p.z + 2.1), .13, sub=2)
    p2 = [(0, 0), (1.5, -.08), (1.18, -.45), (1.5, -.85), (0, -.85)]; poligono(mat('#d02c34', .75), p2, .05, (p.x + .04, p.y - .05, p.z + 2.0), rot=(math.pi / 2, 0, .12), smusso=.01); poligono(mat('#f2c14a', .5), [(.35, -.2), (.55, -.42), (.35, -.65), (.15, -.42)], .07, (p.x + .2, p.y - .07, p.z + 2.0), rot=(math.pi / 2, 0, .12), smusso=.01)
@scena_('menestrello')
def _():
    m = eroe('rogue', '#7fb84a', ('#6a5a9a', '#8a78b8'), ('#8f6ac0', '#fbd8c8'), '#8a3fb0', .15, '1H_Melee_Attack_Chop', .15); kit('building_home_B_yellow', (2.0, 3.4, 0), 2.6, -.4); l = mat('#c07a34', .4, grana=.12, scala=5)
    palla(l, (-.15, -1.05, 1.42), .62, sc=(1.12, .42, .9), sub=4, rot=(0, .35, 0)); cil(mat('#3a1d0c', 1), (-.1, -1.33, 1.47), .17, .03, 20, rot=(math.pi / 2, 0, 0)); a = (.35, -1.22, 1.7); b = (1.45, -1.15, 2.3); tubo([a, b], [.1, .085], mat('#6b3a1a', .6), 8); cubo(mat('#6b3a1a', .6), (1.55, -1.13, 2.38), (.3, .12, .26), rot=(0, -.5, 0))
    for k in range(3): tubo([(-.45, -1.34, 1.32 + .06 * k), (1.45, -1.27, 2.28 + .04 * k)], [.009, .009], mat('#ffffff', .6), 4)
    c = mat('#8a3fb0', .8); cil(c, (0, .02, 3.92), .82, .1, 28, rot=(.06, -.1, 0)); palla(c, (0, .05, 3.98), .55, sc=(1, 1, .62), sub=3); tubo(curva((.35, -.1, 4.1), (.8, 0, 4.6), (1.2, .1, 4.5), (1.35, .1, 4.1), 10), [.05, .1, .13, .14, .14, .13, .12, .1, .08, .05, .02], mat('#ffd23a', .8), 8)
@scena_('viandante')
def _():
    m = eroe('rogue_hooded', '#a8b860', ('#8792a4', '#9fb06a'), ('#7fb8dc', '#f6ecd2'), '#8a5c30', -.3, 'Walking_A', .3); sentiero(((-1, 4, 0), (.8, 1.5, 0), (-1, -.5, 0), (.4, -5, 0)), .6); p = m('r')
    tubo([(p.x - .05, p.y - .1, .05), (p.x, p.y - .1, 2.2), (p.x + .05, p.y - .1, 3.4), (p.x + .3, p.y - .1, 3.62)], [.055, .06, .07, .08], mat('#7a4a26', .9), 8)
    palla(mat('#b8854a', .95, grana=.1, scala=5), (.75, .75, 2.0), .75, sc=(1, .8, 1.1), sub=3, rumore=.08); cil(mat('#d8b06a', .9), (.75, .75, 2.95), .26, 1.7, 14, rot=(0, math.pi / 2, 0)); kit('mountain_B', (-2.2, 5, 0), 1.9)
    kit('tree_single_B', (2.5, 2.6, 0), 2.4)

# ---------- azioni: oggetti da vicino, sul tavolo ----------
def tavolo(col='#8a5a30', alto='#4a2a5a', basso='#c98a6a', incl=38, scala=5.2, z=.8):
    cielo(alto, basso, False); cubo(mat('#4a2c14', .9), (0, -1, -.2), (12, 9, .1))
    for i in range(9): cubo(mat((col, '#7c4e28', '#96653a')[i % 3], .75, grana=.16, scala=3), (-4.4 + i * 1.1, -1, -.1), (1.07, 9, .2), smusso=.02)
    luce(); inquadra(incl, scala, (0, 0, z))
@scena_('veggente')
def _():
    cielo('#1d1a4a', '#7a5ab0', False); terra('#4a3f7a'); colline(('#2f2a62', '#3c357a'), y=5.5); luce(); inquadra(16, 5.4, (0, 0, 2.05)); persona('mage', (0, .5, 0), 1.5, 0, 'Cheer', .15)
    cil(mat('#6a2f86', .9), (0, -1.0, .5), 1.05, 1.1, 24, r2=.95); cil(mat('#f2c14a', .3, .7), (0, -1.0, 1.1), .42, .18, 20, r2=.3); palla(mat('#a8dcff', .08, .1, emit='#6fc0ff', forza=1.1), (0, -1.05, 1.62), .52, sub=4); palla(mat('#ffffff', .2, emit='#ffffff', forza=2), (-.18, -1.5, 1.82), .07, sub=2)
    r = random.Random(3)
    for i in range(26): palla(mat('#fff3b8', .3, emit='#ffe98a', forza=3), (r.uniform(-2.7, 2.7), 6, r.uniform(1.9, 6.4)), r.uniform(.03, .07), sub=1)
@scena_('orafo')
def _():
    tavolo(alto='#5a3218', basso='#f0b860'); o = mat('#ffc63a', .2, .8)
    for x, y, n in ((-1.7, .6, 7), (-1.15, .9, 5), (-1.55, 0, 4), (-2.1, .1, 3), (1.9, 1.0, 6), (2.3, .5, 4)): monete(x, y, n, 1.25)
    cil(o, (.25, .3, .35), .72, .6, 32, r2=.82); cil(mat('#6a2020', .8), (.25, .3, .68), .74, .06, 32); [cil(o, (.25 + math.cos(a) * .8, .3 + math.sin(a) * .8, .95), .17, .75, 8, r2=.03) for a in [k * math.pi / 4 for k in range(8)]]; [palla(mat(('#e0283a', '#2f8fe0', '#3fbf5a')[k % 3], .08, .1), (.25 + math.cos(a) * .84, .3 + math.sin(a) * .84, 1.38), .1, sub=2) for k, a in enumerate([k * math.pi / 4 for k in range(8)])]
    [palla(mat(('#e0283a', '#2f8fe0', '#3fbf5a')[k % 3], .08, .1), (.25 + math.cos(a) * .76, .3 + math.sin(a) * .76, .32), .11, sub=2) for k, a in enumerate([k * math.pi / 4 + .39 for k in range(8)])]
    tubo([(-.9, -1.6, .12), (.75, -1.0, .2)], [.08, .07], mat('#6b4224', .8), 10); cubo(mat('#aeb8c6', .3, .8), (.95, -.92, .24), (.34, .75, .34), rot=(0, 0, .35), smusso=.05); toro(o, (1.9, -.8, .1), .3, .07); palla(mat('#e0283a', .08), (1.9, -1.13, .16), .13, sub=2); lingotto(-1.9, -1.1, 0, 1.2, .3)
@scena_('carovana')
def _():
    prato(seme=14, erba='#cdb468', cols=('#a89a52', '#c4b060'), alto='#f0a860', basso='#fdeecb', nubi=False); sentiero(((-4, -.9, 0), (-1, -.5, 0), (1, -1.4, 0), (4, -1.2, 0)), .8, '#e6cc94'); l = mat('#8a5a30', .9, grana=.2, scala=5)
    cubo(l, (.5, .1, .85), (3.0, 1.35, .35)); 
    for x in (-.55, 1.55):
        for y in (-.72, .92): toro(mat('#6b4224', .9), (x, y, .55), .48, .08, rot=(math.pi / 2, 0, 0)); [cubo(mat('#6b4224', .9), (x, y, .55), (.95, .06, .07), rot=(0, a, 0)) for a in (0, .785, 1.57, 2.356)]
    cil(mat('#fbf1da', .9, grana=.05, scala=3), (.5, .1, 1.2), .82, 2.7, 24, rot=(0, math.pi / 2, 0), sc=(1.25, 1, 1)); [toro(mat('#e0ceaa', .9), (-.85 + k * .54, .1, 1.2), .83, .035, rot=(0, math.pi / 2, 0), sc=(1.25, 1, 1)) for k in range(6)]
    tubo([(-1.0, -.2, .8), (-2.4, -.3, .95)], [.06, .05], l, 8); persona('barbarian', (-2.25, -.7, .05), .85, -1.1, 'Walking_A', .3, via=('Axe',)); bene('L', 1.2, -2.3, 0, .9); bene('N', 2.4, -2.1, 0, .8); bene('G', .1, -2.4, 0, .8); kit('trees_B_medium', (2.4, 3.3, 0), 1.2)
@scena_('trasloco')
def _():
    cielo('#3f9ad8', '#cfeefa', False); mare('#3a9ccc'); luce(); inquadra(40, 6.2, (0, 0, .4))
    for x, y, erba, che in ((-1.45, .75, '#5da047', 'L'), (1.45, -.55, '#e0aa35', 'G')):
        cil(mat('#f6ecd0', .8), (x, y, .3), 1.42, .4, 4, rot=(0, 0, math.pi / 4), smusso=.06); cubo(mat(erba, .9, grana=.14, scala=2), (x, y, .52), (1.75, 1.75, .12))
        if che == 'L': [kit('tree_single_A', (x - .55 + (k % 3) * .55, y - .45 + (k // 3) * .6, .6), 1.15) for k in range(9)]
        else: [covone(x - .45 + (k % 2) * .9, y - .4 + (k // 2) * .8, .58, .72, k) for k in range(4)]
    f = mat('#ffd84a', .35, .2, emit='#ffc21e', forza=.35)
    for s, a0 in ((1, .35), (-1, .35 + math.pi)):
        P = [(math.cos(a0 + k * .11) * 2.5, .1 + math.sin(a0 + k * .11) * 2.3, .9) for k in range(12)]; tubo(P, [.13] * 12, f, 10); d = Vector(P[-1]) - Vector(P[-2]); cil(f, Vector(P[-1]) + d.normalized() * .25, .34, .6, 12, r2=.01, rot=d.to_track_quat('Z', 'Y').to_euler())
@scena_('cartografo')
def _():
    tavolo(alto='#2f4a5a', basso='#d8b07a', incl=48, z=.2); c = mat('#f0dcae', .9, grana=.07, scala=1.5); cubo(c, (0, 0, .05), (4.0, 3.2, .06), rot=(0, 0, .08)); [cil(c, (s * 2.0, s * .16, .2), .2, 3.3, 16, rot=(math.pi / 2, 0, .08)) for s in (-1, 1)]
    m2 = mat('#7fb8c8', .9); palla(m2, (.2, .2, .07), 1.35, sc=(1.1, .9, .02), sub=3, rumore=.25); palla(mat('#a8c070', .9), (.1, .3, .085), 1.0, sc=(1.1, .85, .025), sub=3, rumore=.35, seme=3)
    for x, y in ((-.5, .5), (-.25, .75), (-.7, .85)): kit('tree_single_A', (x, y, .1), .55)
    kit('mountain_B', (.7, .75, .1), .38); kit('building_home_A_red', (.35, -.05, .1), .6)
    for k in range(7): cubo(mat('#c0302a', .7), (-1.3 + k * .24, -.95 + .1 * k + .12 * math.sin(k), .12), (.15, .055, .03), rot=(0, 0, .4))
    for a in (.785, -.785): cubo(mat('#c0302a', .7), (.75, -.2, .13), (.42, .09, .04), rot=(0, 0, a))
    cil(mat('#f2b52c', .25, .8), (1.5, -1.35, .18), .48, .2, 32); cil(mat('#fffaf0', .5), (1.5, -1.35, .29), .39, .03, 32); [cil(mat(k, .4), (1.5 + d * .13, -1.35 + d * .13, .33), .08, .32, 4, r2=0, rot=(0, math.pi / 2 * d, .785), smusso=0) for k, d in (('#d8302a', 1), ('#3a4a5a', -1))]
    tubo(curva((-1.7, -1.4, .15), (-1.4, -1.2, .8), (-1.2, -.9, 1.2), (-.7, -.6, 1.7), 10), [.02, .04, .09, .13, .15, .15, .14, .12, .09, .05, .01], mat('#ffffff', .9), 8); cil(mat('#2a2f3a', .3), (-1.95, -1.55, .2), .28, .4, 16, r2=.2)

# ---------- eventi ----------
@scena_('e_solstizio')
def _():
    prato(seme=3, erba='#4f7a4a', cols=('#3a5a78', '#3f6a5a'), alto='#2a2a66', basso='#ff9a5a', nubi=False); p = mat('#9aa0ac', .95, grana=.18, scala=3)
    cil(mat('#ffe08a', .3, emit='#ffd05a', forza=2.5), (0, 8, 3.6), 1.3, .1, 40, rot=(math.pi / 2, 0, 0))
    for a in (-1.9, 0, 1.9): cubo(p, (a - .55, 1.4, 1.0), (.42, .45, 2.0), smusso=.08); cubo(p, (a + .55, 1.4, 1.0), (.42, .45, 2.0), smusso=.08); cubo(p, (a, 1.4, 2.15), (1.75, .55, .4), smusso=.08)
    fiamma(0, -1.0, .1, 1.9, 2); [tronco((-.7 + .2 * k, -1.3, .12), (.6 - .3 * k, -.7, .2), .12) for k in range(4)]; persona('rogue', (-1.9, -1.3, .05), .7, .9, 'Cheer', .3); persona('mage', (1.9, -1.3, .05), .7, -.9, 'Cheer', .5)
@scena_('e_faida')
def _():
    prato(seme=4, erba='#a89a5a', cols=('#8a7a4a', '#a8925a'), alto='#c0503a', basso='#fbd9a0'); inquadra(20, 6, (0, 0, 1.6)); a = persona('knight', (-1.25, 0, 0), 1.3, 1.15, '1H_Melee_Attack_Chop', .3); b = persona('barbarian', (1.35, 0, 0), 1.3, -1.15, '1H_Melee_Attack_Chop', .3); spada(a('r') + Vector((0, -.1, 0)), (.75, -.2, 1), 1.35, 1.57)
    for k in range(8): q = k * math.pi / 4; tubo([(math.cos(q) * .15, -.9, 2.6 + math.sin(q) * .15), (math.cos(q) * .55, -.9, 2.6 + math.sin(q) * .55)], [.06, .01], mat('#ffe27a', .3, emit='#ffd23a', forza=3), 6)
@scena_('e_discordia')
def _():
    prato(seme=5, erba='#4a5a5a', cols=('#2f3a5a', '#3f4a6a'), alto='#1f2450', basso='#7a6aa0', nubi=False); inquadra(20, 6, (0, 0, 1.6)); kit('building_home_B_blue', (-1.9, 2.4, 0), 2.6, .4); m = persona('rogue_hooded', (.4, -.2, 0), 1.45, .35, 'Walking_A', .3, '#4a3f6a'); p = m('l')
    palla(mat('#c8a060', .95, grana=.1, scala=5), (1.25, .4, 2.0), .72, sc=(1, .9, 1.1), sub=3, rumore=.08)
    for k in range(3): cubo(mat('#f6ecd0', .8), (p.x + .1 + .28 * k, p.y - .3 - .03 * k, p.z + .35 - .05 * k), (.62, .04, .9), rot=(0, .25 * k - .2, 0)); cubo(mat('#8a2a34', .7), (p.x + .1 + .28 * k, p.y - .33 - .03 * k, p.z + .35 - .05 * k), (.48, .04, .74), rot=(0, .25 * k - .2, 0))
    cil(mat('#fff3c8', .3, emit='#fff0b0', forza=2.2), (2.0, 8, 5.6), .6, .1, 30, rot=(math.pi / 2, 0, 0))
@scena_('e_ingegno')
def _():
    tavolo(alto='#2f3f6a', basso='#e8b870', incl=34, z=1.0); 
    for k, c in enumerate(('#a8322c', '#2f6fa8', '#3f8a48')): cubo(mat(c, .7), (-1.6, .6, .2 + .4 * k), (1.7 - .1 * k, 1.2, .34), rot=(0, 0, .1 * k)); cubo(mat('#fbf1da', .9), (-1.58, .57, .2 + .4 * k), (1.72 - .1 * k, 1.12, .24), rot=(0, 0, .1 * k))
    for s in (-1, 1): cubo(mat('#fbf1da', .9), (s * .62 + .1, -1.2, .16), (1.2, 1.5, .1), rot=(0, -s * .14, 0)); [cubo(mat('#8a7a5a', .9), (s * .62 + .1, -1.75 + j * .24, .23), (.85, .06, .02), rot=(0, -s * .14, 0), smusso=0) for j in range(5)]
    o = mat('#f2b52c', .25, .8)
    def ruota(x, z, r, n, y=.5):
        toro(o, (x, y, z), r, r * .16, rot=(math.pi / 2, 0, 0)); palla(o, (x, y, z), r * .2, sub=2); [cubo(o, (x + math.cos(a) * r * 1.16, y, z + math.sin(a) * r * 1.16), (r * .3, .18, r * .26), rot=(0, -a, 0)) for a in [k * 2 * math.pi / n for k in range(n)]]; [cubo(o, (x, y, z), (r * 1.9, .1, r * .13), rot=(0, a, 0)) for a in (0, 1.05, 2.1)]
    ruota(1.0, 1.35, .85, 12); ruota(2.25, .85, .5, 8, .3); palla(mat('#fff0b0', .3, emit='#ffd66a', forza=3), (-1.6, .5, 1.75), .28, sub=3); cil(mat('#5a3a1e', .8), (-1.6, .5, 1.45), .2, .25, 12)
@scena_('e_regata')
def _():
    cielo(); mare(); colline(('#6ea84a',), y=9.5, h=.9); luce(); inquadra(27, 6.2, (0, 0, 1.1)); nave(-1.1, 2.0, .92, '#3f8fe0', 1, '#ffffff', -.25); nave(.8, -1.2, 1.0, '#e2493a', 1, '#f2c14a', -.25)
    for x in (-2.7, 2.7): palla(mat('#ff9a2a', .5), (x, -2.6, .1), .3, sub=3); cil(mat('#ffffff', .7), (x, -2.6, .6), .04, .8, 6); poligono(mat('#ffd23a', .7), [(0, 0), (.45, -.15), (0, -.3)], .02, (x, -2.6, 1.0), rot=(math.pi / 2, 0, 0), smusso=0)
@scena_('e_mercante')
def _():
    prato(seme=9, erba='#c8b468', cols=('#8fb850', '#b8b858')); inquadra(22, 5.8, (0, 0, 1.6)); persona('mage', (-1.0, .1, 0), 1.35, .25, 'Cheer', .2); bancarella(1.35, .4, 1.35, '#2f9a7a', 'f', -.1); bene('O', .5, -1.7, 0, .9); bene('L', 1.9, -1.8, 0, 1.0); bene('A', -1.6, -1.9, 0, .9)
@scena_('e_annata')
def _():
    prato(seme=2, erba='#e0b040', cols=('#d9b04a', '#e8c35a'), alto='#f5b04a', basso='#fff0c0', nubi=False)
    for i, (x, y, s) in enumerate(((-1.9, 1.6, 1.9), (0, 2.2, 2.2), (1.9, 1.6, 1.9), (-2.4, -.4, 1.4), (2.4, -.5, 1.4))): covone(x, y, 0, s, i + 1)
    cil(mat('#8a5a30', .9, grana=.15, scala=5), (0, -1.0, .42), .95, .8, 18, r2=1.15); [toro(mat('#5a3518', .9), (0, -1.0, z), r_, .05) for z, r_ in ((.2, 1.02), (.7, 1.14))]; r = random.Random(5)
    for k in range(22): a, d = r.uniform(0, 6.28), r.uniform(0, .85); palla(mat(('#e0402e', '#f0a024', '#8ac03a', '#a03a8a')[k % 4], .45), (math.cos(a) * d, -1 + math.sin(a) * d, .9 + .35 * (1 - d)), .21, sub=2)
    monete(-1.7, -2.2, 5, 1.2); monete(1.8, -2.2, 4, 1.2)

# ---------- segni, bandito, dorsi, dadi (fondo trasparente) ----------
def medaglia(col):
    cil(mat('#f2b52c', .25, .8), (0, 0, 0), 1.0, .26, 48, smusso=.07); toro(mat('#ffd76a', .2, .8), (0, 0, .13), .86, .07); cil(mat(col, .55), (0, 0, .1), .82, .1, 48, smusso=.01)
    [palla(mat('#ffe08a', .2, .8), (math.cos(a) * .94, math.sin(a) * .94, .13), .045, sub=2) for a in [k * math.pi / 8 for k in range(16)]]; luce(); inquadra(62, 2.35, (0, 0, 0))
@scena_('s_eroe', lato=224, fondo=False)
def _():
    medaglia('#b8322c'); spada((-.38, -.42, .27), (.72, .8, .04), .74); spada((.38, -.42, .34), (-.72, .8, .04), .74)
@scena_('s_comm', lato=224, fondo=False)
def _():
    medaglia('#2a6fb0'); b = mat('#fff3d0', .6); poligono(mat('#8a5228', .8), [(-.55, -.1), (.55, -.1), (.36, -.42), (-.36, -.42)], .14, (0, 0, .15), smusso=.03); poligono(b, [(-.02, -.04), (-.02, .62), (-.46, -.04)], .1, (0, 0, .15), smusso=.02); poligono(b, [(.05, -.04), (.05, .66), (.32, .45), (.46, .1), (.44, -.04)], .1, (0, 0, .15), smusso=.03)
@scena_('bandito', lato=260, fondo=False)
def _():
    m = persona('rogue_hooded', (0, 0, 0), 1.3, .3, 'Walking_A', .3, '#3a3550'); palla(mat('#c8a060', .95, grana=.1, scala=5), (.85, .45, 1.9), .62, sc=(1, .9, 1.1), sub=3, rumore=.08); cubo(mat('#15131c', .8), (.02, -.72, 2.12), (.95, .3, .2), rot=(0, 0, .3), smusso=.05); luce(); inquadra(16, 3.7, (.1, 0, 1.6))
def dorso(col, col2, che):
    cielo(col, col, False); cubo(mat(col, .8, grana=.08, scala=2), (0, 0, -.1), (8, 8, .2)); o = mat('#e8b84a', .3, .7)
    for s in (2.55,):
        for a, b, l, k in ((0, s, 2 * s, .12), (0, -s, 2 * s, .12), (s, 0, .12, 2 * s), (-s, 0, .12, 2 * s)): cubo(o, (a, b, .04), (l + (.12 if l > 1 else 0), k, .1), smusso=.03)
    [palla(o, (x, y, .08), .2, sub=3) for x in (-2.55, 2.55) for y in (-2.55, 2.55)]; cil(mat(col2, .7), (0, 0, .05), 1.75, .12, 48); toro(o, (0, 0, .1), 1.75, .09)
    for a in [k * math.pi / 4 + math.pi / 8 for k in range(8)]: poligono(o, [(0, -.12), (.42, 0), (0, .12)], .05, (math.cos(a) * 1.95, math.sin(a) * 1.95, .02), rot=(0, 0, a), smusso=.01)
    if che == 'casa': kit('building_home_B_red', (-.1, -.2, .1), 1.5, .2); kit('tree_single_B', (-1.0, .1, .1), 1.05); kit('tree_single_B', (1.0, .2, .1), 1.1)
    else:
        cil(mat('#ffd05a', .3, .4, emit='#ffb82a', forza=.4), (0, 0, .2), .72, .16, 36); [poligono(mat('#ffd05a', .3, .4, emit='#ffb82a', forza=.4), [(0, -.16), (.55, 0), (0, .16)], .1, (math.cos(a) * .86, math.sin(a) * .86, .12), rot=(0, 0, a), smusso=.02) for a in [k * math.pi / 6 for k in range(12)]]
    luce(); inquadra(66, 5.9, (0, 0, 0))
S['dorso'] = (lambda: dorso('#7a2430', '#f3e0b4', 'casa'), dict(lato=256)); S['dorso_ev'] = (lambda: dorso('#23486e', '#17304c', 'sole'), dict(lato=256))
PIP = {1: [(0, 0)], 2: [(-1, 1), (1, -1)], 3: [(-1, 1), (0, 0), (1, -1)], 4: [(-1, 1), (1, 1), (-1, -1), (1, -1)], 5: [(-1, 1), (1, 1), (-1, -1), (1, -1), (0, 0)], 6: [(-1, 1), (1, 1), (-1, 0), (1, 0), (-1, -1), (1, -1)]}
def faccia(col, dis):
    cubo(mat(col, .5, grana=.05, scala=2), (0, 0, -.5), (2, 2, 1), smusso=.2, seg=6); dis(); luce(); inquadra(89.9, 2.0, (0, 0, 0))
for _n in PIP: S['d_%d' % _n] = ((lambda n=_n: faccia('#fff3d6', lambda: [cil(mat('#8a1f1c', .5), (x * .48, y * .48, .0), .2 if n > 1 else .3, .02, 28, smusso=.006) for x, y in PIP[n]])), dict(lato=112, fondo=False))
def _ev(k):
    n = mat('#2a1a10', .6); o = mat('#ffcf4a', .3, .4); b = mat('#fff3d6', .6); Z = .01
    P = lambda m, p, sp=.05, l=(0, 0, 0): poligono(m, p, sp, (l[0], l[1], l[2] + Z), smusso=.012)
    if k == 0:   # maschera da bandito e sacco
        P(n, [(-.72, .3), (0, .2), (.72, .3), (.78, .0), (.45, -.28), (.12, -.1), (-.12, -.1), (-.45, -.28), (-.78, 0)]); [palla(b, (s * .36, .04, .06), .16, sc=(1.25, .75, .3), sub=3) for s in (-1, 1)]; [palla(n, (s * .33, .04, .11), .07, sc=(1, 1, .4), sub=2) for s in (-1, 1)]
    elif k == 1:   # bilancia del commercio
        cubo(o, (0, 0, .04), (.1, 1.15, .06)); cubo(o, (0, .5, .06), (1.3, .1, .06)); cubo(o, (0, -.6, .04), (.6, .12, .08))
        for s in (-1, 1): [cubo(b, (s * .55 + q * .13, .26, .03), (.03, .5, .03), rot=(0, 0, q * .5), smusso=0) for q in (-1, 1)]; P(o, [(s * .55 - .32, 0), (s * .55 + .32, 0), (s * .55 + .2, -.2), (s * .55 - .2, -.2)], .08)
    elif k == 2:   # festa: liuto e stelle
        palla(mat('#ffcf4a', .4), (-.22, -.28, .02), .42, sc=(1, 1, .2), sub=4); palla(mat('#ffcf4a', .4), (.05, 0, .02), .3, sc=(1, 1, .2), sub=4); cil(n, (-.12, -.18, .09), .13, .02, 20, smusso=0); cubo(b, (.42, .42, .05), (.95, .13, .07), rot=(0, 0, .785))
        for x, y in ((-.55, .5), (.6, -.45), (-.05, .72)): P(b, [(x + (.17 if i % 2 == 0 else .07) * math.sin(i * math.pi / 5), y + (.17 if i % 2 == 0 else .07) * math.cos(i * math.pi / 5)) for i in range(10)])
    elif k == 3:   # raccolto: spiga tripla
        for a in (-.42, 0, .42):
            d = Vector((math.sin(a), math.cos(a), 0)); cubo(o, (d.x * .3, d.y * .5 - .35, .03), (.06, 1.2, .05), rot=(0, 0, -a), smusso=0)
            for j in range(4):
                for s in (-1, 1): palla(o, (d.x * (.45 + j * .17) + s * .09 * math.cos(a), d.y * (.45 + j * .17) - .28, .05), .11, sc=(.6, 1.2, .5), sub=2, rot=(0, 0, -a - s * .5))
        cubo(mat('#c0392b', .6), (0, -.42, .08), (.42, .12, .06))
    else:   # evento: punto di domanda su una carta
        cubo(b, (0, 0, .02), (.95, 1.25, .06), smusso=.05); testo('?', mat('#23486e', .5), (0, 0, .06), 1.25, .03)
for _k, _c in enumerate(('#e0533a', '#2f7fc0', '#9a4fb8', '#5a9a3a', '#23486e')): S['ev_%d' % _k] = ((lambda k=_k, c=_c: faccia(c, lambda: _ev(k))), dict(lato=112, fondo=False))

if __name__ == '__main__':
    import time
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); prova = os.environ.get('PROVA')
    for n in sys.argv[2:] or list(S):
        t = time.time(); f, o = S[n]; pieno = o.get('fondo', True); lato = o.get('lato', 384)
        apri(int(lato * (.6 if prova else 1)), 10 if prova else 32, not pieno); f(); bpy.context.scene.view_settings.exposure = -.12
        scatta(os.path.join(out, n + '.webp'), 82 if pieno else 88); print('FATTO', n, round(time.time() - t, 1), flush=True)
