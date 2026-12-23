#!/usr/bin/env python3
"""Impacchetta i modelli CC0 di Kay Lousberg (KayKit) usati dall'isola 3D dei Coloni.
Uso: impacchetta.py CARTELLA_ESAGONI CARTELLA_PERSONAGGI  (i due repo GitHub clonati). Scrive assets/coloni3d/*.glb.
Solo libreria standard: unisce i pezzi in un kit con un solo materiale e toglie dai personaggi animazioni e oggetti non usati."""
import json, struct, sys, pathlib
ESA, PERS = map(pathlib.Path, sys.argv[1:3])
OUT = pathlib.Path(__file__).resolve().parents[2] / 'assets/coloni3d'
COL = ('red', 'blue', 'green', 'yellow')
PEZZI = ['hex_grass', 'trees_A_large', 'trees_A_medium', 'trees_B_large', 'trees_B_medium', 'tree_single_A', 'tree_single_B',
         'tree_single_A_cut', 'mountain_A', 'mountain_B', 'mountain_C', 'mountain_A_grass_trees', 'hills_A', 'hills_B',
         'rock_single_A', 'rock_single_B', 'rock_single_C', 'rock_single_D', 'cloud_big', 'cloud_small', 'building_grain',
         'building_dirt', 'building_scaffolding', 'fence_wood_straight', 'resource_lumber', 'resource_stone', 'crate_A_small',
         'sack', 'barrel', 'wheelbarrow', 'tent', 'waterlily_A', 'waterplant_A'] + \
        [f'building_{n}_{c}' for c in COL for n in ('home_A', 'home_B', 'church', 'tower_A')]
ANIM = ['Idle', 'Walking_A', 'Cheer', '1H_Melee_Attack_Chop', 'PickUp', 'Sit_Floor_Idle']
UOMINI = {'Rogue': (), 'Knight': (), 'Mage': (), 'Barbarian': ('1H_Axe',), 'Rogue_Hooded': ()}
CORPO = ('Arm', 'Body', 'Head', 'Leg', 'Cape', 'Hat', 'Helmet', 'Hood')

def glb(doc, bin_, dest):
    doc['buffers'] = [{'byteLength': len(bin_)}]
    j = json.dumps(doc, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); bin_ += b'\0' * (-len(bin_) % 4)
    dest.write_bytes(struct.pack('<III', 0x46546C67, 2, 28 + len(j) + len(bin_)) + struct.pack('<II', len(j), 0x4E4F534A) + j + struct.pack('<II', len(bin_), 0x004E4942) + bin_)
    print(dest.name, dest.stat().st_size // 1024, 'KB')

def kit():
    files = {p.stem: p for p in ESA.rglob('*.gltf')}
    D = {'asset': {'version': '2.0'}, 'scene': 0, 'scenes': [{'nodes': []}], 'nodes': [], 'meshes': [], 'accessors': [], 'bufferViews': [],
         'materials': [{'name': 'kay', 'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicFactor': 0, 'roughnessFactor': .85}}],
         'textures': [{'source': 0, 'sampler': 0}], 'samplers': [{'magFilter': 9729, 'minFilter': 9987}], 'images': []}
    B = bytearray()
    def view(data, target=None):
        B.extend(b'\0' * (-len(B) % 4)); v = {'buffer': 0, 'byteOffset': len(B), 'byteLength': len(data)}
        if target: v['target'] = target
        B.extend(data); D['bufferViews'].append(v); return len(D['bufferViews']) - 1
    for nome in PEZZI:
        f = files[nome]; j = json.loads(f.read_text()); src = (f.parent / j['buffers'][0]['uri']).read_bytes()
        va, ac = len(D['bufferViews']), {}
        for v in j['bufferViews']:
            o = v.get('byteOffset', 0); nv = view(src[o:o + v['byteLength']], v.get('target'))
            if 'byteStride' in v: D['bufferViews'][nv]['byteStride'] = v['byteStride']
        for i, a in enumerate(j['accessors']):
            a = dict(a); a['bufferView'] += va; ac[i] = len(D['accessors']); D['accessors'].append(a)
        radice = {'name': nome, 'children': []}; D['scenes'][0]['nodes'].append(len(D['nodes'])); D['nodes'].append(radice)
        for n in j['nodes']:
            if 'mesh' not in n: continue
            prims = [{'attributes': {k: ac[x] for k, x in p['attributes'].items()}, 'indices': ac[p['indices']], 'material': 0} for p in j['meshes'][n['mesh']]['primitives']]
            D['meshes'].append({'primitives': prims})
            nn = {k: n[k] for k in ('translation', 'rotation', 'scale') if k in n}; nn['mesh'] = len(D['meshes']) - 1
            radice['children'].append(len(D['nodes'])); D['nodes'].append(nn)
        if not D['images']:
            tex = (f.parent / j['images'][0]['uri']).read_bytes(); D['images'].append({'mimeType': 'image/png', 'bufferView': view(tex)})
    glb(D, bytes(B), OUT / 'kit.glb')

