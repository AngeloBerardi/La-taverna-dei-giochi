# Terre di Cascata
**Giocatori** 1-4 · **Durata** ~30 min · **Tipo** tavolo, costruzione di tessere · **Licenza/marchio**: meccaniche ispirate a Cascadia (Randy Flynn, 2021); nome, testi, punteggi delle carte e grafica originali. Il nome "Cascadia" non si usa.
## Preparazione
105 tessere esagonali: 25 "chiave di volta" (1 habitat, 1 animale) e 80 doppie (2 habitat, 2-3 animali). 100 animali (20 per specie: orso, alce, salmone, falco, volpe). Ognuno parte con 3 tessere a triangolo. Pila: 20 tessere per giocatore + 3 (43 in solitario). Sentiero: 4 coppie tessera + animale.
## Turno
1. (Facoltativo) 3 animali uguali sul sentiero: si possono rimescolare una volta per turno. 4 uguali: si rimescolano da soli.
2. (Facoltativo) Pigna: cambia gli animali scelti del sentiero, oppure prendi tessera e animale da coppie diverse.
3. Prendi una coppia, posa la tessera accanto alla tua valle (rotazione libera, 6 orientamenti).
4. Metti l'animale su una tua tessera libera che lo mostra, oppure lo rimetti nel sacchetto. Su una chiave di volta guadagni una pigna.
## Fine partita e punteggio
Dopo 20 turni a testa. Orsi: coppie isolate 4/11/19/27. Alci: file dritte, ogni alce in una sola fila, 2/5/9/13 per lunghezza 1-4. Salmoni: corsi in cui nessun salmone ha più di 2 vicini salmoni, 2/4/7/11/15/20/26. Falchi: falchi senza falchi vicini, 2/5/8/11/14/18/22/26. Volpi: 1 per ogni specie diversa adiacente. Corridoi: per ogni habitat il gruppo più grande collegato da lati dello stesso habitat, 1 punto a tessera; bonus 2 giocatori +2 (pari +1), 3-4 giocatori +3 al primo e +1 al secondo (pari al primo: +2 a testa), solitario +2 se ≥ 7. Pigne: 1 punto. Pareggio: più pigne.
## Riferimento visivo
Foto del gioco vero viste il 23 dicembre 2026 (ricerca immagini); qui solo osservazioni e link, nessuna copia.
- **Componenti visti**: tessere esagonali spesse che si uniscono in un paesaggio continuo visto dall'alto; le doppie passano da un habitat all'altro a metà, da vertice a vertice; piccole figure degli animali ammessi. Sopra, dischi di legno tondi e spessi, un colore forte per animale con la sagoma chiara. Mercato di quattro coppie tessera e disco, pigne, carte dei punti con animali dipinti.
- **Colori visti**: foresta verde scuro piena di chiome tonde, prateria gialla, montagne rocciose grigie e bianche, palude verde vivo con stagni, fiume blu; orso marrone scuro, alce ocra, salmone magenta, falco azzurro, volpe arancio.
- **Da noi, i pezzi**: tutto reso in Blender con `tools/cascata3d/` in `assets/cascata/`, luce sempre da in alto a sinistra. `terre.py`: ogni habitat a tessera intera (tre varianti) e a mezza tessera per ognuna delle sei posizioni (due varianti); la vista accosta due metà, che combaciano su una curva comune, quindi va bene ogni coppia e ogni rotazione senza girare la luce. `pezzi.py`: dischi, stampe degli animali, pigna, scene delle cinque carte, carta topografica del tavolo. Le sagome nascono dai nostri modelli 3D visti di fianco (il falco dall'alto).
- **Da noi, la lettura**: animale ammesso = tondo piatto con filo chiaro; animale presente = disco spesso e più grande. Tessera di una sola specie = cerchio tratteggiato e pigna. Portando un disco, le tessere che lo accolgono brillano e le altre si scuriscono.
- **Movimenti** (`22b3-valle-mosse.js`): la coppia si alza dal sentiero, la tessera va sul posto e gira, cade e fa ondeggiare le vicine, il corridoio unito si accende tessera per tessera; il disco dondola, la pigna vola al contatore, i pezzi nuovi scivolano sul sentiero, i punti contano. A fine partita specie, corridoi e pigne si contano uno alla volta illuminando i gruppi (si può saltare). Riflessi sull'acqua e uccelli leggeri; tutto fermo con «riduci movimento».
- **Interfaccia**: telefono (390 px): riga di icone con i punti (si tocca per le carte per esteso), mappa che si trascina e si pizzica, sentiero sotto il dito. Computer (da 1100 x 600): sentiero a sinistra, mappa al centro, corridoi sotto, a destra mini-valli e carte dei punti con i gradini raggiunti; R gira la tessera, rotella e + / − ingrandiscono. Schermo comune: sentiero in mezzo e le valli di tutti intorno, tabella dei punti a destra.
- Riferimento: https://www.alderac.com/cascadia/
## Varianti
Nessuna per ora (possibili: altre carte punteggio per specie, modalità famiglia).
## Casi limite
Nessun posto per l'animale preso: torna nel sacchetto e il turno finisce. Due tessere confinano in un corridoio solo se i due lati che si toccano hanno lo stesso habitat.
## Test del motore (3)
`tests/test_valle.js`: punteggi su casi costruiti a mano (coppie di orsi, file di alci, salmoni con bivio, falchi isolati, volpi, corridoi, rotazione); conservazione di tessere e 100 animali; partite da 1 a 4 giocatori concluse con 23 tessere a testa; bot goloso batte il casuale.
## Fonti
Regolamento di Cascadia (Flatout Games / AEG), solo per le meccaniche: https://www.alderac.com/cascadia/
