// Scrive la geometria della mappa per Blender con le stesse funzioni della vista (FMAP in src/js/app/22n-fantasma.js):
//   node tools/londra3d/mappa.js v|o > mappa.json
// nodi, strade (anche quelle fuori dal campo, finte, che fanno continuare la città), fiume, ponti, porte dei traghetti.
const path = require('path'), fs = require('fs'), radice = path.join(__dirname, '../..');
const F = require(path.join(radice, 'src/js/motori/33-fantasma.js'));
const src = fs.readFileSync(path.join(radice, 'src/js/app/22n-fantasma.js'), 'utf8');
const V = new Function('FANTASMA', 'document', 'ui', src + ';return FMAP')(F, { addEventListener() {} }, {});
const J = V.proietta(process.argv[2] || 'o'), { W, H, N } = F, strade = [], viste = new Set();
const metti = (x, y, u, v, k) => { const id = [y * 100 + x, v * 100 + u].sort().join(); if (viste.has(id)) return; viste.add(id); strade.push({ p: [J.p(x, y), V.mezzo(J, x, y, u, v), J.p(u, v)], k, ponte: Math.min(x, u) === 3 && x !== u }); };
// strade vere: prima quelle larghe di bus e metro, poi i taxi
for (const t of ['bus', 'metro']) for (let i = 0; i < N; i++) for (const j of F.adj[t][i]) if (j > i) {
  const x = i % W, y = Math.floor(i / W), u = j % W, v = Math.floor(j / W), n = Math.max(Math.abs(u - x), Math.abs(v - y)), dx = (u - x) / n, dy = (v - y) / n;
  for (let k = 0; k < n; k++) metti(x + dx * k, y + dy * k, x + dx * (k + 1), y + dy * (k + 1), 'larga');
}
for (let i = 0; i < N; i++) for (const j of F.adj.taxi[i]) if (j > i) metti(i % W, Math.floor(i / W), j % W, Math.floor(j / W), 'via');
// fuori dal campo
const B = 3;
for (let y = -B; y < H + B; y++) for (let x = -B; x < W + B; x++) {
  const dentro = (a, b) => a >= 0 && b >= 0 && a < W && b < H;
  if (x + 1 < W + B && x !== 3 && !(dentro(x, y) && dentro(x + 1, y))) metti(x, y, x + 1, y, 'fuori');
  if (y + 1 < H + B && !(dentro(x, y) && dentro(x, y + 1))) metti(x, y, x, y + 1, 'fuori');
}
const { p, ...num } = J;
process.stdout.write(JSON.stringify({ ...num, nodi: Array.from({ length: N }, (_, i) => V.pi(J, i)), strade, riva: V.riva(J), ponti: F.BR.map(y => [J.p(3, y), J.p(4, y)]),
  moli: F.FERRY.map(f => [J.p(f[0], f[1]), J.p(f[2], f[3])]), celle: Array.from({ length: H + 3 }, (_, y) => Array.from({ length: W + 3 }, (_, x) => [J.p(x - 2, y - 2), J.p(x - 1, y - 2), J.p(x - 1, y - 1), J.p(x - 2, y - 1)])) }));
