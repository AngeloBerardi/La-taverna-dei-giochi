# Perudo
**2–6 giocatori** · **15–30 min** · **Tipo**: dadi e bluff · **Licenza**: libero (gioco di tradizione peruviana; meccaniche non protette, nomi e testi sono nostri). Motore: `src/js/motori/16-perudo.js`, test `tests/test_perudo.js`.

## Preparazione
Ognuno ha un bicchiere con 5 dadi che solo lui vede. Si tirano i dadi in segreto; apre un giocatore a caso (poi chi ha perso un dado).

## Turno
A turno si **dichiara** quanti dadi di un valore ci sono in tutto il tavolo (dadi di tutti), oppure si **sfida**.
- **Rilancio**: più dadi dello stesso valore, oppure lo stesso numero con un valore più alto. Non si possono dichiarare più dadi di quelli in tavola.
- **Assi jolly**: valgono per qualsiasi valore. Per dichiarare assi basta la metà (per eccesso) della dichiarazione precedente; per tornare da assi a un altro valore serve il doppio più uno. Assi su assi: serve una quantità maggiore. Si può aprire dichiarando assi.
- **Dudo**: si sfida la dichiarazione precedente, tutti scoprono. Se i dadi trovati sono almeno quelli dichiarati perde un dado lo sfidante, altrimenti lo perde chi ha dichiarato.
- **Calza**: si dice che la dichiarazione è esatta. Se è esatta chi calza guadagna un dado (mai oltre 5), altrimenti ne perde uno. Si può calzare solo se in tavola resta almeno la metà dei dadi iniziali.
- **Palifico**: la prima volta che un giocatore resta con un dado, nel round dopo apre lui e sceglie il valore; gli assi non sono jolly, il valore non si cambia (si alza solo la quantità) e non si calza.

## Fine partita e punteggio
Chi perde l'ultimo dado è eliminato. Vince l'ultimo giocatore con dadi. Nessun punteggio.

## Varianti
Nessuna nel gioco; palifico e calza sono già incluse come regole di casa comuni.

## Casi limite
- Nel palifico il conteggio non usa gli assi come jolly.
- Calza giusta con già 5 dadi in mano: non se ne guadagna un sesto (tetto a 5).

## Test del motore
1. Validità dei rilanci (valori, assi, metà e doppio più uno). 2. Conteggio con assi jolly e nel palifico. 3. Dudo/calza, conservazione dei dadi e partite complete: un giocatore che stima le probabilità batte quelli casuali.

## Fonti
Regole di tradizione (varie edizioni); le regole di casa (calza, palifico) variano tra le edizioni: abbiamo adottato la forma descritta sopra.

## Riferimento visivo
Foto del gioco vero viste il 23 dicembre 2026 con una ricerca di immagini (per rivederle, ricerche equivalenti: [bicchieri e dadi](https://www.google.com/search?tbm=isch&q=dudo+dados+cubilete+per%C3%BA), [tessuti andini](https://www.google.com/search?tbm=isch&q=manta+andina+tejido+franjas)); qui solo osservazioni, nessuna copia.
- **Bicchieri**: uno per giocatore, alti e conici, un po' scanalati, con l'orlo arrotolato; ognuno di un colore forte e tutto suo (rosso, giallo, blu, verde, arancio, nero o viola). Si capovolgono sui dadi.
- **Dadi**: cinque a testa, piccoli, con gli angoli tondi, dello stesso colore del bicchiere e coi segni chiari; sull'asso c'è un simbolo al posto del punto.
- **Tavolo**: si gioca spesso su un telo andino a strisce gialle, rosa, turchesi e nere, con bordi geometrici a gradini.

**Come lo facciamo** (pezzi resi in Blender, `tools/dudo3d/`, in `assets/dudo/`):
- Telo disegnato da noi filo per filo (scalette, croci e rombi a gradini, centro di lana chiara per leggere bene la dichiarazione), steso con le frange su assi di legno: una versione per telefono, una per computer, una in prospettiva per la TV.
- Sei bicchieri, dieci figure ciascuno (capovolto, sollevato davanti, che si gira, bocca in su, rovesciato). Il colore non è mai l'unico segno: ognuno ha una **fascia intrecciata diversa** (zigzag, rombi, gradini, croci, onde quadre, colonnine), ripetuta sulla targa col nome.
- Dadi nei sei colori, tre angoli da fermo più una riga che ruzzola. Sull'asso c'è il nostro **sole a otto punte**, il jolly. Sui dadi gialli segni scuri e sole rosso, perché quelli chiari non si leggevano.
- **Telefono**: avversari attorno al telo, dichiarazione al centro, il mio bicchiere grande in basso con i dadi sotto (un tocco li copre e li scopre); comandi coi propri dadi e, sotto ogni valore, la quantità minima ammessa. **Computer**: telo largo, bicchieri tutt'intorno. **TV**: tutto il tavolo in prospettiva, la colonna di mezzo libera per la conta, mai un dado prima della rivelazione.
- **Animazioni**: a inizio round i bicchieri si scuotono e sbattono sul tavolo, poi si sbircia; la dichiarazione parte dal bicchiere di chi parla e si posa al centro; alla sfida un grido, i bicchieri si alzano a turno (chi ha dichiarato per ultimo), i dadi buoni saltano uno alla volta nella fila dei dichiarati e il numero sale; poi il verdetto e il dado perso che ruzzola via o quello guadagnato che arriva. Chi esce ha il bicchiere rovesciato. Un tocco sul tavolo fa correre la conta; con le animazioni ridotte niente si sposta e sale solo il conteggio.
- **Codice**: `src/js/app/22d-perudo.js`, `src/css/32-perudo.css`; TV in `24y-tv-tavoli.js` (`peruTVH`, stesso tavolo) e `46-tv-tavoli.css`.
