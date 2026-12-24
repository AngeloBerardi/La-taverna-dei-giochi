// Elenco delle tessere da disegnare, nei due versi, con lo stesso nome usato dalla vista (sabNome in 15a-saboteur-disegni.js).
const SAB = require('../../tests/carica.js')('05-saboteur.js', 'SAB'), T = {};
for (const id in SAB.C) for (const r of [0, 1]) {
  const K = SAB.C[id]; if (!K.segs) continue;
  const segs = SAB.segsOf(id, r), extra = K.dead ? 'x' : K.bridge ? 'b' : K.door ? 'p' + K.door : K.start ? 's' : K.goal === 'gold' ? 'o' : K.goal ? 'c' : K.ladder ? 'l' : K.cry ? 'k' + K.cry : '';
  T['g-' + segs.join('_') + extra] = { ...K, segs };
}
process.stdout.write(JSON.stringify(T));
