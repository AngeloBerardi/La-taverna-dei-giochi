# Gli undici eroi e i mostri in forma d'uomo. Ogni funzione restituisce (uomo, pose, scala, tipo di basetta): pose = [(animazione, istante) x fermo, attacco, colpito].
from corpo import *

SU = ('1H_Melee_Attack_Chop', .33)          # l'arma dritta in alto: è la posa ferma di chi ha un'arma a una mano
TAGLIO = [SU, ('1H_Melee_Attack_Slice_Diagonal', .45), ('Hit_B', .24)]
COLPO = [SU, ('1H_Melee_Attack_Chop', .66), ('Hit_B', .24)]
DUE = [('2H_Melee_Attack_Chop', .04), ('2H_Melee_Attack_Slice', .5), ('Hit_B', .24)]
CALA = [('2H_Melee_Attack_Chop', .34), ('2H_Melee_Attack_Chop', .66), ('Hit_B', .24)]
MIRA = [('1H_Ranged_Aiming', .4), ('1H_Ranged_Shoot', .35), ('Hit_B', .24)]
BALESTRA = [('2H_Ranged_Shoot', .3), ('2H_Ranged_Shoot', .55), ('Hit_B', .24)]
MAGIA = [('Spellcast_Raise', .5), ('Spellcast_Shoot', .36), ('Hit_B', .24)]
PUGNI = [('Unarmed_Melee_Attack_Kick', .1), ('Unarmed_Melee_Attack_Punch_A', .45), ('Hit_B', .24)]
GOFFO = [('Unarmed_Idle', .1), ('Artigli', 0), ('Hit_B', .24)]
DOPPIO = [('Idle', .1), ('Dualwield_Melee_Attack_Slice', .74), ('Hit_B', .24)]

# ---------------- eroi ----------------
def nessuna():
    u = Uomo('Rogue', (), {'*': {8: '#2f9a5c', 9: '#e0b040', 21: '#e9dcc0', 19: '#6a4a34'}, 'Head': {1: '#a5521f'}})
    u.kit('r', 'sword_1handed'); u.mano('l', scudo, '#2f6fb8', '#e8b33c', 'borchia', gr=.8); return u, TAGLIO, 1, 'eroe'
def paladino():
    u = Uomo('Knight', (), {'*': {3: '#eef2f8', 7: '#e8b33c', 6: '#c98f2c', 8: '#3f6fd8', 15: '#aab4c4'}, 'Body': {8: '#3f6fd8', 10: '#e8b33c', 9: '#ffffff'}})
    def ali_elmo():
        for s in (-1, 1): pelle([('t', [(s * .52, -.05, 1.9), (s * .74, .02, 2.2), (s * .72, .1, 2.62)], [.1, .13, .02]), ('t', [(s * .52, .05, 1.85), (s * .82, .14, 2.05), (s * .9, .2, 2.34)], [.1, .11, .02])], '#fff6da', .026, ruvido=.7)
    u.testa(ali_elmo); u.kit('r', 'sword_1handed'); u.mano('l', scudo, '#f6f2e6', '#e8b33c', 'croce', '#3f6fd8', .95); return u, TAGLIO, 1, 'eroe'
def barbaro():
    pel = '#dda06c'; u = Uomo('Barbarian', ('2H_Axe',), {'Arm': {6: pel, 9: pel, 23: '#7a4a2c'}, 'Body': {8: '#a8482c', 6: '#7a4a2c', 7: '#8a6a4a'}, 'Head': {1: '#d8742a'}, 'Leg': {19: '#a8482c'}, 'Hat': {7: '#9a7a58'}})
    u.testa(corna, '#f0e4c8', (.44, 0, 2.02), (.86, 0, 2.05), (.84, -.1, 2.55), .12); return u, DUE, 1.03, 'eroe'
def ranger():
    u = Uomo('Rogue_Hooded', (), {'*': {8: '#5b8f3a', 9: '#2f6b34', 21: '#8a6a44', 5: '#6a4a30', 19: '#6a5638'}})
    u.mano('r', arco, '#a8642c')
    def faretra():
        cil(mat('#7a4a2a', .8), (.2, .46, 1.12), .13, .66, 14, rot=(0, .35, 0), smusso=.02)
        for i in range(4): palla(mat(('#e0402c', '#fff2d8')[i % 2], .7), (.3 + (i % 2) * .1, .42 + i * .04, 1.55), .06, sc=(.5, .5, 1.6), sub=1)
    u.petto(faretra); return u, MIRA, 1, 'eroe'
def mago():
    u = Uomo('Mage', (), {'*': {8: '#2f62c8', 9: '#2f62c8', 10: '#1f3f8a', 5: '#ffd34d', 18: '#ffd34d', 16: '#ffd34d', 23: '#e8b33c', 19: '#28407a'}, 'Head': {1: '#e9ecf2'}})
    u.testa(barba, '#eef0f4', .7, .33); u.mano('r', bastone, '#7a4a28', '#6ad0ff'); return u, MAGIA, 1, 'eroe'
