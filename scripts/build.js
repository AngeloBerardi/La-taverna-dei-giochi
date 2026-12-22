#!/usr/bin/env node
// Assembla src/ in dist/index.html seguendo src/manifest.json (ordine = ordine di caricamento).
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'src/manifest.json'), 'utf8'));
// librerie esterne (src/js/vendor/): non nella pagina ma in dist/vendor/<nome>.<hash>.js, caricate da VENDOR.load
const NOMI = { '09-peerjs.js': 'peerjs', '09c-three.min.js': 'three', '12c-lobby-3d.js': 'lobby3d' }; // lobby3d: generato da tools/taverna3d, caricato a richiesta (guscio in app/12d-lobby-3d-guscio.js)
const vendor = {};
fs.rmSync(path.join(root, 'dist'), { recursive: true, force: true }); // dist si rifà da zero: niente file di versioni vecchie
fs.mkdirSync(path.join(root, 'dist/vendor'), { recursive: true });
let html = manifest.map(f => {
  const src = fs.readFileSync(path.join(root, f), 'utf8');
  const nome = NOMI[path.basename(f)];
  if (!nome && !f.startsWith('src/js/vendor/')) return src;
  if (!nome) throw new Error('vendor senza nome in scripts/build.js: ' + f);
  const h = require('crypto').createHash('sha1').update(src).digest('hex').slice(0, 10);
  const file = `${nome}.${h}.js`;
  fs.writeFileSync(path.join(root, 'dist/vendor', file), src);
  vendor[nome] = '/vendor/' + file;
  return '';
}).join('');
html = html.replace('/*VENDOR*/{}', JSON.stringify(vendor));
// carte con illustrazione in assets/cards/<ID>.webp (es. JH, QS, KC, X): usate al posto del disegno vettoriale
const cardsDir = path.join(root, 'assets/cards');
const imgs = fs.existsSync(cardsDir) ? fs.readdirSync(cardsDir).filter(n => /^[JQKX][HDCS]?\.webp$/.test(n)).map(n => n.replace('.webp', '')) : [];
html = html.replace('/*FZIMG*/[]', JSON.stringify(imgs));
// copertine dei giochi in assets/copertine/<id>.webp (480x640): scatole 3D della locanda e pagina Giochi; senza file resta il disegno a codice
const copDir = path.join(root, 'assets/copertine');
const cops = fs.existsSync(copDir) ? fs.readdirSync(copDir).filter(n => /^[a-z0-9]+\.webp$/.test(n)).map(n => n.replace('.webp', '')) : [];
if (!html.includes('/*COPIMG*/[]')) throw new Error('segnaposto /*COPIMG*/[] non trovato (app/07-nucleo.js)');
html = html.replace('/*COPIMG*/[]', JSON.stringify(cops));
fs.writeFileSync(path.join(root, 'dist/index.html'), html);
// asset statici (immagini, font) copiati così come sono, senza i README
const assets = path.join(root, 'assets');
if (fs.existsSync(assets)) fs.cpSync(assets, path.join(root, 'dist/assets'), { recursive: true, filter: f => !f.endsWith('.md') });
// PWA: manifest, icone e service worker nella radice (il service worker deve stare in /). __BUILD__ = hash della pagina.
const pwa = path.join(root, 'src/pwa');
if (fs.existsSync(pwa)) {
  const id = require('crypto').createHash('sha1').update(html).digest('hex').slice(0, 10);
  const urlVendor = JSON.stringify(Object.values(vendor));
  for (const n of fs.readdirSync(pwa)) {
    // niente eseguibili in dist: il piano Spark di Hosting rifiuta l'intero deploy (l'APK sta nella release `android`, docs/ANDROID.md)
    if (/\.(apk|aab|exe|dll|ipa|msi|bat|com|jar)$/i.test(n)) { console.warn(`build: salto ${n} (eseguibile, vietato su Firebase Hosting)`); continue; }
    const dst = path.join(root, 'dist', n);
    if (n === 'sw.js') fs.writeFileSync(dst, fs.readFileSync(path.join(pwa, n), 'utf8').split('__BUILD__').join(id).split('/*VENDOR*/[]').join(urlVendor));
    else fs.copyFileSync(path.join(pwa, n), dst);
  }
  // l'app Android (docs/ANDROID.md) cerca il file qui: una riscrittura non basta, Hosting risponde [] da solo
  fs.mkdirSync(path.join(root, 'dist/.well-known'), { recursive: true });
  fs.copyFileSync(path.join(pwa, 'assetlinks.json'), path.join(root, 'dist/.well-known/assetlinks.json'));
}
console.log(`dist/index.html: ${(html.length / 1024).toFixed(0)} KB da ${manifest.length} file; vendor: ${Object.values(vendor).join(' ')}`);
