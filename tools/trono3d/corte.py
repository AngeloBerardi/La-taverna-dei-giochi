# La corte di Dietro il Trono in Blender: nove caricature (testa grande, un oggetto che dice il potere), il dorso delle
# carte e la sala del trono. Uso: corte.py CARTELLA [c-|p-]nome ... | dorso | sala (senza nomi: tutto).
import os, sys, math, random, bpy, bmesh
QUI = os.path.dirname(os.path.abspath(__file__))
for d in ('forgia3d', 'accordi3d'): sys.path.insert(0, os.path.join(QUI, '..', d))
from mathutils import Vector, noise
from PIL import Image
from base import *
from base import _nuovo
from natura import tubo, curva
from animali import pelle
import terreno as T

V = Vector
ORO, ACCIAIO = '#e8b33c', '#b9c2cf'
oro = lambda: mat(ORO, .28, .85)
ferro = lambda: mat(ACCIAIO, .3, .8)
luce = lambda col, f=1.6: mat(col, .25, emit=col, forza=f)
H = V((0, 0, 1.3))   # centro della testa; i personaggi guardano verso -y

# ---------------- pezzi del corpo ----------------
def raggio(z, largo):
    """il profilo a campana della veste, da terra alle spalle"""
    return .25 + (largo - .25) * max(0, 1 - z / .94) ** .8

def veste(col, orlo=None, largo=.5, davanti=None):
    """una campana di stoffa; davanti = (colore, mezza larghezza) dipinge la pettorina che scende fino all'orlo"""
    nz, na = 40, 96; bm = bmesh.new(); anelli = []
    for j in range(nz + 1):
        z = .94 * j / nz; r = raggio(z, largo)
        anelli.append([bm.verts.new((math.cos(math.tau * i / na) * r * (1 + .022 * math.sin(math.tau * i / na * 14) * (1 - j / nz)),
                                     math.sin(math.tau * i / na) * r * (1 + .022 * math.sin(math.tau * i / na * 14) * (1 - j / nz)), z)) for i in range(na)])
    for j in range(nz):
        for i in range(na): bm.faces.new((anelli[j][i], anelli[j][(i + 1) % na], anelli[j + 1][(i + 1) % na], anelli[j + 1][i]))
    bm.faces.new(anelli[-1]); o = _nuovo('veste', bm, mat(col, .75, grana=.07, scala=11), liscio=True)
    extra = []
    if orlo: o.data.materials.append(mat(orlo, .6)); extra.append(len(o.data.materials) - 1)
    if davanti: o.data.materials.append(mat(davanti[0], .65, grana=.08, scala=14)); extra.append(len(o.data.materials) - 1)
    for f in o.data.polygons:
        c = f.center
        if davanti and c.y < 0 and abs(c.x) < davanti[1] * (.55 + .45 * (1 - c.z / .94)): f.material_index = extra[-1]
        if orlo and c.z < .085: f.material_index = extra[0]
    if orlo: toro(mat(orlo, .6), (0, 0, .03), largo - .004, .035)
    pelle([('p', (0, 0, .84), (.37, .25, .17))], col, .022, ruvido=.75)

def bottoni(col, largo, zz, r=.035, x=0.0):
    for z in zz: gemma(V((x, -math.sqrt(max(.01, raggio(z, largo) ** 2 - x * x)) - .012, z)), col, r)

def braccio(lato, mano, col, pelle_col, gomito=None):
    spalla = V((lato * .3, 0, .86)); m = V(mano)
    g = V(gomito) if gomito else (spalla + m) / 2 + V((lato * .17, .04, -.1))
    tubo([tuple(spalla), tuple(g), tuple(m)], [.11, .095, .075], mat(col, .75, grana=.06, scala=11), 16)
    palla(mat(col, .7), g, .095, sub=3)
    d = (m - g).normalized()
    toro(mat('#f6ecd6', .6), m - d * .045, .072, .022, rot=d.to_track_quat('Z', 'Y').to_euler())
    mp = m + d * .04
    palla(mat(pelle_col, .6), mp, .082, sub=3)
    palla(mat(pelle_col, .6), mp + V((-lato * .05, -.05, .03)), .033, sub=2)
    return mp

def testa(pelle_col, naso=.075, naso_col=None, guance='#f08a7a'):
    palla(mat(pelle_col, .62), H, .4, sc=(1, .9, .96), sub=5)
    palla(mat(naso_col or pelle_col, .5), H + V((0, -.37, -.07)), naso, sc=(.95, 1.15, .95), sub=3)
    for s in (-1, 1):
        palla(mat(pelle_col, .62), H + V((s * .39, .03, -.03)), .085, sc=(.55, .7, 1), sub=3)
        if guance: palla(mat(guance, .75), H + V((s * .23, -.3, -.11)), .065, sc=(1.1, .35, .7), sub=3)
    cil(mat(pelle_col, .65), (0, .01, .97), .13, .16, 20, liscio=True)

def occhi(iride='#3a2418', aperti=1.0, chiusi=False, dx=.145, dz=.04):
    for s in (-1, 1):
        c = H + V((s * dx, -.335, dz))
        if chiusi:
            tubo([tuple(c + V((-.07, -.015, .015))), tuple(c + V((0, -.035, -.03))), tuple(c + V((.07, -.015, .015)))], [.008, .016, .008], mat('#2a1810', .5), 8)
            continue
        palla(mat('#fffaf2', .25), c, .085, sc=(1, .6, aperti), sub=3)
        palla(mat(iride, .2), c + V((-s * .008, -.042, -.004)), .05, sc=(1, .5, min(1, aperti + .15)), sub=3)
        palla(mat('#0b0806', .08), c + V((-s * .008, -.064, -.004)), .03, sc=(1, .45, min(1, aperti + .2)), sub=3)
        palla(luce('#ffffff', 1.4), c + V((.012, -.083, .018 * aperti)), .012, sub=1)

def ciglia(col='#2a1810', dx=.145, dz=.04):
    for s in (-1, 1):
        c = H + V((s * dx, -.375, dz + .07))
        tubo([tuple(c + V((-s * .06, -.01, -.005))), tuple(c + V((0, -.028, .022))), tuple(c + V((s * .075, 0, 0))), tuple(c + V((s * .11, .015, .035)))], [.008, .015, .012, .002], mat(col, .5), 8)

def sopracciglia(col, piega=0.0, spess=.026, alza=.15):
    """piega > 0: corrucciate (l'interno scende); < 0: stupite"""
    for s in (-1, 1):
        a = H + V((s * .07, -.375, alza - piega * .6)); b = H + V((s * .165, -.385, alza + .03)); c = H + V((s * .25, -.335, alza + piega * .45))
        tubo([tuple(a), tuple(b), tuple(c)], [spess * .85, spess, spess * .35], mat(col, .7), 10)