def monaco():
    pel = '#e6ae80'; u = Uomo('Mage', (), {'Head': {0: pel, 1: pel}, '*': {8: '#e8872a', 10: '#a8481c', 23: '#ffd9a0', 4: pel, 5: '#8a2f1c', 15: '#8a5a34', 18: '#8a2f1c', 16: '#ffd9a0', 3: '#ffd9a0'}}, via=('Hat', '_Head'))
    def capo():
        testa_viva(pel, .07); occhi('#2a1a12', .18, 1.72, -.45, .055, pupilla=False)
        for s in (-1, 1): palla(mat(pel, .6), (s * .5, .03, 1.7), .1, sc=(.5, .8, 1.1), sub=2); tubo([(s * .1, -.5, 1.87), (s * .2, -.5, 1.9), (s * .29, -.44, 1.86)], [.02, .025, .012], mat('#5a3a24', .8), 6)
        for k in range(3): palla(luce('#c8381c', .3), ((k - 1) * .09, -.46, 2.0), .03, sub=1)
        tubo([(-.1, -.49, 1.52), (0, -.51, 1.49), (.1, -.49, 1.52)], [.012, .02, .012], mat('#8a3a2a', .5), 6)
    u.testa(capo); u.petto(lambda: [palla(mat('#6a2f1c', .4), (math.cos(a) * .36, math.sin(a) * .3 - .04, 1.13 - max(0, -math.sin(a)) * .16), .06, sub=2) for a in [i * math.tau / 18 for i in range(18)]])
    u.osso('hips', raccogli(tunica, '#e8872a', '#a8481c')); return u, PUGNI, 1, 'eroe'
def chierico():
    u = Uomo('Mage', (), {'*': {8: '#fff4dc', 10: '#c8342c', 23: '#e8b33c', 5: '#c8342c', 18: '#c8342c', 16: '#e8b33c', 3: '#e8b33c', 19: '#e8dcc0'}, 'Head': {1: '#6a4426'}}, via=('Hat',))
    def mitra():
        pelle([('p', (0, .02, 2.12), (.47, .42, .16)), ('t', [(0, .02, 2.14), (0, .02, 2.5), (0, .02, 2.84)], [.42, .34, .03])], '#fff8e8', .028, ruvido=.6, grana=.04)
        toro(oro(), (0, .02, 2.08), .47, .05, sc=(1, .92, 1)); cubo(oro(), (0, -.38, 2.36), (.09, .07, .46), rot=(.2, 0, 0), smusso=.02); cubo(oro(), (0, -.38, 2.4), (.3, .07, .09), rot=(.2, 0, 0), smusso=.02)
    u.testa(mitra); u.mano('r', bastone, '#c98f2c', '#fff2b0', 'croce'); u.osso('hips', raccogli(tunica, '#fff4dc', '#c8342c')); return u, MAGIA, 1, 'eroe'
def assassino():
    u = Uomo('Rogue_Hooded', ('Knife', 'Knife_Offhand'), {'*': {8: '#3c3650', 9: '#28243c', 21: '#6a2434', 5: '#1c1826', 15: '#1c1826', 6: '#b0283c', 3: '#b0283c', 19: '#302a42'}, 'Knife': {}})
    def maschera(): pelle([('p', (0, -.2, 1.52), (.36, .3, .17))], '#b0283c', .026, ruvido=.85)
    u.testa(maschera); return u, DOPPIO, .97, 'eroe'
def corsaro():
    u = Uomo('Rogue', (), {'*': {8: '#c8342c', 9: '#7a1c1c', 21: '#fff2dc', 5: '#e8b33c', 19: '#28324a', 6: '#e8b33c'}, 'Head': {1: '#6a3c20', 0: '#e0a474'}})
    def capo():
        tricorno('#2a2430'); barba('#6a3c20', .3, .24); palla(mat('#fff2dc', .6), (0, -.46, 2.3), .1, sc=(1, .4, 1), sub=2)
        palla(mat('#161214', .5), (-.19, -.5, 1.7), .1, sc=(1, .35, 1), sub=2)
    u.testa(capo); u.mano('r', sciabola); return u, TAGLIO, 1, 'eroe'
def sherpa():
    u = Uomo('Barbarian', (), {'*': {7: '#f4e6c8', 8: '#f0782a', 6: '#f0782a', 9: '#f0782a', 23: '#3a5a8a', 10: '#3a5a8a', 19: '#3a5a8a', 15: '#5a3a26'}, 'Head': {0: '#d89868', 1: '#4a2c1a'}}, via=('Cape', 'Hat'))
    def cappello():
        pelle([('p', (0, .04, 1.98), (.55, .52, .4))], '#f0782a', .03, ruvido=.85); pelle([('p', (math.cos(a) * .5, math.sin(a) * .48 + .02, 1.98), (.16, .16, .14)) for a in [i * math.tau / 13 for i in range(13)]] + [('p', (-.5, .02, 1.62), (.14, .2, .34)), ('p', (.5, .02, 1.62), (.14, .2, .34))], '#fff2d8', .028, ruvido=.95, grana=.16)
        for s in (-1, 1): toro(mat('#3a3a44', .4), (s * .18, -.47, 2.1), .125, .035, rot=(1.35, 0, 0)); palla(mat('#7ad0ff', .08), (s * .18, -.47, 2.1), .11, sc=(1, .4, 1), sub=2)
    def zaino():
        pelle([('p', (0, .58, .98), (.44, .27, .44))], '#7a5a34', .03, ruvido=.85, grana=.16); cil(mat('#c8342c', .8), (0, .56, 1.5), .16, .96, 18, rot=(0, math.pi / 2, 0), smusso=.03); toro(mat('#e8d8b0', .8), (.36, .62, 1.0), .2, .05, rot=(0, math.pi / 2, 0))
    u.testa(cappello); u.petto(zaino); u.mano('r', piccozza); return u, COLPO, 1, 'eroe'
