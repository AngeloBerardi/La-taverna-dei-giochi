# Le sei fasce intrecciate dei bicchieri, disegnate da noi filo per filo: servono al bicchiere (Blender) e alle targhe dei nomi (CSS).
# python3 tools/dudo3d/motivi.py assets/dudo
import sys, os
from PIL import Image
# un modulo che si ripete in largo; le lettere sono i colori del filo
M = [
 # 0 zigzag
 ["c....c....", "cc..cc....", ".cccc.....", "..cc....cc", "....g..gcc", "...ggggg..", "..gg..gg..", "gg......gg"],
 # 1 rombi
 ["....cc....", "...cccc...", "..cc..cc..", ".cc.gg.cc.", ".cc.gg.cc.", "..cc..cc..", "...cccc...", "....cc...."],
 # 2 gradini
 ["cc........", "cccc......", "cccccc....", "cccccccc..", "..gggggggg", "....gggggg", "......gggg", "........gg"],
 # 3 croci a gradini
 ["...cccc...", "...cccc...", ".cccggccc.", ".ccggggcc.", ".ccggggcc.", ".cccggccc.", "...cccc...", "...cccc..."],
 # 4 onde quadre
 ["cccccc....", "cc..cc....", "cc..cc....", "cc..cc.gg.", "cc..cc.gg.", "....cc....", "....cc....", "....cccccc"],
 # 5 colonnine e punti
 ["cc..gg..cc", "cc......cc", "cc..cc..cc", "cc.cccc.cc", "cc.cccc.cc", "cc..cc..cc", "cc......cc", "cc..gg..cc"],
]
ZIG = ["c........c", "cc......cc", "ccc....ccc", ".ccc..ccc.", "g.cccccc.g", "gg.cccc.gg", "ggg.cc.ggg", "gggg..gggg"]
M[0] = ZIG
FILO = [{'.': '#5a0d14', 'c': '#fff0d2', 'g': '#f6b92b'}, {'.': '#0d2c66', 'c': '#fff0d2', 'g': '#5fd0e6'}, {'.': '#4a1d08', 'c': '#fff0d2', 'g': '#e0412f'},
        {'.': '#0c3f22', 'c': '#fff0d2', 'g': '#f6b92b'}, {'.': '#2c1152', 'c': '#fff0d2', 'g': '#f08ac0'}, {'.': '#5e2203', 'c': '#fff0d2', 'g': '#ffc93a'}]

def fascia(i, volte=1, px=6):
    """la fascia con bordo chiaro sopra e sotto, larga `volte` moduli"""
    f = FILO[i]; righe = ['g' * 10, '.' * 10] + M[i] + ['.' * 10, 'g' * 10]
    im = Image.new('RGB', (10, len(righe)))
    for y, r in enumerate(righe):
        for x, c in enumerate(r): h = f[c]; im.putpixel((x, y), tuple(int(h[k:k + 2], 16) for k in (1, 3, 5)))
    out = Image.new('RGB', (10 * volte, len(righe)))
    for k in range(volte): out.paste(im, (10 * k, 0))
    return out.resize((out.width * px, out.height * px), Image.NEAREST)

if __name__ == '__main__':
    d = sys.argv[1] if len(sys.argv) > 1 else 'assets/dudo'
    for i in range(6): fascia(i, 1, 4).save(os.path.join(d, f'fascia{i}.webp'), lossless=True)