def uomo(nome, tieni):
    raw = next(PERS.rglob(nome + '.glb')).read_bytes(); n = struct.unpack('<I', raw[12:16])[0]
    j = json.loads(raw[20:20 + n]); src = raw[28 + n:]
    for nd in j['nodes']:
        if 'mesh' in nd and not (any(c in nd['name'] for c in CORPO) or nd['name'] in tieni): del nd['mesh']; nd.pop('skin', None)
    j['animations'] = [a for a in j['animations'] if a['name'] in ANIM]
    used_m = sorted({nd['mesh'] for nd in j['nodes'] if 'mesh' in nd})
    for nd in j['nodes']:
        if 'mesh' in nd: nd['mesh'] = used_m.index(nd['mesh'])
    j['meshes'] = [j['meshes'][i] for i in used_m]
    acc = set()
    for m in j['meshes']:
        for p in m['primitives']: acc.update(p['attributes'].values()); acc.add(p['indices'])
    for s in j.get('skins', []): acc.add(s['inverseBindMatrices'])
    for a in j['animations']:
        for s in a['samplers']: acc.update((s['input'], s['output']))
    acc = sorted(acc); am = {o: i for i, o in enumerate(acc)}
    A = [j['accessors'][i] for i in acc]
    vs = sorted({a['bufferView'] for a in A} | {im['bufferView'] for im in j.get('images', []) if 'bufferView' in im}); vm = {o: i for i, o in enumerate(vs)}
    B = bytearray(); V = []
    for i in vs:
        v = dict(j['bufferViews'][i]); o = v.get('byteOffset', 0); B.extend(b'\0' * (-len(B) % 4)); v['byteOffset'] = len(B); B.extend(src[o:o + v['byteLength']]); V.append(v)
    for a in A: a['bufferView'] = vm[a['bufferView']]
    for im in j.get('images', []):
        if 'bufferView' in im: im['bufferView'] = vm[im['bufferView']]
        else: raise SystemExit('immagine esterna in ' + nome)
    for m in j['meshes']:
        for p in m['primitives']: p['attributes'] = {k: am[x] for k, x in p['attributes'].items()}; p['indices'] = am[p['indices']]
    for s in j.get('skins', []): s['inverseBindMatrices'] = am[s['inverseBindMatrices']]
    for a in j['animations']:
        used = sorted({c['sampler'] for c in a['channels']})
        a['samplers'] = [{**a['samplers'][i], 'input': am[a['samplers'][i]['input']], 'output': am[a['samplers'][i]['output']]} for i in used]
        for c in a['channels']: c['sampler'] = used.index(c['sampler'])
    j['accessors'], j['bufferViews'] = A, V
    glb(j, bytes(B), OUT / f'u_{nome.lower()}.glb')

OUT.mkdir(parents=True, exist_ok=True); kit()
for n, t in UOMINI.items(): uomo(n, t)
(OUT / 'LICENZA.md').write_text('Modelli di Kay Lousberg (www.kaylousberg.com), KayKit Medieval Hexagon Pack e Adventurers Character Pack, licenza CC0 1.0.\n')