def esorcista():
    u = Uomo('Mage', ('Spellbook_open',), {'*': {8: '#2c2a38', 10: '#6a2fa0', 9: '#22202c', 5: '#c8a8ff', 18: '#fff8e8', 16: '#fff8e8', 23: '#fff8e8', 19: '#22202c', 3: '#c8a8ff'}, 'Spellbook': {17: '#7a2fb0', 13: '#e8b33c'}, 'Head': {1: '#b8b8c4'}}, via=('Hat',))
    def cappello():
        cil(mat('#22202c', .8, grana=.1), (0, .02, 2.0), .82, .06, 48, smusso=.02); cil(mat('#22202c', .8, grana=.1), (0, .02, 2.22), .44, .42, 40, r2=.39, smusso=.05); cil(mat('#8a4ad0', .6), (0, .02, 2.08), .45, .11, 40, smusso=.01)
        cubo(oro(), (0, -.43, 2.09), (.13, .05, .13), smusso=.02)
    u.testa(cappello); u.mano('r', croce_mano); u.osso('hips', raccogli(tunica, '#2c2a38', '#8a4ad0')); return u, MAGIA, 1, 'eroe'

# ---------------- mostri: aiuti ----------------
BR = lambda p, g=None: {6: p, 9: p, 23: g or p, 10: g or p, 3: p}      # braccia nude del barbaro
def nudo(pel, gonna, cintura='#4a3426', gambe=None, stivali=None):
    return {'Arm': BR(pel, cintura), 'Body': {8: pel, 6: pel, 7: gonna, 10: '#d8c49a', 15: gonna}, 'Leg': {19: gambe or pel, 15: stivali or cintura, 6: cintura, 10: cintura}}
def ossa(col='#efe6cf', panno='#4a4452'):
    return {'Arm': {8: col, 21: col, 5: col, 9: col}, 'Body': {8: '#2a2228', 9: panno, 5: panno, 15: panno, 6: '#6a4a30', 3: '#8a7a5a'}, 'Leg': {19: col, 15: col, 0: col}}

def folletto(pel, veste, occhio='#ffe23a', arma=None, ore=(.62, .18), extra=None, s=.84, nas=.15, denti=True, gonna=None):
    u = Uomo('Rogue', (), {'Arm': {8: pel, 21: pel, 5: pel, 9: veste}, 'Body': {8: veste, 9: gonna or veste, 5: '#4a3020', 15: '#4a3020'}, 'Leg': {19: pel, 15: '#4a3020', 0: pel}}, via=('_Head', 'Cape'))
    def capo():
        testa_viva(pel, 0, .03); orecchie_punta(pel, *ore); occhi(occhio, .21, 1.78, -.47, .115, truci=pel)
        pelle([('t', [(0, -.44, 1.7), (0, -.62, 1.62), (0, -.72, 1.56)], [.09, nas * .8, nas * .45])], pel, .022, ruvido=.6)
        if denti: bocca_denti(1.45, .44, .085, 6)
        if extra: extra()
    u.testa(capo); u.mano('r', arma) if arma else u.kit('r', 'dagger'); return u, COLPO, s, 'mostro'
def scheletro(panno='#5a4a6a', orbite='#ff5a2a', col='#efe6cf', s=1.0):
    u = Uomo('Rogue', (), ossa(col, panno), via=('_Head', 'Cape')); u.testa(teschio, col, orbite); u.petto(costole, col); return u, s
def incappucciato(cap, veste, dentro, arma, pose, sopra=None, buio=False, s=1.0, cape=None, celle=None):
    u = Uomo('Rogue', (), {'*': {8: veste, 9: cape or cap, 21: '#5a4634', 5: '#3a2c22', 19: '#4a4038', **(celle or {})}}, via=('_Head',))
    def capo(): dentro(); cappuccio(cap, buio)
    u.testa(capo); u.mano('r', arma); return u, pose, s, 'mostro'
def bruto(pel, gonna, capo, arma=None, pose=COLPO, s=1.12, cintura='#4a3426', pelo=None, gambe=None, via=('_Head', 'Cape', 'Hat'), **k):
    u = Uomo('Barbarian', (), nudo(pel, gonna, cintura, gambe), via=via); u.testa(capo)
    if arma: u.mano('r', arma)
    if pelo: u.petto(pelo_spalle, pelo)
    return u, pose, s, 'mostro'
def cavaliere(col, bordo, manto, visiera, arma, cimiero=None, corna_col=None, scu=None, pose=TAGLIO, s=1.08, punte=False):
    u = Uomo('Knight', (), {'*': {3: col, 7: bordo, 6: bordo, 8: manto, 15: col, 4: col, 10: bordo, 9: manto}}, via=('_Head', 'Helmet'))
    u.testa(elmo_chiuso, col, bordo, visiera, cimiero, corna_col); u.petto(spallacci, col, bordo, punte); u.mano('r', arma)
    if scu: u.mano('l', scudo, scu, bordo, 'teschio')
    return u, pose, s, 'mostro'
def veste_lunga(veste, manto, capo, arma, orlo='#e8b33c', mani='#c9b8a0', pose=MAGIA, s=1.04, via=('_Head', 'Hat')):
    u = Uomo('Mage', (), {'*': {8: veste, 10: manto, 5: orlo, 18: orlo, 16: orlo, 3: orlo, 23: orlo, 4: mani, 19: veste, 15: '#3a2c22'}}, via=via)
    u.testa(capo); u.osso('hips', raccogli(tunica, veste, orlo)); u.mano('r', arma); return u, pose, s, 'mostro'