def bocca(tipo, z=-.19, col='#7a2a22'):
    c = H + V((0, -.355, z))
    if tipo == 'sorriso':
        tubo([tuple(c + V((-.1, .02, .035))), tuple(c + V((0, -.02, -.012))), tuple(c + V((.1, .02, .035)))], [.01, .02, .01], mat(col, .4), 8)
    elif tipo == 'seria':
        tubo([tuple(c + V((-.085, .015, -.022))), tuple(c + V((0, -.012, .006))), tuple(c + V((.085, .015, -.022)))], [.009, .017, .009], mat(col, .4), 8)
    elif tipo == 'risata':
        palla(mat('#4a1210', .5), c + V((0, .012, 0)), .11, sc=(1.25, .45, .72), sub=3)
        cubo(mat('#fffaf0', .3), c + V((0, -.032, .046)), (.17, .03, .042), smusso=.012)
        palla(mat('#e8636a', .5), c + V((0, -.022, -.045)), .05, sc=(1.3, .5, .6), sub=2)
    elif tipo == 'canto':
        palla(mat('#4a1210', .5), c + V((0, .008, -.01)), .075, sc=(1, .5, 1.15), sub=3)
        palla(mat('#e8636a', .5), c + V((0, -.02, -.055)), .038, sc=(1.3, .5, .6), sub=2)
    elif tipo == 'labbra':
        for s in (-1, 1): palla(mat('#c8303c', .28), c + V((s * .03, -.012, .006)), .038, sc=(1.25, .7, .65), sub=3)
        palla(mat('#c8303c', .28), c + V((0, -.012, -.022)), .045, sc=(1.35, .65, .65), sub=3)

def ciocche(parti, col, voxel=.026, ruvido=.85):
    return pelle(parti, col, voxel, ruvido=ruvido, grana=.16, liscio=2)

def baffoni(col, z=-.14, lun=1.0, su=.0):
    for s in (-1, 1):
        ciocche([('t', [(0, -.385, H.z + z), (s * .12 * lun, -.4, H.z + z - .035), (s * .24 * lun, -.33, H.z + z - .05 + su), (s * .31 * lun, -.29, H.z + z - .02 + su * 2.4)], [.05, .058, .032, .008])], col, .015)

def gemma(p, col, r=.04):
    palla(mat(col, .08, .35, emit=col, forza=.18), p, r, sc=(1, .6, 1.2), sub=1, liscio=False)

