# Miniature del Dungeon in una Carta: per ogni figura una striscia di tre pose (ferma, attacca, colpita). Uso: figure.py CARTELLA [nome ...] [--prova]
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from corpo import *
import persone, bestie
from PIL import Image
EROI = 'nessuna paladino barbaro ranger mago monaco chierico assassino corsaro sherpa esorcista'.split()
MOSTRI = {
    'base': 'ragno ratti goblin scheletri arcieri_morti orchi lupi_mannari spettri golem stregoni cavalieri_neri draghi',
    'porto': 'granchi ratti_stiva pirati annegati balestrieri squali sirene fantasmi kraken streghe capitani leviatani',
    'vetta': 'pipistrelli lupi_bianchi coboldi yeti_piccoli arcieri_ghiaccio troll aquile spiriti giganti sciamani yeti draghi_bianchi',
    'soglia': 'imp cerberi diavoletti dannati arcieri_inferno demoni segugi succubi golem_lava negromanti cavalieri_baratro arcidemoni'}
BOSS = 'scettrarca comandanti guardiano'.split()
UNITA, ALTO = 4.0, 1.0           # larghezza inquadrata e forma del fotogramma (alto = largo)

def figura(nome, out, prova=False):
    eroe = nome in EROI; w = (112 if prova else 288 if eroe else 220); h = round(w * ALTO); scena(w, h, 10 if prova else 28)
    f = getattr(persone, nome, None)
    if f: u, pose, s, tipo = f(); radice = u.arm; rot = -1.0 if pose is persone.MIRA else -.75 if pose is persone.BALESTRA else -.42
    else: radice, pose, s, tipo, rot = getattr(bestie, nome)()
    basetta(tipo); luci(); camera(31, UNITA * ALTO, (0, 0, 1.36))
    radice.rotation_mode = 'XYZ'; radice.scale = (s,) * 3; radice.rotation_euler = (radice.rotation_euler.x, radice.rotation_euler.y, rot)
    foglio = Image.new('RGBA', (w * 3, h)); tmp = os.path.join(out, '_%s.png' % nome); sc = bpy.context.scene
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.filepath = tmp
    for k in range(3):
        if f: u.posa(*pose[k])
        else: pose(k)
        bpy.ops.render.render(write_still=True); foglio.paste(Image.open(tmp).convert('RGBA'), (k * w, 0))
    os.remove(tmp); foglio.save(os.path.join(out, nome + '.webp'), quality=80, method=6, alpha_quality=80)

if __name__ == '__main__':
    arg = [a for a in sys.argv[2:] if not a.startswith('-')]; out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for n in arg or EROI + sum((v.split() for v in MOSTRI.values()), []) + BOSS:
        try: figura(n, out, '--prova' in sys.argv)
        except Exception as e:
            import traceback; traceback.print_exc(); print('ERRORE', n, e, flush=True)
        else: print('fatto', n, flush=True)