def strega_capo(pel, cappello, fascia, capelli, occhio='#ffe23a', piega=.35):
    testa_viva(pel, 0, .02, .04); occhi(occhio, .19, 1.75, -.46, .095, truci='#2a1c1c'); pelle([('t', [(0, -.45, 1.68), (0, -.68, 1.58), (0, -.76, 1.44)], [.08, .1, .035])], pel, .022, ruvido=.6)
    palla(mat('#6a8a3a', .6), (.05, -.73, 1.6), .035, sub=1); tubo([(-.13, -.44, 1.44), (0, -.48, 1.4), (.14, -.44, 1.47)], [.012, .02, .012], mat('#4a1a1a', .6), 6)
    pelle([('t', [(s * .42, .06, 1.95), (s * .54, .04, 1.55), (s * .52, -.02, 1.1)], [.16, .15, .05]) for s in (-1, 1)] + [('p', (0, .22, 1.7), (.48, .36, .48))], capelli, .03, ruvido=.85, grana=.2)
    cil(mat(cappello, .85, grana=.1), (0, .03, 2.03), .84, .06, 48, smusso=.02)
    tubo([(0, .03, 2.0), (0, .05, 2.4), (piega * .3, .1, 2.75), (piega, .12, 2.92)], [.46, .28, .14, .015], mat(cappello, .85, grana=.1), 32); toro(mat(fascia, .6), (0, .03, 2.1), .445, .05)

# ---------------- le cripte ----------------
def goblin(): return folletto('#86c043', '#8a5228', arma=None)
def scheletri():
    u, s = scheletro('#7a2f3a'); u.kit('r', 'sword_1handed'); u.kit('l', 'shield_round', .9, {11: '#7a5a3a', 13: '#9a6a3a', 14: '#5a4a3a'}); return u, TAGLIO, 1, 'mostro'
def arcieri_morti(): return incappucciato('#4a6a3a', '#5a5a34', lambda: teschio('#dfe6c8', '#8aff4a'), lambda: arco('#5a4028', luminosa='#8aff4a'), MIRA, celle={21: '#e6e0c4', 5: '#e6e0c4', 19: '#e6e0c4'})
def orchi():
    def capo():
        testa_viva('#5f8a3c', .13, .06, .05, .03); orecchie_punta('#5f8a3c', .4, .1); occhi('#ffb52e', .2, 1.8, -.47, .085, truci='#3a5a24'); zanne(su=.27, r=.065, dx=.19)
        pelle([('t', [(0, -.2, 2.2), (0, .1, 2.42), (0, .38, 2.2)], [.09, .15, .1])], '#241a18', .026, ruvido=.9, grana=.2)
    return bruto('#5f8a3c', '#8a4a24', capo, clava, s=1.16, pelo='#5a4634')
def lupi_mannari(): return bruto('#7a5a44', '#3a5a8a', lambda: muso_lupo('#7a5a44', '#c9a884', '#ffd83a', True), None, GOFFO, 1.12, pelo='#6a4a38', gambe='#3a5a8a')
def stregoni():
    def capo():
        testa_viva('#cfc0a8', .09); occhi('#d84aff', .19, 1.75, -.46, .09, luminosi=1.0, truci='#4a3a5a'); barba('#8a8494', .75, .34); cil(mat('#5b2a96', .85, grana=.1), (0, .03, 2.03), .78, .06, 48, smusso=.02)
        tubo([(0, .03, 2.0), (0, .05, 2.4), (-.14, .1, 2.78), (-.42, .1, 2.9)], [.47, .3, .15, .015], mat('#5b2a96', .85, grana=.1), 32); toro(oro(), (0, .03, 2.1), .45, .05)
    return veste_lunga('#5b2a96', '#2c1650', capo, lambda: bastone('#3a2838', '#d84aff'))
def cavalieri_neri(): return cavaliere('#34343f', '#b02a30', '#8a1c24', '#ff3a24', lambda: spadone('#8f97a6', '#b02a30'), '#c8242c', scu='#24242c')

# ---------------- il porto ----------------
def pirati():
    pel = '#e0a070'; u = Uomo('Rogue', (), {'*': {8: '#fff2dc', 9: '#c8342c', 21: pel, 5: pel, 19: '#2f5a8a', 6: '#e8b33c', 15: '#3a2820'}, 'Head': {0: pel, 1: '#7a4a28'}}, via=('Cape',))
    def capo():
        pelle([('p', (0, .03, 2.0), (.55, .53, .3)), ('t', [(.4, .3, 1.98), (.62, .42, 1.8), (.66, .44, 1.52)], [.1, .11, .03])], '#c8342c', .028, ruvido=.85)
        for a in range(9): palla(mat('#fff2dc', .8), (math.cos(a * .5 + 2.7) * .52, math.sin(a * .5 + 2.7) * .5 + .03, 2.05 + .09 * (a % 2)), .04, sub=1)
        palla(mat('#161214', .5), (.19, -.5, 1.72), .11, sc=(1, .35, 1), sub=2); tubo([(.5, -.2, 1.86), (.2, -.52, 1.8), (-.3, -.46, 1.96)], [.015] * 3, mat('#161214', .5), 5); barba('#7a4a28', .24, .25)
    u.testa(capo); u.mano('r', sciabola); return u, TAGLIO, 1, 'mostro'