def corona(z, r, punte, h, col_gemme=('#d8303c', '#2f7fd8', '#35a853')):
    toro(oro(), (0, .02, z), r, .045)
    cil(oro(), (0, .02, z + .055), r, .1, 40, smusso=.01, liscio=True)
    for i in range(punte):
        a = math.tau * i / punte - math.pi / 2; p = V((math.cos(a) * r * .93, .02 + math.sin(a) * r * .93, z + .09))
        cil(oro(), p + V((0, 0, h * .5)), .07, h, 12, r2=.008, smusso=0)
        palla(oro(), p + V((0, 0, h + .015)), .028, sub=2)
        if i % max(1, punte // 6) == 0: gemma(V((math.cos(a) * (r + .03), .02 + math.sin(a) * (r + .03), z + .045)), col_gemme[i % len(col_gemme)], .038)

# ---------------- i nove ----------------
def king():
    pel = '#f2bc94'
    veste('#a3222e', '#f6ecd6', .54, ('#f6ecd6', .09))
    pelle([('p', (0, .2, .55), (.56, .16, .56))], '#7a1420', .025, ruvido=.85)
    for i, z in enumerate((.18, .36, .54, .7)):
        for s in (-1, 1): palla(mat('#221a18', .9), (s * .035 * (1 + i % 2), -raggio(z, .54) - .006, z), .018, sc=(1, .7, 1.7), sub=1)
    pelle([('p', (0, .01, .9), (.43, .3, .12))], '#f6ecd6', .022, ruvido=.95)
    for i in range(9):
        a = math.pi * (1.06 + .11 * i); palla(mat('#221a18', .9), (math.cos(a) * .4, math.sin(a) * .29 - .005, .9), .022, sc=(1, 1, 1.7), sub=1)
    m = braccio(1, (.56, -.24, .82), '#a3222e', pel)
    cil(oro(), m + V((.02, -.03, .18)), .032, .86, 12, smusso=0)
    for dz, r in ((.63, .095), (-.24, .045)): palla(oro(), m + V((.02, -.03, dz)), r, sub=3)
    gemma(m + V((.02, -.13, .63)), '#d8303c', .055)
    toro(oro(), m + V((.02, -.03, .52)), .055, .018)
    braccio(-1, (-.3, -.38, .66), '#a3222e', pel)
    testa(pel, .105, '#e89a80')
    occhi('#2f5f9a', .72); sopracciglia('#e8e2d8', .03, .042, .16)
    ciocche([('p', (0, -.2, H.z - .34), (.25, .17, .22)), ('p', (-.2, -.16, H.z - .24), (.15, .14, .16)), ('p', (.2, -.16, H.z - .24), (.15, .14, .16)),
             ('t', [(0, -.25, H.z - .42), (0, -.33, H.z - .68)], [.16, .04]), ('t', [(-.3, -.06, H.z - .02), (-.3, -.1, H.z - .25)], [.07, .11]),
             ('t', [(.3, -.06, H.z - .02), (.3, -.1, H.z - .25)], [.07, .11]), ('p', (0, .2, H.z - .06), (.4, .26, .3))], '#ece7de')
    baffoni('#f4f0e8', -.15, 1.05, .0); bocca('sorriso', -.22)
    corona(H.z + .31, .28, 7, .2)

def queen():
    pel = '#f8c8a8'
    veste('#8e2a6b', ORO, .56, ('#f4cbe4', .13))
    bottoni('#35a853', .56, (.3, .5, .7), .042)
    for i in range(15):
        a = math.pi * (-.08 + 1.16 * i / 14); p = V((math.cos(a) * .47, .14 + math.sin(a) * .1, 1.04 + math.sin(a) * .3))
        palla(mat('#efd9e6', .8), p, .095, sc=(1, .4, 1), sub=3)
    for i in range(13):
        a = math.pi * (1.08 + .07 * i); palla(mat('#fff8f0', .15, .1), (math.cos(a) * .24, math.sin(a) * .24, .93 - math.sin(a - math.pi) * .09), .026, sub=2)
    braccio(-1, (-.36, -.34, .62), '#8e2a6b', pel)
    m = braccio(1, (.42, -.36, .84), '#8e2a6b', pel)
    tubo([tuple(m + V((0, -.02, -.12))), tuple(m + V((.02, -.05, .12))), tuple(m + V((.0, -.06, .26)))], [.016, .015, .014], mat('#3a7a2c', .7), 8)
    cima = m + V((0, -.06, .3))
    for i, (r, dz) in enumerate(((.085, 0), (.06, .025), (.032, .048))):
        toro(mat('#c8202c' if i % 2 == 0 else '#e0404a', .5), cima + V((0, 0, dz)), r, r * .42, rot=(.5, 0, i))
    palla(mat('#a81420', .5), cima + V((0, 0, .03)), .04, sub=2)
    palla(mat('#4a9a34', .7), m + V((.07, -.05, .08)), .07, sc=(1, .3, .5), sub=2)
    testa(pel, .055)
    occhi('#3a7a4a', .9); ciglia(); sopracciglia('#7a3a1c', -.02, .017, .17); bocca('labbra', -.2)
    ciocche([('p', (0, .14, H.z + .05), (.46, .33, .42)), ('p', (-.33, .02, H.z - .12), (.14, .15, .27)), ('p', (.33, .02, H.z - .12), (.14, .15, .27)),
             ('t', [(-.3, -.13, H.z + .24), (0, -.24, H.z + .36), (.22, -.25, H.z + .26), (.36, -.14, H.z + .1)], [.07, .1, .09, .05]),
             ('p', (0, .26, H.z + .42), (.23, .2, .2))], '#9a4520', .024, .6)
    corona(H.z + .37, .19, 5, .2, ('#c060d8', '#2f7fd8', '#d8303c'))
    for s in (-1, 1): palla(mat('#fff8f0', .1, .2), H + V((s * .42, -.03, -.19)), .042, sub=2)

def general():
    pel = '#d89a70'
    veste('#8a2222', ORO, .46)
    palla(mat('#9aa6b8', .2, .95), (0, -.04, .71), 1, sc=(.33, .31, .25), sub=5)
    toro(oro(), (0, -.04, .6), .29, .022, sc=(1, .95, 1)); tubo([(0, -.33, .88), (0, -.357, .73), (0, -.33, .58)], [.012, .016, .012], mat('#dfe6f2', .15, .9), 8)
    cubo(oro(), (0, -.345, .73), (.07, .04, .23), smusso=.02); cubo(oro(), (0, -.352, .76), (.19, .04, .065), smusso=.02)
    toro(mat('#4a2a18', .7), (0, 0, .46), raggio(.46, .46) + .015, .045)
    cubo(oro(), (0, -raggio(.46, .46) - .055, .46), (.13, .04, .1), smusso=.02)
    for s in (-1, 1):
        palla(ferro(), (s * .38, 0, .91), .19, sc=(1, 1, .72), sub=3)
        toro(oro(), (s * .38, 0, .9), .175, .022)
        for k in range(5): tubo([(s * (.38 + .1 * math.cos(k * 1.4)), -.14, .87), (s * (.39 + .12 * math.cos(k * 1.4)), -.16, .76)], [.018, .014], oro(), 6)
    braccio(-1, (-.4, -.3, .62), '#8a2222', '#5a3a26')
    m = braccio(1, (.62, -.22, .92), '#8a2222', '#5a3a26')
    poligono(ferro(), [(-.055, 0), (.055, 0), (.055, .66), (0, .78), (-.055, .66)], .03, loc=m + V((0, -.02, .1)), rot=(math.pi / 2, 0, 0), smusso=.008)
    cubo(oro(), m + V((0, -.035, .085)), (.26, .075, .055), smusso=.02)
    cil(mat('#4a2a18', .7), m + V((0, -.035, -.05)), .033, .22, 10, smusso=0); palla(oro(), m + V((0, -.035, -.17)), .048, sub=2)
    testa(pel, .1, None, None)
    occhi('#2a1c14', .62); sopracciglia('#3a2214', .065, .042, .13)
    baffoni('#4a2c16', -.15, 1.25, .03); bocca('seria', -.24)
    ciocche([('t', [(-.33, -.04, H.z + .02), (-.3, -.1, H.z - .17)], [.06, .075]), ('t', [(.33, -.04, H.z + .02), (.3, -.1, H.z - .17)], [.06, .075]), ('p', (0, -.21, H.z - .34), (.13, .09, .07))], '#4a2c16', .02)
    tubo([(.19, -.36, H.z + .06), (.22, -.37, H.z - .04), (.27, -.34, H.z - .11)], [.006, .01, .006], mat('#a85a48', .6), 6)
    palla(ferro(), H + V((0, .06, .2)), .42, sc=(1, .94, .62), sub=5)
    toro(oro(), H + V((0, .045, .2)), .412, .034, rot=(-.14, 0, 0), sc=(1, .95, 1))
    for k in range(11):
        t = k / 10; palla(mat('#d82a2a', .65, grana=.18, scala=16), (0, -.14 + t * .62, H.z + .6 - .34 * (t - .3) ** 2 * 2), .11 - .03 * abs(t - .4), sc=(.62, 1, 1.15), sub=3)

def jester():
    pel = '#f8c4a0'
    veste('#1f8a52', None, .46)
    for r, z in enumerate((.16, .42, .68)):
        for k in range(-3, 4):
            a = -math.pi / 2 + k * .4 + (r % 2) * .2; rr = raggio(z, .46) + .008
            cubo(mat('#d8303c' if (k + r) % 2 else ORO, .6), (math.cos(a) * rr, math.sin(a) * rr, z), (.1, .014, .1), rot=(0, math.pi / 4, a + math.pi / 2), smusso=.006)
    for i in range(10):
        a = math.tau * i / 10; p = V((math.cos(a) * .3, math.sin(a) * .26, .92))
        poligono(mat(ORO if i % 2 else '#d8303c', .6), [(-.1, 0), (.1, 0), (0, .2)], .03, loc=p, rot=(math.pi * .62, 0, a + math.pi / 2), smusso=.008)
        if math.sin(a) < .4: palla(oro(), (math.cos(a) * .42, math.sin(a) * .37, .83), .034, sub=2)
    braccio(1, (.44, -.34, .66), '#d8303c', pel)
    m = braccio(-1, (-.55, -.24, .9), '#2f6fd0', pel)
    cil(mat('#8a5a30', .7), m + V((0, -.02, .1)), .028, .56, 10, smusso=0)
    c = m + V((0, -.03, .46))
    palla(mat(pel, .6), c, .11, sub=3)
    for s in (-1, 1):
        palla(mat('#0b0806', .1), c + V((s * .037, -.1, .012)), .016, sub=2)
        tubo([tuple(c + V((s * .05, 0, .07))), tuple(c + V((s * .17, 0, .12))), tuple(c + V((s * .2, 0, .01)))], [.06, .035, .008], mat('#d8303c' if s < 0 else '#1f8a52', .7), 10)
        palla(oro(), c + V((s * .2, 0, -.015)), .03, sub=2)
    testa(pel, .08, '#e87868', '#f0706a')
    occhi('#2a6a3a', 1.08); sopracciglia('#8a4a20', -.045, .022, .18); bocca('risata', -.2)
    pelle([('p', (0, .06, H.z + .24), (.39, .34, .2))], '#1f8a52', .022, ruvido=.75)
    toro(oro(), H + V((0, .03, .17)), .385, .04, rot=(-.14, 0, 0), sc=(1, .93, 1))
    for col, pts in (('#d8303c', [(-.18, .05, .3), (-.52, .02, .54), (-.7, -.02, .36), (-.68, -.05, .12)]),
                     ('#2f6fd0', [(.18, .05, .3), (.52, .02, .54), (.7, -.02, .36), (.68, -.05, .12)]),
                     ('#1f8a52', [(0, .1, .36), (.03, .1, .62), (.16, .04, .74), (.3, -.06, .66)])):
        pp = [tuple(H + V(p)) for p in pts]
        tubo(pp, [.19, .12, .065, .022], mat(col, .7, grana=.06, scala=11), 18)
        palla(oro(), pp[-1], .07, sub=3); palla(mat('#3a2410', .5), V(pp[-1]) + V((0, -.065, -.015)), .016, sub=1)

def judge():
    pel = '#eab896'
    veste('#1f2744', '#33479a', .52, ('#33479a', .14))
    bottoni('#e8b33c', .52, (.2, .36, .52), .03)
    for i, z in enumerate((.9, .79, .69)): palla(mat('#fffaf0', .75), (0, -.27 - i * .045, z), .12 - i * .018, sc=(1, .4, .72), sub=3)
    braccio(-1, (-.34, -.38, .66), '#1f2744', pel)
    m = braccio(1, (.46, -.34, .98), '#1f2744', pel)
    top = m + V((0, -.02, .12))
    cil(oro(), top + V((0, 0, -.05)), .022, .22, 10, smusso=0); palla(oro(), top + V((0, 0, .1)), .045, sub=2)
    tubo([tuple(top + V((-.21, 0, .03))), tuple(top + V((0, 0, .075))), tuple(top + V((.21, 0, .03)))], [.018, .026, .018], oro(), 8)
    for s, giu in ((-1, .24), (1, .34)):
        a = top + V((s * .21, 0, .03)); b = a + V((0, 0, -giu))
        for dx in (-.08, .08): tubo([tuple(a), tuple(b + V((dx, 0, 0)))], [.007, .007], oro(), 5)
        cil(oro(), b + V((0, 0, -.015)), .095, .035, 24, r2=.105, smusso=.008)
    testa(pel, .09, None, None)
    occhi('#3a3a4a', .7); sopracciglia('#b8b4ac', .045, .032, .15); bocca('seria', -.21)
    for s in (-1, 1):
        c = H + V((s * .145, -.43, .025)); toro(oro(), c, .095, .011, rot=(math.pi / 2, 0, 0))
    tubo([tuple(H + V((-.05, -.43, .05))), tuple(H + V((0, -.45, .065))), tuple(H + V((.05, -.43, .05)))], [.009, .009, .009], oro(), 5)
    ric = []
    for s in (-1, 1):
        for i in range(6):
            z = H.z + .22 - i * .15
            ric.append(('p', (s * (.42 + .03 * (i % 2) + i * .008), .02 - .02 * i, z), (.13, .14, .1)))
    for i in range(7):
        a = math.pi * (.12 + .127 * i); ric.append(('p', (math.cos(a) * .3, -.07, H.z + .2 + math.sin(a) * .2), (.13, .14, .12)))
    ric.append(('p', (0, .17, H.z + .1), (.43, .29, .38)))
    ciocche(ric, '#eeeae2', .022)

def assassin():
    pel = '#d8a882'
    veste('#2b303e', '#12141c', .48)
    toro(mat('#7a1a22', .6), (0, 0, .46), raggio(.46, .48) + .012, .04)
    for s in (-1, 1): tubo([(s * .3, -.22, .9), (-s * .12, -.37, .6), (-s * .28, -.34, .46)], [.035, .035, .035], mat('#3a2418', .7), 8)
    for t in (.25, .55): p = V((.3, -.22, .9)).lerp(V((-.28, -.34, .46)), t); palla(oro(), p + V((0, -.1, -.02)), .035, sub=2)
    braccio(-1, (-.42, -.28, .62), '#2b303e', '#1a1a22')
    m = braccio(1, (.46, -.4, .92), '#2b303e', '#1a1a22')
    poligono(mat('#dfe8f4', .15, .9), [(-.05, 0), (.06, 0), (.075, .28), (-.01, .46), (-.05, .3)], .025, loc=m + V((0, -.03, .09)), rot=(math.pi / 2, 0, 0), smusso=.008)
    cubo(oro(), m + V((0, -.04, .075)), (.19, .06, .045), smusso=.018); cil(mat('#3a1a14', .7), m + V((0, -.04, -.03)), .03, .18, 10, smusso=0)
    gemma(m + V((0, -.07, -.14)), '#d8303c', .045)
    testa(pel, .06, None, None)
    occhi('#c89a20', .55); sopracciglia('#1a1210', .075, .034, .11)
    pelle([('p', (0, -.09, H.z - .19), (.385, .33, .22))], '#1c202c', .02, ruvido=.85)
    cap = pelle([('p', (0, .1, H.z + .06), (.5, .44, .5)), ('t', [(0, .2, H.z + .42), (0, .42, H.z + .56), (0, .6, H.z + .44)], [.2, .1, .02])], '#343b4e', .022, ruvido=.85, liscio=3)
    buco = palla(mat('#343b4e'), H + V((0, -.42, -.02)), 1, sc=(.355, .46, .37), sub=5)
    md = cap.modifiers.new('b', 'BOOLEAN'); md.operation = 'DIFFERENCE'; md.object = buco; md.solver = 'EXACT'
    buco.hide_render = True; buco.hide_viewport = True
    pelle([('p', (0, .14, .82), (.52, .3, .24))], '#343b4e', .022, ruvido=.85)

def prophet():
    pel = '#e4b08a'
    veste('#5a3a9a', ORO, .54)
    pelle([('p', (0, .08, .86), (.47, .3, .16))], '#7a55c4', .022, ruvido=.85)
    for x, z in ((-.27, .4), (.3, .28), (-.14, .17)):
        stella((x, -math.sqrt(max(.01, raggio(z, .54) ** 2 - x * x)) - .016, z), .06, '#ffe27a')
    m1 = braccio(-1, (-.27, -.42, .72), '#5a3a9a', pel, (-.52, -.1, .6))
    braccio(1, (.27, -.42, .72), '#5a3a9a', pel, (.52, -.1, .6))
    c = V((0, -.5, .9))
    palla(mat('#9adcff', .05, .1, emit='#5ab8ff', forza=.85), c, .17, sub=4)
    palla(luce('#ffffff', 2.2), c + V((-.055, -.13, .07)), .026, sub=2)
    for k in range(5):
        a = k * 1.9; palla(luce('#e8f8ff', 2.0), c + V((math.cos(a) * .07, -.16, math.sin(a) * .07 - .02)), .009, sub=1)
    cil(oro(), c + V((0, 0, -.17)), .12, .07, 32, r2=.09, smusso=.015)
    lamp = bpy.data.lights.new('p', 'POINT'); lamp.energy = 7; lamp.color = (.45, .7, 1.0); lamp.shadow_soft_size = .2
    o = bpy.data.objects.new('p', lamp); bpy.context.scene.collection.objects.link(o); o.location = c + V((0, -.32, .02))
    testa(pel, .09, None, None)
    occhi(chiusi=True); sopracciglia('#e0dce8', -.015, .034, .15)
    ciocche([('p', (0, -.21, H.z - .26), (.22, .14, .15)), ('t', [(0, -.24, H.z - .32), (0, -.3, H.z - .66)], [.17, .035]),
             ('t', [(-.3, -.05, H.z), (-.34, -.04, H.z - .34)], [.09, .12]), ('t', [(.3, -.05, H.z), (.34, -.04, H.z - .34)], [.09, .12]), ('p', (0, .2, H.z - .08), (.42, .26, .32))], '#d9d4e4')
    baffoni('#e8e4f0', -.14, .9, -.04)
    toro(mat('#7a55c4', .8), H + V((0, .03, .24)), .43, .075, rot=(-.12, 0, 0), sc=(1, .93, 1))
    tubo([tuple(H + V((0, .04, .2))), tuple(H + V((0, .07, .5))), tuple(H + V((.04, .1, .72))), tuple(H + V((.2, .1, .86)))], [.34, .2, .09, .015], mat('#5a3a9a', .75, grana=.07, scala=11), 36)
    stella(tuple(H + V((-.07, -.23, .42))), .075, '#ffe27a'); stella(tuple(H + V((.09, -.1, .62))), .045, '#ffe27a')
    toro(oro(), H + V((0, .02, .26)), .355, .026, rot=(-.12, 0, 0), sc=(1, .93, 1))

def stella(p, r, col):
    pts = [(math.cos(math.pi / 2 + i * math.pi / 5) * (r if i % 2 == 0 else r * .45), math.sin(math.pi / 2 + i * math.pi / 5) * (r if i % 2 == 0 else r * .45)) for i in range(10)]
    poligono(mat(col, .3, .3, emit=col, forza=.5), pts, .025, loc=p, rot=(math.pi / 2, 0, 0), smusso=.006)

def minstrel():
    pel = '#f4bc90'
    veste('#c0661c', '#2a7a5a', .48, ('#f0d9a8', .09))
    toro(mat('#2a7a5a', .7), (0, 0, .93), .25, .06)
    cen = V((-.08, -.47, .58)); inc = -.62
    u = V((math.cos(inc + math.pi / 2) * -1, 0, math.sin(inc + math.pi / 2)))
    u = V((.8, 0, .6))
    legno = mat('#d8963c', .35, grana=.14, scala=7)
    palla(legno, cen, 1, sc=(.27, .09, .22), sub=4, rot=(0, -math.atan2(u.z, u.x), 0))
    palla(mat('#2a180c', .7), cen + V((.02, -.09, .02)), 1, sc=(.072, .012, .072), sub=3)
    toro(mat('#7a3a18', .4), cen + V((.02, -.092, .02)), .08, .012, rot=(math.pi / 2, 0, 0))
    manico = cen + u * .42
    cubo(mat('#6a3a18', .5), cen + u * .34, (.4, .045, .075), rot=(0, -math.atan2(u.z, u.x), 0), smusso=.012)
    cubo(mat('#6a3a18', .5), cen + u * .58, (.15, .045, .11), rot=(0, -math.atan2(u.z, u.x) - .5, 0), smusso=.012)
    for k in (-.022, 0, .022):
        n = V((-u.z, 0, u.x)) * k
        tubo([tuple(cen - u * .16 + n + V((0, -.108, 0))), tuple(cen + u * .56 + n + V((0, -.055, 0)))], [.0035, .0035], mat('#fff2c8', .2, .6), 4)
    braccio(-1, (-.14, -.56, .55), '#c0661c', pel, (-.52, -.2, .56))
    braccio(1, (.25, -.55, .84), '#c0661c', pel, (.5, -.14, .62))
    testa(pel, .072, None, '#f08a7a')
    occhi('#3a5a2a', .95); sopracciglia('#8a3a14', -.04, .022, .17); bocca('canto', -.2)
    ric = [('p', (0, .14, H.z + .02), (.44, .32, .4))]
    rnd = random.Random(8)
    for s in (-1, 1):
        for i in range(5):
            ric.append(('p', (s * (.37 + rnd.random() * .07), .02 + rnd.random() * .05, H.z + .16 - i * .11), (.11, .12, .1)))
    for i in range(5):
        ric.append(('p', (-.24 + i * .12, -.27 + abs(i - 2) * .025, H.z + .27 + rnd.random() * .03), (.085, .085, .075)))
    ciocche(ric, '#b0531c', .022, .65)
    palla(mat('#2a7a5a', .8, grana=.08, scala=12), H + V((.06, .02, .36)), .42, sc=(1, .93, .34), sub=4, rot=(.04, .2, 0))
    toro(mat('#1f5a42', .8), H + V((.0, .02, .29)), .34, .045, rot=(-.08, .2, 0), sc=(1, .92, 1))
    spina = curva(tuple(H + V((.2, -.24, .38))), tuple(H + V((.36, -.24, .68))), tuple(H + V((.56, -.14, .8))), tuple(H + V((.76, -.04, .68))), 24)
    tubo(spina, [.012 - .009 * i / len(spina) for i in range(len(spina))], mat('#c8a878', .5), 6)
    bm = bmesh.new(); sopra, sotto, centro = [], [], []
    for i in range(2, len(spina)):
        t = (i - 2) / (len(spina) - 3); p = V(spina[i]); d = (V(spina[min(i + 1, len(spina) - 1)]) - V(spina[i - 1])).normalized()
        n = V((-d.z, 0, d.x)); w = .105 * math.sin(math.pi * min(.97, t * .92 + .08)) ** .7 * (1 - .12 * (i % 3 == 0))
        centro.append(bm.verts.new(p + V((0, -.014, 0))))
        sopra.append(bm.verts.new(p + n * w + d * w * .7)); sotto.append(bm.verts.new(p - n * w * .7 + d * w * .5))
    for i in range(len(centro) - 1):
        bm.faces.new((centro[i], centro[i + 1], sopra[i + 1], sopra[i])); bm.faces.new((sotto[i], sotto[i + 1], centro[i + 1], centro[i]))
    _nuovo('piuma', bm, mat('#fbf6ea', .8, grana=.1, scala=24), liscio=True)
    gemma(H + V((.22, -.33, .33)), '#d8303c', .055)

def alchemist():
    pel = '#efb892'
    veste('#17706e', None, .5, ('#9a6838', .2))
    cubo(mat('#6a4220', .8), (0, -raggio(.4, .5) - .006, .4), (.2, .04, .14), rot=(-.24, 0, 0), smusso=.015)
    toro(mat('#4a2a18', .7), (0, 0, .56), raggio(.56, .5) + .006, .022)
    for s in (-1, 1): tubo([(s * .15, -.36, .8), (s * .2, -.2, .98)], [.028, .028], mat('#6a4220', .8), 8)
    braccio(-1, (-.36, -.42, .68), '#17706e', '#f2e4c8')
    m = braccio(1, (.52, -.34, .86), '#17706e', '#f2e4c8')
    c = m + V((0, -.04, .2))
    verde = mat('#6af07a', .08, emit='#3ae05a', forza=.9)
    palla(verde, c, .15, sub=4)
    cil(mat('#d8f8ee', .05, .25), c + V((0, 0, .18)), .048, .17, 20, smusso=.008, liscio=True)
    toro(mat('#d8f8ee', .05, .25), c + V((0, 0, .27)), .058, .016)
    palla(luce('#ffffff', 1.8), c + V((-.06, -.11, .055)), .024, sub=2)
    for dx, dz, r in ((0, .36, .036), (.08, .46, .05), (-.04, .57, .03), (.06, .66, .022)):
        palla(luce('#a8ffb0', 1.3), c + V((dx, 0, dz)), r, sub=2)
    lamp = bpy.data.lights.new('a', 'POINT'); lamp.energy = 5; lamp.color = (.45, 1.0, .5); lamp.shadow_soft_size = .2
    o = bpy.data.objects.new('a', lamp); bpy.context.scene.collection.objects.link(o); o.location = c + V((-.1, -.35, .1))
    testa(pel, .095, '#e89478')
    occhi('#2a6a9a', 1.15); sopracciglia('#b8b0a4', -.06, .03, .19); bocca('sorriso', -.21)
    for s in (-1, 1):
        g = H + V((s * .17, -.34, .25))
        toro(oro(), g, .11, .032, rot=(math.pi / 2 - .35, 0, 0))
        palla(mat('#8ad8f0', .04, .4), g, .1, sc=(1, .35, 1), sub=4, rot=(-.35, 0, 0))
    toro(mat('#5a3418', .7), H + V((0, .0, .22)), .395, .03, rot=(-.08, 0, 0), sc=(1, .93, 1))
    rnd = random.Random(3); ciuffi = []
    for s in (-1, 1):
        for i in range(7):
            a = -.75 + i * .36 + rnd.random() * .12
            r = .1 + rnd.random() * .035
            ciuffi.append(('p', (s * (.37 + math.cos(a) * .12), .05 + rnd.random() * .1, H.z + .08 + math.sin(a) * .34), (r, r, r)))
            ciuffi.append(('t', [(s * .36, .08, H.z + .08 + math.sin(a) * .2), (s * (.4 + math.cos(a) * .25), .08, H.z + .1 + math.sin(a) * .46)], [.07, .03]))
    ciocche(ciuffi + [('p', (0, .2, H.z + .06), (.4, .27, .34))], '#d8d2c6', .02)

CORTE = {'king': (king, '#a87a10'), 'queen': (queen, '#8e2a6b'), 'general': (general, '#a32a2a'), 'jester': (jester, '#1f7a4c'), 'judge': (judge, '#33479a'),
         'assassin': (assassin, '#353a48'), 'prophet': (prophet, '#5a3a9a'), 'minstrel': (minstrel, '#a8541a'), 'alchemist': (alchemist, '#17706e')}

# ---------------- fondali ----------------
def scura(col, k):
    c = col.lstrip('#'); return '#' + ''.join('%02x' % max(0, min(255, int(int(c[i:i + 2], 16) * k))) for i in (0, 2, 4))

def tenda(col, y, x0, x1, z0, z1, passo=10.5, fondo=.1, nx=160, nz=30, raccolta=0.0):
    """un drappo a pieghe; raccolta stringe il panno a metà altezza, come legato da un cordone"""
    bm = bmesh.new(); vs = []
    for j in range(nz + 1):
        t = j / nz; z = z0 + (z1 - z0) * t
        riga = []
        for i in range(nx + 1):
            u = i / nx; x = x0 + (x1 - x0) * u
            if raccolta:
                q = 1 - raccolta * math.exp(-((t - .34) / .2) ** 2); x = (x0 if x0 + x1 < 0 else x1) + (x - (x0 if x0 + x1 < 0 else x1)) * q
            riga.append(bm.verts.new((x, y + math.sin(x * passo + math.sin(z * 2.1) * .5) * fondo + math.sin(x * passo * 2.3 + z) * fondo * .25, z)))
        vs.append(riga)
    for j in range(nz):
        for i in range(nx): bm.faces.new((vs[j][i], vs[j][i + 1], vs[j + 1][i + 1], vs[j + 1][i]))
    return _nuovo('tenda', bm, mat(col, .62, grana=.05, scala=22), liscio=True)

def fondale(col):
    tenda(scura(col, .72), .95, -1.9, 1.9, -.4, 3.0, 11, .085)
    for s in (-1, 1):
        cil(mat('#d8c8a8', .85, grana=.14, scala=5), (s * 1.0, .72, 1.2), .15, 3.2, 28, smusso=.02, liscio=True)
        for z in (.3, 2.05): toro(oro(), (s * 1.0, .72, z), .165, .035)
    for c in (-.68, 0, .68):
        for k, (giu, rr, tono) in enumerate(((.13, .05, .98), (.2, .045, .82), (.26, .03, 1.12))):
            pts = [(c + (i / 14 - .5) * .68, .74 - k * .012, 2.27 - math.sin(math.pi * i / 14) * giu) for i in range(15)]
            tubo(pts, [rr] * 15, mat(scura(col, tono), .55), 12)
    for x in (-1.02, -.34, .34, 1.02):
        palla(oro(), (x, .68, 2.25), .05, sub=2)
        cil(oro(), (x, .68, 2.14), .045, .14, 16, r2=.012, smusso=.008)
    cubo(mat('#6a4a30', .7, grana=.2, scala=6), (0, .3, -.14), (3.6, 1.6, .24), smusso=.02)

def luci_ritratto(col):
    sole(-34, 38, 3.0)
    sole(55, 18, 1.0, (.7, .78, 1.0), 28)
    sole(155, 34, 2.4, (1.0, .84, .55), 8)
    lamp = bpy.data.lights.new('f', 'AREA'); lamp.energy = 14; lamp.size = 1.2; lamp.color = (1.0, .92, .72)
    o = bpy.data.objects.new('f', lamp); bpy.context.scene.collection.objects.link(o)
    o.location = (0, .35, 2.45); o.rotation_euler = (math.radians(42), 0, 0)

def carta(nome, cartella):
    fa, col = CORTE[nome]
    scena(300, 400, 40)
    sc = bpy.context.scene; sc.render.film_transparent = False
    fa(); fondale(col); luci_ritratto(col)
    camera(7, 2.24, (0, 0, 1.14))
    scatta(os.path.join(cartella, 'c-' + nome + '.webp'), 86)

def figura(nome, cartella):
    fa, col = CORTE[nome]
    scena(240, 300, 40)
    fa()
    ombra = bmesh.new(); bmesh.ops.create_circle(ombra, cap_ends=True, segments=48, radius=.72)
    o = _nuovo('terra', ombra, mat('#ffffff', 1), loc=(0, 0, -.004)); o.is_shadow_catcher = True
    sole(-34, 40, 3.0); sole(55, 20, 1.0, (.7, .78, 1.0), 28); sole(150, 32, 2.0, (1.0, .84, .55), 8)
    camera(16, 2.5, (0, 0, 1.06))
    path = os.path.join(cartella, 'p-' + nome + '.webp')
    scatta(path, 88); T.pulisci(path, 88)

def trono(z=0.0, k=1.0, occhi_dietro=False):
    velluto = mat('#9a1a28', .9, grana=.1, scala=14)
    P = lambda x, y, h: V((x * k, y, z + h * k))
    cubo(oro(), P(0, .1, .5), (1.04 * k, .56, .18 * k), smusso=.05)
    cubo(velluto, P(0, .06, .62), (.86 * k, .48, .12 * k), smusso=.055)
    poligono(oro(), [(-.52, .55), (.52, .55), (.52, 1.55), (.34, 1.8), (0, 1.95), (-.34, 1.8), (-.52, 1.55)], .14, loc=(0, .42, z), rot=(math.pi / 2, 0, 0), sc=(k, k, 1), smusso=.04)
    poligono(velluto, [(-.38, .7), (.38, .7), (.38, 1.48), (.24, 1.66), (0, 1.77), (-.24, 1.66), (-.38, 1.48)], .08, loc=(0, .3, z), rot=(math.pi / 2, 0, 0), sc=(k, k, 1), smusso=.03)
    for i in range(3):
        for j in range(4): palla(oro(), P((i - 1) * .2 + (j % 2) * .1 - .05, .2, .9 + j * .2), .02 * k, sub=1)
    for s in (-1, 1):
        for x, h in ((.56, 1.66), (.56, .0)):
            if h: cil(oro(), P(s * x, .34, h / 2 + .08), .07 * k, h * k, 16, smusso=.015); palla(oro(), P(s * x, .34, h + .18), .11 * k, sub=3)
        cubo(oro(), P(s * .52, .02, .82), (.13 * k, .52, .11 * k), smusso=.04)
        cil(oro(), P(s * .52, -.2, .66), .05 * k, .26 * k, 12, smusso=.01); palla(oro(), P(s * .52, -.24, .85), .085 * k, sub=3)
        cil(oro(), P(s * .46, -.12, .2), .07 * k, .44 * k, 14, r2=.05 * k, smusso=.01)

def dorso(cartella):
    """il retro: il trono con la corona, e qualcuno che spia da dietro"""
    scena(300, 400, 48)
    sc = bpy.context.scene; sc.render.film_transparent = False
    tenda('#4a0e1a', .85, -1.9, 1.9, -.4, 3.0, 11, .09)
    trono(.0, 1.0)
    bpy.context.view_layer.update()
    a = V((.77, .56, 1.5))
    pelle([('p', tuple(a), (.25, .2, .27)), ('t', [(a.x, a.y, a.z + .2), (a.x + .12, a.y, a.z + .42)], [.14, .02]), ('p', (a.x + .03, a.y + .02, a.z - .42), (.28, .16, .34))], '#3c3070', .02, ruvido=.85)
    palla(mat('#0a0812', 1), a + V((-.05, -.15, -.01)), .16, sc=(1, .55, 1), sub=4)
    for s in (-1, 1): palla(luce('#ffd84a', 3.4), a + V((-.05 + s * .062, -.252, .02)), .032, sc=(1.25, .5, .7), sub=2)
    for i in range(3): palla(mat('#e8b890', .7), (a.x - .2, .26, a.z - .22 - i * .075), .045, sc=(1.6, 1, .8), sub=2)
    cil(mat('#6a4a30', .7, grana=.2, scala=6), (0, .2, -.09), 1.1, .14, 48, smusso=.02)
    def cor():
        corona(2.1, .22, 7, .17)
    cor()
    sole(-30, 40, 3.0); sole(150, 30, 2.6, (1.0, .82, .5), 8); sole(62, 20, 1.6, (.6, .7, 1.0), 20)
    camera(6, 2.7, (.08, 0, 1.12))
    scatta(os.path.join(cartella, 'dorso.webp'), 84)

def sala(cartella):
    """il fondale del tavolo: parete di pietra, vetrate, stendardi, il trono sul palco e la passatoia rossa"""
    scena(1200, 820, 36)
    sc = bpy.context.scene; sc.render.film_transparent = False
    rnd = random.Random(12)
    pietre = ['#8a7a72', '#978880', '#7d6e68', '#a0928a']
    cubo(mat('#4a3c38', 1), (0, 3.0, 4.2), (19.5, .3, 8.8), smusso=.02)
    for r in range(17):
        x = -9.4 + (r % 2) * .55
        while x < 9.4:
            w = 1.0 + rnd.random() * .35
            cubo(mat(pietre[rnd.randrange(4)], .9, grana=.12, scala=3), (x + w / 2, 2.6 + rnd.random() * .03, r * .5 + .25), (w - .05, .5, .46), smusso=.05, seg=2)
            x += w
    vetri = ['#4a9ae8', '#e8b33c', '#d8404a', '#46b060', '#8a5ad0']
    for cx in (-3.55, 3.55):
        poligono(mat('#cbb896', .8), [(-.82, 0), (.82, 0), (.82, 2.5)] + [(math.cos(a) * .82, 2.5 + math.sin(a) * .95) for a in [i * math.pi / 10 for i in range(1, 10)]] + [(-.82, 2.5)], .22, loc=(cx, 2.3, 1.25), rot=(math.pi / 2, 0, 0), smusso=.05)
        cubo(mat('#1c1420', .9), (cx, 2.12, 2.6), (1.26, .06, 2.5), smusso=.02)
        cil(mat('#1c1420', .9), (cx, 2.12, 3.82), .63, .06, 48, rot=(math.pi / 2, 0, 0), smusso=.01)
        for r in range(19):
            for q in range(6):
                x = cx - .57 + q * .23 + (r % 2) * .115; z = 1.46 + r * .15
                if abs(x - cx) > .6 or (z > 3.82 and (x - cx) ** 2 + (z - 3.82) ** 2 > .55 ** 2): continue
                col = vetri[0] if (r % 6 in (2, 4) and q in (1, 4)) else vetri[(abs(q * 2 - 5) // 2 + r // 3 + (cx > 0)) % 5]
                if (x - cx) ** 2 + (z - 3.82) ** 2 < .34 ** 2: col = vetri[1]
                if (x - cx) ** 2 + (z - 3.82) ** 2 < .16 ** 2: col = vetri[2]
                cubo(mat(col, .2, emit=col, forza=.7), (x, 2.06, z), (.142, .04, .142), rot=(0, math.pi / 4, 0), smusso=.008, seg=1)
        for dz in (2.2, 3.0): cubo(mat('#1c1420', .9), (cx, 2.02, dz), (1.3, .05, .045), smusso=.008)
        cubo(mat('#1c1420', .9), (cx, 2.02, 2.6), (.045, .05, 2.5), smusso=.008)
        toro(oro(), (cx, 2.02, 3.82), .34, .022, rot=(math.pi / 2, 0, 0))
    for x, col in ((-5.5, '#8e2a6b'), (-1.95, '#a3222e'), (1.95, '#a3222e'), (5.5, '#33479a')):
        cil(oro(), (x, 2.15, 4.75), .05, 1.15, 12, rot=(0, math.pi / 2, 0), smusso=0)
        for s in (-1, 1): palla(oro(), (x + s * .6, 2.15, 4.75), .09, sub=2)
        poligono(mat(col, .7, grana=.07, scala=12), [(-.48, 0), (.48, 0), (.48, -2.3), (0, -1.95), (-.48, -2.3)], .06, loc=(x, 2.14, 4.72), rot=(math.pi / 2, 0, 0), smusso=.02)
        toro(oro(), (x, 2.06, 3.75), .25, .04, rot=(math.pi / 2, 0, 0)); stella((x, 2.07, 3.75), .16, ORO)
    # palco a tre gradini e trono
    for i, (w, d) in enumerate(((4.6, 2.3), (3.8, 1.8), (3.0, 1.3))):
        cubo(mat('#d8ccb8', .5, grana=.1, scala=4), (0, 1.55, .1 + i * .2), (w, d, .2), smusso=.04)
    def t(): trono(.6, 1.28)
    prima = set(sc.collection.objects); t()
    perno = bpy.data.objects.new('perno', None); sc.collection.objects.link(perno)
    for o in set(sc.collection.objects) - prima - {perno}: o.parent = perno
    perno.location = (0, 1.3, 0)
    prima = set(sc.collection.objects); corona(3.45, .42, 7, .3)   # la corona appesa sopra il trono
    appesa = bpy.data.objects.new('appesa', None); sc.collection.objects.link(appesa)
    for o in set(sc.collection.objects) - prima - {appesa}: o.parent = appesa
    appesa.location = (0, 2.0, 0)
    # pavimento a scacchi e passatoia
    for i in range(-10, 10):
        for j in range(-9, 4):
            cubo(mat('#c9b9a4' if (i + j) % 2 else '#8d7b6a', .28, grana=.09, scala=2.5), (i + .5, j + .5, -.12), (.985, .985, .2), smusso=.012, seg=2)
    velluto = mat('#a41c2a', .92, grana=.08, scala=9)
    cubo(velluto, (0, -2.9, 0), (2.5, 6.8, .04), smusso=.01)
    for i in range(3): cubo(velluto, (0, .42 + i * .25 - (.0), .215 + i * .2), (1.5, .3 + (.0), .03), smusso=.01)
    for s in (-1, 1): cubo(oro(), (s * 1.16, -2.9, .012), (.09, 6.8, .035), smusso=.006)
    # colonne e candelabri
    for x in (-5.0, 5.0, -8.2, 8.2):
        cil(mat('#cfc0aa', .7, grana=.12, scala=3), (x, 1.5, 3.0), .46, 6.4, 32, smusso=.03, liscio=True)
        for z, r in ((.14, .66), (.4, .56), (5.0, .6)): cil(mat('#b8a890', .7), (x, 1.5, z), r, .24, 32, smusso=.04)
    for x in (-2.55, 2.55):
        cil(oro(), (x, .2, .9), .055, 1.8, 12, smusso=0); cil(oro(), (x, .2, .06), .34, .12, 24, r2=.12, smusso=.02); cil(oro(), (x, .2, 1.82), .14, .1, 20, r2=.2, smusso=.01)
        cil(mat('#f6ecd6', .5), (x, .2, 2.02), .09, .3, 16, smusso=.015)
        palla(luce('#ffb03a', 7), (x, .2, 2.3), .085, sc=(1, 1, 1.8), sub=3); palla(luce('#fff0a0', 9), (x, .14, 2.27), .04, sc=(1, 1, 1.6), sub=2)
        lamp = bpy.data.lights.new('c', 'POINT'); lamp.energy = 90; lamp.color = (1.0, .66, .3); lamp.shadow_soft_size = .25
        o = bpy.data.objects.new('c', lamp); sc.collection.objects.link(o); o.location = (x, -.25, 2.35)
    sole(-28, 38, 2.1, (1.0, .9, .75), 14); sole(40, 24, .8, (.7, .78, 1.0), 30)
    c = bpy.data.cameras.new('p'); c.lens = 36; c.sensor_width = 36
    o = bpy.data.objects.new('p', c); sc.collection.objects.link(o)
    o.location = (0, -9.4, 4.0); mira = V((0, 1.6, 1.85))
    o.rotation_euler = (mira - o.location).to_track_quat('-Z', 'Y').to_euler(); sc.camera = o
    scatta(os.path.join(cartella, 'sala.webp'), 82)

TUTTI = ['c-' + n for n in CORTE] + ['p-' + n for n in CORTE] + ['dorso', 'sala']

if __name__ == '__main__':
    cartella = sys.argv[1]; os.makedirs(cartella, exist_ok=True)
    for nome in sys.argv[2:] or TUTTI:
        if nome == 'dorso': dorso(cartella)
        elif nome == 'sala': sala(cartella)
        elif nome.startswith('c-'): carta(nome[2:], cartella)
        else: figura(nome[2:], cartella)
        print('fatto', nome, flush=True)
