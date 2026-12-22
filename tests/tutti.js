// Esegue i test dei motori (tests/test_*.js) in parallelo, uno per processo.
//   npm test                    tutti i test
//   npm test -- catan uno       solo i file il cui nome contiene "catan" o "uno"
//   npm test -- --lenti         salta i test lenti (> 10 s di solito: valle, saboteur, scoundrel_greedy...)
// Con successo stampa una riga per test; con un fallimento stampa l'output completo di quel solo test.
// Esce con codice 1 se almeno un test fallisce (non si ferma al primo).
const fs = require('fs'), os = require('os'), path = require('path');
const { execFile } = require('child_process');

// Nomi esatti (test_<nome>.js): saltati da --lenti
const LENTI = ['valle', 'accordi', 'saboteur', 'scoundrel_greedy', 'discesa', 'machiavelli', 'isola', 'the_gang', 'regicide', 'regicide_x'];
// Partono per primi, dal più lungo: con pochi processori i lunghi lasciati in coda allungano il giro
const PRIMA = ['accordi', 'valle', 'catan_marinai', 'machiavelli', 'regicide_x', 'scoundrel_greedy', 'saboteur', 'discesa', 'isola', 'burraco', 'regicide', 'the_gang', 'catan_grande'];
const nome = f => f.slice(5, -3);
const posto = f => (PRIMA.indexOf(nome(f)) + 1 || PRIMA.length + 1);
const args = process.argv.slice(2);
const salta = args.includes('--lenti');
const filtri = args.filter(a => !a.startsWith('--'));

let files = fs.readdirSync(__dirname).filter(f => /^test_.*\.js$/.test(f)).sort();
if (filtri.length) files = files.filter(f => filtri.some(x => f.includes(x)));
if (salta) files = files.filter(f => !LENTI.includes(nome(f)));
files.sort((a, b) => posto(a) - posto(b));
if (!files.length) { console.log('Nessun test corrisponde a:', filtri.join(' ') || '(vuoto)'); process.exit(1); }

const parallelo = Math.max(1, Math.min(files.length, os.cpus().length));
let prossimo = 0, ko = 0, finiti = 0;
const t0 = Date.now();

function avvia() {
  if (prossimo >= files.length) return;
  const f = files[prossimo++], t = Date.now();
  execFile(process.execPath, [path.join(__dirname, f)], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }, (err, stdout, stderr) => {
    const s = ((Date.now() - t) / 1000).toFixed(1) + 's';
    if (err) { ko++; console.log('✘', f, s); console.log(String(stdout || '') + String(stderr || '')); }
    else console.log('✔', f, s);
    if (++finiti === files.length) {
      console.log(ko ? `${ko} test falliti su ${files.length}` : `Tutti i test passati (${files.length}) in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
      process.exit(ko ? 1 : 0);
    }
    avvia();
  });
}
for (let i = 0; i < parallelo; i++) avvia();