def annegati():
    pel = '#7fc0a8'
    def capo():
        testa_viva(pel, .06); occhi('#eaffd0', .2, 1.75, -.46, .11, luminosi=.7); bocca_denti(1.48, .36, .11, 4)
        pelle([('p', (0, .1, 1.98), (.52, .48, .3))] + [('t', [(math.cos(a) * .46, math.sin(a) * .44 + .06, 2.0), (math.cos(a) * .56, math.sin(a) * .52 + .06, 1.6), (math.cos(a) * .5, math.sin(a) * .46 + .06, 1.2 + .1 * (i % 3))], [.1, .09, .03]) for i, a in enumerate((-.75, -.2, .4, 1.1, 1.9, 2.7, 3.3, 3.9))], '#2f6a4a', .028, ruvido=.6, grana=.2)
        for i in range(5): cil(mat('#ff8a5a', .7), (.2 + .06 * math.cos(i * 1.3), -.36, 2.1 + .05 * math.sin(i * 1.3)), .1, .05, 5, r2=.01, rot=(.9, i * 1.256, 0), smusso=0)
    u = Uomo('Barbarian', (), {**nudo(pel, '#2f5a78', '#24404a', '#2f5a78')}, via=('_Head', 'Cape', 'Hat')); u.testa(capo)
    u.petto(lambda: [toro(mat('#5a6a6a', .5, .5), (.3 - .1 * i, -.3 - .03 * (i % 2), 1.12 - .1 * i), .06, .02, rot=(1.2, i * .8, 0)) for i in range(7)]); return u, GOFFO, 1, 'mostro'
def balestrieri():
    u = Uomo('Rogue', (), {'*': {8: '#3f5f9a', 9: '#28406a', 21: '#8a6a44', 5: '#5a4030', 19: '#3a3a44'}, 'Head': {1: '#8a5a2c'}})
    def elmetto(): palla(ferro('#9aa6b8'), (0, .03, 1.95), .56, sc=(1, .97, .62), sub=4); cil(ferro('#8a96a8'), (0, .03, 1.94), .78, .05, 48, smusso=.02); tubo([(0, -.52, 2.05), (0, -.2, 2.35), (0, .3, 2.33)], [.03, .04, .03], ferro('#c9d2dc'), 8)
    u.testa(elmetto); u.kit('r', 'crossbow_2handed', 1.05); return u, BALESTRA, 1, 'mostro'
def squali():
    blu, pancia = '#4f86ae', '#f2f7fa'
    def capo():
        def t(p, n): return pancia if p.z < 1.66 - max(0, -.2 - p.y) * .12 else blu
        pelle([('p', (0, .06, 1.72), (.5, .5, .46)), ('t', [(0, -.2, 1.84), (0, -.6, 1.84), (0, -.95, 1.8)], [.42, .3, .1]), ('p', (0, -.28, 1.42), (.34, .36, .13))], t, .028, ruvido=.4, grana=.06)
        palla(mat('#a01c2c', .6), (0, -.5, 1.56), 1, sc=(.32, .22, .1), sub=3)
        for i in range(9): a = math.pi * (1.08 + .105 * i); cil(mat('#ffffff', .35), (math.cos(a) * .31, -.38 + math.sin(a) * .34, 1.6), .05, .15, 5, r2=.004, rot=(math.pi, 0, 0), smusso=0)
        pelle([('t', [(0, .1, 2.05), (0, .24, 2.42), (0, .44, 2.7)], [.2, .14, .02])], blu, .026, ruvido=.4)
        for s in (-1, 1):
            palla(mat('#0c0c10', .08), (s * .36, -.42, 1.86), .075, sub=2); palla(luce('#ffffff', 1.4), (s * .38, -.49, 1.89), .018, sub=1)
            for k in range(3): tubo([(s * .5, .02 + k * .09, 1.78), (s * .52, .05 + k * .09, 1.62)], [.012, .012], mat('#2f5a78', .6), 5)
    u = Uomo('Barbarian', (), nudo(blu, '#c8743a', '#3a2c24'), via=('_Head', 'Cape', 'Hat')); u.testa(capo); u.petto(lambda: palla(mat(pancia, .5), (0, -.16, .98), .3, sc=(1, .75, 1.05), sub=3))
    u.mano('r', clava, '#6a5a4a'); return u, COLPO, 1.12, 'mostro'
def sirene():
    pel = '#f2c4a4'
    u = Uomo('Mage', (), {'Arm': {8: pel, 23: '#ffd34d', 4: pel}, 'Body': {8: pel, 15: '#22a89a', 5: '#ffd34d', 4: '#22a89a', 3: '#ffd34d', 18: '#ffd34d', 16: '#ffd34d'}, 'Head': {0: pel, 1: '#e0402c', 9: '#ffd34d'}}, via=('Hat', 'Cape', '_Leg'))
    def chioma():
        pelle([('p', (0, .1, 1.92), (.58, .54, .46)), ('t', [(-.5, .05, 1.8), (-.66, .08, 1.3), (-.5, .02, .8)], [.2, .19, .05]), ('t', [(.5, .05, 1.8), (.66, .08, 1.3), (.5, .02, .8)], [.2, .19, .05]), ('t', [(0, .4, 1.8), (0, .52, 1.2), (.1, .46, .7)], [.3, .24, .06])], '#e0402c', .03, ruvido=.6, grana=.16)
        o = palla(mat('#e0402c'), (0, -.52, 1.7), .1); bpy.data.objects.remove(o)
        for i in range(-2, 3): cil(oro(), (i * .15, -.38 + abs(i) * .05, 2.32 - abs(i) * .03), .05, .3 - abs(i) * .05, 6, r2=.01, smusso=0)
        palla(luce('#5affea', 1.2), (0, -.47, 2.2), .07, sub=2)
    u.testa(chioma); u.petto(lambda: [palla(mat('#a05ad0', .4), (s * .17, -.33, 1.02), .15, sc=(1, .6, 1), sub=2) for s in (-1, 1)])
    def coda():
        pelle([('t', [(0, 0, .72), (0, -.05, .42), (.1, -.2, .2), (.45, -.3, .16), (.82, -.1, .3), (.95, .1, .6)], [.33, .34, .29, .22, .14, .07])], '#22a89a', .028, ruvido=.35, grana=.2)
        for s in (-1, 1): pelle([('t', [(.95, .1, .56), (.95 + s * .2, .1, .86), (.95 + s * .36, .1, 1.0)], [.08, .12, .02])], '#5ae0c8', .024, ruvido=.35)
    u.osso('hips', raccogli(coda)); u.mano('r', tridente); return u, TAGLIO, 1.02, 'mostro'
def streghe():
    return veste_lunga('#1f7a6a', '#143c4a', lambda: strega_capo('#9ad0a0', '#1a3040', '#5affc8', '#3aa078'), lambda: bastone('#5a6a5a', '#5affc8', 'conchiglia'), '#5ad0b0', '#9ad0a0')
def capitani():
    pel = '#a8c8b0'; u = Uomo('Rogue', (), {'*': {8: '#28386a', 9: '#7a1c2c', 21: '#28386a', 5: '#e8b33c', 19: '#e8e0cc', 6: '#e8b33c', 15: '#241a18'}}, via=('_Head',))
    def capo():
        testa_viva(pel, .09); occhi('#ff4a2a', .19, 1.74, -.46, .085, pupilla=False, luminosi=2.2); tricorno('#28386a', z=2.04); palla(mat('#fff2dc', .6), (0, -.47, 2.32), .12, sc=(1, .4, 1), sub=2)
        for i in range(7): x = (i - 3) * .1; tubo([(x, -.38, 1.52), (x * 1.5 + .05 * (-1) ** i, -.52, 1.24), (x * 1.8 - .07 * (-1) ** i, -.44, .98)], [.085, .06, .02], mat('#4a9a8a', .45, grana=.15, scala=14), 10)
        pelle([('t', [(-.2, -.3, 2.36), (-.5, 0, 2.7), (-.7, .3, 2.6)], [.08, .13, .03])], '#e0402c', .026, ruvido=.9)
    u.testa(capo); u.petto(spallacci, '#e8b33c', '#fff2b0'); u.mano('r', sciabola, '#bfe8d8'); return u, TAGLIO, 1.08, 'mostro'

# ---------------- la vetta ----------------
def coboldi():
    def capo(): corna('#e8f4ff', (.2, 0, 2.05), (.34, .1, 2.3), (.3, .3, 2.52), .08); pelle([('p', (0, .06, 1.98), (.54, .5, .3)), ('p', (-.47, .06, 1.72), (.13, .2, .3)), ('p', (.47, .06, 1.72), (.13, .2, .3))], '#7a5a44', .03, ruvido=.95, grana=.2)
    return folletto('#6ab0e0', '#c89a5a', '#fff23a', piccozza, (.5, -.12), capo, .82, .11)
def yeti_testa(pel, faccia, s=1.0, corn=None, apri=False):
    pelle([('p', (0, .04, 1.78), (.58, .52, .55)), ('t', [(0, 0, 2.2), (0, .02, 2.42), (.06, .02, 2.62)], [.2, .13, .02]), ('p', (-.4, -.1, 1.5), (.24, .26, .26)), ('p', (.4, -.1, 1.5), (.24, .26, .26))], pel, .03, ruvido=.95, grana=.12)
    pelle([('p', (0, -.32, 1.76), (.36, .22, .3)), ('p', (0, -.4, 1.58), (.28, .2, .17))], faccia, .026, ruvido=.6)
    occhi('#ffe23a', .16, 1.84, -.52, .075, truci=faccia); bocca_denti(1.53, .36, .12 if apri else .07, 4, -.57)
    if corn: corna(corn, (.42, 0, 2.0), (.86, -.02, 2.06), (.74, -.26, 2.42), .12)
def yeti_piccoli(): return bruto('#d3e8f6', '#d3e8f6', lambda: yeti_testa('#d3e8f6', '#7a9ac8'), None, GOFFO, .9, '#7a9ac8', '#d3e8f6')
def arcieri_ghiaccio(): return incappucciato('#b4dcf4', '#3a7ac0', lambda: (testa_viva('#bfe0f4', .06), occhi('#2ad0ff', .19, 1.74, -.46, .09, luminosi=1.8, pupilla=False)), lambda: arco('#9ad8f4', luminosa='#5ae0ff'), MIRA, cape='#bfe0f4', celle={21: '#e6f4ff', 5: '#2f5a8a', 19: '#2f5a8a'})
def troll():
    pel = '#5a9a8e'
    def capo():
        testa_viva(pel, .22, .08, .06, .03); orecchie_punta(pel, .34, -.05); occhi('#ffe23a', .19, 1.86, -.47, .07, truci='#2f6a5e'); zanne(su=.3, r=.07, dx=.2)
        pelle([('t', [(i * .12, .02, 2.12), (i * .17, .04, 2.42), (i * .24, .1, 2.7 - abs(i) * .06)], [.12, .09, .015]) for i in range(-3, 4)], '#e0602a', .028, ruvido=.9, grana=.16)
    return bruto(pel, '#6a4a34', capo, lambda: clava('#8a6a48', s=1.15), DUE, 1.2)
def giganti():
    def capo():
        testa_viva('#8ec4ea', .11, .05, .04); occhi('#ffffff', .19, 1.77, -.47, .085, pupilla=False, luminosi=1.6, truci='#4a8ac0')
        pelle([('t', [(i * .11, -.34, 1.5), (i * .13, -.5, 1.2 - .06 * (3 - abs(i))), (i * .13, -.48, .95 - .1 * (3 - abs(i)))], [.11, .08, .01]) for i in range(-3, 4)], '#f4fbff', .026, ruvido=.25, grana=.04)
        for i in range(9): a = i * math.tau / 9; cil(mat('#bfeaff', .1, emit='#5ab8ff', forza=.35), (math.cos(a) * .42, math.sin(a) * .4, 2.22), .1, .42 + .16 * (i % 2), 5, r2=.01, rot=(-math.sin(a) * .25, math.cos(a) * .25, 0), smusso=0)
    u = Uomo('Barbarian', (), nudo('#8ec4ea', '#34588a', '#e8f4ff'), via=('_Head', 'Cape', 'Hat')); u.testa(capo); u.petto(pelo_spalle, '#f4fbff', .46); u.mano('r', ascia_guerra, '#bfeaff', '#34588a', '#5ae0ff'); return u, DUE, 1.24, 'mostro'
def sciamani():
    def capo():
        testa_viva('#a8846a', .1); occhi('#5ae0ff', .19, 1.73, -.46, .085, luminosi=1.2, truci='#3a2a22'); pelle([('p', (0, .08, 2.0), (.55, .52, .34)), ('t', [(0, -.2, 2.14), (0, -.55, 2.08), (0, -.72, 2.0)], [.26, .18, .1]), ('p', (-.48, .1, 1.62), (.14, .22, .36)), ('p', (.48, .1, 1.62), (.14, .22, .36))], '#7a5a40', .03, ruvido=.95, grana=.2)
        for s in (-1, 1): q = curva((s * .28, .05, 2.24), (s * .5, .1, 2.6), (s * .74, .1, 2.6), (s * .8, .05, 2.98), 8); tubo(q, [.06 - .005 * i for i in range(9)], mat('#e8d8b4', .6), 8); tubo([(s * .56, .1, 2.56), (s * .42, .05, 2.86)], [.045, .01], mat('#e8d8b4', .6), 8); palla(luce('#5ae0ff', 1), (s * .17, -.58, 2.17), .045, sub=2)
        for s in (-1, 1): cubo(mat('#ffffff', .6), (s * .25, -.42, 1.56), (.17, .05, .05), rot=(0, 0, s * .5), smusso=.01)
    return veste_lunga('#8a5a3a', '#4a7a9a', capo, lambda: bastone('#6a4a34', '#5ae0ff', 'cristallo'), '#e8d8b4', '#a8846a')
def yeti(): return bruto('#f4f8fc', '#f4f8fc', lambda: yeti_testa('#f4f8fc', '#5a6a8a', corn='#4a4454', apri=True), None, GOFFO, 1.24, '#5a6a8a', '#ffffff')

# ---------------- la soglia ----------------
def imp():
    def capo(): corna('#ffe2b0', (.26, -.1, 2.08), (.42, -.1, 2.26), (.34, -.2, 2.5), .085)
    r = folletto('#f0502c', '#6a1420', '#fff23a', lambda: tridente('#3a3038', '#6a4a3a'), (.44, .3), capo, .78, .08, gonna='#6a1420')
    r[0].petto(ali, '#a8242c', '#6a1420', .75, 1.1, .5); return r
def diavoletti():
    def capo(): corna('#2a2228', (.1, -.3, 2.1), (.12, -.46, 2.36), (.1, -.36, 2.62), .09); barba('#2a2228', .36, .14)
    return folletto('#f2a03a', '#4a2a6a', '#e8302c', lambda: ascia_guerra('#5a5a68', '#3a2a24'), (.34, .34), capo, .86, .1)
def dannati():
    pel = '#d8c0a4'
    def capo():
        testa_viva(pel, 0); occhi('#ff8a2a', .19, 1.76, -.46, .1, pupilla=False, luminosi=2.4); palla(mat('#2a1210', .8), (0, -.45, 1.48), 1, sc=(.13, .08, .17), sub=3)
        toro(mat('#5a5a62', .5, .5), (0, 0, 1.94), .5, .05, sc=(1, .96, 1)); [cil(ferro('#6a6a72'), (math.cos(a) * .5, math.sin(a) * .48, 2.02), .05, .24, 6, r2=.004, rot=(-math.sin(a) * .7, math.cos(a) * .7, 0), smusso=0) for a in [i * math.tau / 8 for i in range(8)]]
    u = Uomo('Barbarian', (), nudo(pel, '#8a2a24', '#3a2a28', '#8a2a24'), via=('_Head', 'Cape', 'Hat')); u.testa(capo)
    for l in 'rl': u.mano(l, lambda: [toro(mat('#6a6a72', .45, .6), (0, 0, -.1 - i * .13), .08, .025, rot=(math.pi / 2, 0, (i % 2) * 1.57)) for i in range(6)])
    return u, GOFFO, 1, 'mostro'
def arcieri_inferno(): return incappucciato('#8a1c24', '#3a2028', lambda: (testa_viva('#e88a5a', .05), occhi('#ffe23a', .19, 1.74, -.46, .09, luminosi=1.6, pupilla=False)), lambda: arco('#3a2028', '#ff9a4a', luminosa='#ff6a1a'), MIRA, cape='#5a1018', celle={21: '#8a1c24', 5: '#241418', 19: '#241418'})
def demone_testa(pel, occhio='#ffe23a', corn='#2a2024', grandi=1.0):
    testa_viva(pel, .08, .06, .05); occhi(occhio, .2, 1.78, -.47, .09, luminosi=1.0, truci='#4a0c10'); bocca_denti(1.48, .46, .1, 6); corna(corn, (.38, -.05, 2.02), (.5 + .42 * grandi, -.05, 2.1), (.5 + .3 * grandi, -.2, 2.2 + .55 * grandi), .13 * grandi ** .5); zanne(z=1.44, su=.2)
def demoni():
    r = bruto('#c8302c', '#2a1a1c', lambda: demone_testa('#c8302c'), lambda: ascia_guerra('#6a6a78', '#2a1a1c', '#ff6a1a'), CALA, 1.12); r[0].petto(ali, '#7a1820', '#3a1014', .85); return r
def succubi():
    pel = '#f0a0b8'
    u = Uomo('Mage', (), {'Arm': {8: pel, 23: '#3a1a4a', 4: '#3a1a4a'}, 'Body': {8: '#8a1f6a', 15: '#3a1a4a', 5: '#e8b33c', 4: '#3a1a4a', 3: '#e8b33c', 18: '#e8b33c', 16: '#e8b33c'}, 'Head': {0: pel, 1: '#2a1a3a', 9: '#e8b33c'}, 'Leg': {19: '#8a1f6a', 15: '#3a1a4a'}}, via=('Hat', 'Cape'))
    def capo():
        pelle([('p', (0, .12, 1.94), (.57, .5, .42)), ('t', [(-.48, .1, 1.8), (-.62, .14, 1.3), (-.7, .1, .9)], [.19, .16, .03]), ('t', [(.48, .1, 1.8), (.62, .14, 1.3), (.7, .1, .9)], [.19, .16, .03])], '#2a1a3a', .03, ruvido=.5, grana=.12); corna('#e8302c', (.3, -.1, 2.24), (.56, -.1, 2.36), (.36, -.16, 2.74), .1)
    u.testa(capo); u.petto(ali, '#d8408a', '#6a1a5a', .8, 1.1, .6); u.osso('hips', raccogli(lambda: (tubo(curva((0, .3, .6), (.2, .8, .3), (.8, .8, .3), (.95, .4, .75), 12), [.05] * 12 + [.035], mat(pel, .5), 10), poligono(mat('#8a1f6a', .5), [(-.12, 0), (0, .06), (.12, 0), (0, .24)], .04, loc=(.95, .4, .74), rot=(math.pi / 2, 0, 0)))))
    u.kit('r', 'dagger'); return u, TAGLIO, 1, 'mostro'
def negromanti(): return veste_lunga('#2c2a30', '#3f7a3a', lambda: (teschio('#e6e6c8', '#6aff4a'), cappuccio('#2f6a34', False)), lambda: bastone('#3a3028', '#6aff4a', 'teschio'), '#6ad04a', '#e6e6c8', via=('_Head', 'Hat'))
def cavalieri_baratro(): return cavaliere('#5a2024', '#ff8a2a', '#e8541c', '#ffe23a', lambda: spadone('#ffb04a', '#5a2024', '#ff5a1a'), None, '#2a1a1c', scu='#8a2a1c', punte=True)
def arcidemoni():
    r = bruto('#7a1c3a', '#e8b33c', lambda: (demone_testa('#7a1c3a', '#ffd83a', '#e8b33c', 1.35), corona(2.14, .4, 7, .22, '#ff6a1a')), lambda: spadone('#ffb04a', '#e8b33c', '#ff5a1a', 1.5), CALA, 1.07, cintura='#2a1018'); r[0].petto(ali, '#3a1030', '#e8b33c', 1.0); return r

# ---------------- i signori del fondo ----------------
def comandanti(): return cavaliere('#a8792c', '#fff0b8', '#5a2a8a', '#c86aff', lambda: ascia_guerra('#c9d2dc', '#3a2a4a', '#c86aff'), '#7a3ac8', scu='#5a2a8a', s=1.08)
def scettrarca():
    u = Uomo('Mage', (), {'*': {8: '#6a2a9a', 10: '#a81c34', 5: '#e8b33c', 18: '#e8b33c', 16: '#e8b33c', 3: '#e8b33c', 23: '#e8b33c', 4: '#efe6cf', 19: '#3a1a5a', 15: '#3a1a5a'}}, via=('_Head', 'Hat'))
    u.testa(lambda: (teschio('#f4ecd4', '#ff2a5a'), corona(2.1, .47, 9, .4))); u.petto(pelo_spalle, '#fff4e0', .44); u.petto(spallacci, '#e8b33c', '#fff0b8', True)
    u.osso('hips', raccogli(tunica, '#6a2a9a', '#e8b33c', .64)); u.mano('r', scettro); return u, MAGIA, 1.2, 'boss'
def guardiano():
    r = bruto('#3a2428', '#e8541c', lambda: (demone_testa('#3a2428', '#ffd83a', '#ff8a2a', 1.45), toro(luce('#ff6a1a', 1.6), (0, -.02, 2.06), .48, .04)), lambda: spadone('#ffc05a', '#2a1418', '#ff4a10', 1.6), CALA, 1.1, cintura='#ff8a2a'); r[0].petto(ali, '#e8541c', '#2a1418', 1.05); r[0].petto(spallacci, '#5a1c18', '#ff8a2a', True); return r[:3] + ('boss',)
